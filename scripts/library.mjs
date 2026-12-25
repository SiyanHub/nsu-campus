// A11. The east entrance is named in the university's 30 June drill report.
// https://lib.nsu.edu.cn/2026/51F52911-BD80-4E4B-8621-731234663993.html
// Door, wings and the folded canopy use the frame fitted to environment
// photos 03_b and 04_b. A conventional glass door is inferred at the west
// recess from the separate reference to the west desk below. The side
// elevations, atrium, heights and exact paving layout are estimates.
// https://lib.nsu.edu.cn/2026/6F73D7AE-8C4A-4A71-A2B0-A4BE42CC8054.html
import {box,p,post,rect,loc,meta,quad,ground,face,tone,flat,line} from './mesh.mjs'
import {keys} from './surfaces.mjs'
import {project} from './plan.mjs'
import {plant} from './botany.mjs'
import {study} from './facades.mjs'
import {tube} from './landmarks.mjs'
import {projectQuad} from './court.mjs'
import {openBuild} from './release-mode.mjs'

const stone=0xb6ada0,plinth=0xa49582,edge=0xd4d5cd,metal=0x383e42
const folded=0x72827f,glazing=0x3c5b6a
const ashlar=keys.indexOf('Limestone'),glass=keys.indexOf('Glass')
const {min,max,sin}=Math

// Elevations use one course datum, about ten courses per metre. The grid
// splits 0.5 m horizontally, while all vertical coordinates are metres.
function stoneBlock(x,z,r,b,h,k){
 const wall=(u,v,a,c,L,M)=>{
  const uv=[[L,-h/1.63],[L,-k/1.63],[M,-k/1.63],[M,-h/1.63]]
  face(p(u,v,h),p(u,v,k),p(a,c,k),0xf6f9ff,p(a,c,h),{mat:ashlar,uv})
 }
 const repeat=4.82
 wall(x,z,r,z,x/repeat,r/repeat)
 wall(r,z,r,b,z/repeat,b/repeat)
 wall(r,b,x,b,r/repeat,x/repeat)
 wall(x,b,x,z,b/repeat,z/repeat)
 quad(p(x,z,k),p(x,b,k),p(r,b,k),p(r,z,k),0xcdcbc3)
 quad(p(x,z,h),p(r,z,h),p(r,b,h),p(x,b,h),0xa8a69e)
}

function westDoor(build,floor){
 const lift=ground(190.3,156.95)+.104-floor
 const block=(x,z,r,b,h,k,col)=>build(x,z,r,b,h+lift,k+lift,col)
 const frame=0x2b3031
 block(190.35,151.12,191.18,162.97,-.35,3.86,frame)
 for(let j=0;j<4;j++){
  const a=151.37+2.86*j,b=a+2.7
  block(190.275,a,190.36,b,.045,2.87,0x335061)
  block(190.276,a,190.36,b,2.96,3.68,0x4a6774)
 }
 for(const v of [156.71,157.26])block(190.04,v,190.36,v+.085,.94,1.66,0xb2b7b8)
 block(187.64,149.7,191.32,164.42,3.85,4.07,frame)
 block(187.5,149.62,191.36,164.51,4.07,4.16,edge)
 for(const v of [151.23,162.81])block(187.91,v,190.73,v+.29,3.69,3.87,frame)
 const apron=[[174.7,144.2],[191.28,144.2],[191.28,169.3],[174.7,169.3]]
 flat(apron,0xd7cebc,.103)
}

