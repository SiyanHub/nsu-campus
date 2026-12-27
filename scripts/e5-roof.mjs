// The parapet, planting strip, open frame and red pipework are visible
// from the northwest in both 4421 overflights. Details below the parapet
// and corresponding equipment on the far roof are simplified.
import {paint} from './barrier-parts.mjs'
const {min,max,round,sin,cos,PI}=Math
const pale=0xe6e4da,trim=0xaaa99f,soil=0x625b42,stone=paint.limestone

function crown(f,x,z,y,r){
 const green=[0x56713c,0x778c48,0x556d3c,0x657639]
 const pt=(i,level)=>{
  const a=i*2*PI/7+level*.37,k=r*(level===1?1:.65)*(.93+.073*sin(i*17+x))
  return [x+k*cos(a),y+r*(level*.53+.05*cos(i+z)),z+k*sin(a)]
 }
 for(let i=0;i<7;i++){
  const tint=green[i%4]
  for(let j=0;j<2;j++)f.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),tint)
  f.tri(pt(i,2),pt(i+1,2),[x,y+1.36*r,z],0x7b914c)
 }
}
function planter(f,x,z,len,d,tree=false){
 f.box(x,z,x+len,z+d,.034,.453,pale,stone)
 f.box(x+.084,z+.084,x+len-.084,z+d-.084,.449,.467,soil)
 const count=max(1,round(len/.796))
 for(let i=0;i<count;i++){
  const u=x+(i+.5)*len/count,v=z+d*(.51+.075*sin(18*i))
  crown(f,u,v,.434,min(d*.45,.43+.059*cos(6.2*u)))
 }
 if(tree){
  const u=x+.47*len,v=z+.5*d
  f.post(u,v,.042,.4,1.838,0x746044,0,6,.024)
  for(let j=0;j<3;j++){
   const a=j*2*PI/3,b=u+.343*cos(a),c=v+.343*sin(a)
   f.tube([u,1.24,v],[b,1.944+j*.117,c],.023,0x76654c,0,5,.01)
   crown(f,b,c,1.825+j*.117,.571)
  }
 }
}
function service(f,x,z,n){
 for(let i=0;i<n;i++){
  const a=x+1.232*i
  f.box(a,z,a+1.038,z+.68,.078,1.27,0xc8c9c5)
  f.box(a+.074,z-.006,a+.964,z+.719,.191,1.17,0x515f64)
  for(let j=0;j<8;j++)f.box(a+.083,z+.712,a+.98,z+.738,.212+.118*j,.236+.118*j,0x919592)
  f.box(a-.045,z-.042,a+1.104,z+.784,1.246,1.354,0xdcded8)
  f.tube([a+.536,1.354,z+.37],[a+.536,1.376,z+.37],.29,0x696c6a,paint.steel,8)
 }
}
function pipes(f,x,z){
 f.box(x-.38,z-.55,x+4.74,z+1.58,.043,.203,0xb9b8af)
 for(let i=0;i<2;i++){
  const a=z+.898*i
  f.tube([x,.53,a],[x+4.37,.53,a],.126,0xa33838,paint.steel)
  for(let j=0;j<4;j++){
   const m=x+j*1.446
   f.tube([m-.04,.53,a],[m+.041,.53,a],.165,0xd5d4ca,paint.steel)
   f.box(m-.086,a-.162,m+.086,a+.162,.201,.396,0xb5b5af)
  }
  f.tube([x+.29,.528,a],[x+.29,1.073,a],.093,0xa33838,paint.steel)
 }
}
function trellis(f,x,z){
 const W=7.65,D=5.4,H=2.47,p=.264
 for(const a of [x,x+W])for(const b of [z,z+D])f.box(a,b,a+p,b+p,.036,H,pale)
 for(const a of [x,x+W])f.box(a,z,a+p,z+D+p,H-.323,H+.05,pale)
 for(const b of [z,z+D])f.box(x+p,b,x+W,b+p,H-.324,H+.049,pale)
 // Curved white edge at the open end of the planted terrace.
 const edge=(t,k)=>[x+W*.5+(4.115+k)*sin(t),z+D-1.088+(2.226+k)*cos(t)]
 for(let i=0;i<14;i++){
  const p=(j,k,h)=>{const [u,v]=edge(-1.44+j*2.88/14,k);return [u,h,v]}
  f.quad(p(i,0,.066),p(i+1,0,.066),p(i+1,0,.424),p(i,0,.424),pale)
  f.quad(p(i,0,.424),p(i+1,0,.424),p(i+1,.16,.424),p(i,.16,.424),trim)
  f.quad(p(i,.16,.424),p(i+1,.16,.424),p(i+1,.16,.066),p(i,.16,.066),pale)
 }
}
export function terrace(f,W,D,kind='plain'){
 const high=kind==='tall'
 const color=high?0xdedace:0xd3d4cc
 f.box(0,0,W,D,-.13,.015,color)
 const a=.184,h=high?.881:.529
 for(const v of [0,D-a]){
  f.box(0,v,W,v+a,0,h,0xe0dfd5,stone)
  f.box(-.024,v-.019,W+.024,v+a+.019,h,h+.073,trim)
 }
 for(const u of [0,W-a]){
  f.box(u,a,u+a,D-a,0,h,0xe0dfd5,stone)
  f.box(u-.018,a,u+a+.018,D-a,h,h+.073,trim)
 }
 const cols=max(1,round(W/5.05)),rows=max(1,round(D/5.86))
 for(let k=0;k<cols;k++)for(let j=0;j<rows;j++){
  const x=.24+k*(W-.48)/cols,z=.24+j*(D-.48)/rows
  f.box(x,z,x+(W-.48)/cols-.041,z+(D-.48)/rows-.041,.016,.038,
   high?[0xdedbd1,0xdad8cf,0xe3dfd4][(k+j*2)%3]:[0xc6cccd,0xdbdddd,0xd3d3ce][(k+j*2)%3])
 }
 if(kind==='north'){
  // Lower rooftop west of the raised centre. Viewed over the parking lane.
  trellis(f,6.54,3.271)
  planter(f,2.44,8.86,4.295,1.61)
  planter(f,15.22,6.662,4.267,1.39)
  planter(f,19.74,10.11,12.87,1.36)
  service(f,23.38,2.016,6)
  for(const u of [37.3,80.47]){
   f.box(u,.22,u+15.94,10.16,.033,1.016,0xc4c2b8,stone)
   f.box(u-.053,.189,u+16,10.18,1.017,1.132,0xe5e4dc)
   const frame={...f,
    box:(x,z,a,b,y,h,c,m)=>f.box(x,z,a,b,y+1.13,h+1.13,c,m),
    tube:(v,w,...args)=>f.tube([v[0],v[1]+1.13,v[2]],[w[0],w[1]+1.13,w[2]],...args)}
   pipes(frame,u+4.43,3.828)
  }
  service(f,109.3,1.67,5)
  planter(f,120.14,9,10.125,1.401)
 }else if(kind==='west'||kind==='east'){
  // Flat roofs over the low transverse end wings with a recessed court edge.
  service(f,1.066,15.79,5)
  pipes(f,1.53,9.823)
  const x=kind==='west'?W-1.72:.38
  for(let i=0;i<4;i++)planter(f,x,1.19+i*6.03,1.27,5.91)
  planter(f,W-9.54,.406,6.34,1.26,true)
  planter(f,1.111,1.034,2.268,1.689,true)
  for(const z of [3.86,D-4.232]){
   f.box(W-8.7,z,W-3.1,z+2.623,.055,.304,0xaca99c)
   for(let i=0;i<4;i++)f.box(W-8.573+1.33*i,z+.11,W-7.302+1.33*i,z+2.502,.299,.35,0x839494,paint.glass)
  }
 }
}
