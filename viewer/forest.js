import * as T from 'three'
import {bake,canopyMaterial,detailMaterial,stencil} from './forest-atlas.js'

// A spatial cell never mixes trees on opposite sides of the campus. Three
// culls these bounds for each camera, including mirrors and shadow cameras.
function cells(records,spacing){
 const groups=new Map()
 for(const p of records){
  const key=Math.floor(p.x/spacing)+','+Math.floor(p.z/spacing)
  const v=groups.get(key)
  if(v)v.push(p)
  else groups.set(key,[p])
 }
 return [...groups.values()]
}

// Share the vertex buffers and instance poses across bark, twigs and leaves.
// The only additional attribute is crown centre + transition distance, or
// atlas offset + crown plane + distance for the lower-detail batches.
function groupGeometry(g,tree){
 const geometry=new T.BufferGeometry()
 geometry.index=g.index
 for(const key in g.attributes)geometry.setAttribute(key,g.attributes[key])
 geometry.setAttribute('tree',tree)
 return geometry
}
function setBounds(mesh,box){
 mesh.boundingBox=box
 mesh.boundingSphere=box.getBoundingSphere(new T.Sphere())
 mesh.matrixAutoUpdate=false
}
function profileBatches(scene,cohorts,material,geometry,depth,compact){
 const groups=[]
 const m=new T.Matrix4(),v=new T.Vector3()
 for(const points of cohorts){
  const tree=new T.InstancedBufferAttribute(new Float32Array(points.length*4),4)
  const mesh=new T.InstancedMesh(groupGeometry(geometry,tree),material,points.length)
  const box=new T.Box3()
  mesh.castShadow=!!depth
  mesh.renderOrder=depth?2:3
  mesh.name=depth?'Canopy_profiles':'CHM_context'
  if(depth){
   mesh.customDepthMaterial=depth
   mesh.detailedProfiles=mesh.geometry
   mesh.distantProfiles=groupGeometry(compact,tree)
  }
  for(const [j,p] of points.entries()){
   const {kind,matrix,tint,centre,range}=p
   m.copy(matrix).scale(v.setScalar(kind.size));m.setPosition(centre)
   mesh.setMatrixAt(j,m);mesh.setColorAt(j,tint)
   tree.setXYZW(j,...kind.uv,.232*kind.height/kind.size,range)
   box.union(p.bounds)
  }
  setBounds(mesh,box)
  groups.push(mesh);scene.add(mesh)
 }
 return groups
}
function detailBatches(group){
 const {kind,points}=group
 const tree=new T.InstancedBufferAttribute(new Float32Array(points.length*4),4)
 const batches=kind.near.map(({geometry,material})=>{
  const mesh=new T.InstancedMesh(groupGeometry(geometry,tree),material,points.length)
  mesh.castShadow=mesh.receiveShadow=true;mesh.name=kind.name
  setBounds(mesh,group.bounds)
  return mesh
 })
 const primary=batches[0]
 primary.instanceColor=new T.InstancedBufferAttribute(new Float32Array(points.length*3),3)
 for(const mesh of batches){
  mesh.instanceColor=primary.instanceColor
  mesh.instanceMatrix=primary.instanceMatrix
 }
 group.instances=tree
 group.batches=batches
}
function inRange(group,centre,scale){
 if(group.active||group.bounds.distanceToPoint(centre)<group.range*scale+2){
  if(!group.batches)detailBatches(group)
  const main=group.batches[0],tree=group.instances
  let changed=false,count=0
  const live=group.live
  for(const p of group.points){
   const r=p.range*scale+1.25
   if(!scale||centre.distanceToSquared(p.centre)>r*r)continue
   if(group.last[count]!==p){
    group.last[count]=p
    main.setMatrixAt(count,p.matrix);main.setColorAt(count,p.tint)
    tree.setXYZW(count,p.centre.x,p.centre.y,p.centre.z,p.range)
    changed=true
   }
   count++
  }
  if(changed){
   main.instanceColor.needsUpdate=true;main.instanceMatrix.needsUpdate=true;tree.needsUpdate=true
  }
  if(count&&(changed||count!==group.active)){
   live.makeEmpty()
   for(let j=0;j<count;j++)live.union(group.last[j].bounds)
   for(const mesh of group.batches){
    mesh.count=count
    mesh.boundingBox=live
    live.getBoundingSphere(mesh.boundingSphere)
   }
  }
  return count
 }
 return 0
}
function plant(kind,matrix,tint,range){
 const {x,z}=new T.Vector3().setFromMatrixPosition(matrix)
 const centre=new T.Vector3(0,kind.height*.5,0).applyMatrix4(matrix)
 const bounds=kind.bounds.clone().applyMatrix4(matrix)
 return {kind,matrix,tint,range,centre,x,z,bounds}
}

