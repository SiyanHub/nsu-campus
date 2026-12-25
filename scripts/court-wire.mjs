// Queue courts while site() is drawing the existing groups. Geometry and
// collision masks are emitted together by perimeter() after the buildings.
// End points are in the school's local grid. All vertical measurements and
// offsets along a run (including gate openings) are in metres.
import {grid} from './plan.mjs'

export const wireSegments=[]
export function wireRun(area,[u,v],[a,b],{base=0,top=4.7,gaps=[]}={}){
 const length=grid[area].k*Math.hypot(a-u,b-v)
 if(!(length>.01&&base>=0&&top>base+.35))throw Error('Invalid court barrier dimensions')
 const pt=x=>[u+(a-u)*x/length,v+(b-v)*x/length]
 let lo=0
 for(const [start,end] of [...gaps].sort((x,y)=>x[0]-y[0]).concat([[length,length]])){
  if(!(Number.isFinite(start)&&Number.isFinite(end)&&end>=start))throw Error('Invalid wire gate')
  const hi=Math.min(length,start)
  if(hi-lo>.05)wireSegments.push({area,start:pt(lo),end:pt(hi),base,top})
  lo=Math.max(lo,end)
 }
}
