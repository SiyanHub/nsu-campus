// The calibrated flight line is defined by the two recovered camera centres.
// Distance is in metres. Viewpoint and axes are interpolated in camera space.
import {shotById} from './reality.js'
const el=id=>document.getElementById(id)
const mix=(a,b,t)=>a*(1-t)+b*t
export const farView=()=>shotById('HILL'),nearView=()=>shotById('L')
export function pairedFlight({activate,status}){
 const far=farView(),near=nearView()
 const length=Math.hypot(...far.position.map((v,i)=>v-near.position[i]))
 const wrap=el('pairPanel'),key=el('pairPlay'),slider=el('pairSlide'),travel=el('pairLength')
 let playing=0,offset=0,direction=1,latest
 function pause(){
  playing=0
  key.setAttribute('aria-pressed','false')
  if(offset>=.9999)direction=-1
  if(offset<=.0001)direction=1
  key.textContent=direction===-1?'返航':'飞行'
 }
 function set(t){
  offset=Math.max(0,Math.min(1,t))
  const a=offset
  const weight=key=>mix(far[key],near[key],a)
  const active=a>=.5?near:far
  const view={...active}
  for(const k of ['aim','a','p','x','zWorld','hfov','vfov','fx','fy'])view[k]=weight(k)
  view.position=far.position.map((v,i)=>mix(v,near.position[i],a))
  view.range=[15,26,16]
  activate({view,portion:a,far,near})
  slider.value=String(Math.round(a*10000))
  travel.textContent=(a*length).toFixed(1)+' / '+length.toFixed(0)+' m'
  slider.setAttribute('aria-valuetext',travel.textContent)
 }
 function visible(fly,air){
  const id=air?.shot?.id
  const hide=!(fly&&['HILL','L'].includes(id))
  if(hide&&wrap.hidden&&!playing)return
  if(wrap.hidden!==hide)wrap.hidden=hide
  if(!hide&&air===latest)return
  latest=hide?null:air
  if(hide||!air?.stereo){
   offset=id==='L'?1:0;pause()
   slider.value=String(offset*10000)
   travel.textContent=(length*offset).toFixed(1)+' / '+length.toFixed(0)+' m'
   slider.setAttribute('aria-valuetext',travel.textContent)
  }
 }
 function tick(dt){
  if(!playing)return false
  if(!status()?.stereo||wrap.hidden){pause();return false}
  set(offset+playing*dt/9.5)
  if(offset<=0||offset>=1)pause()
  return true
 }
 key.onclick=()=>{
  if(playing){pause();return}
  playing=direction
  set(offset)
  key.textContent='暂停';key.setAttribute('aria-pressed','true')
 }
 slider.oninput=()=>{const target=+slider.value/10000; direction=target<offset?-1:1;set(target);pause()}
 slider.onkeydown=e=>e.stopPropagation()
 for(const [id,n]of [['pairNear',1],['pairFar',0]]){
  el(id).onclick=()=>{pause();set(n);pause()}
 }
 return {pause,tick,visible,set}
}
