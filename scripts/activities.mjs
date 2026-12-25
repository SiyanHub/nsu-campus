import {activityStairs} from './activity-stair.mjs'
import {activityGround} from './activity-ground.mjs'
import {greenRoof,tiledNorthWall} from './activity-front.mjs'
import {readFileSync} from 'node:fs'
import {group,meta,ground,loc,p,quad,band,box,pad,bbox,hypot} from './mesh.mjs'
export const f12=JSON.parse(readFileSync('sources/f12-plan.json','utf8'))
// Non-orthogonal first floor. Do not force its perimeter to the grid axes.
export function activities(q){
 const polys=f12.outline, [l,t,r,b]=bbox(polys.flat()),u=.5*(l+r),v=.5*(t+b),[x,z]=loc(u,v),base=ground(u,v)
 const h0=base+.11,high=base+8.53
 group(q.id,0,{code:q.id,campus:q.area,title:q.title,estimated:true,plan:f12.source})
 const head=polys[0],top=high-.48,crest=activityStairs(polys,base)
 band(head,h0-1.33,top,0xb6ada0)
 greenRoof(head,top)
 for(const [i,a]of head.entries()){
  const b=head[(i+1)%head.length],n=hypot(a[0]-b[0],a[1]-b[1])
  const dx=(b[0]-a[0])/n,dz=(b[1]-a[1])/n
  const at=(s,y,d)=>p(a[0]+dx*s+dz*d,a[1]+dz*s-dx*d,h0+y)
  if(i!==2){tiledNorthWall(i,at,n);continue}
  const panel=(l,r,b,t,d,c)=>quad(at(l,b,d),at(l,t,d),at(r,t,d),at(r,b,d),c)
  panel(0,n,-.48,7.932,.055,0x34393a)
  const bays=Math.max(1,Math.round(n/4.1)),step=n/bays
  for(let k=0;k<bays;k++){
   const l=k*step,r=l+step,mid=(l+r)*.5
   panel(l+.116,r-.116,.09,3.557,.096,0x325c70)
   panel(mid-.051,mid+.051,.09,3.567,.147,0x888986)
   panel(l+.09,r-.09,2.52,2.59,.165,0xb3b6b8)
   panel(l+.11,r-.11,4.537,7.718,.125,0x426977)
   panel(mid-.071,mid+.071,4.535,7.735,.19,0xa4a7a2)
  }
  panel(0,n,3.65,4.45,.28,0xc39185)
 }
 // Walkable break and the small stepped connector under the roof at north.
 pad(722,178.5,753.6,199,0xc3bdab,.091)
 box(722.6,179,750,198.8,base+4.05,base+4.43,0xd1c9bd)
 for(let X of [723.4,749])for(let Z of [180,195.6]){
  box(X-.43,Z-.43,X+.43,Z+.43,base-.56,base+4.04,0x9d9a86)
  meta.plants.push(loc(X,Z))
 }
 meta.items.push({id:q.id,title:q.title,desc:'北侧粉色切角墙，斜翼通向带绿坡的露天台阶。一楼轮廓据校方 2026 年 3 月项目图推绘，双段台阶、楼顶平台、层高与通行按公开航拍估计。',area:'F',x,z,y:crest,base,size:[(r-l)*.5,(b-t)*.5],axis:f12.axis,angle:7.1,
  method:'校方一楼图和影像估计',axisLabel:'斜翼外墙轴向',alignment:{angle:null,n:null,support:null},uncertain:true,levels:2,parts:polys.length,
  sourcePlan:f12.source,segmentAxes:[f12.northEndAxis,f12.axis]})
 activityGround()
}
