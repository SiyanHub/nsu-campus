import * as T from 'three'

// All bars and chain-link wires are real geometry in the interchange file.
// For distant views prefilter their elevation instead of sending subpixel
// rods and wires through the GPU. The surface stays fixed to the fence plane.
function elevation(geometry,name){
 geometry.computeBoundingBox()
 const {min:lo,max:hi}=geometry.boundingBox,w=hi.x-lo.x,h=hi.y-lo.y
 const canvas=document.createElement('canvas'),res=name.startsWith('Rails_wire_')?1024:512
 canvas.width=res;canvas.height=res
 const ctx=canvas.getContext('2d',{alpha:true})
 ctx.fillStyle='#fff'
 const pos=geometry.attributes.position,index=geometry.index.array
 const point=(i,start)=>{
  const x=(pos.getX(i)-lo.x)*res/w,y=(hi.y-pos.getY(i))*res/h
  if(start)ctx.moveTo(x,y)
  else ctx.lineTo(x,y)
 }
 // Fill individual faces: reversed back faces may otherwise cancel.
 for(let i=0;i<index.length;i+=3){
  ctx.beginPath();point(index[i],true);point(index[i+1]);point(index[i+2])
  ctx.closePath();ctx.fill()
 }
 const tex=new T.CanvasTexture(canvas)
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 const color=name.startsWith('Rails_green_')?0x324a41:name.startsWith('Rails_wire_')?0x456354:0x3c403f
 const material=new T.MeshLambertMaterial({map:tex,color,transparent:true,depthWrite:false,side:T.DoubleSide})
 material.forceSinglePass=true
 return {geometry:new T.PlaneGeometry(w,h).translate((lo.x+hi.x)/2,(lo.y+hi.y)/2,0),material}
}

export function railBatches(model,scene,materials){
 const variants=new Map()
 model.updateMatrixWorld(true)
 for(const obj of model.children.slice()){
  const name=obj.userData.rail
  if(!name)continue
  if(!variants.has(name)){
   const parts=[]
   obj.traverse(o=>{
    if(!o.isMesh)return
    const material=materials.get(o.material.name)
    parts.push({geometry:o.geometry,material})
   })
   const wall=name.startsWith('Rails_masonry_')
   const far=wall?[]:parts.map(o=>elevation(o.geometry,name))
   variants.set(name,{parts,far,instances:[],threshold:name.startsWith('Rails_wire_')?27:68})
  }
  const {x,y,z}=obj.position
  variants.get(name).instances.push({x,y,z,matrix:obj.matrix})
  model.remove(obj)
 }
 for(const section of variants.values()){
  for(const list of [section.parts,section.far]){
   for(const part of list){
    const mesh=new T.InstancedMesh(part.geometry,part.material,section.instances.length)
    mesh.castShadow=list===section.parts
    mesh.receiveShadow=true;mesh.count=0
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.name=mesh.castShadow?'Railings_near':'Railings_distant'
    scene.add(mesh);part.batch=mesh
   }
  }
 }
 let last=new T.Vector3(1e5,1e5,1e5),overhead=null
 return (cam,plan=false)=>{
  if(last.distanceToSquared(cam.position)<4&&plan===overhead)return
  overhead=plan;last.copy(cam.position)
  for(const {instances,parts,far,threshold} of variants.values()){
   let nearCount=0,farCount=0
   for(const {x,y,z,matrix} of instances){
    const near=!far.length||!plan&&(x-last.x)**2+(z-last.z)**2+(y+1.8-last.y)**2<threshold*threshold
    const k=near?nearCount++:farCount++
    for(const {batch} of (near?parts:far))batch.setMatrixAt(k,matrix)
   }
   for(const list of [parts,far]){
    for(const {batch} of list){
     batch.count=list===parts?nearCount:farCount
     batch.visible=batch.count>0
     if(!batch.visible)continue
     batch.instanceMatrix.needsUpdate=true
     batch.computeBoundingSphere()
    }
   }
  }
 }
}
