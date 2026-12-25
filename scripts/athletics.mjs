import {readFileSync} from 'node:fs'
const s=JSON.parse(readFileSync('sources/stand-fit.json')).dimensions,redTrim=0x953732
// Main west grandstand. Station dimensions read from the campus frame;
// spacing of beams and treads estimated from the 2020, 2024 and 2026 photographs.
import {p,ground,group,meta,box,post,quad,rect,loc,face,PI,cos,sin,tone} from './mesh.mjs'
import {tube} from './landmarks.mjs'
const white=0xf1eee2,frame=0xe7e7df,navy=0x356785,cream=0xe1d9c6,light=0xa7b8b5,metal=0x687779
function obstacle(x,z,r,b){
 meta.obstacles.push({id:'Stands',pts:rect(x,z,r,b).map(v=>loc(...v))})
}
export function stands(){
 group('Stands')
 const y=ground(1292,980)
 const base=y+.32
 const east=1311.2,rows=15,rise=(s.seat-.32)/rows,run=2.12,back=east-rows*run
 const row=h=>base+h*rise
 const segments=[[888,925],[928.8,961.3],[997.7,1030.2],[1034,1070]]
 // Main rakes. Four stair aisles plus level access at the sides of the rostrum.
 for(let i=0;i<rows;i++){
  const x=east-(i+1)*run,h=row(i+1)
  box(x,888,x+run,1070,y-3,h,i===0?0x90938a:0xadaea3)
  for(let [l,r]of segments){
   const step=(l+r)/2
   for(const [a,b] of [[l,step-1.55],[step+1.55,r]]){
    const color=(i<7?0x4683a8:0xe4b54e)
    box(x+.15,a,x+1.24,b,h,h+.135,color)
    for(let s=a;s<b;s+=1.18){
     const d=Math.min(b,s+1.04)
     box(x+.25,s,x+.37,d,h+.11,h+.46,color)
    }
    if(!i)obstacle(back,a,east,b)
   }
   box(x,step-1.5,x+run,step+1.5,h,h+.032,0xd6d2b9)
  }
  for(let c of [926.9,1032.1]){
   box(x+run*.5,c-1.7,x+run,c+1.7,h-.23,h-.163,0xc7b28b)
   box(x,c-1.7,x+run*.5,c+1.7,h,h+.025,0xdac3a0)
  }
  box(x,964,x+run+.008,995,h-rise+.018,h+.045,i>7?0x3378a2:0x639abd)
  if(i===7||i===13){
   for(let v of [964.2,981.98]){
    box(x+run,v,x+run+.086,v+13,h+.68,h+.728,white)
    box(x+run,v,x+run+.075,v+13,h+.23,h+.265,white)
    for(let j=0;j<6;j++)post(x+run,v+j*2.6,.061,h-.05,h+.73,white,7)
   }
  }
 }
 for(const center of [957.1,1001.9]){
  box(east-8.2,center-5.5,east+1,center+5.5,base-.2,base+2.4,0xc8c7bc)
  box(east+.91,center-4.57,east+1.12,center+4.57,base+.05,base+2.06,0x222d2f)
  box(east+.81,center-5.6,east+1.15,center+5.6,base+2.16,base+2.47,white)
  obstacle(east-7.8,center-5.47,east+.15,center+5.47)
 }
 for(const [a,b]of [[888,951],[1008,1070]]){
  for(let k=0;k<3;k++)box(east+.1,a,east+.19,b,base+.59+k*.315,base+.639+k*.315,light)
  for(let t=a;t<=b;t+=3.35)post(east+.15,t,.057,base+.35,base+1.29,light)
 }
 // Tensor roof borne on three masts and truss spines. Front and back are
 // cut in arcs between truss tips as observed from either side.
 const {u:X,v:center,spacing:step,top,half,eave,truss}=s
 const left=center-1.5*step,right=center+1.5*step,level=row(rows)
 const mast=y+top,upper=y+eave,lower=y+truss
 box(1272.4,left,back+.2,right,base-1,level,cream)
 box(1272,left,back+.5,right,level,level+.14,0x6597b6)
 // West wall behind the tennis court. Gaps down to the roof are visible from below.
 for(let [start,end] of [[888,958],[959,1000],[1001,1070]]){
  box(1274.8,start,1281,end,y-1.25,level,0xe1ded1)
  box(1273.81,start,1280,end,level-.2,level+.26,0xe9e6d9)
  box(1273.78,start,1280,end,level+.26,level+.38,redTrim)
  for(let v=start+.65;v<end-3.85;v+=5.21){
   box(1274.5,v,1274.9,v+4.55,level-4.08,level-.72,0x557786)
   box(1274.32,v+2.22,1274.51,v+2.32,level-4.08,level-.63,0xbbc4c2)
   box(1274.29,v,1274.51,v+4.54,level-1.67,level-1.53,0xbbc4c2)
  }
  if(end<959||start>1000)obstacle(1274.4,start,1279.5,end)
  else obstacle(1274.4,start,1275.4,end)
 }
 // Terrace and safety rail on both sides.
 meta.rake={east,back,rows,rise,run,y:base,left:888,right:1070}
 const A=(x,z,h)=>p(x,z,h)
 const rod=(a,b,r=.046,c=frame)=>tube(a,b,r,r,c,21,7)
 for(let i=0;i<3;i++){
  const v=center+(i-1)*step
  post(X,v,.295,level-.39,mast-.41,frame,16)
  post(X,v,.179,mast-.69,mast+.076,0x54564c,10)
  post(X,v,.231,mast-.113,mast-.034,0x514a45,8)
  // The column foot is behind the main steps. Mask it in the pedestrian field.
  meta.plants.push(loc(X,v))
  for(let dx of [-1,1]){
   const u=X+half*dx
   rod(A(X,v,lower-.72),A(u,v,upper+.035),.089)
   rod(A(X,v,lower-.04),A(u,v,upper+.57),.079)
   rod(A(X,v,mast-2.61),A(u,v,upper+.23),.045)
   for(let j=0;j<6;j++){
    const tip=t=>A(X+half*dx*t,v,lower-.65+t*1.42)
    rod(tip(j/6),A(X+half*dx*(j+1)/6,v,lower-.13+(j+1)/6*1.44),.029)
   }
   for(let sign of [-1,1]){
    let b=v+step*sign*.5
    rod(A(X,v,lower-.33),A(u,b,upper+.16),.053)
    rod(A(X,v,lower),A(X,b,lower),.065)
    rod(A(X,v,upper-.032),A(X,b,upper-.035),.045)
    rod(A(X,v,lower-.08),A(X,b,upper),.033)
    rod(A(X,v,mast-3.21),A(u,b,upper+.31),.028)
   }
  }
  // Radial panel seams stitch three square membranes over the trusses.
  function skin(a,r){
   const dx=cos(a),dz=sin(a),f=1/Math.max(Math.abs(dx),Math.abs(dz)),i=dx*f,j=dz*f
   const rim=.24+.84*(1-j*j)*i*i+2.01*(1-i*i)*j*j
   const pinch=1-.103*(1-j*j)*r*r
   return p(X+half*i*r*pinch,v+step*.5*j*r,upper+rim*r+(mast-upper-.105)*Math.pow(1-Math.pow(r,.94),1.63))
  }
  for(let k=0;k<48;k++){
   let a=PI*k/24,b=PI*(k+1)/24
   for(let t=0;t<9;t++){
    let inner=.016+t*.984/9,outer=.016+(t+1)*.984/9
    let c=[0xfffcf4,0xfffffc,0xfffdf3,0xfbf9f2][Math.floor(k/3)%4]
    quad(skin(a,inner),skin(b,inner),skin(b,outer),skin(a,outer),c)
    if(k%6===0)rod(skin(a,inner),skin(a,outer),.012,0xd1c6b7)
   }
   rod(skin(a,1),skin(b,1),.027,0xe4dccc)
  }
  for(let dx of [-1,1]){
   const x=X+dx*half
   for(let side of [-1,1]){
    const b=v+step*side*.5
    rod(A(x,v,upper+.45),A(x,b,upper+.11),.058)
    rod(A(x,v,lower),A(x,b,lower),.053)
    for(let k=0;k<5;k++){
     const point=q=>A(x,v+(b-v)*q/5,q%2?upper+.32-q*.042:lower)
     rod(point(k),point(k+1),.032)
    }
   }
  }
  for(let z of [v-3.36,v+3.36]){
   post(X,z,.062,lower-.57,lower,0x565757,8)
   post(X,z,.322,lower-.64,lower-.52,0x666862,10,.134)
  }
 }
 for(const x of [1287.31,1290.57,1294.46]){
  const z=958.91
  const hh=level-(x-back)/run*rise
  for(let j=0;j<18;j++){
   const v=z+2.29*j
   if(j>1&&j<16&&j!==8&&j!==9){
    box(x,v,x+.98,v+1.07,hh+.11,hh+.36,0x9d3728)
    box(x,v,x+.18,v+1.07,hh+.11,hh+.74,0x9d3728)
   }
  }
 }
}