// A shallow view into the vestibule. The public edition uses an abstract
// metal lattice and red accent in place of the photographed lobby art.
// The opening remains inside the building's exterior collision footprint.
function lobby(unit,front){
 front(-5.01,5.01,-6.17,-5.88,-.87,3.391,0x50555a)
 front(-5.01,5.01,-5.89,-.063,-.68,.013,0x8b8a82)
 front(-5.01,5.01,-5.89,-.062,2.784,3.32,0x272c32)
 for(let s of [-1,1]){
  front(s*4.924,s*5.094,-5.89,-.084,-.68,3.31,0x222729)
  front(s*2.088,s*2.19,-1.784,.047,.016,2.765,0x282d35)
 }
 if(!openBuild){
  study(keys.indexOf('NsuLibrary'),unit,-2.403,2.403,.057,2.95,-4.741,
   [322,218],[499,217],[499,465],[322,466],3,3)
  return
 }
 // Irregular metal rods overlap in depth behind an approximate
 // suspended figure. The rear wall is deliberately opaque.
 const node=(j,k)=>unit(
  -3.83+.953*j+.325*sin(j*5.34+k*8.41),
  .367+.447*k+.179*sin(j*4.247+k*3.55),
  -4.384+.466*sin(j*8.245+k*2.1))
 for(let k=0;k<=4;k++)for(let j=0;j<=8;j++){
  const a=node(j,k)
  if(j)tube(a,node(j-1,k),.021,.021,(j+k)%4?0xb2b7b0:0x434546,0,5)
  if(k&&j!==8)tube(a,node(j+(j%2?1:0),k-1),.017,.019,0x777879,0,5)
  if(k&&j&&j%2===0)tube(a,node(j-1,k-1),.013,.012,0xbcbeb6,0,5)
 }
 const figure=0x842127
 const stroke=(...points)=>{
  for(let i=1;i<points.length;i++){
   const [x,h,d,r]=points[i-1],[X,H,D,R]=points[i]
   tube(unit(x,h,d),unit(X,H,D),r,R,figure,0,9)
  }
 }
 const head=[.305,2.221,-3.39,.092],neck=[.351,2.131,-3.4,.055],chest=[.423,1.97,-3.426,.143]
 const waist=[.524,1.674,-3.453,.096],hips=[.478,1.524,-3.423,.117]
 stroke([.322,2.306,-3.397,.017],head,neck,chest,waist,hips)
 stroke([.33,2.04,-3.4,.071],[-.09,1.95,-3.34,.045],[-.61,1.828,-3.4,.023])
 stroke([.534,2.039,-3.447,.063],[.724,1.859,-3.57,.043],[.874,1.732,-3.78,.024])
 stroke(hips,[.031,1.225,-3.325,.069],[-.54,1.003,-3.295,.037],[-.707,.935,-3.27,.022])
 stroke(hips,[.483,1.198,-3.548,.072],[.224,.849,-3.654,.033],[.083,.814,-3.661,.021])
 front(-4.82,4.82,-5.55,-3.041,.03,.186,0x222628)
}

