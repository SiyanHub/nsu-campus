// Measured in the archive image drjz_2020_1_b. Read oblique quads in
// the original frame with a projective map instead of affine UVs on each wall.
import {p,box,quad,face,meta,loc,rect,ground,post,tone,mix} from './mesh.mjs'
const red=0x861e25,stone=0x9d9a86,plaster=0xf6f3e9,wood=0x67292a
import {stonePier} from './red-bridge.mjs'
import {keys} from './surfaces.mjs'
export {redBridge} from './red-bridge.mjs'
import {openBuild} from './release-mode.mjs'
import {publicPanel} from './open-panel.mjs'
export function projectQuad(at,a,b,h,H,d,source,cols=4,rows=6,tint=0xffffff,mat=17,w=1920,r=1080){
 if(openBuild)return publicPanel(mat,at,a,b,h,H,d,tint)
 const [A,B,C,D]=source
 const x1=B[0]-C[0],x2=D[0]-C[0],x3=A[0]-B[0]+C[0]-D[0],y1=B[1]-C[1],y2=D[1]-C[1],y3=A[1]-B[1]+C[1]-D[1]
 const denom=x1*y2-x2*y1,g=(x3*y2-x2*y3)/denom,j=(x1*y3-x3*y1)/denom
 const uv=(u,v)=>[0,1].map(k=>(A[k]*(1-u-v)+(1+g)*B[k]*u+(1+j)*D[k]*v)/((1+g*u+j*v)*(k?r:w)))
 const vertex=(x,y)=>at(mix(a,b,x),mix(H,h,y),d)
 for(let i=0;i<cols;i++)for(let k=0;k<rows;k++){
  const q=[[i/cols,k/rows],[i/cols,(k+1)/rows],[(i+1)/cols,(k+1)/rows],[(i+1)/cols,k/rows]]
  const [aa,bb,cc,dd]=q.map(v=>vertex(...v))
  face(aa,bb,cc,tint,dd,{mat,uv:q.map(v=>uv(...v))})
 }
}
function block(id,x,z,r,b){meta.obstacles.push({id:id.split(' ')[0],feature:id,pts:rect(x,z,r,b).map(q=>loc(...q))})}
function column(u,v,y,H,w=1.42){
 const base=(r,h,k,c)=>box(u-r*.5,v-r*.5,u+r*.5,v+r*.5,y+h,y+k,c)
 base(w,.07,H,stone)
 base(w+.19,-.5,.69,stone)
 base(w+.22,.685,.765,0xaaa799)
 base(w+.08,.765,1.08,stone)
 base(w+.19,1.08,1.233,stone)
 base(w+.23,H-.32,H-.05,stone)
 // Observed masonry on the two exposed faces. Four courses per metre.
 const sample=[[1519,700],[1550,689],[1597,886],[1554,893]]
 for(let i=0;i<4;i++){
  const q=[1,0,-1,0][i],r=[0,1,0,-1][i]
  const fn=(a,h,d)=>p(u+a*q-r*d,v+a*r+q*d,y+h)
  projectQuad(fn,-w/2,w/2,1.248,H-.325,w/2+.012,sample,2,5,0xfaf7eb)
 }
 meta.plants.push(loc(u,v))
}
// A2 west entrance. The broadside aerial shows six windows, six roof
// lights and three clear bays beneath the gallery. The close court image
// supplies the glazing, capital, soffit and step profiles.
function galleryRoof(y,centres){
 const x=802.55,u=817.49,r=830.4,l=451.12,t=505.61,h=y+8.813
 const top=(a,z,k=0)=>p(a,z,h+2.43*(a<u?(a-x)/(u-x):(r-a)/(r-u))+k)
 const sheet=(a,b,c,d,k,col)=>quad(top(a,c,k),top(a,d,k),top(b,d,k),top(b,c,k),col)
 sheet(x,u,l,t,0,0x414244)
 sheet(u,r,l,t,0,0x3e4144)
 for(const z of [l,t])face(top(x,z),top(u,z),top(r,z),plaster)
 box(u-.19,l,u+.19,t,h+2.397,h+2.508,0x575555)
 for(const z of centres){
  const a=808.2,b=814.05
  sheet(a-.085,b+.085,z-1.317,z+1.317,.024,0x3f4140)
  sheet(a,b,z-1.214,z+1.214,.121,0xa5b4b8)
  for(const v of [z-1.307,z+1.195]){
   sheet(a,b,v,v+.111,.154,0x777e80)
   quad(top(a,v),top(b,v),top(b,v,.148),top(a,v,.148),0x434947)
  }
  for(const q of [a,a+2.925,b]){
   sheet(q-.069,q+.069,z-1.297,z+1.297,.151,0x555f61)
   quad(top(q,z-1.246),top(q,z+1.246),top(q,z+1.246,.148),top(q,z-1.246,.148),0x596060)
  }
 }
 for(const [d,e,H,K,col] of [[.05,.39,-.171,.02,red],[.01,.52,-.21,-.15,wood],[.15,.487,-.237,-.21,red],[.48,4.85,-.251,-.211,plaster]]){
  box(x+d,l,x+e,t,h+H,h+K,col)
 }
}

