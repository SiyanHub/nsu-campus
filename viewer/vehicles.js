import * as T from 'three'

// Wheels, glazing and metal flake paint use the full geometry at street level.
// One low-resolution body per parked car suffices at aerial pixel sizes.
function silhouette(name,material,count){
 const color=new T.Color(parseInt(name.split('_').at(-1),16))
 const glass=new T.Color(0x344c54),rubber=new T.Color(0x222324)
 const suv=name.startsWith('Cars_Cross')
 const h=suv?1.69:1.5,z=suv?.92:.905
 const rows=[[-2.29,.8,.72],[-2.01,.96,z],[suv?-1.43:-.81,h,.71],[.54,h,.73],[1.28,.86,z],[2.28,.66,.74]]
 const at=([x,y,w])=>[[x,.166,-w],[x,.166,w],[x,.83*Math.min(y,1),w],[x,y,.95*w],[x,y,-.95*w],[x,.83*Math.min(y,1),-w]]
 const pos=[],tint=[]
 const face=(a,b,c,d,k)=>{
  for(const p of [a,b,c,a,c,d]){pos.push(...p);tint.push(k.r,k.g,k.b)}
 }
 const all=rows.map(at)
 for(let i=1;i<rows.length;i++)for(let j=0;j<6;j++){
  const a=all[i-1],b=all[i],k=(j+1)%6
  face(a[j],a[k],b[k],b[j],j===0?rubber:((j===2||j===4)&&i>1&&i<5||j===3&&(i===2||i===4))?glass:color)
 }
 for(const a of [all[0],all.at(-1)])face(a[0],a[1],a[3],a[4],color)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 g.computeVertexNormals()
 return new T.InstancedMesh(g,material,count)
}

export function carBatches(model,scene,mats){
 const variants=new Map(),simple=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 model.updateMatrixWorld(true)
 for(const obj of model.children.slice()){
  const name=obj.userData.auto
  if(!name)continue
  if(!variants.has(name))variants.set(name,{prototype:obj,instances:[],parts:[]})
  variants.get(name).instances.push({center:obj.position,matrix:obj.matrix})
  model.remove(obj)
 }
 for(const [name,v] of variants){
  const {prototype,parts,instances}=v
  prototype.traverse(o=>{
   if(!o.isMesh)return
   const mesh=new T.InstancedMesh(o.geometry,mats.get(o.material.name),instances.length)
   mesh.castShadow=true;parts.push(mesh)
  })
  v.far=silhouette(name,simple,instances.length)
  for(const part of [v.far,...parts]){
   part.receiveShadow=true;part.name=name
   part.instanceMatrix.setUsage(T.DynamicDrawUsage)
   scene.add(part)
  }
 }
 const last=new T.Vector3(1e5,1e5,1e5)
 let overhead=null
 return (cam,plan=false)=>{
  if(last.distanceToSquared(cam.position)<4&&overhead===plan)return
  last.copy(cam.position);overhead=plan
  for(const {instances,parts,far} of variants.values()){
   let n=0,m=0
   for(const {center,matrix} of instances){
    if(plan||last.distanceToSquared(center)>84*84){far.setMatrixAt(m++,matrix);continue}
    for(const o of parts)o.setMatrixAt(n,matrix)
    n++
   }
   for(const b of [...parts,far]){
    b.count=b===far?m:n
    b.visible=b.count>0
    if(b.visible){b.instanceMatrix.needsUpdate=true;b.computeBoundingSphere()}
   }
  }
 }
}
