// Sample the stone path as a continuous walk in both directions. The slab
// centre alone would miss a covered bend and obstacles at the walking edge.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {project} from './plan.mjs'
import {collision} from '../viewer/walk.js'
import {exportFile} from './release-mode.mjs'
const data=JSON.parse(readFileSync(exportFile('campus.json')))
const reports={}
for(const name of ['riverWalk','crossLawn','southWalk']){
const {routeIndex,width}=data[name]
const [span,route]=data.paths[routeIndex]
assert.equal(span,width)
const world=collision(data)
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const length=route.slice(1).reduce((sum,q,i)=>sum+dist(q,route[i]),0)
assert(length>147&&length<306)
const results={width,length:+length.toFixed(2),lanes:0,steps:0,blocked:0,largestError:0,examples:[]}
function shifted(q,i,offset){
 const a=route[Math.max(0,i-1)],b=route[Math.min(route.length-1,i+1)]
 const d=dist(a,b)
 return [q[0]-(b[1]-a[1])*offset/d,q[1]+(b[0]-a[0])*offset/d]
}
const margin=Math.min(.55,width*.38)
for(const side of [0,margin*.5,-margin*.5,margin,-margin])for(const reverse of [false,true]){
 const line=route.map((q,i)=>shifted(q,i,side))
 if(reverse)line.reverse()
 results.lanes++
 for(let i=1;i<line.length;i++){
  const from=line[i-1],to=line[i],n=Math.ceil(dist(from,to)/.08)
  let previous=from
  for(let step=1;step<=n;step++){
   const next=to.map((a,k)=>from[k]+(a-from[k])*step/n)
   const actual=world.sweep(...previous,next[0]-previous[0],next[1]-previous[1])
   const error=dist(actual,next)
   results.largestError=Math.max(results.largestError,error)
   if(world(...next)||error>.001||!world.clear(previous,next)){
    results.blocked++
    if(results.examples.length<5)results.examples.push({side,reverse,i,step,next,error})
   }
   previous=next
   results.steps++
  }
 }
}
if(name==='southWalk'){
 const {lights,forms}=data.southWalk
 assert.equal(lights.length,9)
 assert.equal(forms.filter(q=>q.form==='BankTopiary').length,8)
 assert(forms.every(r=>r.adjustment<1.11))
 for(const [u,v]of lights){
  const [x,z]=project('M',u,v)
  assert(world(x,z),'lamp must be solid')
  assert.equal(data.streetLights.filter(([x1,,z1])=>Math.hypot(x1-x,z1-z)<2.5).length,1)
  assert.equal(data.obstacles.filter(q=>q.id==='lake-light').length,0)
 }
 Object.assign(results,{lamps:lights.length,plantAnchors:forms.length})
}
if(name==='crossLawn'){
 const {rows,stones,pitch,minLongitudinalGap}=data.crossLawn
 assert.equal(rows,2)
 assert.equal(stones,rows*Math.round(length/.49))
 // The campus JSON stores linear distances rounded to the nearest mm.
 assert(Math.abs(pitch-length*rows/stones)<.00051)
 assert(minLongitudinalGap>.04&&minLongitudinalGap<.11)
 Object.assign(results,{rows,stones,pitch,minLongitudinalGap})
}
reports[name]=results
console.log(name,results.length,'m',results.lanes,'lines',results.steps,'sweeps',results.blocked,'blocked')
assert.equal(results.blocked,0,JSON.stringify(results))
}
mkdirSync('checks',{recursive:true})
writeFileSync('checks/stonewalk.json',JSON.stringify(reports,null,2))
