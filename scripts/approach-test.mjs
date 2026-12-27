// Verify the rendered campus approaches against Rust's walking footprint.
// These lengths and clearances apply to the model only. A successful route
// is not evidence of public entry or a real-world traffic condition.
import {readFileSync,openSync,readSync,closeSync} from 'node:fs'
import assert from 'node:assert/strict'
import {collision} from '../viewer/walk.js'
import {landHeight} from '../viewer/grade.js'
import {project} from './plan.mjs'
import {exportFile} from './release-mode.mjs'

const data=JSON.parse(readFileSync(exportFile('campus.json'),'utf8'))
const map=collision(data)
const {max,min,hypot,abs,ceil}=Math
const stats={doorAxes:0,traversals:0,sweeps:0,panels:0,turns:0,errors:[]}
const distance=(p,q)=>hypot(p[0]-q[0],p[1]-q[1])
function sweep(id,path){
 let p=path[0],metres=0
 stats.traversals++
 for(let i=1;i<path.length;i++){
  const q=path[i],length=distance(p,q),count=max(1,ceil(length/.115))
  const dx=(q[0]-p[0])/count,dz=(q[1]-p[1])/count
  const clear=map.clear(p,q)
  for(let j=0;j<count;j++)p=map.sweep(...p,dx,dz)
  stats.sweeps+=count
  if(!clear||distance(p,q)>.001){
   stats.errors.push([id,i,clear,distance(p,q)])
   return 0
  }
  metres+=length
 }
 return metres
}
function testStrip(id,path,slack){
 for(const r of [0,slack,-slack]){
  const line=path.map(([x,z],i)=>{
   const [a,b]=path[max(0,i-1)],[c,d]=path[min(i+1,path.length-1)]
   const k=r/hypot(c-a,d-b)
   return [x+(b-d)*k,z+(c-a)*k]
  })
  sweep(id+' '+r,line)
  sweep(id+' '+r+' return',line.reverse())
 }
}
function door(id,from,to){
 const n=8/distance(from,to),dx=n*(to[0]-from[0]),dz=n*(to[1]-from[1])
 const x=(from[0]+to[0])/2,z=(from[1]+to[1])/2
 testStrip(id,[[x-dx,z-dz],[x+dx,z+dz]],.047)
 stats.doorAxes++
}
// Existing six-metre through lines may miss an obstruction just in front
// of the canopy. Extend each opening to eight metres on each side.
for(const {id,from,to} of data.gateOpenings)door(id,from,to)
function local(id,area,u,v,side=false){
 const a=side?1:0,b=side?0:1
 door(id,project(area,u-a,v-b),project(area,u+a,v+b))
}
// Sample the five west lanes not already represented by W1 plus the
// second north turnstile, both other red portals, and F12's remaining
// two tented pedestrian channels and untested vehicle lane.
for(const v of [1007.167,1009.333,1013.665,1028.725,1030.907])local('W '+v,'M',81,v,true)
local('N east','M',649.86,91.6)
for(const i of [-1,1])local('N portal '+i,'M',596+i*data.north.portal.step,96)
for(const u of [736.53,742.12,757.2])local('F12 '+u,'F',u,110.5)

const frontage=data.healthFrontage
assert.ok(frontage?.walk?.length>1,'Rebuild the campus with the F12 sidewalk')
stats.treeWells=frontage.wells.length
for(const p of frontage.wells)assert.ok(map(...p),'Missing trunk at '+p)
stats.sidewalkMetres=+frontage.walk.slice(1).reduce((sum,p,i)=>sum+distance(p,frontage.walk[i]),0).toFixed(3)
testStrip('F north sidewalk',frontage.walk,.31)

