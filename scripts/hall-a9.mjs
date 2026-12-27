// A9, the dining hall between E5 and D1. See sources/hall-a9.json for
// distinguishing the two aerial observations from the diagram and estimates.
import {face,g,loc,meta,p,rand,rect,tone} from './mesh.mjs'
import {tools} from './barrier-parts.mjs'

const plaster=0xfffcf5,stone=0xf7edde,brick=0x93423a,soot=0x4b4240,cap=0x978e81
const tile=0x756f6b,metal=0xbec1bb,window=0x433f3f
// Plain reflective glazing on the low doors avoids imaginary curtains on doors.
const plainGlass=48
const panes=[0x435763,0x475d68,0x394e5a,0x50646b,0x425762]

// u increases to the viewer's right from outside, h up, d out of the wall.
// All three axes are in metres. The caller already set the building rotation.
function facade(at,x,z,dx,dz){
 return tools((u,h,d)=>at(x+dx*u-dz*d,h,z+dz*u+dx*d))
}

// Closed, inset panes sit behind the actual jambs. Red returns, stone
// sills and the second (upper light) rail are visible from oblique angles.
function opening(f,l,r,b,t,n,rows,door=false){
 const {box,quad}=f,col=door?metal:window
 box(l,-.31,r,-.215,b,t,0x242628)
 const bar=(x0,x1,y0,y1,d=-.107)=>box(x0,-.209,x1,d,y0,y1,col,door?21:0)
 for(let i=0;i<=n;i++){
  const x=l+(r-l)*i/n,w=i===0||i===n?.072:door&&i%2===0?.061:.036
  bar(x-w,x+w,b,t)
 }
 const levels=[b,...rows,t]
 for(let i=0;i<=rows.length+1;i++){
  const h=levels[i]
  bar(l,r,h-.044,h+.044,-.091)
  if(i>rows.length)break
  const a=levels[i+1]
  for(let j=0;j<n;j++){
   const m=l+(r-l)*j/n,k=l+(r-l)*(j+1)/n
   const c=panes[(i*3+j+Math.floor(Math.abs(l)))%panes.length]
   quad([m,h,-.193],[k,h,-.193],[k,a,-.193],[m,a,-.193],door?tone(c,.87):c,door?plainGlass:11)
  }
 }
 if(door){
  for(let j=1;j<n;j+=2){
   const mid=l+(r-l)*j/n
   for(let s of [-1,1]){
    const x=mid+s*.144
    for(let y of [.83,1.46])box(x-.023,-.2,x+.023,-.022,y-.028,y+.028,metal,21)
    f.post(x,-.027,.021,.8,1.49,metal,21,6)
   }
  }
  box(l,-.216,r,.026,.017,.114,cap,9)
 }else{
  box(l-.107,-.206,r+.107,.101,b-.107,b-.015,0xd2cbbf,33)
  box(l-.05,-.112,r+.05,.018,t-.022,t+.076,soot)
 }
}

// Clearly visible strips in the two west end bays and on the south return
// in the isometric school map. The number of rails is an approximation.
function slot(f,c,w,b=.68,t=9.75){
 const {box}=f,l=c-w/2,r=c+w/2
 for(let m of [l-.198,r+.198])box(m-.206,-.24,m+.206,.082,.22,t+.32,brick,7)
 box(l-.407,-.182,r+.407,.102,t,t+.33,brick,7)
 box(l,-.16,r,.02,.29,b,brick,7)
 opening(f,l,r,b,t,2,[2.93,3.78,5.94,6.75,8.64].filter(k=>k<t-.28))
}

function wall(f,l,r,h,retract=0){
 const {box}=f
 box(l+retract,-.76,r-retract,-.269,-.53,h,0xded7ca,7)
 box(l,-.382,r,.046,-.52,.38,0xb8afa6,9)
 box(l,-.37,r,.067,.369,.45,0xada59c,33)
}
function fill(f,l,r,t,b=.401){
 f.box(l,-.304,r,0,b,t,plaster,7)
}

