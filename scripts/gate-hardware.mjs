import {readFileSync} from 'node:fs'
import {meta,tone} from './mesh.mjs'
import {siteFrame,paint,tools} from './barrier-parts.mjs'

const {sin,cos,PI,round,hypot}=Math
import {signage} from './release-mode.mjs'
const letters=JSON.parse(readFileSync(signage,'utf8'))
const silver=0xb9bfbd,porcelain=0xe2e4df,black=0x2f3336,red=0xc73b36,matte=0x4b5552
export function inscription(f,text,x,y,z,w,color,depth=.025,faceSide=1){
 const {width,tris,edges}=letters[text],scale=w/width
 const pt=([u,v],d)=>[x+(u-width/2)*scale*faceSide,y+v*scale,z+faceSide*d]
 for(const [a,b,c] of tris)f.tri(pt(a,0),pt(b,0),pt(c,0),color)
 for(const ring of edges)for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length]
  f.quad(pt(a,0),pt(a,-depth),pt(b,-depth),pt(b,0),tone(color,.64))
 }
}

// Rollers and bands touch the raised paving, not the bare grade underneath.
// The two diagonal pairs of each scissor face sit in different planes.
export function accordion(area,[u,v],[U,V],{count,height=1.61,chrome=false,apron=.094,wing=false}={}){
 const f=siteFrame(area,u,v,atan(v,u,V,U))
 const {box,beam,column,tube,solid}=f
 const length=hypot(U-u,V-v)/2,n=count??Math.max(3,round(length/.325)),pitch=length/n
 const color=chrome?0xaeb8bb:0x282a2c,mat=chrome?paint.steel:0
 const bottom=apron+.111,top=apron+height,z=.167
 const span=(k,h,d)=>[k*pitch,bottom+(top-bottom)*h,d]
 for(let k=0;k<=n;k++){
  const x=pitch*k
  for(const i of [-1,1]){
   column(x,i*z,.038,.041,bottom,top,color,mat)
   if(k%2===0||k===n){
    const r=apron+.069
    tube([x,r,i*z-.027],[x,r,i*z+.027],.069,0x222528,0,8)
    tube([x,r,i*z+.027*i],[x,r,i*z+.031*i],.044,0xc3c2bb,paint.steel,8)
   }
  }
  box(x-.021,-z-.019,x+.021,z+.019,top-.036,top+.003,tone(color,1.18),mat)
  if(k>=n)continue
  for(const i of [-1,1]){
   let c=tone(color,i>0?1.08:.94)
   // Narrow, X-shaped links pivot every second upright.
   if(k+2>n)continue
   for(const [a,b] of (i<0?[[.16,.61],[.47,.91]]:[[.14,.87]])){
    beam(span(k,a,i*(z-.037)),span(k+2,b,i*(z-.037)),.025,c,mat,.025,false)
    beam(span(k,b,i*(z-.066)),span(k+2,a,i*(z-.066)),.025,c,mat,.025,false)
   }
  }
  if(!chrome&&k%2===0)column(x,0,.019,.34,bottom+.397,bottom+.418,0x666761,paint.steel)
 }
 box(0,-.012,length,.012,bottom+.104,bottom+.121,color,mat)
 if(!chrome){
  // The lower band is perforated. Gaps stay open in the GLB and in WebGL.
  for(let j=0;j<6;j++){
   const y=bottom+.211+.053*j
   box(0,-.007,length,.007,y,y+.032,0x595959,0,false)
  }
 }
 solid(-.024,-.204,length+.024,.204)
 if(wing){
  column(length,0,.227,.523,apron+.036,top+.038,color,mat)
  column(length,0,.241,.55,top-.011,top+.06,tone(color,1.36),mat)
  solid(length-.115,-.27,length+.115,.27)
 }
}
function atan(v,u,V,U){return Math.atan2(V-v,U-u)*180/PI}