// A continuous 2D wall is insufficient if the rendered posts float.
// Decode only the GLB panel and plinth buffers. Evaluate an actual point
// on the embedded end of each post against the cap directly above it.
function checkPosts(){
 const fd=openSync(exportFile('NSU.glb'),'r')
 function take(start,n){
  const buf=Buffer.alloc(n)
  assert.equal(readSync(fd,buf,0,n,start),n)
  return buf
 }
 const size=take(12,4).readUInt32LE(0)
 const glb=JSON.parse(take(20,size).toString('utf8'))
 function array(index){
  const a=glb.accessors[index],v=glb.bufferViews[a.bufferView]
  const Type=({5126:Float32Array,5125:Uint32Array,5123:Uint16Array})[a.componentType]
  assert.ok(Type&&!v.byteStride)
  const n=a.count*(a.type==='VEC3'?3:1)
  return new Type(take(28+size+(v.byteOffset||0)+(a.byteOffset||0),n*Type.BYTES_PER_ELEMENT).buffer)
 }
 const faces=[],anchors=new Map()
 try{
  for(const [i,m] of glb.meshes.entries()){
   if(m.name.startsWith('Boundary_plinth_'))for(const p of m.primitives){
    const v=array(p.attributes.POSITION),ind=array(p.indices)
    for(let j=0;j<ind.length;j+=3){
     const a=ind[j]*3,b=ind[j+1]*3,c=ind[j+2]*3
     const x=v[a],y=v[a+1],z=v[a+2]
     const u=v[b]-x,w=v[b+2]-z,s=v[c]-x,t=v[c+2]-z,det=u*t-w*s
     if(abs(det)<.0005)continue
     faces.push({x,y,z,u,w,s,t,det,dy:v[b+1]-y,ey:v[c+1]-y,reach:max(abs(u),abs(s))})
    }
   }
   if(!m.name.startsWith('Rails_'))continue
   const index=m.primitives[0].attributes.POSITION,v=array(index)
   const {min:lo,max:hi}=glb.accessors[index]
   let point
   for(let j=0;j<v.length;j+=3){
    if(v[j+1]>lo[1]+.016||v[j]<-hi[0]+.008||v[j]>-hi[0]+.144)continue
    if(!point||abs(v[j+2])<abs(point[2]))point=v.slice(j,j+3)
   }
   assert.ok(point,'No post base in '+m.name)
   anchors.set(i,point)
  }
 }finally{closeSync(fd)}
 let shallowest=Infinity
 for(const node of glb.nodes){
  const base=anchors.get(node.mesh)
  if(!base)continue
  const [X,Y,Z]=node.translation,[,s,,c]=node.rotation
  const dx=node.scale[0]*base[0],dz=node.scale[2]*base[2]
  const x=X+(1-2*s*s)*dx+2*s*c*dz,z=Z-2*s*c*dx+(1-2*s*s)*dz,y=Y+node.scale[1]*base[1]
  let cap=landHeight(x,z,data)
  for(const q of faces){
   const a=x-q.x
   if(abs(a)>q.reach+.0001)continue
   const b=z-q.z,u=(a*q.t-b*q.s)/q.det,v=(b*q.u-a*q.w)/q.det
   if(min(u,v,1-u-v)<-1e-6)continue
   cap=max(cap,q.y+u*q.dy+v*q.ey)
  }
  if(y>cap-.001)stats.errors.push(['post',x,z,y-cap])
  shallowest=min(shallowest,cap-y)
  stats.panels++
 }
 stats.minimumPostEmbedment=+shallowest.toFixed(4)
}
checkPosts()
const gate=collision({...data,exterior:[],obstacles:[],guards:[],plants:[],water:[],bambooDiscs:[]})
for(const {name,area,points} of data.railings.runs){
 for(let i=1;i<points.length-1;i++){
  // Probe the corner itself as well as each straight span in fence-test.
  stats.turns++
  if(!gate(...project(area,...points[i])))stats.errors.push([name,'corner',i])
 }
}
assert.equal(stats.panels,data.railings.panels)
console.log(JSON.stringify(stats))
assert.deepEqual(stats.errors,[])