function blade(f,l,r,h,depth,end=.18){
 const {box}=f
 box(l,-depth,r,end,-.58,h,stone,8)
 box(l-.024,-depth-.01,r+.024,end+.028,-.46,.493,0xaaa496,9)
 box(l-.039,-depth-.044,r+.039,end+.042,h,h+.117,cap,33)
 box(l-.05,-depth-.052,r+.05,end+.053,h+.111,h+.153,0xbeb4a8,33)
}

// The sloping eaves are closed on all sides. The front fascia is red,
// with narrow light ridges at the junctions between roof planes.
function lean(f,l,r,d,e,y,h,colour=tile){
 const {box,quad,beam}=f
 const a=[l,y,d],b=[r,y,d],c=[r,h,e],k=[l,h,e]
 const under=([x,m,z])=>[x,m-.199,z]
 quad(a,b,c,k,colour,10)
 quad(under(a),under(k),under(c),under(b),0x7a6859,7)
 for(let [p,q] of [[a,k],[c,b],[k,c]])quad(p,q,under(q),under(p),soot)
 for(let [p,q] of [[a,k],[b,c]])beam(p,q,.135,0xafa18d,33)
 // Seal the junction with the head of the wall, including stepped eaves.
 const soffit=y+d*(h-y)/(d-e)
 box(l,-.292,r,-.029,y-.46,soffit-.024,0xae9782,7)
 box(l,d-.14,r,d+.05,y-.436,y-.08,brick,7)
 box(l-.041,d-.187,r+.041,d+.085,y-.08,y+.035,soot)
 box(l-.022,d-.167,r+.022,d+.07,y-.463,y-.436,0xb36854,7)
}

// Hipped roof returning over a corner of the two cross axes.
function hip(at,s,t){
 const {quad,tri,box,beam}=tools(at)
 const a=[s*27.92,10.82,t*11.43],b=[s*27.92,10.82,t*21.88],c=[s*14.23,10.82,t*21.88]
 const k=[s*16.12,14.47,t*13.62],m=[s*14.23,14.47,t*13.62],n=[s*16.12,14.47,t*11.43]
 const top=(q,r)=>s*t>0?q:r
 const roof=(a,b,c,d,colour)=>{
  if(d)quad(a,top(d,b),c,top(b,d),colour,10)
  else tri(a,top(c,b),top(b,c),colour,10)
 }
 roof(a,b,k,n,tile);roof(b,c,m,k,0x716c69)
 // Dark exposed perimeter soffits and a hip ridge with a narrow cap.
 const span=(a,b,c,d,h,y,col)=>box(Math.min(a,c),Math.min(b,d),Math.max(a,c),Math.max(b,d),h,y,col)
 for(let [h,y,col] of [[10.385,10.475,0xb76e59],[10.475,10.74,brick],[10.74,10.845,soot]]){
  span(s*27.74,t*11.43,s*27.96,t*21.91,h,y,col)
  span(s*14.23,t*21.73,s*27.74,t*21.9,h,y,col)
 }
 span(s*14.23,t*11.43,s*27.9,t*21.86,10.46,10.72,0x786354)
 for(let [p,q] of [[b,k],[a,n],[c,m]])beam(p,q,.153,0xb8ada0,33)
 // Close the hidden returns where the hip meets the taller end wall.
 for(let [p,q] of [[a,n],[c,m]])tri(p,q,[q[0],10.68,q[2]],0x897663,8)
}

