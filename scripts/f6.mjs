// F6. The isolated footprint, eastern playing fields and bands across the
// roof are visible from above. The three outdoor views in the December CS
// article overlap over the tiled plinth, a square pier and a recessed stair.
// The side facing the apartments is a hypothesis. No interior is surveyed.
// Horizontal coordinates are 0.5 m cells on grid F. All heights are metres.
import {box,loc,g,p,quad,face,pad,rect,meta,rand,tone,ground} from './mesh.mjs'
const {min,max,hypot,abs,round,sin}=Math
const limestone=0xe7e3db,grout=0x797677,rose=0xa0666c,berry=0x754750
const stone=0xb6ada0,baseStone=0x9d9a86,slate=0x343c41,al=0x858b8d
const glass=i=>[0x325c70,0x487182,0x355c75,0x3c5b6a,0x325c70,0x414e55][Math.floor(5.999*(.5+.5*sin(1.79*i+sin(i*61.173)*244.3)))]

function oldScatter(q,j){
 // Preserve subsequent random draws for plants and buildings unrelated to F6.
 const ring=rect(...q.rects[j]),levels=q.rects[j][4]||q.levels
 for(let t=0;t<4;t++){
  const [a,b]=ring[t],[c,d]=ring[(t+1)%4],L=hypot(a-c,b-d)
  const N=max(1,round((L-3)/8.2))
  for(let i=0;i<N;i++){
   const f=(1.5+(i+.5)*(L-3)/N)/L,x=a+(c-a)*f+(d-b)/L,z=b+(d-b)*f-(c-a)/L
   if(!q.rects.some(([l,u,r,v],k)=>j!==k&&x>l&&x<r&&z>u&&z<v)){
    for(let h=0;h<levels*2;h++)rand()
   }
  }
 }
}
function surface(x,z,r,b,y){
 const L=hypot(x-r,z-b),u=(r-x)/L,v=(b-z)/L
 const at=(t,k,w)=>p(x+t*u+w*v,z+t*v-w*u,y+k)
 const paint=(a,c,l,h,w,col)=>quad(at(a,l,w),at(a,h,w),at(c,h,w),at(c,l,w),col)
 const block=(a,c,l,h,w,d,col)=>{
  const ax=x+a*u+w*v,bx=x+c*u+d*v,az=z+a*v-w*u,bz=z+c*v-d*u
  box(min(ax,bx),min(az,bz),max(ax,bx),max(az,bz),y+l,y+h,col)
 }
 function skin(a,c,l,h,d,col,tall=1.055,gap=2.37){
  block(a,c,l,h,-.075,d,col)
  const m=max(1,round((c-a)/gap)),n=max(1,round((h-l)/tall))
  const line=col===rose?berry:grout
  for(let i=1;i<m;i++){
   const t=a+(c-a)*i/m
   paint(t-.009,t+.009,l,h,d+.015,line)
  }
  for(let j=1;j<n;j++){
   const s=l+(h-l)*j/n
   paint(a,c,s-.005,s+.005,d+.019,line)
  }
 }
 return {L,paint,block,skin,at}
}
function curtain(w,a,b,low,high,n,seed=1,d=.152){
 const {paint,block}=w
 const step=(b-a)/n
 paint(a,b,low,high,d,slate)
 for(let i=0;i<n;i++){
  const x=a+i*step
  paint(x+.065,x+step-.065,low+.078,high-.064,d+.023,glass(33*i+seed))
  paint(x,x+.091,low,high,d+.059,slate)
 }
 for(let h of [low,high-.067,high-.687]){
  paint(a,b,h,h+.067,d+.076,slate)
 }
 block(a,b,low-.042,low+.052,d-.04,d+.13,0x878983)
}
function streetFace(w,count,seq,flipped=false){
 const {paint,block,skin,L}=w,s=L/count
 // Vertical panel joints are taken from the covered entrance. Spacing of
 // the glazed bays on unobserved sides is inferred from the F3 street.
 for(let i=0;i<count;i++){
  const a=s*i,b=s*(i+1)
  const j=flipped?count-i-1:i
  if(j===0||j===count-1||j===Math.floor(count/2)){
   skin(a,b,-1.28,17.91,.44,rose)
   const m=.5*(a+b)
   for(let k=0;k<4;k++){
    const h=k*4.18+.585
    paint(m-.89,m+.89,h,h+3.93,.462,slate)
    paint(m-.713,m+.713,h+.139,h+3.59,.49,glass(i*4+k+4))
    paint(m-.713,m+.713,h+1.02,h+1.1,.52,slate)
   }
   block(a,b,17.9,18.075,.005,.463,berry)
   continue
  }
  const projected=1.01*(i%3===1)
  const depth=.51+projected,window=.17+projected
  const l=a+s*.226,r=b-s*.226
  if(projected)block(a,b,-1.46,17.42,.076,projected,limestone)
  skin(a,l,-1.21,17.2,depth,limestone,1.052,3.88)
  skin(r,b,-1.21,17.2,depth,limestone,1.052,3.88)
  block(l,r,-1.41,.604,.074,depth,stone)
  for(let k=0;k<4;k++){
   const h=.611+k*4.11
   curtain(w,l,r,h,h+3.39,3,seq*37+i*13+k*7,window)
   block(l,r,h+3.39,h+4.125,window-.09,window+.115,0x30363c)
   for(let g=0;g<4;g++)paint(l,r,h+3.48+g*.099,h+3.52+g*.099,window+.151,0x666668)
  }
  block(a,b,16.99,17.44,.012,depth+.061,limestone)
  block(a,b,17.416,17.515,.001,depth+.16,0x8f9291)
 }
}
function roof(Y){
 const sheet=(x,z,r,b,ha,hb,col)=>{
  face(p(x,z,Y+ha),p(x,b,Y+hb),p(r,b,Y+hb),col,p(r,z,Y+ha),{mat:0})
 }
 // Five parallel bands can be separated between the two light roof edges.
 // Rise, end caps and subdivision into panes are not measurable in the plan.
 const rows=[]
 box(835,773,957,910,Y+16.83,Y+17.17,0x909190)
 for(let j=0;j<5;j++){
  const z=793+j*17.18,b=z+16.24,mid=z+8.12
  const x=858.19,r=922.42
  rows.push([z,b])
  for(let [a,c,ha,hb] of [[z,mid,17.415,19.112],[mid,b,19.112,17.415]]){
   sheet(x,a,r,c,ha,hb,0xa2acae)
   for(let i=0;i<16;i++){
    let l=x+(r-x)*i/16,t=x+(r-x)*(i+1)/16
    for(let u=0;u<2;u++){
     const g=.5*u+.016,k=.5*u+.484
     sheet(l+.053,a+(c-a)*g,t-.053,a+(c-a)*k,ha+(hb-ha)*g+.057,ha+(hb-ha)*k+.057,tone(0x77939d,.81+sin(71*i+j+6*u)*.05))
    }
   }
  }
  box(x-.14,mid-.18,r+.14,mid+.18,Y+19.01,Y+19.2,0xcdccc4)
  for(let t of [x,r])face(p(t,z,Y+17.4),p(t,mid,Y+19.112),p(t,b,Y+17.4),0x737e82)
  box(x,z,r,b,Y+17.15,Y+17.416,al)
  for(let [a,c]of [[835.1,x],[r,956.9]]){
   box(a,z+.98,c,b-1.12,Y+17.151,Y+18.19,0xb6ada0)
   box(a-.25,z+.81,c+.25,b-.97,Y+18.14,Y+18.32,0x969895)
   for(let k=1;k<6;k++){
    let q=a+k*(c-a)/6
    box(q-.049,z+.76,q+.049,b-.94,Y+18.31,Y+18.375,al)
   }
  }
 }
 for(const [x,z,r,b]of [[835.4,773.1,949.6,791.72],[834.6,891.7,949.6,912]]){
  box(x,z,r,b,Y+17.10,Y+18.32,0x99978c)
  box(x-.12,z-.13,r+.13,b+.13,Y+18.32,Y+18.538,limestone)
  const guards=[[x,z,r,z+.64],[x,b-.62,r,b],[x,z,x+.64,b],[r-.64,z,r,b]]
  for(let wall of guards)box(...wall,Y+18.49,Y+18.915,0xc6c7bf)
 }
 for(let i=0;i<7;i++){
  const x=836.25+15.83*i
  box(x,879.33,x+15.6,891.53,Y+17.1,Y+17.82,0x40484d)
  for(let j=0;j<5;j++)box(x+j*3.17,879.4,x+j*3.17+.071,891.44,Y+17.78,Y+17.916,al)
 }
 for(let x of [849,851.4,853.8,886,888.4,890.8]){
  box(x,776,x+1.84,778.4,Y+18.5,Y+19.73,0x888c8c)
 }
 return rows
}

