// The east approach follows the two NSU environment images, 03_b and 04_b.
// Door, wings and folded front canopy share a single coordinate frame. The
// west recesses, atrium and side screens use the visible roof perimeter.
import {box,p,post,rect,loc,meta,quad,pad,ground,face,tone,ellipse,flat,line,smooth,g} from './mesh.mjs'
import {study} from './facades.mjs'
import {projectQuad} from './court.mjs'
const stone=0xb6ada0,plinth=0xa49582,edge=0xd4d5cd,metal=0x383e42
const folded=0x72827f,glazing=0x3c5b6a
export function library(q,base){
 const c=157.48,door=358.11,e=373.46,H=13.57,R=17.09
 const floor=ground(door,c)+.125
 const unit=(a,n,d)=>p(door+d,c-a,floor+n)
 const block=(x,z,r,b,l,h,col)=>box(x,z,r,b,floor+l,floor+h,col)
 const front=(l,r,d,f,h,k,col)=>block(door+d,c-r,door+f,c-l,h,k,col)
 const slab=(x,z,r,b,h,top=.46)=>{
  block(x,z,r,b,-1.89,h-top,stone)
  block(x+.16,z+.16,r-.16,b-.16,h-top,h-top+.06,0x918f89)
  for(let [a,v,i,j] of [[x,z,r,z+.47],[x,b-.47,r,b],[x,z,x+.47,b],[r-.47,z,r,b]]){
   block(a,v,i,j,h-top-.063,h-.05,stone)
   block(a-.028,v-.028,i+.028,j+.028,h-.05,h+.04,edge)
  }
 }
 const parts=q.rects
 for(let i of [0,1,2,3,4,6,7]){
  const [x,z,r,b]=parts[i]
  slab(x,z,r,b,i<3?R:H)
 }
 // Neutral breaks along the north and south walls. The number of bays is
 // estimated by the external piers. No readable signs were invented here.
 for(const side of [-1,1]){
  const edgeZ=side<0?99.6:215.35
  const wall=(l,r,a,b,h,k,m)=>block(l,edgeZ+side*a,r,edgeZ+side*b,h,k,m)
  wall(191.5,336.76,0,.29,-1.33,.34,plinth)
  wall(336.76,373.43,.03,.27,-1.36,.29,plinth)
  for(let i=0;i<12;i++){
   const u=193.4+11.88*i
   wall(u,u+3.74,-.09,1.88,-1.4,R-.086,stone)
   wall(u-.12,u+3.86,-.1,2.06,R-.09,R+.048,edge)
   for(let level=0;level<4;level++){
    const h=level*3.86+1.19
    wall(u+4.16,u+11.32,0,.115,h,h+2.57,0x232e36)
    wall(u+4.28,u+11.2,.115,.156,h+.08,h+2.46,glazing)
    for(let j=0;j<=3;j++)wall(u+4.19+2.324*j,u+4.32+2.324*j,.13,.326,h,h+2.5,metal)
    wall(u+4.14,u+11.37,.156,.409,h+1.84,h+1.91,metal)
    wall(u+4.01,u+11.56,.07,.6,h-.12,h+.014,edge)
   }
  }
  for(let i=0;i<3;i++){
   let h=.73+4*i
   for(let j=0;j<4;j++){
    const a=341+j*7.6
    wall(a,a+4.75,0,.08,h,h+3.41,glazing)
    wall(a+2.33,a+2.5,.077,.183,h,h+3.44,metal)
    wall(a,a+4.78,.077,.172,h+2.59,h+2.68,metal)
   }
  }
 }
 block(191,141.5,191.57,172,.47,15.84,glazing)
 for(let i=0;i<=9;i++)block(190.65,141.48+3.383*i,191.13,141.69+3.383*i,.31,16.01,edge)
 for(let j=0;j<=8;j++)block(190.73,141.36,191.06,172.25,.39+j*1.924,.5+j*1.924,metal)
 // Long glazed lantern with a slight twin fall and ventilators on the flat roof.
 block(220,133,290.36,180.5,R-.44,R+.59,0x707572)
 for(let side of [-1,1]){
  const glass=(u,z,k=0)=>p(u,156.75+side*z,floor+R+1.86-.054*z+k)
  for(let i=0;i<18;i++){
   const a=220.08+i*3.89,b=a+3.89
   quad(glass(a,0),glass(b,0),glass(b,23.74),glass(a,23.74),i%2?0x548096:0x517582)
   quad(glass(a,0,.054),glass(a+.167,0,.054),glass(a+.167,23.74,.054),glass(a,23.74,.054),0xb2c5cd)
  }
  for(let j=0;j<5;j++){
   const v=j*5.88
   quad(glass(220.1,v,.081),glass(290.1,v,.081),glass(290.1,v+.124,.081),glass(220.1,v+.124,.081),0xacb8bb)
  }
  for(let u of [220,290.31])face(glass(u,0),glass(u,23.75),glass(u,0,-1.282),0x777d7f)
  for(let j=0;j<6;j++){
   const v=c+side*48,u=201.23+21.85*j
   block(u,v-2.89,u+6.75,v+2.89,R-.31,R+1.02,0xced1d2)
   block(u-.118,v-2.99,u+6.93,v+3,R+1.02,R+1.12,edge)
   block(u-.02,v-2.17,u+.01,v+2.23,R-.04,R+.86,metal)
  }
 }
 // The two wings are seen obliquely. Recover individual glass bays from the
 // unobstructed north wing. Repeated south bays are an explicit symmetry prior.
 for(let side of [-1,1]){
  const here=(a,h,d)=>p(e+d,c-side*a,floor+h)
  const elem=(a,b,D,d,h,k,m)=>block(e+D,c-side*a,e+d,c-side*b,h,k,m)
  elem(25.635,57.84,0,.154,-1.2,.42,plinth)
  const starts=[688,719.5,749,777.4,804.5]
  const stops=[713.9,743.6,772.5,798.85]
  for(let j=0;j<4;j++){
   const l=31.13+j*6.57,r=l+5.52
   const x=starts[j],y=stops[j]
   const t=(x)=>228.4-(x-688)*.054,b=(x)=>343.4-(x-688)*.135
   const sample=[[x,t(x)],[y,t(y)],[y-1.55,b(y)],[x-1.55,b(x)]]
   if(side<0)sample.reverse(),sample.push(sample.shift()),sample.push(sample.shift())
   projectQuad(here,l,r,1.08,11.43,.088,sample,4,7,0xf6feff,38,901,507)
   for(let a of [l,r]){
    elem(a-.186,a+.189,.021,.36,1.02,11.544,stone)
    elem(a-.07,a+.07,.063,.181,1.12,11.46,metal)
   }
   elem(l,r,.086,.198,7.72,7.805,metal)
   elem(l,r,.13,.238,7.63,7.69,edge)
   elem(l,r,.1,.216,4.1,4.19,metal)
   elem(l-.11,r+.11,.06,.31,1.03,1.113,plinth)
   // Rounded red awning above each ground-floor window.
   for(let i=0;i<7;i++){
    const a=i*.231,t=a+.231
    const v=(s,t)=>here(s,3.69+.63*Math.cos(t),.18+1.66*Math.sin(t))
    quad(v(l-.028,a),v(r+.028,a),v(r+.028,t),v(l-.028,t),tone(0xbc0e21,1.2-.067*i))
    for(let s of [l-.028,r+.028])face(v(s,a),v(s,t),here(s,3.68,.18),0x961525)
   }
   elem(l-.03,r+.03,1.8,1.86,3.55,3.71,0xa90f1a)
  }
  // Lower roof over the centre and the stone returns on the two sides.
  const s=side
  front(s*10.49,s*18.52,-21.35,-.16,6.12,15.24,stone)
  front(s*10.47,s*18.73,-21.35,-.085,15.24,15.31,edge)
  front(s*18.54,s*25.61,-21.35,0,-1.05,13.38,stone)
  front(s*18.46,s*21.57,.01,.17,8.46,10.82,glazing)
  for(let h of [1.81,4.19,8.3,10.73])front(s*18.61,s*21.66,.069,.28,h,h+.08,metal)
  front(s*17.1,s*18.89,-.1,.05,-.71,3.92,glazing)
 }
 // Sunken foyer: the camera can see the original lobby sculpture through
 // the opening, on a second surface behind the door jambs.
 front(-18.55,18.55,-21.35,-6.27,-1.43,12.42,stone)
 front(-10.49,10.49,-21.35,-1.29,8,12.44,stone)
 front(-18.56,-6.66,-6.28,0,-1.43,7.94,stone)
 front(6.66,18.56,-6.28,0,-1.43,7.94,stone)
 front(-6.66,6.66,-6.28,0,4.74,11.65,stone)
 front(-6.77,6.77,-6.41,.46,-1.43,.012,0xc3bdab)
 front(-2.19,2.12,-.06,1.78,.012,.034,0xb85125)
 const photo=(l,r,T,B,D=0,h=0,k=0)=>{
  const span=13.38/688,step=4.77/491,scale=1-D/26
  const a=v=>((v-413)*span)*scale
  const y=v=>1.49+((491-v)*step-1.49)*scale
  study(20,unit,a(l),a(r),y(B)+h,y(T)+k,.22+D,[l,T],[r,T],[r,B],[l,B],4,3)
 }
 photo(69,757,0,213)
 photo(69,321,213,491)
 photo(507,757,213,491)
 photo(305,526,201,496,-6.08,-.025,.037)
 for(const s of [-1,1]){
  front(s*6.6,s*6.91,-6.09,1.04,-.28,4.905,stone)
  for(const v of [1.82,2.32,3.61,4.93])front(s*v-.055,s*v+.055,.14,.34,.025,2.76,0x20262a)
  front(s*1.83,s*2.02,-.91,.29,.02,2.78,metal)
  front(s*4.92,s*5.09,-.09,.61,0,3.31,0x252d30)
  front(s*2.31,s*2.36,.28,.53,1.16,1.64,edge)
 }
 front(-4.96,4.98,.17,.51,2.71,2.78,metal)
 front(-5.06,5.07,.22,.41,3.25,3.31,metal)
 // Folded standing-seam roof, including the return at both ends.
 const roof=(a,t,h=0)=>unit(a,12.47-5.4*t+h,-1.3+14.46*t)
 for(let i=-33;i<33;i++){
  const l=i*.553,r=l+.553,f=Math.abs(l+.275)<9.91?0:.482
  quad(roof(l,f),roof(r,f),roof(r,1),roof(l,1),folded)
  quad(roof(l,f,-.184),roof(r,f,-.184),roof(r,1,-.184),roof(l,1,-.184),0x6c726a)
  quad(roof(l,f,.035),roof(l+.036,f,.035),roof(l+.036,1,.035),roof(l,1,.035),0x8ca19b)
  quad(roof(l,1),roof(r,1),roof(r,1,-.184),roof(l,1,-.184),0x445857)
  if(f>0)quad(roof(l,f),roof(r,f),roof(r,f,-.184),roof(l,f,-.184),0x88978c)
 }
 for(let s of [-1,1]){
  let a=18.249*s
  quad(roof(a,.482),roof(a,1),roof(a,1,-.184),roof(a,.482,-.184),0x676f68)
  for(let j=0;j<2;j++)front((10.31+6*j)*s,(10.51+6*j)*s,-.58,12.76,6.76,6.98,0x5e6964)
 }
 const plaza=smooth([[356,139.5],[371,138.13],[378,141],[390,142],[401,146],[411,151],[412,162],[407,172],[401,174],[392,173],[386,174],[378,178],[357,175.6]],2)
 flat(plaza,0xc3bdab,.103)
 line(plaza,.39,0xb2ac99,.12,true)
 for(const j of [-1,1]){
  const z=c+j*18.7
  for(let u of [390.1,401.7]){
   const a=ground(u,z)
   post(u,z,.158,a+.05,a+3.76,edge,10,.082)
   post(u,z,.3,a,a+.31,metal)
   for(let offset of [-.83,0,.83]){
    let h=offset===0?3.82:3.55
    post(u,z+offset,.17,a+h-.49,a+h,edge,8,.23)
   }
   block(u-.065,z-.98,u+.063,z+.98,a-floor+3.03,a-floor+3.15,edge)
  }
 }
 // The freestanding notice board next to the door is textured from the same
 // campus view. It sits on the margin, clear of the central walking line.
 const board=(s,h,d)=>p(368.2+s,140.62-d,floor+h)
 block(368.12,140.66,374.29,141.02,-.31,1.89,metal)
 projectQuad(board,0,6.06,0,1.86,-.442,[[593,340],[625,351],[625,374],[593,362]],5,3,0xffffff,38,901,507)
 meta.obstacles.push({id:'A11',feature:'Library board',pts:rect(368,140.45,374.5,141.16).map(m=>loc(...m))})
 // Paired waste bins visible to the left of the photographed entry.
 for(let v of [166.65,168.55]){
  post(360.01,v,.617,floor,floor+.94,0x33393b,12,.78)
  post(360.01,v,.825,floor+.94,floor+1.035,0x2d3234,12)
  post(360.01,v,.61,floor+1.034,floor+1.042,0x111415,12)
 }
 return floor+R+1.98
}
