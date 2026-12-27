// South forecourt of F2. Positions are on the 0.5 m F grid. The straight
// edges and ratios come from the 2025 school album, not a surveyed plan.
// See sources/health-courtyard.json for the source views and limitations.
import {group,ground,loc,meta,p,g,face,ellipse,flat,rect,pad,tone} from './mesh.mjs'
import {siteFrame,paint,tools} from './barrier-parts.mjs'
import {plant,replaceTrees} from './botany.mjs'
import {grid,project} from './plan.mjs'

const {PI,cos,sin,hypot}=Math,tau=PI*2
const X=522,Z=912,edge=26.76,bed=21.54,lip=15.36
const steel=0x73777e,chair=0x60686d,cap=0xc5cdd4,lit=0xffe9ac
const pending=[]
function solid(id,outline){
 pending.push({id,pts:outline.map(([x,z])=>loc(x,z))})
}
const ring=(r,a)=>[X+r*cos(a),Z+r*sin(a)]
function pool(){
 const level=ground(X,Z)+.899
 const pt=(r,a,h=0)=>p(...ring(r,a),level+h)
 // Keep this water alone in its group: the reflected camera must use one
 // horizontal plane. The collision envelope includes the complete low hedge.
 group('F2_reflecting_pool',1,{estimated:true})
 flat(ellipse(X,Z,lip-.186,lip-.186,112),0x304d4b,0,level)
 group('F2_basalt_rim',0,{estimated:true})
 solid('F2_pool',ellipse(X,Z,bed,bed,88))
 const n=112
 const strip=(a,b,r,s,h,t,col,mat=0)=>{
  if(r===s)face(pt(r,a,h),pt(s,a,t),pt(s,b,t),col,pt(r,b,h),{mat})
  else face(pt(r,a,h),pt(r,b,h),pt(s,b,t),col,pt(s,a,t),{mat})
 }
 for(let j=0;j<n;j++){
  const a=tau*j/n,b=tau*(j+1)/n
  // Honed coping, inset warm strip, bevelled drip edge and a dark joint bed.
  strip(a,b,lip-.163,lip-.163,-.13,.016,0x34393b)
  strip(a,b,lip-.163,lip+.014,.016,.016,0x818282,paint.steel)
  strip(a,b,lip+.014,lip+.048,.016,-.014,0xc3c1b5,paint.steel)
  strip(a,b,lip+.048,lip+.048,-.043,-.014,lit)
  strip(a,b,lip+.028,lip+.028,-1.12,-.043,0x373938)
  for(let k=0;k<2;k++){
   const h=-.047-.351*k,t=k?-.987:h-.338
   const color=tone(0x7b7e7a,.932+.154*cos(9.992*j+2*k))
   strip(a+.00085,b-.00085,lip+.043,lip+.043,t,h,color,paint.steel)
  }
  // Vary the length and width of narrow wet streaks, with no extra sheet
  // of transparent geometry or change to the main campus lake levels.
  if(j%7===2)continue
  const u=a+.027+.012*cos(9.07*j),w=.00065+.00037*cos(8.21*j)
  const c=j%9?0x787b73:0xa7b4af
  for(let i=0;i<3;i++){
   const l=u+.0046*i,low=-.43-.298*sin(2.28*j+i*1.41)
   strip(l,l+w,lip+.052,lip+.052,low,-.051,i?0x525650:c)
  }
 }
}
function apron(){
 group('F2_radial_paving',0,{estimated:true})
 const base=(r,a,h)=>g(...ring(r,a),h)
 const segment=(a,b,r,s,h,t,c)=>{
  if(r===s)face(base(r,a,h),base(s,a,t),base(s,b,t),c,base(r,b,h))
  else face(base(r,a,h),base(r,b,h),base(s,b,t),c,base(s,a,t))
 }
 // A dry joint bed follows the terrain, not the mirror elevation.
 flat(ellipse(X,Z,edge,edge,144),0x8f8c80,.137)
 flat(ellipse(X,Z,bed,bed,96),0x423629,.145)
 for(let i=0;i<144;i++){
  const a=i*tau/144,b=(i+1)*tau/144
  segment(a,b,edge,edge,.035,.143,0x494745)
  segment(a,b,edge-.134,edge,.157,.144,i%3?0x8d897d:0x97948c)
  for(let k=0;k<5;k++){
   const r=bed+.012+(edge-bed-.148)*k/5,d=(k%2)*PI/144
   const c=tone(0xd2c9b9,.973+.026*cos(1.37*i+3.74*k))
   segment(a+d+.00047,b+d-.00047,r,r+(edge-bed-.148)/5-.022,.155,.155,c)
  }
 }
}
// West terrace, looking both ways in drjz_2025_02_b and _03_b.
const west=445,east=488,north=854.48,south=875.12,deck=.093
const hedgeBeds=[
 [west,875.04,east,876.86],
 [west-1.72,855.2,west,862.81],[west-1.72,867.69,west,876.86],
 [east,855.2,east+1.71,862.81],[east,867.69,east+1.71,876.86],
 [493.23,858.26,503.24,861.31],[524.99,858.26,534.98,861.31]
]
function paving(){
 group('F2_south_terrace',0,{estimated:true})
 const panels=(a,b,c,d)=>{
  pad(a,b,c,d,0xaa9f8e,deck-.009)
  const nz=Math.round((d-b)/.683),dz=(d-b)/nz,dx=2.31
  for(let i=0;i<nz;i++)for(let k=0;k<(c-a)/dx+1;k++){
   const x=a+dx*(k-.5*(i%2)),z=b+i*dz
   const l=Math.max(a,x),r=Math.min(c,x+dx)
   if(r-l<.025)continue
   const dark=(i*47+93*k+i*k*3)%29<2
   const tint=tone(dark?0x9a9a94:0xd1ccbf,.957+.04*sin(i*6.53+8.551*k))
   pad(l+.006,z+.006,r-.006,z+dz-.006,tint,deck)
  }
 }
 panels(west,north,east,south)
 panels(east,862.78,493.11,867.72)
 panels(419,862.78,west,867.72)
 for(const bed of hedgeBeds){
  pad(...bed,0x534735,.078)
  solid('F2_hedges',rect(...bed))
 }
}
function terraceChair(table,cx,cz,angle){
 // Local -Z faces the table. The arm rests and back have a small rake.
 const c=cos(angle),s=sin(angle)
 const f=tools((x,h,z)=>table.at(cx+x*s+z*c,h+deck,cz-x*c+z*s))
 for(const side of [-1,1]){
  const x=.234*side
  const bar=(z,h,t,k)=>f.beam([x,h,z],[x,k,t],.026,chair,paint.steel,.026,false)
  bar(-.217,-.013,-.206,.617)
  bar(.205,-.013,.234,.861)
  bar(-.217,.614,.223,.614)
  bar(-.213,.405,.214,.405)
 }
 for(let i=0;i<4;i++)f.column(0,-.154+i*.105,.448,.096,.413,.438,steel,paint.steel)
 for(let i=0;i<3;i++)f.column(0,.222+i*.004,.448,.021,.534+i*.109,.622+i*.109,steel,paint.steel)
}
function tableSet(u,v,long,side){
 const f=siteFrame('F',u,v)
 const beam=(a,b,w=.035)=>f.beam(a,b,w,steel,paint.steel,w,false)
 if(long){
  f.column(0,0,2.36,.866,deck+.699,deck+.752,steel,paint.steel)
  for(let t of [-1,1]){
   for(let a of [-1,1])f.column(t*1.064,a*.346,.056,.056,deck-.01,deck+.702,chair,paint.steel,false)
   for(let i=-1;i<=1;i++)terraceChair(f,i*.767,.715*t,t*PI/2+.032*sin(6*t+i))
   terraceChair(f,t*1.392,0,t>0?.01:PI)
  }
 }else{
  f.post(0,0,.46,deck+.705,deck+.752,steel,paint.steel,24)
  f.post(0,0,.054,deck+.225,deck+.542,chair,paint.steel,8)
  for(let i=0;i<4;i++){
   const a=i*PI/2+.62
   beam([.364*cos(a),deck,.364*sin(a)],[0,deck+.332,0])
   beam([.297*cos(a),deck+.71,.297*sin(a)],[0,deck+.485,0])
   const t=i*PI/2+.083*cos(i*u+.312*v)
   terraceChair(f,.721*cos(t),.738*sin(t),t+.047*sin(v+i))
  }
 }
 f.post(.046,0,.063,deck+.753,deck+.826,cap,paint.steel,12,.049)
 f.post(.046,0,.04,deck+.826,deck+.828,steel,paint.steel,12)
 // The canopy is cantilevered over the table from a weighted side post.
 const x=long?-1.48:side*1.5,z=long?1.058:side*.66
 f.post(x,z,.404,deck-.008,deck+.093,0x535457,paint.steel,20,.386)
 f.post(x,z,.389,deck+.093,deck+.138,0x62656b,paint.steel,20,.299)
 f.post(x,z,.046,deck+.137,2.794,steel,paint.steel,10)
 for(const h of [.18,2.173,2.725])f.post(x,z,.068,h,h+.083,0x61646a,paint.steel,10)
 beam([x,2.217,z],[0,2.504,0],.061)
 beam([x,2.761,z],[x*.419,2.548,z*.419],.034)
 f.post(x*.419,z*.419,.018,2.325,2.551,steel,paint.steel,6)
 f.post(0,0,.046,2.13,2.728,chair,paint.steel)
 const r=long?1.736:1.58
 const spot=(i,d,h)=>[r*d*cos(i*PI/4+.188),h,r*d*sin(i*PI/4+.188)]
 for(let j=0;j<8;j++){
  // Fabric falls between the spars and curls down slightly at each join.
  const A=spot(j,1,2.204),B=spot(j+1,1,2.204)
  const mid=spot(j+.5,.913,2.212),peak=[0,2.675,0]
  f.tri(peak,mid,A,0xf6f4ed)
  f.tri(peak,B,mid,0xf1efe8)
  f.tri([0,2.728,0],spot(j+1,.234,2.59),spot(j,.234,2.59),0xedeae4)
  beam([0,2.639,0],spot(j,.979,2.191),.021)
  beam([0,2.132,0],spot(j,.436,2.438),.021)
 }
 f.post(0,0,.068,2.718,2.754,steel,paint.steel)
 // Protect each furniture group and its outboard pedestal separately.
 const width=long?3.36:2.017
 solid('F2_seating',rect(u-width,v-2.048,u+width,v+2.048))
 solid('F2_seating',ellipse(u+2*x,v+2*z,.816,.816,12))
}

