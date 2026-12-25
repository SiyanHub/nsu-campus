import * as T from 'three'
import {shared} from './materials.js'
// One reflected perspective camera for the nearest visible basin. The clip plane
// rejects objects below that water level. Far or unseen basins keep the local probe.
export function lakeReflections(renderer,scene,model,sky,water){
 const mirror=new T.PerspectiveCamera(),forward=new T.Vector3(),tmp=new T.Vector3()
 const frustum=new T.Frustum(),view=new T.Matrix4(),cut=new T.Plane(new T.Vector3(0,1,0),0)
 const lakes=[]
 let stone=null
 model.traverse(o=>{
  if(o.isMesh&&o.material.name==='CastStone'&&!stone)stone=o
  if(!o.isMesh||o.material.name!=='Water')return
  const g=o.geometry
  g.computeBoundingBox()
  const bb=g.boundingBox
  if(bb.max.y-bb.min.y>.12)return
  const box=bb.clone().expandByScalar(.14)
  lakes.push({box,h:bb.max.y})
 })
 const rt=new T.WebGLRenderTarget(940,540,{minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true})
 rt.texture.name='Nearest water reflection'
 return (camera,mode)=>{
  shared.mirrorHeight.value=1e6
  if(mode==='plan'||camera.position.y>130||!lakes.length)return
  frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const eye=camera.position
  let best=Infinity,level=null
  for(const lake of lakes){
   if(!frustum.intersectsBox(lake.box)||eye.y<lake.h+.08)continue
   const d=lake.box.distanceToPoint(eye)
   if(d<best){level=lake.h;best=d}
  }
  if(level===null||best>136)return
  const w=Math.min(1072,Math.ceil(innerWidth*.66))
  rt.setSize(w,Math.max(180,Math.round(w/camera.aspect)))
  camera.getWorldDirection(forward);forward.y*=-1
  mirror.position.set(eye.x,level*2-eye.y,eye.z)
  mirror.up.set(0,-1,0)
  mirror.lookAt(tmp.copy(mirror.position).add(forward))
  mirror.near=.09;mirror.far=camera.far;mirror.aspect=camera.aspect;mirror.fov=camera.fov
  mirror.updateProjectionMatrix();mirror.updateMatrixWorld(true)
  shared.mirrorMatrix.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  const prev=renderer.getRenderTarget(),old=renderer.clippingPlanes,show=water.visible
  cut.constant=-level-.008
  try{
   water.visible=false;sky.position.copy(mirror.position)
   renderer.clippingPlanes=[cut]
   renderer.setRenderTarget(rt)
   renderer.render(scene,mirror)
   // The wall at the north lake can enter the reflection a few metres
   // after the walk starts. Queue its clipped program while the first lake
   // pass still has the correct light, clipping and render-target state.
   // compile() issues no draw calls and does not modify the reflection.
   if(stone){
    renderer.compile(stone,mirror,scene)
    stone=null
   }
  }finally{
   renderer.setRenderTarget(prev)
   renderer.clippingPlanes=old;water.visible=show;sky.position.copy(eye)
  }
  shared.mirror.value=rt.texture
  shared.mirrorHeight.value=level
 }
}
