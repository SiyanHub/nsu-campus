// Three rows of worn concrete pavers. The first curve, width and tapered
// verge follow measurements in drfj_2020_20. Other joints are illustrative.
import {meta,loc,g,face,line,smooth,mix} from './mesh.mjs'
export function stoneWalk(){
 // A continuation on the outer (building) bank is visible in the
 // 2025 lake oblique. Its west end meets the swale, not the main road.
 // In the first few metres the photo trace falls under canopy, where a
 // direct projection intersected the lake. Fit the 1.86 m path to the dry
 // edge, leaving room for the existing trees. This connection is estimated.
 const control=[[413.6,639],[414.2,623],[414,613],[412.6,604],[407,592],[404,583],[406,578],[411.4,571.04],[414.64,566.08],
 [419.51,558.2],[423.86,551.7],[428.52,545.83],[434.8,542.3],[442,537.01],
 [451.6,532.37],[457,527.5],[465.4,516.78],[475,504.1],[481.8,496.2],
 [495,493.8],[507,491],[525,486],[549,477],[568,466],[593,461],[617,465],
 [642,478],[664,490],[687,497],[714,504],[739,519],[752,535],[769,549],[797,560]]
 const trail=smooth(control,2,false)
 const lengths=[0]
 const span=1.86
 meta.riverWalk={estimated:true,width:span,routeIndex:meta.paths.length,source:'RIVER',slabRows:3}
 meta.paths.push([span,trail.map(a=>loc(...a))])
 for(let i=1;i<trail.length;i++){
  const [x,z]=trail[i],[u,v]=trail[i-1]
  lengths.push(lengths.at(-1)+Math.hypot(x-u,z-v))
 }
 function point(t){
  const i=Math.max(1,lengths.findIndex((d,i)=>d>=t&&i))
  const k=(t-lengths[i-1])/(lengths[i]-lengths[i-1])
  return trail[i-1].map((a,j)=>mix(a,trail[i][j],k))
 }
 const total=lengths.at(-1)
 function at(t,s,h){
  t=Math.min(total,Math.max(0,t))
  const [x,z]=point(t),[a,b]=point(Math.max(0,t-.41)),[c,d]=point(Math.min(total,t+.41))
  const n=s/Math.hypot(c-a,d-b)
  return g(x-n*(d-b),z+n*(c-a),h)
 }
 line(trail,span*2+.28,0x68675a,.021)
 const div=Math.round(total/1.56),step=total/div
 for(let j=0;j<div;j++){
  const a=j*step+.014,b=(j+1)*step-.014
  for(let i=0;i<3;i++){
   const x=span*(i/1.5-1)+.014,z=span*((i+1)/1.5-1)-.014
   const noise=.5+.5*Math.sin(885.31*i+156.44*j)
   const col=Math.floor(215+noise*24),tint=(col<<16)|((col+6)<<8)|(col+11)
   const height=.032+noise*.003
   const u=(i*1.63+j*.187)%1,d=(j*.799)%1,v=u+(b-a)/6.38,e=d+(z-x)/6.38
   face(at(a,x,height),at(a,z,height),at(b,z,height),tint,at(b,x,height),
     {mat:6,uv:[[u,d],[u,e],[v,e],[v,d]],tints:[tint,tint,tint,tint]})
  }
 }
}
