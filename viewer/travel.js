import {terrain} from './kernel.js'
import {along,planner} from './walk.js'
const el=q=>document.querySelector(q)
const {min,max,exp,round,sin,cos,hypot,abs,atan2}=Math
const smooth=f=>{f=min(1,max(0,f));return f*f*(3-2*f)}
const turn=(a,b)=>atan2(sin(b-a),cos(b-a))
import {walkSpeed} from './controls.js'
import {unpack} from './binary.js'
export async function pathFollower({blocked,status,prepare,arrive,walked,rise,keys,toast,dirty,elevation=()=>0}){
 const weights=await unpack('walkFee')
 const nav=planner(window.pathMap,new Uint8Array(weights),blocked)
 const hud=el('#onFoot'),go=el('#goFast'),body=el('#view')
 let line=null,speed=0,where=0,run=false,finish=null,freeLook=0
 function stop(){
  if(!line)return
  finish=null;line=null;speed=where=freeLook=0;run=false;go.setAttribute('aria-pressed','false');go.textContent='加快脚步';hud.hidden=true;dirty()
  walked(0,0)
  body.dataset.route='';body.dataset.remaining=''
 }
 el('#stopWalk').onclick=stop
 go.onclick=()=>{run=!run;go.setAttribute('aria-pressed',String(run));go.textContent=run?'改为步行':'加快脚步'}
 function show(){
  const remain=line.total-where
  body.dataset.remaining=remain.toFixed(3)
  el('#remaining').textContent=remain>999?(remain*.001).toFixed(2)+' km':Math.ceil(remain)+' m'
 }
 function goTo(q,ground){
  const {state,mode}=status()
  if(mode!=='walk'||q?.aim||!q&&!ground)return
  const a=[state.x,state.z],b=q?[q.x,q.zWorld]:[ground.x,ground.z]
  const target=nav.path(a,b,!!q)
  if(!target){toast('这里没有连通的步行路线。请在校园道路或空地上选择目标。',2900);return}
  stop();prepare()
  line=target;finish=q;where=0
  body.dataset.route=q?.id||'GROUND'
  el('#whereTo').textContent=q?.title||(line.snapped>1?'目标附近的空地':'指定位置')
  hud.hidden=false;show();dirty()
 }
 function follow(plan,end=null){
  const {state,mode}=status()
  if(!plan||mode!=='walk'||hypot(state.x-plan.points[0][0],state.z-plan.points[0][1])>.1)return false
  stop();prepare()
  line=plan;finish=end;where=0
  body.dataset.route='TRAIL-'+plan.id
  el('#whereTo').textContent=plan.title
  hud.hidden=false;show();dirty()
  return true
 }
 function tick(dt){
  if(!line)return
  const {state,mode}=status()
  if(mode!=='walk'){stop();return}
  if(document.querySelector('dialog[open]')||document.activeElement===el('#search')||document.hidden||dt<.00001)return
  const riseLimit=.36
  const fast=run||keys.has('ShiftLeft')||keys.has('ShiftRight')
  const left=line.total-where
  const look=along(line,where+min(left,2.3+.55*speed))
  const heading=left>.035?atan2(look[0]-state.x,state.z-look[1]):state.a
  const further=along(line,where+min(left,7.5))
  const currentY=elevation(state.x,state.z)
  const slope=(elevation(...look)-currentY)/max(1.25,hypot(look[0]-state.x,look[1]-state.z))
  const angle=(elevation(...further)-currentY)/max(4.0,hypot(further[0]-state.x,further[1]-state.z))
  const pace=walkSpeed(fast)*terrain.pace(slope)
  const pitch=terrain.trail_tilt(angle,slope)
  const entry=finish?smooth(1-left/(fast?10:5.2)):0
  freeLook=max(0,freeLook-dt)
  const target=heading+(finish?turn(heading,finish.a)*entry:0)
  const pan=turn(state.a,target)*(1-exp(-dt*6.4)),tilt=(entry*(finish?.p||0)+pitch*(1-entry)-state.p)*(1-exp(-dt*4.8))
  if(!freeLook){
   state.a+=min(dt*2.32,max(-dt*2.32,pan))
   state.p+=min(dt*1.22,max(-dt*1.22,tilt))
  }
  const brake=finish?min(1,.2+left/(fast?5.5:2)):min(1,.24+left*1.4)
  const facing=entry||freeLook?1:1-smooth((abs(turn(state.a,heading))-.65)/1.2)
  speed+=(pace*facing*brake-speed)*(1-exp(-dt*7.8))
  const delta=min(left,dt*speed),parts=Math.max(1,Math.ceil(delta/.1))
  for(let k=0;k<parts;k++){
   const to=along(line,where+delta*(k+1)/parts)
   if(blocked(...to)||abs(rise(...to)-rise(state.x,state.z))>=riseLimit){
    stop();toast('前方有障碍或高差，已停下');return
   }
   state.x=to[0];state.z=to[1]
  }
  where+=delta;walked(delta,dt);show();dirty()
  if(where>=line.total-.0001){
   if(finish&&!freeLook&&(abs(turn(state.a,finish.a))>.009||abs(state.p-finish.p)>.009))return
   const q=finish,lookAround=!!freeLook,trailName=line.title
   stop()
   if(q){
    if(!lookAround){state.a=q.a;state.p=q.p}
    arrive(q)
   }
   toast(trailName?'已走完「'+trailName+'」，可继续自由行走':'已到达'+(q?.title||'目标附近'),1750)
  }
 }
 function route(draw){
  if(!line)return
  const start=line.lengths.findIndex(d=>d>where)
  const path=[along(line,where),...line.points.slice(start)]
  draw(path,null,'#fffdf4',7.5);draw(path,null,'#cc592f',4.2)
  return path.at(-1)
 }
 return {get active(){return !!line},goTo,follow,stop,tick,route,look(){if(line)freeLook=2.8}}
}
