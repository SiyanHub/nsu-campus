// F12 south terrace, looking toward the residence courts. The red line,
// pale and dark blue rubber, fan-shaped lawn seats and hydrant are visible
// in school photographs from 2022 and 2025. Curvature and heights are
// interpolated between the oblique views and the rectified plan.
import {Vector2,ShapeUtils} from 'three'
import {meta,loc,g,face,flat,line,smooth,ellipse,quad,tone} from './mesh.mjs'
import {grid,project} from './plan.mjs'
import {keys} from './surfaces.mjs'
import {siteFrame,paint} from './barrier-parts.mjs'
import {plant,replaceTrees} from './botany.mjs'
import {car} from './vehicles.mjs'

const {PI,sin,cos,hypot,min,max}=Math
const track=keys.indexOf('SportSurface')
const cyan=0x76c4d5,blue=0x347bb0,cream=0xf4d993,red=0xbc483b,ivory=0xf1eee2
const curve=pts=>smooth(pts,3,false)
const areaRing=smooth([[725.6,474],[730,462],[748,453],[770,459],[777,475],[775,498],[759,506],[736,499]],3)
const outer=curve([[742.9,287],[747.1,302],[747.18,356],[747.6,395],[747.1,435],[738.1,464]])
const main=[...outer,[769.63,489.7],[769.6,506],[781.63,506],[781.63,297.87],[776.44,296.66],[757.2,293.24]]
const redPath=curve([[742.26,288.36],[746.78,292.92],[757.74,294.92],[769.44,299.08],
 [772.9,313.93],[765.92,328.36],[760.46,343.98],[762.17,356.56],[772.67,378.15],
 [773.16,395.21],[765.42,415.62],[736,449],[727.45,467.08],[727.71,485.92],
 [735.94,497.36],[755.53,506.36],[767.04,519.66],[768.78,536.32],[768.2,598]])
