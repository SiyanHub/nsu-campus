// The slab, treads, collision notices and walking profile use the same edges.
// Each half-metre drawing is rotated with the facade before we save the
// resulting direction in metres. Vertical movement is continuous to avoid
// camera jumps at individual risers.
import {box,ground,loc,meta,rect,p,quad} from './mesh.mjs'
const {hypot,min,max}=Math
// The canopy scattering mask should stay independent of the collision
// details at stair edges. Preserve the clear space under the entire arch.
const planting=new WeakMap()
export function omitStairFromScatter(q){planting.set(q,null)}
export function preservePlantingArea(q,pts){planting.set(q,pts)}
export function plantingAreas(){
 return meta.obstacles.map(q=>planting.has(q)?planting.get(q):q.pts).filter(Boolean)
}
function steps(id,Y,layout,width,length,n,tread,top){
 const [ax,az]=layout(0,0),[bx,bz]=layout(length,0)
 const [x,z]=loc(ax,az),[a,b]=loc(bx,bz),w=hypot(a-x,b-z)
 const base=ground(...layout(0,width*.5))+.077
 const y=Y+top
 const h=(y-base)/n
 if(h<.085||h>.19)throw Error(id+' irregular rise '+h)
 const piece=(u0,v0,u1,v1,bt,hi,col)=>{
  const [l,t]=layout(u0,v0),[r,b]=layout(u1,v1)
  box(min(l,r),min(t,b),max(l,r),max(t,b),bt,hi,col)
 }
 for(let i=0;i<n;i++){
  const t=i*tread,H=base+h*(i+1)
  piece(t,0,i<n-1?t+tread:length,width,Y-1.25,H,id==='A4'?0x9a9992:0xd2c7af)
  piece(t-.013,0,t+.047,width,H-.027,H+.001,0x93918c)
  if(i<n-1)piece(t+.11,0,t+.14,width,H,H+.003,0xa5a397)
 }
 const last=(n-1)*tread
 for(let d=0;d<=1;d++){
  piece(last+.02,d?width-.47:.24,length,d?width-.24:.47,y,y+.004,0x858681)
 }
 for(let offset=last+1.3;offset<length-.07;offset+=4.88)piece(offset,.46,offset+.026,width-.46,y,y+.003,0x9d9c94)
 for(let z=1.63;z<width-.18;z+=3)piece(last+.01,z,length,z+.018,y,y+.005,0x929089)
 ;(meta.stairs??=[]).push({id,x,z,ux:(a-x)/w,uz:(b-z)/w,w,l:width*.5,side:1,run:tread*(n-.28)*.5,y:y+.006,risers:n,rise:h,estimated:true})
}
export function courtStairs(Y,obstacle){
 // The A4 aerial shows paving up to the glass, not a drop after the top step.
 steps('A4',Y,(u,v)=>[510.14-u,417-v],45,36.59,5,.667,.43)
 obstacle(rect(470.9,373,474.38,412),'A4')
 omitStairFromScatter(meta.obstacles.at(-1))
 for(let v of [371.81,416.61]){
  box(473.64,v,507.31,v+.56,Y-.75,Y+.584,0x9d9a86)
  box(473.61,v-.035,507.34,v+.61,Y+.545,Y+.615,0xb6ada0)
  obstacle(rect(473.64,v,507.31,v+.56),'A4')
  omitStairFromScatter(meta.obstacles.at(-1))
 }
}
export function archStairs(Y){
 steps('F2',Y,(u,v)=>[504+v,862.65-u],20,8.29,6,.675,.375)
 // Keep the centre of the arch open up to the recessed glazing. The outer
 // flanks have insufficient headroom and are part of the collision mask.
 for(let q of [rect(493,852,535,854.54),rect(493,854.5,506.8,858.04),rect(521.2,854.5,535,858.04)]){
  meta.obstacles.push({id:'F2',pts:q.map(t=>loc(...t))})
  planting.set(meta.obstacles.at(-1),q[0][1]===852?rect(493,852,535,858).map(a=>loc(...a)):null)
 }
 for(let x of [510.8,514.05,517.3]){
  box(x-.095,854.44,x+.095,854.59,Y+.392,Y+3.57,0x3c4141)
  box(x+.35,854.51,x+.446,854.68,Y+1.19,Y+2.18,0xc0abaa)
 }
 box(506.17,854.45,521.83,854.59,Y+3.32,Y+3.48,0x42413d)
}
