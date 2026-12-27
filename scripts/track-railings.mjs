// North of the running track. The axial flag platform and the white curved
// wall follow the school flyover and the 2026 sports photographs. Radius is
// measured from the same model oval as the lane markings, in half-metres.
import {group,use} from './mesh.mjs'
import {siteFrame,paint} from './barrier-parts.mjs'
import {wireSegments} from './court-wire.mjs'
const {sin,cos,PI}=Math

// The national flag is a single fixed cloth surface. Stars are part of
// the spatial model. The smaller four point towards the large star.
function fabric(f,H,X,emblem){
 const width=emblem?2.87:2.584,unit=width/30
 const cloth=([u,v],d=0)=>{
  const a=u/30,b=v/20
  return [X-.093-u*unit*(.738+.01*sin(b*4)),
   H-v*unit-.53*a*a+.065*a*sin(7.3*a+3.1*b),
   a*(width*.54+.149*sin(10.45*a+1.74*b+X*.22)+.059*sin(16.9*a+6*b))+d]
 }
 for(let u=0;u<30;u++)for(let v=0;v<20;v++){
  f.quad(cloth([u,v]),cloth([u,v+1]),cloth([u+1,v+1]),cloth([u+1,v]),emblem?0xdc1a19:0x254982)
 }
 if(!emblem)return
 const mid=(a,b)=>a.map((x,j)=>(x+b[j])/2)
 function fill(a,b,c,level){
  if(level){
   const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a)
   fill(a,ab,ca,level-1);fill(ab,b,bc,level-1)
   fill(ca,bc,c,level-1);fill(ab,bc,ca,level-1)
  }else for(const d of [-.005,.005])f.tri(cloth(a,d),cloth(b,d),cloth(c,d),0xfed632)
 }
 for(const [u,v,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
  const start=r===3?-PI/2:Math.atan2(5-v,5-u)
  const at=k=>{
   const a=start+k*PI/5,s=r*(k%2?.381966011:1)
   return [u+cos(a)*s,v+sin(a)*s]
  }
  for(let k=0;k<10;k++)fill([u,v],at(k),at(k+1),r===3?2:1)
 }
}
export function trackRailings(){
 use('M')
 const x=1414,v=894.61,r=109.56
 const points=Array.from({length:45},(_,n)=>{
  const a=(n-22)*PI/180*3.15
  return [x+r*sin(a),v-r*cos(a)]
 })
 wireSegments.push({area:'M',name:'stadium north',points,base:1.316,top:3.51})
 // The green chain-link on the eastern straight sits inside the outer
 // precinct fencing. Endpoints of the unsurveyed gates are approximate.
 const bend=Array.from({length:23},(_,i)=>{
  const a=(i+1)*2.5*PI/180
  return [1414+109.3*cos(a),1063.39+109.3*sin(a)]
 })
 wireSegments.push({area:'M',name:'stadium east',points:[[1523.3,876],[1523.3,1063.39],...bend],base:.24,top:2.25})
 wireSegments.push({area:'M',name:'long jump',points:[[1358,1176],[1377,1182],[1449,1182],[1470,1173]],base:.24,top:2.25})
 const f=siteFrame('M',1414,789.1)
 group('Gate_track_podium')
 // 20240914_085042: one low, reddish-brown plinth with a narrow lip.
 // The footprint and the collision perimeter stay in the same local frame.
 f.column(0,0,6.16,1.816,-.117,.194,0x894932)
 f.column(0,0,6.19,1.844,.194,.216,0xa36a52)
 for(let i=-2;i<=2;i++)f.column(1.12*i,.909,.009,.004,.055,.193,0x62362a)
 f.solid(-3.095,-.922,3.095,.922)
 for(let i=-1;i<=1;i++){
  const X=i*2.198,H=i===0?18.14:17.08
  f.post(X,0,.105,.214,H,0xd3d6d6,paint.steel,12,.063)
  f.post(X,0,.103,H-.054,H+.016,0xb9bfc2,paint.steel,10)
  f.post(X,0,.097,H+.016,H+.069,0xc7cbce,paint.steel,10,.03)
  f.column(X,.099,.057,.028,1.12,1.353,0x8d9594,paint.steel)
  f.tube([X,1.235,.109],[X+.069,1.214,.185],.011,0xb7b8b1,paint.steel,6)
  f.tube([X,1.238,.124],[X,H,.084],.004,0xe0d9c8,0,5)
  fabric(f,H-.123,X,i===0)
 }
}