// A low stone on the east planting strip and the two lanterns flanking
// the entrance can be separated from the road lights in the frontal view.
function portalGarden(){
 group('F2_portal_garden',0,{estimated:true})
 const stone=siteFrame('F',538.38,864.31,0,false)
 stone.column(0,0,3.12,.623,-.15,.154,0x868780)
 stone.column(0,0,3.015,.483,.145,1.337,0xf1edde,paint.plaster)
 stone.column(0,0,3.021,.489,1.332,1.36,0xd8d4c6)
 // The lettering is too small to transcribe from the source.
 solid('F2_stone',rect(535.26,863.679,541.5,864.941))
 for(const x of [501.73,526.8]){
  const z=862.07,f=siteFrame('F',x,z)
  f.post(0,0,.099,.014,.257,chair,paint.steel,8,.082)
  f.post(0,0,.054,.236,2.676,chair,paint.steel,8,.032)
  f.post(0,0,.058,2.536,2.683,steel,paint.steel,8,.083)
  f.post(0,0,.081,2.681,2.993,lit,0,6,.16)
  for(let i=0;i<6;i++){
   const a=tau*i/6,c=cos(a),s=sin(a)
   f.beam([c*.086,2.684,s*.086],[c*.168,2.992,s*.168],.011,chair,paint.steel,.011,false)
  }
  f.post(0,0,.201,2.993,3.129,chair,paint.steel,6,.025)
  f.post(0,0,.028,3.117,3.191,chair,paint.steel,6,.012)
  solid('F2_lantern',ellipse(x,z,.2,.2,8))
  meta.streetLights.push(f.at(0,2.836,0))
 }
}
export function southCourt(){
 pool()
 apron()
 paving()
 portalGarden()
 group('F2_terrace_furniture',0,{estimated:true})
 for(const [i,x] of [452.22,465.31,478.78].entries()){
  tableSet(x,859.47,false,1)
  tableSet(x+.644,870.57,i===1,-1)
 }
 meta.healthCourt={estimated:true,area:'F',pool:[X,Z],waterRadius:(lip-.186)*.5,
  hedgeRadius:bed*.5,walkRadius:edge*.5,terrace:[west,north,east,south]}
}

