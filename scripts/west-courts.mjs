// 校方《听见 TA 说》01:24.67 底部蓝色连场、蓝色篮球架、双排绿篱和植草车位。
// White grid cells in M measure 50 cm. Cars and narrow gates are illustrative.
import {use,group,meta,p,g,ground,loc,rect,box,post,pad,line,quad,cos,sin,PI} from './mesh.mjs'
import {wireRun} from './court-wire.mjs'
import {car} from './vehicles.mjs'
import {plant,replaceTrees} from './botany.mjs'
import {project} from './plan.mjs'
import {tube} from './landmarks.mjs'

const west=86,east=130,beg=304,end=940
const ends=[304,502,640,778,806,940]
const sections=[[304,502,371],[502,640,572],[640,778,710],[806,940,872]]
const bays=[]
const openings=sections.map(([a,b,c])=>[c-2.1,c+2.1])
const obstacle=(key,pts)=>meta.obstacles.push({id:key,pts:pts.map(q=>loc(...q))})
const palette=[0xe5e6e4,0xb8b7ac,0xe1dfdc,0x3f4141,0x23323e,0x20292f,0xa64742,0xd2cfc7,0x485965,0xd2d6d5]
export function westGround(exclude){
 use('M');group('Courts_west_base',3)
 for(const [z,last,door] of sections){
   pad(west+.26,z,east,last,0x4479a8,.057)
   exclude(rect(west+.07,z,east,last))
   wireRun('M',[east,z],[east,last],{gaps:[[(door-2.1-z)*.5,(door+2.1-z)*.5]]})
   // Gate is recessed at the side adjacent to the centre line between courts.
   pad(east-.35,door-2.15,144.5,door+2.15,0xd7cebc,.068)
   meta.paths.push([2.05,[[121,door],[151,door]].map(q=>loc(...q))])
   const y=ground(east,door)
   box(east-.085,door-2.14,east+.085,door+2.14,y+2.62,y+2.73,0x34524b)
 }
 for(const v of ends)wireRun('M',[west,v],[east,v])
 group('Courts_west_parking',3)
 // Keep vehicular access to each gate clear. Widths in the school plan are
 // constrained by the strip between court fence and pavement, not by the cars.
 let n=0
 for(const [a,b,door] of sections){
  for(const [front,back] of [[a+1,door-2.48],[door+2.48,b-.9]]){
   const units=Math.max(1,Math.round((back-front)/19.8)),step=(back-front)/units
   for(let i=0;i<units;i++){
    const v=front+step*i
    const w=step-3.7,slots=Math.max(1,Math.floor(w/4.82))
    const edges=Array.from({length:slots+1},(_,j)=>v+3.22+j*w/slots)
    pad(132.2,edges[0],144,edges.at(-1),0xd4d6c7,.056)
    for(const t of edges)line([[132.6,t],[143.8,t]],.169,0xd7d7cb,.069)
    for(let j=0;j<slots;j++,n++){
     if((n*17)%31<13)continue
     const angle=(n%11===0?0:PI)+.018*cos(n*17)
     const col=palette[(n*7+Math.floor(n/7))%palette.length]
     car(138.1+.34*sin(n*245),.5*(edges[j]+edges[j+1]),angle,col,n%5===0,.95+.044*sin(n*19))
    }
    const z=v+1.5
    bays.push([z,i,w])
    // Narrow edging terminates flush with the asphalt.
    for(const side of [v+.04,v+3.02]){
      const y=ground(138,side)
      box(132.34,side,144.03,side+.15,y-.06,y+.116,0x99978c)
    }
    if((bays.length%3)===2){
      const x=143.21,y=ground(x,z)
      post(x,z,.22,y,y+.33,0x767878,10)
      post(x,z,.144,y+.21,y+6.26,0x97a49e,8,.086)
      const a=p(x,z,y+6.25),c=p(x+1.1,z,y+6.81),d=p(x+3.78,z,y+6.81)
      tube(a,c,.044,.041,0xc9d0cc,0);tube(c,d,.041,.036,0xc2ccc8,0)
      box(x+3.1,z-.294,x+4.6,z+.294,y+6.76,y+6.89,0x9aa5a0)
      box(x+3.28,z-.21,x+4.45,z+.21,y+6.71,y+6.76,0xfff8dd)
      meta.plants.push(loc(x,z))
      ;(meta.streetLights??=[]).push([...loc(x+3.9,z).slice(0,1),y+6.71,loc(x+3.9,z)[1]])
    }
   }
  }
 }
 meta.westCourtDoors=sections.map(([,,z])=>({u:east,v:z,clear:2.1}))
}
export function westHedges(){
 // Delayed replacement keeps the random streams for all other campus trees.
 const a=10.8*PI/180,c=cos(a),s=sin(a)
 replaceTrees((x,z)=>{
  const u=800+2*((x+45)*c+(z+105)*s),v=640+2*((z+105)*c-(x+45)*s)
  return u>85.65&&u<144.84&&v>beg-.4&&v<end+.4
 })
 const add=(key,u,v,r,h,solid=false)=>{
  const [x,z]=project('M',u,v)
  plant(key,x,z,r,h,Math.abs(sin(v*3.654+u))*6.28)
  if(solid)meta.plants.push([x,z])
 }
 for(const [z,i] of bays){
  // A clipped lateral hedge, each island with one round-headed sapling.
  for(let x=132.5;x<=143;x+=1.3)add('Hedge',x,z,.53+.025*cos(x+z),.64+.035*sin(17*x+z))
  add('Sapling',141.35,z,1.30+.19*sin(z),3.82+.32*cos(12*z),true)
 }
 for(const [a,b,d] of sections)for(let z=a+.3;z<b;z+=1.385){
  if(Math.abs(d-z)<3.1)continue
  add('Hedge',131.13,z,.55+.034*cos(z),.78+.061*sin(z*7.93))
 }
 for(let v=beg-1;v<end+2;v+=10.25){
  const [x,z]=project('M',81.5+.64*sin(v*.79),v)
  if(meta.plants.some(q=>Math.hypot(x-q[0],z-q[1])<2.25))continue
  plant('Grove',x,z,3.85+.55*sin(v),9.8+1.32*cos(v*3.7),v*2.84)
  meta.plants.push([x,z])
 }
}
export function blueStand(x,z,e){
 const color=0x23528c,eye=ground(x,z),w=1.06
 const pt=(dx,dz,h)=>p(x+dx,z+e*dz,eye+h)
 // Wheeled ballast, padded blue upright, two slightly tapered cantilevers.
 const block=(l,t,r,b,h,k,c)=>{
  const a=z+e*t,f=z+e*b
  box(x+l,Math.min(a,f),x+r,Math.max(a,f),eye+h,eye+k,c)
 }
 block(-w,-.1,w,2.73,.115,.46,color)
 block(-.68,-.38,.68,.59,.18,2.54,0x214978)
 block(-.39,-.19,.39,.38,2.49,3.43,color)
 block(-.79,1.04,.79,2.49,.46,.81,0x1b4678)
 for(const s of [-1,1]){
  for(const dz of [2.32,.4])tube(pt(s*.81,dz,.18),pt(s*1.125,dz,.18),.105,.105,0x20292c,0,8)
  tube(pt(s*.32,1.94,.77),pt(s*.32,.01,2.94),.052,.046,color,0)
  tube(pt(s*.31,.01,2.44),pt(s*.31,-2.89,3.46),.048,.043,color,0)
  tube(pt(s*.26,-.41,3.34),pt(s*1.66,-3.22,3.93),.028,.025,color,0)
 }
 block(-.245,-3.34,.245,1.04,3.32,3.545,color)
 block(-1.81,-3.49,1.81,-3.325,2.96,4.095,0x487182)
 const edge=0xebece4
 for(const s of [-1,1])block(s*1.761-.044,-3.525,s*1.761+.044,-3.47,2.96,4.095,edge)
 for(const h of [2.96,4.043])block(-1.81,-3.525,1.81,-3.47,h,h+.052,edge)
 obstacle('Basket_base',rect(x-w,Math.min(z-e*.39,z+e*2.72),x+w,Math.max(z-e*.39,z+e*2.72)))
}
