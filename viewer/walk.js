import {newCampus} from './kernel.js'
const {hypot,ceil,floor,min,max}=Math
// One WASM map per walker. Pack each polygon and each tree once in east / south metres.
export function collision(data,bounds=[-628,-624,548,987]){
 const core=newCampus(),items=[]
 let count=0
 function add(p,r=0){
  if(!p.length)return
  items.push(p.length,r)
  for(const [x,z] of p)items.push(x,z)
  count++
 }
 for(let poly of [...data.obstacles.map(q=>q.pts),...(data.guards||[]).map(q=>q.pts),...(data.perimeterSolids||[]),...data.water,...(data.exterior||[])])add(poly)
 for(const p of data.plants)add([p])
 for(const [x,z,r] of data.bambooDiscs||[])add([[x,z]],r)
 const ptr=core.map_buffer(items.length)
 new Float64Array(core.memory.buffer,ptr,items.length).set(items)
 if(core.commit_map(...bounds)!==count)throw Error('步行障碍物数据不完整')
 const blocked=(x,z)=>!!core.blocked(x,z)
 blocked.sweep=(x,z,dx,dz)=>[core.sweep(x,z,dx,dz),core.swept_z()]
 blocked.clear=(p,q)=>!!core.clear_segment(p[0],p[1],q[0],q[1])
 blocked.version=core.nsu_core_version()
 return blocked
}
export function planner({x0,z0,w,h,step},fee,blocked){
 if(fee.length!==w*h)throw Error('路径数据尺寸不符')
 const core=newCampus()
 const ptr=core.nav_allocate(w,h)
 if(!ptr)throw Error('步行栅格尺寸超出范围')
 new Uint8Array(core.memory.buffer,ptr,fee.length).set(fee)
 const cell=(x,z)=>floor((x-x0)/step)+w*floor((z-z0)/step)
 const point=i=>[x0+((i%w)+.5)*step,z0+(floor(i/w)+.5)*step]
 const dist=([x,z],[a,b])=>hypot(a-x,b-z)
 const price=([x,z],[a,b])=>{
  const d=hypot(a-x,b-z),n=max(1,ceil(d/.125))
  let s=0
  for(let i=1;i<=n;i++){
   const t=i/n,p=x+t*(a-x),q=z+t*(b-z)
   if(blocked(p,q))return Infinity
   s+=fee[cell(p,q)]||48
  }
  return s*d/n
 }
 function endpoint(p,r,exact){
  const [x,z]=p,m=ceil(r/step),u=floor((x-x0)/step),v=floor((z-z0)/step)
  let chosen=-1,top=r+.00001
  if(blocked(x,z)&&exact)return -1
  for(let j=max(1,v-m);j<=min(v+m,h-2);j++)for(let k=max(1,u-m);k<=min(u+m,w-2);k++){
   const i=j*w+k
   if(!fee[i])continue
   const q=point(i),d=dist(p,q)
   if(d>=top||exact&&!isFinite(price(p,q)))continue
   top=d;chosen=i
  }
  return chosen
 }
 function path(start,goal,exact=true){
  const first=endpoint(start,6,true),last=endpoint(goal,exact?4:16,exact)
  if(first<0||last<0)return null
  const count=core.nav_find(first,last)
  if(!count)return null
  const expanded=core.nav_expanded()
  const road=Array.from(new Uint32Array(core.memory.buffer,core.nav_path(),count))
  const cost=new Float32Array(core.memory.buffer,core.nav_cost(),fee.length)
  const end=point(last)
  const dest=exact||dist(goal,end)<.9&&isFinite(price(end,goal))?goal:end
  // Shortcuts must be sight-clear and preserve the preference for paths
  // over diagonally crossing a field or skimming a wall.
  const out=[start],raw=road.map(point)
  const append=p=>{if(dist(out.at(-1),p)>.00001)out.push(p)}
  append(raw[0])
  for(let i=0;i<road.length-1;){
   let j=min(i+64,road.length-1)
   for(;j>i;j--){
    const limit=(cost[road[j]]-cost[road[i]])*step*1.045+1.15
    const direct=price(raw[i],raw[j])
    if(isFinite(direct)&&(direct<limit||j===i+1))break
    if(j-i>19)j-=3
   }
   if(j===i)return null
   append(raw[j]);i=j
  }
  append(dest)
  // Absorb tiny endpoint jogs, keeping the exact camera when selected.
  if(out.length>2&&dist(out[0],out[1])<1.1&&isFinite(price(out[0],out[2])))out.splice(1,1)
  if(out.length>2&&dist(out.at(-1),out.at(-2))<1.1&&isFinite(price(out.at(-1),out.at(-3))))out.splice(-2,1)
  const lengths=[0]
  for(let i=1;i<out.length;i++)lengths.push(lengths.at(-1)+dist(out[i-1],out[i]))
  return {points:out,lengths,total:lengths.at(-1),expanded,snapped:dist(goal,dest)}
 }
 return {path,price,cell}
}
export function along(path,d){
 const {points,lengths,total}=path
 if(d>=total)return points.at(-1)
 if(d<=0)return points[0]
 let i=1
 while(lengths[i]<d)i++
 const [x,z]=points[i-1],[a,b]=points[i],t=(d-lengths[i-1])/(lengths[i]-lengths[i-1])
 return [x+t*(a-x),z+t*(b-z)]
}

// Search results offer a walk to an unobstructed point facing the requested
// building. These are model lookouts, not claims about entrances or public access.
export function walkingTargets(data,spec,photos){
 const stops={}
 for(const [key,[x,zWorld,a,p]] of Object.entries(spec.stops||{})){
  stops[key]={id:'NEAR-'+key,x,zWorld,a,p,title:key+' 楼附近'}
 }
 for(const id of ['T','N','W']){
  const shot=photos.find(q=>q.id===id)
  if(shot)stops[id]={...shot,x:shot.position[0],zWorld:shot.position[2],a:shot.heading*Math.PI/180,p:-shot.pitch*Math.PI/180}
 }
 for(const [id,u,v,theta]of [['E2P',834.7,746.5,14.84],['SIDE',1287,131,0],['L',619,607,30],['S',1414,980,-90],['FN',517,936,-2.7],['P',410,667,80]]){
  const b=data.items.find(p=>p.id===id),g=data.grid[b.area],a=g.a*Math.PI/180
  const dx=(u-g.u)*g.k,dz=(v-g.v)*g.k
  const x=g.x+dx*Math.cos(a)-dz*Math.sin(a),zWorld=g.z+dx*Math.sin(a)+dz*Math.cos(a)
  stops[id]={id:'NEAR-'+id,x,zWorld,a:a+theta*Math.PI/180,p:-.065,title:b.title+'附近'}
 }
 return stops
}
