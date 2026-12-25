// The lower garden stair faces the coloured promenade. The two flights
// turn with the surveyed main wing. Both use one profile for tread heights,
// landing elevations, raised beds, handrails and the walker's grade.
import {meta,ground,p,loc,face,band,flat,pad,tone} from './mesh.mjs'
import {paint,tools} from './barrier-parts.mjs'

const {abs,hypot,round,max,min,cos}=Math
const tile=0xe3e2da,aluminium=0xaab7b5,slate=0x596068
const add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t]
const minus=(a,b)=>add(a,b,-1)
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]
const mix=(a,b,t)=>a+t*(b-a)
const along=(a,b,t)=>add(a,minus(b,a),t)
const lowerStart=[762.3983,277.7291],middle=[762.3983,255.0703],turn=[762.3983,246.66]
const axial=[-.46976,-Math.sqrt(1-.46976**2)]
const across=[-axial[1],axial[0]]
const left=748.0875,right=776.7091
const length=(lowerStart[1]-middle[1])/2
const hw=2.735
const upperRun=9.54,offset=1.55,topLength=18.016
const bottom=(x,s)=>[lowerStart[0]+2*x,lowerStart[1]-2*s]
const upper=(x,s)=>add(add(turn,across,x*2),axial,s*2)
const signed=([x,z])=>dot([x-turn[0],z-turn[1]],axial)*.5
const vertex=(q,y)=>p(q[0],q[1],y)
const world=q=>loc(...q)
const mat=(a,b,c,d,color,m=0)=>face(a,b,c,color,d,{mat:m})
const column=(a,b,y,h,color,m=0)=>mat(vertex(a,y),vertex(a,h),vertex(b,h),vertex(b,y),color,m)
const ramp=(a,b,c,d,y,h,col,m=0)=>mat(vertex(a,y),vertex(b,y),vertex(c,h),vertex(d,h),col,m)
function clip(ring,measure,t){
 const out=[]
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],s=measure(a)-t,e=measure(b)-t
  if(s>=-1.e-7)out.push(a)
  if(s*e<0)out.push(along(a,b,s/(s-e)))
 }
 return out
}
// Keep all four surveyed footprints for measurement and vegetation masks.
// The collision outlines alone have a path cut out through the south side.
function walls(outline){
 const obstacle=pts=>meta.obstacles.push({id:'F12',pts:pts.map(world)})
 for(const pts of outline)meta.foot.push({id:'F12',pts:pts.map(world),levels:2})
 obstacle(outline[0])
 const m=outline[1],a=lowerStart[0]-hw*2,b=lowerStart[0]+hw*2
 const seam=s=>[turn[0]+2*s,turn[1]+2*s*axial[0]/(1+across[0])]
 obstacle([...m.slice(0,5),[b,middle[1]],seam(hw),upper(hw,topLength),
  upper(-hw,topLength),seam(-hw),[a,middle[1]],...m.slice(5)])
 for(const ring of outline.slice(2)){
  obstacle(clip(ring,q=>-q[0],-a))
  obstacle(clip(ring,q=>q[0],b))
 }
}
// Feet are interpolated on level landings or the smooth envelope of each
// run. The visible treads remain individual stone steps in the GLB.
function schedule(frame,s,t,y,h,flights,n){
 const path=[]
 const add=(a,b,u,v,count)=>{
  meta.f12Stairs.push({start:world(frame(0,a)),end:world(frame(0,b)),width:hw*2,y0:u,y1:v})
  path.push({a,b,u,v,count})
 }
 const step=.305,run=step*n,landing=((t-s)-flights*run)/(flights-1)
 for(let i=0;i<flights;i++){
  const a=s+i*(run+landing),b=a+run,u=mix(y,h,i/flights),v=mix(y,h,(i+1)/flights)
  add(a,b,u,v,n)
  if(i+1<flights)add(b,b+landing,v,v,0)
 }
 return path
}
function stair(frame,profile,low){
 const steel=tools((x,h,z)=>vertex(frame(x,z),h))
 for(const {a,b,u,v,count} of profile){
  const steps=max(1,count)
  for(let k=0;k<steps;k++){
   const s=mix(a,b,k/steps),t=mix(a,b,(k+1)/steps)
   const y=mix(u,v,k/steps),h=mix(u,v,(k+1)/steps)
   const l=frame(-hw,s),r=frame(hw,s)
   if(y!==h)column(l,r,y-.005,h,0xc1bcb1)
   ramp(l,r,frame(hw,t),frame(-hw,t),h,h,k%3===1?0xe1ded5:0xe8e4db)
   if(count){
    ramp(l,r,frame(hw,s+.043),frame(-hw,s+.043),h+.004,h+.004,k===0||k===count-1?0xceb673:0xc4c2b6)
   }
   for(const side of [-1,1]){
    const l=frame(hw*side,s),r=frame(hw*side,t)
    column(l,r,low-.076,h,0xb6b2a9)
   }
   const joints=[-1.36,0,1.36]
   for(const d of joints)ramp(frame(d-.008,s),frame(d+.008,s),frame(d+.008,t),frame(d-.008,t),h+.005,h+.005,0xa59f96)
  }
  for(const sign of [-1,1]){
   const x=sign*(hw-.038),panels=max(1,round((b-a)/1.31))
   for(let i=0;i<panels;i++){
    const t=i/panels,z=mix(a,b,t),y=mix(u,v,t)
    steel.tube([x,y-.016,z],[x,y+.978,z],.022,aluminium,paint.steel,6)
    const strip=(offset,d)=>steel.tube([x,y+offset,z],[x,mix(u,v,t+1/panels)+offset,z+(b-a)/panels],d,aluminium,paint.steel,6)
    strip(.978,.033)
    strip(.27,.012)
   }
   // Keep both sides closed to the landing's level even at half-turns.
   const sp=hw*sign
   ramp(frame(sp,a),frame(sp+sign*.147,a),frame(sp+sign*.147,b),frame(sp,b),u+.186,v+.186,0xdad9cf)
   mat(vertex(frame(sp,a),u-.084),vertex(frame(sp,a),u+.194),
    vertex(frame(sp,b),v+.194),vertex(frame(sp,b),v-.084),0xbbb5ac)
  }
 }
 const a=profile.at(-1)
 for(const d of [-hw+.038,hw-.038])steel.tube([d,a.v,a.b],[d,a.v+.978,a.b],.022,aluminium,paint.steel,6)
}

