import {box,p,face,quad,cos,sin,PI} from './mesh.mjs'
import {study} from './facades.mjs'
const ivory=0xefeeec,shade=0xc2c5c4,slate=0x45515a,alum=0x899a9d
// On park12 the white edge of F2 folds across the south-east corner.
// Build the diagonal upper wall and ruled soffit, retaining the floor plate.
export function whiteCorner(y){
 const wall=(x,z,u,v,n,bottom,top,reverse=false)=>{
  const L=Math.hypot(x-u,z-v),dx=(u-x)/L,dz=(v-z)/L
  const at=(s,h,d)=>p(x+s*dx-d*dz,z+s*dz+d*dx,y+h)
  const panel=(l,r,a,b,d,col)=>quad(at(l,a,d),at(r,a,d),at(r,b,d),at(l,b,d),col)
  const cheek=(l,r,a,b,d,c)=>{
   panel(l,r,a,b,d,c)
   for(const q of [l,r])quad(at(q,a,d),at(q,a,-1.76),at(q,b,-1.76),at(q,b,d),shade)
  }
  const head=u=>bottom+(top-bottom)*u/L
  const step=L/n
  panel(0,L,-.6,11.96,-.96,0x303942)
  for(let i=0;i<n;i++){
   const l=i*step,r=l+step,w=i?step*.23:step*.305
   const a=l+w,b=r-step*.19,m=(a+b)/2
   const high=Math.min(head(a),head(b))-.94
   cheek(l,a,-1.17,head(a),0,ivory)
   cheek(b,r,-1.17,head(b),0,ivory)
   panel(a,b,.16,high,-.435,0x3c5b6a)
   for(let j=0;j<3;j++){
    const h=.31+j*3.47,t=Math.min(h+3.301,high)
    if(t<h+.27)break
    study(30,at,a+.06,b-.06,h,t,-.37,...(reverse?[[759,75],[802,50],[830,192],[783,215]]:[[219,150],[257,163],[253,273],[213,268]]),2,2,reverse?0xcad6db:0xa5b5be)
    panel(a,b,t-.046,t+.087,-.28,slate)
    panel(a,b,h+1.07,h+1.12,-.29,slate)
    for(const q of [a,m,b])panel(q-.064,q+.064,h-.09,t+.1,-.262,slate)
   }
   quad(at(l,head(l)+.01,.02),at(r,head(r)+.01,.02),at(r,high,.02),at(l,high,.02),ivory)
   for(let j=1;j<14;j++){
    const h=j*.965
    if(h+1>head(l)||h+1>head(r))break
    panel(l,a,h,h+.022,.033,shade);panel(b,r,h,h+.022,.033,shade)
   }
   panel(r-.036,r+.014,.1,Math.min(head(l),head(r))-.04,.039,shade)
  }
 }
 wall(540,854.22,588.66,854.22,4,13.36,10.67)
 wall(588.66,854.22,588.66,812.23,4,10.67,13.36,true)
 const at=(a,b,h)=>p(a,b,y+h)
 const pt=(t,r,up=0)=>{
  const u=540+48.66*t,v=812.23+41.99*t
  return at(u+(588.66-u)*r,854.22+(v-854.22)*r,13.36+(10.67-13.36)*t+up)
 }
 box(535.38,850.09,540,854.125,y-.8,y+15.23,0x394544)
 for(let j=0;j<3;j++){
  const y0=y+j*4.41+.63
  box(535.43,854.13,539.92,854.29,y0,y0+2.89,0x3c5b6a)
  box(535.55,854.32,539.97,854.5,y0+2.07,y0+2.126,slate)
 }
 // Two lower corner walls join the diagonal plane to the cap.
 const seamCol=0xb4b6b5
 for(let i=0;i<18;i++){
  const a=i/18,b=(i+1)/18
  const panel=(t,h)=>pt(0,t,h-13.36)
  quad(panel(a,13.32),panel(a,15.25),panel(b,15.25),panel(b,13.32),ivory)
  for(let j=0;j<9;j++){
   const l=j/9,r=(j+1)/9
   face(pt(l,a),pt(l,b),pt(r,b),i%3===1?0xf5f4ef:ivory)
   face(pt(l,a),pt(r,b),pt(r,a),i%3===1?0xf5f4ef:ivory)
   quad(pt(l,a,.01),pt(l,a+.0016,.01),pt(r,a+.0016,.01),pt(r,a,.01),seamCol)
   quad(pt(l,a,.012),pt(l,b,.012),pt(l+.003,b,.012),pt(l+.003,a,.012),seamCol)
  }
  quad(panel(a,15.27),panel(a,15.39),panel(b,15.39),panel(b,15.27),alum)
  quad(panel(a,13.33),panel(a,13.39),panel(b,13.39),panel(b,13.33),seamCol)
  quad(panel(a,13.35),panel(a,15.26),panel(a+.0016,15.26),panel(a+.0016,13.35),seamCol)
 }
 // Slanted metal coping and inner roof plane.
 const a=at(540,854.22,15.26),b=at(588.66,812.23,15.26),c=at(540,812.23,15.26)
 face(a,b,c,0x88949a)
 quad(b,c,at(540,812.23,11.72),at(588.66,812.23,11.72),shade)
 quad(c,a,at(540,854.22,11.7),at(540,812.23,11.7),slate)
 box(493.1,816,540.15,853.9,y+11.8,y+15.029,0x909398)
 for(let j=0;j<6;j++)box(498+6.22*j,817.3,498.18+6.22*j,853.32,y+15.024,y+15.093,0x818892)
 // The western return appears lower than the peaked portal.
 const west=(u,h,d)=>p(u,854.5+d,y+h)
 const ramp=(x)=>10.57+2.87*(x-435.5)/55.03
 for(let i=0;i<5;i++){
  const l=435.5+i*11.006,r=l+11.006
  const a=l+2.274,b=r-2.021
  const h=ramp(l)-.81
  box(l,852.64,a,854.32,y-1.22,y+ramp(l),ivory)
  box(b,852.64,r,854.32,y-1.22,y+ramp(r),ivory)
  for(let k=0;k<3;k++){
   const u=k*3.3+.224,v=Math.min(h,u+3.15)
   study(30,west,a-.02,b+.017,u,v,-.42,[220,149],[257,163],[253,273],[213,268],2,3,0xb4c0cf)
   box(a,854.09,b,854.21,y+v-.05,y+v+.056,slate)
   box((a+b)*.5-.06,854.086,(a+b)*.5+.06,854.265,y+u,y+v,slate)
  }
  quad(west(l,h,-.16),west(r,h,-.16),west(r,ramp(r),-.16),west(l,ramp(l),-.16),ivory)
  for(let j=1;j<10;j++)for(let [x1,x2]of [[l,a],[b,r]])quad(west(x1,j,-.14),west(x2,j,-.14),west(x2,j+.023,-.14),west(x1,j+.023,-.14),shade)
 }
 for(let x of [434.89,490.5])box(x,852.3,x+2.58,854.37,y-.38,y+ramp(x),slate)
 box(435.46,836.11,493.02,852,y+11.77,y+12.135,0x9ba4a9)
 // Central split and panel joints on the two rose-coloured gate leaves.
 for(let i=-5;i<=5;i++){
  const u=514+3.91*i
  const h=Math.abs(i)<3?5.15:0
  box(u-.023,858.012,u+.023,858.032,y+h,y+15.31,0x874f57)
 }
 for(let h=1;h<15.2;h+=1.28){
  for(const [a,b] of h<=5.14?[[493.15,505.74],[522.26,534.86]]:[[493.15,534.86]])box(a,858.012,b,858.026,y+h,y+h+.023,0x854e57)
 }
 for(let k=0;k<3;k++)box(513.48,858.025,514.5,858.089,y+5.26+3.45*k,y+8.59+3.45*k,k===1?0x3c5b6a:0x394149)
 // Shallow light strips under the stone archway.
 for(let i=0;i<18;i++){
  const p1=(a,z,h)=>at(514+(8.09-h)*cos(PI*a/18),z,1.067+(4.031-h*.5)*sin(PI*a/18))
  quad(p1(i,857.86,.108),p1(i+1,857.86,.108),p1(i+1,857.63,.108),p1(i,857.63,.108),0xffe9ac)
 }
}