// The eastern portal is a pair of projecting masonry cheeks. The name
// stands in front of the wall above a transom, four side lights and
// the central opening. Operational door positions vary by photograph.
function eastDoor(title,unit,front,door,c,floor){
 const frame=0x202528,dark=0x151b1e
 const pane=(l,r,h,k,d,col)=>face(unit(l,h,d),unit(r,h,d),unit(r,k,d),col,unit(l,k,d),{mat:glass})
 front(-18.55,18.55,-21.35,-6.27,-1.43,12.42,stone)
 front(-10.49,10.49,-21.35,-1.29,8,12.44,stone)
 front(-6.58,6.58,-6.28,0,3.32,11.65,stone)
 lobby(unit,front)
 front(-5.09,5.09,-.21,-.023,2.759,3.348,frame)
 for(let s of [-1,1])front(s*2.14,s*5.09,-.21,-.023,.02,2.767,frame)
 const grid=[-4.95,-3.58,-2.14,0,2.14,3.58,4.95]
 for(let j=1;j<grid.length;j++){
  const l=grid[j-1],r=grid[j]
  const col=[0x294554,0x365360,0x263843,0x20303c,0x314b57,0x355566][j-1]
  if(j===3||j===4)continue
  if(openBuild)pane(l+.058,r-.058,.105,2.703,.011,col)
  else{
   const [x,y]=({1:[169,221],2:[232,285],5:[536,588],6:[604,655]})[j]
   study(keys.indexOf('NsuLibrary'),unit,l+.058,r-.058,.105,2.703,.011,
    [x,224],[y,224],[y,478],[x,478],2,3)
  }
  front(l+.065,r-.065,-.031,.074,.058,.113,0x52575a)
 }
 if(openBuild){
  for(let j=1;j<grid.length;j+=2)pane(grid[j-1]+.048,grid[j+1]-.048,2.801,3.282,.016,0x3d6471)
 }else study(keys.indexOf('NsuLibrary'),unit,-4.925,4.925,2.801,3.282,.015,
  [161,159],[660,159],[660,208],[161,208],5,2)
 for(let a of grid)if(a!==0)front(a-.061,a+.061,-.15,.112,.018,2.771,frame)
 for(let a of [-4.99,-2.14,2.14,4.99])front(a-.063,a+.063,-.161,.13,2.711,3.36,frame)
 front(-5.06,5.06,-.146,.139,2.71,2.8,dark)
 front(-5.06,5.06,-.146,.11,3.271,3.36,frame)
 // The metal pulls return to the narrow jambs above and below the grip.
 for(let m of [-3.58,3.58])for(let s of [-1,1]){
  const a=m+s*.144
  for(let h of [.947,1.533])front(a-.034,a+.034,.013,.255,h,h+.034,metal)
  front(a-.039,a+.039,.194,.278,.931,1.591,0x878f8e)
 }
 // A fitted dark inscription, in traditional characters as on the lintel.
 title('華天圖書館',door+.118,c,floor+3.724,1.622,90,0x292934,.121,1.244)
 front(-5.18,5.18,-.286,.418,-.25,.032,0xb2b0a6)
 front(-2.075,2.075,.27,1.444,-.024,.014,0x965036)
 for(let s of [-1,1]){
  const panel=(l,r,a,b,h,k,col)=>front(s*l,s*r,a,b,h,k,col)
  panel(5.04,6.651,-6.28,0,-1.43,4.12,stone)
  panel(6.58,12.28,-6.28,1.176,-1.43,6.92,stone)
  const cheek=rect(door,c-s*6.58,door+1.176,c-s*12.28)
  meta.obstacles.push({id:'A11',feature:'Portal return',pts:cheek.map(t=>loc(...t))})
  panel(6.58,12.28,-6.28,.003,6.912,10.47,stone)
  panel(12.28,18.531,-6.28,-.176,-1.43,9.46,stone)
  panel(12.28,17.14,-.3,.054,-1.43,9.49,stone)
  if(s<0){
   const x=12.272,z=17.134
   const point=(u,h)=>unit(s*u,h,1.177-1.121*(u-x)/(z-x))
   const a=point(x,-1.43),b=point(x,6.913),d=point(z,-1.43),e=point(z,6.913)
   const t=(floor+6.913)/-1.63,k=(floor-1.43)/-1.63
   face(d,a,b,0xf6f9ff,e,{mat:ashlar,uv:[[1.033,k],[0,k],[0,t],[1.033,t]]})
   const pts=[[door+1.176,c+x],[door+.055,c+z],[door,c+z],[door,c+x]]
   meta.obstacles.push({id:'A11',feature:'Angled return',pts:pts.map(t=>loc(...t))})
  }
  // The high pair of vents appears above the north window. The
  // matching south wall is unbroken above its top-hung light.
  if(s>0)for(let m of [13.48,16.04]){
   panel(m-.984,m+.984,.051,.105,4.162,6.618,dark)
   for(let k=0;k<29;k++){
    const y=4.188+k*.082
    const v=(u,h,d)=>unit(s*(m+u),h,d)
    quad(v(-.933,y,.201),v(.933,y,.201),v(.933,y+.064,.124),v(-.933,y+.064,.124),0x393c3a)
   }
   for(const a of [m-.988,m+.934])panel(a,a+.06,.072,.22,4.16,6.623,metal)
  }
  panel(17.13,18.49,-.177,-.052,.79,3.62,frame)
  pane(s*17.21,s*18.374,2.214,3.531,-.026,0x324750)
  const slope=(a,h,d=0)=>unit(s*a,h,-.016+.49*(2.157-h)+d)
  const shutter=(l,r,h,k,d,col,mat)=>face(slope(l,h,d),slope(r,h,d),slope(r,k,d),col,slope(l,k,d),mat)
  shutter(17.16,18.437,.893,2.164,0,frame)
  shutter(17.26,18.337,.965,2.111,.022,0x416370,{mat:glass})
  // Downpipe, four saddles and the gutter elbow sit inside the outer pier.
  const z=c-s*18.29,x=door+1.52
  post(x,z,.111,floor-.316,floor+6.7,0x443733,10)
  for(let h of [.52,2.42,4.25,6.19]){
   post(x,z,.131,floor+h,floor+h+.063,0x302e2b,10)
   panel(18.29,18.54,1.461,1.577,h+.012,h+.046,0x3a3634)
  }
  panel(18.16,18.387,1.43,2.16,6.554,6.728,0x372d2a)
  // A grille on the high side face remains visible above the eave.
  panel(18.392,18.528,1.378,4.026,8.164,10.384,dark)
  for(let j=0;j<23;j++)panel(18.321,18.459,1.418,3.986,8.218+j*.091,8.261+j*.091,metal)
 }
}


