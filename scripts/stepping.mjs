// The two rows and grass joints can be distinguished in the south-to-north
// view 04 in the campus album. View 10 looks back at the same S-bend.
// Their scale, bevels and varying wear are inferences. See lawn-stones.json.
import {face,plane,tone} from './mesh.mjs'
import {terrain} from '../viewer/kernel.js'
import {keys} from './surfaces.mjs'

const stone={mat:keys.indexOf('CastStone')},earth={mat:keys.indexOf('Ground')}
export function steppingStones(points){
 let seed=45610787
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 terrain.trail_reset()
 let length=0
 for(const [x,z]of points)length=terrain.trail_push(x,z)
 const count=Math.round(length/.49),pitch=length/count
 const point=(s,t,h)=>{
  const x=terrain.trail_at(s,t,0),z=terrain.trail_at(s,t,1)
  return [x,plane(x,z)+h,z]
 }
 let gap=Infinity
 const previous=[]
 for(let i=0;i<count;i++){
  for(let row=0;row<2;row++){
   const mid=(i+.5)*pitch+(rand()-.5)*.008,side=(row-.5)*.474+(rand()-.5)*.012
   const rise=.039+.007*rand(),size=.202+(rand()-.5)*.016
   const bevel=.006+rand()*.006
   const grad=rand()-.5
   const hue=tone(rand()<.21?0xf8f7ee:0xfffbf5,.83+.167*rand())
   const ring=(inset,y)=>{
    const a=size-inset,b=pitch*.422-inset
    return [[-b,a],[b,a],[b,-a],[-b,-a]].map(([s,t])=>point(mid+s,side+t,y+t*grad*.017))
   }
   const top=ring(bevel,rise),edge=ring(0,rise-bevel),foot=ring(0,-.012)
   const worn=top.map(()=>tone(hue,1-rand()*.065))
   face(top[0],top[1],top[2],hue,top[3],{...stone,tints:worn})
   for(let j=0;j<4;j++){
    const k=(j+1)%4
    face(top[j],edge[j],edge[k],tone(hue,.86+rand()*.085),top[k],stone)
    face(edge[j],foot[j],foot[k],tone(hue,.52+rand()*.08),edge[k],stone)
   }
   const old=previous[row]
   if(old){
    for(const [a,b]of [[0,1],[3,2]])gap=Math.min(gap,Math.hypot(edge[a][0]-old[b][0],edge[a][2]-old[b][2]))
   }
   previous[row]=edge
  }
  // Short individual shoots in the gaps are below the normal grass cutoff.
  // Use the terrain under each joint, without another continuous paving strip.
  for(let j=0;j<5;j++){
   const s=(i+(j<3?rand():.994))*pitch,t=j<3?(rand()-.5)*.029:(rand()-.5)*.91
   const p=point(s,t,.002)
   const green=rand()>.24?0x60742b:0x898143
   for(let k=0;k<3;k++){
    const a=rand()*6.283,dx=Math.sin(a),dz=Math.cos(a),r=.002+rand()*.003
    const x=p[0]+(rand()-.5)*.019,z=p[2]+(rand()-.5)*.019
    face([x-r*dx,p[1],z-r*dz],[x+.015*dz,p[1]+.029+rand()*.035,z-.015*dx],
     [x+r*dx,p[1],z+r*dz],tone(green,.84+rand()*.28),null,earth)
   }
  }
 }
 terrain.trail_reset()
 if(gap<.015||gap>.12)throw Error('Check the lawn trail spacing: '+gap)
 return {rows:2,stones:2*count,pitch,minLongitudinalGap:+gap.toFixed(4)}
}
