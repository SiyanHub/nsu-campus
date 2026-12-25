// Test the exact exported wall footprints and walk controller. The check
// verifies connectivity of the virtual model, not public access on site.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {collision} from '../viewer/walk.js'
import {project} from './plan.mjs'
import assert from 'node:assert/strict'
import {exportFile} from './release-mode.mjs'
const data=JSON.parse(readFileSync(exportFile('campus.json')))
const fence=collision({...data,exterior:[],obstacles:[],guards:[],plants:[],water:[],bambooDiscs:[]})
const world=collision(data),diff=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
const report={panels:data.railings.panels,perimeter:data.railings.metres,court:data.railings.courtMetres,solidPolygons:data.perimeterSolids.length,probes:0,nearParallel:0,breaches:[],openings:[],failures:[]}
const round=n=>+n.toFixed(4)
assert(data.railings.panels>1500)
for(const run of data.railings.runs){
 for(let j=1;j<run.points.length;j++){
  const [x,z]=project(run.area,...run.points[j-1]),[u,v]=project(run.area,...run.points[j]),len=Math.hypot(u-x,v-z)
  const nx=(z-v)/len,nz=(u-x)/len,n=Math.ceil(len/.32)
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,a=x+(u-x)*t,b=z+(v-z)*t
   const from=[a-nx*1.25,b-nz*1.25],to=[a+nx*1.25,b+nz*1.25]
   if(!fence(a,b)||fence.clear(from,to)){report.breaches.push([run.name,j,t,'gap']);continue}
   report.probes++
   if(fence(...from)){report.nearParallel++;continue}
   const final=fence.sweep(...from,nx*2.5,nz*2.5)
   if((final[0]-a)*nx+(final[1]-b)*nz>0)report.breaches.push([run.name,j,t,'crossed'])
  }
 }
}
export const doors=[...data.gateOpenings,...data.westCourtDoors.map(({u,v,clear},i)=>({
 id:'COURT'+(i+1),name:'西侧篮球场 '+(i+1),area:'M',width:clear,from:project('M',u+6,v),to:project('M',u-6,v)
}))]
for(const {id,name,from,to,width} of doors){
 const a=world.clear(from,to),b=world.clear(to,from)
 const go=([x,z],[u,v])=>world.sweep(x,z,u-x,v-z)
 const error=Math.max(diff(go(from,to),to),diff(go(to,from),from))
 const ok=a&&b&&error<.002
 if(!ok)report.failures.push({id,ok,error,from,to})
 report.openings.push({id,name,assumedWidth:width,clearBothWays:ok,maxDeviation:round(error)})
}
mkdirSync('checks',{recursive:true})
writeFileSync('checks/fences.json',JSON.stringify(report,null,2))
console.log('Fence tests',report.probes,'probes;',report.breaches.length,'unsafe crossings;',report.openings.length,'routes;',report.failures.length,'blocked')
if(report.breaches.length||report.failures.length)console.log(report.breaches.slice(0,4),report.failures.slice(0,4))
assert.deepEqual([report.breaches.length,report.failures.length],[0,0])
