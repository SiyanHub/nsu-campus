// Compare each exported vertex and triangle interior to the actual walking
// height function. Validate that neither hill lifts the lake rim.
import {readFileSync,writeFileSync} from 'node:fs'
import {landHeight,localSlope,firstLawnHit} from '../viewer/grade.js'
import assert from 'node:assert/strict'
import {exportFile} from './release-mode.mjs'
import {project} from './plan.mjs'
const bytes=readFileSync(exportFile('NSU.glb')),size=bytes.readUInt32LE(12)
const glb=JSON.parse(bytes.toString('utf8',20,20+size))
const m=JSON.parse(readFileSync(exportFile('campus.json')))
const {abs,hypot,max,min}=Math
function array(id){
 const a=glb.accessors[id],b=glb.bufferViews[a.bufferView]
 const type=({5126:Float32Array,5125:Uint32Array,5123:Uint16Array})[a.componentType]
 assert(!b.byteStride)
 return new type(bytes.buffer,bytes.byteOffset+28+size+(b.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))
}
const land=glb.meshes.find(q=>q.name==='Land').primitives[0]
const xyz=array(land.attributes.POSITION),ind=array(land.indices)
let rim=0,fall=0,vert=0,centre=0,worst=[],maxSlope=0
for(let i=0;i<xyz.length;i+=3)vert=max(vert,abs(landHeight(xyz[i],xyz[i+2],m)-xyz[i+1]))
for(let i=0;i<ind.length;i+=3){
 const a=ind[i]*3,b=ind[i+1]*3,c=ind[i+2]*3
 const [x,y,z]=[0,1,2].map(j=>(xyz[a+j]+xyz[b+j]+xyz[c+j])/3)
 const delta=abs(y-landHeight(x,z,m))
 if(delta>centre){centre=delta;worst=[x,y,z]}
 const slope=.05
 maxSlope=max(maxSlope,hypot(landHeight(x+slope,z,m)-landHeight(x-slope,z,m),landHeight(x,z+slope,m)-landHeight(x,z-slope,m))/(slope*2))
}
for(const pts of m.water)for(const [i,[x,z]]of pts.entries()){
 const [x1,z1]=pts[(i+1)%pts.length]
 for(let j=0;j<=20;j++){
  const grade=localSlope(x+(x1-x)*j/20,z+(z1-z)*j/20,m)
  rim=max(rim,grade)
  fall=max(fall,-grade)
 }
}
let rays=[]
for(const k of [m.knoll,m.westRise]){
 for(const t of [0,.2,.45,.65,.9]){
  const x=k.x+t*k.rx*k.cos,z=k.z+t*k.rx*k.sin
  const ray={origin:{x,y:61,z},direction:{x:0,y:-1,z:0}}
  rays.push(abs(61-firstLawnHit(ray,61-landHeight(x,z,{...m,knoll:null,westRise:null}),m)-landHeight(x,z,m)))
 }
}
const profile=m.knoll.bank.map(([u,v,width,h],i)=>{
 const [x,z]=project('M',u,v)
 const [a,b]=m.water[1][11+i]
 assert(hypot(a-x,b-z)<.001,'Bank alignment '+i)
 const air=landHeight(x,z,m)-m.lakeLevels[1]
 assert(air>.04&&air<.58,'Cross-section '+i+' bank height '+air)
 assert(abs(localSlope(x,z,m)+h)<.001)
 for(const fraction of [.2,.5,.95]){
  const [tx,tz]=project('M',u,v-width*fraction)
  const ray={origin:{x:tx,y:625,z:tz},direction:{x:0,y:-1,z:0}}
  const y=landHeight(tx,tz,m)
  const t=firstLawnHit(ray,625-landHeight(tx,tz,{...m,knoll:null,westRise:null}),m)
  rays.push(abs(625-t-y))
 }
 return air
})
const stats={vertices:xyz.length/3,triangles:ind.length/3,maxVertexDiff:vert,maxTriangleCenterDiff:centre,worstCenter:worst,maxRimLift:rim,bankFall:fall,bankAir:[min(...profile),max(...profile)],maxSampledSlope:maxSlope,maxRayDiff:max(...rays)}
console.log(stats)
assert(rim<.001);assert(fall>.27&&fall<.37);assert(vert<.012);assert(centre<.02);assert(max(...rays)<.002);assert(maxSlope<1)
writeFileSync('checks/terrain.json',JSON.stringify(stats,null,2))