export function gallery(y){
 const x=805.96,start=454.1,end=503
 const base=4.45,cap=8.72
 const at=(v,h,d)=>p(x-d,v,y+h)
 const wall=(l,r,h,k,d,f,c)=>box(x-f,l,x-d,r,y+h,y+k,c)
 wall(start,end,base-.47,base+.13,-9,.045,plaster)
 wall(start,end,base+.13,cap,-9,.01,plaster)
 for(let h of [base-.43,base+.04,cap-.15])wall(start-.04,end+.04,h,h+.138,-9,.221,red)
 wall(start,end,4.585,4.66,-.02,.23,wood)
 const centres=[459.12,466.44,473.91,481.56,489.43,497.36]
 galleryRoof(y,centres)
 for(let z=start-1;z<end+2;z+=3.47){
  const tip=z+.20
  for(let a of [z,tip])face(at(a,cap-.18,0),at(a,cap-.18,2.97),at(a,cap-.71,0),plaster)
  quad(at(z,cap-.71,0),at(z,cap-.18,2.97),at(tip,cap-.18,2.97),at(tip,cap-.71,0),plaster)
 }
 const rectA=[[1307,605],[1354,573],[1368,654],[1323,676]]
 const rectB=[[1401,531],[1456,485],[1482,595],[1417,620]]
 const rectC=[[1533,407],[1611,345],[1652,513],[1571,555]]
 wall(start+.28,end-.52,7.19,7.35,-.02,.143,red)
 wall(start+.28,end-.52,7.994,8.12,-.02,.144,red)
 for(const [i,m]of centres.entries()){
  const a=m-1.824,b=m+1.824
  projectQuad(at,a,b,5.02,7.19,.078,[rectA,rectB,rectC][i%3],3,4)
  for(let v of [a,b]){
   wall(v-.107,v+.107,4.995,7.34,.03,.178,wood)
   wall(v-.068,v+.068,7.23,8.11,.02,.14,wood)
  }
  wall(a-.19,b+.19,4.94,5.065,.03,.25,red)
  wall(a,b,5.57,5.707,.10,.194,red)
  wall(a+.137,b-.137,6.778,6.834,.09,.162,0x9da19d)
  wall(m-.041,m+.041,5.025,7.186,.115,.161,0xa3a6a2)
  for(const v of [a+.303,b-.303])wall(v-.037,v+.037,5.06,7.187,.132,.162,0xb3b3a8)
  post(809.43,m,.41,y+3.925,y+3.975,0xd6d1bf,12)
 }
 for(const v of [455.42,470.23,485.42,501.65]){
  stonePier(806.79,v,y,4.038,1.557,.644,2.11,'A2')
  wall(v-.83,v+.83,4.01,4.57,-1.6,.23,red)
  wall(v-.33,v+.33,4.105,4.461,.204,.242,plaster)
  wall(v-.36,v+.36,3.739,4.018,-4.68,-1.34,plaster)
 }
 // Pale stair nosings face the two existing potted cycads on the court.
 for(let i=0;i<5;i++){
  const a=x-.04-i*.63,h=y+.65-i*.126
  box(a,start-.08,i? a+.638:813.5,end,y-.4,h,0xdfdbc9)
  box(a-.037,start-.09,a+.074,end+.01,h-.037,h+.002,0xe4e0d3)
 }
 box(810.6,452.6,813.35,end,y-.5,y+3.98,plaster)
 box(810.37,453.7,810.64,end,y+.66,y+1.22,stone)
 box(810.22,453.7,810.64,end,y+1.214,y+1.291,wood)
 for(let z of [456.85,464.53,486.66,494.47]){
  box(810.25,z,810.63,z+5.18,y+1.293,y+3.51,wood)
  for(let j=0;j<2;j++)box(810.205,z+.19+2.44*j,810.24,z+2.51+2.44*j,y+1.348,y+3.31,0x34505a)
  for(let h of [1.78,2.98])box(810.146,z+.07,810.33,z+5.11,y+h,y+h+.087,red)
 }
 box(810.188,472.68,810.66,483.7,y+.651,y+3.69,wood)
 for(let i=0;i<4;i++){
  const v=472.88+2.661*i
  box(810.139,v,810.19,v+2.516,y+.72,y+3.068,0x34505a)
  box(810.141,v,810.19,v+2.516,y+3.141,y+3.566,0x487182)
 }
 for(const v of [477.92,478.47])box(809.889,v,810.16,v+.085,y+1.49,y+2.115,0x97958e)
 box(808.394,475.13,810.211,481.26,y+.65,y+.669,0x862e34)
 block('A2 arcade',810.201,452.8,813.5,end)
 riser(803.29,start,810.66,end,y+.67,1)
 for(let [a,b,h]of [[451,453.6,10.42],[448.3,449.3,10.18]]){
  box(808.5,a,817.55,b,y-.3,y+h,0xb09b7d)
  block('A2 return',808.49,a,813.22,b)
 }
}
// Grounded ramp profile supplies the eye height while crossing plinth treads.
function riser(x,z,r,b,y,side){
 const [ax,az]=loc(x,z),[bx,bz]=loc(r,z),[cx,cz]=loc(x,b)
 const w=Math.hypot(bx-ax,bz-az),l=Math.hypot(cx-ax,cz-az)
 ;(meta.stairs??=[]).push({x:ax,z:az,ux:(bx-ax)/w,uz:(bz-az)/w,w,l,y,side})
}
export function courtDoor(y,roof){
 // The paired stone fins are perpendicular to the long classroom range.
 for(let [a,b,H] of [[445.2,446.49,11.76],[447.38,449.63,12.05]]){
  box(759.75,a,777,b,y-1.1,y+H,0xb09b7d)
  box(759.63,a-.09,777.09,b+.094,y+H-.05,y+H+.07,0xb6a080)
  const fn=(x,h,d)=>p(x,b+d,y+h)
  // Sample only unobstructed stone. The wider archive patch also
  // contained a diagonal eave that appeared twice on the masonry.
  const sample=[[178,690],[264,706],[223,862],[139,852]]
  const side=(z,h,d)=>p(777+d,z,y+h)
  if(openBuild){
   projectQuad(fn,762,777,.12,H-.015,.018,sample)
   projectQuad(side,a,b,.12,H-.05,.019,sample)
  }else for(let j=0;j<3;j++){
   const h=.12+(H-.17)*j/3,k=.12+(H-.17)*(j+1)/3
   for(let x=762;x<777;x+=5)projectQuad(fn,x,x+5,h,k,.018,sample,3,4,0xf4ece4)
   const ratio=(b-a)/5
   const lerp=(a,b)=>a.map((q,i)=>mix(q,b[i],ratio))
   projectQuad(side,a,b,h,k,.019,[sample[0],lerp(sample[0],sample[1]),lerp(sample[3],sample[2]),sample[3]],2,4)
  }
  block('A3 masonry',760,a,777,b)
 }
 box(775.38,446.21,776,447.51,y+.76,y+11.35,0x404340)
 const x=773
 // A short white return, set back from the face of the projecting masonry.
 box(761,408.5,x,445.22,y-.76,y+8.11,plaster)
 block('A3 portal',761,408.5,x,445.19)
 const fn=(t,h,d)=>p(x+d,t,y+h)
 for(let i=0;i<3;i++){
  const a=432.85+i*3.75,b=a+3.72
  box(x,a,x+.19,b,y+.82,y+7.65,wood)
  for(let j of [0,1]){
   const k=y+1.02+j*3.44
   box(x+.2,a+.23,x+.24,b-.21,k,k+2.67,0x375160)
   for(let z of [a+.44,(a+b)*.5,b-.44])box(x+.24,z-.05,x+.28,z+.05,k,k+2.69,0x9f9b8d)
   box(x+.24,a,x+.41,b,k+.47,k+.624,red)
   box(x+.25,a,x+.27,b,k+2.21,k+2.277,0xb4af9e)
  }
 }
 box(771.8,408,773.5,432.85,y+7.86,y+8.17,red)
 box(773,427.5,773.8,432.61,y+5.93,y+7.44,0xe1dcca)
 box(772.9,427.02,774.47,432.65,y+7.4,y+7.61,red)
 box(772.9,427.46,774.1,432.76,y+5.91,y+6.08,plaster)
 roof(752,407,773.46,445.22,y+8.19,1.8,0x383a3b,2.09)
 box(775.32,404.75,775.58,445.36,y+8.05,y+8.24,red)
 box(772.6,404.75,775.32,445.36,y+8.04,y+8.075,plaster)
 // Landing opens toward the tower and is held by two piers.
 const z=418.3,b=431.2
 for(let j=0;j<4;j++)box(772,z,783.02+j*.62,b,y-.49,y+.47-j*.109,0xdfdacb)
 riser(772.6,z,785.31,b,y+.485,-1)
 box(772.9,z-.86,784.15,b+.66,y+4.57,y+4.94,plaster)
 box(772.81,z-1.09,784.39,b+.84,y+4.92,y+5.12,red)
 roof(773,z-.2,783.41,b+.1,y+5.15,.96,0x3c403e,.64)
 for(const i of [z+1.25,b-1.36])column(781.47,i,y,4.58,1.67)
 for(let j=0;j<3;j++){
  let a=z+1+j*3.52
  box(773,a,773.16,a+3.34,y+.43,y+3.87,wood)
  box(773.17,a+.17,773.24,a+3.17,y+.58,y+3.67,0x36454c)
  box(773.25,a+.11,773.3,a+3.23,y+2.86,y+2.968,0xb6b1a2)
  post(779.15,a+1.45,.216,y+4.38,y+4.57,0x494442,8)
 }
}
export function towerFinish(at){
 // Use a clear, continuous grey bond at walking height. The archival
 // base crop includes temporary banners and foreground objects. The
 // first two window bays already have separate mullions in tower().
 const stamp=(a,b,h,k,d,uv,n=4,m=6,tint=0xffffff)=>projectQuad(at,a,b,h,k,d,uv,n,m,tint)
 const mat=keys.indexOf('Granite')
 const panel=(x,h)=>at(x,h,7.579)
 face(panel(-7.56,-.31),panel(-7.56,8.755),panel(7.56,8.755),0xe9edec,panel(7.56,-.31),
  {mat,uv:[[0,1.8125],[0,0],[1.6875,0],[1.6875,1.8125]]})
 const pieces=[
  [9.22,12.54,[[94,524],[134,524],[134,587],[95,587]]],
  [13.42,16.68,[[93,445],[131,445],[132,506],[94,506]]],
  [17.82,21.06,[[91,366],[129,366],[131,426],[92,426]]],
  [22.14,25.37,[[90,295],[126,295],[128,349],[91,349]]],
  [26.42,29.8,[[89,224],[124,225],[126,278],[90,278]]]
 ]
 for(let i=0;i<pieces.length;i++){
  const [h,k,c]=pieces[i]
  stamp(-1.854,1.854,h,k,7.55,c.map(([x,y])=>[x+894,y+203]),3,5,0xfff9ed)
 }
 stamp(-4.72,4.72,30.48,34.38,7.64,[[963,356],[1036,360],[1037,412],[963,410]],8,5)
 // Return of the red window lattice. Use geometry for shadows and parallax.
 for(let a of [-4.85,-1.62,1.62,4.85]){
  const pt=(x,y)=>at(x,y,7.75)
  quad(pt(a-.153,30.45),pt(a-.153,34.42),pt(a+.153,34.42),pt(a+.153,30.45),wood)
 }
 for(let h of [30.56,31.31,32.63,34.32]){
  const f=(x,y)=>at(x,y,7.78)
  quad(f(-5.08,h),f(-5.08,h+.127),f(5.08,h+.127),f(5.08,h),red)
 }
}


