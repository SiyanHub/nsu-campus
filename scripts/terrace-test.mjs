import fs from 'node:fs'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {project,water} from './plan.mjs'
import {collision,planner} from '../viewer/walk.js'
import {smooth} from './mesh.mjs'
import {terraceWater} from './lake-terrace.mjs'
import {openBuild,exportFile} from './release-mode.mjs'
import {terraceRise,terraceHit,landHeight} from '../viewer/grade.js'
const read=f=>JSON.parse(fs.readFileSync(f,'utf8')),m=read(exportFile('campus.json'))
const at=(u,v)=>project('M',u,v),blocked=collision(m)
const nav=planner(read(openBuild?'sources/public-walk.json':'sources/walk.json'),gunzipSync(fs.readFileSync('sources/walk.bin.gz')),blocked)
const base=smooth(water[1],2).map(p=>at(...p))
const terrain=terraceWater(base,'terrain')
assert.equal(terrain.length,135)
assert.equal(terraceWater(base).length,138)
assert.equal(m.water[1].length,138)
assert.equal(m.obstacles.filter(q=>q.feature==='lake-terrace').length,7)
let count=0,attempts=0,paths=0
for(let i=0;i<=88;i++){
 const u=510.91+i*.10,a=at(u,933),b=at(u,920.1)
 assert(blocked.clear(a,b),'blocked centre '+u)
 for(let j=0;j<=256;j++){assert(!blocked(...at(u,920.1+j*.05)));count++}
}
for(let i=0;i<=220;i++){
 const [u,v]=[509.94+i*.049,919.08],a=at(u,v)
 assert(blocked(...a),'front '+u)
 attempts++
}
for(let i=0;i<=88;i++){
 const v=919.16+i*.049
 for(const u of [509.995,520.606]){
  assert(blocked(...at(u,v)),'side '+u+' '+v)
  attempts++
 }
}
for(let i=0;i<=42;i++){
 const v=923.5+i*.059
 for(const u of [508.16,522.42]){
  assert(blocked(...at(u,v)),'step '+u+' '+v)
  attempts++
 }
}
for(const [a,b] of [[[492,933],[515,920.15]],[[525,927],[515,920.15]],[[515,920.15],[501.58,944]],[[515,920.15],[550.3,975]],[[511,920.2],[519.6,920.2]],[[515,920.2],[812,869]]]){
 const r=nav.path(at(...a),at(...b))
 assert(r,'route missing '+a+' -> '+b)
 assert.equal(r.snapped,0)
 for(let j=1;j<r.points.length;j++)assert(blocked.clear(r.points[j-1],r.points[j]))
 paths++
 console.log(paths,a,b,r.total.toFixed(2)+' m')
}
for(let i=0;i<=340;i++){
 const u=490+i*.145,v=930-(u-515)*(u<515?.14:.3125)
 for(let j=-7;j<=7;j++){assert(!blocked(...at(u,v+j*.1)),'east-west '+u+' '+v);count++}
}
console.log(count,'free points',attempts,'blocked rail points',paths,'exact routes')
// Test all three sections of the profile, including map picking from above.
const t=m.lakeTerrace
assert.equal(t.risers,4)
for(const u of [511,515.3,519.7]){
 for(let i=0;i<40;i++){
  const v=919.9+i*.25
  const [x,z]=at(u,v),y=landHeight(x,z,m),actual=y+terraceRise(x,z,m)
  const ray={origin:{x,y:80,z},direction:{x:0,y:-1,z:0}}
  const pick=terraceHit(ray,80-y,m)
  assert(Math.abs(80-pick-actual)<.0002)
  if(v<t.heel)assert(Math.abs(actual-t.landing)<.0002)
  if(v>=t.heel&&v<=t.crest)assert(Math.abs(actual-(t.landing+(v-t.heel)*.144))<.0002)
 }
}

import {drive} from './browser-driver.mjs'
const d=await drive(728,410,30,'#AT-M,515.3,933,0,-15,60',exportFile('index.html'))
const out=[]
const {cos:c,sin:s}=m.lakeTerrace
function cam(st){
 const [x,y,z]=st.camera.split(',').map(Number)
 const dx=x-t.x,dz=z-t.z
 return [515.3+2*(dx*c+dz*s),925+2*(dz*c-dx*s),y]
}
try{
 await d.tick(3)
 const run=async n=>{for(let j=0;j<n;j++)out.push(cam(await d.next()))}
 for(const [key,frames] of [['w',155],['s',142]]){
  await d.down(key);await run(frames);await d.up(key);await run(26)
  const st=await d.next()
  console.log(key,cam(st))
 }
 console.log(d.errors,d.requests)
 assert.deepEqual(d.errors,[])
 assert.deepEqual(d.requests,[])
 const v=out.map(([x,y,z])=>y),h=out.map(([x,y,z])=>z)
 const delta=Math.max(...h.slice(1).map((q,i)=>Math.abs(q-h[i])))
 console.log('height range',Math.min(...h),Math.max(...h),'max delta per frame',delta)
 console.log('min v',Math.min(...v),'final v',v.at(-1))
 assert(Math.min(...v)<920.21&&Math.min(...v)>919.21)
 assert(v.at(-1)>928.5)
 assert(delta<.083)
 assert(Math.max(...h)-Math.min(...h)>.31)
}finally{await d.close()}
