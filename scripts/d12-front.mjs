// East wing of D12. See sources/d12-front.json for the photo and limits.
// X is measured east from the southwest corner of this wing, depth south.
// The local facade follows the surveyed image edge of the parent wing.
import {meta,pad,ground} from './mesh.mjs'
import {project,grid} from './plan.mjs'
import {tools,paint} from './barrier-parts.mjs'
import {plant,replaceTrees,foliage} from './botany.mjs'
import {omitStairFromScatter} from './court-steps.mjs'

const {cos,sin,PI,ceil}=Math
const ashlar=paint.limestone,steel=paint.steel,glass=paint.glass
const stone=0xd1d2d5,cap=0xbab6ab,red=0xa83236,edge=0x772428
const trim=0x42484a,rail=0xc5c8c9,white=0xf6f5f1
const bounds={left:10.02,right:12.74,front:4.16,porch:4.38}

// A closed face, a recessed slot between the two stone blades and a
// separate pair of balconies are visible. The gallery walls stay opaque.
function gable(f){
 const {box,quad}=f
 const a=1.93,b=8.736,z=.478,h=13.527,H=16.405
 box(-.013,-.057,a,.326,-1.55,13.546,white)
 box(a-.16,.012,b,z-.067,-1.42,h,white)
 box(b-.004,.036,10.44,z,-1.456,H,white)
 quad([a-.16,-1.42,z],[b,-1.42,z],[b,H,z],[a-.16,h,z],white)
 box(b,.302,10.06,.867,H-.12,H+.143,red)
 for(const y of [6.755,10.155]){
  box(a-.16,z-.025,10.17,z+.079,y-.22,y+.227,red)
  box(a-.16,z-.029,10.17,z+.074,y-.247,y-.215,edge)
 }
 box(1.62,.097,a+.029,.646,-1.45,h+.118,red)
 box(.263,-.057,a+.169,.831,h-.551,h+.095,red)
 box(.185,.037,a+.33,.838,h-.607,h-.535,edge)
 // Separate red fascia, white soffit, top cap and sloped metal return.
 const at=(u,v,t)=>[u,h+(H-h)*(u-a)/(b-a)+t,v]
 for(const [d,c,y0,y1] of [[.87,red,-.12,.175],[.882,edge,-.177,-.117],[.873,0xaba9a2,.178,.219]])
  quad(at(a-.039,d,y0),at(b,d,y0),at(b,d,y1),at(a-.039,d,y1),c)
 quad(at(a-.039,.875,-.18),at(a-.039,.29,-.18),at(b,.29,-.18),at(b,.875,-.18),0xe8e1d9)
 quad(at(a-.039,.876,.222),at(b,.876,.222),at(b,-.228,.222),at(a-.039,-.228,.222),0x77797c)
 box(.024,-.018,.424,.348,-1.459,13.57,stone,ashlar)
}
function guard(f,x,z,u,v,y){
 const {tube}=f,n=ceil(Math.hypot(u-x,v-z)/.161)
 const metal=0xbcbebe
 for(let i=0;i<=n;i++){
  const X=x+(u-x)*i/n,Z=z+(v-z)*i/n,post=i%4===0||i===n
  tube([X,y+(post?-.052:.083),Z],[X,y+.97,Z],post?.021:.0115,metal,steel,6,post?.021:.0115,false)
  if(post)f.post(X,Z,.038,y-.008,y+.06,0x878985,steel,7)
 }
 for(const [h,r]of [[.08,.014],[.849,.014],[.979,.025]])
  tube([x,y+h,z],[u,y+h,v],r,rail,steel,7)
}
function tower(f){
 const {box,post}=f
 const {left:l,right:r,front:d}=bounds
 // The pair of full-height masonry blades step in front of the roof cut.
 box(l,.109,r,.75,-1.47,16.292,stone,ashlar)
 for(const [a,b,z,H] of [[l,l+.232,d+.202,16.467],[r-.406,r,d,16.549]]){
  box(a,.113,b,z,-1.44,H,stone,ashlar)
  box(a-.022,.094,b+.023,z+.017,H-.044,H+.029,cap)
  post(a+.053,z-.085,.017,H,H+.547,0x918e86,steel,5)
 }
 const a=l+.212,b=r-.382
 box(a,.52,b,d-.851,-1.48,16.265,stone,ashlar)
 box(a,d-.847,b,d-.752,13.013,15.995,white)
 for(const h of [3.4,6.8,10.2]){
  box(a,d-.85,b,d-.822,h-.024,h+2.91,0x454744)
  box(a,d-.822,b,d-.618,h-.091,h+2.791,0xefe9de)
  box(a+.386,d-.637,b-.117,d-.598,h+.016,h+2.592,trim)
  box(a+.446,d-.6,b-.186,d-.571,h+.153,h+2.516,0x324145,glass)
  box(a,d-.638,b,d+.012,h-.289,h+.095,red)
  box(a,d-.471,b,d+.013,h-.82,h-.267,0x9e3434)
  box(a,d-.49,b,d+.046,h-.844,h-.793,edge)
  guard(f,a+.015,d-.043,b-.019,d-.043,h+.096)
 }
 box(a,d-.839,b,d+.009,12.515,13.087,red)
 box(a,d-.078,b,d+.025,12.476,12.536,edge)
 // Door and glazing on the side of the shaft, behind the steel returns.
 for(const y of [7.07,10.47]){
  box(r-.025,.43,r+.088,1.521,y-.066,y+2.198,trim)
  box(r+.084,.528,r+.092,1.44,y+.094,y+2.109,0x233335,glass)
  box(r+.09,.528,r+.132,1.436,y+1.91,y+1.956,trim)
  box(r+.09,.551,r+.139,.787,y+.849,y+.873,0xc6beae,steel)
 }
}
function balconies(f){
 const {box,tube,post}=f
 const l=bounds.right-.042,r=15.089,front=1.782,back=.175
 for(const h of [7.076,10.476]){
  box(l,back,r,front,h-.655,h-.041,red)
  box(l+.042,back+.049,r-.037,front-.021,h+.012,h+.019,0xaba5a0)
  box(l,back,r+.018,front+.012,h-.029,h+.013,0x83353d)
  box(l,back,r,front,h-.703,h-.653,edge)
  guard(f,l+.045,front-.056,r-.044,front-.056,h+.013)
  guard(f,r-.044,front-.056,r-.044,back+.088,h+.013)
  // Rainwater outlets follow the underside of each slab.
  tube([l+.686, h-.719,1.275],[l+.686,h-.88,1.275],.033,0xb9b2a1,steel,7)
  tube([l+.686,h-.88,1.275],[l+.686,h-.944,.439],.033,0xb9b2a1,steel,7)
  tube([l+.686,h-.944,.439],[l+.686,h-3.441,.439],.036,0xb9b2a1,steel,7)
  post(l+.686,.439,.057,h-1.29,h-1.214,0x77786d,steel,8)
 }
 // Slight fall to the outer lip of the narrow translucent awning.
 const a=l-.036,b=r+.119,d=1.983
 const at=(x,z,h=0)=>[x,12.735-.081*z+h,z]
 for(let i=0;i<3;i++){
  const x=a+(b-a)*i/3,u=a+(b-a)*(i+1)/3
  f.quad(at(x,.203,.028),at(x,d,.028),at(u,d,.028),at(u,.203,.028),0x9fb9ba,glass)
  f.beam(at(x,.196),at(x,d),.075,trim,steel)
 }
 f.beam(at(b,.196),at(b,d),.075,trim,steel)
 for(const z of [.251,d])f.beam(at(a-.04,z),at(b+.042,z),.099,trim,steel)
 for(const x of [a+.231,b-.232])f.beam(at(x,.229,-.515),at(x,d-.314),.063,0x575e60,steel)
}
// White raised characters on the right-hand parapet. In the reference the
// last one is partly hidden by a tree. No temporary banners or personal
// possessions have been carried across from the move-in photograph.
function number(f){
 const x=18.017,y=15.14,z=.441,c=0xf4f3de
 const stroke=(a,b,u,v,w=.097)=>f.beam([x+a,y+b,z],[x+u,y+v,z],w,c)
 const bar=(a,b,u,v)=>f.box(x+a,z-.083,x+u,z+.066,y+b,y+v,c)
 bar(0,0,.115,.78);bar(.089,0,.328,.106);bar(.09,.671,.328,.78)
 const arc=t=>[.302+.321*Math.cos(t),.39+.337*Math.sin(t)]
 for(let i=0;i<10;i++)stroke(...arc(-PI*.5+i*PI/10),...arc(-PI*.5+(i+1)*PI/10),.108)
 bar(.97,0,1.08,.772);bar(.832,0,1.213,.099);stroke(.818,.627,1.012,.729,.093)
 const curve=t=>[1.758+.215*Math.cos(t),.563+.17*Math.sin(t)]
 for(let i=0;i<9;i++)stroke(...curve(PI-3.862*i/9),...curve(PI-3.862*(i+1)/9),.101)
 stroke(1.934,.472,1.532,.091,.103)
 bar(1.49,0,2.029,.109)
}
function stoneEnd(f){
 const {box}=f
 box(12.249,-.046,20.433,.332,-1.69,16.398,stone,ashlar)
 box(12.223,-.066,20.461,.372,16.39,16.48,cap)
 box(20.432,-.072,21.51,.373,-1.69,15.438,stone,ashlar)
 box(20.414,-.082,21.542,.428,15.429,15.511,cap)
 box(20.34,.313,20.478,.384,15.27,16.411,stone,ashlar)
 number(f)
}
// The entrance block sits forward of the main upper wall. Set its sills
// relative to the sloping approach, not the averaged base of the building.
function entry(f,s,solid){
 const {box}=f,d=bounds.porch,top=5.192,lintel=2.772
 const grade=(x,z)=>ground(...s.loc(s.L-2*x,2*z))-f.at(0,0,0)[1]
 const west=-8.59,east=18.572
 const low=-1.734
 // West strip is a covered approach with a recessed rear wall. Keep
 // open ground between it and the adjacent wing, as the geometry allows.
 box(west,.119,.84,d,lintel,top,stone,ashlar)
 box(west,-.815,.914,.932,low,lintel,stone,ashlar)
 solid(west,-.815,.914,.932)
 for(const x of [west+.034,-4.472]){
  box(x,3.599,x+.422,d-.042,low,lintel+.024,stone,ashlar)
  solid(x,3.599,x+.422,d-.042)
 }
 for(let j=0;j<3;j++){
  const a=-7.822+j*2.754
  box(a,.928,a+2.719,.981,-1.509,lintel-.348,trim)
  box(a+.06,.97,a+2.659,.997,-.727,lintel-.432,0x415563,glass)
  box(a+1.324,.994,a+1.38,1.036,-.803,lintel-.351,trim)
 }
 box(west+.467,.921,.95,d-.321,lintel-.047,lintel+.028,0xcac7bf)
 // Long ashlar wall, projecting lintel and single narrow corner pier.
 box(.789,.087,11.621,d,low,top,stone,ashlar)
 box(11.611,.089,east,d,lintel,top,stone,ashlar)
 box(east-.651,.104,east,d,low,lintel,stone,ashlar)
 solid(.789,.087,11.621,d)
 solid(east-.651,.104,east,d)
 box(west-.044,-.812,east+.047,d+.033,top-.093,top+.004,cap)
 box(west+.083,-.687,east-.083,d-.087,top,top+.019,0xb9b7ac)
 for(const z of [-.742,d-.15])box(west,z,east,z+.144,top-.018,top+.208,stone,ashlar)
 for(const x of [west,east-.153])box(x,-.649,x+.153,d-.127,top-.018,top+.216,stone,ashlar)
 box(west-.019,d-.18,east+.019,d+.032,top+.199,top+.248,cap)
 // A small dark plaque is legible as an object only.
 box(3.412,d-.019,4.03,d+.046,1.752,2.227,0x373832,steel)
 for(let j=0;j<4;j++)box(3.497,d+.048,3.924,d+.056,1.839+j*.082,1.852+j*.082,0xb8a56b)
 // Frosted corner glazing and a deep reveal containing the doors.
 const L=11.614,M=14.56,R=east-.634,D=d-.176,y=grade(13.7,D)
 box(L,.187,M,D,low,lintel,0x605e58)
 solid(L,.187,M,D)
 box(L,D-.015,M,D+.034,y,lintel,0x333d3f)
 for(let j=0;j<4;j++){
  const l=L+(M-L)*j/4,r=L+(M-L)*(j+1)/4
  for(const [a,b]of [[y+.153,1.802],[1.874,lintel-.078]])
   box(l+.039,D+.033,r-.04,D+.054,a,b,0x8fa4a6,glass)
  box(l-.017,D+.032,l+.037,D+.093,y,lintel,trim)
 }
 box(L-.05,D-.04,M+.05,D+.108,1.797,1.866,trim)
 box(M-.04,D-.037,M+.04,D+.105,y,lintel,trim)
 for(let i=0;i<3;i++){
  const u=.726+1.139*i
  box(M-.05,u,M+.063,u+1.044,y+.217,lintel-.126,0x33434a,glass)
  box(M-.045,u+.051,M+.099,u+.094,y+.201,lintel,trim)
 }
 const h=grade(16.4,.467)
 box(M,.226,R,.491,low,lintel,0x232e31)
 solid(M,.226,R,.491)
 for(let j=0;j<4;j++){
  const l=M+(R-M)*j/4,r=M+(R-M)*(j+1)/4
  box(l+.063,.487,r-.059,.529,h+.123,1.828,0x334954,glass)
  box(l+.062,.488,r-.059,.529,1.944,lintel-.11,0x566565,glass)
  box(l-.013,.488,l+.039,.603,h+.04,lintel-.044,0x454743)
 }
 for(const k of [-1,1]){
  const x=(M+R)/2+k*.158
  f.post(x,.71,.025,h+.692,h+1.418,rail,steel,7)
  for(const y of [h+.735,h+1.38])f.tube([x,y,.491],[x,y,.706],.019,rail,steel,7)
 }
 box(M,.474,R,d-.118,lintel-.055,lintel+.031,0xd9d8cd)
 for(const z of [1.294,3.354]){
  box(15.934,z-.181,16.576,z+.181,lintel-.091,lintel-.055,0x818679,steel)
  box(15.974,z-.144,16.535,z+.144,lintel-.109,lintel-.087,0xe4e0d2)
 }
}
function approach(s){
 const point=(x,z)=>s.loc(s.L-2*x,2*z)
 const tile=(l,a,r,b,c,h)=>{
  const p=point(l,a),q=point(r,b)
  pad(p[0],p[1],q[0],q[1],c,h)
 }
 for(const [a,b,x,z] of [[-10.67,.238,18.82,5.355],[-8.75,5.354,-5.942,8.48],[10.475,5.354,17.383,8.48]]){
  tile(a,b,x,z,0xcdbea1,.077)
  for(let p=a+.879;p<x;p+=.88)tile(p,b,p+.008,z,0xa39c8a,.081)
  for(let p=b+.595;p<z;p+=.6)tile(a,p,x,p+.009,0xb4ae9e,.081)
 }
}
export function d12Front(s){
 const f=tools((x,h,z)=>s.at(s.L-2*x,h,z*2))
 const solid=(x,z,r,b)=>{
  const pts=[[x,z],[r,z],[r,b],[x,b]].map(p=>f.footprint(...p))
  const obstacle={id:'D12',part:'entry',pts}
  meta.obstacles.push(obstacle)
  // Keep the original scatter order. The five affected trees are moved
  // below, after the common tree-placement pass has consumed its draws.
  omitStairFromScatter(obstacle)
 }
 gable(f);tower(f);stoneEnd(f);balconies(f);entry(f,s,solid);approach(s)
}
// Only move the generated trees whose trunks would occupy the entrance.
// The lamps, mapped ginkgo and other plantings on the street stay put.
export function d12Trees(){
 const g=grid.M,t=g.a*PI/180,c=cos(t),s=sin(t)
 const candidates=foliage.filter(([x,z])=>{
  const u=g.u+((x-g.x)*c+(z-g.z)*s)/g.k,v=g.v+((z-g.z)*c-(x-g.x)*s)/g.k
  return u>1196&&u<1252&&v>579.1&&v<584.8
 }).sort(([x],[u])=>x-u)
 const moves=[
  ['Grove',1197.29,585.31,2.27,9.4],
  ['Canopy',1216.59,587.07,2.16,8.93],
  ['Crown',1226.72,587.78,1.946,9.33],
  ['Crown',1207.19,561.71,2.57,9.83],
  ['Canopy',1262.69,587.09,1.217,14.38]
 ]
 const roots=new Set(candidates.slice(0,moves.length).map(([x,z])=>x+'|'+z))
 replaceTrees((x,z)=>roots.has(x+'|'+z))
 for(const [name,u,v,r,h]of moves.slice(0,roots.size)){
  const p=project('M',u,v)
  plant(name,...p,r,h,u*.22)
  meta.plants.push(p)
 }
}