const road=curve([[713.4,188.25],[714.24,206.55],[741.61,257.22],[742.22,273.55],[743.92,281.62],[754.08,287.97],[778.6,291.16],[788.05,298.58]])
const islands=[
 [752.12,307.432,1.351,4.31],
 [757.11,324.55,1.723,6.792],
 [752.79,342.22,1.27,4.438],
 [773.54,343.48,1.738,6.132],
 [773.92,359.34,1.54,5.29],
 [757.1,370.13,1.362,5.112],
 [742.93,477.2,1.32,5.44],
 [751.72,495.28,1.31,4.51],
 [766.86,471.55,1.47,4.76]
]
const apron=[[713,187],[717,186],[744.63,247],[746.33,276.44],[780.04,279.36],[783.5,298.59],[782.1,314],[738.416,310],[738.992,262],[706.008,213]]
const at=v=>loc(...v)
const pt=([x,z],h)=>g(x,z,h)
const polygon=(a,c,h)=>{
 const pairs=ShapeUtils.triangulateShape(a.map(([x,z])=>new Vector2(x,z)),[])
 const v=a.map(q=>pt(q,h))
 for(const [i,j,k] of pairs)face(v[i],v[k],v[j],c,null,{mat:track})
}
// The two sides of the curve share the same strip vertices. Independent
// straight rectangles left thin gaps near the S-bend and the loop.
function strip(a,w,c,y,offset=0){
 const edges=a.map(([x,z],i)=>{
  const [l,b]=a[max(0,i-1)],[r,t]=a[min(a.length-1,i+1)]
  const dx=r-l,dz=t-b,L=hypot(dx,dz)
  return [offset-w/2,offset+w/2].map(s=>g(x-s*dz/L,z+s*dx/L,y))
 })
 for(let i=1;i<a.length;i++){
  const [l,r]=edges[i-1],[a0,b0]=edges[i]
  face(l,r,b0,c,a0,{mat:track})
 }
}
function walkSurface(exclude){
 for(const pts of [areaRing,main,apron])exclude(pts)
 line(road,9.817,0xe4dfd4,.069)
 line(road,9.137,0x717878,.079)
 meta.paths.push([4.56,road.map(at)])
 // Little concrete toe landing joins the foot of the first stair.
 flat([[747.09,277.61],[778.15,277.61],[778.47,286.14],[767.2,285.17],[753.19,283.47],[747.16,281]],0xd2c7af,.093)
 polygon(main,cyan,.099)
 polygon(areaRing,cyan,.102)
 line(outer,.347,0xe8e6dd,.109)
 line([[781.722,297.874],[781.722,506.08]],.379,0xe1dfd8,.117)
 line(ellipse(758,485,6.57,6.57,48),1.021,ivory,.134,true)
 const dark=[
  [754.49,292.72],[772.93,296.44],[775.64,336.51],[775.55,391.73],[762.25,392.32],
  [766.04,426.98],[765.14,469.13],[759.53,467.6],[743.83,469.25],[747.69,452.08],
  [759,434.43],[758.79,417.13],[758.31,369.29],[760.44,313.67]
 ]
 polygon(dark,blue,.112)
 polygon([[767.66,405.72],[776.52,405.72],[776.52,503.57],[769.56,503.57],[769.56,473.69]],cream,.119)
 polygon([[750.04,391.51],[757.64,391.51],[759.51,430.41],[748.59,445.56]],cream,.117)
 strip([[775.75,296.736],[775.89,401.408]],1.144,0xf2d681,.126)
 strip([[754.54,292.61],[762.94,338.161],[752.67,374.12],[748.4,421.51]],1.076,0xf4d78d,.124)
 // Two red lanes with one very fine white centre seam.
 strip(redPath,4.821,0xefdaca,.136)
 strip(redPath,4.51,red,.143)
 strip(redPath,.102,ivory,.153)
 meta.paths.push([2.25,redPath.map(at)])
 meta.promenade={estimated:true,area:'F',source:'https://nsu.edu.cn/HTML/news/2022/10/article_3402.html',
  rubber:main.map(at),loop:areaRing.map(at),redPath:redPath.map(at),planting:islands.map(at)}
}
function edge(loop,color,h=.43){
 for(let i=0;i<loop.length;i++){
  const a=loop[i],b=loop[(i+1)%loop.length]
  quad(pt(a,.107),pt(a,h),pt(b,h),pt(b,.107),color)
 }
}
function barrier(q,id){
 meta.obstacles.push({id,pts:q.map(at)})
}
function seat(path,w=.983){
 const edges=path.map(([x,z],i)=>{
  const [a,b]=path[max(0,i-1)],[c,d]=path[min(path.length-1,i+1)]
  const k=w*.5/hypot(d-b,c-a),du=(d-b)*k,dv=(a-c)*k
  return [[x+du,z+dv],[x-du,z-dv]]
 })
 for(let i=1;i<edges.length;i++){
  const [a,b]=edges[i-1],[c,d]=edges[i]
  const pts=[a,c,d,b]
  edge(pts,0xd5d0c4,.501)
  flat(pts,ivory,.501)
  barrier(pts,'F12 low seat')
 }
}
const roundSeat=(u,v,w,d,a,b)=>seat(ellipse(u,v,w,d,15,PI*a,PI*b))
function support(u,v){
 const f=siteFrame('F',u,v)
 for(let i=0;i<3;i++){
  const a=i*PI*2/3+u*.113
  f.tube([.69*cos(a),.24,.69*sin(a)],[.031*cos(a),1.882,.031*sin(a)],.027,0x725142,0,6)
 }
 f.post(0,0,.081,1.701,1.886,0x4a3b34)
}
function bed(i,w,d,r,col){
 const [u,v]=islands[i],q=([x,z])=>[u+x*cos(r)-z*sin(r),v+z*cos(r)+x*sin(r)]
 const raw=[[-w*.88,d*.61],[-w*.41,-d*.96],[w*.964,d*.39],[w*.14,d*.799]]
 const points=smooth(raw.map(q),1)
 flat(points,0x87a348,.322);edge(points,0xa8a187,.324)
 barrier(points,'F12 planting')
 const chairs=curve([q([-w*.864,d*.69]),q([w*.158,d*.918]),q([w*1.07,d*.461]),q([w*.59,-d*.02])])
 seat(chairs,1.198)
 const f=siteFrame('F',u,v)
 for(let j=0;j<129;j++){
  const a=j*2.39996,t=Math.sqrt((j+1)/129)
  const x=t*.249*w*cos(a),z=t*.244*d*sin(a)+d*.075
  const k=x*cos(r)-z*sin(r),b=x*sin(r)+z*cos(r),h=.491+.099*sin(93.717*j)
  const petal=tone(col,.87+.106*cos(j*16.25))
  f.tri([k-.097,.296,b],[k+.114,.271,b],[k,h,b+.032],0x526e36)
  f.tri([k,.272,b-.105],[k,.289,b+.134],[k+.03,h,b],0x657432)
  f.tri([k-.067,h-.025,b],[k+.047,h-.021,b-.032],[k+.029,h+.028,b+.078],petal)
  if(j%3)f.tri([k-.047,h+.025,b-.06],[k+.055,h-.047,b],[k+.016,h+.017,b+.071],petal)
 }
}
// F16 facing the south steps in the 2025 aerial. Keep a gap between
// the two banks for the existing east-west drive. Occupancy is illustrative.
function courtSide(){
 for(const [v,n] of [[248.57,3],[278.21,4]]){
  const a=794.06,b=804.46,end=v+n*5.28
  const points=[[a,v],[b,v],[b,end],[a,end]]
  flat(points,0xbcbcb0,.065)
  line([[a,v],[b,v],[b,end],[a,end]],.199,0xe6e2d3,.079)
  for(let j=0;j<n;j++){
   const p=v+j*5.28
   if(j)line([[a,p],[b,p]],.155,0xede9d8,.076)
   const f=siteFrame('F',803.08,p+2.64)
   for(const k of [-.707,.707])f.column(0,k,.18,.569,.065,.188,0x6e706d,paint.concrete)
   if(n===3&&j===1)continue
   car(798.922,p+2.64,PI,[0xe1e4e2,0x434a53,0xf1f2f1,0x22272c][j],j%2===0,.972)
  }
 }
 const paving=(v,n,u)=>{
  const r=[[793.886,v-n],[u,v-n+.489],[u,v+n+.489],[793.886,v+n]]
  flat(r,0xd6ccba,.086)
  for(let j=797;j<u-1;j+=4.06)line([[j,v-n+.446],[j,v+n+.066]],.064,0xa59e90,.088)
  line(r,.199,0xbcb5a2,.091,true)
 }
 paving(303.89,4.415,833.63)
 paving(356.16,5.517,833.787)
 meta.paths.push([2.765,[[794.11,356.16],[830.17,356.64]].map(at)])
 // The inverted cone lamps are recessed from the edge of the asphalt.
 for(const [x,z] of [[794.794,300.166],[794.895,348.06],[794.62,373.18]]){
  const p=siteFrame('F',x,z),steel=0x333936
  p.post(0,0,.114,-.04,.187,steel,paint.steel,8,.072)
  p.post(0,0,.055,.168,2.959,steel,paint.steel)
  p.post(0,0,.084,2.937,3.153,steel,paint.steel,8,.151)
  p.post(0,0,.132,3.147,3.431,0xd7d5bf,0,12,.298)
  p.post(0,0,.349,3.426,3.482,steel,paint.steel,12)
  p.post(0,0,.316,3.481,3.53,steel,paint.steel,12,.057)
  for(const a of [0,PI/2,PI,PI*1.5])p.tube([.099*cos(a),3.051,.099*sin(a)],[.339*cos(a),3.427,.339*sin(a)],.014,steel,paint.steel,5)
  meta.plants.push(p.footprint(0,0))
  ;(meta.streetLights??=[]).push(p.at(0,3.32,0))
 }
}
function roadside(){
 const f=siteFrame('F',741.971,344.085,0,false)
 const {box}=f
 box(-1.805,-2.595,1.805,2.596,-.19,.37,0xbab8ad,paint.concrete)
 box(-1.533,-2.307,1.533,2.307,.364,2.659,0xa6aead)
 box(-1.766,-2.418,1.766,2.418,2.629,2.786,0x727c7b)
 for(const side of [-1,1]){
  const x=1.537*side
  for(let j=0;j<4;j++){
   const z=-1.719+j*1.148
   box(x-.038,z-.513,x+.038,z+.513,.533,2.468,0x70767a)
   for(let k=0;k<14;k++){
    const y=.614+.121*k
    box(x-.055,z-.463,x+.055,z+.463,y,y+.081,0x929a9b)
   }
  }
 }
 for(let i=0;i<2;i++)box(1.792+i*.418,-.864,2.217+i*.418,.866,-.046,.25-i*.122,0xb3b3ab)
 barrier([[738.36,338.88],[747.21,338.88],[747.21,349.31],[738.36,349.31]],'F12 utility')
 // Red hydrant beside the white seat at the bend of the blue surface.
 const h=siteFrame('F',759.661,300.1)
 h.post(0,0,.116,.102,.781,0xb3372b,0,10)
 h.post(0,0,.151,.698,.775,0xae2c26,0,10)
 h.post(0,0,.143,.775,.875,0xd74131,0,10,.062)
 h.tube([-.19,.66,0],[.19,.66,0],.072,0x99261f,0,8)
 h.tube([0,.661,-.139],[0,.661,.175],.091,0xb73627,0,10)
 meta.plants.push(h.footprint(0,0))
}
export function activityWalk(exclude){
 walkSurface(exclude)
 courtSide()
 roadside()
 for(const [i,[u,v]] of islands.entries()){
  flat(ellipse(u,v,1.774,1.728,16),0x827861,.148)
  if(i<6)support(u,v)
 }
 seat(curve([[747.98,296.74],[751.89,297.48],[757.99,299.22]]),1.12)
 roundSeat(752.12,307.432,3.127,3.13,-.095,1.072)
 bed(1,4.39,4.1,.332,0xe6b440)
 roundSeat(752.79,342.22,3.111,3.481,.807,1.269)
 bed(3,4.851,4.185,-1.209,0xbc3135)
 bed(4,4.156,3.926,.22,0xb9c95a)
 roundSeat(757.1,370.13,3.21,3.188,-.691,1.165)
 for(const [x,z] of [[743.82,311.41],[743.64,366.97],[744.23,399.46]]){
  const a=siteFrame('F',x,z)
  a.post(0,0,.054,.001,2.64,0x42464a,paint.steel)
  a.post(0,0,.218,2.631,2.724,0x6c7472,paint.steel)
  a.post(0,0,.128,2.712,2.951,0xe0e4df)
  a.post(0,0,.226,2.931,3.018,0x545654,paint.steel)
  meta.plants.push(a.footprint(0,0))
  ;(meta.streetLights??=[]).push(a.at(0,2.828,0))
 }
}
function distanceSquared(u,v,points){
 let best=Infinity
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[a,b]=points[i],du=a-x,dv=b-z
  const t=max(0,min(1,((u-x)*du+(v-z)*dv)/(du*du+dv*dv||1)))
  best=min(best,(u-x-du*t)**2+(v-z-dv*t)**2)
 }
 return best
}
export function activityWalkPlanting(){
 const g=grid.F,s=sin(g.a*PI/180),c=cos(g.a*PI/180)
 // Ordinary scatter must not put a trunk through the first stair or in
 // the promenade. Keep the older central tree and the adjacent road lamps.
 replaceTrees((x,z)=>{
  const u=g.u+((x-g.x)*c+(z-g.z)*s)/g.k,v=g.v+((z-g.z)*c-(x-g.x)*s)/g.k
  if(u>793&&u<834)return v>349&&v<363||v>298&&v<310||u<805&&v>247&&v<300
  if(u<704||u>793||v<182||v>603)return false
  if(hypot(u-758,v-485)<2.32)return false
  if(v<287)return u>746&&u<779&&v>273||distanceSquared(u,v,road)<31
  return u>737&&v<510||v>453&&v<506&&u>725.3||distanceSquared(u,v,redPath)<9.36
 })
 for(const [u,v,r,h]of islands){
  const [x,z]=project('F',u,v)
  plant('Sapling',x,z,r,h,u*1.383)
  meta.plants.push([x,z])
 }
 for(const [u,v] of [[806.34,252.62],[806.67,288.16],[808.46,292.25],[797.34,341.28],[823.41,370.33]]){
  const [x,z]=project('F',u,v)
  plant('Sapling',x,z,1.582+.25*cos(v),5.527+.703*sin(u),v*.3)
  meta.plants.push([x,z])
 }
 for(let i=0;i<18;i++){
  const z=312+i*3.633
  if(z>336&&z<351)continue
  plant('Shrub',...project('F',739.018+.431*sin(i*7.443),z),.899,.727,i*1.11)
 }
}