// Frames, blinds and red hoods on the north wing are also used on the less
// visible south side. The glass stays reflective in the photo-free model.
function wingWindows(here,elem,l,r,side,j){
 elem(l,r,.027,.137,1.058,11.43,0x222a2b)
 const pane=(a,b,h,k,col)=>{
  const [x,y]=side>0?[a,b]:[b,a]
  face(here(x,h,.152),here(y,h,.152),here(y,k,.152),col,here(x,k,.152),{mat:glass})
 }
 if(!openBuild){
  const x=[688,719.5,749,777.4][j],y=[713.9,743.6,772.5,798.85][j]
  const t=u=>228.4-(u-688)*.054,b=u=>343.4-(u-688)*.135
  const sample=[[x,t(x)],[y,t(y)],[y-1.55,b(y)],[x-1.55,b(x)]]
  if(side<0)[sample[0],sample[1],sample[2],sample[3]]=[sample[1],sample[0],sample[3],sample[2]]
  projectQuad(here,l,r,1.08,11.43,.152,sample,4,7,0xf6feff,keys.indexOf('NsuHall'),901,507)
 }
 const levels=[[1.16,3.41,4.02],[4.25,6.88,7.59],[7.91,10.25,11.34]]
 const mid=(l+r)/2
 for(const [i,[sill,bar,top]]of levels.entries()){
  if(openBuild)for(let q of [-1,1]){
   const a=q<0?l+.201:mid+.074,b=q<0?mid-.074:r-.201
   pane(a,b,sill,bar-.053,((i+j+q+2)%4===0)?0x314758:0x3d6574)
   pane(a,b,bar+.064,top,0x648698)
  }
  elem(l+.18,r-.18,.154,.286,bar-.05,bar+.052,metal)
  elem(mid-.066,mid+.066,.154,.312,sill,top,metal)
 }
}

// Spare umbrella racks visible against the two wall returns. The
// current court is kept clear for the approach to the doors.
function racks(front,door,c,floor){
 for(const s of [-1,1]){
  for(let i=0;i<2;i++){
   const a=2.37+i*2.18,b=a+1.98
   const z=c-s*17.82,y=ground(door+a,z)-floor+.104
   const seat=(l,r,u,v,h,k,col)=>front(s*l,s*r,u,v,h+y,k+y,col)
   for(let v of [17.29,18.2])for(let u of [a,b])seat(v,v+.084,u,u+.081,0,1.03,0x262830)
   seat(17.31,18.26,a,b,.043,.152,0x37393b)
   seat(18.14,18.22,a,b,.15,.981,0x22272a)
   for(let j=0;j<4;j++){
    const h=.258+j*.216
    seat(17.326,18.227,a,b,h,h+.046,0x3b4144)
    for(let n=0;n<6;n++){
     const u=a+.13+n*.301
     seat(17.287,17.358,u,u+.115,h+.054,h+.114,0xb5b5a8)
    }
   }
  }
  const pts=rect(door+2.37,c-s*17.29,door+6.61,c-s*18.28)
  meta.obstacles.push({id:'A11',feature:'Side rack',pts:pts.map(t=>loc(...t))})
 }
}