// West is the side visible over E5 in article 4421. Article 2503 predates
// that obstruction, so its view also informs the tall windows below the eaves.
function ends(at,west){
 const f=facade(at,west?-27:27,0,0,west?1:-1)
 const {box}=f
 if(west)wall(f,-21,21,10.57,.306)
 else{
  wall(f,-21,-2.31,10.57,.306)
  wall(f,2.31,21,10.57,.306)
  box(-2.31,-.68,2.31,-.269,-.53,10.57,0xded7ca,7)
 }
 for(let s of [-1,1]){
  const c=16.55*s
  fill(f,Math.max(c-4.45,-20.696),c-1.12,10.57)
  fill(f,c+1.12,Math.min(c+4.45,20.696),10.57)
  slot(f,c,2.24,.73,10.04)
  const border=Math.min(11.22*s,12.15*s)
  blade(f,border,border+.93,14.29,12.59,.163)
  if(west){
   // Deep pair around a narrow red-banded slit.
   const m=10.06*s
   fill(f,m-1.19,m-.69,13.68)
   fill(f,m+.69,m+1.19,13.68)
   slot(f,m,1.38,.77,13.04)
   for(let y of [3.68,7.01,10.24])box(m-.703,-.126,m+.703,.168,y,y+.38,brick,7)
   blade(f,Math.min(8.11*s,8.93*s),Math.max(8.11*s,8.93*s),14.23,11.63,.201)
   box(m-1.32,-1.6,m+1.32,.016,13.64,14.17,stone,8)
   box(m-1.22,-10.743,m+1.22,-1.53,13.734,14.016,0x8f8a82)
   box(m-1.38,-1.62,m+1.38,.039,14.17,14.27,cap,33)
  }
 }
 if(west){
  for(let s of [-1,1]){
   const c=6.07*s
   const m=5.38*s
   fill(f,c-2.1,c+2.1,8.855)
   fill(f,c-2.1,m-.91,10.51,8.854)
   fill(f,m+.91,c+2.1,10.51,8.854)
   fill(f,m-.91,m+.91,10.51,10.299)
   for(let u of [m-.98,m+.98])box(u-.093,-.12,u+.093,.103,.433,10.49,brick,7)
   opening(f,m-.91,m+.91,8.86,10.31,2,[])
   lean(f,c-2.068,c+2.068,.86,-10.81,10.85,14.41)
  }
  fill(f,-3.97,3.97,8.02)
  fill(f,-3.97,3.97,10.918,10.621)
  for(let s of [-1,1]){
   box(3.58*s-.436,-.338,3.58*s+.436,.016,.41,10.817,plaster,7)
   box(3.77*s-.115,-.118,3.77*s+.115,.091,.45,10.826,brick,7)
  }
  opening(f,-3.17,3.17,8,10.58,6,[9.94])
  box(-3.52,-.21,3.52,.255,7.658,7.994,0xcac0aa,33)
  lean(f,-4.04,4.04,1.286,-10.846,11.273,14.723,0x6d6866)
  for(let u of [-4.019,4.019]){
   f.quad([u,11.264,1.263],[u,10.761,1.263],[u,14.331,-10.84],[u,14.696,-10.84],0x665549)
  }
 }else{
  // East lane. The plan marks the recess, not the door hardware or its use.
  for(let s of [-1,1]){
   fill(f,Math.min(s*11.23,s*2.31),Math.max(s*11.23,s*2.31),3.77)
   fill(f,Math.min(s*11.23,s*4.59),Math.max(s*11.23,s*4.59),5.427,3.884)
   fill(f,Math.min(s*11.23,s*9.804),Math.max(s*11.23,s*9.804),9.49,7.12)
  }
  fill(f,-11.23,11.23,3.884,3.77)
  fill(f,-11.23,11.23,7.12,5.427)
  fill(f,-11.23,11.23,10.73,9.49)
  opening(f,-2.31,2.31,.078,3.77,4,[2.48,3.175],true)
  opening(f,-4.59,4.59,3.884,5.427,8,[])
  opening(f,-9.804,9.804,7.12,9.49,16,[8.875])
  box(-11.241,-.19,11.241,.081,6.806,7.1,0xb69381,33)
  box(-3.17,-.15,3.17,.577,3.598,3.858,cap,33)
  for(let s of [-1,1])box(2.417*s-.121,-.29,2.417*s+.121,.064,.13,3.697,brick,7)
  lean(f,-11.364,11.364,.93,-10.767,10.877,14.363)
 }
}

