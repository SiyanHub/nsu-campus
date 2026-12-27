// North face of the health park, looking south in the school's video at
// frames 5290 and 5359. The broad light paving, square wells, irregular
// crowns and crosswalk are visible. Heights, species and spacing are estimates.
// All coordinates here use the local half-metre F grid.
import {flat,line,group,meta,rect,ellipse,tone} from './mesh.mjs'
import {project,grid} from './plan.mjs'
import {curb} from './health-site.mjs'
import {plant,replaceTrees} from './botany.mjs'

const {sin,cos,PI,floor}=Math
const toWorld=([u,v])=>project('F',u,v)
// Projected road 495971396 passes from (550.629,99.378) to
// (1040.068,73.867). Keep the existing 12 m carriageway clear.
const street=u=>99.378-(u-550.629)*25.511/489.439+12.027
const inside=u=>u<642?113-(u-619)/23:u<730?112-(u-642)*1.5/88:
 u<767?110.5:u<836?110.5-(u-767)*2/69:u<976?108.5-(u-836)/280:108
const rear=u=>inside(u)-.237
const centre=u=>street(u)+.513*(rear(u)-street(u))+(u<767?.883:.064)
const main=[628,641.2,655.17,671.46,686.1,698.41,711.16,718.08,724.11,
 769.73,777.58,784.72,791.57,798.79,810.51,823.72,836.38,849.12,862.25,
 875.12,881.08,887.48,897.31,909.51,921.56,935.76,954.18,966.23,978.5,991.44]
