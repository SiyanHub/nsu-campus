// The university publishes floor diagrams rather than a dimensioned plan.
// See sources/library-west.json for the measured proportions and sources.
// Only the visible central space is modelled. The outer circuit remains
// closed to the walking controller, consistent with the other buildings.
import {ground,p,meta,loc,tone} from './mesh.mjs'
import {tools,paint} from './barrier-parts.mjs'
import {keys} from './surfaces.mjs'
const {max,sin}=Math
const sheet=keys.indexOf('Skylight')
const metal=0x435662,white=0xe4e9e8,shade=0xc4cecf,steel=0x53616a,ink=0x253035
const U=263,V=157.48,L=19.35,D=9.42,halfX=21.7,halfZ=11.51
const level=4.32,flightStart=-9.257,flightRun=3.12,flightLanding=1.198
const flightEnd=i=>flightStart+2*i*(flightRun+flightLanding)
export const courtBox=[U-2*halfX,V-2*halfZ,U+2*halfX,V+2*halfZ]

// The hall has two upper gallery levels. Ground-level exhibits and the
// openings into adjoining rooms are deliberately not walkable interiors.
function galleries(f,h){
 const rail=(a,b,height,frame)=>{
  const n=Math.ceil((b-a)/1.33)
  for(let j=0;j<n;j++){
   const x=a+j*(b-a)/n,u=a+(j+1)*(b-a)/n
   frame.column(x,.104,.037,.056,height,height+1.016,steel,paint.steel,false)
   frame.quad([x+.015,height+.049,.104],[u-.015,height+.049,.104],
    [u-.015,height+.974,.104],[x+.015,height+.974,.104],0x90bfcd,sheet)
  }
  frame.box(a,.073,b,.141,height+.972,height+1.032,steel,paint.steel,false)
 }
 for(const ends of [false,true])for(const side of [-1,1]){
  const limit=ends?D:L,depth=ends?halfX-L:halfZ-D,count=ends?3:6
  const edge=tools((x,y,z)=>ends?f.at(side*(L+z),y,x):f.at(x,y,side*(D+z)))
  edge.box(-limit,depth-.081,limit,depth-.013,.02,h,ink)
  for(let j=0;j<3;j++){
   const u=j*level,top=j===2?h:level*(j+1)
   const trim=j===2?2.874:1.13
   edge.box(-limit,0,limit,depth,u-.214,u,white)
   if(ends&&side<0&&j===2){
    edge.box(-limit,0,limit,.157,u,top-.207,white)
    continue
   }
   edge.box(-limit,0,limit,depth,top-trim,top-.207,white)
   for(let k=0;k<=count;k++){
    const a=(k*2/count-1)*limit
    edge.column(a,depth*.5,.548,depth,u,top-trim,white)
    if(k===count)break
    const b=a+2*limit/count
    if(j===0&&ends&&side<0){
     edge.box(a+.282,.139,b-.282,.265,.007,top-trim-.411,0xdde1e0)
     edge.box(a+.282,.139,b-.282,.242,top-trim-.41,top-trim,ink)
    }
    if(j===0)continue
    {
     const gated=ends&&side>0&&j===1&&k===1
     const gate=flightEnd(j)
     if(!ends&&a<gate-flightLanding&&gate<b){
      if(gate-flightLanding-a>.44)rail(a+.283,gate-flightLanding,u,edge)
      if(b-gate>.44)rail(gate,b-.283,u,edge)
     }else if(!gated)rail(a+.283,b-.283,u,edge)
     // The dark glazed openings behind the upper railings reflect the
     // skylight. Occupied rooms beyond them are not inferred here.
     const e=depth-.223,lintel=top-trim-.21
     edge.box(a+.26,e,b-.26,e+.103,u+.009,lintel,0x34454a)
     edge.box(a+.261,e-.039,b-.261,e+.07,lintel-.55,lintel-.498,ink)
     for(let j=0;j<=5;j++){
      const x=a+.266+(b-a-.532)*j/5
      edge.column(x,e-.013,.059,.066,u+.006,lintel,ink)
     }
     edge.quad([a+.274,u+.071,e-.006],[b-.274,u+.071,e-.006],
      [b-.274,lintel-.017,e-.006],[a+.274,lintel-.017,e-.006],0x829fb2,sheet)
     edge.box(a+.254,.084,b-.254,depth,top-trim-.125,top-trim,0x303b42)
     for(const t of [.262,.738]){
      const p=a+(b-a)*t
      edge.post(p,.755,.013,top-trim-.56,top-trim-.11,ink,0,4,.013,false)
      edge.post(p,.755,.151,top-trim-.66,top-trim-.531,0xb2855b,0,7,.044)
      edge.post(p,.755,.13,top-trim-.673,top-trim-.66,0xffe9ac,0,7)
     }
    }
   }
  }
  // Share one corner return between each pair of perpendicular galleries.
  if(ends)for(const k of [-1,1])edge.column(k*(D+halfZ)/2,depth*.5,halfZ-D,depth,0,h-.256,shade)
 }
 // The school states an approximate 18 m x 5 m canvas. Retain the measured
 // format in an unillustrated recess, without publishing a copy of the work.
 f.box(-L-.025,-9.061,-L+.046,9.061,9.02,14.18,0x293137)
 f.box(-L+.046,-9,-L+.112,9,9.1,14.1,0x273750)
}
function steps(f){
 // drjz_2025_09_b looks towards the stepped reading seats. Between blocks
 // each broad platform resolves into three smaller stair treads.
 const fabric=[0xffb000,0xf37522,0xb5ddd8,0x177787,0x85872d,0xffae00,0x974526]
 const run=1.066,rise=level/9
 const chair=(x,z,t)=>f.column(x,z,.536,.493,t,t+.102,
  fabric[Math.floor(25+17*sin(912*z+3.51*x))%fabric.length])
 for(let j=0;j<9;j++){
  const a=L-(9-j)*run,b=a+run,t=(j+1)*rise
  const gap=j<4?3.022:j<6?2.24:.023
  const seat=(l,r)=>{
   if(r-l<.68)return
   f.box(a,l,b,r,-.023,t,0xd4d4cd)
   const n=Math.floor((r-l-.22)/.56)
   for(let k=0;k<n;k++)chair(a+.277,(l+r)*.5+(k-.5*(n-1))*.56,t)
  }
  const stair=(l,r)=>{
   for(let k=0;k<3;k++)f.box(a+run*k/3,l,a+run*(k+1)/3,r,-.023,t-rise*(2-k)/3,0xdfdfd8)
  }
  if(j>=6){
   seat(-D,-.786);stair(-.786,.786);seat(.786,D)
  }else{
   seat(-D,-gap-.607);stair(-gap-.607,-gap+.607)
   seat(-gap+.607,gap-.607)
   stair(gap-.607,gap+.607);seat(gap+.607,D)
  }
 }
 // Matched flights on both long walls, with intermediate landings and
 // glass balustrades. No wheelchair or real-world access claim is made.
 for(const side of [-1,1]){
  const edge=tools((x,y,z)=>f.at(x,y,side*(D-z)))
  const run=flightRun,landing=flightLanding,rise=level/2
  for(let j=0;j<4;j++){
   const x=flightStart+j*(run+landing),y=j*rise
   for(let k=0;k<12;k++){
    const t=x+k*run/12
    edge.box(t,0,t+run/12,1.176,y+k*rise/12-.16,y+(k+1)*rise/12,white)
   }
   const a=x+run,b=a+landing
   // Cast flights have a smooth soffit. Carry each landing all the way
   // through the matching gap in the gallery rail above the shelves.
   for(const z of [0,1.18]){
    edge.quad([x,y-.417,z],[a,y+rise-.417,z],[a,y+rise,z],[x,y,z],white)
   }
   edge.quad([x,y-.417,0],[x,y-.417,1.18],[a,y+rise-.417,1.18],[a,y+rise-.417,0],white)
   edge.box(a,0,b,1.181,y+rise-.417,y+rise,white)
   if(j%2===1)edge.column(b-.021,1.17,.042,.042,y+rise,y+rise+1.038,ink)
   for(const [u,l,v,r] of [[x,y,a,y+rise],[a,y+rise,b,y+rise]]){
    edge.beam([u,l+1.02,1.18],[v,r+1.02,1.18],.051,steel,paint.steel,.051,false)
    edge.quad([u,l+.14,1.17],[v,r+.14,1.17],[v,r+.995,1.17],[u,l+.995,1.17],0x7fb6bd,sheet)
    for(let i=0;i<3;i++)edge.column(u+(v-u)*i/3,1.17,.035,.035,l+(r-l)*i/3,l+(r-l)*i/3+1.031,ink,paint.steel,false)
   }
  }
  // The westward photo shows dark magazine bays below each low flight.
  // Only the cover colours are represented.
  const start=flightStart+run+.053
  for(let j=0;j<4;j++){
   const a=start+1.614*j,b=a+1.607
   edge.box(a,.633,b,1.157,.012,1.697,0x273238)
   for(let k=0;k<4;k++){
    const y=.116+.377*k
    for(let i=0;i<6;i++){
     const u=a+.041+i*.255
     const col=[0xdfdedd,0xc2cdd1,0x958787,0xe7e1d6,0xd9c8ca][(i+3*j+7*k)%5]
     edge.quad([u,y,1.243],[u+.212,y,1.243],[u+.212,y+.287,1.195],[u,y+.287,1.195],col)
    }
    edge.box(a,1.153,b,1.252,y-.054,y,ink)
   }
   for(const u of [a,b])edge.column(u,.94,.034,.63,.005,1.693,ink)
  }
 }
}

