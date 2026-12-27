import {evening,projectors} from './evening.js'
import {options,settings,walkSpeed} from './controls.js'
import {collision} from './walk.js'
import {launchMap} from './launchMap.js'
import {pathFollower} from './travel.js'
import {mountains} from './foothills.js'
import {terrain} from './kernel.js'
import {landHeight,firstLawnHit} from './grade.js'
import * as T from 'three'
import {realSurface,views,shotById,vr,isSample} from './reality.js'
import {walkingTargets} from './walk.js'
import {sphereTour} from './panorama.js'
import {navigatorPanel} from './navigation.js'
import {localProbe,prepareWalk} from './probe.js'
import {lakeReflections} from './reflections.js'
import {contactPass} from './lighting.js'
import {photoAlbum} from './album.js'
import {style,shared,skyDome,materialsFor} from './materials.js'
import {carBatches} from './vehicles.js'
import {railBatches} from './railing.js'
import {forest} from './forest.js'
import {landscape,lawnGrass} from './ground.js'
import {pairedFlight} from './airpair.js'
import {unpack} from './binary.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const {abs,sin,cos,tan,hypot,PI,min,max,round}=Math,deg=PI/180,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),rad=180/PI
const data=window.campusData,geo=window.topo,G=data.grid
const by=id=>data.items.find(i=>i.id===id)
function coords(area,u,v){
 const {x,z,a,k,u:cx,v:cz}=G[area],t=a*deg,c=cos(t),s=sin(t)
 return [x+k*(c*(u-cx)-s*(v-cz)),z+k*(s*(u-cx)+c*(v-cz))]
}
const ht=(x,z)=>landHeight(x,z,data)
let returnPoint=null,steady=false,pairControl
let hemisphere,splashes
function changeLight(on,manual=false){
 evening.value=on?1:0
 body.dataset.lighting=on?'evening':'day'
 const btn=$('#twilight')
 btn.setAttribute('aria-pressed',String(on))
 btn.classList.toggle('active',on)
 btn.title=on?'回到日光 (B)':'切换模拟暮色 (B)'
 splashes.visible=on
 hemisphere.color.set(on?0xbacffd:0xdde8ee)
 hemisphere.groundColor.set(on?0xdfbea9:0xdacdb4)
 hemisphere.intensity=on?.821:1.87
 sun.intensity=on?.359:2.22
 sun.color.set(on?0xbfd4fb:0xfff3de)
 scene.fog.color.set(on?0x466d99:0xccd5d6)
 scene.fog.near=on?275:660
 scene.fog.far=on?1740:2150
 shadowPos={}
 capture.reset()
 if(manual){
  if(real.enabled)real.toggle()
  if(data.public)toast(on?'模拟暮色 · 灯光分布为估计':'日光模型',2000)
 else toast(on?'模拟暮色 · 灯光参照健康园航拍推估　R 恢复实拍':'日光模型 · R 恢复实拍',2450)
 }
 dirty=true
}
let travel,sphere,reflectWater,composite,album,real,guide,air=null,activePlace='',walkingFov=settings.fov,velocityX=0,velocityZ=0,gait=0,bob=0
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
const icons={
 control:'M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 0-5 0a2.5 2.5 0 1 0 5 0M17 17a2.5 2.5 0 1 0-5 0a2.5 2.5 0 1 0 5 0',
 moon:'M20.9 13.1A9 9 0 0 1 10.8 3a9.2 9.2 0 1 0 10.1 10.1zM17 2v7m-3.5-3.5h7',
 scan:'M8 3H3v5m13-5h5v5m0 8v5h-5m-8 0H3v-5m2-3 4-4 4 4 2-2 4 4M5 17h14m-3-10h.1',
 vr:'M2 7Q2 5 4 5h16q2 0 2 2v9q0 2-2 2h-4l-3-3h-2l-3 3H4q-2 0-2-2zM5 10a2 2 0 1 1 4 0 2 2 0 1 1-4 0m10 0a2 2 0 1 1 4 0 2 2 0 1 1-4 0',
 photo:'M2 6h5l2-3h6l2 3h5v14H2zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 pin:'M20 10C20 16 12 22 12 22S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
 info:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 11v6m0-10v.4',
 key:'M8 7c1-5 9-5 9 0s-5 3-5 8m0 3v.4M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0',
 search:'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15l6 6',
 cube:'m12 2 9 5v10l-9 5-9-5V7zm0 10v10m-9-15 9 5 9-5',
 layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
 person:'M15 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0M6 13l2-4 4-1 3 4 4 1m-7-5-2 6 5 3 1 5m-5-7-2 4-4 2',
 plus:'M12 4v16M4 12h16',minus:'M4 12h16',close:'m5 5 14 14M5 19 19 5',
 measure:'M2 15 15 2l7 7L9 22Zm11-11 3 3M10 7l2 2m-5 1 3 3m-6 0 2 2',
 full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 gate:'M2 20h20M4 17V4h2v13m3 0V4h2v13m3 0V4h2v13m3 0V4h2v13',
 tower:'M5 21h14m-13-12 6-6 6 6H6Zm2 0v12m8-12v12m-4-11v2m0 3v4M12 1v2',
 lake:'M2 18q3-3 5 0t5 0 5 0 5 0M2 13q3-3 5 0t5 0 5 0 5 0M5 10a7 7 0 0 1 14 0',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
 field:'M3 5h18v14H3zM12 5v14m3-7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M3 9h3v6H3m18 0h-3V9h3'
}
const ico=(key,w=18)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg>'
for(let b of all('[data-ico]')){b.innerHTML=ico(b.dataset.ico)+b.innerHTML;if(b.title)b.setAttribute('aria-label',b.title)}
let flash
function toast(t,ms=2400){$('#notice').hidden=false;$('#notice').textContent=t;clearTimeout(flash);flash=setTimeout(()=>$('#notice').hidden=true,ms)}
let cars,rails,trees,blades,capture,renderer,model,scene,cam,sky,sun,persp,ortho,land,selected='',mode='fly',bank='M',tags=true,measuring=false,dirty=true,flight=null
let state={x:0,z:0,d:840,a:28*deg,p:46*deg},mouseDown=null,keys=new Set(),pins=[],ruler=new T.Group(),shadowPos={},last=0
const tmp=new T.Vector3(),ray=new T.Raycaster(),groundPlane=new T.Plane(new T.Vector3(-data.plane[1],1,-data.plane[2]).normalize(),0)
const fov=40,K=2*tan(fov*.5*deg),target=new T.Vector3()
const body=$('#view')
let terrainBounds=[-628,-624,548,987]
const point=(x,z,d=.1)=>new T.Vector3(x,ht(x,z)+d,z)
// Use the nearest point on the joined centre line, including the fan at
// the turning landing. All coordinates in the run table are world metres.
function stairProfile(segments){
 if(!segments?.length)return ()=>null
 const rows=segments.map(({start:[x,z],end:[u,v],y0,y1,width})=>{
  const a=u-x,b=v-z,len=Math.hypot(a,b)
  return {x,z,a:a/len,b:b/len,len,y0,y1,r:width*.5+.085}
 })
 const xs=segments.flatMap(s=>[s.start[0],s.end[0]]),zs=segments.flatMap(s=>[s.start[1],s.end[1]])
 const pad=max(...rows.map(s=>s.r))+.36
 const west=min(...xs)-pad,east=max(...xs)+pad,north=min(...zs)-pad,south=max(...zs)+pad
 return (x,z)=>{
  if(x<west||x>east||z<north||z>south)return null
  let best=Infinity,level=null
  for(const s of rows){
   const dx=x-s.x,dz=z-s.z,d=dx*s.a+dz*s.b
   if(d<0&&s===rows[0]&&d<-.24)continue
   if(d>s.len&&s===rows.at(-1)&&d>s.len+.71)continue
   const k=clamp(d,0,s.len),d2=(dx-k*s.a)**2+(dz-k*s.b)**2
   if(d2>s.r**2||d2>=best)continue
   best=d2;level=s.y0+(s.y1-s.y0)*k/s.len
  }
  return level
 }
}
const roofStair=stairProfile(data.f12Stairs)
function walkingRise(x,z){
 const arc=data.a8
 if(arc&&abs(x-arc.x)<40&&abs(z-arc.z)<25){
  const u=(x-arc.x)*arc.ux+(z-arc.z)*arc.uz,v=(z-arc.z)*arc.ux-(x-arc.x)*arc.uz
  const h=(u>0?arc.east:arc.west)-v*arc.fall
  const r=terrain.arcade_rise(abs(u),v,h-ht(x,z),arc.half,arc.crown,arc.bend,arc.wall,arc.run)
  if(r>0)return r
 }
 const level=roofStair(x,z)
 if(level!==null)return level-ht(x,z)
 for(const s of data.stairs||[]){
  const dx=x-s.x,dz=z-s.z
  if(Math.abs(dx)>s.w+s.l+1||Math.abs(dz)>s.w+s.l+1)continue
  const u=dx*s.ux+dz*s.uz,v=dz*s.ux-dx*s.uz
  if(u<-.26||u>s.w+.26||v<-.22||v>s.l+.22)continue
  const t=clamp(((s.side>0?u:s.w-u)+.14)/(s.run||1.37),0,1)
  const side=clamp(Math.min(v+.22,s.l+.22-v)/.64,0,1)
  return max(0,s.y-ht(x,z))*t*side
 }
 const r=data.rake
 if(!r)return 0
 const g=G.M,c=cos(g.a*deg),s=sin(g.a*deg),u=g.u+((x-g.x)*c+(z-g.z)*s)/g.k,v=g.v+((z-g.z)*c-(x-g.x)*s)/g.k
 if(v<r.left||v>r.right||u>r.east+1.9||u<r.back-7.4)return 0
 if(u<r.back&&(v<963.2||v>995.8))return 0
 const stairs=clamp((r.east-u)/r.run+.56,0,r.rows)
 return max(0,r.y+r.rise*stairs-ht(x,z))*clamp((r.east-u+1.9)/1.9,0,1)
}
async function init(){
 renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false,logarithmicDepthBuffer:true,preserveDrawingBuffer:true})
 renderer.info.autoReset=false
 renderer.setPixelRatio(min(window.devicePixelRatio,1.45));renderer.setSize(innerWidth,innerHeight)
 body.dataset.core='Rust-WASM-'+blocked.version.toString(16)
 body.appendChild(renderer.domElement)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
 composite=contactPass(renderer)
 scene=new T.Scene();scene.background=new T.Color(0xcadedb);scene.fog=new T.Fog(0xd4e3ea,660,2150)
 hemisphere=new T.HemisphereLight(0xe0edff,0xffe6cd,1.63);scene.add(hemisphere)
 sun=new T.DirectionalLight(0xfff4dc,2.35);sun.castShadow=true
 sun.shadow.mapSize.setScalar(Math.min(4096,renderer.capabilities.maxTextureSize));sun.shadow.bias=-.00012;sun.shadow.normalBias=.16
 sun.shadow.camera.near=40;sun.shadow.camera.far=3600
 scene.add(sun,sun.target)
 persp=new T.PerspectiveCamera(fov,innerWidth/innerHeight,.28,14000)
 ortho=new T.OrthographicCamera(-100,100,100,-100,1,5500)
 cam=persp
 sky=skyDome()
 scene.add(sky,ruler)
 capture=localProbe(renderer,scene,sky)
 let sequence=0
 const stage=text=>{
  const el=$('#loading p')
  if(el)el.textContent=text
  $('#loading').style.setProperty('--portion',String([.16,.38,.55,.72,.89][sequence++]))
  performance.mark(text)
 }
 stage('正在解压两校区模型')
 const glb=await unpack('glb')
 stage('正在读取建筑和材质')
 const parsed=await new GLTFLoader().parseAsync(glb,'')
 stage('正在生成树影和地表细节')
 model=parsed.scene
 const mats=materialsFor(model,renderer)
 cars=carBatches(model,scene,mats)
 rails=railBatches(model,scene,mats)
 trees=forest(renderer,model,scene,mats)
 shared.groundMap.value=landscape(model,trees.points,data)
 blades=lawnGrass(scene,data,shared.groundMap,style)
 for(let item of model.children)item.traverse(o=>{
 if(!o.isMesh)return
 const name=o.material.name
 o.material=mats.get(name)
 o.castShadow=['Steel','Brass','BananaSkin','Campus','Glass','Granite','Limestone','Plaster','Limewash','Rubble','Shingle'].includes(name)||name.startsWith('Nsu')||item.name==='Nearby_buildings_context'
 o.receiveShadow=true;o.geometry.computeBoundingBox()
 })
 scene.add(model);stage('正在载入地形和步行路线');await mountains(scene,data,geo,trees)
 reflectWater=lakeReflections(renderer,scene,model,sky,mats.get('Water'))
 splashes=projectors(scene,data);changeLight(false)
 if(data.public){
  const journeys=$('#journeys')
  journeys.title='三维视角与步行路线 (G)'
  journeys.lastChild.textContent='漫游视角'
  $('#photos').title='三维图集与校方来源链接 (P)'
  $('#photoStage header span').lastChild.textContent=' 模型图集'
  $('#album').setAttribute('aria-label','成都东软学院三维图集')
  $('#photoClose').title='关闭图集 (Esc)'
 }
 real=realSurface(renderer,()=>{dirty=true})
 album=photoAlbum(id=>revisit(id))
 travel=await pathFollower({blocked,keys,toast,elevation:(x,z)=>ht(x,z)+walkingRise(x,z),rise:walkingRise,dirty:()=>dirty=true,
  status:()=>({state,mode}),
  prepare:()=>{keys.clear();velocityX=velocityZ=bob=0;flight=null;mouseDown=null;hideSearch();closeCard();document.body.classList.remove('moving')},
  arrive:q=>{activePlace=shotById(q.id)?q.id:'';if(activePlace)guide.choose(activePlace);walkingFov=settings.fov;dirty=true},
  walked:(distance,dt)=>{
   if((bank==='F'&&state.z<270)||(bank==='M'&&state.z>365))shelter(bank==='F'?'M':'F')
   gait=terrain.advance_phase(gait,distance,dt)
   bob=(reduced||!settings.sway)?0:terrain.eye_lift(gait,distance/(dt||.01))
  }
 })
 guide=navigatorPanel({data,stroll:startWalk,routeTo:p=>travel.goTo(p),canWalk:()=>mode==='walk',launch:revisit,nearby:landFromSphere,over:vrOver,sphere:q=>sphere.open(q),photograph:album,toggle:toggleReal})
 sphere=sphereTour({renderer,scene,sky,trees,data,
  redraw:()=>dirty=true,
  before:()=>{changeLight(false);travel.stop();keys.clear();velocityX=velocityZ=bob=0;flight=null;mouseDown=null;blades(0,0,false);ruler.visible=false;if(document.pointerLockElement)document.exitPointerLock()},
  after:()=>{ruler.visible=true;shadowPos={};ui()},
  walk:landFromSphere,
  menu:sid=>guide.open(true,sid)
 })
 pairControl=pairedFlight({
  status:()=>air,
  activate:rig=>{
   flight=null
   const q=rig.view,d=q.aim,a=q.a,p=q.p
   const x=q.x+sin(a)*cos(p)*d,z=q.zWorld-cos(a)*cos(p)*d
   air={shot:q,d,lift:q.position[1]-ht(x,z)-sin(p)*d,fov:40,stereo:rig}
   state={x,z,d,a,p};activePlace=q.id;dirty=true
  }
 })
 stage('正在准备第一视角')
 initLabels();events();overview('M',false)
 const openId=location.hash.slice(1).toUpperCase()
 if(by(openId)){
 mode='plan';ui();locate(openId);if(flight){state={...flight.b};flight=null}
 }
 if(openId==='FLY'){
 const [x,z]=coords('M',739,384)
 orient({x,z,d:Math.max(258,350*innerHeight/innerWidth),a:35.2*deg,p:11.7*deg},false)
 }
 if(openId==='COVER'){
  const q=JSON.parse($('#stations').textContent).cover
  const [u,v,yaw,pitch,height,fov]=q.pose,[gx,gz]=coords('M',u,v)
  const a=(yaw+G.M.a)*deg-Math.atan((q.principal[0]-q.size[0]*.5)/q.fx)
  const p=-pitch*deg-Math.atan((q.principal[1]-q.size[1]*.5)/(q.fx*q.pixelScaleY))
  const d=160,x=gx+sin(a)*cos(p)*d,z=gz-cos(a)*cos(p)*d
  air={lift:ht(gx,gz)+height-ht(x,z)-sin(p)*d,framing:fov}
  orient({x,z,d,a,p},false);ui()
  toast('按校方 2025 届就业质量报告封面估算的航拍视角 · 三维模型',3800)
 }
 if(!openId||openId==='PICK')walkToHash('FREE-KNOLL')
 else walkToHash(openId)
 window.addEventListener('hashchange',()=>walkToHash(location.hash.slice(1).toUpperCase()))
 if(openId.startsWith('TRAIL-')){
  const trail=window.pathMap.strolls.find(q=>q.id===openId.slice(6))
  if(trail)startWalk(trail)
 }
 if(openId==='AIR-PAIR'){revisit('HILL');pairControl.set(0)}
 if(openId==='PHOTOS')album('T')
 if(openId==='VR')guide.open(true)
 if(openId.startsWith('REAL-')&&shotById(openId.slice(5)))revisit(openId.slice(5))
 if(openId.startsWith('WALK-')&&(spot[openId.slice(5)]||walks[openId.slice(5)]))enter(openId.slice(5))
 if(air?.shot?.multiView)await Promise.all(['HILL','L'].map(id=>real.warm(shotById(id))))
 else if(shotById(activePlace))await real.warm(shotById(activePlace))
 if(openId==='SPHERE'||openId.startsWith('SPHERE-'))sphere.open(vr.stations.find(q=>q.sid===(Number(openId.slice(7))||42923)))
 if(openId==='PICK')$('#pickWalk').click()
 if(mode==='walk'&&!sphere.active){
  $('#loading').style.setProperty('--portion','.94')
  $('#loading p').textContent='正在准备四周景物'
  await prepareWalk(renderer,scene,persp,trees)
  performance.mark('步行材质就绪')
 }
 draw();$('#loading').hidden=true;$('#firstPhoto').remove();requestAnimationFrame(frame)
 performance.mark('首帧完成')
 window.nsuReady=true
}
function camera(){
 let {x,z,d,a,p}=state,r=innerWidth/innerHeight
 let ph=mode==='plan'?PI*.5-.000001:p
 target.copy(point(x,z,mode==='walk'?1.67+bob+walkingRise(x,z):air?.lift||0))
 cam=mode==='plan'?ortho:persp
 if(mode==='walk'||air?.shot?.arcDeg){
 cam.position.copy(target)
 cam.lookAt(target.x+sin(a)*cos(p),target.y-sin(p),target.z-cos(a)*cos(p));cam.near=.085;cam.fov=mode==='walk'?walkingFov:air.fov
 }else{
 let dist=mode==='plan'?2300:d
 cam.position.set(x-sin(a)*cos(ph)*dist,target.y+sin(ph)*dist,z+cos(a)*cos(ph)*dist)
 cam.lookAt(target);cam.near=mode==='plan'?1:max(.28,min(4,d*.012))
 if(cam===ortho){let s=d*K/2;cam.left=-s*r;cam.right=s*r;cam.top=s;cam.bottom=-s}
 else cam.fov=air?.framing||fov
 }
 const lens=real.estimate(state,mode,activePlace,air,cam.fov,r,steady&&mode==='walk')
 body.dataset.steady=String(steady&&mode==='walk')
 if(cam===persp)cam.fov=lens
 guide.status(mode,real.shot,activePlace,real.enabled,air,steady)
 pairControl.visible(mode==='fly',air)
 body.dataset.pair=air?.stereo?air.stereo.portion.toFixed(5):''
 body.dataset.heading=((a*rad%360+360)%360).toFixed(3)
 body.dataset.pitch=(-p*rad).toFixed(3)
 body.dataset.camera=cam.position.toArray().map(v=>v.toFixed(4)).join(',')
 cam.aspect=r;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 body.dataset.fov=cam===persp?cam.fov.toFixed(1):'0';body.dataset.east=x.toFixed(3);body.dataset.north=(-z).toFixed(3);body.dataset.mode=mode;body.dataset.range=d.toFixed(3)
 sky.position.copy(cam.position);sky.visible=mode!=='plan'
 const nearView=mode==='walk'||d<360
 scene.fog.near=mode==='plan'?3400:nearView?32:d*.59
 scene.fog.far=mode==='plan'?5200:(nearView?0:d)+(evening.value?1560:1420)
 let sz=mode==='walk'?125:d<235?190:d<480?400:d<1070?760:1190
 let cx=sz===1190?-40:sz===760&&bank==='M'?-40:x,cz=sz===1190?160:sz===760&&bank==='M'?-100:z
 if(shadowPos.sz!==sz||hypot(shadowPos.x-cx,shadowPos.z-cz)>sz*.36){
 shadowPos={x:cx,z:cz,sz}
 sun.target.position.set(cx,0,cz);sun.position.set(cx+1190,1530,cz+661)
 Object.assign(sun.shadow.camera,{left:-sz,right:sz,bottom:-sz,top:sz});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=sz<300?.042:.15
 sun.shadow.bias=sz<300?-.000025:-.000065
 renderer.shadowMap.needsUpdate=true
 }
 cars(cam,mode==='plan')
 rails(cam,mode==='plan')
 trees.update(cam,mode==='plan')
 blades(x,z,mode==='walk')
 $('#compass').style.transform='rotate('+(-a*rad)+'deg)'
}
function draw(){
 renderer.info.reset()
 dirty=false
 if(sphere?.active){sphere.render();return}
 camera();axisOverlay();updateLabels();if(!document.body.classList.contains('clear'))drawMini()
 const s=state.d*K/innerHeight
 const n=[1,2,5,10,20,50,100,200,500].filter(n=>n/s<125).at(-1)||1
 $('#scale').hidden=mode==='walk'
 $('#scale div').style.width=n/s+'px';$('#scale span').textContent=n+' m'
 if(capture.frame(cam.position,mode==='walk',blades,state.x,state.z))dirty=true
 reflectWater(cam,mode)
 const layer=real.resolve(cam)
 composite(scene,cam,mode==='walk'||mode==='fly',layer)
 if(!layer)real.draw(cam)
 body.dataset.frame=String((Number(body.dataset.frame)||0)+1)
 body.dataset.draw=[renderer.info.render.calls,renderer.info.render.triangles].join(',')
}
function frame(t){
 const dt=clamp((t-last)/1000,0,.06);last=t
 if(flight){
 let r=clamp((t-flight.start)/flight.ms,0,1),v=r*r*(3-2*r)
 for(let k in state)state[k]=flight.a[k]+(flight.b[k]-flight.a[k])*v
 if(r===1)flight=null
 dirty=true
 }
 if((keys.size||mouseDown||sphere.active||flight||mode!=='fly'||$('#journey').open||$('#album').open)&&air?.stereo)pairControl.pause()
 if(air?.stereo&&mode==='fly'&&!sphere.active)pairControl.tick(dt)
 if(travel.active)travel.tick(dt)
 else if(keys.size||(mode==='walk'&&hypot(velocityX,velocityZ)>.001))updateKeys(dt)
 if(dirty)draw()
 requestAnimationFrame(frame)
}
function orient(next,animated=true,ms=720){
 next={...state,...next}
 next.a=state.a+Math.atan2(sin(next.a-state.a),cos(next.a-state.a))
 if(animated&&!reduced)flight={start:performance.now(),ms,a:{...state},b:next}
 else {state=next;flight=null}
 dirty=true
}
function shelter(bankId){
 bank=bankId
 all('[data-bank]').forEach(b=>b.classList.toggle('on',b.dataset.bank===bank))
 let places=bank==='F'?[['FN','入口广场','gate'],['F2','F2 教学区','book'],['P','泳池','lake'],['F15','公寓区','cube'],['F6','F6 图书馆','book']]:
 [['N','北正门','gate'],['T','钟楼','tower'],['L','情人坡','lake'],['W','西门','pin'],['A11','图书馆','book'],['S','体育场','field'],['FN','新校区','pin']]
 $('#places').innerHTML=places.map(([k,t,i])=>'<button data-go="'+k+'" class="'+(k===selected?'chosen':'')+'">'+ico(i,16)+t+'</button>').join('')
 all('[data-go]').forEach(q=>q.onclick=()=>locate(q.dataset.go))
}
function overview(q,animate=true){
 returnPoint=null
 air=null;activePlace=''
 closeCard();$('#search').value='';endMeasure();if(mode==='walk'){switchMode('fly',false);returnPoint=null}
 shelter(q);let ratio=innerWidth/innerHeight,plan=mode==='plan'
 let [x,z,d,a,p]=q==='M'?[-46,-61,plan?1128:934,plan?0:28,49]:q==='F'?[-35,635,plan?763:657,plan?0:24,50]:[-30,204,plan?2220:2135,plan?0:7,60]
 let minD=(q==='M'?1050:q==='F'?780:1360)/ratio*(plan?1.18:1.21)
 orient({x,z,d:max(d,minD),a:a*deg,p:p*deg},animate);ui()
}
function halt(){
 keys.clear();velocityX=velocityZ=bob=0;mouseDown=null;dirty=true
}
function restoreHud(){
 halt();localMenu(false);document.body.classList.remove('moving','clear')
 if(document.pointerLockElement)document.exitPointerLock()
}
function resetHorizon(){
 if(mode==='walk'){state.p=0;walkingFov=settings.fov;flight=null;travel.look();dirty=true}
 else orient({a:0,p:49*deg},true,320)
}
function ui(){
 if(mode!=='walk')document.body.classList.remove('moving')
 all('[data-mode]').forEach(b=>b.classList.toggle('on',b.dataset.mode===mode))
 body.classList.toggle('walk',mode==='walk');$('#cross').hidden=mode!=='walk'
 $('#plus').disabled=$('#minus').disabled=false
 $('#hint span').textContent=mode==='walk'?(document.pointerLockElement?'WASD 移动　Shift 快走　Esc 释放鼠标':settings.capture?'单击转头　WASD 移动　Shift 快走　E 俯瞰':'拖动转头　WASD 移动　Shift 快走　E 俯瞰'):air?.shot?.arcDeg?'按住左键转头　WASD 平移　双击地面步行':mode==='plan'?'拖动平移　滚轮缩放　选择楼栋查看尺寸':'左键旋转　右键平移　滚轮缩放　双击地面步行'
 const goBack=mode!=='walk'&&!!returnPoint&&!selected
 const foot=$('[data-mode="walk"]')
 foot.title=goBack?'回到离开前的步行位置和朝向 (E)':'步行 (E)'
 if(foot.lastChild?.nodeType===3)foot.lastChild.textContent=goBack?'原位返回':'步行'
 $('#tags').classList.toggle('active',tags)
}
function switchMode(next,move=true){
 travel.stop()
 if(next===mode){if(next==='fly'&&air)overview(bank);return}
 air=null
 endMeasure()
 const was=mode
 if(was==='walk'){
  returnPoint={...state,walkingFov,activePlace,bank}
  restoreHud()
 }
 mode=next;halt()
 if(next==='walk'){
  const q=returnPoint
  if(!selected&&q){
   enter('',{x:q.x,z:q.z})
   state.a=q.a;state.p=q.p;state.d=q.d;walkingFov=q.walkingFov;activePlace=q.activePlace
   if(q.bank!==bank)shelter(q.bank)
   ui();return
  }
  enterNear(selected);return
 }
 if(was==='walk'){
  state.p=47*deg;state.d=205
 }
 if(next==='plan'){orient({a:0,d:state.d*(was==='fly'?1.22:1)},move,450)}
 else orient({p:49*deg,d:state.d*(was==='plan'?.83:1)},move,520)
 ui()
}
function closeCard(){selected='';$('#card').hidden=true;all('[data-go]').forEach(b=>b.classList.remove('chosen'));dirty=true}
function locate(id){
 returnPoint=null;air=null
 const q=by(id);if(!q)return
 hideSearch();$('#search').value='';endMeasure()
 if(mode==='walk'){enterNear(id);return}
 selected=id;shelter(q.area)
 const d=q.size?max(...q.size)*2.34+59:id==='S'?397:id==='L'?399:id==='T'?175:id==='FN'?315:191
 let plan=mode==='plan',a=plan?0:(id==='N'?188:id==='T'?35:id==='W'?95:q.area==='F'?26:29)*deg
 let off=id==='T'?-16:0
 orient({x:q.x+sin(a)*off,z:q.z-cos(a)*off,d:max(168,d),a,p:(id==='T'?36:45)*deg})
 let content='<div class="tagline"><strong>'+(q.poi?'地标':id)+'</strong>'+(q.area==='M'?'主校区':'新校区')+'<button id="drop" title="关闭">'+ico('close',17)+'</button></div><h2>'+q.title+'</h2><p>'+q.desc+'</p>'
 if(q.size){
 if(q.sourcePlan)content+='<p><a href="'+q.sourcePlan+'" target="_blank" rel="noopener">查看学校一楼项目平面图 ↗</a></p>'
 let bearing=q.axis===null?'近八角形，无唯一长边':q.axis.toFixed(1)+'° / '+(q.axis+180).toFixed(1)+'°'
 content+='<dl><dt>外包尺寸约</dt><dd>'+q.size.join(' × ')+' m</dd><dt>'+(q.axisLabel||'长边轴向')+'</dt><dd>'+bearing+'</dd><dt>轴向依据</dt><dd>'+q.method+'</dd><dt>模型高度约</dt><dd>'+(q.y-q.base).toFixed(1)+' m</dd><dt>'+(q.front!==undefined?(q.id==='A1'?'原门厅推定朝向':['A3','A4'].includes(q.id)?'庭院开口朝向':q.id==='A11'?'门厅推定朝向':q.id==='F2'?'拱门推定朝向':'历史雨棚朝向'):'主入口朝向')+'</dt><dd>'+(q.front!==undefined?'约 '+q.front.toFixed(1)+'°':'待核实')+'</dd></dl><p>方位角从真北顺时针量取。尺寸、楼高和立面均为估算。'+(q.frontSource?q.frontSource+'。':'')+(q.uncertain?'形体仍待复核。':'')+'</p>'
 }
 content+='<div class="detail-actions">'+(q.size?'<button id="alignment" class="primary">'+ico('layers',15)+'核对轴向</button>':'')+'<button class="primary" id="here">'+ico('person',15)+'到附近步行</button></div>'
 $('#card').innerHTML=content;$('#card').hidden=false;$('#drop').onclick=closeCard;$('#here').onclick=()=>enterNear(id);if(q.size)$('#alignment').onclick=()=>{switchMode('plan',false);orient({x:q.x,z:q.z,d:max(160,d),a:0})}
}

