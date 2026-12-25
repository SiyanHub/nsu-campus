import * as T from 'three'
import {vr,vrById} from './reality.js'
import {landHeight} from './grade.js'
import {shared} from './materials.js'

// General radial camera matched to the visible projections of the historical
// tour. Everything in the cubemap comes from the current offline model.
// No streaming viewer, audio or panorama imagery is requested here.
const $=s=>document.querySelector(s)
const {PI,min,max,hypot,cos,sin,atan2}=Math,D=PI/180
const wrap=a=>((a/D%360+360)%360).toFixed(0)%360
const opening=42923
const list=vr.stations.filter(p=>p.origin)
const hue=s=>String(list.indexOf(s)+1).padStart(2,'0')
const vertexShader=`varying vec2 at;
void main(){
 at=uv-.5;
 gl_Position=vec4(position.xy,0.,1.);
}`
const fragmentShader=`varying vec2 at;
uniform vec3 forward,right,above;
uniform float aspect,scale,bias,warp;
uniform samplerCube dome;
uniform sampler2D sphere;
uniform bool local;
void main(){
 vec2 q=at*vec2(aspect,1.)*2./scale;
 float l=dot(q,q),c=1.-warp;
 float z=(sqrt(1.+l*(1.-2.*warp))-l*warp*c)/(1.+l*c*c);
 vec3 ray=z*forward+(warp+c*z)*(q.x*right+q.y*above);
 if(local){
  vec2 uv=vec2(fract(.5+atan(ray.x,-ray.z)*.159154943-bias),.5+asin(clamp(ray.y,-1.,1.))*.318309886);
  gl_FragColor=vec4(texture2D(sphere,uv).rgb,1.);
 }else{
  vec3 color=textureCube(dome,ray).rgb;
  gl_FragColor=vec4(color,1.);
 }
 #include <colorspace_fragment>
}`
export function sphereTour({renderer,scene,sky,trees,data,redraw,before,after,walk,menu}){
 const panel=$('#spherical'),pins=$('#pins'),sensor=$('#sensor')
 const tag=$('#sphereTag'),head=$('#sphereTitle'),source=$('#sphereCredit')
 const page=new T.Scene(),fixed=new T.Camera(),cam=renderer.domElement
 const watch=$('#view')
 let a=0,p=0,f=1,pointer=null,current=null,changed=false,hotspots=true,waiting=null
 let cube=null,capture=null,lastDrawn='',loaded=new Map(),picked=null
 const forward=new T.Vector3(),right=new T.Vector3(),above=new T.Vector3()
 const config={forward:{value:forward},right:{value:right},above:{value:above},
  dome:{value:null},sphere:{value:null},local:{value:false},bias:{value:0},warp:{value:.5},aspect:{value:1},scale:{value:1}}
 const shader=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:config,depthTest:false,depthWrite:false,toneMapped:false})
 const screen=new T.Mesh(new T.PlaneGeometry(2,2),shader)
 screen.frustumCulled=false;page.add(screen)
 const buttons=new Map()
 const useFile=$('#useSphere')
 function resetFrame(){
  if(!current)return
  if(current.frame&&!picked){
   a=current.frame.heading*D;p=current.frame.pitch*D;f=current.frame.scale*2
  }else if(current.sid===opening&&!picked){
   a=vr.projection.screenBearing*D;p=PI/2;f=vr.projection.f_over_h
  }else{
   const [x,z]=current.origin
   const target=data.items.find(i=>i.id===current.spot)
   let [u,v]=target&&hypot(target.x-x,target.z-z)>39?[target.x,target.z]:[-46,-106]
   if(current.sid===37369)[u,v]=[-78,-402]
   if(current.sid===36424)[u,v]=[-27,-240]
   a=atan2(u-x,z-v)
   p=picked?.014:Math.min(.72,Math.atan2(current.renderHeight*.76,hypot(u-x,v-z)))
   f=1.36
  }
  redraw()
 }
 function refresh(){
  config.warp.value=current.frame?.k??.5
  config.local.value=!!picked
  config.sphere.value=picked?.texture||null
  config.bias.value=picked?.bias||0
  tag.textContent=picked?'本机导入的全景照片':'三维模型全景　/　校方历史视线'
  head.textContent=current.title
  source.href=current.url
  $('#sphereKind').textContent=picked?'按 , 和 . 旋转照片以对齐方位，按 R 对照模型。文件仅在当前页面中使用。':current.frame?'按'+current.title+'公开画面的 '+current.frame.controlCount+' 个参照点估计视角。按 Home 恢复构图。':'拍摄位置与高度按公开线索估计。拖动环视，滚轮缩放，点地标切换。'
  useFile.hidden=!loaded.has(current.sid)
  useFile.textContent=picked?'看模型':'看本地照片'
  pins.replaceChildren()
  buttons.clear()
  for(const b of current.bearings){
   if(buttons.has(b.to)||!vrById(b.to)?.origin)continue
   const button=document.createElement('button')
   button.innerHTML='<i></i><span>'+b.label+'</span>'
   button.dataset.bearing=b.to
   button.title=b.label+' · 原站视线约 '+b.angle.toFixed(1)+'°'
   button.onclick=()=>open(vrById(b.to))
   buttons.set(b.to,{button,b})
   pins.append(button)
  }
  $('#sphereCount').textContent=hue(current)+' / '+list.length
  $('#sphereNote').hidden=true
  redraw()
 }
 function open(q){
  if(!q?.origin)return
  if(!current)before()
  document.body.classList.remove('clear','moving')
  document.body.classList.add('sphereActive')
  panel.hidden=false
  pointer=null
  current=q;changed=true
  picked=loaded.get(q.sid)||null
  refresh()
  resetFrame()
  $('#sphereExit').focus({preventScroll:true})
 }
 function stop(){
  if(!current)return
  current=pointer=null
  watch.removeAttribute('data-sphere')
  watch.removeAttribute('data-sphere-lens')
  watch.removeAttribute('data-sphere-kind')
  watch.removeAttribute('data-sphere-bias')
  document.body.classList.remove('sphereActive','sphereClean')
  panel.hidden=true
  $('#sphereNote').hidden=true
  pins.replaceChildren()
  buttons.clear()
  if(cube){cube.dispose();cube=null;capture=null;config.dome.value=null}
  after();redraw()
 }
 function shift(step){
  open(list[(list.indexOf(current)+step+list.length)%list.length])
 }
 function toGround(facing=false,key=null){
  const q=current
  if(!q)return
  const yaw=a
  stop();walk(q,facing?yaw:null,key)
 }
 function toMap(){
  const sid=current?.sid
  stop();menu(sid)
 }
 function captureSite(){
  if(!cube){
   const size=Math.min(renderer.capabilities.maxCubemapSize,innerWidth>1640?1536:1152)
   cube=new T.WebGLCubeRenderTarget(size,{minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true})
   capture=new T.CubeCamera(.15,14000,cube)
  }
  const [x,z]=current.sid===opening?vr.projection.ground:current.origin
  capture.position.set(x,landHeight(x,z,data)+current.renderHeight,z)
  capture.updateMatrixWorld(true)
  const old=[scene.fog.near,scene.fog.far,sky.visible,sky.position.clone()]
  scene.fog.near=266;scene.fog.far=current.sid===opening?2650:1640
  shared.probe.value=0;shared.mirrorHeight.value=1e6
  sky.visible=true;sky.position.copy(capture.position)
  trees.update(capture,capture.position.y>131)
  try{capture.update(renderer,scene)}
  finally{
   sky.visible=old[2];sky.position.copy(old[3])
   scene.fog.near=old[0];scene.fog.far=old[1]
  }
  config.dome.value=cube.texture
  changed=false
 }
 function render(){
  if(changed)captureSite()
  forward.set(sin(a)*cos(p),-sin(p),-cos(a)*cos(p))
  right.set(cos(a),0,sin(a))
  if(current.frame)right.applyAxisAngle(forward,-current.frame.roll*D)
  above.crossVectors(right,forward)
  config.scale.value=f;config.aspect.value=innerWidth/innerHeight
  renderer.render(page,fixed)
  sensor.textContent='方位 '+wrap(a)+'°　俯角 '+(p/D).toFixed(0)+'°'
  const occupied=[]
  for(const {button,b} of buttons.values()){
   if(!hotspots){button.hidden=true;continue}
   // Matching forward projection of the published angular hotspots.
   const marker=current.frame?.visibleMarkers?.[b.to]
   let h=(marker?.angle??b.angle)*D,t=(marker?.elevationDown??b.atv)*D
   const ray=new T.Vector3(sin(h)*cos(t),-sin(t),-cos(h)*cos(t))
   const warp=config.warp.value,den=warp+(1-warp)*forward.dot(ray)
   const k=den>.001 ? .5*f*innerHeight/den : NaN
   const x=innerWidth*.5+k*right.dot(ray), y=innerHeight*.5-k*above.dot(ray)
   let show=Number.isFinite(x+y)&&x>72&&x<innerWidth-72&&y>118&&y<innerHeight-115
   if(occupied.some(([u,v])=>Math.abs(u-x)<129&&Math.abs(v-y)<52))show=false
   button.hidden=!show
   if(!show)continue
   occupied.push([x,y])
   button.style.left=x+'px';button.style.top=y+'px'
  }
  watch.dataset.sphere=String(current.sid)
  watch.dataset.sphereLens=[wrap(a),Math.round(p/D),f.toFixed(5)].join(',')
  watch.dataset.sphereKind=picked?'import':'model'
  watch.dataset.sphereBias=picked?picked.bias.toFixed(6):''
 }
 const movement=(x,y)=>{
  const speed=Math.min(.007,2/(innerHeight*f))
  a-=x*speed;p=max(-PI/2,min(PI/2,p-y*speed))
  redraw()
 }
 function action(e){
  if(!current)return
  if(e.type==='wheel'){
   f=min(5.8,max(.17,f*Math.exp(-Math.sign(e.deltaY)*.127)))
   redraw();e.preventDefault();return
  }
  if(e.type==='pointerdown'){
   cam.setPointerCapture(e.pointerId)
   pointer=[e.clientX,e.clientY];e.preventDefault();return
  }
  if(e.type==='pointermove'){
   if(!pointer)return
   movement(e.clientX-pointer[0],e.clientY-pointer[1])
   pointer=[e.clientX,e.clientY];return
  }
  pointer=null
 }
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','dblclick','wheel']){
  cam.addEventListener(type,e=>{if(!current)return;e.stopImmediatePropagation();action(e)},{capture:true,passive:false})
 }
 function changeSource(){
  if(!current||!loaded.has(current.sid))return
  picked=picked?null:loaded.get(current.sid)
  refresh();redraw()
 }
 function toggle(){
  hotspots=!hotspots
  $('#spherePins').setAttribute('aria-pressed',hotspots)
  redraw()
 }
 window.addEventListener('keydown',e=>{
  if(!current)return
  const key=e.code
  e.stopImmediatePropagation()
  if(key==='Tab'||key==='Enter'||key==='Space')return
  e.preventDefault()
  if(key==='Escape'){stop();return}
  if(key==='KeyV'){toMap();return}
  if(key==='KeyH'){document.body.classList.toggle('sphereClean');return}
  if(key==='KeyL')toggle()
  if(key==='KeyR')changeSource()
  if(key==='Home')resetFrame()
  if(key==='BracketLeft'||key==='BracketRight'){shift(key==='BracketLeft'?-1:1);return}
  if(['KeyW','KeyA','KeyS','KeyD'].includes(key)){toGround(true,key);return}
  if(picked&&['Comma','Period'].includes(key)){
   picked.bias+=(key==='Period'?1:-1)*(e.shiftKey?5:1)/360
   config.bias.value=picked.bias;redraw()
  }
  if(key==='ArrowLeft'||key==='ArrowRight')movement(key==='ArrowLeft'?17:-17,0)
  if(key==='ArrowUp'||key==='ArrowDown')movement(0,key==='ArrowUp'?17:-17)
  if(key==='Equal'||key==='Minus'){f=min(5.8,max(.17,f*(key==='Minus'?.87:1.15)));redraw()}
 },true)
 const file=$('#sphericalFile')
 file.onchange=async()=>{
  const source=file.files?.[0],q=current
  file.value=''
  if(!source||!q)return
  let url=URL.createObjectURL(source)
  try{
   if(!['image/jpeg','image/png','image/webp'].includes(source.type))throw Error('请选择 JPG、PNG 或 WebP 图片。')
   const img=new Image()
   img.src=url
   await img.decode()
   if(current!==q)return
   if(Math.abs(img.width/img.height-2)>.06)throw Error('需要宽高比为 2∶1 的等距柱状全景原图。')
   if(img.width>renderer.capabilities.maxTextureSize)throw Error('全景图超过本机显卡可用尺寸。')
   const texture=new T.Texture(img)
   texture.colorSpace=T.SRGBColorSpace;texture.wrapS=T.RepeatWrapping;texture.needsUpdate=true
   loaded.get(q.sid)?.texture.dispose()
   if(loaded.size>=3&&!loaded.has(q.sid)){
    const id=loaded.keys().next().value;loaded.get(id).texture.dispose();loaded.delete(id)
   }
   picked={texture,bias:(q.heading||q.frame?.heading||0)/360}
   loaded.set(q.sid,picked)
   a=(q.heading??q.frame?.heading??0)*D;p=0;f=1.38
   refresh()
  }catch(err){
   $('#sphereNote').textContent=err.message;$('#sphereNote').hidden=false
  }finally{URL.revokeObjectURL(url)}
 }
 $('#sphereExit').onclick=stop
 $('#sphereMap').onclick=toMap
 $('#landHere').onclick=()=>toGround()
 $('#sphereLeft').onclick=()=>shift(-1)
 $('#sphereRight').onclick=()=>shift(1)
 $('#spherePins').onclick=toggle
 $('#sphereReset').onclick=resetFrame
 $('#loadSphere').onclick=()=>file.click()
 useFile.onclick=changeSource
 return {open,stop,render,get active(){return !!current}}
}
