// The open line of sight here is along the clock-tower road. The pale
// bamboo belongs on the lakeside, the line of gold crowns on the D5 side.
// See sources/east-bank-bamboo.json for the three obliques and limitations.
import {readFileSync} from 'node:fs'
import {project,grid} from './plan.mjs'
import {keys} from './surfaces.mjs'
import {meta,group,face,plane,tone} from './mesh.mjs'
import {siteFrame,paint} from './barrier-parts.mjs'
import {plant,foliage,replaceTrees} from './botany.mjs'

const {sin,cos,hypot,PI}=Math
const ref='sources/east-bank-bamboo.json'
const {bamboo,ginkgo,roundCrown,lamps,hedges,dashes}=JSON.parse(readFileSync(ref,'utf8')).model
const point=(u,v)=>project('M',u,v)
const g=grid.M,theta=g.a*PI/180,c=cos(theta),s=sin(theta)
const local=(x,z)=>[g.u+((x-g.x)*c+(z-g.z)*s)/g.k,g.v+((z-g.z)*c-(x-g.x)*s)/g.k]
const plantedNear=(x,z,r)=>meta.plants.some(([u,v])=>(u-x)**2+(v-z)**2<r*r)
const angle=(u,v)=>((u*17.534+v*4.31)%(2*PI))
const mark=keys.indexOf('RoadPaint')

// The existing asphalt is 50 mm above grade. Follow its profile in small
// sections. Leave room for both the kerb inlets and the D5 entry apron.
function markings(){
 const pt=(u,v)=>{
  const [x,z]=point(u,v)
  return [x,plane(x,z)+.065,z]
 }
 function stripe(x,width,a,b){
  const count=Math.ceil((b-a)/1.92)
  for(let j=0;j<count;j++){
   const l=a+(b-a)*j/count,r=a+(b-a)*(j+1)/count
   const col=tone(0xe8e9df,.959+.024*sin(l*13.21))
   face(pt(x-width,l),pt(x-width,r),pt(x+width,r),col,pt(x+width,l),{mat:mark})
  }
 }
 for(const v of dashes)stripe(812,.148,v,v+3.88)
 // The right-hand line breaks at the T junction in the view looking north.
 for(const [x,ranges] of [
  [806.20,[[723.8,743.6],[748.4,767.3],[769.7,828.0],[830.4,875.6]]],
  [817.80,[[723.8,733.6],[741.1,749.6],[769.7,824.6],[831.6,875.6]]]
 ])for(const [a,b] of ranges)stripe(x,.118,a,b)
}

function light(u,v,h){
 const f=siteFrame('M',u,v,0,false),silver=0xe3e5df,dark=0x616968
 f.post(0,0,.182,-.04,.129,0x88877d,0,10,.155)
 f.post(0,0,.112,.129,.388,dark,paint.steel,10,.078)
 const bend=.897,rise=h-bend
 f.post(0,0,.078,.375,rise,silver,0,9,.047,false)
 let a=[0,rise,0]
 for(let j=1;j<=9;j++){
  const t=j*PI/18,b=[bend*(1-cos(t)),rise+bend*sin(t),0]
  f.tube(a,b,.046,silver,0,8,.046,false)
  a=b
 }
 f.tube(a,[1.215,h,0],.041,silver,0,8)
 // Narrow LED-style housing. No text, promotional flags or event notices.
 f.column(1.346,0,.589,.215,h-.066,h+.048,silver)
 f.column(1.38,0,.428,.174,h-.087,h-.062,dark)
 f.column(1.38,0,.395,.146,h-.093,h-.084,0xfff2d2)
 const [x,z]=point(u,v)
 meta.plants.push([x,z])
 ;(meta.streetLights??=[]).push(f.at(1.38,h-.117,0))
}

// Replace only the misplaced tall templates. Keep prior low planting and
// the interspersed broadleaf crowns on the water side. Tree removal filters
// the matching collision records, preserving nearby lamps and hard features.
function clearTallTrees(){
 const old=new Set(),[U,V,H,R]=roundCrown
 let anchor
 for(const [x,z,,h] of foliage){
  if(h<2)continue
  const [u,v]=local(x,z)
  if(hypot(u-U,v-V)<.4){anchor=[x,z];old.add(x+'|'+z)}
  if((u>819.3&&u<830&&v>774.5&&v<908.2)||
     (u>795.4&&u<799.4&&v>845.9&&v<850.1))old.add(x+'|'+z)
 }
 replaceTrees((x,z)=>old.has(x+'|'+z))
 // The round crown at the water's edge rises above the bamboo in both
 // obliques. Keep its original trunk and collision point in place.
 if(anchor){
  plant('Canopy',...anchor,R,H,angle(U,V))
  meta.plants.push(anchor)
 }
}

export function eastBankBamboo(clear,library){
 const stats={estimated:true,reference:ref,ginkgo:[],lamps:[],lowHedges:0}
 group('South_lake_east_lane',0,{reference:ref,estimated:true})
 markings()
 clearTallTrees()
 for(const [u,v,h] of lamps){
  const [x,z]=point(u,v)
  if(!clear(x,z,.25)||plantedNear(x,z,.55))continue
  light(u,v,h)
  stats.lamps.push([u,v,h])
 }
 // Use existing habits with explicit rotations. This pass consumes no
 // samples from either the campus-wide stream or the earlier groves.
 for(const [u,v,h,r] of ginkgo){
  const [x,z]=point(u,v)
  if(!clear(x,z,.74)||plantedNear(x,z,1.3))continue
  plant('Ginkgo',x,z,r,h,angle(u,v))
  meta.plants.push([x,z])
  stats.ginkgo.push([u,v,h,r])
 }
 for(const [u,a,b] of hedges){
  const n=Math.ceil((b-a)/1.45)
  for(let j=0;j<=n;j++){
   const U=u+.08*sin(a+28.59*j),v=a+(b-a)*j/n
   const [x,z]=point(U,v)
   if(!clear(x,z,.395)||plantedNear(x,z,.57))continue
   plant('Hedge',x,z,.466+.026*sin(11*v),.66+.083*sin(v*1.79),angle(U,v))
   stats.lowHedges++
  }
 }

 const planted=[]
 let stems=0
 for(const [i,[u,v,h]] of bamboo.entries()){
  const [x,z]=point(u,v)
  const index=(41*i+Math.floor(v*3.4))%6,p=library[index]
  const scale=.828+.09*cos(19.42*u+v)
  const r=p.radius*scale+.277
  if(!clear(x,z,r+.225)||plantedNear(x,z,r+.42))continue
  if(meta.bambooDiscs.some(([a,b,d])=>hypot(a-x,b-z)<d+r-.22))continue
  const yaw=angle(u,v),height=h/p.top
  p.items.push({translation:[x,plane(x,z),z],scale:[scale,height,scale],
   rotation:[0,sin(yaw*.5),0,cos(yaw*.5)]})
  meta.bambooDiscs.push([x,z,r])
  foliage.push([x,z,2.6*scale,h])
  planted.push([u,v,height,index,h])
  stems+=p.count
 }
 if(planted.length<bamboo.length*.8)throw Error('Insufficient east bank planting clearance')
 meta.groves.push({id:'LAKE_E',label:'南湖东岸 · D5 临湖路',planted,stems,estimated:true,reference:ref})
 meta.eastBank=stats
}
