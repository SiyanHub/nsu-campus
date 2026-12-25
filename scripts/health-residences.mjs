// Health Park residences. The half-metre plan and the measured rotation of
// each group have already been applied in architecture.mjs. The reference
// photographs support the facade types, not an as-built window schedule.
import {list} from './plan.mjs'
import {face,p,rect,pad,box,rand,tone,meta,loc} from './mesh.mjs'
import {inscription} from './gate-hardware.mjs'
import {tools,paint} from './barrier-parts.mjs'
const {hypot,min,max,round,abs}=Math
const residences=new Set(['F7','F8','F9','F10','F15','F16','F17','F18'])
export const isHealthResidence=id=>residences.has(id)
const stone=0xf8f9fb,pink=0xcc9398,cap=0xd1cfc7,jamb=0xa6a299
const glass=[0x29424d,0x395664,0x314852,0x2c434b,0x465c65,0x30414c,0x506368]
const numeric=(n,k)=>Math.abs((Math.imul((n+1)|0,73856093)^Math.imul((k+1)|0,19349663))%1009)
const fold=(a,b,c,d,col,mat=0)=>face(a,b,c,col,d,{mat})

// Keep the global seed aligned for the botany pass despite the new facade
// divisions. Repeating louvres, curtains and mullions use local indices.
function previousBays(q,j,x,z,dx,dz,L,n){
 if(L<10)return
 const count=max(1,round((L-3)/7.1)),span=(L-3)/count
 for(let i=0;i<count;i++){
  const t=1.5+(i+.5)*span,u=x+dx*t+dz,v=z+dz*t-dx
  if(q.rects.some(([a,c,d,f],k)=>k!==j&&u>a&&u<d&&v>c&&v<f))continue
  for(let f=0;f<n;f++){rand();rand()}
 }
}
// F15 and F16 meet on a common line and share the same rotation. Do not
// draw window banks facing into the adjacent wing at that joint.
function extents(q,j,x,z,dx,dz,L){
 const parts=q.rects.filter((_,i)=>i!==j)
 if(['F15','F16'].includes(q.id))parts.push(...list.find(o=>o.id===(q.id==='F15'?'F16':'F15')).rects)
 let spans=[[0,L]]
 for(const part of parts){
  const pts=rect(...part).map(([u,v])=>[(u-x)*dx+(v-z)*dz,(u-x)*dz-(v-z)*dx])
  const [a,b]=[0,1].map(i=>pts.map(w=>w[i]))
  if(min(...b)>.45||max(...b)<.45)continue
  const lo=min(...a),hi=max(...a)
  spans=spans.flatMap(([l,r])=>[[l,min(r,lo)],[max(l,hi),r]]).filter(([l,r])=>r-l>.22)
 }
 return spans
}
function facade(q,j,s,base,H,n,x,z,u,v,isGable){
 const L=hypot(u-x,v-z),dx=(u-x)/L,dz=(v-z)/L
 previousBays(q,j,x,z,dx,dz,L,n)
 const at=(t,h,d)=>p(x+dx*t+dz*d,z+dz*t-dx*d,base+h)
 const point=(t,d)=>loc(x+dx*t+dz*d,z+dz*t-dx*d)
 const plate=(l,r,b,h,d,col,mat=0)=>{
  if(r>l&&h>b)fold(at(l,b,d),at(l,h,d),at(r,h,d),at(r,b,d),col,mat)
 }
 const reveal=(l,r,b,h,d,D,col)=>{
  fold(at(l,b,D),at(l,h,D),at(l,h,d),at(l,b,d),col)
  fold(at(r,b,d),at(r,h,d),at(r,h,D),at(r,b,D),col)
 }
 const slab=(l,r,y,d,D,col)=>fold(at(l,y,d),at(r,y,d),at(r,y,D),at(l,y,D),col)
 const block=(l,r,b,h,d,D,col,mat=0)=>{
  plate(l,r,b,h,D,col,mat)
  reveal(l,r,b,h,D,d,tone(col,.76))
  slab(l,r,h,d,D,tone(col,.86))
  slab(l,r,b,D,d,tone(col,.59))
 }
 let openings
 const floor=H/n
 const mark=(text,t,d,y,w)=>{
  const f=tools((a,h,b)=>at(t-a*2,h,b*2))
  inscription(f,text,0,y,d*.5+.072,w,0x585955,.087)
 }
 // Continuous black steel jambs flank the glazing. The pale spandrels sit
 // in front of the glass, behind the outer stone fins.
 const stack=(mid,w,opt={})=>{
  const {D=.39,d=.166,short=false,stair=false,sill=false,outer=false}=opt
  const l=mid-w*.5,r=mid+w*.5
  const token=round((x+dx*mid)*17+(z+dz*mid)*341)
  const lo=stair?.07:.47,hi=stair?H+1.19:H-.36
  if(!stair)openings.push([l,r,lo,hi,.392])
  plate(l,r,lo,hi,d,0x282d34)
  reveal(l,r,lo,hi,d,D,0x767575)
  for(let k=0;k<n;k++){
   const y0=floor*k,y1=y0+floor,y=y0+(k===0&&stair?.18:short?.73:.61)
   const b=y1-(short?.66:.49),seed=numeric(token,k)
   let col=glass[seed%glass.length]
   if(outer&&seed%6===1)col=seed%5===1?0x764d5a:0x427e7c
   const trim=stair?.09:.098
   plate(l+trim,r-trim,y,b,d+.025,col,paint.glass)
   if(w>1.38)plate(mid-.044,mid+.044,y,b,d+.083,0x2c3335)
   plate(l+.055,r-.055,b-.43,b-.38,d+.092,0x20252c)
   if(stair){
    plate(l+.07,r-.07,b+.071,k===n-1?hi-.1:y1+.49,d+.022,0x35454d,paint.glass)
   }else{
    plate(l+.03,r-.03,b+.05,k===n-1?H-.19:y1+.52,d+.069,short?0xbbb5a5:sill?0x828580:0x737875)
    if(k===0||sill&&k===1)slab(l,r,y-.058,d,D+.088,0x888782)
   }
  }
 }
 // Dark inset ventilation panels flanked by tall windows and narrow twin
 // slots. The sill heights and number of bays are inferred per clear span.
 const bank=(l,r,i)=>{
  const w=r-l,t=(l+r)/2,outer=q.id==='F9'&&s===2
  const D=.392,d=.159,h=H-.273
  const a=t-w*.083,b=t+w*.083
  openings.push([a,b,.18,h,.392])
  plate(a,b,.18,h,.195,0x393c49)
  reveal(a,b,.184,h,.195,D,0x807d78)
  for(let k=0;k<n;k++){
   const y=floor*k
   plate(a,b,y+.26,y+.36,.241,0x878689)
   for(let f=1;f<=3;f++)plate(a+.04,b-.04,y+.51+.68*f,y+.563+.68*f,.248,0x494e57)
  }
  for(const sign of [-1,1]){
   const c=t+sign*w*.18,bay=t+sign*w*.416
   stack(c,w*.138,{D,d,sill:true,outer})
   stack(bay,w*.086,{D,d,short:true,outer})
   const f=t+sign*w*.317
   block(f-w*.057,f+w*.057,.142,H-.08,.323,D+.125,stone,paint.limestone)
  }
  if(i%2===0){
   const e=l+.08
   block(e-.106,e+.106,.21,H+.466,.351,D+.145,0xc9c7c1)
  }
 }
 // The entrances seen at F15 and F16 have projecting canopies. Keep the
 // building footprint closed, with separate narrow colliders for posts.
 const entry=(m,type,depth=.54)=>{
  const pale=type!=='side',twin=pale,large=type==='court5'
  const w=large?23.7:twin?11.2:8.6,half=w/2,D=depth+2.36
  const col=pale?0xddd8ce:0x976c67
  const L=m-half,R=m+half
  block(L,R,-.63,3.68,.115,depth,col,pale?paint.limestone:paint.granite)
  for(const t of large?[-3,-1,1,3].map(k=>m+k*half*.242):twin?[m-half*.47,m+half*.47]:[m]){
   const h=large?2.22:twin?half*.384:half*.77
   plate(t-h-.24,t+h+.24,.081,2.97,depth+.058,pale?0x78736d:0xc3b3a0)
   plate(t-h,t+h,.082,2.81,depth+.097,0x1f2930,paint.glass)
   plate(t-.072,t+.072,.081,2.82,depth+.158,0x5c605e)
   plate(t-h,t+h,2.27,2.36,depth+.17,0x615b58)
   for(const sign of [-1,1]){
    const c=t+.224*sign
    block(c-.026,c+.026,.88,1.31,depth+.132,depth+.273,0xb3b6b1)
   }
  }
  block(L-.39,R+.39,3.29,3.58,depth-.05,D+.41,0xddd8d0)
  meta.obstacles.push({id:q.id+' plinth',pts:[point(L,.02),point(R,.02),point(R,depth+.15),point(L,depth+.15)]})
  if(type==='side'){
   block(R+.31,R+1.62,1.47,1.933,depth-.35,depth+.08,0x274677)
   return
  }
  for(const t of large?[L+.38,m-half*.485,m,m+half*.485,R-.38]:[L+.38,m,R-.38]){
   const l=t-.312,r=t+.312
   block(l,r,-.39,3.325,D-.747,D,0xe0dace)
   if(pale){
    const L=l-.87,R=r+.87
    fold(at(l,2.49,D+.025),at(L,3.319,D+.025),at(R,3.319,D+.025),at(r,2.49,D+.025),stone,paint.limestone)
    fold(at(l,2.49,D-.748),at(L,3.319,D-.748),at(R,3.319,D-.748),at(r,2.49,D-.748),stone,paint.limestone)
    for(const [a,b] of [[l,L],[r,R]])fold(at(a,2.49,D-.748),at(a,2.49,D+.025),at(b,3.319,D+.025),at(b,3.319,D-.748),jamb)
   }
   meta.obstacles.push({id:q.id+' entrance',pts:[point(l,D-.75),point(r,D-.75),point(r,D),point(l,D)]})
  }
 }
 const stair=(m,w,doors=false)=>{
  const l=m-w/2,r=m+w/2
  const side=doors?5.61:0
  meta.obstacles.push({id:q.id+' stair',pts:[point(l-side,.07),point(r+side,.07),point(r+side,1.319),point(l-side,1.319)]})
  block(l,r,-.73,H+1.95,.016,.998,pink,paint.limestone)
  block(l-.1,r+.1,H+1.948,H+2.058,.042,1.05,cap)
  for(const a of [l+.025,r-w*.303])block(a,a+w*.28,.2,H-1,.985,1.354,0xc7959a,paint.limestone)
  stack(m,2.35,{D:1.33,d:1.019,stair:true})
  if(doors)for(const sign of [-1,1]){
   const t=m+sign*(w*.5+2.27)
   block(t-3.34,t+3.34,-.4,4.92,.12,.938,0xb88687,paint.limestone)
   plate(t-1.79,t+1.79,.07,2.95,1.012,0x5b524e)
   plate(t-1.54,t+1.54,.083,2.686,1.058,0x2f383d,paint.glass)
   plate(t-.054,t+.054,.09,2.697,1.12,0x53504d)
   block(t-1.66,t+1.66,2.87,3.02,.91,1.67,0x85807b)
  }
 }
 const fields=extents(q,j,x,z,dx,dz,L)
 for(const [l,r] of fields){
  const w=r-l,m=(l+r)/2,tag=q.id+'_'+j+'_'+s
  const cuts=[]
  const finishWall=()=>{
   let from=l
   for(const [a,b,low,hi,D] of cuts.sort(([a],[b])=>a-b)){
    const close=min(r,b),open=max(from,a)
    if(close<=open)continue
    if(open>from)plate(from,open,.16,H,.392,stone,paint.limestone)
    plate(open,close,.16,low,D,stone,paint.limestone)
    plate(open,close,hi,H,D,stone,paint.limestone)
    from=close
   }
   plate(from,r,.16,H,.392,stone,paint.limestone)
   reveal(l,r,-.21,H,.392,.005,jamb)
   slab(l,r,H,.01,.392,cap)
  }
  plate(l,r,-1.44,.19,.437,0x9b9588)
  plate(l,r,.086,H,.115,stone,paint.limestone)
  // Emit openings only on visible elevations.
  openings=cuts
  if(w<6){finishWall();continue}
  if(isGable){
   const full=w>=L*.7
   if(tag==='F18_1_0')stair(m,10.68,true)
   else if(full){
    const slot=tag==='F16_2_3'
    if(!slot)stack(m,3.61,{D:.392,d:.161,sill:true})
    else{
     block(l+.22,r-1.07,-.67,3.64,.126,.524,0xaa756c,paint.limestone)
     entry(l+6.47,'side',.69)
     mark('F16',l+11.73,.716,1.573,.53)
    }
   }
   if(full&&s===0&&['F7','F8','F10'].includes(q.id))mark(q.id,r-4.75,.395,H-1.536,q.id==='F10'?2.01:1.58)
   if(tag==='F16_2_3')mark('F16',l+4.13,.395,H-1.637,1.73)
   if(tag==='F18_1_0')mark('F18',l+4.67,.395,H-1.569,1.92)
  }else{
   const midStair=['F10_0_3','F9_0_2','F8_0_3','F7_0_3'].includes(tag)
   const bayRun=(left,right)=>{
    const span=right-left
    if(span<7.5)return
    if(span<10){stack((left+right)*.5,2.12);return}
    const bays=max(1,round(span/14.39)),pitch=span/bays
    for(let k=0;k<bays;k++)bank(left+k*pitch,left+(k+1)*pitch,k)
   }
   if(midStair){
    const a=m-6,b=m+6
    bayRun(l+.87,a-.56)
    stair(m,11.24)
    bayRun(b+.56,r-.87)
   }else{
    bayRun(l+.87,r-.87)
    if(tag==='F15_0_0')entry(m,'court',.61)
    if(tag==='F15_0_2'||tag==='F17_1_0')entry(m,'court5',.62)
   }
   plate(l,r,H-.212,H+.017,.477,0xe0dacf)
   if(w>15)for(const t of [l+.44,r-.44])block(t-.37,t+.37,.16,H+.195,.202,.528,0xe2e1d9)
  }
  finishWall()
 }
}
// Shallow twin sheet roofs, high outer stone end walls and a narrow flat
// maintenance ridge are clearly visible on the oblique view from the north.
function roof([x,z,r,b],base,H,j){
 const vert=b-z>r-x
 const half=(vert?r-x:b-z)*.5,len=vert?b-z:r-x
 const ridge=2.29,dy=min(2.07,half*.102)
 const y=base+H+j*.003
 const a=(t,w,h)=>vert?p((x+r)/2-w,z+t,y+h):p(x+t,(z+b)/2+w,y+h)
 const rise=w=>.04+dy*(half-abs(w))/(half-ridge)
 for(const s of [-1,1]){
  const side=(t,w,h=0)=>a(t,w*s,rise(w)+h)
  fold(side(0,half),side(0,ridge),side(len,ridge),side(len,half),0x87939b)
  const count=round(len/2.24)
  for(let i=1;i<count;i++){
   const t=i*len/count
   fold(side(t,half,.025),side(t,ridge,.025),side(t+.061,ridge,.025),side(t+.061,half,.025),0xa1a9a9)
  }
  for(const t of [.07,len-.07]){
   fold(a(t,s*half,-.02),side(t,half,.255),side(t,ridge,.255),a(t,s*ridge,-.02),stone,paint.limestone)
   fold(side(t-.37,half,.26),side(t-.37,ridge,.26),side(t+.37,ridge,.26),side(t+.37,half,.26),cap)
  }
  for(const t of [0,len]){
   const f=t===0?-1:1
   const e=t+f*.392
   fold(a(e,s*half,-.017),side(e,half,.264),side(e,ridge,.264),a(e,s*ridge,-.017),stone,paint.limestone)
   fold(side(t,half,.265),side(t,ridge,.265),side(e,ridge,.265),side(e,half,.265),cap)
  }
  fold(a(0,ridge*s,dy),a(len,ridge*s,dy),a(len,ridge*s,dy+.302),a(0,ridge*s,dy+.302),cap)
  fold(a(0,ridge*s,dy+.302),a(len,ridge*s,dy+.302),a(len,(ridge-.21)*s,dy+.302),a(0,(ridge-.21)*s,dy+.302),0xe0dfda)
  if(len>45)for(let i=1;i<len/16;i++){
   const t=i*16-5,w=half-2.251
   fold(side(t,w,.02),side(t+1.83,w,.02),side(t+1.83,w,.452),side(t,w,.452),0x71777b)
   fold(side(t,w,.474),side(t+2,w,.474),side(t+2,w-1.65,.474),side(t,w-1.65,.474),0xd2d5d1)
   fold(side(t,w,.02),side(t,w,.474),side(t,w-1.65,.474),side(t,w-1.65,.02),0x8c8f91)
   fold(side(t+2,w,.02),side(t+2,w,.474),side(t+2,w-1.65,.474),side(t+2,w-1.65,.02),0x8c8f91)
  }
 }
 fold(a(0,-ridge,dy+.064),a(0,ridge,dy+.064),a(len,ridge,dy+.064),a(len,-ridge,dy+.064),0xc7c8c6)
 for(const t of [0,len])fold(a(t,-ridge,-.052),a(t,ridge,-.052),a(t,ridge,dy+.257),a(t,-ridge,dy+.257),stone,paint.limestone)
 return y+dy+.302
}

export function healthResidence(q,j,base,H,n){
 const [x,z,r,b]=q.rects[j]
 const pts=rect(x,z,r,b)
 pad(x-3,z-3,r+3,b+3,0xd2c7af,.043)
 box(x,z,r,b,base-1.95,base+H,0xb6ada0)
 for(let s=0;s<4;s++){
  const gable=(b-z>r-x)===(s%2===0)
  facade(q,j,s,base,H,n,...pts[s],...pts[(s+1)%4],gable)
 }
 return roof(q.rects[j],base,H,j)
}