// Run this after the ordinary garden placement. Furniture and planters must
// not perturb the seeded sequence for the rest of the two campuses.
export function healthCourtPlanting(){
 const q=grid.F,c=cos(q.a*PI/180),s=sin(q.a*PI/180)
 replaceTrees((x,z)=>{
  const u=q.u+((x-q.x)*c+(z-q.z)*s)/q.k,v=q.v+((z-q.z)*c-(x-q.x)*s)/q.k
  return (u>west-3.21&&u<east+3.46&&v>853.6&&v<south+3.47)||
   (u>417&&u<west+1&&v>860.46&&v<870.32)||
   (u>=491&&u<=540&&v>=855&&v<=865.65)||hypot(u-X,v-Z)<edge+.52
 })
 meta.obstacles.push(...pending)
 const shrub=(x,z,r,h,angle)=>plant('Hedge',...project('F',x,z),r,h,angle)
 for(const [n,r,h] of [[77,16.69,.537],[86,18.52,.61],[96,20.36,.552]]){
  for(let j=0;j<n;j++){
   const a=j*tau/n
   shrub(...ring(r+.13*sin(3*j),a),.553+.041*cos(j*4.87),h+.028*cos(a*9.15),j*7.81)
  }
 }
 for(const [a,b,u,v] of hedgeBeds){
  const nx=Math.max(1,Math.round((u-a)/1.35)),nz=Math.max(1,Math.round((v-b)/1.35))
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const x=a+(i+.5)*(u-a)/nx,z=b+(j+.5)*(v-b)/nz
   shrub(x,z,.632+.042*sin(9.2*x),.735+.042*cos(4.89*z+x),x*1.132+z*7.81)
  }
 }
 for(const [x,z,h] of [[495.4,859.46,4.32],[500.33,859.36,3.97],[529.38,859.68,4.1],[533.55,859.47,4.52]]){
  const pt=project('F',x,z)
  plant('Sapling',...pt,.89,h,x*2.231)
  meta.plants.push(pt)
 }
}