const blocked=collision(data,terrainBounds)
const walks=walkingTargets(data,window.pathMap,views)
function clearPoint(x,z){
 if(!blocked(x,z))return [x,z]
 for(let r=1;r<95;r+=1.2)for(let i=0;i<30;i++){
 const a=i*.20944,u=x+r*sin(a),v=z+r*cos(a)
 if(!blocked(u,v))return [u,v]
 }
 return coords('M',601,637)
}
const spot={
 PINES:[575,519,601,553,-.85],HALLWAY:[1024,249,850,249,4.5],
 E3FIELD:[1397,857,1396,780,6.44],FSTAIRS:[762.398,294,762.398,247,8.7],
 JUMP:[1437,1161,1437,1184,-3.5],EASTNET:[1513,951,1528,884,3.55],
 WESTGATE:[55,1019,153,1019,2],PARKGATE:[522,982,522,884,2],IRON:[112,960,52,980,1.75],
 COURT:[138.25,572,100,623,1.35],COURTLANE:[151,580,128,702,2],PARKN:[751,88,751,182,3],
 KNOLL:[656,672,696,550,5.74],GROVE:[561.4,1017.3,525.4,993.3,8.84],BAMBOO:[698,713,751,631,3.9],
 HILLCREST:[543,652,719,613,-2.1],WATERWAY:[461,750,445,645,2.4],GARDEN:[830.11,540.45,904.2,564.2,2.15],
 E2P:[834.7,746.5,843.1,714.8,5.85],
 FC:[599,835,601,750,5.5],FA:[372.6,785.48,277,784.4,1], N2:[597,37,596,199,6],TREE:[631,660,741,522,4.4],
 J:[671,534,816,373,5.7],K:[576,919,748,405,2.4],TOP:[809,421,816,373,48],RED:[608,275,712,338,5.2],GREY:[471,1024,438,1059,10.5],
 T:[791,482,816,373,21.4],N:[508,31,548,91,5.7],W:[95,1019,128,1019,1.1],L:[619,607,755,358,4.1],S:[1414,980,1285,980,4.1],A11:[394,157.5,358,157.5,5],FN:[522,941,514,858,5.7],P:[410,667],F2:[546,916,515,853,10],A3:[568,394,674,395,4.6],A4:[584,379,504,395,6],A1:[965,222,966,266,9.2]
}
Object.assign(spot,{
 SIDE:[1287,131,1287,64,2.5],RING:[1017,710,957,680,6],A6E:[389.632,543.752,816,373,6.46],
 A6:[243,646,243,595,9.5],A7V:[658,1005,697,1007,11],A8:[1283.8,652.5,1223,652.5,10.2],A8V:[1096,650,1150,650,8],W2:[95,1019,128,1019,1.1]
})
for(const q of views){
 if(q.aim)continue
 const a=q.yaw*deg
 spot[q.id]=[q.u,q.v,q.u+100*sin(a),q.v-100*cos(a),q.pitch]
}
// Restorable eye-level locations use the same grid as the glTF builder. Angle
// in degrees from local plan north. Reject invalid hashes before moving.
function walkToHash(key){
 if(key==='FREE'||key.startsWith('FREE-')){
  const id=key==='FREE'?'N':key.slice(5)
  if(!spot[id]&&!walks[id])return false
  enterNear(id)
  if(id==='T'||id==='N')state.p=id==='T'?-.165:-.084
  return true
 }
 if(!/^AT-[MF],[-0-9.,]+$/.test(key))return false
 const [sheet,...nums]=key.slice(3).split(',')
 if(nums.length!==5||nums.some(q=>!q||!Number.isFinite(+q)))return false
 const [u,v,yaw,tilt,focal]=nums.map(Number)
 if(u<0||u>1800||v<0||v>1440||Math.abs(yaw)>360||Math.abs(tilt)>78||focal<21||focal>78)return false
 const [x,z]=coords(sheet,u,v)
 if(blocked(x,z))return false
 enter('',{x,z})
 state.a=(yaw+G[sheet].a)*deg;state.p=-tilt*deg;walkingFov=focal;dirty=true
 return true
}
function bookmark(){
 const {x,z,a,k,u,v}=G[bank],t=a*deg,X=(state.x-x)/k,Z=(state.z-z)/k
 const args=[u+X*cos(t)+Z*sin(t),v+Z*cos(t)-X*sin(t),((state.a*rad-a)%360+360)%360,-state.p*rad,walkingFov]
 const tag='#AT-'+bank+','+args.map(n=>+n.toFixed(4)).join(',')
 try{history.replaceState(null,'',tag)}catch{location.hash=tag}
 toast('当前步行位置和朝向已写入地址栏，可添加浏览器书签',2800)
}
function setSteady(value,show=true){
 steady=data.public||!!value
 const btn=$('#steady')
 btn.setAttribute('aria-pressed',String(steady))
 btn.title=steady?'恢复实拍镜头 (F)':'固定步行视角，经过实拍点时不改变焦距 (F)'
 walkingFov=settings.fov
 dirty=true
 const compare=$('#realSwitch')
 compare.setAttribute('aria-pressed',String(!steady&&real.enabled))
 compare.querySelector('span').textContent=steady?'照片对照':real.enabled?'实景':'模型'
 if(show&&!data.public)toast(steady?'定焦步行 · 视角保持稳定，滚轮可调整':'已恢复实拍点的原始镜头',1900)
}
function toggleReal(){
 if(data.public){guide.open();return}
 pairControl?.pause()
 if(steady&&mode==='walk'){
  setSteady(false,false)
  changeLight(false)
  if(!real.enabled)real.toggle()
  toast('已恢复实拍镜头 · G 选择机位')
  return
 }
 const active=real.toggle()
 if(active)changeLight(air?.shot?.id==='FN')
 toast(active?'已开启实拍重建 · 按 G 选择机位':'已切换至三维模型 · 再按 R 恢复实景',1850)
}
function startWalk(plan){
 if(document.pointerLockElement)document.exitPointerLock()
 const [x,z]=plan.points[0]
 enter('',{x,z});state.a=plan.angle;state.p=-.013
 if(!travel.follow(plan,null))toast('起点附近有障碍，请选择其他路线')
 else toast('按 WASD 随时接管，按住 Shift 加速',2100)
}
function revisit(id){
 returnPoint=null
 travel.stop()
 const q=shotById(id)
 if(!q)return
 if(q.multiView)for(const key of ['HILL','L'])real.warm(shotById(key))
 setSteady(false,false)
 changeLight(id==='FN')
 keys.clear();hideSearch();guide.choose(id)
 if(!real.enabled)real.toggle()
 if(!q.aim){enter(id,null,true);return}
 if(document.pointerLockElement)document.exitPointerLock()
 flight=null;endMeasure();closeCard();shelter(q.area)
 velocityX=velocityZ=bob=0
 const d=q.aim,a=q.a,p=q.p,r=q.arcDeg?0:d,x=q.x+sin(a)*cos(p)*r,z=q.zWorld-cos(a)*cos(p)*r
 air={shot:q,d,lift:q.position[1]-ht(x,z)-sin(p)*r,fov:40}
 activePlace=id;mode='fly'
 state={x,z,d,a,p}
 ui();dirty=true
}
function landFromSphere(q,heading=null,key=null){
 if(!q?.origin)return
 if(q.frame&&[36424,37369,171637].includes(q.sid)){
  const [x,z]=q.origin
  enter('',{x,z})
  state.a=q.frame.heading*deg
  state.p=q.sid===171637?q.frame.pitch*deg:-.093
 }else enter(q.spot)
 if(heading!==null){
  state.a=heading
  state.p=Math.abs(q.frame?.pitch??90)<12?q.frame.pitch*deg:.033
 }
 if(key)keys.add(key)
 body.dataset.fromSphere=q.sid
 dirty=true
}
function vrOver(q){
 travel.stop()
 const proj=vr.projection,opening=q.sid===42923
 if(document.pointerLockElement)document.exitPointerLock()
 const [gx,gz]=opening?proj.ground:q.origin
 const a=opening?proj.screenBearing*deg:Math.atan2(-45-gx,gz+105)
 const p=opening?1.52:1.21,h=opening?proj.height:q.frame?max(45,q.frame.height):159
 const d=h/sin(p),x=gx+sin(a)*cos(p)*d,z=gz-cos(a)*cos(p)*d
 air={lift:ht(gx,gz)-ht(x,z)};activePlace='';endMeasure();closeCard();shelter('M')
 mode='fly';orient({x,z,d,a,p},false);ui()
 toast(q.title+' · '+(opening?'按全景开场的估计中心俯瞰':q.frame?'从拟合机位向下俯瞰':'按视线估计平面位置，高度为示意'),3400)
}
// A building lookup and its route share a destination. Explicit photos
// and the VR landing controls retain their own fitted camera positions.
function enterNear(id){
 const target=by(id)?.size&&walks[id]
 if(!target)return enter(id)
 enter('',{x:target.x,z:target.zWorld})
 activePlace=id;state.a=target.a;state.p=target.p;dirty=true
 ui()
}
function enter(id='',pointIn=null,reference=false){
 returnPoint=null
 travel.stop()
 if(!reference)setSteady(true,false)
 air=null;keys.clear();if(shotById(id))guide.choose(id)
 flight=null;endMeasure();let q=by(id),x=state.x,z=state.z,a=state.a
 if(!q&&spot[id]){
 const [u,v,l,b]=spot[id]
 ;[x,z]=coords((id.startsWith('F')||id==='PARKN'||id==='PARKGATE')?'F':'M',u,v);const [tx,tz]=coords((id.startsWith('F')||id==='PARKN'||id==='PARKGATE')?'F':'M',l,b);a=Math.atan2(tx-x,z-tz)
 }else if(q){
 if(spot[id])[x,z]=coords(q.area,...spot[id])
 else if(walks[id]){x=walks[id].x;z=walks[id].zWorld}
 else{
 const r=max(...q.size)/2+9
 for(let i=0;i<16;i++){
 let k=G[q.area].a*deg+PI*i/8,u=q.x-r*sin(k),v=q.z+r*cos(k)
 if(!blocked(u,v)){x=u;z=v;break}
 }
 }
 let [tx,tz]=spot[id]?.length>2?coords(q.area,spot[id][2],spot[id][3]):[q.x,q.z]
 a=!spot[id]&&walks[id]?walks[id].a:Math.atan2(tx-x,z-tz)
 }else if(pointIn){x=pointIn.x;z=pointIn.z}
 else if(state.d>465||hypot(x-by('T').x,z-by('T').z)<40&&state.d>110){
 const s=bank==='F'?'FN':'T';id=s
 ;[x,z]=coords(by(s).area,...spot[s]);const [tx,tz]=coords(by(s).area,spot[s][2],spot[s][3]);a=Math.atan2(tx-x,z-tz)
 }
 ;[x,z]=clearPoint(x,z)
 state={...state,x,z,a,p:(!spot[id]&&walks[id])?walks[id].p:-(spot[id]?.[4]??(id?7.4:2.5))*deg}
 activePlace=id;walkingFov=settings.fov;velocityX=velocityZ=gait=bob=0
 mode='walk';closeCard();shelter(z>329?'F':'M');ui();dirty=true
}
function move(dx,dz){
 if(mode==='walk'){
 let n=max(1,Math.ceil(hypot(dx,dz)/.32))
 for(let i=0;i<n;i++){
 const {x,z}=state
 const [a,b]=blocked.sweep(x,z,dx/n,dz/n)
 if(abs(walkingRise(a,b)-walkingRise(x,z))<.36){
  state.x=a;state.z=b
 }else{
  for(const [tx,tz] of [[a,z],[x,b]])if(!blocked(tx,tz)&&abs(walkingRise(tx,tz)-walkingRise(x,z))<.36){
   state.x=tx;state.z=tz;break
  }
 }
 }
 if((bank==='F'&&state.z<270)||(bank==='M'&&state.z>365))shelter(bank==='F'?'M':'F')
 }else{
 state.x=clamp(state.x+dx,-565,454);state.z=clamp(state.z+dz,-565,955)
 }
 dirty=true
}
function updateKeys(dt){
 let k=q=>Number(keys.has(q)),f=k('KeyW')-k('KeyS'),r=k('KeyD')-k('KeyA')
 let yaw=k('ArrowRight')-k('ArrowLeft'),pitch=k('ArrowDown')-k('ArrowUp')
 if(!f&&!r&&!yaw&&!pitch&&mode!=='walk')return
 flight=null
 if(mode!=='plan'){
 state.a+=yaw*dt*1.55
 state.p=mode==='walk'||air?.shot?.arcDeg?clamp(state.p+pitch*dt*1.15,-1.42,1.35):clamp(state.p+pitch*dt*1.15,.10,1.55)
 }else{r+=yaw;f-=pitch}
 let speed=mode==='walk'?walkSpeed(k('ShiftLeft')||k('ShiftRight')):state.d*.39
 const u=dt*speed/max(1,hypot(r,f)),t=state.a
 if(mode==='walk'){
 const drive=Number(Boolean(r||f))
 const nx=(r*cos(t)+f*sin(t))*speed/max(1,hypot(r,f)),nz=(r*sin(t)-f*cos(t))*speed/max(1,hypot(r,f))
 velocityX=settings.smooth?terrain.walk_filter(velocityX,nx,dt,drive):nx
 velocityZ=settings.smooth?terrain.walk_filter(velocityZ,nz,dt,drive):nz
 const x=state.x,z=state.z
 const velocity=hypot(velocityX,velocityZ)
 const rise=velocity>.01?(ht(x+velocityX/velocity*.4,z+velocityZ/velocity*.4)-ht(x,z))/.4:0
 const pace=terrain.pace(rise)
 move(velocityX*dt*pace,velocityZ*dt*pace)
 const distance=hypot(state.x-x,state.z-z)
 gait=terrain.advance_phase(gait,distance,dt)
 bob=(reduced||!settings.sway)?0:terrain.eye_lift(gait,distance/(dt||.01))
 if(hypot(velocityX,velocityZ)<.001)velocityX=velocityZ=bob=0
 }else move(u*(r*cos(t)+f*sin(t)),u*(r*sin(t)-f*cos(t)))
}
function hitGround(x,y){
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam)
 const r=ray.ray,result=new T.Vector3()
 let nearest=Infinity
 const profile=[[-1e4,-1e4],...data.profile,[1e4,1e4]]
 for(let i=0;i<profile.length-1;i++){
  const [a,b]=profile[i],[c,d]=profile[i+1],s=(d-b)/(c-a)
  const v=groundPlane.normal.set(-data.plane[1]*s,1,-data.plane[2]*s)
  groundPlane.constant=a*s-b
  const t=r.distanceToPlane(groundPlane)
  if(t===null||t<0||t>=nearest)continue
  r.at(t,result)
  const h=result.x*data.plane[1]+result.z*data.plane[2]
  if(h>=a-.001&&h<=c+.001)nearest=t
 }
 nearest=firstLawnHit(r,nearest,data)
 return isFinite(nearest)?r.at(nearest,result):null
}
function zoom(d){
 pairControl?.pause()
 if(air?.shot?.arcDeg){air.fov=clamp(air.fov*d,22,72);dirty=true;return}
 if(mode==='walk'){walkingFov=clamp(walkingFov*d,21,78);dirty=true;return}
 flight=null;state.d=clamp(state.d*d,17,4300);dirty=true
}
function endMeasure(){
 measuring=false;for(const o of ruler.children){o.geometry.dispose();o.material.dispose()}ruler.clear();pins=[]
 $('#readout').hidden=true;$('#tape').classList.remove('active');dirty=true
}
function measure(p){
 if(!p)return
 if(pins.length===2){endMeasure();measuring=true;$('#tape').classList.add('active')}
 if(pins.length>0){
 const f=pins[0]
 const l=new T.Line(new T.BufferGeometry().setFromPoints([f,p]),new T.LineBasicMaterial({color:0xff772d,depthTest:false,depthWrite:false,transparent:true}));l.renderOrder=1902;ruler.add(l)
 }
 if(!pins.length){
 const m=new T.Mesh(new T.SphereGeometry(state.d*.0042,12,9),new T.MeshBasicMaterial({color:0xeb5d2a,depthTest:false,transparent:true}))
 m.position.copy(p);m.renderOrder=1903;ruler.add(m)
 }
 pins.push(p);let a=pins[0],b=pins[1]
 if(b){const m=ruler.children[0].clone();m.position.copy(b);ruler.add(m)}
 $('#readout').hidden=false;$('#readout').innerHTML=(b?'水平距离约 <b>'+hypot(a.x-b.x,a.z-b.z).toFixed(1)+' m</b>　方位角 <b>'+((Math.atan2(b.x-a.x,a.z-b.z)*rad+360)%360).toFixed(1)+'°</b>　再点重测':'再点一下选择终点')+'<button id="end">结束</button>'
 $('#end').onclick=endMeasure;dirty=true
}
const shortName={A11:'华天图书馆',A10:'风雨操场',T:'钟楼',N:'北正门',W:'西正门',L:'情人坡',S:'体育场',FN:'新校区入口',P:'泳池',F2:'F2 · 健康医疗',A3:'A3 教学楼',F1:'学术交流中心',B1:'B1 餐厅',E2:'E2 公寓',E2P:'E2 小广场',F15:'F15 公寓',C8:'C8 数字艺术',F6:'F6 综合体 · 图书馆'}
let labels=[]
function initLabels(){
 for(const q of data.items){
 let el=document.createElement('button')
 el.onclick=()=>locate(q.id);el.title=(q.poi?'':q.id+' · ')+q.title
 $('#labels').appendChild(el);labels.push({q,el})
 }
}
function updateLabels(){
 let w=innerWidth,h=innerHeight,used=[]
 $('#labels').hidden=!tags||measuring
 if(!tags||measuring||document.body.classList.contains('clear')||document.pointerLockElement)return
 const rects=all('#home,#modes,#tools,#searchbox,#card,#minimap,#bottom').filter(el=>!el.hidden).map(el=>el.getBoundingClientRect())
 labels.sort((a,b)=>priority(b.q)-priority(a.q))
 function priority(q){return (selected===q.id?250:q.poi?100:shortName[q.id]?55:0)}
 for(let {el,q} of labels){
 el.hidden=true
 let hl=!!shortName[q.id],sel=selected===q.id
 let d=state.d
 if(!sel&&mode!=='walk'){
 if(d>1220&&!['T','N','A11','L','S','FN','F2','P','F15','W'].includes(q.id))continue
 if(mode!=='plan'&&d>475&&!hl)continue
 }
 const r=hypot(q.x-cam.position.x,q.z-cam.position.z)
 if(mode==='walk'&&(r>116||r<18||q.poi&&q.id!=='T'))continue
 if(mode==='fly'&&d>600&&q.id==='A3')continue
 if(mode!=='walk'&&d<350&&r>d*1.33&&!sel)continue
 tmp.set(q.x,q.y+(q.poi?3:1.3),q.z).project(cam)
 if(tmp.z<-1||tmp.z>1||abs(tmp.y)>1||abs(tmp.x)>1)continue
 if(mode==='walk'&&obscured(q))continue
 let x=round((tmp.x+1)*w/2),y=round((1-tmp.y)*h/2)-11
 let t=(mode==='plan'&&!q.poi&&!sel)?q.id:shortName[q.id]||q.id
 const hw=t.length*(/[^ -~]/.test(t)?6.1:4.1)+15
 if(x<hw||x+hw>w-8||y<32||y>h-9)continue
 let R={left:x-hw,right:x+hw,top:y-31,bottom:y+7}
 if([...used,...rects].some(b=>b.right>R.left&&b.bottom>R.top&&b.left<R.right&&b.top<R.bottom))continue
 if(el.textContent!==t)el.innerHTML=(q.poi?'<i></i>':'')+t
 el.className=(q.poi?'hl ':'')+(sel?'sel':'')
 el.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-100%)';el.hidden=false;used.push(R)
 }
}
const mc=$('#mini'),ctx=mc.getContext('2d')
const miniLoc=(x,z)=>[164+x*.254,157+z*.254]
function drawMini(){
 let c=ctx;c.clearRect(0,0,310,410)
 function path(pts,fill,stroke,w){
 c.beginPath();for(let a of pts)c.lineTo(...miniLoc(...a))
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
 }
 for(let q of data.boundaries)path(q,'#cbdcb9','#789579',1.6)
 for(let [w,q] of data.paths)path(q,null,'#fdfbf1',max(w*.16,1))
 for(let q of data.water)path(q,'#6ca7a5')
 for(let q of data.foot)path(q.pts,selected===q.id?'#d96137':'#849884')
 const finish=travel.route(path)
 if(finish){
  c.beginPath();c.arc(...miniLoc(...finish),6.4,0,2*PI);c.fillStyle='#ce562c';c.fill()
  c.strokeStyle='#fff';c.lineWidth=2.8;c.stroke()
 }
 const [x,z]=miniLoc(state.x,state.z)
 c.save();c.translate(x,z);c.rotate(state.a)
 c.fillStyle='#bf4d2d';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath()
 c.moveTo(0,-16);c.lineTo(-10,10);c.lineTo(0,6);c.lineTo(10,10);c.closePath();c.fill();c.stroke();c.restore()
 $('#miniinfo').textContent=(bank==='B'?'两区总览':state.z>329?'新校区':state.z>227?'校区之间':'主校区')+'  ·  '+String((round(state.a*rad)%360+360)%360).padStart(3,'0')+'°'
}
function hideSearch(){$('#results').hidden=true;$('#search').blur();dirty=true}
function search(){
 const v=$('#search').value.trim().toLowerCase().replace(/\s/g,'')
 let items=data.items.filter(q=>(q.id+q.title+(q.area==='M'?'主校区':'新校区')+q.desc).replace(/\s/g,'').toLowerCase().includes(v))
 items.sort((a,b)=>(b.id.toLowerCase()===v)-(a.id.toLowerCase()===v)||(b.poi?1:0)-(a.poi?1:0))
 const walk=mode==='walk'
 $('#results').innerHTML=items.map(q=>{
  const link=walk&&walks[q.id]
  const go=link?'<button data-towards="'+q.id+'" title="沿路前往'+q.id+' 附近的室外观察点">走过去</button>':''
  return '<div class="destination"><button data-id="'+q.id+'" title="'+(walk?'直接到附近 · ':'')+q.id+' '+q.title+'"><b>'+(q.poi?'●':q.id)+'</b><span class="name">'+q.title+'</span>'+(link?'':'<span>'+(q.area==='M'?'主':'新')+'校区</span>')+'</button>'+go+'</div>'
 }).join('')||'<p style="padding:12px">没有匹配的楼号或地点</p>'
 all('#results button[data-id]').forEach(b=>b.onclick=()=>locate(b.dataset.id))
 all('#results button[data-towards]').forEach(b=>b.onclick=()=>{
  $('#search').value='';hideSearch()
  travel.goTo(walks[b.dataset.towards])
 })
 $('#results').hidden=false;$('#results').scrollTop=0;dirty=true
}
function details(help=false){
 const more=$('#more')
 $('#bodytext').innerHTML=help?`<h2>漫游操作</h2>
 <h3>俯瞰与正射</h3><p>左键拖动环绕，右键拖动平移，滚轮缩放。正射模式默认上北下南，左键平移。点击指南针回正。右下地图可快速定位。按 M 打开大地图，单击路面选择起点，按住左键拖出面朝方向。点击楼体可选楼外机位。${data.public?'可在地图上查看地面与空中的三维视角、历史全景入口和路线。':`可在地图上查看地面照片、航拍、历史全景和路线。`}橙线表示镜头方向，线长与视野色块只为示意。</p>
  <h3>步行与视角</h3><p>在地面上拖动转头，或单击进入鼠标自由转向。Q 切换鼠标模式，Esc 释放鼠标。WASD 行走，按住 Shift 加速。方向键转头，滚轮变焦，Home 恢复平视。按 I 调整转向灵敏度、速度、视角和步行起伏。H 可以随时隐藏或恢复界面。</p>
  <h3>切换地点</h3><p>按 E 到头顶俯瞰，再按 E 返回原处，保留刚才的视野。C 把当前位置写入地址栏，可用浏览器书签保存。按 M 打开地图，或在俯瞰中双击路面，选择新的起点。${data.public?'走动时保持同一镜头，按 Home 还原视野。':`走动时默认保持三维画面，按 F 可以在照片贴合与定焦步行之间切换。`}</p>
  <h3>自动步行</h3><p>释放鼠标后在地面或小地图上右击，可以沿路走过去。按 / 搜楼号后点「走过去」，或按 Shift + Enter。按 WASD 接管，Esc 停下。引导会绕过模型中的楼、树干、水面和围栏，部分路线会经过草地。出入口和通行状态仅在模型里成立。</p>
 ${data.public?'<h3>三维视角</h3><p>按 G 浏览模型视角，用方括号前后切换。按 P 打开模型图集，通过校方链接对照来源。公开离线版只含模型与定位数据，不含校方原片。</p>':`<h3>实拍重建</h3><p>G 选择机位，[ 和 ] 前后切换，R 在相同视角下切换实拍与模型，V 看官方全景位置。单张照片估计景深，仅支持原图附近短距离移动，走远、转身或大幅缩放时自动过渡为模型。逆光边缘、树叶、倒影和遮挡物后方可能变形。拍摄年代和模型现状有差异。</p>`}<h3>历史全景</h3><p>V 打开历史全景地图。可从校方链接去原站，或选择模型环视。环视中拖动转头，滚轮缩放，Home 恢复构图，L 显示标记，H 隐藏操作栏。按 WASD 落到附近步行。原站的照片没有打包，若有自己的 2∶1 全景图，可在环视中本地加载。</p><h3>光照</h3><p>${data.public?'按 B 切换日光与模拟暮色。':`按 B 切换日光与模拟暮色，按 R 恢复实拍。健康园南入口航拍采用暮色，其余照片按日光对照。`}亮窗、路灯和车辆用于模拟，开灯分布与现场可能不同。</p><h3>快捷键与测量</h3><p>按 / 搜索，P ${data.public?'打开模型图集':'查看校方公开照片'}，L 切换标注，H 隐藏或恢复界面。尺子测量两个地面投影点的水平距离。正射视图下选取楼角更准确。</p>`:
 `<h2>复原依据与精度</h2><p>两个校区共 52 个楼号。模型每单位对应 1 米，+X 向东，−Z 向北。按公开图件推绘，尚未通过实地测量。</p>
 <h3>布局与方向</h3><p>参考<a href="https://www.nsu.edu.cn/HTML/service/article_129.html" target="_blank" rel="noopener">学校两区平面图</a>和俯瞰影像整理楼翼与中庭。主校区和新校区的基准纵轴约为真北顺时针 10.8° 和 7.1°，有足够长直边的楼体按影像逐栋或成组修正。楼栋角度取外包矩形长边，主入口方向仍待逐栋核实。</p>
 <p><a href="https://www.nsu.edu.cn/img/article/129/01.jpg" target="_blank" rel="noopener">主校区原图</a>　<a href="https://www.nsu.edu.cn/img/article/129/02.jpg" target="_blank" rel="noopener">新校区原图</a>　<a href="https://720yun.com/t/63e29wakj1v?scene_id=42923" target="_blank" rel="noopener">学校全景入口</a></p>${data.public?'<h3>三维步行与对照</h3><p>按 G 查看地面和高空的模型视角。地点和朝向由校方影像估计，少量内院照片仅定位到相似区域。按 P 可打开模型图集，查看原图链接。按 V 可从历史全景的估计位置环视模型。校方原片保留在来源网站。楼宇外围、窗格、砖墙、材质、门厅和绿化使用三维几何和程序化近似。</p>':`<h3>实拍与三维步行</h3><p>按 G 进入 ${views.length} 张实拍的局部重建。按 P 可放大校方原图。选择南湖或中央草坪航拍后，可按「飞行」或「返航」沿两张照片配准出的约 67 米航线移动。也可以拖动进度条查看中间视角，按 R 核对模型，双击地面进入步行。两张照片亮度不同，中途在树梢和建筑边缘可能有重影。其他机位以单张影像估计深度，移动较远后切换到三维模型。按 V 对照学校链接的 11 处历史全景。${views.filter(s=>!s.aim).length} 处地面视角中含 ${views.filter(isSample).length} 处建筑类型参考，另外 ${views.filter(s=>s.aim).length} 处为俯瞰视角。照片对应地点按画面估计，连廊、内院及建筑类型图仅定位到相似区域。部分窗格、砖墙、门厅取自校方照片，其余立面按同类建筑推测并有重复。校方照片拍摄时间各异，无法确认此刻的现场状态。</p>`}<h3>还有哪些不确定</h3><p>球场 17 个对照点与开放地图平均相差 1.38 米，最大相差 3.53 米，仅供检查整体配准。塔高、立面、层数、绿化和地面起伏均为近似。F12 一楼轮廓参考学校公布的图纸，现状与楼高、部分连体公寓及新校区南侧景观带待核。仅供室外漫游。</p>
 <small>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> · ODbL<br>Esri World Imagery · CBMF / Zheng et al. · Copernicus DEM GLO-30<br>Meta 与 WRI 树冠高度图 v2 · 影像 © 2016 Vantor · ESA WorldCover 2021 · MoGe-2<br>校方照片 © 成都东软学院。材质来源包括 Poly Haven 和 EZ Tree，见随附说明。</small>`
 more.showModal()
}

