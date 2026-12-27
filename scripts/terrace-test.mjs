import fs from 'node:fs'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {project,water} from './plan.mjs'
import {collision,planner} from '../viewer/walk.js'
import {smooth} from './mesh.mjs'
import {terraceHeight,nearTerrace,terraceWater} from './lake-terrace.mjs'
import {openBuild,exportFile} from './release-mode.mjs'
import {terraceRise,terraceHit,landHeight} from '../viewer/grade.js'
import {drive} from './browser-driver.mjs'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),m=read(exportFile('campus.json'))
const at=(u,v)=>project('M',u,v),blocked=collision(m)
const nav=planner(read(openBuild?'sources/public-walk.json':'sources/walk.json'),gunzipSync(fs.readFileSync('sources/walk.bin.gz')),blocked)
const base=smooth(water[1],2).map(p=>at(...p))
const terrain=terraceWater(base,'terrain')
assert.equal(terrain.length,135)
assert.equal(terraceWater(base).length,145)
assert.equal(m.water[1].length,145)
assert.equal(m.obstacles.filter(q=>q.feature==='lake-terrace').length,14)
let count=0,attempts=0,paths=0
import {terrain as core} from '../viewer/kernel.js'
assert.deepEqual(m.lakeTerrace,m.lakeTerraces[0])
let delta=0,low=0,mid=0
for(const h of m.lakeTerraces){
 const {u,front,heel,crest,west,east,left,right,id}=h
 for(let i=0;i<=88;i++){
  const u=west+1.11+i*.1,join=core.terrace_join(u)
  assert(blocked.clear(at(u,join+1.4),at(u,front+1.2)),id+' blocked '+u)
  for(let v=front+1.2;v<join+1.4;v+=.05){
   const p=at(u,v)
   assert(!blocked(...p),id+' blocked '+u+' '+v)
   count++
   const y=landHeight(...p,m),calc=terraceHeight(u,v,y,h.level)
   const ground=y+terraceRise(...p,m)
   assert(Math.abs(ground-calc)<.0003,id+' wrong walking height at '+u+' '+v)
   if(i%9===0){
    const ray={origin:{x:p[0],y:80,z:p[1]},direction:{x:0,y:-1,z:0}}
    const pick=terraceHit(ray,80-y,m)
    assert(Math.abs(80-pick-ground)<.0004)
   }
   if(v<=heel){assert(Math.abs(calc-h.landing)<.00001);low++}
   else if(v<=crest){assert(Math.abs(calc-(h.landing+(v-heel)*.144))<.00001);mid++}
   else if(v<=join)assert(Math.abs(calc-h.upper-(y+.045-h.upper)*(v-crest)/(join-crest))<.00001)
   else assert.equal(calc,y)
   if(v<join-.1){
    const next=at(u,v+.05),plus=terraceHeight(u,v+.05,landHeight(...next,m),h.level)
    delta=Math.max(delta,Math.abs(plus-calc))
   }
   if(v<join)assert(nearTerrace(...p))
  }
 }
 for(let i=0;i<=220;i++){
  const p=at(west+.14+i*.049,front+.18)
  assert(blocked(...p),id+' front '+i)
  attempts++
 }
 for(let i=0;i<=88;i++)for(const u of [west+.195,east-.194]){
  const v=front+.26+i*.049
  assert(blocked(...at(u,v)),id+' side '+u+' '+v)
  attempts++
 }
 for(let i=0;i<=42;i++)for(const u of [left+.16,right-.18]){
  const v=heel+i*.059
  assert(blocked(...at(u,v)),id+' step '+u+' '+v)
  attempts++
 }
 for(let i=0;i<=288;i++){
  const p=u-17+i*.115,v=core.terrace_join(p)
  for(let j=-7;j<=7;j++){
   assert(!blocked(...at(p,v+j*.1)),'east-west '+p+' '+v)
   count++
  }
 }
 const entry=[u,front+1.25],westEntry=[u-13,core.terrace_join(u-13)],eastEntry=[u+13,core.terrace_join(u+13)]
 const pairs=[[entry,westEntry],[eastEntry,entry],[[west+1.2,front+1.3],[east-1.2,front+1.3]],[entry,[812,869]],[entry,[550.3,975]],[entry,id==='C7'?[515.3,920.15]:[620.3,900.15]]]
 for(const [a,b] of pairs){
  const r=nav.path(at(...a),at(...b))
  assert(r,'route missing '+a+' -> '+b)
  assert.equal(r.snapped,0)
  for(let j=1;j<r.points.length;j++)assert(blocked.clear(r.points[j-1],r.points[j]))
  if(Math.abs(a[1]-b[1])<.00001){
   const direct=Math.abs(a[0]-b[0])*.5
   assert(Math.abs(r.total-direct)<.02,id+' deck route detour '+r.total+' expected '+direct)
  }
  paths++
  console.log(paths,a,b,r.total.toFixed(2)+' m')
 }
}
console.log({count,low,mid,attempts,paths,delta})

// Hold the actual movement keys along the centre of each platform. Walk
// all the way up to the rail, coast, then back up the flight onto the lane.
const d=await drive(768,432,30,'#AT-M,515.3,933,0,-15,60',exportFile('index.html'))
try{
 for(const t of m.lakeTerraces){
  const {u,v,front,id,cos:c,sin:s}=t
  const join=core.terrace_join(u)
  const start=id==='C5'?933:join+3
  if(id!=='C5'){
   const key='#AT-M,'+u+','+start.toFixed(3)+',0,-14,60'
   await d.page.evaluate(key=>new Promise(res=>{
    window.addEventListener('hashchange',()=>res(true),{once:true})
    location.hash=key
   }),key)
  }
  const eye=st=>{
   const g=m.grid.M,[x,y,z]=st.camera.split(',').map(Number),a=x-g.x,b=z-g.z
   return [g.u+(a*c+b*s)/g.k,g.v+(b*c-a*s)/g.k,y]
  }
  const first=eye(await d.tick(3))
  assert(Math.abs(first[0]-u)<.005&&Math.abs(first[1]-start)<.005,id+' start '+first)
  const rows=[]
  const run=async frames=>{for(let i=0;i<frames;i++)rows.push(eye(await d.next()))}
  const far=id==='C7'?208:155
  for(const [key,frames] of [['w',far],['s',far-13]]){
   await d.down(key);await run(frames);await d.up(key);await run(26)
  }
  const stations=rows.map(p=>p[1]),h=rows.map(p=>p[2])
  const maxStep=Math.max(...h.slice(1).map((q,i)=>Math.abs(q-h[i])))
  const stop=Math.min(...stations)
  console.log(id,'walking to',stop,'return',stations.at(-1),'height range',Math.min(...h),Math.max(...h),'frame delta',maxStep)
  assert(stop>front+.37&&stop<front+1.31,id+' railing')
  assert(stations.at(-1)>join+.5,id+' return to path')
  assert(maxStep<.083)
  assert(Math.max(...h)-Math.min(...h)>.31)
  assert(Math.abs(Math.min(...h)-1.67-t.landing)<.03)
 }
 assert.deepEqual(d.errors,[])
 assert.deepEqual(d.requests,[])
}finally{await d.close()}
