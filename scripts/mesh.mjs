import {openBuild,exportFile} from './release-mode.mjs'
import {profile,landHeight,lawnRelief,westRelief} from '../viewer/grade.js'
import {readFileSync,writeFileSync} from 'node:fs'
import {exposure,daylightFor} from './daylight.mjs'
import {styles,keys,assign,xy,fileData,stoneMap} from './surfaces.mjs'
import {ShapeUtils,Vector2} from 'three'
import {grid,project} from './plan.mjs'
// Low-frequency chromatic variation is baked into standalone mesh colours.
const sample=readFileSync('sources/lawn-index.bin')
const canopyIndex=JSON.parse(readFileSync('sources/lawn-index.json','utf8'))
const [startU,startV]=canopyIndex.origin,[sampleH,sampleW]=canopyIndex.shape
function lawnTint(x,z,base){
 const a=x-grid.M.x,b=z-grid.M.z
 const u=round(grid.M.u+2*(a*meta.knoll.cos+b*meta.knoll.sin))-startU
 const v=round(grid.M.v+2*(b*meta.knoll.cos-a*meta.knoll.sin))-startV
 if(u<0||v<0||u>=sampleW||v>=sampleH)return base
 const n=sample[u+v*sampleW]
 if(!n)return base
 const k=n/255
 return (round(216-53*k)<<16)|(round(193+54*k)<<8)|round(136+11*k)
}
export const dem=JSON.parse(readFileSync('sources/terrain.json'))
export const meta={canopyIndex,plane:dem.plane,profile,grid,foot:[],obstacles:[],water:[],items:[],paths:[],control:[],boundaries:[],plants:[],links:[]}
export const {cos,sin,sqrt,PI,abs,min,max,round,hypot}=Math
const [cx,cz]=project('M',lawnRelief.u,lawnRelief.v),ang=grid.M.a*Math.PI/180
meta.knoll={x:cx,z:cz,cos:Math.cos(ang),sin:Math.sin(ang),rx:lawnRelief.ru*.5,rz:lawnRelief.rv*.5,rise:lawnRelief.rise,u:lawnRelief.u,v:lawnRelief.v,lobes:lawnRelief.lobes,bank:lawnRelief.bank,channel:true,estimated:true}
const [wx,wz]=project('M',westRelief.u,westRelief.v),angleWest=ang+westRelief.rotation*PI/180
meta.westRise={x:wx,z:wz,cos:Math.cos(angleWest),sin:Math.sin(angleWest),rx:westRelief.ru*.5,rz:westRelief.rv*.5,rise:westRelief.rise,shape:westRelief.shape,estimated:true}
let seed=2379939
// Start independent layout passes at a repeatable location. A change in the
// number of window panes must not move the trees, paths or lamps elsewhere.
export function beginPlanting(){seed=922180869}
export const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
export const mix=(a,b,t)=>a+(b-a)*t
export const tone=(c,k)=>[16,8,0].reduce((v,n)=>v*256+min(255,round((c>>n&255)*k)),0)
export const plane=(x,z)=>landHeight(x,z,meta)
export let area='M',K=.5
let pivot=null
export function use(k){area=k;K=grid[k].k;pivot=null}
export function rotateGrid(u,v,angle){
 const r=angle*PI/180
 pivot={u,v,c:cos(r),s:sin(r)}
}
export const loc=(u,v)=>{
 if(!pivot)return project(area,u,v)
 const a=u-pivot.u,b=v-pivot.v
 return project(area,pivot.u+a*pivot.c-b*pivot.s,pivot.v+a*pivot.s+b*pivot.c)
}
export const ground=(u,v)=>plane(...loc(u,v))
export function p(u,v,h){const [x,z]=loc(u,v);return [x,h,z]}
function onGround(x,z,h){
 const point=[x,plane(x,z)+h,z]
 point.groundOffset=h
 return point
}
export function g(u,v,h=0){const [x,z]=loc(u,v);return onGround(x,z,h)}
export const rect=(x,z,r,b)=>[[x,z],[r,z],[r,b],[x,b]]
export const ellipse=(x,z,w,d,n=32,a=0,l=2*PI)=>Array.from({length:n},(_,i)=>[x+cos(a+l*i/n)*w,z+sin(a+l*i/n)*d])
export const bbox=pts=>[min(...pts.map(p=>p[0])),min(...pts.map(p=>p[1])),max(...pts.map(p=>p[0])),max(...pts.map(p=>p[1]))]
export function inPoly(x,z,pts){
 let r=false
 for(let i=0,j=pts.length-1;i<pts.length;j=i++){
 const [a,b]=pts[i],[c,d]=pts[j]
 if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)r=!r
 }
 return r
}
export function smooth(pts,n=2,closed=true){
 while(n-->0){
 const r=closed?[]:[pts[0]]
 for(let i=0;i<pts.length-(closed?0:1);i++){
 const [x,y]=pts[i],[u,v]=pts[(i+1)%pts.length]
 r.push([mix(x,u,.25),mix(y,v,.25)],[mix(x,u,.75),mix(y,v,.75)])
 }
 if(!closed)r.push(pts.at(-1));pts=r
 }
 return pts
}
// Indexed faces use local east / up / south, with outward normals and linear glTF colours.
import {surfaces,tangents} from './pbr.mjs'
let m
const gltf={asset:{version:'2.0',generator:'Qingcheng | NSU reconstruction, approximate geometry',copyright:'Map geometry © OpenStreetMap contributors, ODbL · CBMF Zheng et al. CC BY 4.0 · Contains modified Copernicus DEM data · School plan reference nsu.edu.cn'},scenes:[{nodes:[],name:'Chengdu_Neusoft_University'}],scene:0,nodes:[],meshes:[],accessors:[],bufferViews:[],buffers:[],materials:['Campus','Water','Backdrop','Ground'].map((name,i)=>({name,pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:i==1?.1:0,roughnessFactor:i==1?.22:.9},doubleSided:true}))}
let offset=0,buffers=[],faces=0
const lut=Array.from({length:256},(_,v)=>Math.round(255*(v<=10?v/3294.6:((v/255+.055)/1.055)**2.4)))
function align(data,pad=0){const k=(4-data.length%4)%4;return k?Buffer.concat([data,Buffer.alloc(k,pad)]):data}
function attr(data,componentType,type,target,options={}){
 const bytes=Buffer.from(data.buffer,data.byteOffset,data.byteLength),b=align(bytes)
 const bufferView=gltf.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.length,target})-1
 offset+=b.length;buffers.push(b)
 return gltf.accessors.push({bufferView,componentType,count:data.length/({VEC2:2,VEC3:3,VEC4:4,SCALAR:1}[type]),type,...options})-1
}
function materials(){
 gltf.asset.copyright+=' · Surface textures Poly Haven (CC0) · Tree maps Daniel Greenheck (MIT)'
 if(!openBuild)gltf.asset.copyright+=' · Reference photographs © Chengdu Neusoft University nsu.edu.cn (private study)'
 gltf.asset.copyright+=' · Trees reference Meta/WRI CHMv2, imagery © 2016 Vantor (CC BY 4.0)'
 const channel=(name,file)=>{
  const bytes=fileData(file),b=align(bytes)
  const id=gltf.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.length})-1
  offset+=b.length;buffers.push(b)
  const source=gltf.images.push({name,bufferView:id,mimeType:bytes[0]===137?'image/png':'image/jpeg'})-1
  return gltf.textures.push({source,sampler:0})-1
 }
 gltf.images=[];gltf.samplers=[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}];gltf.textures=[]
 for(const name of keys.slice(4)){
 const [src]=styles[name],leaf=name.startsWith('Leaf')
 const def={name,doubleSided:true,pbrMetallicRoughness:{metallicFactor:name==='Glass'?.46:0,roughnessFactor:name==='Glass'?.15:.91}}
 if(name==='RoadPaint')Object.assign(def.pbrMetallicRoughness,{metallicFactor:.29,roughnessFactor:.23})
 if(name==='AutoWindow')Object.assign(def.pbrMetallicRoughness,{metallicFactor:.58,roughnessFactor:.092})
 if(['Steel','Brass'].includes(name))Object.assign(def.pbrMetallicRoughness,{metallicFactor:.78,roughnessFactor:.22})
 if(src){
 const bytes=fileData(src),b=align(bytes),id=gltf.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.length})-1
 offset+=b.length;buffers.push(b)
 const source=gltf.images.push({name,bufferView:id,mimeType:bytes[0]===137?'image/png':'image/jpeg'})-1
 const index=gltf.textures.push({source,sampler:0})-1
 def.pbrMetallicRoughness.baseColorTexture={index}
 if(leaf){def.alphaMode='MASK';def.alphaCutoff=.29}
 }
 if(surfaces[name]){
  const [stem,scale,strength]=surfaces[name]
  const generated=name==='Rubble'||name==='Granite'
  const input=(layer,suffix)=>generated?()=>stoneMap(name==='Rubble',layer):stem+suffix+'_1k.jpg'
  const index=channel(name+'_ARM',input(2,'_arm'))
  def.normalTexture={index:channel(name+'_Normal',input(1,'_nor_gl')),scale}
  def.occlusionTexture={index,strength}
  def.pbrMetallicRoughness.metallicRoughnessTexture={index}
  def.pbrMetallicRoughness.roughnessFactor=.94
 }
 if(name==='Skylight'){
  def.alphaMode='BLEND'
  Object.assign(def.pbrMetallicRoughness,{baseColorFactor:[1,1,1,.22],roughnessFactor:.26})
 }
 gltf.materials.push(def)
 }
}
function flush(){
 if(!m?.pos.length)return
 const {name,pos,col,norm,lo,hi,extras,instances}=m
 const pp=new Float32Array(pos),nn=new Float32Array(norm),cc=new Uint8Array(col)
 if(m.daylight)exposure(m,pp,nn,cc)
 const POSITION=attr(pp,5126,'VEC3',34962,{min:lo.map(Math.fround),max:hi.map(Math.fround)})
 const NORMAL=attr(nn,5126,'VEC3',34962)
 const COLOR_0=attr(cc,5121,'VEC4',34962,{normalized:true})
 const small=pos.length/3<65535
 let TEXCOORD_0,TANGENT,primitives=[]
 for(const [material,ind] of m.indices){
 const attributes={POSITION,NORMAL,COLOR_0}
 if(styles[keys[material]][0]){
 TEXCOORD_0??=attr(new Float32Array(m.uv),5126,'VEC2',34962)
 attributes.TEXCOORD_0=TEXCOORD_0
 if(surfaces[keys[material]]){
  TANGENT??=attr(tangents(m),5126,'VEC4',34962)
  attributes.TANGENT=TANGENT
 }
 }
 const indices=attr(small?new Uint16Array(ind):new Uint32Array(ind),small?5123:5125,'SCALAR',34963)
 primitives.push({attributes,indices,material})
 faces+=ind.length/3
 }
 let mesh=gltf.meshes.push({name,primitives})-1
 if(instances){
 // Ordinary glTF nodes share the same geometry, no proprietary instancing extension needed.
 for(const {translation,rotation,scale} of instances)gltf.scenes[0].nodes.push(gltf.nodes.push({mesh,translation,rotation,scale,extras:extras.rail?{rail:name}:extras.auto?{auto:name}:{species:name}})-1)
 }else gltf.scenes[0].nodes.push(gltf.nodes.push({name,mesh,extras})-1)
 m=null
}
export function group(name,material=0,extras={},instances=null){
 flush()
 m={name,material,extras,instances,daylight:!instances&&daylightFor(name),indices:new Map(),uv:[],pos:[],norm:[],col:[],lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity]}
}
// Clip every ground and road triangle to the same grade changes. Without this
// split a long road chord could float above terrain or a lawn could hide paving.
function splitGrade(pts,col){
 const f=v=>v[0]*meta.plane[1]+v[2]*meta.plane[2]
 const lo=min(...pts.map(f)),hi=max(...pts.map(f))
 const marks=profile.map(q=>q[0]).filter(q=>q>lo+1e-7&&q<hi-1e-7)
 if(!marks.length)return false
 let pieces=[pts]
 for(const level of marks){
  let next=[]
  for(const part of pieces){
   let a=[],b=[]
   part.forEach((p,i)=>{
    const q=part[(i+1)%part.length],u=f(p)-level,v=f(q)-level
    if(u<=1e-9)a.push(p)
    if(u>=-1e-9)b.push(p)
    if(u*v<0){
     const k=u/(u-v)
     const t=onGround(mix(p[0],q[0],k),mix(p[2],q[2],k),mix(p.groundOffset,q.groundOffset,k))
     a.push(t);b.push(t)
    }
   })
   if(a.length>=3)next.push(a);if(b.length>=3)next.push(b)
  }
  pieces=next
 }
 for(const part of pieces)for(let i=1;i<part.length-1;i++)face([...part[0]],[...part[i]],[...part[i+1]],col)
 return true
}
function subdivide(a,b,c,d,col,custom){
 // Long flat walls have too few vertices for the falloff under a roof.
 // Split only unwarped quads with generated UVs, not measured photo patches.
 const u=(b[0]-a[0])**2+(b[1]-a[1])**2+(b[2]-a[2])**2
 const v=(d[0]-a[0])**2+(d[1]-a[1])**2+(d[2]-a[2])**2
 if(min(u,v)<1.86||max(u,v)<24||u*v<130)return false
 if(abs(a[0]+c[0]-b[0]-d[0])+abs(a[1]+c[1]-b[1]-d[1])+abs(a[2]+c[2]-b[2]-d[2])>.001)return false
 const nx=min(30,Math.ceil(sqrt(u)/3.86)),ny=min(30,Math.ceil(sqrt(v)/3.86))
 const pt=(i,j)=>[0,1,2].map(k=>a[k]+(b[k]-a[k])*i/nx+(d[k]-a[k])*j/ny)
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)
   face(pt(i,j),pt(i+1,j),pt(i+1,j+1),col,pt(i,j+1),custom,true)
 return true
}
export function face(a,b,c,col,d,custom,sub=false){
 if(!sub&&m.daylight&&d&&!custom?.uv&&!custom?.norm&&!custom?.tints&&a.groundOffset===undefined&&subdivide(a,b,c,d,col,custom))return
 if(!custom&&a.groundOffset!==undefined&&b.groundOffset!==undefined&&c.groundOffset!==undefined&&(!d||d.groundOffset!==undefined)&&splitGrade(d?[a,b,c,d]:[a,b,c],col))return
 let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
 let nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u,L=sqrt(nx*nx+ny*ny+nz*nz)
 if(L<1e-7)return
 if(!Number.isFinite(L)||!Number.isFinite(col))throw new Error('bad prim '+m.name)
 nx/=L;ny/=L;nz/=L
 const i=m.pos.length/3
 const [mat,base]=custom?[custom.mat,col]:assign(m.name,m.material,col,nx,ny,nz)
 if(openBuild&&keys[mat]?.startsWith('Nsu'))throw Error('Photo projection detected in '+m.name+': '+keys[mat])
 if(!m.indices.has(mat))m.indices.set(mat,[])
 const indices=m.indices.get(mat);let id=0
 for(const q of d?[a,b,c,d]:[a,b,c]){
 for(let k=0;k<3;k++){m.lo[k]=min(m.lo[k],q[k]);m.hi[k]=max(m.hi[k],q[k])}
 m.pos.push(...q)
 if(custom?.norm)m.norm.push(...custom.norm[id])
 else if(m.name==='Land'&&ny>.35){
  // A continuous field of normals keeps grazing light smooth across triangle edges.
  const [x,_,z]=q
  const sx=plane(x-.08,z)-plane(x+.08,z),sz=plane(x,z-.08)-plane(x,z+.08),l=hypot(sx,.16,sz)
  m.norm.push(sx/l,.16/l,sz/l)
 }else m.norm.push(nx,ny,nz)
 const t=custom?.tints?.[id]??(m.name==='Land'?lawnTint(q[0],q[2],base):base)
 m.col.push(lut[t>>16&255],lut[t>>8&255],lut[t&255],255)
 m.uv.push(...(custom?.uv?.[id]||xy(mat,q,nx,ny,nz)));id++
 }
 indices.push(i,i+1,i+2);if(d)indices.push(i,i+2,i+3)
}
export const quad=(a,b,c,d,col)=>face(a,b,c,col,d)
export function flat(pts,col,h=.025,level=null){
 const v=pts.map(([x,z])=>new Vector2(x,z))
 const tr=ShapeUtils.triangulateShape(v,[])
 const a=pts.map(([x,z])=>level===null?g(x,z,h):p(x,z,level+h))
 for(const [i,j,k] of tr)face(a[i],a[k],a[j],col)
}
export function pad(x,z,r,b,col,h=.03){
 quad(g(x,z,h),g(x,b,h),g(r,b,h),g(r,z,h),col)
}
export function band(pts,h0,h1,col,top=true){
 const a=pts.map(([x,z])=>p(x,z,h0)),b=pts.map(([x,z])=>p(x,z,h1))
 // Positive signed area in the XZ plane
 for(let i=0;i<pts.length;i++){let j=(i+1)%a.length;quad(a[i],b[i],b[j],a[j],col)}
 if(top)flat(pts,col,0,h1)
}
export function box(x,z,r,b,h0,h1,col,cap=true){
 const a=p(x,z,h0),d=p(r,z,h0),e=p(r,b,h0),f=p(x,b,h0)
 const A=p(x,z,h1),D=p(r,z,h1),E=p(r,b,h1),F=p(x,b,h1)
 quad(a,A,D,d,col);quad(d,D,E,e,col);quad(e,E,F,f,col);quad(f,F,A,a,col)
 if(cap){quad(A,F,E,D,col);quad(a,d,e,f,col)}
}
export function post(x,z,w,y,t,col,n=8,r=w){
 const a=ellipse(x,z,w,w,n).map(pt=>p(...pt,y)),b=ellipse(x,z,r,r,n).map(pt=>p(...pt,t))
 for(let i=0;i<n;i++){const j=(i+1)%n
 if(r===0)face(a[i],b[i],a[j],col)
 else{quad(a[i],b[i],b[j],a[j],col);if(i>0&&i<n-1)face(b[0],b[j],b[i],col)}
 }
}
export function line(pts,width,col,h=.055,closed=false){
 // Mitered ribbon on the same slope as the model.
 const l=pts.length
 const n=(i)=>{let [a,b]=pts[(i+l)%l],[c,d]=pts[(i+1)%l],k=hypot(a-c,b-d)||1;return [(b-d)/k,(c-a)/k]}
 let edges=pts.map(([x,z],i)=>{
 let [a,b]=n(i-1),[c,d]=n(i)
 if(!i&&!closed){a=c;b=d}
 if(i===l-1&&!closed){c=a;d=b}
 let k=width/2/max(.35,1+a*c+b*d),dx=k*(a+c),dz=k*(b+d)
 return [g(x+dx,z+dz,h),g(x-dx,z-dz,h)]
 })
 for(let i=0;i<l-(closed?0:1);i++){
 let [a,b]=edges[i],[c,d]=edges[(i+1)%l]
 const s=meta.knoll,r=s.rx+2
 if(max(a[0],c[0])<s.x-r||min(a[0],c[0])>s.x+r||max(a[2],c[2])<s.z-r||min(a[2],c[2])>s.z+r){
  quad(a,c,d,b,col);continue
 }
 const n=max(1,Math.ceil(hypot(a[0]-c[0],a[2]-c[2])/1.25))
 const on=(u,v,t)=>onGround(mix(u[0],v[0],t),mix(u[2],v[2],t),h)
 for(let j=0;j<n;j++)quad(on(a,c,j/n),on(a,c,(j+1)/n),on(b,d,(j+1)/n),on(b,d,j/n),col)
 }
}
export function finish(){
 flush();m=null;materials()
 if(openBuild){
  const map=new Map(),visible=[]
  for(const [i,material]of gltf.materials.entries()){
   if(material.name.startsWith('Nsu'))continue
   map.set(i,visible.length);visible.push(material)
  }
  for(const mesh of gltf.meshes)for(const p of mesh.primitives){
   if(!map.has(p.material))throw Error('Private material used in '+mesh.name)
   p.material=map.get(p.material)
  }
  gltf.materials=visible
 }
 gltf.buffers.push({byteLength:offset})
 const json=align(Buffer.from(JSON.stringify(gltf)),32),head=Buffer.alloc(20),bin=Buffer.alloc(8)
 head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(28+json.length+offset,8);head.writeUInt32LE(json.length,12);head.write('JSON',16)
 bin.writeUInt32LE(offset);bin.write('BIN\0',4)
 const out=Buffer.concat([head,json,bin,...buffers])
 writeFileSync(exportFile('NSU.glb'),out)
 console.log(gltf.meshes.length,'meshes',faces,'triangles',out.length,'bytes')
 return out
}
