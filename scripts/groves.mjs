// Camera-constrained tree groups and Rust-grown culms. Units are metres after project().
import {readFileSync} from 'node:fs'
import {project,grid} from './plan.mjs'
import {terrain} from '../viewer/kernel.js'
import {keys} from './surfaces.mjs'
import {group,meta,plane,use,face,tone} from './mesh.mjs'
import {plant,replaceTrees,foliage} from './botany.mjs'
const {hypot,cos,sin,round,min,max}=Math
const refs=JSON.parse(readFileSync('sources/groves.json','utf8'))
const ma=['BambooCulm','LeafBamboo','BambooTwig'].map(k=>keys.indexOf(k))
const g=grid.M,theta=g.a*Math.PI/180,c=cos(theta),s=sin(theta)
const local=(x,z)=>[g.u+((x-g.x)*c+(z-g.z)*s)/g.k,g.v+((z-g.z)*c-(x-g.x)*s)/g.k]
function model(i){
 const ptr=terrain.generate_bamboo(i)
 const stride=terrain.bamboo_stride(),n=terrain.bamboo_quads()
 if(stride!==37||n<1000||ma.some(k=>k<0))throw Error('Incomplete Rust bamboo library')
 const data=new Float32Array(terrain.memory.buffer,ptr,n*stride).slice()
 let top=0
 for(let i=0;i<data.length;i+=stride)for(let j=i+2;j<i+stride;j+=9)top=max(top,data[j])
 return {data,n,stride,top,count:terrain.bamboo_culms(),radius:terrain.bamboo_clearance(),items:[]}
}
function emit(q,id){
 if(!q.items.length)return
 group('Bamboo_'+id,0,{reference:'sources/groves.json'},q.items)
 const {data:a,stride}=q
 for(let j=0;j<a.length;j+=stride){
  const points=[],norm=[],tints=[],uv=[]
  for(let r=j+1;r<j+stride;r+=9){
   points.push([a[r],a[r+1],a[r+2]])
   norm.push([a[r+3],a[r+4],a[r+5]])
   uv.push([a[r+6],a[r+7]])
   tints.push(a[r+8])
  }
  face(points[0],points[1],points[2],tints[0],points[3],{mat:ma[a[j]],norm,tints,uv})
 }
}
// Restrict edits to the camera footprint. The rest of the campus retains its field controls.
import {eastBankBamboo} from './east-bank-bamboo.mjs'
export function groveLayout(clear){
 const boxes=refs.zones.flatMap(q=>q.clear)
 const library=Array.from({length:9},(_,i)=>model(i))
 const near=(x,z,R)=>meta.plants.some(([a,b])=>(x-a)**2+(z-b)**2<R**2)
 const template=(x,z)=>library[(Math.floor(x*13+z*7)>>>0)%6]
 let rng=23281
 const rand=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296)
 replaceTrees((x,z)=>{
  const [u,v]=local(x,z)
  return boxes.some(([l,t,r,b])=>u>=l&&v>=t&&u<=r&&v<=b)
    ||u>444&&u<783&&v>535&&v<744&&v>527+max(0,(u-665)*.591,(570-u)*.401)
    ||u>477&&u<684&&v>755&&v<840
 })
 meta.bambooDiscs=[];meta.groves=[]
 for(let {id,label,centres} of refs.zones){
  let stems=0,planted=[]
  for(const [u,v,hint] of centres){
   const key=Math.floor(u*13+v*7)>>>0
   const east=id==='LAWN_E'
   const p=east?library[6+key%3]:template(u,v)
   const radial=(.91+rand()*.18)*(east?1.22:1.)
   // Both lawn obliques constrain the crown, not individual culm heights.
   const mound=Math.min(1.,((u-745)/11.3)**2+((v-665)/11.8)**2)
   const target=east?9.58+4.55*(1.-mound)+1.34*Math.sin(u*11.6-v*.87):null
   const h=east?target/p.top:hint
   const yaw=rand()*6.283185
   const radius=p.radius*radial+.277
   // Keep paths, existing lights and hard corners clear, including the lowest canes.
   for(let j=0;j<61;j++){
    const a=j*2.399963,r=1.28*Math.sqrt(j)
    const U=u+r*cos(a),V=v+r*sin(a),[x,z]=project('M',U,V)
    // Sandpit side of the southeast fence must stay free.
    if(id==='PIT'&&V<1182.17+2*radius+(U<1377?(U-1377)*.315:U>1449?(1449-U)*.416:0))continue
    if(!clear(x,z,radius+.17)||near(x,z,radius+.35)||meta.bambooDiscs.some(([a,b,d])=>(a-x)**2+(b-z)**2<(d+radius-.27)**2))continue
    const y=plane(x,z)
    p.items.push({translation:[x,y,z],scale:[radial,h,radial],rotation:[0,sin(yaw*.5),0,cos(yaw*.5)]})
    meta.bambooDiscs.push([x,z,radius]);foliage.push([x,z,2.6*radial,p.top*h])
    planted.push([U,V,h,library.indexOf(p),p.top*h]);stems+=p.count
    break
   }
  }
  if(planted.length<centres.length*.65)throw Error('Insufficient planting area at '+id+' '+planted.length+'/'+centres.length)
  meta.groves.push({id,label,planted,stems,estimated:true})
 }
 // Conifers, autumn ginkgos, willows and roadside shade in the school album.
 const trees=[
  [709,620,1.48,6.26,'Ginkgo'],[714,726,1.48,6.7,'Ginkgo'],[670,698,1.35,6,'Ginkgo'],
  [749,597,2.38,9.1,'Cedar'],[743,588,2.52,9.97,'Cedar'],[466,593,2.59,10.6,'Cedar'],
  [459,602,2.16,9.27,'Cedar'],[488,561,2.6,6.1,'Willow'],[545,538,3.89,7.8,'Willow'],
  [457,666,2.06,4.95,'Crown'],
  [797,704,3.48,8.27,'Canopy'],[780,655,3.58,8.44,'Grove'],[728,660,2.74,5.81,'Crown'],
  [773,634,2.76,7.86,'Grove'],[455,716,.68,1,'Shrub'],
  [867,537,2.85,10.12,'Cedar'],[908,539,2.43,8.22,'Cedar'],[938,541,3.3,9.14,'Grove'],
  [568,1000,1.86,8.51,'Ginkgo'],[555,957,2.1,9.53,'Ginkgo'],[558,942,1.82,11.5,'Ginkgo'],
  [497.6,1007,1.23,1.49,'Shrub'],[488,1027,2.69,9.5,'Ginkgo'],[514,1028,2.98,10.4,'Ginkgo'],
  [542,942,1.45,9.7,'Ginkgo'],[595,987,2.98,8.73,'Crown'],[566,995,1.37,1.47,'Hedge']
 ]
 meta.ridgeTrees=[]
 for(const [u,v,r,h,k] of trees){
  for(let i=0;i<44;i++){
   const a=i*2.4,R=Math.sqrt(i)*1.21
   const U=u+R*cos(a),V=v+R*sin(a),[x,z]=project('M',U,V)
   if(!clear(x,z,.57)||near(x,z,max(1.4,r*.71))||meta.bambooDiscs.some(([a,b,d])=>(a-x)**2+(b-z)**2<(d+1.08)**2))continue
   plant(k,x,z,r,h,a+u*.451);meta.plants.push([x,z]);meta.ridgeTrees.push([U,V,r,h,k]);break
  }
 }
 eastBankBamboo(clear,library)
 return ()=>{
  use('W')
  library.forEach(emit)
  meta.vegetation.Bamboo=meta.bambooDiscs.length
  console.log('Grove footprint',meta.groves.map(p=>p.id+' '+p.planted.length+'/'+p.stems).join(' · '),'trees',meta.ridgeTrees.length)
 }
}