// Rectangular 1.2 m by 0.6 m pieces with thin mortar joints. Each edge
// follows the same grade function as the paths into the forecourt.
function forecourt(){
 const spans=[
  [358.06,139.05,175.91],[364.69,139.05,175.91],[365.05,138.4,176.61],
  [374.78,138.4,176.61],[381.71,139.26,175.75],[391.6,142.24,173.47],
  [399.31,144.98,172.3],[406.13,147.86,169.28],[411.8,151.42,164.72]
 ]
 const rim=[...spans.map(([u,v])=>[u,v]),...spans.map(([u,,v])=>[u,v]).reverse()]
 flat(rim,0x8f908b,.093)
 const clip=(pts,limit,sign)=>{
  const out=[]
  for(let i=0;i<pts.length;i++){
   const [a,b]=pts[i],[d,e]=pts[(i+1)%pts.length]
   const inside=(b-limit)*sign>=0
   if(inside)out.push([a,b])
   if(inside!==((e-limit)*sign>=0))out.push([a+(d-a)*(limit-b)/(e-b),limit])
  }
  return out
 }
 for(let i=1;i<spans.length;i++){
  const [x,l,r]=spans[i-1],[end,L,R]=spans[i]
  const edge=(u,a,b)=>a+(b-a)*(u-x)/(end-x)
  for(let j=0;j<45;j++){
   const a=max(x,358.06+j*1.2+.007),b=min(end,358.06+(j+1)*1.2-.007)
   if(b-a<.001)continue
   const strip=[[a,edge(a,l,L)],[b,edge(b,l,L)],[b,edge(b,r,R)],[a,edge(a,r,R)]]
   for(let k=-9;k<=8;k++){
    const v=157.48+k*2.4+(j%2)*1.2
    const tile=clip(clip(strip,v+.007,1),v+2.393,-1)
    if(tile.length>2)flat(tile,tone(0xc4c0b8,1+.025*sin(j*632+k*31)),.104)
   }
  }
 }
 for(let side of [1,2])line(spans.map(row=>[row[0],row[side]]),.225,0xb5b4ad,.109)
}

