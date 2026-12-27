// A8. The 2026 leasing plan has seven 7.2 m bays, paired curved galleries,
// four freestanding piers at each end and three more axes on the long side.
// See sources/hall-a8.json for what can and cannot be read from the plates.
import {meta,loc,p,ground,g,tone,face} from './mesh.mjs'
import {tools} from './barrier-parts.mjs'
import {terrain} from '../viewer/kernel.js'
const {abs,sin,cos,PI,min,max}=Math
const masonry=8,plaster=49,glass=11,metal=21,tile=10,granite=9,cast=33,letters=40
const bronze=0x3a4241,red=0xa6302c,scarlet=0xbf493e,soffit=0xf5ece1,white=0xfffdfa
const U=1174,V=652.5,sides=[-1,1]
const xy=(x,z)=>[U+2*x,V+2*z]
const at=(x,z)=>loc(...xy(x,z))
const world=(x,h,z)=>p(...xy(x,z),h)
const plane=(x,z)=>ground(...xy(x,z))
function ring(points){return points.map(([x,z])=>at(x,z))}
function solid(points){meta.obstacles.push({id:'A8',pts:ring(points)})}
function window(f,x,d,w,y,h,n=2,door=false,shade=0){
 const {box}=f,l=x-w/2,r=x+w/2
 const col=[0x405762,0x344b53,0x47585d,0x415763,0x384d54][shade%5]
 box(l-.056,d-.064,r+.056,d+.01,y-.061,y+h+.051,0x464e4b)
 box(l,d+.012,r,d+.033,y,y+h,tone(col,door?.76:1),glass)
 for(let i=0;i<=n;i++){
  const u=l+w*i/n
  box(u-.032,d+.026,u+.032,d+.089,y-.035,y+h+.036,bronze,metal)
 }
 const rails=door?[0,.21,h]:h>2.4?[0,h*.57,h]:[0,h]
 for(const s of rails)box(l,d+.025,r,d+.08,y+s-.033,y+s+.033,bronze,metal)
 if(door){
  for(const e of sides){
   f.column(x+.103*e,d+.178,.032,.033,y+.62,y+1.27,0xacabad,metal)
   for(const t of [.655,1.234])box(x+.104*e-.014,d+.019,x+.104*e+.014,d+.18,y+t-.019,y+t+.019,0x8a8e8e,metal)
  }
  box(l,d+.04,r,d+.044,y+1.335,y+1.386,0xbdc3b4)
 }else{
  box(l-.088,d-.07,r+.088,d+.18,y-.108,y-.045,0xc6bfb1,cast)
  box(l-.055,d+.034,r+.055,d+.098,y+h-.136,y+h-.023,0x242e33)
 }
}
// Raised enamel plate. Small polygonal outlines avoid embedding an external font.
function mark(f){
 const {beam}=f
 const draw=(x1,y1,x2,y2,w=.107)=>beam([x1,y1,28.718],[x2,y2,28.718],w,0xfffdf5,letters)
 for(const q of [-1,1])draw(12.865+q*.35,7.15,12.865,8.05)
 draw(12.625,7.46,13.095,7.46)
 for(const [y,rx,ry] of [[7.41,.30,.25],[7.855,.248,.206]]){
  const p=i=>[13.695+rx*cos(i*PI/7),y+ry*sin(i*PI/7)]
  for(let i=0;i<14;i++)draw(...p(i),...p(i+1),.093)
 }
}
// One ribbon between two curves. Use a proper top, soffit and fascia even
// below the gallery, where a camera can move in front of or behind a pier.
function ribbon(f,edge,inner,base,high,color,mat,start,stop,cap=true){
 const {quad}=f
 const A=[inner(start),base(start),start],B=[edge(start),base(start),start]
 const C=[edge(stop),base(stop),stop],D=[inner(stop),base(stop),stop]
 const E=[A[0],high(start),start],F=[B[0],high(start),start]
 const G=[C[0],high(stop),stop],H=[D[0],high(stop),stop]
 quad(E,H,G,F,color,mat);quad(A,B,C,D,tone(color,.78),mat)
 quad(B,F,G,C,color,mat);quad(D,H,E,A,tone(color,.94),mat)
 if(cap){quad(A,E,F,B,color,mat);quad(C,G,H,D,color,mat)}
}
function gallery(f,dir,arc,base){
 const {box,column}=f
 const L=arc.half
 const edge=z=>terrain.arcade_edge(z,arc.crown,arc.bend)
 const outer=z=>edge(z)-1.57
 const deck=z=>(dir>0?arc.east:arc.west)-base-dir*z*arc.fall
 const slope=z=>plane(dir*edge(z),dir*z)-base+.079
 const level=(z,k)=>slope(z)+(deck(z)-slope(z))*k/5
 const constH=h=>()=>h
 // Physical treads use the same crown and curvature as the WASM walk surface.
 for(let i=0;i<46;i++){
  const a=(i/23-1)*L,b=((i+1)/23-1)*L
  const cap=i===0||i===45
  for(let k=1;k<=5;k++){
   const rim=z=>edge(z)-.329*(k-1),back=k===5?()=>25.155:z=>rim(z)-.334
   const h=z=>level(z,k)
   ribbon(f,rim,back,z=>slope(z)-.52,h,k===5?0xf2ede4:0xd4d2c6,k===5?6:granite,a,b,cap)
   ribbon(f,z=>rim(z)+.009,z=>rim(z)-.058,z=>h(z)-.026,z=>h(z)+.004,0xb0a497,cast,a,b,cap)
  }
  ribbon(f,z=>outer(z)-.036,()=>25.137,constH(4.094),constH(4.57),soffit,plaster,a,b,cap)
  ribbon(f,outer,z=>outer(z)-.223,constH(4.038),constH(4.72),red,0,a,b,cap)
  for(const [y,h,ext,col] of [[4.022,.09,.025,0x722525],[4.69,.08,.022,scarlet],[5.392,.172,.041,red],[5.594,.063,.071,scarlet],[5.675,.093,.035,red]]){
   ribbon(f,z=>outer(z)+ext,z=>outer(z)-.246,constH(y),constH(y+h),col,0,a,b,cap)
  }
  const z=(a+b)/2,d=outer(z)
  const v=i%11===0||i%11===1?.18:.14
  ribbon(f,u=>outer(u)-.02,u=>outer(u)-.203,constH(4.747),constH(5.42),red,0,z-v*.5,z+v*.5)
  if(i%5===2)column(d-.105,z,.142,.122,5.551,5.7,0x812326)
 }
 for(const e of sides){
  const a=e*L
  column(outer(a)-.1,a,.315,.32,deck(a)-.08,5.78,red)
  for(let m of [.52,1.04,1.56,2.08,2.6,3.12,3.64]){
   column(outer(a)-m,a,.121,.15,4.56,5.46,red)
  }
  box(25.19,a-.124,outer(a),a+.124,4.5,4.74,red)
  box(25.19,a-.124,outer(a),a+.124,5.39,5.685,red)
 }
 // Pier sizes follow the image proportions. The stone pedestals flare at the foot.
 for(const z of [-10.8,-3.6,3.6,10.8]){
  const x=outer(z)-.549,h=deck(z)
  column(x,z,1.171,1.171,h-.128,h+.103,0xb1a895,cast)
  column(x,z,.98,.98,h+.095,h+.775,0xfff0d5,masonry)
  for(const [a,b,w,c] of [[.71,.79,1.044,0x948e83],[.79,.89,1.103,0xc1b6a3],[.89,.93,.74,0x622622]])
   column(x,z,w,w,h+a,h+b,c,cast)
  column(x,z,.539,.536,h+.913,4.11,red)
  column(x,z,.642,.619,3.93,4.142,0x873023)
  box(25.2,z-.223,x+.116,z+.223,3.981,4.112,soffit,plaster)
 solid([[-.55,-.55],[.55,-.55],[.55,.55],[-.55,.55]].map(([a,b])=>[dir*x+a,dir*z+b]))
 }
 for(const z of [-7.2,0,7.2]){
  f.post(28.711,z,.212,4.056,4.104,0x615850,metal,12)
  f.post(28.711,z,.17,4.042,4.054,0xfdeac8,0,12)
 }
}
function facade(f,dir,arc,base){
 const {box,column}=f
 const forward=tools((across,h,d)=>f.at(d,h,-across))
 // The gallery shelters six pairs of glazed doors with separate fanlights.
 const near=(dir>0?arc.east:arc.west)-base
 for(let i=0;i<6;i++){
  const u=(i-2.5)*3.34,h=near+u*dir*arc.fall
  window(forward,u,25.255,2.39,h+.054,2.157,2,true,i)
  window(forward,u,25.245,2.412,h+2.422,.596,2,false,i+2)
  forward.box(u-1.213,25.2,u+1.213,25.66,h-.034,h+.055,0xb7aea3,cast)
  forward.box(u-1.43,25.237,u+1.43,25.263,h+.047,h+.463,0x5e4337)
  if(i%2===0&&i<5){
   forward.box(u+1.243,25.229,u+2.122,25.253,h+1.431,h+2.22,0xe7e2cf)
   forward.box(u+1.256,25.258,u+2.1,25.268,h+2.029,h+2.206,0x474e5c)
  }
 }
 for(const e of sides){
  // Twin slit windows in a deep block reveal at the outer return.
  column(26.89,16.41*e,3.5,3.18,-1.91,10.12,0xf8eccf,masonry)
  column(26.59,14.201*e,4.08,7.6,4.377,11.552,0xf8ebd0,masonry)
  column(27.012,13.501*e,3.241,6.21,4.194,9.736,0xf7eacd,masonry)
  for(const off of [16.03,17.289]){
   const z=off*e
   // Deep projecting leaves make the window piers read clearly as stone.
   box(28.63,z-.318,28.686,z+.318,.049,7.229,0x282827)
   for(const j of sides)column(28.778,z+j*.379,.256,.122,-.125,7.229,0xc4ac8e,masonry)
   box(28.672,z-.267,28.688,z+.267,.362,6.91,0x394449,glass)
   column(28.772,z,.29,.664,7.211,7.412,0xb5a991,cast)
   column(28.778,z,.301,.63,.044,.195,0xb5a991,cast)
   for(const h of [2.74,4.848])column(28.708,z,.093,.554,h,h+.063,bronze,metal)
  }
  // Two thin red belts wrap the white projecting towers.
  const u=6.601*e
  column(26.423,u,5.347,7.431,4.39,13.877,white,plaster)
  column(26.423,u,5.415,7.492,13.834,13.94,0x625f57,metal)
  for(const h of [12.283,12.685]){
   column(26.433,u,5.41,7.477,h,h+.125,red)
   column(26.43,u,5.419,7.498,h+.115,h+.146,scarlet)
  }
  for(const d of [7.83,8.746]){
   window(forward,d*e,29.144,.506,6.475,3.16,1,false,1)
   window(forward,d*e,29.144,.506,5.052,1.08,1,false,2)
  }
  for(const d of [4.81,5.714])window(forward,d*e,29.14,.521,4.803,1.519,1,false,4)
  // Cantilevered side eaves with a red edge and return brackets.
  const z=e*14.066
  column(26.499,z,7.477,8.664,9.12,9.543,0xefe7db,plaster)
  column(26.564,z,7.472,8.786,9.478,9.577,0x763029)
  column(26.658,z,7.515,8.822,9.542,9.835,red)
  column(26.663,z,7.561,8.865,9.834,9.942,0x3d4245,metal)
  column(29.466,10.184*e,.177,1.421,9.866,10.319,red)
  column(29.464,9.788*e,.191,.182,9.427,10.259,red)
  for(let t of [11.53,16.351])f.post(29.402,t*e,.174,9.082,9.138,0x46403f,metal,8)
 }
 // The door of the upper floor sits behind the two projecting shoulders.
 box(24.98,-3.12,26.916,3.12,4.438,12.492,0xf4efe4,plaster)
 box(25.74,-2.865,26.975,2.865,4.474,9.273,0xb0a897,plaster)
 for(const e of sides){
  window(forward,1.171*e,27.019,2.134,4.62,2.83,2,true,2)
  window(forward,1.171*e,27.018,2.144,7.672,1.091,2,false,2)
  column(29.279,3.613*e,.516,.526,4.474,9.953,0xf7f2e7,plaster)
  column(29.299,3.614*e,.701,.665,9.042,9.954,0xbfb9ac,plaster)
 }
 box(29.009,-3.648,29.647,3.648,8.949,9.338,0xf6f1e3,plaster)
 box(26.735,-4.821,31.27,4.821,9.882,10.304,soffit,plaster)
 box(26.713,-4.87,31.33,4.87,10.29,10.575,red)
 box(26.703,-4.881,31.359,4.881,10.562,10.66,0x423c36,metal)
 for(const e of sides)column(29.237,4.755*e,4.218,.236,10.643,10.825,0x6f2f2b)
 for(const z of [0,-2.281,2.281]){
  f.post(30.317,z,.185,9.857,9.891,0x4e4843,metal,12)
  f.post(30.317,z,.157,9.848,9.859,0xcac5b9,0,12)
 }
 if(dir>0)mark(forward)
 gallery(f,dir,arc,base)
}
function flank(f,dir){
 // On the long side the plan shows five double doors, two solid end
 // bays and a colonnade. The upper glazing is inferred from the roof span.
 for(let i=0;i<7;i++){
  const x=(i-3)*7.2,step=dir>0?.07:.99
  const h=step-.014*x*dir
  f.box(x-3.602,17.933,x+3.602,18.055,-1.861,h+.36,0xb2a79a,cast)
  if(i>0&&i<6){
   window(f,x,18.067,2.43,h+.114,2.491,2,true,i)
   window(f,x,18.074,2.436,h+2.789,.776,2,false,i+1)
   for(const d of sides)window(f,x+2.456*d,18.069,1.656,h+.807,2.584,2,false,i)
  }else{
   for(const d of [-1.854,0,1.854])window(f,x+d,18.067,1.146,h+2.42,1.035,2,false,3)
  }
  for(const d of [-1.761,0,1.761])window(f,x+d,18.157,1.585,6.21,4.38,2,false,i)
  f.column(x,19.55,7.205,3.162,4.691,5.103,white,plaster)
  f.column(x,21.043,7.208,.289,5.039,5.282,red)
  for(const z of [-1,1])f.column(x+z*3.39,18.247,.253,.541,5.086,11.94,0xcac0b1,cast)
 }
 for(let i=0;i<=7;i++){
  const x=(i-3.5)*7.2
  f.column(x,20.931,.486,.488,-1.092,4.737,0xf6f2e5,plaster)
  f.column(x,20.933,.587,.582,-1.09,.85+(dir>0?0:.772)-.013*x*dir,0xbeb5a2,cast)
  f.column(x,19.405,.503,3.129,4.321,4.715,0xe7ddcc,plaster)
  if(i%7===0)f.column(x,18.143,.988,.813,-1.673,12.091,0xfff0d7,masonry)
 }
 f.box(-25.627,17.872,25.627,18.389,11.596,11.827,0x802627)
 f.box(-26.2,18.215,26.2,19.215,11.735,11.886,0x9b3327)
 f.box(-26.15,18.282,26.15,19.284,11.88,12.169,0x554e48,metal)
}
function pitched(frame){
 const {box,quad,tri}=frame
 for(const dir of sides){
  const z=19.21*dir
  const y=z=>16.39-abs(z)*.222
  const roof=(l,r,a,b,dh,col,mat)=>quad([l,y(a)+dh,a],[l,y(b)+dh,b],[r,y(b)+dh,b],[r,y(a)+dh,a],col,mat)
  roof(-21.2,21.2,0,z,0,0xbab7b1,tile)
  roof(-21.22,21.22,0,z,-.19,0x74665f,0)
  for(let i=-16;i<=16;i++){
   const x=i*1.271
   roof(x-.037,x+.037,0,z,.042,0x64676a,metal)
  }
  tri([dir*21.13,12.012,-19.21],[dir*21.13,16.39,0],[dir*21.13,12.012,19.21],0xd4d4ce,plaster)
  const x=dir*20.992
  roof(x-.31,x+.31,0,z,.12,0x968b78,masonry)
  frame.column(23.207*dir,0,4.12,36.2,11.692,12.127,0xb1ada7,cast)
  frame.column(24.95*dir,0,.381,36.12,12.081,12.734,0x959181,cast)
 }
 box(-21.33,-.231,21.33,.231,16.352,16.595,0x555659,metal)
}
// Both halves have a covered gallery. Separate the upper outline from
// physical collisions so a walker can pass between the piers.
export function hallA8(q,base){
 const [x,z]=at(0,0),[a,b]=at(1,0)
 const arc=meta.a8={x,z,ux:a-x,uz:b-z,east:base+.207,west:base+1.101,
  fall:.0114,bend:.00915,wall:25.2,half:15.03,crown:33.39,run:1.535,steps:5,estimated:true}
 const long=tools((x,h,z)=>world(x,h+base,z))
 const polygon=[[-25.2,-18],[25.2,-18],[25.2,18],[-25.2,18]]
 solid(polygon)
 long.box(-25.2,-18,25.2,18,-2.031,12.06,0xfffdf8,plaster)
 for(const dir of sides){
  const f=tools((x,h,z)=>world(dir*x,h+base,dir*z))
  facade(f,dir,arc,base)
  flank(f,dir)
  for(const e of sides){
   const d=dir*e
   solid([[25.2,14.822],[28.67,14.822],[28.67,18],[25.2,18]].map(([x,z])=>[x*dir,z*d]))
  }
  const upper=[[0,-21.2],[25.66,-21.2],[25.66,-18],[28.68,-18],[28.68,-arc.half]]
  for(let i=-10;i<=10;i++){
   const s=arc.half*i*.1
   upper.push([terrain.arcade_edge(s,arc.crown,arc.bend)-1.57,s])
  }
  upper.push([28.68,arc.half],[28.68,18],[25.66,18],[25.66,21.2],[0,21.2])
  meta.foot.push({id:q.id,levels:2,pts:ring(upper.map(([u,v])=>[u*dir,v*dir]))})
 }
 pitched(long)
 // The pavement follows the local grade. It meets the campus roads; it
 // does not span the grass strip or the trees by the north dormitories.
 const apron=(x1,z1,x2,z2,col,mat,h=.074)=>{
  const pt=(a,b)=>g(...xy(a,b),h)
  for(let x=x1;x<x2-.001;x+=4){
   for(let z=z1;z<z2-.001;z+=4){
    const r=min(x+4,x2),s=min(z+4,z2)
    face(pt(x,z),pt(x,s),pt(r,s),col,pt(r,z),{mat})
   }
  }
 }
 apron(23.81,-21.52,51.655,21.766,0xe0e1dd,6)
 apron(-40.64,-19.117,-23.87,19.226,0xe1dfdc,6)
 apron(-26.03,-24.271,26.514,-17.116,0xe7dfd8,6,.077)
 apron(-26.351,17.112,26.614,23.447,0xe7dfd8,6,.077)
 for(let i=-4;i<=4;i++){
  const z=i*4.33
  apron(27.179,z-.029,51.603,z+.029,0x948d82,cast,.081)
 }
 for(const x of [30.3,36.048,41.796,47.544])apron(x,-21.503,x+.039,21.729,0xaaa497,cast,.084)
 return base+16.595
}