function porch(Y,obstacle){
 const u0=852,u1=869.8,lip=750.15,deep=763.62,deck=1.348
 // The separate blocks keep the landing open for a pedestrian. There is
 // no route into the library or through the visible indoor stair flight.
 const block=(x,z,r,b)=>obstacle(rect(x,z,r,b),'F6')
 block(u1,753,937,deep);block(u0,deep,937,772)
 block(u0,753.06,854.88,756.17)
 box(u1,753,937,772,Y-1.45,Y+14.35,limestone)
 box(u0,deep+7.32,u1,772,Y-1.45,Y+14.34,stone)
 box(u0,deep,854.9,deep+7.32,Y-1.45,Y+5.79,stone)
 box(863.1,deep,u1,deep+7.32,Y-1.45,Y+5.79,stone)
 box(854.9,deep,863.1,deep+7.32,Y-1.39,Y+deck,baseStone)
 box(u0,deep,u1,deep+7.32,Y+5.79,Y+14.34,limestone)
 box(u0,753,u1,deep,Y+5.789,Y+14.35,limestone)
 // The landing is set partway up the natural north-south gradient.
 const foundation=ground(860.9,lip)-Y+.075,h=(deck-foundation)/4
 for(let i=0;i<4;i++){
  const v=lip+i*.753
  box(u0,v,u1,deep+.04,Y-.5,Y+foundation+h*(i+1),0xd2c7af)
  box(u0,v-.038,u1,v+.042,Y+foundation+h*(i+1)-.024,Y+foundation+h*(i+1)+.002,0x777775)
 }
 const pier=surface(u0,753.06,854.88,753.06,Y)
 box(u0,753.06,854.88,756.17,Y+.37,Y+6.14,limestone)
 pier.skin(0,pier.L,deck,5.795,.094,limestone,.73,1.54)
 surface(u0,756.17,u0,753.06,Y).skin(0,3.11,deck,5.79,.079,limestone,.73,1.57)
 surface(854.88,753.06,854.88,756.17,Y).skin(0,3.11,deck,5.79,.079,limestone,.73,1.57)
 const window=surface(u1,deep,u1,753,Y)
 curtain(window,.07,window.L-.091,deck+.114,5.77,6,193)
 const back=surface(863,deep,869.81,deep,Y)
 curtain(back,0,back.L,deck+.049,5.787,3,12,.336)
 for(let q of [2.62,3.52])back.block(q,q+.083,deck+.93,deck+1.67,.425,.594,al)
 // The last visible treads disappear into a deep shadow. The part in
 // shadow is capped, rather than generating an unobserved interior.
 const recess=surface(854.9,deep+6.46,863.1,deep+6.46,Y)
 recess.block(0,recess.L,deck,5.78,.01,.17,0x2d3537)
 // Shadowed return and small bright opening above the stair. Keep the
 // unobserved space closed and recessed instead of extending a floor plan.
 recess.block(.18,1.78,deck+1.406,5.79,.18,.897,0x4d5354)
 recess.paint(1.85,7.86,deck+1.661,5.73,.237,0x373f44)
 for(let j=0;j<4;j++){
  const l=2.618+j*.65
  recess.paint(l,l+.561,4.921,5.72,.27,0x87999e)
  recess.paint(l,l+.561,5.302,5.359,.28,0x424853)
 }
 recess.block(2.5,5.2,4.827,4.912,.17,.43,0x676866)
 recess.block(5.27,7.91,deck+1.44,5.8,.26,1.07,0x3c4244)
 recess.block(.13,8.03,deck+1.489,deck+1.56,.18,1.5,0x777978)
 for(let i=0;i<11;i++){
  const y=deck+(11-i)*.143
  recess.block(.24,recess.L-.24,y-.145,y,.958+i*.493,1.494+i*.493,0x858583)
  recess.paint(.24,recess.L-.24,y-.025,y,1.527+i*.493,0xb0b1ab)
 }

 for(let a of [0,recess.L-.24])recess.block(a,a+.24,deck,deck+.72,1.11,6.48,stone)
 // Repeated panel joints on the soffit are also visible above the awning.
 for(let i=0;i<=8;i++){
  const x=u0+.06+i*(u1-u0-.12)/8
  box(x-.008,753.06,x+.009,deep,Y+5.77,Y+5.79,grout)
 }
 for(let j=0;j<=5;j++){
  const z=753.04+j*2.103
  box(u0,z-.012,u1,z+.01,Y+5.763,Y+5.796,grout)
 }
 const front=surface(852,753,937,753,Y)
 front.skin(0,17.8,5.79,14.37,.17,limestone)
 front.skin(17.8,22.64,-.46,14.37,.24,rose)
 for(let k=0;k<2;k++)curtain(front,2.49,15.26,6.16+k*3.88,9.616+k*3.88,5,19+k,.24)
 for(let k=0;k<6;k++){
  const x=22.64+8.52*k
  front.skin(x,x+2.47,-1,14.35,.586,limestone)
  curtain(front,x+2.47,x+8.52,.595,5.227,3,33+k)
  for(let t=0;t<2;t++)curtain(front,x+2.47,x+8.52,5.95+t*3.89,9.41+t*3.89,3,66+k+t)
  front.block(x+2.47,x+8.52,5.14,5.89,.05,.398,slate)
 }
 front.skin(73.76,85,-1.1,14.38,.395,rose)
 curtain(front,78.41,80.47,1.31,12.637,1,32,.437)
 const side=surface(852,772,852,753,Y)
 side.skin(0,8.38,-1.1,14.39,.23,rose)
 side.skin(8.38,side.L,5.77,14.39,.163,limestone)
 const east=surface(937,753,937,772,Y)
 east.skin(0,19,-1.1,14.39,.3,rose)
 for(let h=0;h<3;h++)curtain(east,2.08,16.92,.866+4.364*h,4.704+4.364*h,5,33*h,.41)
 box(851.45,752.46,937.6,772.24,Y+14.31,Y+14.559,0x898e8a)
 box(851.76,752.79,937.33,753.24,Y+14.54,Y+14.937,limestone)
 // The walk uses the same continuous height profile as the other steps.
 const [x,z]=loc(u1,lip),[a,b]=loc(u1,deep)
 const w=hypot(a-x,b-z)
 ;(meta.stairs??=[]).push({id:'F6',x,z,ux:(a-x)/w,uz:(b-z)/w,w,l:(u1-u0)/2,side:1,y:Y+deck+.006,run:1.411})
}
export function f6(q,j,Y,obstacle){
 oldScatter(q,j)
 if(j===1){
  porch(Y,obstacle)
  return Y+14.937
 }
 const [x,z,r,b]=q.rects[0]
 obstacle(rect(x,z,r,b),q.id)
 pad(x-2,z-2,r+2,b+2,0xd2c7af,.043)
 pad(834,748.67,950,772.8,0xd7cebc,.0492)
 box(x,z,r,b,Y-1.85,Y+17.18,limestone)
 box(x-.12,z-.12,r+.12,b+.12,Y-1.46,Y+.16,baseStone)
 streetFace(surface(x,b,x,z,Y),13,1)
 streetFace(surface(r,z,r,b,Y),13,41,true)
 streetFace(surface(r,b,x,b,Y),12,18)
 streetFace(surface(x,z,852,z,Y),2,11)
 streetFace(surface(937,z,r,z,Y),2,34)
 const top=surface(852,z,937,z,Y)
 top.skin(0,top.L,14.38,17.367,.338,limestone)
 const bands=roof(Y)
 meta.f6={estimated:true,bands,orientationVerified:false,ref:'CS E3117778, NSU 3819',porch:loc(861,758),widthM:62}
 return Y+19.73
}