function gardens(frame,profile,w0,w1,low,sides=[-1,1]){
 for(const sign of sides){
  const L=sign*w0,R=sign*w1
  for(const {a,b,u,v,count} of profile){
   const rows=count?2:1
   for(let k=0;k<rows;k++){
    const t0=k/rows,t1=(k+1)/rows
    const s=mix(a,b,t0),t=mix(a,b,t1),y=mix(u,v,t0),h=mix(u,v,t1)
    const l=frame(L,s),r=frame(R,s)
    ramp(l,r,frame(R,t),frame(L,t),y+.094,h+.094,0x749650,4)
    column(l,r,y-.11,y+.219,0xd0ccc0)
    ramp(l,r,frame(R,s+.119),frame(L,s+.119),y+.223,y+.223,0xdfddd4)
    mat(vertex(frame(R,s),low),vertex(frame(R,s),y+.29),vertex(frame(R,t),h+.29),vertex(frame(R,t),low),0xc7c6be)
   }
  }
 }
}
// White panel courses, dark slit windows and coping follow the stair
// profile. The flanks of the first stair remain inside the plan boundary.
function outer(a,b,low,high,opts={}){
 const dx=b[0]-a[0],dz=b[1]-a[1],L=hypot(dx,dz)*.5
 const [du,dv]=[dx/(2*L),dz/(2*L)]
 const f=(s,d)=>[a[0]+2*(du*s+dv*d),a[1]+2*(dv*s-du*d)]
 const face=(l,r,y,h,d,c,m=0)=>column(f(l,d),f(r,d),y,h,c,m)
 const shade=opts.pink?0xba8587:tile
 const columns=max(1,round(L/.967))
 for(let i=0;i<columns;i++){
  const t=i/columns,j=(i+1)/columns
  const l=L*t,r=L*j,y=high(t),z=high(j)
  const A=f(l,.032),B=f(r,.032)
  const h=max(y,z)
  const color=tone(shade,.965+.027*cos(13.24*i))
  mat(vertex(A,low),vertex(A,y),vertex(B,z),vertex(B,low),color)
  const m=f(l+.012,.037)
  if(i>0)column(f(l,.037),m,low,min(y,z),opts.pink?0x915e5d:0xb6b2aa)
  for(let k=low+.915;k<h-.16;k+=.859){
   if(k>min(y,z))break
   face(l,r,k,k+.013,.041,opts.pink?0xa77572:0xc2c0bd)
  }
  const M=f(l,-.312),N=f(r,-.312)
  mat(vertex(A,y),vertex(M,y),vertex(N,z),vertex(B,z),slate)
  mat(vertex(A,y-.081),vertex(A,y),vertex(B,z),vertex(B,z-.081),0x54585b)
  if(opts.back!==false)mat(vertex(M,low),vertex(M,y),vertex(N,z),vertex(N,low),0xc1bdb6)
 }
 for(const [x,w,y,h] of opts.windows??[]){
  const l=x-w/2,r=x+w/2
  face(l-.064,r+.064,y-.048,h+.065,.049,0x776f68)
  face(l,r,y,h,.068,0x24292f)
  face(l+.074,r-.074,y+.07,h-.062,.083,0x304253,paint.glass)
  if(h-y>2.18){
   face(l,r,h-.51,h-.456,.112,0x222830)
   face(l,r,y+.403,y+.458,.112,0x222830)
  }
  if(h-y>4.6)face(l,r,y+3.31,y+3.454,.105,0x293238)
  if(w>1.426)face(x-.033,x+.033,y,h,.118,0x333536)
 }
}
function lowerSides(profile,low){
 const y=t=>{
  const s=t*length
  const r=profile.find(v=>s<=v.b)??profile.at(-1)
  return mix(r.u,r.v,(s-r.a)/(r.b-r.a))+.691
 }
 for(const side of [-1,1]){
  const x=side*(right-left)/4
  const a=bottom(x,0),b=bottom(x,length)
  if(side===1)outer(b,a,low,t=>y(1-t))
  else outer(a,b,low,y)
  // Retain the raised earth at the foot of the two garden strips.
  const h=profile[0].u
  column(a,bottom(side*hw,0),low,h+.121,0xdfdaca)
  column(bottom(x-.287*side,0),a,low,h+.69,0xdfdaca)
 }
}