// Painted automatic boom. The arms are shown raised for the walk-through.
export function boom(f,x,z,dir,len,{pink=false,raised=true}={}){
 const {column,box,solid,tube,quad}=f
 const body=pink?0xbd2655:0xc7c7bd
 column(x,z,.48,.43,.06,.166,0x5b6262)
 column(x,z,.373,.344,.166,1.061,body)
 column(x,z,.377,.353,.992,1.127,0x444849)
 column(x,z,.352,.324,1.124,1.162,porcelain)
 for(const side of [-1,1]){
  column(x,z+.173*side,.265,.005,.712,.887,0x313a3d)
  column(x,z+.178*side,.085,.006,.799,.812,0xf2d073)
  column(x,z+.177*side,.221,.005,.242,.285,0xdee0dc)
 }
 const a=(raised?82.3:0)*PI/180,c=cos(a)*dir,s=sin(a)
 const pt=(t,h,d)=>[x+c*t-s*h*dir,.943+s*t+h*cos(a),z+.227+d]
 const strip=(b,e,w,color)=>{
  for(let j=0;j<4;j++){
   let k=(j+1)%4
   const corners=[[-w,-.027],[w,-.027],[w,.027],[-w,.027]]
   quad(pt(b,...corners[j]),pt(e,...corners[j]),pt(e,...corners[k]),pt(b,...corners[k]),color)
  }
 }
 strip(-.135,len,.052,porcelain)
 for(let b=.27;b<len-.3;b+=.645){
  for(const side of [-1,1])quad(pt(b,-.046,side*.028),pt(b+.285,-.046,side*.028),pt(b+.285,.046,side*.028),pt(b,.046,side*.028),red)
 }
 tube([x,.943,z+.167],[x,.943,z+.278],.084,0x484d4f,0,12)
 tube([x,.943,z+.278],[x,.943,z+.282],.037,0xb3b4ab,paint.steel,10)
 solid(x-.245,z-.221,x+.245,z+.279)
 if(!raised)solid(Math.min(x,x+dir*len),z+.193,Math.max(x,x+dir*len),z+.26)
}
export function bollard(f,x,z,r=.246,orb=true){
 const {post,solid}=f
 if(orb){
  // A near-complete pale granite sphere stands on two circular steps
  // in the school's 2026 enrolment photo.
  post(x,z,r*1.125,.049,.111,0xafafa7,0,16,r*1.08)
  post(x,z,r*1.012,.111,.154,0xc2c1b7,0,16,r*.922)
  const angle=i=>-.32*PI+.82*PI*i/10
  for(let i=0;i<10;i++){
   const a=angle(i),b=angle(i+1),y=.155+r*.844
   post(x,z,r*cos(a),y+r*sin(a),y+r*sin(b),0xb9bab3,0,18,i===9?0:r*cos(b),false)
  }
 }else{
  post(x,z,r,.044,.078,0x434749,0,12)
  post(x,z,r,.078,.169,0x666b6c,0,12,r*.637)
  post(x,z,r*.616,.169,.181,0xacaba0,0,12)
 }
 solid(x-r,z-r,x+r,z+r)
}
// A dual curved arm with a powder-coated steel pole, housing, and diffuser.
export function lantern(f,x,z,{height=6.4,arm=1.57,sides=[-1,1]}={}){
 const {post,tube,column,solid}=f
 post(x,z,.139,.03,.41,0x535754,0,8,.112)
 post(x,z,.089,.4,height+.21,0x939a9b,paint.steel,9,.055)
 post(x,z,.063,height+.2,height+.27,0x707877)
 for(const j of sides){
  const pt=k=>[x+j*arm*k,height+.15-.581*(2*k-1)**2,z]
  for(let i=0;i<7;i++)tube(pt(i/7),pt((i+1)/7),.032,0x7a807f,paint.steel,5,.032,false)
  const [u,v]=pt(1)
  post(u,z,.161,v-.10,v+.016,0x848988,0,10,.062)
  post(u,z,.09,v-.156,v-.1,0xdbe2d6,0,10,.156)
  ;(meta.streetLights??=[]).push(f.at(u,v-.145,z))
 }
 solid(x-.14,z-.14,x+.14,z+.14)
}
export function speedLimit(f,x,z){
 const {post,tube,solid}=f,h=2.14
 post(x,z,.033,.033,h+.125,0x6b7372,paint.steel)
 tube([x,h,z-.076],[x,h,z-.018],.286,red,0,36)
 tube([x,h,z-.079],[x,h,z-.076],.23,0xf4f1e5,0,36)
 tube([x,h,z-.018],[x,h,z-.016],.279,0x959b93,paint.steel,32)
 inscription(f,'15',x,h-.092,z-.082,.272,0x21282c,.002,-1)
 solid(x-.055,z-.055,x+.055,z+.055)
}

