import * as T from 'three'
import {shared} from './materials.js'
// One reflected perspective camera for the nearest visible basin. The clip plane
// rejects objects below that water level. Far or unseen basins keep the local probe.
export function lakeReflections(renderer,scene,model,sky,water){
 const mirror=new T.PerspectiveCamera(),forward=new T.Vector3(),tmp=new T.Vector3()
 const frustum=new T.Frustum(),view=new T.Matrix4(),cut=new T.Plane(new T.Vector3(0,1,0),0)
 const lakes=[]
 const oblique=new T.Vector4(),farCorner=new T.Vector4()
 model.traverse(o=>{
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
  // Fold the reflecting plane into this camera's near plane. It clips every
  // material, including the crown atlas and the mountain shader. The rest
  // of the world can reuse the exact programs compiled for the main view.
  cut.setComponents(0,1,0,-level-.008).applyMatrix4(mirror.matrixWorldInverse)
  oblique.set(cut.normal.x,cut.normal.y,cut.normal.z,cut.constant)
  farCorner.set(oblique.x>=0?1:-1,oblique.y>=0?1:-1,1,1).applyMatrix4(mirror.projectionMatrixInverse)
  const extent=oblique.dot(farCorner)
  if(extent<1e-5)return
  oblique.multiplyScalar(2/extent)
  const projection=mirror.projectionMatrix.elements
  for(let i=0;i<4;i++)projection[4*i+2]=oblique.getComponent(i)-projection[4*i+3]
  mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
  shared.mirrorMatrix.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  const prev=renderer.getRenderTarget(),show=water.visible
  try{
   water.visible=false;sky.position.copy(mirror.position)
   renderer.setRenderTarget(rt)
   renderer.render(scene,mirror)
  }finally{
   renderer.setRenderTarget(prev)
   water.visible=show;sky.position.copy(eye)
  }
  shared.mirror.value=rt.texture
  shared.mirrorHeight.value=level
 }
}