// South elevation visible under the tower in the 36424 lawn panorama.
// The four repeated groups are modelled with separate sills/reveals over a
// registered NSU school-window study. The source close-up is a type specimen.
export function lawnWall(y,roof){
 const H=11.82,stone=0xb09b7d
 const put=(x,z,u,v,l,t,c)=>box(x,z,u,v,y+l,y+t,c)
 const wall=(x,h,d)=>p(x,529+d,y+h)
 const bar=(a,b,l,t,d,c)=>put(a,528.98,b,529+d,l,t,c)
 const cladding=(x,z,r,b,h)=>{
  put(x,z,r,b,-.55,h,stone)
  put(x-.1,z-.1,r+.1,b+.1,h-.055,h+.10,0x9d9a86)
 }
 // Limestone spines are paired with a recessed vertical slot.
 for(let [a,b]of [[827.4,831.9],[925.75,930.25]]){
  cladding(a,503.5,a+1.51,532.4,14.96)
  cladding(b-1.4,503.5,b,532.8,15.23)
  put(a+1.51,528.955,b-1.4,530.92,.42,14.86,0x3e4244)
  block('A2 gable',a,529,b,532.9)
  for(let h of [.8,4.46,8.22,11.74,14.42])put(a+1.51,530.95,b-1.4,531.16,h,h+.056,0x676762)
 }
 for(const z of [503.2,506.16,445.83]){
  const end=z<500?952:949
  cladding(810.3,z,end,z+1.58,15.32)
  put(811,z-.13,end-.3,z+1.69,14.67,15.19,0x9d9a86)
  put(811,z+1.7,end-1,z+1.743,14.68,15.14,0x799094)
  for(let u=813;u<end-1;u+=6.34)put(u,z+1.59,u+.27,z+1.88,14.68,15.25,0xb4babb)
 }
 for(const z of [503.2,506.16,445.83]){
  block('A2 spine',810.29,z,817.05,z+1.58)
  block('A2 spine',940,z,z<500?952:949,z+1.58)
 }
 bar(812.82,946.12,-1.05,.98,.38,0x958370)
 bar(812.76,946.25,.93,1.035,.56,0x887d6d)
 bar(811.4,947.6,H-.19,H+.12,2.06,red)
 bar(811.27,947.72,H-.22,H-.18,2.16,0x572827)
 bar(813,946,8.255,8.49,.306,red)
 bar(813,946,.997,1.09,.316,wood)
 for(let u=813;u<946;u+=3.85){
  face(wall(u,H-.56,.001),wall(u,H-.215,.001),wall(u,H-.213,2.02),plaster)
  quad(wall(u,H-.56,.001),wall(u+.25,H-.56,.001),wall(u+.25,H-.213,2.02),wall(u,H-.213,2.02),0xe4e1d6)
 }
 const a=833.17
 const src=[
  [[671,260],[804,214],[814,571],[681,576]],
  [[838,199],[1021,143],[1039,561],[850,568]],
  [[1069,116],[1344,23],[1376,547],[1083,558]]
 ]
 for(let i=0;i<4;i++){
  const left=a+8.51+i*19.67,b=left+15.98
  projectQuad(wall,left,b,1.08,11.36,.124,src[[1,0,2,1][i]],12,18,0xffffff,18,1440)
  for(let j=0;j<5;j++){
   const m=left+(b-left)*j/4
   bar(m-.237,m+.237,1.02,H-.18,.28,red)
  }
  for(let h of [1.08,3.88,4.97,7.66,8.39,9.04,11.13]){
   bar(left-.1,b+.1,h-.10,h+.10,.278,red)
  }
  for(let h of [1.078,5,9.03]){
   bar(left-.3,b+.3,h-.1,h+.018,.39,wood)
  }
 }
 for(let x of [820.1,938.2]){
  for(let j=0;j<3;j++){
   const h=1.19+3.62*j
   projectQuad(wall,x-1.89,x+1.89,h,h+2.37,.16,[[1094,283],[1136,272],[1142,350],[1097,356]],2,3,0xffffff,18,1440)
   for(let v of [h,h+.644,h+2.37])bar(x-2.05,x+2.05,v-.08,v+.085,.246,red)
  }
  for(let u of [x-2.11,x+1.79])bar(u,u+.32,1,H-.21,.298,red)
 }
 // West and east junction hips. The six western lights follow galleryRoof.
 for(let x of [820,938.2])roof(x-6.85,506.6,x+6.85,529,y+H+.16,2.02,0x3f4043,1.57)
 // Long narrow windows on the stone-faced inner elevation.
 put(848,447.42,919,448.58,.15,12.36,stone)
 for(let h of [2.45,6.15,9.88])for(let i=0;i<5;i++){
  const u=854.47+i*8.05
  put(u,448.57,u+6.6,448.82,h,h+1.09,0x34505a)
  put(u-.08,448.55,u+6.68,449.48,h+1.075,h+1.23,plaster)
  for(let j=0;j<4;j++)put(u+j*2.16,448.64,u+.14+j*2.16,448.91,h,h+1.15,0xaaa99e)
 }
 block('A2 rear',848,447,919,448.72)
 // The pale curved balcony on the eastern side of the courtyard.
 for(let j=0;j<24;j++){
  const v=(j,h,r=1)=>p(904-10.64*r*Math.sin(j*Math.PI/24),472+12.2*r*Math.cos(j*Math.PI/24),y+h)
  const mid=p(904,472,y+7.66)
  face(mid,v(j,7.66),v(j+1,7.66),0xe8e3d1)
  quad(v(j,7.36),v(j+1,7.36),v(j+1,8.49),v(j,8.49),0xeee8d4)
  quad(v(j,8.49),v(j+1,8.49),v(j+1,8.49,.965),v(j,8.49,.965),plaster)
 }
}