// North and south wall returns below the corner hips. They do not repeat
// the same pattern as the actual west end. The north door is unverified.
function corners(at,south){
 const sign=south?1:-1
 const f=facade(at,0,21*sign,sign,0)
 for(let s of [-1,1]){
  const c=21.25*s
  wall(f,c-5.75,c+5.75,10.6,.31)
  const m=22.087*s
  fill(f,c-5.75,m-1.15,10.623)
  fill(f,m+1.15,c+5.75,10.623)
  slot(f,m,2.3,.745,9.876)
  const edge=17.724*s
  blade(f,edge-.632,edge+.632,14.227,7.68,.152)
 }
}

// School diagrams show a lower entrance centred between flanking piers
// facing D11, and a broad paved forecourt. The aperture is walkable up to
// the closed doors, including the underside of the freestanding roof lip.
function south(at){
 const f=facade(at,0,28,1,0)
 const {box}=f
 const left=-10.5,right=17,mid=3.25,L=mid-5.25,R=mid+5.25
 for(let [a,b] of [[left,L],[R,right]]){
  const c=(a+b)/2
  wall(f,a,b,10.53,.41)
  fill(f,a+.352,c-1.049,10.55)
  fill(f,c+1.049,b-.352,10.55)
  slot(f,c,2.098,.604,9.937)
  for(let m of [a+.6,b-.6])blade(f,m-.6,m+.6,14.016,14.302,.143)
  lean(f,a+1.07,b-1.07,.844,-14.062,10.827,14.311)
 }
 // The return nearest the west end widens slightly under the hip roof.
 const shoulder=facade(at,0,21,1,0)
 wall(shoulder,-15.5,-10.5,10.521)
 fill(shoulder,-15.5,-10.5,10.53)
 lean(shoulder,-14.3,-10.52,.823,-7.39,10.737,14.235)
 // Two jamb returns and a band of upper lights behind the lower portico.
 for(let x of [L,R]){
  box(x-.165,-1.537,x+.165,.057,.037,5.67,stone,8)
  box(x-.212,-1.55,x+.212,.092,-.41,.393,0xb2aaa0,9)
 }
 const lobby=facade(at,0,26.8,1,0)
 const a=L+.129,b=R-.129
 lobby.box(a,-.537,b,-.268,-.52,5.5,soot)
 lobby.box(a,-.3,b,.105,3.639,4.21,0x5f4a42,7)
 opening(lobby,a,b,.099,3.685,10,[2.497,3.103],true)
 lobby.box(a,-.414,b,.021,4.204,5.304,plaster,7)
 box(L,-1.572,R,.036,4.519,5.212,0xe5dccf,7)
 box(L,-1.372,R,-.273,5.146,10.028,0xa8967e,8)
 opening(f,L+.318,R-.318,5.41,8.547,8,[7.746])
 for(let x of [L+.171,R-.171])box(x-.171,-.328,x+.171,.018,5.153,9.79,plaster,7)
 box(L+.327,-.227,R-.327,.02,8.551,9.799,plaster,7)
 box(L-.493,-1.503,R+.493,1.202,3.804,4.062,0xbbac96,33)
 box(L-.465,-1.498,R+.465,1.22,4.05,4.407,brick,7)
 box(L-.546,-1.51,R+.546,1.285,4.392,4.52,soot)
 for(let i=0;i<=8;i++){
  const x=L+.29+(R-L-.58)*i/8
  box(x-.052,-1.212,x+.052,1.15,3.622,3.809,0x715547)
 }
 lean(f,L-.05,R+.05,1.003,-14.09,9.681,14.254)
}