function localMenu(open){
 $('#localMenu').hidden=!open
 $('#landscapeStops').setAttribute('aria-expanded',String(open))
}
function events(){
 $('#guidedWalks').onclick=()=>{localMenu(false);guide.open(false,'trails')}
 $('#landscapeStops').onclick=()=>localMenu($('#localMenu').hidden)
 all('[data-land]').forEach(b=>b.onclick=()=>{
  localMenu(false);walkToHash('FREE-'+b.dataset.land);reveal()
 })
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#walkJump'))localMenu(false)})

 let c=renderer.domElement
 const travelKeys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'])
 const locked=()=>document.pointerLockElement===c
 function reveal(){document.body.classList.remove('moving')}
 function turn(dx,dy){
  if(!(dx||dy)||!Number.isFinite(dx+dy))return
  flight=null
  travel.look()
  const gain=terrain.look_gain(settings.sensitivity,walkingFov)
  state.a+=dx*gain;state.p=clamp(state.p+dy*gain,-1.36,1.36);dirty=true
 }
 let awaiting=false
 function lockError(){
  if(!awaiting)return
  awaiting=false;toast('浏览器未开启鼠标转向，可直接拖动画面，或稍后按 Q 重试')
 }
 function grab(){
  if(mode!=='walk'||sphere.active||awaiting)return
  if(locked()){document.exitPointerLock();return}
  if(!c.requestPointerLock){toast('此浏览器可使用拖动转头');return}
  localMenu(false);mouseDown=null;awaiting=true
  try{c.requestPointerLock()?.catch(lockError)}catch{lockError()}
 }
 document.addEventListener('pointerlockchange',()=>{
  awaiting=false;mouseDown=null;body.dataset.pointer=locked()?'free':'drag'
  if(!locked()){halt();reveal()}
  ui();dirty=true
 })
 document.addEventListener('pointerlockerror',lockError)
 document.addEventListener('mousemove',e=>{
  if(locked()&&mode==='walk'&&!sphere.active)turn(e.movementX,e.movementY)
 })
 body.dataset.pointer='drag'
 $('#grab').onclick=grab
 $('#tune').onclick=()=>$('#walkSetup').click()
 let resizeTimer
 function resizeScene(){
  clearTimeout(resizeTimer)
  // Controls, picking, and camera aspect are expressed in CSS pixels.
  // Only the GPU render buffers change size. Keep the HDR/MSAA buffers
  // within a reasonable budget even on a high-density external display.
  const w=max(1,innerWidth),h=max(1,innerHeight)
  const limit=min(renderer.capabilities.maxTextureSize,renderer.getContext().getParameter(renderer.getContext().MAX_RENDERBUFFER_SIZE))
  const ratio=min(min(window.devicePixelRatio||1,1.45)*settings.resolution*.01,Math.sqrt(6220800/(w*h)),limit/max(w,h))
  renderer.setDrawingBufferSize(w,h,ratio)
  c.style.width=w+'px';c.style.height=h+'px'
  body.dataset.pixels=c.width+'x'+c.height
  dirty=true
 }
 options({reset:resetHorizon,release:restoreHud,apply:k=>{
  if(k==='fov'||k==='all')walkingFov=settings.fov
  if(k==='resolution'||k==='all'){
   clearTimeout(resizeTimer)
   resizeTimer=setTimeout(resizeScene,145)
  }
  ui();dirty=true
 }})
 resizeScene()
 window.onresize=resizeScene
 all('[data-bank]').forEach(b=>b.onclick=()=>overview(b.dataset.bank))
 all('[data-mode]').forEach(b=>b.onclick=()=>switchMode(b.dataset.mode))
 $('#twilight').onclick=()=>changeLight(!evening.value,true)
 $('#steady').onclick=()=>setSteady(!steady)
 $('#photos').onclick=()=>{
 reveal();document.body.classList.remove('clear');keys.clear();hideSearch()
 const ids=bank==='F'?['FN','FC','FA']:['T','TOP','N','N2','W','A11','LIB','A3','A4','L','TREE','RED','GREY','K','J']
 let id=real.shot?.id||(mode==='walk'||air?activePlace:selected)
 if(shotById(id)){album(id);return}
 if(!ids.includes(id)&&(mode==='walk'||selected)){
 const center=selected?by(selected):state
 const distance=t=>{const [x,z]=coords(bank==='F'?'F':'M',...spot[t]);return hypot(x-center.x,z-center.z)}
 id=ids.reduce((u,v)=>distance(u)<distance(v)?u:v)
 }
 album(id||ids[0])
 }
 $('#north').onclick=()=>orient({a:0},true,390)
 $('#plus').onclick=()=>zoom(.77);$('#minus').onclick=()=>zoom(1.3)
 $('#tags').onclick=()=>{tags=!tags;dirty=true;ui()}
 const picker=launchMap({data,blocked,status:()=>({x:state.x,z:state.z,a:state.a,p:state.p,walk:mode==='walk',id:air?.shot?.id||activePlace}),
  go:q=>{
   if(blocked(q.x,q.z)){toast('这个位置有遮挡，请再选一个起点');return}
   enter('',{x:q.x,z:q.z})
   setSteady(true,false);state.a=q.a;state.p=q.p??-.044;dirty=true
  },
  sphere:q=>sphere.open(q),stroll:startWalk,revisit,
  route:(q,ground)=>travel.goTo(q,ground),
  flight:()=>{revisit('HILL');pairControl.set(0)}
 })
 $('#pickWalk').onclick=()=>{
  if(sphere.active||picker.root.open)return
  keys.clear();velocityX=velocityZ=bob=0;flight=null;mouseDown=null;pairControl.pause()
  if(document.pointerLockElement)document.exitPointerLock()
  reveal();hideSearch();document.body.classList.remove('clear')
  picker.open()
 }
 $('#help').onclick=()=>details(true);$('#info').onclick=$('#accuracy').onclick=()=>details(false)
 $('#close').onclick=()=>$('#more').close()
 $('#fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前窗口不支持全屏')}}
 $('#tape').onclick=()=>{
 if(measuring){endMeasure();return}
 if(mode==='walk')switchMode('plan',false)
 closeCard();measuring=true;$('#tape').classList.add('active')
 $('#readout').innerHTML='选择两个地面点，测量水平距离与方位角 <button id="end">结束</button>'
 $('#readout').hidden=false;$('#end').onclick=endMeasure;dirty=true
 }
 const searchbox=$('#search');searchbox.oninput=search;searchbox.onfocus=search
 searchbox.onkeydown=e=>{
 if(e.key==='Escape')hideSearch()
 if(e.key==='Enter'&&!e.isComposing){
  e.preventDefault()
  const selector=e.shiftKey&&mode==='walk'?'[data-towards]':'[data-id]'
  $('#results button'+selector)?.click()
 }
 e.stopPropagation()
 }
 mc.oncontextmenu=e=>{
 e.preventDefault()
 if(mode!=='walk')return
 const b=mc.getBoundingClientRect()
 travel.goTo(null,{x:((e.clientX-b.left)/b.width*310-164)/.254,z:((e.clientY-b.top)/b.height*410-157)/.254})
 }
 mc.onclick=e=>{
 let b=mc.getBoundingClientRect()
 let x=clamp(((e.clientX-b.left)/b.width*310-164)/.254,-552,455),z=clamp(((e.clientY-b.top)/b.height*410-157)/.254,-550,957)
 closeCard();if(mode==='walk')enter('',{x,z});else {shelter(z>330?'F':'M');orient({x,z,d:min(state.d,640)})}
 }
 window.addEventListener('pointerdown',e=>{if(!e.target.closest('#searchbox'))hideSearch()})
 c.oncontextmenu=e=>e.preventDefault()
 c.onpointerdown=e=>{
 if(locked()||!e.isPrimary||mouseDown||sphere.active)return
 flight=null
 if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
 mouseDown={x:e.clientX,y:e.clientY,btn:e.button,moved:0,t:performance.now(),id:e.pointerId}
 c.setPointerCapture(e.pointerId)
 }
 c.onpointermove=e=>{
 if(!mouseDown||locked()||e.pointerId!==mouseDown.id)return
 const dx=e.clientX-mouseDown.x,dy=e.clientY-mouseDown.y
 if(mode==='walk'&&!mouseDown.moved&&hypot(dx,dy)<2)return
 mouseDown.moved+=hypot(dx,dy);mouseDown.x=e.clientX;mouseDown.y=e.clientY
 if(mode==='walk'){
  turn(dx,dy);return
 }
 if(mode==='fly'&&mouseDown.btn===0&&!e.shiftKey){
 const k=air?.shot?.arcDeg?.0029:.0046
 state.a-=dx*k
 state.p=air?.shot?.arcDeg?clamp(state.p-dy*k,-1.42,1.35):clamp(state.p+dy*k,.1,1.55)
 }else{
 let k=K*state.d/innerHeight,t=state.a,l=mode==='plan'?1:max(.28,sin(state.p))
 move(k*(-dx*cos(t)+dy*sin(t)/l),k*(-dx*sin(t)-dy*cos(t)/l))
 }
 dirty=true
 }
 c.onpointercancel=c.onlostpointercapture=e=>{if(e.pointerId===mouseDown?.id)mouseDown=null}
 c.onpointerup=e=>{
 if(!mouseDown||mouseDown.id!==e.pointerId||locked())return
 let q=mouseDown;mouseDown=null
 if(q.moved>(mode==='walk'?1.99:4))return
 if(mode==='walk'&&q.btn===2){
  const p=hitGround(e.clientX,e.clientY)
  if(!p||hypot(p.x-state.x,p.z-state.z)>500)toast('请对准近处地面，或右击小地图')
  else travel.goTo(null,p)
  return
 }
 if(q.btn!==0)return
 if(measuring){measure(hitGround(e.clientX,e.clientY));return}
 if(mode==='walk'){
  if(settings.capture&&e.pointerType==='mouse'&&performance.now()-q.t<470)grab()
  return
 }
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 const picked=ray.intersectObjects(model.children.filter(q=>by(q.name)),true)[0]
 if(picked){let obj=picked.object;while(obj.parent&&obj.parent!==model)obj=obj.parent;locate(obj.name)}else closeCard()
 }
 c.ondblclick=e=>{
 if(mode==='walk')return
 if(measuring||selected)return
 const p=hitGround(e.clientX,e.clientY)
 if(p&&p.x>=-605&&p.x<530&&p.z>=-600&&p.z<965)enter('',p)
 }
 c.addEventListener('wheel',e=>{
 e.preventDefault()
 if(mode==='walk'||air?.shot?.arcDeg){zoom(Math.exp(clamp(e.deltaY,-160,160)*.0011));return}
 const p=hitGround(e.clientX,e.clientY)
 zoom(Math.exp(clamp(e.deltaY,-200,200)*.0015))
 if(p){camera();const q=hitGround(e.clientX,e.clientY);if(q&&abs(q.x-p.x)<2300&&abs(q.z-p.z)<2300)move(p.x-q.x,p.z-q.z)}
 },{passive:false})
 document.onkeydown=e=>{
 if(document.querySelector('dialog[open]')||e.target===searchbox||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.code==='KeyI'&&!e.repeat&&!sphere.active){e.preventDefault();$('#walkSetup').click();return}
 if(e.code==='KeyQ'&&!e.repeat&&mode==='walk'&&!sphere.active){e.preventDefault();grab();return}
 if(e.code==='KeyE'&&!e.repeat&&!sphere.active){e.preventDefault();switchMode(mode==='walk'?'fly':'walk');return}
 if(e.code==='Home'&&!e.repeat&&!sphere.active){e.preventDefault();resetHorizon();return}
 if(!$('#localMenu').hidden&&e.code==='Escape'){localMenu(false);$('#landscapeStops').focus();e.preventDefault();return}
 if(!e.repeat&&e.code!=='Tab'&&e.code!=='Enter'&&e.code!=='Space')localMenu(false)
 if(e.code==='KeyM'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!sphere.active){e.preventDefault();$('#pickWalk').click();return}
 if(!e.repeat&&['KeyV','KeyG','KeyR','BracketLeft','BracketRight'].includes(e.code)){
  e.preventDefault();restoreHud()
  if(e.code==='KeyR')toggleReal()
  else if(e.code==='KeyG'||e.code==='KeyV')guide.open(e.code==='KeyV')
  else guide.step(e.code==='BracketLeft'?-1:1)
  return
 }
 if(e.code==='KeyB'&&!e.repeat&&!sphere.active&&!e.ctrlKey&&!e.metaKey){e.preventDefault();$('#twilight').click();return}
 if(e.code==='KeyC'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&mode==='walk'&&!sphere.active){e.preventDefault();bookmark();return}
 if(!data.public&&e.code==='KeyF'&&!e.repeat&&mode==='walk'){e.preventDefault();setSteady(!steady);return}
 if(e.code==='KeyP'&&!e.repeat){restoreHud();$('#photos').click();return}
 if(e.code==='Slash'){
 reveal();document.body.classList.remove('clear');keys.clear()
 if(document.pointerLockElement)document.exitPointerLock()
 e.preventDefault()
 if(e.shiftKey)details(true);else{searchbox.focus();searchbox.select()}
 }
 if(e.code==='Escape'){
  if(locked()){document.exitPointerLock();return}
  if(travel.active)travel.stop()
  restoreHud()
  if(measuring)endMeasure()
  if(mode!=='walk')closeCard()
  return
 }
 if(e.code==='KeyH'&&!e.repeat){reveal();document.body.classList.toggle('clear');dirty=true}
 if(e.code==='KeyL'&&!e.repeat)$('#tags').click()
 if(e.code==='Equal')zoom(.8)
 if(e.code==='Minus')zoom(1.25)
 if(e.code.startsWith('Arrow'))e.preventDefault()
 if(travelKeys.has(e.code)||e.code==='ShiftLeft'||e.code==='ShiftRight')keys.add(e.code)
 if(travelKeys.has(e.code)){e.preventDefault();travel.stop()}
 }
 document.onkeyup=e=>keys.delete(e.code)
 window.addEventListener('blur',halt)
 document.addEventListener('visibilitychange',()=>{halt();last=performance.now()})
 window.addEventListener('focusin',e=>{if(e.target.closest('input,dialog'))halt()})
}
init().catch(error=>{
 console.error(error)
 $('#loading div').textContent='未能加载 3D 校园。请用支持 WebGL 2 的新版 Chrome 或 Edge 打开。'+String(error)
})