export function forest(renderer,model,scene,materials){
 const classes=new Map(),points=[],instances=[],mats=new Map()
 const eye={value:new T.Vector4(0,0,0,0)}
 model.updateMatrixWorld(true)
 for(const obj of model.children.slice()){
  const name=obj.userData.species
  if(!name)continue
  let kind=classes.get(name)
  if(!kind){
   const near=[],bounds=new T.Box3()
   obj.traverse(o=>{
    if(!o.isMesh)return
    o.geometry.computeBoundingBox()
    bounds.union(o.geometry.boundingBox)
    const key=o.material.name
    if(!mats.has(key))mats.set(key,detailMaterial(materials.get(key),eye))
    near.push({geometry:o.geometry,material:mats.get(key)})
   })
   const height=bounds.max.y,size=Math.max(height*1.08,2.14*Math.max(-bounds.min.x,-bounds.min.z,bounds.max.x,bounds.max.z))
   kind={name,height,size,bounds,near,instances:[]}
   classes.set(name,kind)
  }
  const {x,z}=obj.position
  const hue=Math.sin(732.24*x+793.74*z),light=.928+.139*Math.sin(53.326*x+73.8*z)
  const tint=new T.Color().setRGB((1.039+hue*.154)*light,light,(.979-hue*.115)*light)
  const height=kind.height*obj.scale.y
  points.push([x,z,kind.size*obj.scale.x*.4,height])
  const landmark=/GateTree|Willow|BankPine|LeanPine|BankShade/.test(name)
  const range=landmark?Math.min(104,Math.max(80,9*height)):
   Math.max(kind.height<2?18:36,Math.min(82,7.2*height))
  const p=plant(kind,obj.matrix,tint,range)
  instances.push(p);kind.instances.push(p)
  model.remove(obj)
 }
 const sheet=bake(renderer,classes)
 const profile=canopyMaterial(sheet,eye),shadow=canopyMaterial(sheet,eye,true)
 const compact=stencil(sheet,true)
 const far=profileBatches(scene,cells(instances,314),profile,stencil(sheet),shadow,compact)
 const groups=[]
 for(const kind of classes.values()){
  const spacing=kind.height<2?33:kind.instances.length>120?60:123
  for(const pts of cells(kind.instances,spacing)){
   const bounds=new T.Box3()
   let range=0
   for(const p of pts){bounds.union(p.bounds);range=Math.max(range,p.range)}
   groups.push({kind,points:pts,bounds,range,active:0,last:[],live:new T.Box3()})
  }
 }
 const anchor=new T.Vector3(0,-1e5,0)
 let prev=-1
 function update(cam,plan,detail=1){
  // Keep detail through changes in eye height and zoom. A capture without
  // a perspective fov (CubeCamera) still uses full walk detail.
  const magnification=cam.isPerspectiveCamera?Math.min(1.46,Math.max(.86,.52/Math.tan(cam.fov*Math.PI/360))):1
  const scale=plan?0:magnification*(Number.isFinite(detail)?Math.min(1.35,Math.max(.65,detail)):1)
  const p=cam.position
  eye.value.set(p.x,p.y,p.z,scale)
  if(scale===prev&&(!scale||p.distanceToSquared(anchor)<.81))return
  anchor.copy(p);prev=scale
  for(const mesh of far){
   const close=scale&&mesh.boundingBox.distanceToPoint(p)<176*scale+1.25
   mesh.geometry=close?mesh.detailedProfiles:mesh.distantProfiles
  }
  for(const group of groups){
   const count=inRange(group,p,scale)
   if(count&&!group.active)scene.add(...group.batches)
   else if(!count&&group.active)scene.remove(...group.batches)
   group.active=count
  }
 }
 let context=[]
 function outside(poses,air){
  const extra=[]
  for(const [name,x,y,z,h] of poses){
   const kind=classes.get('Plant_'+name)
   if(!kind)continue
   const a=.331*x+.327*z,b=Math.cos(a),s=Math.sin(a),k=h/kind.height
   const r=k*(1.07+.18*b)
   const pose=new T.Matrix4().makeRotationY(a).scale(new T.Vector3(r,k,r)).setPosition(x,y,z)
   const tint=new T.Color(.72+.17*b,.79+.09*s,.82-.1*b)
   extra.push(plant(kind,pose,tint,0))
  }
  context=profileBatches(scene,cells(extra,870),canopyMaterial(sheet,eye,false,air),compact,null)
 }
 function stats(){
  let close=0,batches=0
  for(const g of groups)if(g.active){close+=g.active;batches+=g.batches.length}
  return {close,batches,far:far.length,context:context.length,trees:context.reduce((a,m)=>a+m.count,0)}
 }
 return {points,update,outside,active:instances.length,templates:classes,stats}
}
