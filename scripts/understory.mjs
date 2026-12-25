// Planting beds and small garden trees. The imagery establishes the edge of
// each bed. Individual plants are illustrative and don't represent a census.
import {meta,inPoly} from './mesh.mjs'
import {project,parcels} from './plan.mjs'
import {plant} from './botany.mjs'
const {cos,sin,hypot}=Math
let seed=1536043
const r=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
export function infill(clear,solids){
 const world=area=>(u,v)=>project(area,u,v),F=world('F')
 function anchor(x,z,kind,w,h,force=false){
  if(!force&&!clear(x,z,.43)||solids.some(test=>test(x,z,.62)))return
  if(meta.plants.some(q=>(q[0]-x)**2+(q[1]-z)**2<2.8))return
  plant(kind,x,z,w,h,r()*6.28)
  meta.plants.push([x,z])
 }
 // A row parallel to the lanes in the NSU aerial. Use smaller roadside crowns.
 for(const [u,v]of meta.avenueTrees||[]){
  anchor(...F(u,v),r()>.27?'Canopy':'Crown',1.75+r()*.84,4.91+r()*1.07,true)
 }
 // Three small columnar trees and the evergreen understory of the glass passage.
 for(const [u,v,w,h]of [[608.77,797.59,.77,4.96],[611.17,789.86,.84,5.91]]){
  anchor(...F(u,v),'Grove',w,h,true)
 }
 for(let i=0;i<16;i++){
  const k=i/15
  for(const [a,b] of [[602.64+3.58*k*k,813+13.4*k],[605.01+2.21*k,813+14.45*k],[588.95,792+22.5*k]]){
   plant(r()>.38?'Hedge':'Shrub',...F(a,b),.37+.31*r(),.44+.52*r(),r()*6.28)
  }
 }
 const bed=(area,a,b,count,w,h,d,trees=0)=>{
  const [x,z]=a,[u,v]=b,L=hypot(x-u,z-v),n=Math.ceil(L/count)
  for(let j=0;j<n;j++){
   const t=(j+r())/n
   const X=x+t*(u-x)+(r()-.5)*d,Z=z+t*(v-z)+(r()-.5)*d
   if(!inPoly(X,Z,parcels[area]))continue
   const [wx,wz]=world(area)(X,Z)
   if(!clear(wx,wz,.17))continue
   const broad=r()>.46
   plant(broad?'Shrub':'Hedge',wx,wz,w*(.75+.55*r()),h*(.7+.49*r()),r()*6.28)
   if(trees&&j%trees===0)anchor(wx,wz,broad?'Grove':'Crown',(1.77+1.02*r())*(area==='F'?.68:1),(4.17+2.05*r())*(area==='F'?.77:1))
  }
 }
 for(const [a,b]of [
  [[838,774],[946,774]],[[828,786],[828,901]],[[836,904],[947,904]],[[854,817],[930,817]],
  [[870,861],[917,861]],[[956,779],[956,911]],[[950,609],[962,693]],[[975,655],[975,769]],
  [[826,657],[875,655]],[[866,745],[938,744]],[[991,633],[990,715]],[[1041,734],[1041,896]],
  [[700,956],[775,956]],[[683,975],[684,1044]],[[677,987],[674,1044]],[[665,966],[670,997]],
  [[182,541],[181,607]],[[315,605],[315,554]],[[191,609],[237,610]],[[247,610],[294,610]],
  [[795,438],[806,489]],[[507,281],[509,235]],[[781,467],[774,482]],[[685,853],[797,785]]
 ])bed('M',a,b,1.53,.685,.76,2.27,11)
 // Low growth frames the two stone wings of the new park.
 for(const [a,b]of [
  [[437,859],[484,859]],[[549,859],[585,859]],[[604,866],[683,866]],
  [[610,869],[616,902]],[[568,901],[560,874]],[[415,862],[411,907]],
  [[553,925],[579,931]],[[392,923],[448,905]],[[454,909],[472,912]],
  [[488,878],[454,868]],[[687,926],[744,926]],[[719,720],[758,720]],
  [[810,702],[816,608]],[[852,611],[973,611]],[[847,476],[960,475]],[[791,277],[791,404]]
 ])bed('F',a,b,1.47,.68,.71,1.61,14)
 for(const [x,z] of [[440,888],[457,911],[459,881],[567,889],[597,934],[582,930],[599,945],[662,892],[644,916],[683,909],[674,883],[385,882]]){
  for(let i=0;i<7;i++){
   const [a,b]=F(x+(r()-.5)*7,z+(r()-.5)*6)
   if(!clear(a,b,.4))continue
   plant('Shrub',a,b,.6+r()*.43,.42+r()*.71,r()*6.28)
  }
 }
}
