// The GIS intersection check only tests the nominal wall lines. Exercise
// every path in the model with the same continuous circle sweeps as WASD.
// Vehicle lanes are tested where their centre is shared with pedestrians.
// These are checks of the offline model, not public access information.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {collision} from '../viewer/walk.js'
import {exportFile} from './release-mode.mjs'

const data=JSON.parse(readFileSync(exportFile('campus.json')))
const blocked=collision(data)
assert(data.guards?.length,'Run the GLB clearance calculation before testing')
const {max,hypot,ceil}=Math
const results={centrelines:data.paths.length,metres:0,walks:0,sweeps:0,maxError:0,failures:[]}
for(const [index,[width,path]] of data.paths.entries()){
 assert(path.length>1&&width>0)
 for(const backwards of [false,true]){
  const points=backwards?[...path].reverse():path
  let pos=points[0]
  for(let j=1;j<points.length;j++){
   const goal=points[j],dx=goal[0]-pos[0],dz=goal[1]-pos[1],length=hypot(dx,dz)
   const n=max(1,ceil(length/.106))
   const clear=blocked.clear(pos,goal)
   if(!backwards)results.metres+=length
   let first=null
   for(let i=1;i<=n;i++){
    pos=blocked.sweep(...pos,dx/n,dz/n)
    const err=hypot(pos[0]-goal[0]+dx*(1-i/n),pos[1]-goal[1]+dz*(1-i/n))
    if(err>.001&&!first)first=pos
    results.maxError=max(results.maxError,err)
   }
   if(!clear||first){
    results.failures.push({index,backwards,segment:j,clear,first,goal})
    pos=goal
   }
   results.sweeps+=n
  }
  results.walks++
 }
}
results.metres=+results.metres.toFixed(2)
mkdirSync('checks',{recursive:true})
writeFileSync('checks/corridors.json',JSON.stringify(results,null,2))
console.log({...results,failures:results.failures.length})
if(results.failures.length)console.error(results.failures.slice(0,3))
assert.equal(results.failures.length,0)