// Orthographic measurement aid. Both directions indicate the same wall axis.
function axisOverlay(){
 const q=by(selected),el=$('#axis')
 if(!q?.size||mode!=='plan'||measuring){el.innerHTML='';return}
 const project=(x,z)=>{
 const a=point(x,z).project(cam)
 return [(a.x+1)*.5*innerWidth,(1-a.y)*.5*innerHeight].map(n=>round(n*10)/10)
 }
 let html=data.foot.filter(b=>b.id===q.id).map(b=>'<polygon points="'+b.pts.map(pt=>project(...pt).join(',')).join(' ')+'" fill="#ffcf7833" stroke="#ffe5a5" stroke-width="1.5"/>').join('')
 if(q.axis!==null){
 const theta=q.axis*deg,dx=sin(theta),dz=-cos(theta),radius=max(...q.size)/2+4
 const ends=[-1,1].map(k=>project(q.x+k*dx*radius,q.z+k*dz*radius))
 let line='M'+ends[0].join(' ')+'L'+ends[1].join(' ')
 for(let k of [0,1]){
 let [x,y]=ends[k],a=Math.atan2(y-ends[1-k][1],x-ends[1-k][0])
 for(let i of [-1,1])line+='M'+x+' '+y+'l'+(-11*cos(a+i*.49))+' '+(-11*sin(a+i*.49))
 }
 html+='<path d="'+line+'" stroke-width="5" stroke="#2d4034" fill="none" stroke-linecap="round"/><path d="'+line+'" stroke-width="2.7" stroke="#ffd690" fill="none" stroke-linecap="round"/>'
 }
 el.innerHTML=html
}
function obscured(place){
 // Check the sightline against neighbouring shells before placing a walking label.
 const {x,z}=cam.position,dx=place.x-x,dz=place.z-z
 for(const o of data.foot){
 if(o.id===place.id)continue
 let pts=o.pts
 for(let j=0;j<pts.length;j++){
 const [u,v]=pts[j],[r,b]=pts[(j+1)%pts.length],ux=r-u,uz=b-v,den=dx*uz-dz*ux
 if(abs(den)<1e-6)continue
 const t=((u-x)*uz-(v-z)*ux)/den,k=((u-x)*dz-(v-z)*dx)/den
 if(t>0&&t<1&&k>=0&&k<=1&&cam.position.y+t*(place.y+1.3-cam.position.y)<by(o.id).y-1.1)return true
 }
 }
 return false
}
