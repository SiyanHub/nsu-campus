// Oblique 2024 school image: southern boundary of the health park.
// Dimensions are estimates in the same 0.5-m grid as F1, F2 and F3.
import {meta,group,loc,g,p,quad,pad,flat,post,line,box,ground,rect,cos,sin,hypot,mix} from './mesh.mjs'
import {tube} from './landmarks.mjs'
import {parkedCars} from './vehicles.mjs'
const cream=0xb6b4a5,iron=0x43474b,bronze=0x394138
export function curb(chain,width=.29,bottom=.047,top=.146){
 for(let i=1;i<chain.length;i++){
  const [x,z]=chain[i-1],[u,v]=chain[i]
  const length=hypot(x-u,z-v),dx=(u-x)/length,dz=(v-z)/length
  const pt=(t,k,h)=>g(x+dx*t-dz*k*width,z+dz*t+dx*k*width,h)
  let n=Math.max(1,Math.round(length/2.09))
  for(let i=0;i<n;i++){
   const a=length*i/n,b=length*(i+1)/n
   const c=pt(a,-.5,top),d=pt(b,-.5,top),e=pt(b,.5,top),f=pt(a,.5,top)
   quad(pt(a,-.5,bottom),c,d,pt(b,-.5,bottom),0x8b8b81)
   quad(pt(b,.5,bottom),e,f,pt(a,.5,bottom),0x9b9b91)
   const s=(i*27+Math.round(x*181+v*73))%23
   quad(c,f,e,d,s<4?0xb5b5ad:s<16?cream:0xc7c5ba)
   const l=b-.025
   quad(pt(l,-.5,top+.001),pt(l,.5,top+.001),pt(b,.5,top+.001),pt(b,-.5,top+.001),0x756f67)
  }
 }
}
export function parkingCurbs(pt,n){
 curb([pt(0,9.2),pt(0,0),pt(n*4.9,0),pt(n*4.9,9.2)])
 for(let i=0;i<n;i++){
  const u=4.9*i
  for(let a of [u+.48,u+3.18]){
   let p0=pt(a,1.18),p1=pt(a+1.13,1.18)
   tube(g(...p0,.133),g(...p1,.133),.071,.071,0x343633,0,6)
   tube(g(...pt(a+.31,1.18),.137),g(...pt(a+.77,1.18),.137),.072,.072,0xdeb649,0,6)
  }
 }
}
function light(u,v,east,south,h,d=1){
 const y=ground(u,v)
 const head=(a,r,b)=>p(u+a*east+south*b,v+a*south-east*b,y+r)
 const beam=(x,z,h,a,b,k,r,t,c)=>tube(head(x,h,z),head(a,k,b),r,t,c,0,6)
 const metal=0x535d5d
 post(u,v,.315,y-.07,y+.37,iron,8,.26)
 post(u,v,.171,y+.28,y+h,metal,9,.084)
 for(let k=0;k<6;k++){
  let a=d*k/6,b=d*(k+1)/6
  beam(a,0,h+.46*sin(1.57*a/d),b,0,h+.46*sin(1.57*b/d),.043,.043,iron)
 }
 const a=d-.18,b=d+.97
 for(let k of [0,1]){
  let r=h+.41+.09*k
  quad(head(a,r,-.28),head(a,r,.28),head(b,r,.25),head(b,r,-.25),k?metal:0xffe9ac)
 }
 for(let k of [-1,1])quad(head(a,h+.41,.28*k),head(a,h+.5,.28*k),head(b,h+.5,.25*k),head(b,h+.41,.25*k),metal)
 meta.plants.push(loc(u,v))
 ;(meta.streetLights??=[]).push(head(d+.35,h+.389,0))
}
export function treeCourt(exclude){
 // Near-side curb in park08. Three trees and a wedge-shaped planting bed.
 const bed=[[603.1,811.82],[606.6,811.7],[608.05,814],[608.04,828.69],[604,826.2],[602.3,822.06],[601.7,817.3],[602,814.22]]
 const bank=[[587.5,791.9],[590.3,793],[590.17,806],[589.43,815.5],[587.53,816.4]]
 for(const q of [bed,bank]){
  flat(q,0x454638,.112)
  curb([...q,q[0]],.32,.048,.186)
  exclude(q)
 }
 line([[601.08,817.3],[601.62,822.36],[603.59,826.69],[607.94,829.31]],.21,0xdda438,.102)
 for(let i=0;i<4;i++){
  let x=606.3+.32*i,y=ground(x,828.81)
  box(x,828.1,x+.3,828.72,y+.12,y+.46,i%2?0x202725:0x343836)
 }
 // Offset stripes and tree strip on the walk towards F3.
 pad(558.1,859.6,687.9,864.1,0xd2c7af,.052)
 curb([[558,859.6],[587.6,859.6]])
 curb([[607,864.1],[689,864.1]])
}
export function southernRoad(exclude){
 group('South_boulevard',3)
 // The public through-road is in OSM. The table of projected stripe samples
 // is in checks/health.json. Its curb-to-curb width is already in the model.
 const a=125,b=1014
 for(const z of [984.75,985.42])line([[a,z+.58],[b,z]],.205,0xd4b979,.089)
 for(const side of [-1,1]){
  const north=side<0,rz=north?966.47:1004.04
  const pt=(u,d)=>[u,rz+.62*(b-u)/(b-a)+side*d]
  for(let k=a;k<b-8;k+=18)line([pt(k,-11.06),pt(k+7.4,-11.06)],.218,0xe2e1d7,.087)
  line([pt(a,-4.83),pt(b,-4.83)],.205,0xe2e1d7,.09)
  // Tree wells, broken curbs across the entries, service edge and drain grates.
  const broken=north?[[a,275],[307,503.7],[539,b]]:[[a,b]]
  for(let [l,r] of broken){
   const row=[pt(l,0),pt(r,0),pt(r,6.35),pt(l,6.35)]
   flat(row,0xd0c3a8,.065);exclude(row)
   curb([pt(l,0),pt(r,0)])
   line([pt(l,4.4),pt(r,4.4)],.6,0xd6be90,.076)
   for(let k=l+2;k<r-12;k+=12){
    line([pt(k,-4.76),pt(k,-.31)],.14,0xe9e5d8,.092)
    if((k-l-2)%48===0){
     flat([pt(k,-1.07),pt(k+1.36,-1.07),pt(k+1.36,-.18),pt(k,-.18)],0x393d40,.074)
     for(let i=0;i<8;i++){
      const u=k+.16*i
      line([pt(u,-1.04),pt(u,-.19)],.051,0x747479,.08)
     }
    }
   }
   for(let k=l+7;k<r-5;k+=18){
    if(north&&Math.abs(k-546)<2)continue
    const [x,z]=pt(k,1.95)
    pad(x-1.54,z-1.45,x+1.54,z+1.45,0x4d4431,.081)
    ;(meta.avenueTrees??=[]).push([x,z])
   }
   for(let k=l+15;k<r-6;k+=68)light(...pt(k,1.41),0,-side,7.64,3.26)
  }
 }
 // Fence is interrupted at the actual entry and connector lanes, not a closed polygon.
 for(let k=0;k<8;k++){
  const a=509+3.2*k
  pad(a,961,a+1.1,965.2,0xe9e6df,.1)
 }
 for(let [u,v,dx,dz] of [[443,908,0,1],[559,924,0,-1],[630,943,0,-1],[586,877,1,0],[487,893,1,0],[607,853,-1,0],[487.09,869.56,0,1],[553,865,0,1]])light(u,v,dx,dz,4.51,1.035)
 parkedCars()
}