function eastSteps(y0,y1){
 // The shorter side stair is visible from F12 north. Its continuation
 // under the wall is not resolved by the available public photographs.
 const wallX=8.094,inner=6.168,dist=16.198
 const y=ground(760.43,210.72)+.145
 const count=24,rise=(y1-y)/count
 const pt=(x,t)=>upper(x,dist-t)
 const strip=(a,b,h,k)=>{
  ramp(pt(inner,a),pt(wallX,a),pt(wallX,b),pt(inner,b),h,h,0xd9d6cc)
  column(pt(inner,b),pt(wallX,b),h-.018,k,0xa29d95)
  const l=pt(wallX,a),r=pt(wallX,b)
  mat(vertex(l,y0),vertex(l,h+.89),vertex(r,k+.89),vertex(r,y0),tile)
  ramp(pt(wallX-.194,a),l,r,pt(wallX-.194,b),h+.89,k+.89,0x5c5d63)
  mat(vertex(pt(wallX-.194,a),h),vertex(pt(wallX-.194,a),h+.89),
   vertex(pt(wallX-.194,b),k+.89),vertex(pt(wallX-.194,b),k),0xcccac4)
 }
 strip(0,1.42,y,y)
 const widths=[.332,.328],landing=2.109
 let a=1.42
 for(let i=0;i<count;i++){
  if(i===12){strip(a,a+landing,y+i*rise,y+i*rise);a+=landing}
  const b=a+widths[i%2]
  strip(a,b,y+i*rise,y+(i+1)*rise)
  a=b
 }
 strip(a,dist-.19,y1,y1)
 column(pt(wallX-.19,0),pt(wallX,0),y0,y+.884,0xd8d8d3)
 column(pt(wallX-.19,dist-.19),pt(wallX,dist-.19),y0,y1+.884,0xd8d8d3)
}
function upperWing(pts,mid,top,low){
 // The surface on the eastern side is recessed within the surveyed edge
 // to give the narrow outdoor stair a full depth.
 const shape=[pts[0],pts[1],upper(6.147,16.59),upper(6.147,.165),...pts.slice(3)]
 const edge=upperRun+offset
 const up=clip(shape,signed,edge)
 // The two stair openings are flush with horizontal decks. Leaving a
 // full wall across them would add hidden faces and a spurious obstacle
 // when the ground-level cross-sections are taken at the wall endpoints.
 for(let i=0;i<shape.length;i++){
  const a=shape[i],b=shape[(i+1)%shape.length]
  if(i===5){
   column(a,bottom(hw+.09,length),low,mid-.051,0xb6ada0)
   column(bottom(-hw-.09,length),b,low,mid-.051,0xb6ada0)
  }else column(a,b,low,mid-.051,0xb6ada0)
 }
 flat(shape,0xd6d1c8,.00,mid)
 for(let i=0;i<up.length;i++){
  const a=up[i],b=up[(i+1)%up.length]
  if(abs(signed(a)-edge)<.01&&abs(signed(b)-edge)<.01){
   column(a,upper(hw+.09,edge),mid-.05,top-.046,0xb6ada0)
   column(upper(-hw-.09,edge),b,mid-.05,top-.046,0xb6ada0)
  }else column(a,b,mid-.05,top-.046,0xb6ada0)
 }
 flat(up,0xdfdbd6,0,top)
 const grass=[[3.87,11.46],[4.71,16.32],[3.76,16.59],[3.74,25.9],[-6.69,25.9],[-6.69,11.46],[-3.14,11.46],[-3.14,19.44],[3.1,19.44],[3.1,11.46]]
 flat(grass.map(([x,s])=>upper(x,s)),0x749650,.016,top)
 const rise=t=>mid+(top-mid)*max(0,min(1,(t-offset)/upperRun))
 for(let i=0;i<shape.length;i++){
  if(i===5)continue
  const a=shape[i],b=shape[(i+1)%shape.length]
  const L=hypot(a[0]-b[0],a[1]-b[1])/2
  const high=t=>rise(mix(signed(a),signed(b),t))+.894
  const windows=[]
  const rose=i===2||i===0||i===8
  if(i===2){
   const lower=ground(761,211)
   for(const [x,y,h] of [[1.78,.21,7.01],[4.59,1.61,7.01],[8.22,3.33,6.95],[11.312,4.291,6.91]]){
    windows.push([x,1.44,lower+y,min(lower+h,high((x+.8)/L)-.368)])
   }
  }else if(i===6){
   for(let k=0;k<4;k++)windows.push([3.76+k*5.25,1.558,mid-3.771,mid-.592])
  }else if(i===0){
   for(const t of [.348,.717])windows.push([L*t,1.454,mid-3.4,top-.81])
  }else if(i===8||i===7){
   for(let k=0;k<2;k++)windows.push([L*(.26+.47*k),1.698,mid-3.666,mid-.36])
  }
  outer(a,b,low,high,{pink:rose,windows:windows.filter(w=>w[3]>w[2]+.49)})
 }
 // A side landing and the small service door shown next to the upper stair.
 const roofEdge=(x,s)=>vertex(upper(x,s),rise(s)+.921)
 const shaft=[upper(-7.893,offset),upper(-3.031,offset),upper(-3.031,edge),upper(-7.893,edge)]
 const setback=offset+4.67
 const door=(l,r,y,h,d,col)=>column(upper(l,setback-d),upper(r,setback-d),y,h,col)
 const service=clip(shaft,signed,setback)
 band(service,mid,top-.17,0xd3cfc8,false)
 flat(service,0xd2d3d1,0,top-.158)
 for(const k of [-7.887,-3.054]){
  const x=k+.229
  const a=upper(k,offset),b=upper(k,edge)
  mat(vertex(a,mid),roofEdge(k,offset),roofEdge(k,edge),vertex(b,mid),0xd8d5cd)
  mat(roofEdge(k,offset),roofEdge(x,offset),roofEdge(x,edge),roofEdge(k,edge),0xbdbcb7)
 }
 door(-6.399,-4.495,mid+.024,mid+2.588,.079,0x76797b)
 door(-6.32,-4.58,mid+.032,mid+2.501,.104,0xa0a4a4)
 door(-5.48,-5.45,mid+.032,mid+2.501,.142,0x646b6d)
 door(-5.632,-5.596,mid+.759,mid+1.204,.147,0x4e5255)
 eastSteps(low,mid)
 // Guard the end of the accessible terrace with the same brushed rail.
 const steel=tools((x,h,z)=>vertex(upper(x,z),h))
 for(let i=0;i<=6;i++){
  const x=mix(-hw,hw,i/6)
  steel.tube([x,top-.022,topLength],[x,top+1.024,topLength],.024,aluminium,paint.steel,6)
 }
 for(const h of [.311,.635,1.02])steel.tube([-hw,top+h,topLength],[hw,top+h,topLength],.023,aluminium,paint.steel,6)
}

export function activityStairs(outline,base){
 const start=ground(...lowerStart)+.106,mid=base+4.061,top=base+8.482,low=base-1.587
 meta.f12Stairs=[]
 walls(outline)
 const first=schedule(bottom,0,length,start,mid,3,9)
 meta.f12Stairs.push({start:world(middle),end:world(turn),width:hw*2,y0:mid,y1:mid},
  {start:world(turn),end:world(upper(0,offset)),width:hw*2,y0:mid,y1:mid})
 const second=schedule(upper,offset,offset+upperRun,mid,top,2,13)
 meta.f12Stairs.push({start:world(upper(0,offset+upperRun)),end:world(upper(0,topLength-.71)),width:hw*2,y0:top,y1:top})
 pad(left-.84,lowerStart[1]-.021,right+.84,lowerStart[1]+6.029,0xd3d1c9,.087)
 stair(bottom,first,low)
 gardens(bottom,first,hw+.147,6.872,low)
 lowerSides(first,low)
 upperWing(outline[1],mid,top,low)
 stair(upper,second,mid)
 gardens(upper,second,hw+.147,5.917,mid,[1])
 return top+.895
}
