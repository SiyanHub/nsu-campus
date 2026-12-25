// The stepped stone screens are distinct silhouettes in the school aerial
// park00. Letters and inscription are constrained by fj16 and park00 together.
// The east return is inferred by symmetry, not separately surveyed.
import {readFileSync} from 'node:fs'
import {p,rect,loc,box,post,ground,tone,mix,meta,flat,band,ellipse,group,use,face,quad} from './mesh.mjs'
import {projectQuad} from './court.mjs'
import {study} from './facades.mjs'
const fit=JSON.parse(readFileSync('sources/north-fit.json','utf8'))
const [center,row,size]=fit.letters,[labelX,labelZ,scale]=fit.inscription
const {plaqueEnd:end,plaqueHeight:H,baseline}=fit
function solid(x,z,r,b){
 meta.obstacles.push({id:'N',pts:rect(x,z,r,b).map(pt=>loc(...pt))})
}
export function screens(){
 meta.north=fit
 for(const x of [548.6,643.4]){
  const y=ground(x,90.7)
  box(x-2.22,88.9,x+2.22,93.75,y-.3,y+1,0x9d9a86)
  box(x-2.12,88.97,x+2.12,93.7,y+1,y+2.45,0x325c70)
  for(const u of [x-2.15,x,x+2.15])for(const v of [88.86,93.78])post(u,v,.069,y+.96,y+2.51,0xc8c9c5)
  box(x-2.51,88.5,x+2.51,94.08,y+2.45,y+2.75,0xd7dad5)
  solid(x-2.22,88.9,x+2.22,93.75)
 }
 for(let x of [564,629]){
  const y=ground(x,96)
  box(x-1.05,95.02,x+1.05,96.94,y-.06,y+1.72,0x25282b)
  solid(x-1.05,95.02,x+1.05,96.94)
 }
 for(const side of [1,-1]){
  let mirror=u=>side>0?u:1192-u
  for(let [x,r,z,height,depth,col] of [
   [488,end+2.3,labelZ+8.21,H+.32,2.11,0x625f59],
   [490.4,end+1.35,labelZ+4.06,H+.24,2.02,0x797975],
   [495.6,end,labelZ,H,2.88,0xaaa79f]
  ]){
   if(side<0)[x,r]=[mirror(r),mirror(x)]
   const y=ground((x+r)/2,z)
   box(x,z,r,z+depth,y-1.2,y+height-.09,col)
   solid(x,z,r,z+depth)
   box(x-.12,z-.14,r+.12,z+depth+.12,y+height-.098,y+height+.095,tone(col,.84))
   if(z!==labelZ)continue
   const wall=(u,h,d)=>p(u,z-d,y+h)
   const n=Math.ceil((r-x)/7.4),m=Math.ceil(height/1.18)
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const a=mix(x,r,i/n),b=mix(x,r,(i+1)/n)
    const top=mix(-.4,height-.085,(j+1)/m),bottom=mix(-.4,height-.085,j/m)
    const shift=((i+4*j)%3)*4.75
    study(32,wall,a,b,bottom,top,.045,[357+shift,306],[302+shift,316],[302+shift,333],[357+shift,324],2,2,tone(0xffffff,.94+.048*Math.sin(i*19+j*1.7)))
   }
  }
 }
 const lawn=ellipse(center,63.8,20.7,10.7,72),y=ground(center,row)+.298
 band(lawn,y-.48,y,0x65753d,false)
 flat(lawn,0x87a348,0,y)
 const half=size*1.82
 solid(center-half,row,center+half,row+1.04)
}
export function screenLetters(title){
 const y=ground((495.6+end)/2,labelZ)
 group('North_gate_lettering')
 // The actual brush lettering, including the gaps between strokes, is
 // visible on the school photo. Keep the large Neusoft letters volumetric.
 const panel=(s,h,d)=>p(labelX-s,labelZ-d,y+h)
 projectQuad(panel,-9,8.61,baseline-.38,baseline+1.35,.092,
   [[296.5,345.35],[446.2,330.2],[446.2,364.8],[296.5,378.6]],9,4,0xffffff,32,810,540)
 title('精勤博学  学以致用',1192-labelX,labelZ-.16,ground(1192-(495.6+end)/2,labelZ)+baseline,scale*.89,180,0xd7cbb1,.11)
 title('Neusoft',center,row,ground(center,row)+.33,size,180,0x9d998b,1.02)
}