function north(at){
 const f=facade(at,0,-28,-1,0)
 wall(f,-17.5,12.5,10.782,.36)
 for(let [l,r,h] of [[-17.5,-8.23,10.54],[-8.23,3.23,10.894],[3.23,12.5,10.54]]){
  const c=(l+r)/2,w=(r-l)*.317
  fill(f,l+.352,r-.352,7.032)
  fill(f,l+.352,r-.352,h,9.212)
  fill(f,l+.352,c-w,9.212,7.032)
  fill(f,c+w,r-.352,9.212,7.032)
  opening(f,c-w,c+w,7.032,9.212,5,[8.673])
  lean(f,l+.284,r-.284,.732,-13.912,h+.323,14.312)
 }
 for(let x of [-16.883,-8.23,3.23,11.883])blade(f,x-.617,x+.617,14.064,14.414,.136)
 const shoulder=facade(at,0,-21,-1,0)
 wall(shoulder,12.5,15.5,10.5)
 fill(shoulder,12.5,15.5,10.546)
 lean(shoulder,12.483,14.31,.81,-7.44,10.741,14.25)
}

// The long lights and the small stayed mast are visible in both films.
// Dark backing below the translucent glazing also works in a GLB viewer
// with no programmed reflections.
function lights(f,x){
 const {box,quad,beam}=f
 const z0=-11.963,z1=11.755,d=1.32,t=15.002,h=15.616
 box(x-d-.157,z0-.13,x+d+.157,z1+.13,14.693,t,0x4d4b48)
 box(x-d,z0,x+d,z1,t-.006,t+.006,0x26373e)
 for(let s of [-1,1]){
  const a=[x,h,z0],b=[x+d*s,t,z0],c=[x+d*s,t,z1],k=[x,h,z1]
  // Ridge and the two short glazed triangular ends.
  if(s>0)quad(a,k,c,b,0xc4dae1,50)
  else quad(a,b,c,k,0xc4dae1,50)
  const z=s>0?z1:z0
  f.tri([x-d*s,t,z],[x+d*s,t,z],[x,h,z],0x5d696e,11)
  for(let i=0;i<=15;i++){
   const m=z0+(z1-z0)*i/15
   beam([x,h,m],[x+d*s,t,m],.069,0x949894,21)
  }
  beam(b,c,.105,0x858482,21)
 }
 beam([x,h,z0-.043],[x,h,z1+.043],.111,metal,21)
}

function roof(f){
 const {box,post,tube}=f
 box(-16.364,-14.505,17.555,14.505,9.693,14.686,0xf3e8d6,8)
 box(-16.464,-14.594,17.65,14.594,14.665,14.776,0xa9a69d)
 for(let x of [-16.261,17.457])box(x-.126,-14.457,x+.126,14.457,14.75,14.986,cap,33)
 for(let z of [-14.419,14.419])box(-16.321,z-.109,17.458,z+.109,14.756,14.993,cap,33)
 for(let x of [-10.68,11.69])lights(f,x)
 const x=2.48,z=2.03
 box(x-.414,z-.419,x+.414,z+.419,14.761,15.131,0xbfb8a8,33)
 post(x,z,.158,15.094,19.042,metal,21,8,.081)
 post(x,z,.067,19.031,20.48,metal,21,8,.025)
 for(let [i,k] of [[-1.47,-1.17],[1.41,-1.17],[.07,1.67]]){
  box(x+i-.184,z+k-.161,x+i+.184,z+k+.161,14.749,14.893,0x8d8a81,33)
  tube([x+i,14.86,z+k],[x,17.415,z],.049,metal,21,6)
 }
 for(let y of [17.356,18.4])tube([x-.802,y,z],[x+.802,y,z],.044,metal,21,6)
}

