// A3 faces the grass across the open west court. Read the original 1440 × 1080
// classroom photo together with the oblique cover of the 2025 employment report.
// Columns, panes, eaves and landings have depth. The door leaves stay closed.
import {p,box,face,quad,meta,loc,rect,ground,tone} from './mesh.mjs'
import {projectQuad} from './court.mjs'
const red=0x8d2b2e,trim=0x732026,white=0xf5f2e9,stone=0xb09b7d,metal=0xa7aca8
const block=(a,b,r,t,feature)=>meta.obstacles.push({id:'A3',pts:rect(a,b,r,t).map(q=>loc(...q)),feature})
export function lawnCourt(Y,roof){
 const put=(a,b,c,d,h,H,col)=>box(a,b,c,d,Y+h,Y+H,col)
 const at=(axis,edge,normal)=>(t,h,d)=>axis==='v'?p(edge+normal*d,t,Y+h):p(t,edge+normal*d,Y+h)
 function panel(w,l,r,h,k,d,D,c){
  // Work in the wall frame so small surveying rotations also apply to the frame.
  const points=[w(l,h,D),w(l,k,D),w(r,k,D),w(r,h,D)]
  const back=[w(l,h,d),w(l,k,d),w(r,k,d),w(r,h,d)]
  quad(...points,c)
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(points[i],back[i],back[j],points[j],tone(c,i===1?1.08:.85))}
 }
 function edging(w,a,b){
  const band=(l,r,h,k,d,c)=>panel(w,l,r,h,k,-.07,d,c)
  band(a,b,-.75,.974,.27,0x958370)
  band(a-.036,b+.036,.968,1.044,.328,0x9d9a86)
  band(a-.02,b+.02,1.045,1.177,.311,red)
  band(a-1.625,b+1.625,8.245,8.638,1.97,red)
  panel(w,a-1.641,b+1.641,8.186,8.291,1.83,2,trim)
  panel(w,a-1.6,b+1.6,8.203,8.235,-.07,1.85,white)
  for(let i=a+.8;i<b;i+=3.83){
   for(let j of [i,i+.16])face(w(j,7.8,.02),w(j,8.21,.02),w(j,8.21,1.68),white)
   quad(w(i,7.8,.02),w(i,8.21,1.68),w(i+.16,8.21,1.68),w(i+.16,7.8,.02),0xd6d4c9)
  }
 }
 function windows(w,a,b,n,options={}){
  // Recessed white spandrels sit between separate red beams and transoms.
  const bar=(l,r,h,k,d,c=red)=>panel(w,l,r,h,k,.028,d,c),step=(b-a)/n
  for(let i=0;i<=n;i++){
   let u=a+i*step
   bar(u-.32,u+.32,options.upper?4.75:1.03,8.236,.31)
  }
  for(let h of options.upper?[4.74,5.95,7.94]:[1.13,3.87,5.12,7.94])
   bar(a-.31,b+.31,h-.135,h+.102,.326,red)
  for(let i=0;i<n;i++){
   const l=a+i*step+.312,r=a+(i+1)*step-.312
   for(let j=options.upper?1:0;j<2;j++){
    const lo=j?(options.upper?4.8:5.198):1.19,hi=j?7.911:3.757
    if(!j&&options.solid&&i===1)continue
    const doors=options.door&&!j&&i===0
    const base=doors?.91:lo
    bar(l-.019,r+.018,base-.035,hi+.019,.121,0x482627)
    const x=[1093,1152,1219,1291][(i+(options.first?1:2))%4]
    const X=x+44,h=j?145-(x-1090)*.34:453-(x-1090)*.126
    const t=j?221-(x-1090)*.29:550-(x-1090)*.05
    projectQuad(w,l+.13,r-.13,base+.067,hi-.091,.13,[[x,h],[X,h-(j?14:5)],[X,t-(j?12.5:2)],[x,t]],2,2,0xe7edef,18,1440,1080)
    for(const u of [l+.076,r-.076])bar(u-.063,u+.063,base,hi,.222,trim)
    for(const u of [(l+r)/2,(l+r)/2-.052])bar(u-.018,u+.018,base,hi,.162,metal)
    bar(l+.1,r-.1,hi-.514,hi-.47,.157,metal)
    bar(l,r,lo+.572,lo+.764,.267,trim)
    bar(l,r,base-.057,base+.018,.37,0x87252a)
   }
  }
 }
 const west=at('v',675,-1)
 // The white end walls have no side windows on the two short returns.
 for(const [a,b] of [[327,378],[412,462]])edging(west,a,b)
 windows(west,352.03,369.13,3,{solid:true,first:true})
 windows(west,420.03,437.33,3)
 const courtN=at('u',378,1),courtS=at('u',412,-1),south=at('u',462,1)
 for(let court of [courtN,courtS]){
  edging(court,675,709)
  for(let i=0;i<3;i++)windows(court,677.05+i*10.94,685.82+i*10.94,3,{door:true})
 }
 for(let i=0;i<3;i++){
  const u=676.16+i*10.94
  for(let t=0;t<5;t++){
   const start=378+.488*t
   put(u,start,u+4.45,start+.51,-.67,.77-.146*t,0xbebdb0)
   put(u,411.49-.488*t,u+4.45,412-.488*t,-.67,.77-.146*t,0xbebdb0)
  }
  for(const t of [378,409.4])block(u-.31,t,u+4.75,t+2.6,'A3 side steps')
  for(const a of [u-.31,u+4.4]){
   put(a,378,a+.35,380.6,-.25,.64,0xb8b6a9)
   put(a,409.4,a+.35,412,-.25,.64,0xb8b6a9)
  }
 }
 edging(south,675,768)
 for(let i=0;i<3;i++)windows(south,678.21+18.93*i,692.9+18.93*i,4)
 // Separated stone blades, visible as two narrow faces with a dark reveal.
 for(let v of [345.4,444.2]){
  for(let sign of [-1,1]){
   const a=sign>0?v+1.77:v-3.19
   put(669.75,a,762,a+1.44,-1,11.8,stone)
   put(669.68,a-.05,762,a+1.53,11.772,11.936,0x827766)
   block(669.75,a,675.08,a+1.46,'A3 stone blade')
  }
  put(670.59,v-1.79,674.97,v+1.8,.02,11.42,0x28343b)
  for(const k of [.35,1.02,4.11,5.05,8.18,9.94,11.02])
   put(670.47,v-1.77,670.6,v+1.77,k,k+.082,0x65706c)
  put(670.38,v-.45,670.52,v+.45,5.85,6.29,0xc1c7bd)
  block(670.57,v-1.79,675,v+1.8,'A3 slot')
 }
 for(const u of [732.58,735.45]){
  put(u,327,u+1.72,465.71,7.58,11.71,stone)
  put(u-.085,327,u+1.8,465.78,11.7,11.91,0x877d6b)
  put(u,461,u+1.72,465.71,-.9,7.59,stone)
  block(u,461,u+1.72,465.71,'A3 south gable')
 }
 put(734.26,461.92,735.46,464.6,.25,11.57,0x434743)
 // A narrow return behind the tree is visible in the historical lawn view.
 windows(south,743.86,750.21,2)
 put(756.83,444,759.85,464.08,-1,11.94,stone)
 put(756.75,443.9,760,464.16,11.92,12.083,0x8a7b69)
 put(759.86,461.93,767.95,462.36,.49,8.16,0xf0ede3)
 block(756.83,461.94,759.85,464.08,'A3 return')
 for(const u of [738.3,755.7])put(u,462.04,u+.41,462.43,1.2,8.17,0x882c27)
 // Dark service deck behind the inner ridges. No steep roofs in the court.
 put(725.5,361.7,752.6,426,8.6,9.02,0x737577)
 put(726.2,362.3,752,425.4,9.019,9.056,0x414a4e)
 for(let i=0;i<6;i++)put(735.15,367+i*10,737.81,368.51+i*10,9.05,9.71,0x989c99)
 put(709,378,731,412,7.76,9.27,0xe1ddca)
 // Inner foyer and a pair of windows over the tiled entrance canopy.
 const enter=at('v',709,-1)
 put(708.78,378.02,709.18,411.98,-.8,1.05,0x958370)
 put(708.72,378,709,412,1.019,1.143,red)
 put(708.71,390.71,709,399.29,.27,3.48,0x5e4a43)
 for(let i=0;i<4;i++){
  const a=390.87+2.067*i
  put(708.57,a,708.72,a+1.969,.47,3.44,0x2a393e)
  put(708.47,a-.053,708.6,a+.053,.51,3.45,metal)
  put(708.49,a,708.61,a+1.969,2.81,2.88,metal)
 }
 for(let v of [394.67,395.33])put(708.37,v-.061,708.59,v+.061,1.36,1.9,0xbdc0b6)
 for(let a of [388.37,396.19])windows(enter,a,a+5.37,2,{upper:true})
 put(708.11,383.51,709.1,406.49,8.06,8.27,red)
 put(706.33,383.43,710,406.57,8.28,8.79,0xe2ded5)
 put(706.24,383.13,710.05,406.87,8.05,8.29,red)
 put(701.15,383.85,709,406.15,3.78,4.03,0xe1ddd1)
 roof(701.23,383.81,709.37,406.17,Y+4.03,.665,0x342f32,.59)
 put(700.46,383.22,701.24,406.78,3.85,4.044,red)
 for(let i=0;i<4;i++)put(700.73-.67*i,386,709,404,-.65,.52-i*.135,0xc4c0b0)
 const [x,z]=loc(698.68,386),[x1,z1]=loc(708.75,386)
 const w=Math.hypot(x1-x,z1-z)
 ;(meta.stairs??=[]).push({id:'A3 court',x,z,ux:(x1-x)/w,uz:(z1-z)/w,w,l:9,side:1,y:Y+.527})
 padCourt()
 function padCourt(){
  const paved=(a,b)=>p(a,b,ground(a,b)+.043)
  quad(paved(669,378),paved(669,412),paved(709,412),paved(709,378),0x9a9992)
 }
}
