import {landHeight} from './grade.js'
import * as T from 'three'
const w=2432,h=3328,S=2
const canvas=()=>{let c=document.createElement('canvas');c.width=w;c.height=h;let k=c.getContext('2d',{willReadFrequently:true});k.setTransform(S,0,0,S,640*S,640*S);return k}
function path(k,pts){
 k.beginPath();for(const q of pts)k.lineTo(q[0],q[1]);k.closePath()
}
export function landscape(model,plants,data){
 const occ=canvas(),lawn=canvas()
 for(let c of [occ,lawn]){
 c.fillStyle='white';c.fillRect(-640,-640,w/S,h/S);c.fillStyle='#101010'
 }
 const walls=[...data.obstacles.map(v=>v.pts),...(data.perimeterSolids||[]),...data.exterior]
 for(const q of [...walls,...data.water]){
 path(lawn,q);lawn.fill()
 }
 // Project the actual paving triangles onto a grass exclusion mask. This covers forecourts,
 // paths and sport surfaces and also works where different paths intersect.
 for(const root of model.children){
 if(!/^(Gate_approach_|Roads_|Kerbs|South_boulevard|Park_courtyard|Connecting_|Stadium|Lake_|Courts_|Pool|Stands|[A-F]\d+$)/.test(root.name))continue
 root.traverse(mesh=>{
 if(!mesh.isMesh)return
 const g=mesh.geometry,ind=g.index.array,p=g.attributes.position.array
 const pos=i=>[p[i*3],p[i*3+2]]
 const ground=i=>p[3*i+1]-landHeight(p[3*i],p[3*i+2],data)
 for(let i=0;i<ind.length;i+=3){
 if(ground(ind[i])>.24||ground(ind[i+1])>.24||ground(ind[i+2])>.24)continue
 path(lawn,[pos(ind[i]),pos(ind[i+1]),pos(ind[i+2])])
 lawn.fill();lawn.strokeStyle='#101010';lawn.lineWidth=.17;lawn.stroke()
 }
 })
 }
 for(const q of walls){
 path(occ,q)
 for(const [width,alpha] of [[19,.033],[11,.065],[6,.102],[3,.14],[1.35,.23]]){
 occ.strokeStyle='rgba(40,29,19,'+alpha+')';occ.lineWidth=width;occ.lineJoin='round';occ.stroke()
 }
 occ.fillStyle='#848484';occ.fill()
 }
 function shade(x,z,r,a,edge=.48){
 const grad=occ.createRadialGradient(x,z,0,x,z,r)
 grad.addColorStop(0,'rgba(16,11,9,'+a+')')
 grad.addColorStop(edge,'rgba(21,17,13,'+a*.48+')');grad.addColorStop(1,'rgba(12,9,6,0)')
 occ.fillStyle=grad;occ.fillRect(x-r,z-r,r*2,r*2)
 }
 for(let [x,z,r,h]of plants){
 shade(x,z,r*(h>2?1.4:1.23),h>2?.46:.8)
 if(h>2){shade(x,z,1.1,.83,.26);lawn.fillRect(x-.25,z-.25,.5,.5)}
 }
 for(const [x,z] of data.plants)shade(x,z,.6,.55)
 const mask=lawn.getImageData(0,0,w,h).data,ao=occ.getImageData(0,0,w,h).data
 // R ground AO, G walk/plant exclusion, B green-red relative to the annual
 // reference and A local soil exposure. No perspective photograph is displayed.
 const out=new Uint8Array(w*h*4)
 for(let i=0;i<w*h*4;i+=4){out[i]=ao[i];out[i+1]=mask[i];out[i+2]=128}
 const src=atob(document.getElementById('lawnStats').textContent.trim())
 const {origin:[u,v],shape:[rows,cols]}=data.canopyIndex
 const G=data.grid.M,t=G.a*Math.PI/180,dx=Math.cos(t),dz=Math.sin(t)
 if(src.length!==cols*rows)throw Error('草地测色网格尺寸不符')
 // Pull one value for every cell of the north-up texture. Pushing each
 // rotated sample left small unpainted gaps on the hills and duplicated
 // other samples. Zero readings are excluded rather than mixed into grass.
 const X0=(G.x+640)*S,Z0=(G.z+640)*S
 const limits=[[0,0],[cols,0],[0,rows],[cols,rows]].map(([i,j])=>{
  const a=u+i-G.u,b=v+j-G.v
  return [X0+dx*a-dz*b,Z0+dz*a+dx*b]
 })
 const edge=(k,dir)=>Math[dir](...limits.map(p=>p[k]))
 const left=Math.max(0,Math.floor(edge(0,'min'))-1),right=Math.min(w,Math.ceil(edge(0,'max'))+1)
 const top=Math.max(0,Math.floor(edge(1,'min'))-1),bottom=Math.min(h,Math.ceil(edge(1,'max'))+1)
 for(let Z=top;Z<bottom;Z++)for(let X=left;X<right;X++){
  const east=X+.5-X0,south=Z+.5-Z0
  const a=dx*east+dz*south+G.u-u,b=dx*south-dz*east+G.v-v
  const i=Math.floor(a),j=Math.floor(b)
  if(i<0||j<0||i>=cols-1||j>=rows-1)continue
  const s=a-i,t=b-j,base=j*cols+i
  const lo=src.charCodeAt(base)||128,lr=src.charCodeAt(base+1)||128
  const hi=src.charCodeAt(base+cols)||128,hr=src.charCodeAt(base+cols+1)||128
  out[4*(X+w*Z)+2]=Math.round((lo+(lr-lo)*s)*(1-t)+(hi+(hr-hi)*s)*t)
 }
 const exposed=(x,z,r,power,exclude)=>{
  const U=(x+640)*S,V=(z+640)*S
  for(let j=Math.floor(V-r*S);j<=V+r*S;j++){
   for(let i=Math.floor(U-r*S);i<=U+r*S;i++){
    if(j<0||i<0||i>=w||j>=h)continue
    const q=4*(i+w*j),l=Math.hypot(i+.5-U,j+.5-V)/S,a=Math.max(0,1-l/r)
    const bare=Math.min(1,power*a*a*(3.-2.*a))
    out[q+3]=Math.max(out[q+3],Math.round(255*bare))
    if(l<exclude)out[q+1]=0
   }
  }
 }
 // Grass between the paired stones is kept short. At the road junctions
 // the paving mask still prevents stray blades growing through the tarmac.
 const trail=data.paths[data.crossLawn?.routeIndex]?.[1]||[]
 for(let i=1;i<trail.length;i++){
  const [x,z]=trail[i-1],[u,v]=trail[i]
  const n=Math.max(1,Math.ceil(Math.hypot(x-u,z-v)*3.25))
  for(let k=0;k<n;k++)exposed(x+(u-x)*k/n,z+(v-z)*k/n,1.32,.571,0)
 }
 for(const [x,z,r] of data.bambooDiscs||[])exposed(x,z,r+1.45,1.45,r+.02)
 for(const [x,z,r,h] of plants)if(h>=3)exposed(x,z,.64+Math.min(r*.28,1.72),.65,.34)
 for(const a of data.obstacles)if(a.id==='Lawn_metal_tree')for(let [x,z] of a.pts)exposed(x,z,1.26,.94,.08)
 const map=new T.DataTexture(out,w,h,T.RGBAFormat)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true
 return map
}
// Short tufted blades are drawn only near the walking camera. The lawn below has its own material.
export function lawnGrass(scene,data,mask,style){
 let v=[],c=[],ind=[],tuft=[],seed=89241
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const green=new T.Color()
 for(let i=0;i<46600;i++){
 const x=rand()*32-16,z=rand()*32-16

 for(let k=0;k<5;k++){
 let u=x+(rand()-.5)*.105,s=z+(rand()-.5)*.105
 const y=0 // Store a relative blade height. The GPU plants each root at its current world point.
 const a=rand()*6.283,width=rand()*.006+.0031,dx=Math.cos(a)*width,dz=Math.sin(a)*width
 const height=.052+rand()*.074,length=height*(rand()*.73+.16)
 const n=v.length/3;tuft.push(x,z,x,z,x,z)
 v.push(u-dx,y,s-dz,u+dx,y,s+dz,u+Math.sin(a)*length,y+height,s-Math.cos(a)*length)
 green.setRGB(.043+rand()*.071,.141+rand()*.125,.019+rand()*.031)
 c.push(...green.toArray(),...green.toArray(),...green.multiplyScalar(1.38).toArray())
 ind.push(n,n+2,n+1)
 }
 }
 const geom=new T.BufferGeometry();geom.setIndex(ind)
 geom.setAttribute('position',new T.Float32BufferAttribute(v,3));geom.setAttribute('rootXZ',new T.Float32BufferAttribute(tuft,2));geom.setAttribute('color',new T.Float32BufferAttribute(c,3))
 const normals=new Float32Array(v.length)
 for(let i=1;i<v.length;i+=3)normals[i]=1
 geom.setAttribute('normal',new T.BufferAttribute(normals,3))
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 style(mat,'Blades')
 const obj=new T.Mesh(geom,mat)
 obj.receiveShadow=true;obj.frustumCulled=false;scene.add(obj)
 return (x,z,show)=>{
 obj.visible=show
 obj.position.set(0,0,0)
 }
}
