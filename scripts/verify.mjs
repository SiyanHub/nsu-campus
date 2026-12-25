import {exportFile} from './release-mode.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {validateBytes} from 'gltf-validator'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const glb=readFileSync(exportFile('NSU.glb')),page=readFileSync(exportFile('index.html'),'utf8')
const report=await validateBytes(new Uint8Array(glb))
writeFileSync('checks/gltf.json',JSON.stringify(report,null,2))
assert.equal(report.issues.numErrors,0);assert.equal(report.issues.numWarnings,0)
let data=JSON.parse(readFileSync(exportFile('campus.json')))
let doc=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
assert(gunzipSync(Buffer.from(page.match(/id="glb"[^>]*>([^<]+)/)[1],'base64')).equals(glb))
assert.deepEqual(JSON.parse(page.split('window.campusData=')[1].split(';window.topo=')[0]),data)
const ids=data.items.filter(q=>q.size)
assert.equal(ids.length,52);assert.equal(new Set(ids.map(q=>q.id)).size,ids.length)
let maxAxis=0
const activity=JSON.parse(readFileSync('sources/f12-plan.json'))
const g=data.grid.F,co=Math.cos(g.a*Math.PI/180),si=Math.sin(g.a*Math.PI/180)
let f12Max=0
for(let b of ids){
 const mesh=doc.meshes.find(m=>m.name===b.id);assert(mesh,b.id)
 const a=doc.accessors[mesh.primitives[0].attributes.POSITION]
 const parts=data.foot.filter(f=>f.id===b.id)
 assert.equal(parts.length,b.parts)
 for(let p of parts){
 for(let i=0;i<p.pts.length;i++){
 let [x,z]=p.pts[i],[u,v]=p.pts[(i+1)%p.pts.length]
 assert(x>=a.min[0]-.002&&x<=a.max[0]+.002&&z>=a.min[2]-.002&&z<=a.max[2]+.002,b.id)
 if(b.id==='F12'){
  const [X,Z]=activity.outline[parts.indexOf(p)][i],a=(X-g.u)*g.k,c=(Z-g.v)*g.k
  f12Max=Math.max(f12Max,Math.hypot(x-g.x-a*co+c*si,z-g.z-a*si-c*co))
  assert(f12Max<.001)
  if(parts.indexOf(p)===1&&i===5){
   const measured=(Math.atan2(u-x,z-v)*180/Math.PI+360)%180
   assert(Math.abs(b.axis-measured)<.01)
  }
 }else if(b.axis!=null&&Math.hypot(u-x,v-z)>7){
 const ang=Math.atan2(u-x,z-v)*180/Math.PI
 const error=Math.abs((ang-b.axis+765)%90-45)
 maxAxis=Math.max(maxAxis,error);assert(error<.02,b.id+' axis '+error)
 }
 }
 }
}
const out={glbBytes:glb.length,htmlBytes:Buffer.byteLength(page),embeddedModelIsIdentical:true,footprintsWithinNamedMeshes:true,buildings:ids.length,parts:data.foot.length,maximumAxisDifferenceDeg:maxAxis,f12OutlineExportDifferenceM:f12Max,anglesByMethod:Object.fromEntries([...new Set(ids.map(c=>c.method))].map(name=>[name,ids.filter(i=>i.method===name).length])),glbIssues:report.issues}
console.log(out);writeFileSync('checks/model.json',JSON.stringify(out,null,2))
