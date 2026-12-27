// The swale position comes from the dark interruption in the west lawn
// seen above the footpath. Its cross-section and individual stones are estimates.
import {terrain} from '../viewer/kernel.js'
import {keys} from './surfaces.mjs'
import {project} from './plan.mjs'
import {group,meta,use,p,g,face,quad,post,ground,plane,cos,sin,PI,tone} from './mesh.mjs'
import {tube} from './landmarks.mjs'

export function swale(){
 use('M')
 group('Lake_edge_swale',3)
 // The dark swale reaches the rounded south-west lip of the upper lake.
 // The terminal slab at the opposite end stops short of the lower pond.
 const axis=v=>v<645?431.875+(terrain.channel_axis(645)-431.875)*(v-638.6875)/6.3125:terrain.channel_axis(v)
 const width=v=>(.88+.085*sin(v*.62)+.091*cos(v*.48))*Math.min(1,.74+(v-638.68)*.024)
 const cuts=[638.6875,...Array.from({length:221},(_,j)=>639+j*.5)]
 for(let i=1;i<cuts.length;i++){
  const v=cuts[i-1],next=cuts[i]
  const point=(v,r,h)=>g(axis(v)+width(v)*r,v,h)
  for(let e of [-1,1]){
   const a=point(v,0,.021),b=point(next,0,.021),c=point(next,e,.035),d=point(v,e,.035)
   if(e===1)quad(a,b,c,d,0x6b664b)
   else quad(a,d,c,b,0x6b664b)
  }
 }
 let seed=44545
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 group('Shore_stone_swale',3)
 for(let j=0;j<335;j++){
  const v=639+r()*106,u=axis(v)+(j%2?1:-1)*(r()*.57+.48)*width(v)
  const w=.089+r()*.247,h=.051+r()*.086,z=.16+r()*.34,th=r()*6.28
  const b=ground(u,v),col=tone(0x9d997f,.71+r()*.43),mat=keys.indexOf('RiverStone')
  const loop=Array.from({length:7},(_,i)=>{
   const a=th+i*2*PI/7
   const k=.86+r()*.31
   return [u+cos(a)*w*k,v+sin(a)*z*k]
  })
  const top=p(u+.033,v-.027,b+h)
  for(let i=0;i<7;i++){
   const [a,q]=loop[i],[c,t]=loop[(i+1)%7]
   const l=p(a,q,b+h*.2),rr=p(c,t,b+h*.22)
   face(l,top,rr,col,undefined,{mat})
   face(l,rr,p(c,t,b-.092),col,p(a,q,b-.092),{mat})
  }
 }
 group('Lake_crossing_slab',3)
 const u=axis(747)
 for(let i=-1;i<=1;i++){
  const z=746.95+i*.72
  quad(g(u-2.24,z-.328,.077),g(u-2.24,z+.323,.077),g(u+2.24,z+.323,.077),g(u+2.24,z-.328,.077),0xcdbea1)
 }
 meta.swale={grid:'M',along:[638.6875,749],estimate:true,channelAt:[638.6875,650,675,700,725,747].map(v=>[axis(v),v])}
}
// Banana-like large leaves next to the E2 planting visible on the two autumn
// views. Split longitudinally into left and right blades, with open tears.
export function broadLeaves(clear){
 const mat=keys.indexOf('BananaSkin')
 use('W');group('Plantain_E2')
 let count=0,seed=241
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let [u,v,scale] of [[761.7,654,1],[758.6,652.2,.83],[761,657,.79],[765.28,654.57,.68],[758.7,656,.58],[753.5,661,.53]]){
  const [x,z]=project('M',u,v)
  if(!clear(x,z,.45)||meta.plants.some(([a,b])=>(x-a)**2+(z-b)**2<.7))continue
  const h=plane(x,z),base=h+2.56*scale
  post(x,z,.22*scale,h-.06,base,0x78703e,8,.127*scale)
  meta.plants.push([x,z]);count++
  for(let i=0;i<12;i++){
   const a=i*2.398+count*.879,t=i/11,r=(2.54-1.99*t*t)*scale
   const c=cos(a),s=sin(a),lift=(1.02+1.9*t)*scale
   const sag=(2.05-1.65*t)*scale,w=(.266+.114*rand())*scale
   const turn=(rand()-.5)*.93
   const pt=(q,side=0,d=.0)=>{
    const f=Math.max(0,(q-.145)/.855)
    const l=side*w*Math.pow(Math.max(.001,sin(f*PI)),.55)
    const length=q*r+Math.abs(l)*(.24+f*.27)
    const roll=turn*f
    return [x+length*c-l*s*cos(roll),base-.48*scale+q*(2.-q)*lift-sag*q**3+Math.abs(l)*-.37+l*sin(roll)+d,z+length*s+l*c*cos(roll)]
   }
   tube(pt(0),pt(.16),.043*scale,.031*scale,0x88a05b,0)
   const col=i<2?0xd8b483:tone(0xe4f0bb,.85+rand()*.14)
   let last=pt(.15)
   for(let k=0;k<14;k++){
    const l=.15+.85*k/14,b=.15+.85*(k+1)/14
    const next=pt(b)
    tube(last,next,(.025-.0014*k)*scale,(.0236-.0014*k)*scale,0x91a75d,0,4)
    last=next
    for(const e of [-1,1]){
     const tear=rand()<.24&&k>1&&k<13?.027:0
     const vv=pt(l+tear,e,-tear*3)
     face(pt(l),vv,pt(b,e),col,pt(b),{mat,uv:[[.5,l],[e>0?1:0,l],[e>0?1:0,b],[.5,b]]})
    }
   }
  }
 }
 meta.broadLeaves=count
}
