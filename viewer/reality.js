import * as T from 'three'
import {separate,background} from './depthLayers.js'
import {cameraMesh,cameraAngles} from './pointMesh.js'
const {abs,cos,sin,max,min,atan,tan,PI,atan2,hypot}=Math,deg=PI/180
const clamp=(v,a,b)=>max(a,min(v,b))
const smooth=(x,a,b)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
const Q=s=>document.querySelector(s)
const bundle=JSON.parse(Q('#stations').textContent)
const singlePhotos=JSON.parse(Q('#photoset').textContent)
export const views=bundle.scans,vr=bundle.vr
export const shotById=id=>views.find(q=>q.id===id)
export const shotPhoto=id=>singlePhotos.find(q=>q.id===id)
export const isSample=p=>p?.confidence==='同类建筑'
export const vrById=id=>vr.stations.find(q=>q.sid===Number(id))
const panoMap={RIDGE:41130,HILL:36424,WIDE:36424,BANK:36865,LOTUS:36424,REFLECT:36424,N:37369,N2:37369,GATE:37369,TREE:36424,TOP:42923,L:36424,J:36424,K:36424,PAN:36424,WOOD:37369,A3:42923,A4:36865,RIVER:36865,A7:41130,A10:36866}
export const panoFor=id=>vrById(panoMap[id]||vr.stations.find(s=>s.spot===id)?.sid||42923)
for(const p of views){
 p.a=p.heading*deg;p.p=-p.pitch*deg
 p.x=p.position[0];p.zWorld=p.position[2]
 p.hfov=p.arcDeg||2*atan(.5/p.fx)/deg
}
function unpack(p){
 const bytes=atob(p.z),out=new Uint16Array(bytes.length/2)
 for(let i=0,j=0;i<bytes.length;i+=2,j++)out[j]=bytes.charCodeAt(i)+256*bytes.charCodeAt(i+1)
 return out
}
// Perspective photo texture on physical vertices. Perspective-correct the UV in the
// original camera, including at depth discontinuities, independently of the new camera.
function construct(p,redraw){
 const parts=separate(p,unpack(p))
 const {index,position,uv}=cameraMesh(p,parts.z,true)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(position,3))
 geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
 geometry.setIndex(new T.BufferAttribute(index,1))
 const texture=new T.TextureLoader().load(shotPhoto(p.id).src,()=>{obj.ready=true;redraw()})
 texture.flipY=false;texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 const surface=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,transparent:true,depthWrite:true,fog:false,toneMapped:false})
 surface.forceSinglePass=true
 const cylinder=p.projection==='cylindrical'
 surface.customProgramCacheKey=()=>String(cylinder)+'-'+!!parts.tex
 const softness={value:.025}
 surface.onBeforeCompile=shader=>{
  shader.uniforms.rim=softness
  if(parts.tex)shader.uniforms.skyMask={value:parts.tex}
  shader.vertexShader='varying vec3 vPhoto;\n'+shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
  vPhoto=vec3(uv,1.)*${cylinder?'length(position)':'(-position.z)'};`)
  shader.fragmentShader=(parts.tex?'uniform sampler2D skyMask; ':'')+'varying vec3 vPhoto; uniform float rim;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
  vec2 photoUV=vPhoto.xy/max(vPhoto.z,.001);
  vec2 border=min(photoUV,1.-photoUV);
  ${cylinder?'border-=vec2(.007,.012);':''}
  diffuseColor*=texture2D(map,photoUV);
  ${parts.tex?'diffuseColor.a*=1.-smoothstep(.25,.66,texture2D(skyMask,photoUV).r); if(diffuseColor.a<.001)discard;':''}
  diffuseColor.a*=smoothstep(0.,rim,min(border.x,border.y));`)
 }
 const mesh=new T.Mesh(geometry,surface)
 mesh.position.fromArray(p.position);mesh.rotation.set(...cameraAngles(p))
 mesh.frustumCulled=false
 const layer=new T.Scene();layer.add(mesh)
 let far
 if(parts.tex){
  far=background(p,texture,parts,softness)
  far.position.copy(mesh.position);far.rotation.copy(mesh.rotation)
  layer.add(far)
 }
 const obj={layer,surface,softness,far,ready:false,release(){
  texture.dispose();geometry.dispose();surface.dispose()
  if(far){far.geometry.dispose();far.material.dispose();parts.tex.dispose();parts.dirs.dispose()}
 }}
 return obj
}
// Resolve the original two layers into a single, premultiplied source
// where they overlap, prior to cross-fading with the exterior. Mip levels
// describe the broad colour field independently of masonry and foliage.
export function groundPhoto(renderer){
 const rt=new T.WebGLRenderTarget(2,2,{colorSpace:T.SRGBColorSpace,
  minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,
  generateMipmaps:true,depthBuffer:true,stencilBuffer:false})
 const oldColour=new T.Color(),dims=new T.Vector2()
 let warm=false
 const plate={texture:rt.texture,params:new T.Vector4()}
 return (layer,cam,power,u,v)=>{
  if(power>=.999&&warm)return null
  renderer.getDrawingBufferSize(dims)
  rt.setSize(dims.x,dims.y)
  renderer.getClearColor(oldColour)
  const alpha=renderer.getClearAlpha(),before=renderer.getRenderTarget(),auto=renderer.autoClear
  const near=layer.surface,far=layer.far?.material
  try{
   near.opacity=1
   if(far)far.opacity=1
   renderer.setRenderTarget(rt)
   renderer.setClearColor(0,0)
   renderer.autoClear=true
   renderer.render(layer.layer,cam)
  }finally{
   renderer.setRenderTarget(before)
   renderer.autoClear=auto
   renderer.setClearColor(oldColour,alpha)
   near.opacity=power
   if(far)far.opacity=power
  }
  warm=true
  if(power>=.999)return null
  const phase=.5-Math.sin(Math.asin(Math.max(-1,Math.min(1,1-2*power)))/3)
  plate.params.set(phase,power,u,v)
  return plate
 }
}
export function realSurface(renderer,redraw){
 if(window.campusData.public){
  const view=Q('#view')
  view.dataset.layer='0.000';view.dataset.real=''
  return {
   enabled:false,shot:null,estimate:(_s,_m,_c,_a,fov)=>fov,
   toggle:()=>false,draw(){},resolve:()=>null,warm:async()=>{}
  }
 }
 const ground=groundPhoto(renderer)
 let du=0,dv=0
 let cache=new Map(),scene=null,second=null,power=0,vis=null,enabled=true
 const root=Q('#view'),btn=Q('#realSwitch')
 const load=p=>{
  if(cache.has(p.id)){const saved=cache.get(p.id);cache.delete(p.id);cache.set(p.id,saved);return saved}
  const item=construct(p,redraw)
  cache.set(p.id,item)
  if(cache.size>4){const first=cache.keys().next().value;cache.get(first).release();cache.delete(first)}
  return item
 }
 function toggle(){
  enabled=!enabled;btn.setAttribute('aria-pressed',String(enabled))
  btn.querySelector('span').textContent=enabled?'实景':'模型'
  redraw();return enabled
 }
 function estimate(state,mode,choice,air,fov,aspect,steady=false){
  let p=null,distance=0,support=0,edge=0,angleWeight=0
  if(mode==='walk'&&!steady){
   for(const q of views){
    if(q.aim||((isSample(q)||q.id==='A1OLD')&&choice!==q.id))continue
    const dx=state.x-q.x,dz=state.z-q.zWorld
    if(abs(dx)>32||abs(dz)>32)continue
    const localX=dx*cos(q.a)+dz*sin(q.a),localZ=dx*sin(q.a)-dz*cos(q.a)
    const lateral=abs(localX)/q.range[0],forward=abs(localZ)/q.range[localZ>0?1:2]
    const turn=abs(atan2(sin(state.a-q.a),cos(state.a-q.a)))/(q.hfov*deg)
    const pitch=abs(state.p-q.p)/(q.vfov*deg)
    const stretch=hypot(lateral,forward)
    const angle=hypot(turn,pitch)
    // Keep the centre stable, then dissolve over a short physical interval.
    // The interval is distance based so backtracking exactly reverses it.
    const metric=1/Math.max(.0001,stretch)*hypot(dx,dz)
    const width=clamp(1.04/Math.max(1,metric),.116,.347)
    const value=(1-smooth(stretch,.785-width*.5,.785+width*.5))*(1-smooth(angle,.132,.252))
    // A telephoto source needs more distance to return to the normal walk
    // lens. Keep the image stable during the hand-off and match the R view.
    const blend=(1-smooth(stretch,.86,2.34))*(1-smooth(angle,.29,.97))
    if(value>support||(!value&&!support&&blend>angleWeight)){
     p=q;support=value;angleWeight=blend;distance=hypot(dx,dz);edge=angle
    }
   }
  }else if(mode==='fly'&&air?.shot){
   const q=air.shot
   const radius=q.arcDeg?0:state.d
   const x=state.x-sin(state.a)*cos(state.p)*radius-q.x
   const z=state.z+cos(state.a)*cos(state.p)*radius-q.zWorld
   const y=q.arcDeg?0:sin(state.p)*state.d-sin(q.p)*air.d
   const turn=abs(atan2(sin(state.a-q.a),cos(state.a-q.a)))/(q.hfov*deg)
   const pitch=abs(state.p-q.p)/(q.vfov*deg)
   distance=hypot(x,y,z)
   const drift=hypot(x*cos(q.a)+z*sin(q.a),y)/q.range[0]
   const along=x*sin(q.a)-z*cos(q.a)
   edge=hypot(turn,pitch)
   const shift=hypot(drift,along/q.range[along>0?1:2])
   support=(1-smooth(shift,.56,.96))*(1-smooth(edge,.10,.33))
   angleWeight=(1-smooth(shift,.84,2.0))*(1-smooth(edge,.29,.88))
   if(q.arcDeg){
    support=(1-smooth(shift,.6,.94))*(1-smooth(turn,.34,.486))*(1-smooth(pitch,.213,.43))
    angleWeight=1;edge=0
   }
   p=q
  }
  let field=fov;power=0;vis=null;second=null
  if(p&&angleWeight>.0001){
   // A modest optical zoom keeps the second photograph's lower edge
   // outside the viewport as we approach it along the baseline.
   const pair=mode==='fly'&&air?.stereo
   const cover=pair ? .895-.201*smooth(pair.portion,0,.56):p.aim?.90:p.id==='T'?.865:.855
   const normal=mode==='walk'?55:40
   const lens=p.arcDeg?38:2*atan(min(.5/p.fy,.5/p.fx/aspect)*cover)/deg
   const original=clamp(lens*(fov/normal),10,76)
   const width=tan(original*deg/2)*2*aspect*p.fx
   const height=tan(original*deg/2)*2*p.fy
   field=fov+(original-fov)*angleWeight
   if(enabled&&support>.0001){
    const hit=load(p)
    if(hit.ready){
     scene=hit
     power=support*(1-smooth(max(width,height),.99,1.33))
     if(power>.001){
      const setOpacity=(obj,alpha,border)=>{
       obj.surface.opacity=alpha
       if(obj.far)obj.far.material.opacity=alpha
       obj.softness.value=border
      }
      const soft=.018+min(.092,.43*edge+.053*(1-power))
      setOpacity(scene,power,soft)
      if(air?.stereo&&mode==='fly'){
       const {far,near,portion}=air.stereo
       const base=load(far),front=load(near)
       if(base.ready&&front.ready){
        // Render each independent mesh from the same moving camera.
        // Keep the larger projected field of the south view at the edges
        // until the nearer camera covers the full view.
        const k=smooth(portion,.390,.656),farWeight=(1-smooth(portion,.785,.99))
        const nearWeight=k*power
        const layerWeight=farWeight*(power-nearWeight)/Math.max(.0001,1-nearWeight)
        if(k<.004){scene=base;setOpacity(base,power,soft)}
        else if(farWeight<.003||power<.999&&k>.997){scene=front;setOpacity(front,power,soft)}
        else {
         scene=base;second=front
         setOpacity(base,power>.999?farWeight:layerWeight,soft)
         setOpacity(front,nearWeight,soft+.018*(1-smooth(portion,.48,.72)))
        }
       }
      }
      vis=p
      du=atan2(sin(state.a-p.a),cos(state.a-p.a))/(p.hfov*deg)
      dv=-(state.p-p.p)/(p.vfov*deg)
     }
    }
   }
  }
  root.dataset.real=vis?.id||''
  root.dataset.layer=power.toFixed(3);root.dataset.shift=distance.toFixed(3)
  return field
 }
 function draw(cam){
  if(!vis||!scene)return
  const before=renderer.autoClear
  renderer.autoClear=false
  renderer.clearDepth()
  renderer.render(scene.layer,cam)
  if(second){renderer.clearDepth();renderer.render(second.layer,cam)}
  renderer.autoClear=before
 }
 function resolve(cam){
  if(!vis||!scene||vis.kind!=='walk'||second)return null
  return ground(scene,cam,power,du*.44,dv*.44)
 }
 return {estimate,draw,toggle,resolve,get shot(){return vis},get enabled(){return enabled},
  warm(q){if(!q)return Promise.resolve();const i=load(q);return new Promise(resolve=>{
   let at=performance.now()
   const tick=()=>i.ready||performance.now()-at>4300?resolve():requestAnimationFrame(tick)
   tick()
  })}}
}
