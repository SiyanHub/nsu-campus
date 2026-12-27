import {terrain} from './kernel.js'
// Profile along the fitted direction of fall. Keep the regional gradient beyond
// campus and compress the pond rims to the low banks seen in the photographs.
// These are design constraints on a smooth surface, not measured spot heights.
export const profile=[[-5,-5],[.58,2.23],[4.92,2.94],[9.8,9.8]]
export function heightOnGrade(raw,profile){
 if(!profile||raw<=profile[0][0]||raw>=profile[profile.length-1][0])return raw
 for(let i=1;i<profile.length;i++){
  const [a,b]=profile[i-1],[c,d]=profile[i]
  if(raw<=c)return b+(d-b)*(raw-a)/(c-a)
 }
 return raw
}
export const landHeight=(x,z,data)=>heightOnGrade(x*data.plane[1]+z*data.plane[2],data.profile)+localSlope(x,z,data)

// Rust supplies the metrical profile used by the mesher, free movement and map picking.
const coefficients=Array.from(new Float64Array(terrain.memory.buffer,terrain.lawn_data(),terrain.lawn_len()*6))
const shore=new Float64Array(terrain.memory.buffer,terrain.bank_sections(),terrain.bank_count()*4)
export const lawnRelief={bank:Array.from({length:terrain.bank_count()},(_,i)=>Array.from(shore.subarray(i*4,i*4+4))),u:610,v:684,ru:220,rv:200,rise:terrain.lawn_height(540,651),lobes:
 Array.from({length:terrain.lawn_len()},(_,i)=>coefficients.slice(6*i,6*i+6))}
export const westRelief={u:404,v:826,ru:18.7,rv:67,rise:3.52,rotation:-5,shape:.87}
export function localSlope(x,z,data){return mound(x,z,data.knoll)+mound(x,z,data.westRise)}
function mound(x,z,h){
 if(!h)return 0
 const {x:cx,z:cz,cos:c,sin:s,rx,rz,rise}=h
 const a=x-cx,b=z-cz
 if(a*a+b*b>Math.max(rx,rz)**2)return 0
 if(h.lobes){
  const x=h.u+2*(a*c+b*s),z=h.v+2*(b*c-a*s)
  return terrain.lawn_height(x,z)+(h.bank?terrain.bank_height(x,z):0)
 }
 const u=(a*c+b*s)/rx,v=(b*c-a*s)/rz
 return terrain.relief(u,v,rise,h.shape||0)
}
export function firstLawnHit(ray,flat,data){
 const t=firstMound(ray,flat,data,data.knoll)
 return firstMound(ray,t,data,data.westRise)
}
function firstMound(ray,flat,data,h){
 if(!h)return flat
 const radius=Math.max(h.rx,h.rz)
 const a=ray.origin.x-h.x,b=ray.origin.z-h.z,u=ray.direction.x,v=ray.direction.z
 const sq=u*u+v*v
 if(sq<1e-14){
  if(a*a+b*b>radius*radius||ray.direction.y>=0)return flat
  const t=(landHeight(ray.origin.x,ray.origin.z,data)-ray.origin.y)/ray.direction.y
  return t>=0?t:flat
 }
 const t=(-a*u-b*v)/(sq||1e-16)
 const r2=(radius*radius-(a+t*u)**2-(b+t*v)**2)/(sq||1e-16)
 if(r2<=0)return flat
 const r=Math.sqrt(r2)
 let low=Math.max(0,t-r),high=Math.min(flat,t+r)
 if(high<=low)return flat
 const level=s=>ray.origin.y+s*ray.direction.y-landHeight(ray.origin.x+s*u,ray.origin.z+s*v,data)
 // If the bank is lower than the base plane, the ground ray continues
 // through that plane before it reaches the grass.
 if(h.bank&&level(high)>0)high=Math.min(t+r,flat+.48/Math.max(.001,Math.abs(ray.direction.y)))
 if(level(low)<0)return flat
 const step=(high-low)/46
 for(let i=1;i<=46;i++){
  let end=low+step
  if(level(end)<=0){
   for(let k=0;k<17;k++){
    const q=(low+end)/2
    if(level(q)>0)low=q;else end=q
   }
   return (low+end)*.5
  }
  low=end
 }
 return flat
}