export function library(q,base,title){
 const c=157.48,door=358.11,e=373.46,H=13.57,R=17.09
 const floor=ground(door,c)+.125
 const unit=(a,n,d)=>p(door+d,c-a,floor+n)
 const block=(x,z,r,b,l,h,col)=>{
  const a=min(x,r),t=min(z,b),u=max(x,r),v=max(z,b)
  if(col===stone)stoneBlock(a,t,u,v,floor+l,floor+h)
  else box(a,t,u,v,floor+l,floor+h,col)
 }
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
 westDoor(block,floor)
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
  for(let j=0;j<4;j++){
   const l=31.13+j*6.57,r=l+5.52
   wingWindows(here,elem,l,r,side,j)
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
 }
 eastDoor(title,unit,front,door,c,floor)
 // Small A with paired numerals visible on the north entrance pier in 04_b.
 const badge=0x383633,u=21.48
 for(let s of [-1,1]){
  const a=(x,h,d=6.739)=>unit(u+s*x,10.18+h,d)
  for(let d of [6.739,6.581])quad(a(.487,0,d),a(.133,.887,d),a(-.004,.887,d),a(.308,0,d),badge)
  for(let [x,t] of [[.487,.133],[.308,-.004]])quad(a(x,0),a(t,.887),a(t,.887,6.581),a(x,0,6.581),badge)
 }
 front(u-.306,u+.306,6.583,6.738,10.469,10.553,badge)
 for(let t of [u+.54,u+.878]){
  front(t,t+.135,6.584,6.739,10.182,10.698,badge)
  front(t-.094,t+.132,6.584,6.739,10.572,10.699,badge)
 }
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
 // The folded outer roof meets a low black coffered soffit. Deep braces
 // are apparent looking in either direction from below the eave.
 front(-18.35,18.35,-.12,13.145,6.841,6.926,0x252629)
 for(let j=-3;j<=3;j++){
  const a=j*5.964
  front(a-.211,a+.211,-.171,13.137,6.589,6.85,0x353434)
 }
 for(const d of [2.18,7.15,12.69])front(-18.3,18.3,d,d+.364,6.618,6.867,0x393b3a)
 front(-18.384,18.384,13.052,13.195,6.657,7.025,0x434746)
 for(let side of [-1,1]){
  const a=18.247*side
  quad(roof(a,.482),roof(a,1),roof(a,1,-.184),roof(a,.482,-.184),0x676f68)
  const b=9.954*side
  quad(roof(b,0),roof(b,.482),roof(b,.482,-.184),roof(b,0,-.184),0x555d5d)
 }
 forecourt()
 racks(front,door,c,floor)
 // Retain clear sightlines down the central approach. Lighting stands
 // on the verges and does not occupy the intersecting north-south path.
 for(const [u,z]of [[381.83,137.39],[402.34,141.16],[381.64,178.26],[401.7,175.91]]){
  const a=ground(u,z)
  post(u,z,.116,a-.083,a+3.32,0x7d807b,10,.071)
  post(u,z,.254,a-.09,a+.326,edge)
  for(let offset of [-.83,0,.83]){
   const h=offset===0?3.82:3.55
   post(u,z+offset,.147,a+3.053,a+h-.344,metal,8,.109)
   post(u,z+offset,.154,a+h-.34,a+h,0xe1dfc5,8,.236)
   post(u,z+offset,.284,a+h,a+h+.113,metal,8,.03)
  }
  block(u-.065,z-.98,u+.063,z+.98,a-floor+3.03,a-floor+3.118,metal)
  meta.plants.push(loc(u,z))
  ;(meta.streetLights??=[]).push(p(u,z,a+3.676))
 }
 return floor+R+1.98
}

// The camera in the 2026 exercise sees a row of tall slender crowns to
// the north. The broadleaves farther south sit behind the pale apron.
// Existing ginkgo and cedar trees on the south wing remain in garden().
const approach=[
 ['Grove',397,99,2.52,14.6],['Canopy',396.4,106.8,2.47,15.43],
 ['Grove',397.2,115,2.79,14.81],['Canopy',397.7,124.1,2.56,13.43],
 ['Grove',382.2,100.2,3.44,10.56],['Grove',382.1,128.4,2.81,6.74],
 ['Canopy',411.5,130.2,3.64,8.31],['Grove',426.8,116.3,4.18,13.65],
 ['Canopy',407.1,180.7,3.47,8.78],['Grove',402.1,190.6,4.31,11.23],
 ['Canopy',414.5,197,4.87,13.41],['Grove',424.9,184.4,4.43,12.35],
 ['Canopy',380.4,188.8,2.48,7.37],['Grove',405.2,210.5,4.84,12.71]
]
export function libraryPlanting(clear){
 for(const [tree,u,v,r,h] of approach){
  const [x,z]=project('M',u,v)
  if(!clear(x,z,.59)||meta.plants.some(([a,b])=>Math.hypot(x-a,z-b)<Math.max(2.56,r*.93)))continue
  plant(tree,x,z,r,h,.137*u+.45*v)
  meta.plants.push([x,z])
  meta.photoTrees.push({id:'A11',u,v,height:h})
 }
}