// Strips follow the terrain at the south road and the hardstanding to
// the east, including the flared sides of the short entrance apron.
function forecourt(grid){
 const ground=(x,z,h)=>g(...grid(x,z),h)
 function strip(x0,x1,z0,z1,xf,xt,h,col,mat){
  const rows=Math.ceil(Math.abs(z1-z0)/1.41),n=Math.ceil(Math.abs(x1-x0)/2.591)
  const q=(u,v)=>{
   const l=x0+(xf-x0)*v,r=x1+(xt-x1)*v
   return ground(l+(r-l)*u,z0+(z1-z0)*v,h)
  }
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
   const a=i/n,b=(i+1)/n,c=j/rows,d=(j+1)/rows
   face(q(a,c),q(a,d),q(b,d),col,q(b,c),{mat})
  }
 }
 const pad=(a,b,c,d,h=.056,col=0xddd7cb,mat=6)=>strip(a,c,b,d,a,c,h,col,mat)
 pad(-28.26,-22.296,-26.822,22.24)
 pad(26.822,-22.296,28.277,22.24)
 pad(-26.822,-22.296,26.822,-20.875)
 pad(-26.822,20.875,26.822,22.24)
 pad(-13.684,-29.164,18.604,-27.866)
 pad(-13.684,-27.866,-12.357,-22.296)
 pad(17.355,-27.866,18.604,-22.296)
 pad(-11.728,22.24,-10.389,28.27)
 pad(16.872,22.24,18.126,28.27)
 pad(-10.389,27.882,16.872,28.27)
 // Leave the modelled trees in soil beside the east apron. These pockets
 // follow planting estimates, not surveyed curbs.
 const asphalt=(a,b,c,d)=>pad(a,b,c,d,.047,0xbbbfbb,5)
 asphalt(28.277,-10.619,33.657,12.832)
 asphalt(33.657,-10.619,38.54,-5.499)
 asphalt(33.657,-.209,38.54,12.832)
 asphalt(38.54,-10.619,46.68,12.832)
 asphalt(46.68,-10.619,49.81,-7.723)
 asphalt(46.68,-5.241,49.81,12.832)
 asphalt(49.81,-10.619,55.6,12.832)
 pad(27.024,-6.08,33.657,6.08,.069)
 pad(26.891,-2.3,28.7,2.3,.078,0xd7d0c2,9)
 strip(-9.227,15.727,28.27,31.879,-11.216,17.716,.059,0xdbd8ce,6)
 pad(-2.178,26.563,8.672,29.784,.076,0xd6cfc1,9)
 for(let x of [-1.975,8.349])pad(x,26.859,x+.143,29.747,.083,0x968f81,33)
}

export function hallA9(q,base){
 // Preserve the existing variation sequence in buildings that still use
 // the generic hall generator (175 previous bays with two random draws).
 for(let i=0;i<350;i++)rand()
 const grid=(x,z)=>[1161+2*x,179+2*z]
 const at=(x,h,z)=>p(...grid(x,z),base+h)
 const f=tools(at)
 for(let [i,part] of q.rects.entries()){
  const [a,b,c,d,n=q.levels]=part
  const pts=rect(a,b,c,d).map(v=>loc(...v))
  // This indentation is the actual depth of the portico in the mesh.
  if(i===2)pts.splice(3,0,...[[8.335,28],[8.335,26.8],[-1.835,26.8],[-1.835,28]].map(v=>f.footprint(...v)))
  meta.foot.push({id:q.id,pts,levels:n})
  meta.obstacles.push({id:q.id,pts})
 }
 forecourt(grid)
 // The interior is deliberately closed. Hidden structure also seals the
 // returns beneath all eight roof sections from high and grazing angles.
 f.box(-26.705,-20.686,26.705,20.686,-.592,10.455,0xc4b9a8,7)
 f.box(-12.235,-27.652,17.209,-20.531,-.574,10.411,0xaaa396,8)
 f.box(-10.154,20.593,16.664,26.257,-.584,9.411,0xb9ad9b,7)
 for(let west of [false,true])ends(at,west)
 for(let side of [false,true])corners(at,side)
 for(let s of [-1,1])for(let t of [-1,1])hip(at,s,t)
 south(at)
 north(at)
 roof(f)
 return base+20.48
}
