// Roads on the west and north of E5 are aligned to the aerial, not to a
// published parking plan. Parked vehicles are illustrative.
import {project,grid} from './plan.mjs'
import {meta,group,area,use,loc,flat,line,rect,smooth,pad} from './mesh.mjs'
import {paint,siteFrame} from './barrier-parts.mjs'
import {plant,replaceTrees} from './botany.mjs'
import {car} from './vehicles.mjs'
import {inscription} from './gate-hardware.mjs'
import {curb} from './health-site.mjs'
import {e5SitePoint,flights,northLandings,westLandings} from './e5-register.mjs'
const {PI,cos,sin}=Math
const chalk=0xf3f3e9,asphalt=0x717878,concrete=0xdad5c9
const street=u=>250-(u-798)/261
const walks=flights.map(({u,width})=>{
 const [x,v]=e5SitePoint(u,231)
 return {x,v,width}
})
const westRoad=smooth([[778.78,249.65],[778.34,224],[778.34,122.8],[780.12,115.02],[785.18,111.97],[795.3,111.48],[1039,112.42],[1064,115.27],[1074.21,120.75],[1076.41,142.61],[1076.41,237.63],[1078.7,249]],2,false)
const stations=[]
const world=q=>loc(...q)
// Pavement extends under the thresholds. End each walkable centre line
// at a clear landing. The approaches share the 11° wall rotation.
const lane=(path,width,color,h,usable=path)=>{
 line(path,width,color,h)
 meta.paths.push([width/2,usable.map(world)])
}
function road(){
 // Redraw only the stretch at E5, above the older cycle marks. Keep
 // openings for the cross streets leading to the old teaching courts.
 const p=(u,d=0)=>[u,street(u)+d]
 const axis=[p(771),p(798),p(1059),p(1095)]
 lane(westRoad,11.84,asphalt,.065)
 line(axis,13.12,asphalt,.084)
 const west=[[772.25,242.84],[772.22,125],[773.98,114.06],[779.87,107],[793.57,105.53],[1034,106.36],[1066.68,109.3],[1080.68,117.29],[1082.15,147],[1082.17,242.41]]
 const east=[[784.31,243.41],[784.19,125.77],[785.46,119.66],[790.01,117.63],[798.24,117.39],[1037.88,118.55],[1063.81,120.55],[1069.94,125.61],[1070.42,143.98],[1070.44,242.78]]
 line(smooth(west,2,false),.265,chalk,.088)
 line(smooth(east,2,false),.306,0xe7c243,.091)
 line([[784.24,139],[784.27,223]],.35,chalk,.094)
 const inner=smooth([[784.36,228],[784.36,237.75],[788.92,243.38],[797,243.38],[1062,242.22],[1069.71,242.09],[1070.41,235.45],[1070.42,222]],2,false)
 line(inner,.392,chalk,.095)
 curb(inner,.282,.07,.119)
 for(const [a,b] of [[772,790],[805,1010],[1026,1094]]){
  line([p(a,6.108),p(b,6.108)],.304,chalk,.102)
  curb([p(a,6.46),p(b,6.46)],.233,.085,.134)
 }
 for(let x=776;x<1090;x+=9.27)line([p(x),p(x+3.963)],.257,chalk,.101)
 for(let z=129;z<=233;z+=9.04)line([[778.34,z],[778.34,z+3.981]],.219,chalk,.099)
 for(let i=0;i<5;i++){
  const u=799.14+i*58.08
  line([[u,105.974],[u,109.79],[u+6.79,109.79],[u+6.79,105.974]],.126,0xd6b554,.095,true)
  for(let j=0;j<4;j++)line([[u+.96+1.58*j,107.128],[u+.96+1.58*j,108.759]],.19,0xd6b554,.096)
 }
 // The white approach arrows follow the old road heading, including a
 // short turn-off at the west end of the building.
 for(const [u,sign] of [[808,1],[862,-1],[929,1],[970,-1],[1042,1]]){
  const z=street(u)+sign*3.11
  const at=(x,y)=>[u+sign*x,z+sign*y]
  flat([at(-3,-.184),at(.83,-.184),at(.83,-.818),at(3.45,0),at(.83,.818),at(.83,.184),at(-3,.184)],chalk,.107)
 }
 for(const {x,v,width} of walks){
  const edge=street(x)-6.09,start=v+6.78
  lane([[x,start],[x,edge]],width*2,concrete,.102)
  for(let t=start+.92;t<edge;t+=1.04)
   line([[x-width,t],[x+width,t]],.036,0xa8a295,.108)
  const bays=Math.ceil(width/1.2)
  for(let k=1;k<bays;k++){
   const u=x-width+2*width*k/bays
   line([[u,start],[u,edge]],.026,0xbab7b0,.107)
  }
 }
 for(const [u,v] of westLandings){
  const [x,z]=e5SitePoint(u,v)
  lane([[778.62,z],[x+.62,z]],6.54,concrete,.081,[[778.62,z],e5SitePoint(u-2.64,v)])
 }
 for(const [u,v] of northLandings){
  const [x,z]=e5SitePoint(u,v)
  if(v===131){
   lane([[x,116.94],[x,z+.5]],5.157,concrete,.079,[[x,116.94],e5SitePoint(u,v-2.84)])
  }else{
   // Turn towards the side of the projecting bay instead of crossing it.
   const left=u<928,wall=left?908:948
   const mid=e5SitePoint(u,v),end=e5SitePoint(wall+(left?-2.31:2.31),v)
   lane([[x,116.94],mid,e5SitePoint(wall,v)],4.76,concrete,.079,[[x,116.94],mid,end])
  }
 }
}
function parking(){
 const l=761.81,r=772.16,t=134.46,n=18,step=5.21
 pad(l-.305,t-.189,r+.28,t+step*n+.19,asphalt,.0615)
 curb([[l,t-.28],[l,t+step*n+.28]],.34,.055,.146)
 for(let i=0;i<=n;i++){
  const z=t+i*step
  line([[l,z],[r,z]],.185,chalk,.087)
  if(i===n)continue
  if(i===1||i===8||i===12){
   for(let j=1;j<=6;j++){
    const x=l+.47+j*1.194
    line([[x,z+.174],[x+2.27,z+step-.174]],.171,chalk,.089)
   }
  }else if([6,2,14,16].includes(i)){
   car((l+r)*.5,z+.5*step,i===2?.017:PI+.009,i===2?0x45484b:i===16?0xd9e0e2:0xe7ebea,i===2||i===14,.949)
  }
 }
 line([[l,t],[l,t+n*step]],.18,chalk,.091)
}
function supports(u,v,r,h){
 const f=siteFrame('M',u,v)
 const col=0x5e4d37
 for(let i=0;i<3;i++){
  const a=i*PI*2/3+u*.008,dx=cos(a),dz=sin(a)
  const l=1.04+.082*sin(u+i*17)
  f.tube([dx*l,-.01,dz*l],[dx*.068,1.761,dz*.068],.041,col,0,6,.029)
  f.tube([dx*l,.002,dz*l],[dx*l,.218,dz*l],.049,0x463b33,0,6)
 }
 f.tube([0,1.58,0],[0,1.827,0],.098,0x3d4538,0,8,.087)
 for(const h of [1.62,1.75])f.tube([0,h,0],[0,h+.027,0],.102,0x2c3631,0,7)
 // The braces lean inward and are walkable around the outside.
 const x=.47
 meta.obstacles.push({id:'E5 support',pts:[[-x,-x],[x,-x],[x,x],[-x,x]].map(t=>f.footprint(...t))})
 stations.push([u,v,r,h])
}
function bollard(u,v){
 const f=siteFrame('M',u,v)
 f.post(0,0,.058,0,2.766,0x3e4444,paint.steel)
 f.post(0,0,.064,2.611,2.752,0x606764,0,8,.113)
 f.post(0,0,.087,2.711,3.062,0xefe9d3,0,8,.302)
 f.post(0,0,.396,3.057,3.136,0x3c484b,paint.steel,12)
 f.post(0,0,.428,3.136,3.197,0x737a79,paint.steel,12,.126)
 meta.plants.push(f.footprint(0,0))
 ;(meta.streetLights??=[]).push(f.at(0,2.993,0))
}
export function e5Approach(exclude){
 use('M')
 group('E5_access',3,{estimated:true})
 road()
 parking()
 for(const q of [rect(761,128,794,230),rect(791,231,1068,245),rect(790,104,1077,127)])exclude(q)
 group('E5_plant_supports')
 for(let i=0;i<18;i++){
  const x=803.86+15.13*i,z=street(x)-10.319+.55*sin(i*.66)
  if(walks.every(q=>Math.abs(q.x-x)>q.width+3.89))supports(x,z,1.092+.166*sin(i),5.886+.753*sin(5.21*i))
 }
 for(const z of [134.18,166.72,184.36,197.94,223.62])supports(z>=155&&z<=209?787.1:789.86,z,.916,5.654)
 for(let i=0;i<15;i++){
  const u=801.15+i*17.88
  if((u<898||u>959)&&northLandings.every(([t])=>Math.abs(t-u)>6.66))supports(u,123.652,.962,5.735)
 }
 for(const x of [820.13,880.74,975.76,1023.53])bollard(x,street(x)-9.216)
}
// The north side of A1 faces E5 across the 6.5 m road. The tree row and
// two-panel banners are visible in the counter-shot of the same avenue.
// The exact planting intervals and the positions of the signs are inferred.
const row=[811,822.7,834.1,846.6,857.8,869.1,880.4,891.7,903.1,914.5,925.1,936.3,947.6,958.8,970.6,982.1,994.3,1006.7,1031.3,1042.6,1054.1,1065.6,1077.5]
function flagStaff(u,v,engrave=false){
 const f=siteFrame('M',u,v,-90)
 const metal=0x292f34
 f.post(0,0,.069,-.147,.616,metal,paint.steel,9)
 f.post(0,0,.043,.581,4.628,metal,paint.steel,9,.036)
 f.post(0,0,.068,4.616,4.747,0x647272,paint.steel,8,.042)
 for(const h of [1.36,3.142])f.tube([-.793,h,0],[.793,h,0],.021,metal,paint.steel,7)
 for(const sign of [-1,1]){
  const l=sign<0?-.759:.049
  const path=(x,y,d=.021)=>[l+x*.713,1.362+1.767*y,d+.016*sin(x*7.61+y*2.19+sign)*sin(y*PI)]
  for(let k=0;k<6;k++){
   const a=k/6,b=(k+1)/6
   const mid=t=>.47+.043*sin(t*2.65+sign)
   const ridge=t=>.378+.032*cos(t*5.64+sign)
   const lo=t=>.272+.049*sin(t*6.154+sign)
   for(const [bot,top,col] of [[t=>0,lo,0x1b2a59],[lo,ridge,0x2b4980],[ridge,mid,0x496b97],[mid,t=>1,k%2===0?0x5a7fac:0x739dc3]]){
    f.quad(path(a,bot(a)),path(b,bot(b)),path(b,top(b)),path(a,top(a)),col)
   }
  }
  if(engrave)inscription(f,'成都东软学院',l+.357,1.467,.047,.496,0xd8dfed)
  else f.quad(path(.179,.078,.034),path(.811,.078,.034),path(.811,.087,.034),path(.179,.087,.034),0xdde0e1)
 }
 meta.plants.push(f.footprint(0,0))
}
// Square-ended, coursed stone return on the older teaching wing.
function stoneEnd(u,sgn){
 const f=siteFrame('M',u,265.77),H=12.638
 const a=-.314,b=.314
 f.box(a,-1.168,b,1.516,-.67,H,0xeeeeeb,8)
 f.box(-.403,-1.251,.403,1.57,H-.08,H+.129,0xccc5b7)
 for(let i=0;i<16;i++)for(let k=0;k<5;k++){
  const x=sgn*.316,z=-1.136+k*.457,y=.078+i*.261
  const col=[0xc8ba9b,0xa48c73,0x907b60,0xb0a38e,0x83654f,0x817a64,0xd2c6b2][(k*5+i*3+i*k*3)%7]
  f.quad([x,y,z],[x,y,z+.448],[x,y+.25,z+.448],[x,y+.25,z],col)
 }
 f.box(-.386,-1.29,.386,1.296,-.19,.163,0xaaa392,paint.concrete)
 meta.obstacles.push({id:'A1',part:'north wall',pts:[[a,-1.177],[b,-1.177],[b,1.517],[a,1.517]].map(q=>f.footprint(...q))})
}
function avenueDetails(){
 group('E5_avenue',0,{estimated:true})
 stoneEnd(856.08,-1);stoneEnd(992.12,1)
 for(const x of [850.1,894.9,939.8,985.75,1047.45])flagStaff(x,street(x)+8.172,x===985.75)
 // Slightly raised lawns inside both kerbs. Keep the white paving and
 // all the step approaches uncovered.
 for(const [l,r] of [[807,1008.7],[1027.1,1084.8]]){
  flat([[l,street(l)+6.63],[r,street(r)+6.63],[r,263.66],[l,263.66]],0x87a348,.046)
 }
 const lawn=(l,r)=>flat([[l,233.289],[r,233.289],[r,street(r)-6.88],[l,street(l)-6.88]],0x87a348,.054)
 let l=797.89
 for(const {x,width} of walks){lawn(l,x-width-.29);l=x+width+.29}
 lawn(l,1064.37)
 for(const [x,z] of stations){
  if(z<234)continue
  const f=siteFrame('M',x,z)
  // Sparse new grass around the tree supports. Pale tips face the road.
  for(let i=0;i<117;i++){
   const a=2.39996323*i,r=.17+1.334*Math.sqrt((i+.17)/117)
   const u=cos(a)*r,v=sin(a)*r*.85
   const H=.121+.04*sin(12.87*i+x)
   const c= i%3?0x7ea249:0x87ae4c
   f.tri([u-.031,.036,v],[u+.036,.033,v],[u+.029*cos(a),H,v+.04],c)
   f.tri([u,.033,v-.031],[u,.035,v+.036],[u-.034,H,v+.007],0x658a37)
  }
 }
}
function avenueTrees(){
 for(const [i,u]of row.entries()){
  const v=street(u)+10.422+.251*sin(.88*i)
  const [x,z]=project('M',u,v)
  const species=['Canopy','Grove','Canopy','Crown','Grove'][i%5]
  const r=2.7+.194*cos(i*2.51),h=10.17+.847*sin(i*2.683)
  // Stretch the crown along the kerb, away from the old facade and eave.
  plant(species,x,z,r,h,-grid.M.a*PI/180+.079*sin(i*4.7)+(i%2?PI:0),1.273)
  meta.plants.push([x,z])
 }
}

export function e5Planting(){
 const old=area
 use('M');avenueDetails();use(old)
 const g=grid.M,s=sin(g.a*PI/180),c=cos(g.a*PI/180)
 replaceTrees((x,z)=>{
  const u=g.u+((x-g.x)*c+(z-g.z)*s)/g.k,v=g.v+((z-g.z)*c-(x-g.x)*s)/g.k
  return u>760.2&&u<795.5&&v>105&&v<248||u>793&&u<1083&&v>102.5&&v<131.1||
   u>795.5&&u<1069&&v>230.25&&v<249.6||u>1069&&u<1083&&v>112&&v<248||
   v>255.4&&v<264&&(u>806&&u<1009||u>1027&&u<1084.8)
 })
 avenueTrees()
 for(const [u,v,r,h] of stations)plant('Sapling',...project('M',u,v),r,h,u*.42+v)
 for(const {x:u,width} of walks)for(const x of [-width-1.36,width+1.33]){
  plant('Shrub',...project('M',u+x,234.33),.622,.812,u+x)
  plant('Shrub',...project('M',u+x,235.25),.476,.718,u-x)
 }
}