export function kiosk(f,x,z,w,d,{height=2.81,tinted=true,roof=.22}={}){
 const {column,solid}=f
 const h=height,shade=0x888e8d,trim=0xcacdc9
 column(x,z,w+.055,d+.055,-.154,.16,0xaeb0a8,paint.concrete)
 column(x,z,w,d,.16,.961,0xcbd0ce)
 column(x,z,w-.079,d-.074,.956,h-.276,tinted?0x477385:0x52676f,paint.glass)
 column(x,z,w+.045,d+.045,.951,.996,shade,paint.steel)
 for(const side of [-1,1]){
  for(const k of [-1,1])column(x+side*(w*.5-.036),z+k*(d*.5-.036),.102,.102,.168,h-.198,trim)
  for(let j=0;j<5;j++){
   const y=.205+.141*j
   column(x,z+side*d/2,w-.1,.009,y,y+.013,0xa1a8a9)
  }
  const count=Math.max(2,round(w/.84))
  for(let j=1;j<count;j++)column(x-w/2+j*w/count,z+side*d/2,.049,.064,.953,h-.23,trim)
  column(x,z+side*d/2,w,.059,h-.574,h-.536,trim)
  column(x+side*w/2,z,.065,.058,.953,h-.252,trim)
  column(x+side*w/2,z,.065,d,h-.574,h-.536,trim)
  column(x+side*w/2,z,.055,d,.939,.984,trim)
 }
 column(x,z,w+.115,d+.115,h-.286,h-.238,shade)
 column(x,z,w+roof,d+roof,h-.238,h-.075,0xd8dcd9)
 column(x,z,w+roof+.026,d+roof+.026,h-.075,h-.036,0x7a8081)
 column(x,z,w+roof,d+roof,h-.036,h,0xd8dcd8)
 solid(x-w*.5-.03,z-d*.5-.03,x+w*.5+.03,z+d*.5+.03)
}
// White posts and a shallow ridge roof, approximating the covered pedestrian
// lanes at the west campus entrance. The inner frames remain traversable.
export function coveredLanes(f,x,z,count,pitch,depth){
 const {box,column,quad,solid}=f
 const left=x-pitch*count/2,right=x+pitch*count/2,a=z-depth/2,b=z+depth/2
 for(let j=0;j<=count;j++){
  const k=left+j*pitch
  for(const t of [a,b]){
   column(k,t,.078,.078,.025,2.292,0xa4aaab,paint.steel)
   column(k,t,.114,.114,.054,.16,0x575f60)
  }
  column(k,z,.134,depth+.08,.164,.949,0xe0dfd7)
  column(k,z,.142,depth+.09,.949,.974,0xa5a7a5,paint.steel)
  column(k,z-.26,.127,.23,.974,1.208,0x40474a)
  column(k,z-.26,.083,.174,1.208,1.215,0x559282)
  column(k,z,.113,depth+.066,2.08,2.327,porcelain)
  solid(k-.071,a-.056,k+.071,b+.056)
 }
 for(const t of [a,b])column(x,t,right-left+.16,.096,2.179,2.333,0xc8cccb)
 for(const t of [a-.16,b+.16]){
  for(let j=0;j<count;j++){
   const u=left+j*pitch
   quad([u,2.306,t],[u+pitch,2.306,t],[u+pitch,2.506,z],[u,2.506,z],j%2?0xe2e4e1:0xedece5)
   column(u,t,.058,.142,2.238,2.368,0xa0a7a9)
  }
  column(x,t,right-left+.096,.093,2.222,2.322,0xdce1dd)
 }
 column(x,z,right-left+.035,.066,2.492,2.528,silver)
 for(let j=0;j<=count;j++)for(const t of [a-.046,b+.046]){
  const u=left+j*pitch
  f.beam([u,2.32,t],[u,2.517,z],.042,0xa5a9a7,paint.steel)
 }
}
export function canopy(f,x,z,w,d,c,{legs=true,h=2.24}={}){
 const {column,solid,quad,tri}=f
 const apex=[x,h+.705,z]
 const P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,h,z+b*d/2])
 for(let i=0;i<4;i++){
  const [u,,v]=P[i],[a,,b]=P[(i+1)%4]
  tri([u,h,v],apex,[a,h,b],tone(c,i%2?.955:1))
  quad([u,h,v],[a,h,b],[a,h-.14,b],[u,h-.14,v],tone(c,.84))
  if(legs){
   const tx=x+(u-x)*.92,tz=z+(v-z)*.92
   // The poles sit just inboard of the roof edge. Carry them up to
   // the sloping fly instead of leaving a visible gap above each leg.
   column(tx,tz,.04,.04,.016,h+.046,silver,paint.steel)
   column(tx,tz,.066,.066,h-.113,h+.055,0xd8dedb,paint.steel)
   const rx=x+(a-x)*.92,rz=z+(b-z)*.92
   f.beam([tx,h-.052,tz],[rx,h-.052,rz],.041,0xc5c9c9,paint.steel)
   f.beam([tx,h+.023,tz],[x,h+.666,z],.038,0xb8bfc1,paint.steel)
   solid(tx-.037,tz-.037,tx+.037,tz+.037)
  }
 }
 if(!legs){
  f.post(x,z,.033,.03,h+.701,silver,paint.steel)
  f.post(x,z,.156,.033,.132,0x7e8180)
  solid(x-.14,z-.14,x+.14,z+.14)
 }
}
export function jamb(f,x,z,h=2.56,width=.78){
 const {column,solid}=f
 column(x,z,width,width,-.183,h-.167,0xded8ce,paint.granite)
 column(x,z,width+.062,width+.062,.03,.162,0x9e9c93,paint.granite)
 column(x,z,width+.018,width+.018,h-.192,h-.137,0x615f5a)
 column(x,z,width+.126,width+.126,h-.137,h-.046,0x969588,paint.granite)
 column(x,z,width+.14,width+.14,h-.046,h,0xa6a196)
 solid(x-width/2-.03,z-width/2-.03,x+width/2+.03,z+width/2+.03)
}
export function closedLeaves(area,start,end){
 const [u,v]=start,[U,V]=end,f=siteFrame(area,u,v,atan(v,u,V,U)),len=hypot(U-u,V-v)/2
 const {column,solid,box,beam}=f,c=0x3d524b
 for(const side of [-1,1]){
  const a=side<0?.046:len/2+.012,b=side<0?len/2-.012:len-.046
  for(const y of [.124,.843,1.66])box(a,-.031,b,.031,y,y+.056,c)
  for(const x of [a,b])column(x,0,.058,.064,.115,1.729,c)
  const n=round((b-a)/.17)
  for(let j=1;j<n;j++)column(a+(b-a)*j/n,0,.025,.027,.134,1.75,c,0,false)
  const x=side<0?0:len
  column(x,0,.154,.143,-.085,1.827,c)
  column(x,0,.17,.16,1.827,1.872,tone(c,1.19))
  for(const y of [.188,1.36])f.post(x-side*.074,.041,.045,y,y+.202,0x727976,paint.steel)
 }
 column(len*.5,.059,.313,.056,.886,.951,0x898d88,paint.steel)
 column(len*.5,-.061,.305,.051,.89,.956,0xa1a39d,paint.steel)
 solid(-.075,-.085,len+.075,.085)
}
