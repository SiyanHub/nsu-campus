// Trace both bowed entrances from the apron. First check all the lanes on
// foot against the generated GLB collision sections. Then use real keys in
// offline Chrome, comparing the resulting eye heights against the drawing.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {drive} from './browser-driver.mjs'
import {exportFile} from './release-mode.mjs'
import {collision} from '../viewer/walk.js'
import {landHeight} from '../viewer/grade.js'
import {project} from './plan.mjs'
const {abs,hypot,min,max}=Math
const data=JSON.parse(readFileSync(exportFile('campus.json')))
const map=collision(data),arc=data.a8
const walk=(x,z)=>project('M',1174+2*x,652.5+2*z)
const heading=data.grid.M.a*Math.PI/180,c=Math.cos(heading),s=Math.sin(heading)
const [a,b]=walk(0,0)
assert.ok(arc?.steps===5&&abs(arc.x-a)<.001&&abs(arc.z-b)<.001)
const report={tracks:0,sweeps:0,columns:0,visits:[],errors:[],requests:[]}
function test(P,Q){
 const count=Math.ceil(hypot(Q[0]-P[0],Q[1]-P[1])/.08)
 for(const [from,to]of [[P,Q],[Q,P]]){
  assert(map.clear(from,to),'Blocked portico '+from+' → '+to)
  let [x,z]=from
  for(let i=0;i<count;i++){
   const p=map.sweep(x,z,(to[0]-from[0])/count,(to[1]-from[1])/count)
   x=p[0];z=p[1]
  }
  assert(hypot(x-to[0],z-to[1])<.001)
  report.tracks++
  report.sweeps+=count
 }
}
for(const sign of [1,-1]){
 for(let lane of [-12.81,-7.2,0,7.2,12.81]){
  const rim=arc.crown-arc.bend*lane*lane
  for(const gap of [-.27,0,.27])test(walk(sign*(rim+3),lane+gap),walk(sign*26.39,lane-gap))
 }
 for(const depth of [26.603,27.44,28.3])test(walk(sign*depth,-13.99),walk(sign*depth,13.99))
 for(const z of [-10.8,-3.6,3.6,10.8]){
  const x=sign*(arc.crown-arc.bend*z*z-2.119)
  assert(map(...walk(x,z)),'Missing stone plinth')
  report.columns++
 }
}
mkdirSync('checks',{recursive:true})
if(!process.argv.includes('--geometry')){
 const d=await drive(640,360,30,'#AT-M,1245,652.5,270,4,58',exportFile('index.html'))
 async function visit(sign,start,offset){
  const tag='AT-M,'+[1174+71*sign,652.5+2*start,sign>0?270-offset:90+offset,4,58].join(',')
  await d.page.evaluate(async hash=>{
   if(location.hash.slice(1)===hash)return
   await new Promise(ok=>{window.addEventListener('hashchange',ok,{once:true});location.hash=hash})
  },tag)
  const read=({camera,mode})=>{
   assert.equal(mode,'walk')
   const [x,y,z]=camera.split(',').map(Number),depth=sign*(c*(x-a)+s*(z-b)),u=c*(z-b)-s*(x-a)
   const base=landHeight(x,z,data),deck=(sign>0?arc.east:arc.west)-arc.fall*u
   const t=max(0,min(1,(arc.crown-arc.bend*u*u-depth+.14)/arc.run))
   return {x,y,z,u,depth,t,error:abs(y-1.67-(base+(deck-base)*t))}
  }
  await d.tick(3)
  const first=read(await d.next())
  assert(abs(first.depth-35.5)<.06&&abs(first.u-start)<.05,tag+' invalid starting position')
  let state=first,step=0,error=0,frames=0,up=0,down=0
  for(const key of ['w','s']){
   await d.down('Shift',key)
   for(let k=0;k<145;k++){
    const before=state
    state=read(await d.next())
    step=max(step,abs(state.y-before.y));error=max(error,state.error);frames++
    if(state.t>0&&state.t<1)key==='w'?up++:down++
    if(key==='w'?state.depth<27.4:state.depth>35.28)break
   }
   await d.up(key,'Shift')
   assert(key==='w'?state.depth<27.4:state.depth>35.28,tag+' blocked on '+key)
  }
  assert(up>=7&&down>=7&&step<.12&&error<.043,JSON.stringify({tag,up,down,step,error}))
  report.visits.push({tag,frames,up,down,step,error})
 }
 try{
  await visit(1,0,0)
  await visit(1,-8,9)
  await visit(-1,0,0)
  await visit(-1,7,-8)
  report.errors=d.errors;report.requests=d.requests
  assert.deepEqual(d.errors,[])
  assert.deepEqual(d.requests,[])
 }finally{await d.close()}
}
console.log(JSON.stringify(report))
writeFileSync('checks/a8-walk.json',JSON.stringify(report,null,2))
