// Keep the last complete local reflection on glass during a walk. The next
// cube is built in a separate texture, one face per frame, at a fixed point.
// A long jump or a lighting change must never reflect the previous location.
import * as T from 'three'
import {shared} from './materials.js'
export function localProbe(renderer,scene,sky){
 const make=()=>new T.WebGLCubeRenderTarget(192,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 let front=make(),back=make(),pending=0,valid=false
 const rig=new T.CubeCamera(.35,6000,back)
 rig.coordinateSystem=renderer.coordinateSystem
 rig.updateCoordinateSystem()
 const centre=new T.Vector3(),oldSky=new T.Vector3()
 shared.localSky.value=null
 function reset(){valid=false;pending=0}
 function frame(eye,walk,blades,x,z){
  shared.probe.value=walk&&valid?1:0
  if(!walk){pending=0;return false}
  const teleport=!valid||centre.distanceToSquared(eye)>36*36
  if(!pending&&!teleport&&centre.distanceToSquared(eye)<=15*15)return false
  if(!pending||teleport||rig.position.distanceToSquared(eye)>9*9){
   rig.position.copy(eye);rig.updateMatrixWorld(true)
   pending=6
  }
  const prev=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel(),xr=renderer.xr.enabled
  const mirror=shared.mirrorHeight.value
  oldSky.copy(sky.position);sky.position.copy(rig.position)
  shared.probe.value=0;shared.localSky.value=null;shared.mirrorHeight.value=1e6
  renderer.xr.enabled=false;blades(x,z,false)
  try{
   const count=teleport?6:1
   for(let i=0;i<count&&pending;i++){
    const side=6-pending
    back.texture.generateMipmaps=side===5
    renderer.setRenderTarget(back,side,0)
    renderer.render(scene,rig.children[side])
    pending--
   }
   if(!pending){
    const old=front;front=back;back=old
    rig.renderTarget=back
    centre.copy(rig.position);valid=true
   }
  }finally{
   renderer.setRenderTarget(prev,face,level)
   renderer.xr.enabled=xr
   sky.position.copy(oldSky);blades(x,z,true)
   shared.mirrorHeight.value=mirror
   shared.probe.value=valid?1:0
   shared.localSky.value=valid?front.texture:null
  }
  return pending>0
 }
 return {reset,frame}
}

// Start linking the variants for every direction the visitor can turn to.
// Walk and reflected views both render into linear offscreen targets. Using a
// tiny target here avoids compiling different variants for the sRGB canvas.
export async function prepareWalk(renderer,scene,camera,trees){
 const prev=renderer.getRenderTarget(),tiny=new T.WebGLRenderTarget(4,4)
 let ready
 try{
  renderer.setRenderTarget(tiny)
  // The close-up trees are lazily added within walking distance. Prelink
  // one instanced specimen of each material, including the bamboo stems.
  const first=new T.Group(),seen=new Set()
  const tint=new T.Color(1,1,1)
  for(const tree of trees.templates.values())for(const part of tree.near){
   if(seen.has(part.material))continue
   const one=new T.InstancedMesh(part.geometry,part.material,1)
   one.setColorAt(0,tint)
   first.add(one);seen.add(part.material)
  }
  scene.add(first)
  try{ready=renderer.compileAsync(scene,camera)}
  finally{scene.remove(first)}
 }finally{
  renderer.setRenderTarget(prev)
  tiny.dispose()
 }
 await ready
}