// Ground-level view 171637. The west return has six groups of THREE
// windows. A2 on the opposite side of the lake has four groups of four.
export function westernClassroom(y){
 const put=(x,z,u,v,h,k,c)=>box(x,z,u,v,y+h,y+k,c)
 const wall=(u,h,d)=>p(425-d,u,y+h)
 const unit=(a,b,h,k,d,c)=>put(425-d,a,425.02,b,h,k,c)
 const stone=0xb09b7d
 unit(348,463,-.83,1.02,.31,0x9d9a86)
 unit(348,463,.98,1.135,.41,red)
 unit(348,463,8.465,8.685,.24,red)
 unit(346.55,465.21,11.55,11.94,1.84,red)
 for(let i=0;i<6;i++){
  const v=353.53+i*18.36
  for(let j=0;j<3;j++){
   const h=j*3.78+1.14,t=j===2?11.35:h+2.55
   for(let s=0;s<3;s++){
    const l=v+s*4.79,r=l+4.81
    const A=[1092,1153,1218,1290][(s+i)%4],B=A+[45,48,55,59][(s+i)%4]
    const slope=j===0?-.092:j===1?-.211:-.317
    const uv=(u,h)=>[u,h+(u-1093)*slope]
    const row=[453,297,147][j],height=[99,76,74][j]
    projectQuad(wall,l+.48,r-.48,h,t,.148,[uv(A,row),uv(B,row),uv(B,row+height),uv(A,row+height)],2,3,0xfbfbfc,18,1440)
    for(let x of [l,r])unit(x-.36,x+.36,h-.04,t+.15,.266,red)
    unit(l+2.4,l+2.475,h,t,.194,trimMetal)
    if(j!==2)unit(l,r,h+.46,h+.69,.307,red)
    unit(l,r,t-.445,t-.409,.226,trimMetal)
    if(!j){
     unit(l-.37,l+.37,1.02,11.58,.239,red)
     unit(r-.37,r+.37,1.02,11.58,.24,red)
    }
   }
   unit(v-.27,v+14.64,t,t+.19,.315,red)
   unit(v-.46,v+14.71,h-.131,h+.035,.337,red)
  }
 }
 // Strip of bare white plaster facing the grass. This flat return is
 // visible at the far right of the triples in the ground-level tour.
 for(let [h,k,c] of [[-.83,1.03,0x9d9a86],[1.02,1.14,red],[1.14,11.78,plaster],[8.46,8.7,red],[11.6,11.98,red]]){
  const d=c===red? .36: .16
  put(424.84,462.96,448.5,463+d,h,k,c)
 }
 put(422.9,464.57,449.66,464.95,11.61,11.9,red)
 put(423.1,463,448,464.64,11.61,11.645,plaster)
 for(let z=351;z<465;z+=3.63){
  const left=wall(z,11.54,1.76),right=wall(z,11.18,0)
  face(left,right,wall(z,11.54,0),plaster)
  quad(left,right,wall(z+.19,11.18,0),wall(z+.19,11.54,1.76),0xd7d7d3)
 }
 for(let [a,b,h] of [[446.76,448.46,15.47],[449.7,451.52,14.83]]){
  put(a,328,b,468.44,-1.07,h,stone)
  put(a-.08,327.87,b+.08,468.64,h,h+.10,0xbcb5a4)
  block('A4 gable',a,349,b,468.44)
 }
 put(448.46,328.4,449.7,466.12,.81,14.65,0x39434b)
 for(let [a,b,H]of [[344.82,346.82,14.49],[347.7,349.59,14.77]]){
  put(421.58,a,449,b,-.73,H,stone)
  put(421.46,a-.07,449.04,b+.09,H,H+.12,0xbcb4aa)
  block('A4 gable',421.52,a,425.1,b)
 }
 // Narrow uprights at the end of the walk; posts are kept off the paths.
 for(let [u,v] of [[416.35,391],[420,453.43],[448.8,470.43]]){
  const s=ground(u,v)
  post(u,v,.072,s+.05,s+3.5,0x434843,8)
  post(u,v,.17,s+.03,s+.26,0x292d2b)
  post(u,v,.245,s+3.48,s+3.82,0xd2ccb7,8,.34)
  post(u,v,.374,s+3.79,s+3.89,0x333a36,8,.064)
  meta.plants.push(loc(u,v))
 }
}
const trimMetal=0xaeb0ac
// Glazed longitudinal roof lights (snow view 12113536, inner court
// view 36865). Their crown is slightly higher than the neighbouring tile.
export function roofLanterns(id,y){
 const rev=id==='A4',u=rev?511:674,sign=rev?-1:1
 const lift=rev?0:.57
 const P=(x,z,h)=>p(u+sign*x,z,y+lift+h)
 const beam=(l,z,r,b,h,k,c)=>box(Math.min(u+l*sign,u+r*sign),z,Math.max(u+l*sign,u+r*sign),b,y+lift+h,y+lift+k,c)
 for(let Z of [345,443]){
  const end=rev?61:91
  beam(0,Z-1.4,end,Z+1.64,10.61,11.19,0x63717a)
  for(let i=0;i<end;i+=3.88){
   let x=Math.min(i+3.88,end)
   for(let s of [-1,1]){
    quad(P(i,Z+1.38*s,11.205),P(x,Z+1.38*s,11.205),P(x,Z,11.58),P(i,Z,11.58),0x96b6c1)
    quad(P(i,Z+1.42*s,11.23),P(i+.145,Z+1.42*s,11.23),P(i+.145,Z,11.62),P(i,Z,11.62),0x46505a)
   }
  }
  for(let j of [-1,0,1]){
   const h=j===0?11.58:11.195
   beam(0,Z+1.36*j-.108,end,Z+1.36*j+.108,h,h+.039,0x34414b)
  }
  // Small units along the flatter strips beside the screen.
  for(let j=0;j<6;j++){
   const x=9.44+7.12*j,z=Z+(Z===345?-3.32:3.35)
   beam(x-1.03,z-.71,x+1.06,z+.71,8.21,9.97,0xa4a9a8)
   beam(x-.92,z-.74,x+.92,z+.74,9.55,10.025,0xe2e4dc)
   beam(x-.77,z-.76,x+.77,z-.746,9.4,9.84,0x454f56)
  }
 }
}
