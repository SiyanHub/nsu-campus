// Fixed parts of dormitory end walls seen behind the track from the east.
// Paint only facade swatches above the bleachers. The people, balloon and event
// graphics in the photographs do not appear on the building geometry.
import {box,p,post,quad,meta,rect,loc} from './mesh.mjs'
import {projectQuad} from './court.mjs'
const grey=0x747a78,shade=0x393c3c,cream=0xe1dfd4,edge=0x8d8579,stone=0x887d6d
function wall(id,x,z,l,r,y,k,c){
 box(x,z,l,r,y-.49,y+k,c)
 meta.obstacles.push({id,pts:rect(x,z,l,r).map(e=>loc(...e))})
}
function block(x,z,r,b,y,H,n,pattern,side){
 const at=(s,h,d)=>side?p(r+d,s,y+h):p(s,b+d,y+h)
 const a=side?z:x,L=side?b-z:r-x
 const cell=(s,t,h,k,d,e,col)=>side?box(r+d,s,r+e,t,y+h,y+k,col):box(s,b+d,t,b+e,y+h,y+k,col)
 cell(a,a+L,-.39,H,-.78,1.01,0x353638)
 const count=Math.max(1,Math.round(L/9.82)),w=L/count,v=H/n
 // Newer sports photo, column at x=615 above the crowd and unoccluded
 // by the canopy. Do not bake the crossing trusses into the windows.
 const clear=[[604.4,167.6],[623.75,167.4],[623.75,198.4],[604.4,198.5]]
 const shaft=[[578.7,181.9],[602.6,181.9],[602.6,201.3],[578.7,201.3]]
 for(let i=0;i<count;i++){
  const u=a+w*i
  cell(u,u+.35,-.2,H,.96,1.39,0x373737)
  cell(u+.374*w,u+.67*w,.1,H-.13,.88,1.17,0x252a30)
  for(let j=0;j<n;j++){
   const h=v*j,k=h+v-.143
   const A=u+w*.381,B=u+w*.664
   projectQuad(at,A,B,h+.128,h+1.91,1.186,shaft,2,2,0xffffff,37,800,459)
   for(let u of [A+.31,B-.98])cell(u,u+.67,h+1.89,k-.1,1.17,1.21,0x739ca9)
   for(let [l,r]of [[u+.34,A-.15],[B+.15,u+w-.09]]){
    projectQuad(at,l,r,h+.427,k-.05,1.046,clear,2,2,0xffffff,37,800,459)
    cell(l-.045,r+.07,h+.376,h+.462,1.032,1.203,0x242a2d)
    for(const t of [.336,.672]){
     let d=l+t*(r-l);cell(d-.032,d+.032,h+.438,k,1.06,1.15,0x263233)
    }
    for(let z of [.29,.69])cell(l,r,h+.426+(k-h-.445)*z,h+.465+(k-h-.445)*z,1.054,1.17,0x263338)
   }
   for(let f=0;f<2;f++){
    const t=A+(B-A)*(.08+f*.49),o=t+(B-A)*.362
    cell(t,o,h+.259,h+.844,1.17,1.819,0x636868)
    cell(t+.019,o-.04,h+.366,h+.779,1.818,1.862,0x363a3e)
    for(let j=0;j<3;j++)cell(t+.044,o-.054,h+.43+j*.127,h+.452+j*.127,1.85,1.905,0x888a84)
   }
  }
 }
 cell(a-.86,a+L+.72,H-.28,H-.05,-1.04,2.31,0x26272a)
 cell(a-.86,a+L+.72,H-.054,H+.043,-.08,2.33,0x40474a)
}
// Eaves marking the repeated courts on the D10 north elevation.
function gables(y){
 const point=(u,h,t)=>p(u,t,y+h)
 for(let i=0;i<6;i++){
  const mid=1045.92+i*30.88
  for(let s of [-1,1]){
   const e=mid+s*9.55
   quad(point(mid,21.66,1032.39),point(e,19.21,1032.39),point(e,19.21,1048),point(mid,21.66,1048),0x504543)
   quad(point(mid,21.66,1032.39),point(e,19.21,1032.39),point(e,18.82,1032.39),point(mid,21.27,1032.39),0x98524b)
   quad(point(mid,21.27,1032.41),point(e,18.82,1032.41),point(e,18.66,1032.41),point(mid,21.11,1032.41),0xe7ded4)
   quad(point(mid,21.31,1033.05),point(e,18.91,1033.05),point(e,18.78,1033.05),point(mid,18.78,1033.05),0xe1dfd4)
   box(e-.36,1033.33,e+.34,1035.72,y-.46,y+18.96,0xb6ada0)
   for(let j=0;j<6;j++){
    const h=y+.11+3.17*j,u=mid+s*4.12
    box(u-3.62,1034.21,u+3.62,1035.58,h,h+2.51,0xe9ddca)
    box(u-2.87,1033.86,u+2.87,1034.24,h+.65,h+2.42,0x436675)
    box(u-3.34,1033.67,u+3.34,1034.42,h+.47,h+.67,0x9d4944)
    for(let col of [-2,0,2])box(u+col-.082,1033.71,u+col+.082,1034.03,h+.61,h+2.43,0x333d40)
   }
  }
 }
}
export function standResidences(q,y){
 if(q.id==='D9'){
  block(1166,947,1206,1013,y,18.42,6,1,true)
  // This wing recedes behind the southeast screen.
  block(1167,922,1199,949,y,18.49,6,1,true)
  wall('D9',1198.2,944.08,1208.37,948.52,y,20.17,stone)
  wall('D9',1198.7,921.3,1202.03,925.13,y,20.83,stone)
  wall('D9',1198.3,1005.4,1208.1,1015.42,y,20.17,stone)
  box(1208.1,1006.5,1208.25,1013.42,y+.32,y+19.19,0x292f31)
  for(let h of [.66,3.89,7.09,10.23,13.36,16.27])
   box(1208.18,1008.2,1208.32,1012.7,y+h,y+h+1.91,0x52656b)
  wall('D9',1196.7,1003.6,1209.26,1005.61,y,20.84,0x927557)
  wall('D9',1196.8,1014.4,1209.29,1016.08,y,20.85,0x927557)
  for(let i=0;i<5;i++)box(1199.7+i*1.78,1003.1,1200.09+i*1.78,1016.21,y+20.71,y+20.95,0x766c62)
 }
 if(q.id==='D10'){
  gables(y)
  // Long wall toward the tennis court, short gable with inset stair strip.
  wall('D10',1216.4,1036,1219.38,1079,y,20.28,0x9d9a86)
  for(let i=0;i<5;i++){
   let z=1041.5+i*1.72
   box(1219.34,z,1220.63,z+.43,y+.07,y+19.32,0xb8b4a8)
  }
  box(1219.45,1050.15,1219.76,1055.8,y+.23,y+18.83,0xbebeb4)
  for(let i=0;i<6;i++)for(let z of [1052.78,1071.9]){
   const h=y+.91+3.16*i
   box(1219.39,z-1.24,1219.85,z+1.24,h,h+1.85,0x455963)
   box(1219.64,z-1.42,1219.95,z+1.42,h-.18,h+.06,0xc3bfb6)
  }
  for(let t=1043;t<1214;t+=14.51){
   box(t,1034.76,t+.74,1036.24,y-.22,y+19.53,0x927557)
   for(let k=0;k<6;k++){
    const h=y+.83+3.13*k
    for(let a of [t+1.06,t+7.66]){
     box(a,1035,a+5.25,1036.12,h-.57,h+2.32,cream)
     box(a+.63,1034.81,a+4.58,1035.05,h,h+2.04,0x456673)
     box(a+.47,1034.68,a+4.69,1034.9,h+.37,h+.54,0x993d36)
    }
   }
  }
 }
 if(q.id==='D8'){
  block(1085,853,1260,884,y,15.94,5,1,false)
  for(let u of [1084.75,1114,1148.78,1184.53,1224.11,1257.19])
   wall('D8',u,874.39,u+2.54,885.74,y,17.64,0x927557)
  wall('D8',1258.8,854,1261.25,885.84,y,18.2,0xb8b4a9)
  for(let i=0;i<6;i++){
   const z=874.6+i*1.62
   box(1261.24,z,1262.78,z+.42,y-.05,y+18.1,0x9d9a86)
  }
  for(let i=0;i<5;i++)box(1261.24,865,1261.39,872.8,y+3.21*i+.68,y+3.21*i+2.68,0x416170)
 }
}