// The school's walkthrough at frame 6750 shows the low journal shelves
// in pairs, pale tabletops, yellow chairs and a clear central aisle.
function reading(f){
 const colors=[0x697180,0xab4841,0x21557d,0x424451,0xc6c9c6,0x547686,0xd6b074]
 for(const side of [-1,1])for(const x of [-12.02,-2.65]){
  const s=side*4.31,rack=tools((z,h,d)=>f.at(x+d,h,s+z))
  rack.column(0,0,6.19,.663,0,1.217,0x2e383d)
  for(const way of [-1,1]){
   const point=(t,y)=>[t,y,way*(.467-.084*y)]
   for(let k=0;k<3;k++){
    const h=.127+.352*k
    for(let i=0;i<22;i++){
     const a=-3.027+i*.276,b=a+.238
     const c=colors[Math.floor(22+21*sin(i*9.276+x+k*71.57+side))%colors.length]
     rack.quad(point(a,h),point(b,h),point(b,h+.294),point(a,h+.294),c)
    }
    rack.column(0,way*(.462-.084*h),6.12,.072,h-.063,h,ink)
   }
  }
  for(const u of [-3.06,3.06])rack.column(u,0,.075,.926,.009,1.216,ink)
  const table=x+3.27
  f.column(table,s,1.036,5.44,.705,.753,0xcfaa70)
  for(const dir of [-1,1]){
   for(const t of [-2.54,0,2.54])f.column(table+.431*dir,s+t,.056,.059,0,.705,metal,paint.steel,false)
   for(let i=0;i<7;i++){
    const z=s+.748*(i-3),u=table+.735*dir
    f.column(u,z,.443,.438,.416,.458,0xebac32)
    f.column(u+.199*dir,z,.049,.427,.427,.807,0xe0a131)
    for(let j of [-1,1])for(let k of [-1,1])f.column(u+.172*k,z+.169*j,.028,.028,0,.416,0xbd8834,0,false)
   }
  }
 }
}

