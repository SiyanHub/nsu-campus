// Each panel is a genuine glTF mesh with many ordinary node instances.
// A panel is placed horizontally between posts. The concrete plinth follows
// the terrain independently. Small height differences step at the posts.
import {localFrame,siteFrame,paint} from './barrier-parts.mjs'
import {wireSegments} from './court-wire.mjs'
import {project,grid} from './plan.mjs'
import {meta,group,tone,plane} from './mesh.mjs'

const {cos,sin,atan2,PI,hypot,round,min,max}=Math
const styleMap={
 iron:{base:.29,top:1.96,step:2.44,depth:.27,powder:0x383b39},
 green:{base:.16,top:1.84,step:2.42,depth:.19,powder:0x304941},
 hedge:{base:.1,top:.86,step:2.46,depth:.15,powder:0x394944},
 masonry:{base:.23,top:2.21,step:3.12,depth:.24,powder:0x737a78},
 wire:{base:1.31,top:4.7,step:3.02,depth:.25,powder:0x41644f}
}
function module(style,w,base,top,color){
 const {box,post,column,quad,tri}=localFrame()
 const left=-w/2,right=w/2
 let uprights=0
 if(style==='masonry'){
  // Pale rendered panels and a dark coping along the residential boundary
  // west of F7 and F8 are visible in the school drone shot at 02:56.
  box(left,-.091,right,.091,base-.077,top-.105,0xe1ded4,paint.plaster)
  box(left,-.117,right,.117,top-.105,top-.052,0x52565a)
  box(left,-.132,right,.132,top-.052,top,0x777b7a)
  column(left,0,.258,.264,base-.066,top+.023,0xa7a79f,paint.concrete)
  column(left,0,.279,.293,top+.023,top+.077,0x666868)
  return 1
 }
 if(style==='wire'){
  // Diamond-shaped chain-link net. Each wire is a strip of its real width
  // in the panel plane, and each direction has its own depth.
  const low=base+.075,high=top-.035,pitch=.085,half=.0023
  for(const dir of [-1,1]){
   const point=(x,b,r)=>[left+x,b+x*dir+r,.0018*dir]
   for(let b=low-w;b<high+w;b+=pitch){
    const x=max(0,dir===1?low-b:b-high),u=min(w,dir===1?high-b:b-low)
    if(u-x<.005)continue
    quad(point(x,b,-half),point(u,b,-half),point(u,b,half),point(x,b,half),tone(color,dir===1?.79:1.13))
   }
  }
  const twin=base>.08&&base<.38
  for(const x of twin?[left-.055,left+.055]:[left]){
   post(x,0,.034,base-.08,top+.012,color,0,8)
   post(x,0,.038,top+.012,top+.033,0x67746a)
  }
  for(const h of [low,high]){
   box(left,-.021,right,.021,h-.022,h+.022,color)
   column(left,0,.078,.079,h-.044,h+.044,0x456854)
  }
  return twin?2:1
 }
 const iron=style==='iron'
 const collar=iron?.087:.075
 column(left,0,collar,collar,base-.087,top+.025,color)
 column(left,0,collar+.044,collar+.044,base-.035,base+.071,tone(color,.92))
 column(left,0,collar+.013,collar+.013,top+.022,top+.047,tone(color,1.27))
 // Square hollow bars, two horizontal rails and, on the original campus,
 // an upper crosspiece. A darker rebate marks the welded joint.
 const count=iron?16:15,low=base+.117,high=top-(iron?.20:.136)
 for(const y of (iron?[low,high-.172,high]:[low,high])){
  box(left,-.023,right,.023,y-.021,y+.021,tone(color,.94))
  for(const side of [-1,1]){
   column(left+side*.064,0,.049,.053,y-.026,y+.026,0x454a47)
   column(left+side*.065,0,.012,.058,y-.007,y+.007,0x8b8d83)
  }
 }
 for(let j=0;j<count;j++){
  const x=left+(j+.5)*w/count
  const c=tone(color,.9+.16*Math.sin(30.7*j)),h=top-(iron?.085:.036)
  const s=iron?.027:.024
  column(x,0,s,s,low-.068,h,c)
  if(iron){
   const apex=[x,top,0],a=[x-s*.51,h,-s*.51],b=[x+s*.51,h,-s*.51],d=[x-s*.51,h,s*.51],e=[x+s*.51,h,s*.51]
   tri(a,apex,b,c);tri(b,apex,e,c);tri(e,apex,d,c);tri(d,apex,a,c)
  }
  uprights++
 }
 return uprights+1
}
function concrete(frame,len,base,depth,style,phase){
 const {box,quad}=frame
 if(base<.03)return
 const wire=style==='wire'
 const n=Math.ceil(len/(wire?5.8:10.5)),trim=wire?.055:.038,d=depth/2
 for(let i=0;i<n;i++){
  const lo=i*len/n,hi=(i+1)*len/n,jitter=sin(phase*3.43+i*7.894)
  const body=wire?0xd7d8d6:0xc5bfad,top=wire?0x959690:0xaeaaa0
  const y=base-trim
  box(lo,-d,hi,d,-.17,y,tone(body,.97+.028*jitter),wire?0:paint.concrete)
  // Slight overhang, dirtier drip edge and visible expansion joints.
  box(lo,-d-.017,hi,d+.017,y,base,top,paint.concrete)
  if(wire)for(const side of [-1,1]){
   const at=d*side+.001*side
   quad([lo,.029,at],[hi,.029,at],[hi,.165,at],[lo,.165,at],0xa6a8a3,paint.plaster)
   for(let j=0;j<7;j++){
    const a=lo+(hi-lo)*(j+.3)/7+.055*sin(phase+12.13*j)
    const w=.042+.031*cos(phase+81.6*j),h=Math.min(.246+.19*sin(phase+9.7*j),y*.54)
    quad([a,y,at],[a+w,y,at],[a+w*.68,y-h,at],[a+.065*w,y-h*.52,at],0xc1c1b9)
   }
  }
 }
}
export function boundaryRails(runs){
 const classes=new Map(),metrics=meta.railings={panels:0,uprights:0,metres:{M:0,F:0},courtMetres:0,runs:[]}
 const all=runs.map(([area,name,style,points])=>({area,name,style,points}))
 for(const {area,start,end,base,top,points,name} of wireSegments)all.push({area,name:name??'court',style:'wire',base,top,points:points??[start,end]})
 const order=['M','F']
 for(const area of order){
  group('Boundary_plinth_'+area)
  for(const entry of all.filter(r=>r.area===area)){
   const {name,style,points}=entry
   const def=styleMap[style]
   const {depth,powder}=def,base=entry.base??def.base,top=entry.top??def.top
   const step=style==="wire"&&base===.24?2.35:def.step
   const key='Rails_'+style+'_'+round(base*100)+'_'+round(top*100)
   let spec=classes.get(key)
   if(!spec)classes.set(key,spec={name:key,style,base,top,step,powder,instances:[]})
   let sum=0,panels=0
   for(let i=1;i<points.length;i++){
    const [u,v]=points[i-1],[r,s]=points[i]
    const [x,z]=project(area,u,v),[a,b]=project(area,r,s),t=atan2(b-z,a-x),yaw=atan2(s-v,r-u)*180/PI
    const len=hypot(a-x,b-z)
    if(!(len>.02))throw Error('Invalid boundary segment '+name+' '+area)
    const count=max(1,round(len/step)),spacing=len/count
    const frame=siteFrame(area,u,v,yaw)
    concrete(frame,len,base,depth,style,u*2.03+v*.26)
    const half=base<.08?.042:depth*.5+.013
    frame.solid(-.018,-half,len+.018,half)
    for(let j=0;j<count;j++){
     const k=(j+.5)/count,X=x+(a-x)*k,Z=z+(b-z)*k
     spec.instances.push({
      translation:[X,plane(X,Z),Z],
      rotation:[0,-sin(t/2),0,cos(t/2)],
      scale:[spacing/step,1,1]
     })
    }
    // Close the free end. At the other end the post is in the panel.
    if(i===points.length-1)frame.post(len,0,style==='wire'?.035:.045,base-.078,top+.03,powder)
    sum+=len;panels+=count
   }
   if(style==='wire')metrics.courtMetres+=sum
   else metrics.metres[area]+=sum
   metrics.panels+=panels
   metrics.runs.push({area,name,style,points,base,top,metres:sum,panels})
  }
 }
 for(const {name,step,base,top,powder,style,instances} of classes.values()){
  group(name,0,{rail:true},instances)
  metrics.uprights+=instances.length*module(style,step,base,top,powder)
 }
}