const inner=[813.88,829.47,846.76,865.97,883.35,900.61,918.27,937.22,960.28,982.26]
const wells=[
 ...main.map((u,i)=>[u,street(u)+1.643,i<7||i>=13&&i<19||i===27]),
 ...inner.map(u=>[u,rear(u)-3.063,false])
]
const ranges=[[619,727.22],[766.49,1004]]
const knots=[619,642,730,767,836,976,1004]
const at=(a,b,fn)=>[a,...knots.filter(x=>x>a&&x<b),b].map(x=>[x,fn(x)])
function paving(a,b){
 const A=at(a,b,street),B=at(a,b,rear)
 flat([...A,...[...B].reverse()],0xcdbea1,.078)
 // Coping and long movement joints follow the road grade continuously.
 curb(A,.293,.022,.109)
 line(B,.296,0x949891,.091)
 const count=floor((b-a)/5.42)
 for(let j=1;j<count;j++){
  const u=a+(b-a)*j/count
  line([[u,street(u)+.145],[u,rear(u)-.152]],.046,tone(0xacaea8,.94+.049*sin(u)),.081)
 }
 for(const d of [3.28,8.9]){
  const left=d<4?a:Math.max(a,780)
  if(left<b)line(at(left,b,u=>street(u)+d),.047,0xb3b6ac,.082)
 }
 // A narrow planted band on the park side below the F15 railings.
 if(a>740){
  const lo=782,hi=983
  const left=at(lo,hi,u=>rear(u)-1.569)
  const right=at(lo,hi,u=>rear(u)-.164)
  flat([...left,...right.reverse()],0x87a348,.092)
  curb(left,.216,.075,.156)
 }
}
function well(u,v,large,i){
 const w=large?1.105:.927
 const outer=rect(u-w,v-w,u+w,v+w)
 flat(outer,0x938f7e,.094)
 const a=w-.151
 flat(rect(u-a,v-a,u+a,v+a),tone(0x5a5141,1+.076*sin(i*3.11)),.101)
 line(outer,.121,0xb8b8a9,.109,true)
 // Dark grating slats stop short of the circular trunk opening.
 for(let j=-4;j<=4;j++){
  const x=j*a*.206,k=Math.sqrt(Math.max(0,.42*.42-x*x))
  for(const sign of [-1,1])line([[u+x,v+sign*(k+.036)],[u+x,v+sign*a]],.057,0x50564b,.104)
 }
 line(ellipse(u,v,.438,.438,16),.064,0x525748,.108,true)
}
function crossing(){
 // The diagonal apron connects the existing public road to the F15
 // corner pavilion. Stripes lie across road 495971399 at the junction.
 flat([[1003.91,street(1003.91)],[1027.51,street(1027.51)],[1025.08,112.13],
  [1016.02,117.63],[1004,106.87]],0xcdbea1,.068)
 for(let j=0;j<10;j++){
  const x=(j-4.5)*1.872
  const pt=(d,t)=>[1036.62+x+d-.09248*t,111.12+t+.09248*(x+d)]
  flat([pt(-.43,-3.76),pt(.43,-3.76),pt(.43,3.76),pt(-.43,3.76)],0xe8e7dc,.101)
 }
}
// Opposite verge. A dense broadleaf row faces the gate in the southward
// aerial. A break is left directly opposite the entrance and existing trees
// near u=672 and 739 remain in place. There is no surveyed kerb line.
const vergeSegments=[[612,741],[759,1003]]
const vergeTrees=[618,631,642,655,681,693,707,724,766,777,792,807,822,840,858,875,894,912,929,944,957,974,989,998]
function oppositeVerge(){
 for(const [a,b] of vergeSegments){
  const edge=d=>[[a,street(a)-d],[b,street(b)-d]]
  flat([...edge(24.16),...edge(33.14).reverse()],0x87a348,.065)
  curb(edge(24.176),.254,.026,.114)
  curb(edge(33.145),.241,.031,.113)
 }
}
export function healthFrontage(){
 group('Gate_approach_F_sidewalk',0,{estimated:true})
 for(const [a,b] of ranges)paving(a,b)
 oppositeVerge()
 // A flared, level throat between the two booths. The turnstile area
 // and kerb ends stay clear for both the car and the walking channels.
 flat([[727.16,street(727.16)],[766.56,street(766.56)],[766.55,109.21],
  [727.19,109.21]],0x717878,.062)
 for(const x of [733.11,759.8]){
  line([[x,street(x)+.29],[x,105.17]],.198,0xe4e3da,.076)
 }
 crossing()
 wells.forEach(([u,v,big],i)=>well(u,v,big,i))
 // Keep the walking line in front of the two kiosks and the traffic
 // island, so either direction can continue along the public sidewalk.
 const walk=[...at(619,716,centre),[722,106.93],[725,106.26],[728.42,104.71],
  [737.24,104.16],[746.5,103.61],[757,104.11],[767.44,104.51],
  ...at(779,1004,centre)]
 meta.healthFrontage={estimated:true,area:'F',wells:wells.map(toWorld),walk:walk.map(toWorld)}
}
export function plantHealthFrontage(){
 if(!meta.healthFrontage)return
 // Insert the two rows after the general scatter, with fixed yaw angles.
 // This keeps the growth sequence elsewhere on campus unchanged.
 const g=grid.F,s=sin(g.a*PI/180),c=cos(g.a*PI/180)
 replaceTrees((x,z)=>{
  const u=g.u+((x-g.x)*c+(z-g.z)*s)/g.k,v=g.v+((z-g.z)*c-(x-g.x)*s)/g.k
  return u>619&&u<1026&&v>street(u)-.15&&v<inside(u)-.214
 })
 wells.forEach(([u,v,big],i)=>{
  const [x,z]=project('F',u,v)
  const r=big?2.604+.502*sin(u):1.317+.282*cos(v+u)
  const h=big?7.388+.744*cos(i):4.336+.752*sin(3*u)
  plant(big?(i%2?'Crown':'Canopy'):'Sapling',x,z,r,h,i*2.39996)
  meta.plants.push([x,z])
 })
 for(let i=0;i<74;i++){
  const u=783+2.688*i
  if(u>=981||i%16===2)continue
  plant('Shrub',...project('F',u,rear(u)-.872),.471+.061*cos(i*7.921),.521+.121*sin(i),i*.74)
 }
 for(const [i,u] of vergeTrees.entries()){
  const v=street(u)-28.635-1.94*sin(i*2.13)
  const [x,z]=project('F',u,v)
  if(meta.plants.some(([a,b])=>(a-x)**2+(b-z)**2<12))continue
  const r=3.681+.682*cos(i*7.841)
  plant(['Grove','Canopy','Crown'][i%3],x,z,r,9.34+.94*sin(i*7.346),i*2.38)
  meta.plants.push([x,z])
 }
 meta.paths.push([1.834,meta.healthFrontage.walk])
}