// Steel purlins, shallow double-pitched glazing and the triangular return
// are visible in opposing views. Leave the glass in a separate BLEND
// material with its own normals so the atrium is visible from above.
function roof(f,h){
 const ridge=h+2.26,fall=1.109
 const y=z=>ridge-fall*Math.abs(z)/D
 const frame=0x60737d
 const roofStone=0x918f89
 f.box(-halfX,-halfZ,halfX,-D,h-.255,h+.012,roofStone)
 f.box(-halfX,D,halfX,halfZ,h-.255,h+.012,roofStone)
 for(const side of [-1,1]){
  f.column(side*(L+halfX)/2,0,halfX-L,2*D,h-.255,h+.012,roofStone)
  const at=(x,z)=>[x,y(z),z]
  for(let i=0;i<12;i++){
   const a=D*(i/6-1),b=a+D/6
   f.quad([side*L,h,a],[side*L,h,b],at(side*L,b),at(side*L,a),0x455968)
   f.column(side*L,a,.102,.064,h,y(a),frame)
  }
  const z=side*D
  f.column(0,z,2*L,.115,h,y(z),frame)
  f.column(0,z+side*.087,2*L+.438,.265,h+.009,h+.083,frame)
  f.column(side*(L+.087),0,.265,2*D,h+.009,h+.083,frame)
  f.quad(at(-L,0),at(-L,z),at(L,z),at(L,0),0x92c4d9,sheet)
 }
 for(let i=0;i<=6;i++){
  const x=L*(i/3-1)
  f.column(x,0,.139,2*D,h+.287,h+1.02,frame,paint.steel,false)
  f.column(x,0,.308,2*D,h+.286,h+.329,0x829198)
  for(let j=-2;j<=2;j++){
   f.column(x,j*D/3,.27,.254,h+.21,h+.289,0x394448)
   f.column(x,j*D/3,.219,.172,h+.197,h+.21,0xe9ebe8)
  }
 }
 for(let j=0;j<=12;j++){
  const z=D*(j/6-1),u=y(z),w=j%2?.047:.179
  f.column(0,z,2*L,w,u-(j%2?.07:.245),u+.043,frame,paint.steel)
 }
 for(let i=0;i<=24;i++){
  const x=L*(i/12-1)
  for(const d of [-1,1]){
   const z=d*D,w=i%4?.047:.112
   f.beam([x,y(0)+.012,0],[x,y(z)+.012,z],w,frame,paint.steel,w,false)
   if(i%4===0)for(let j=d<0?1:0;j<3;j++){
    const edge=z*j/3
    f.column(x,edge,.109,.108,h+1.014,y(edge)-.171,frame,paint.steel,false)
   }
  }
 }
}

export function libraryCourt(floor,R){
 const [a,b,r,t]=courtBox
 // Keep the hall clear of the sloping exterior terrain. This shared
 // datum is a modelling choice, independent of both entrance thresholds.
 const base=max(ground(a,b),ground(r,b),ground(a,t),ground(r,t))+.122
 const height=floor+R-.4-base
 const f=tools((x,h,z)=>p(U+2*x,V+2*z,base+h))
 f.column(0,0,2*halfX+.04,2*halfZ+.04,-2.73,.002,0xd0d4d2)
 for(let j=0;j<13;j++)for(let i=0;i<26;i++){
  const w=L/13,d=2*D/13
  const x=-L+w*(i+.5),z=-D+d*(j+.5)
  f.quad([x-w*.499,.007,z-d*.499],[x-w*.499,.007,z+d*.499],[x+w*.499,.007,z+d*.499],
   [x+w*.499,.007,z-d*.499],tone(0xe6e6e1,.989+.01*sin(i*16.23-j*8.7)))
 }
 galleries(f,height)
 steps(f)
 reading(f)
 roof(f,height)
 meta.libraryCourt={estimated:true,center:loc(U,V),dimensions:[2*L,2*D],base,level,roof:base+height+2.26}
}
