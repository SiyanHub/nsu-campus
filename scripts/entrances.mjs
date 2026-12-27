// Survey-grid positions remain editable. Functions below use metres in
// each local frame. Ascending height follows the same grade as the pavement.
import {meta,group,use,line,flat,pad,loc,tone} from './mesh.mjs'
import {innerApproach,innerDetails} from './west-entry.mjs'
import {healthFrontage} from './health-frontage.mjs'
import {siteFrame,paint} from './barrier-parts.mjs'
import {accordion,bollard,boom,canopy,coveredLanes,inscription,jamb,kiosk,lantern,speedLimit} from './gate-hardware.mjs'
const {sin,cos,PI}=Math
const road=0x717878,lineWhite=0xe9e9dc

function north(){
 use('M')
 const f=siteFrame('M',596,96)
 group('Gate_N_scissors')
 // The open configuration can be seen in the student-affairs 2024 welcome
 // photograph. Three folded sections point back into campus, with the two
 // outer wings still extended across the edges of the octagonal forecourt.
 const step=meta.north?.portal?.step??15.2111
 for(const [i,s] of [[-1.5,1],[.5,-1],[1.5,-1]]){
  const x=596+i*step+s*2.01
  accordion('M',[x,97.6],[x,111.87],{count:21})
 }
 accordion('M',[565.047,96],[571.75,96],{count:10})
 accordion('M',[620.25,96],[627.951,96],{count:12})
 group('Gate_N_street')
 // The covered pedestrian passage sits between the booth and the stone
 // returns. Two brushed stainless dividers flank the walking line.
 const lane=siteFrame('M',648.68,91.6)
 canopy(lane,0,0,2.89,3.093,0xf2f2ed,{h:2.568})
 for(const x of [-1.18,0,1.18]){
  lane.column(x,0,.232,1.317,.067,.137,0x4b5052)
  lane.column(x,0,.212,1.298,.137,.925,0xbabfc1,paint.steel)
  lane.column(x,0,.226,1.311,.925,.963,0x646f75)
  lane.column(x,0,.183,1.287,.964,.981,0xced1ca,paint.steel)
  for(const dir of [-1,1]){
   lane.column(x,dir*.653,.169,.014,.178,.865,0x1d4572)
   lane.column(x,dir*.661,.114,.011,.764,.821,0x55b385)
   lane.column(x,dir*.659,.098,.014,.222,.239,0xced3ca)
  }
  lane.column(x,-.253,.041,.043,.971,1.266,0xa6aeac,paint.steel)
  lane.column(x,-.257,.166,.045,1.137,1.423,0x252c31)
  lane.column(x,-.283,.13,.011,1.16,1.36,0x314657)
  lane.solid(x-.117,-.671,x+.117,.671)
 }
 // Barrier ends and gatehouse volumes already exist in north.mjs.
 for(const side of [-1,1]){
  const x=side<0?-16:16.5
  f.column(x,-.49,.859,.039,.235,1.655,0x282b2d)
  f.column(x,-.515,.603,.022,1.284,1.481,0x444840)
  for(let i=0;i<5;i++)f.column(x-.27+i*.135,-.525,.044,.013,1.356,1.424,0x9b9469)
  for(let i=0;i<6;i++){
   const a=x-side*.441,b=a+side*.111,y=.26+i*.137
   f.quad([a,y,-.518],[b,y+.097,-.518],[b,y+.145,-.518],[a,y+.049,-.518],0xb5653f)
  }
 }
 boom(f,-21.66,-.61,1,4.69)
 boom(f,21.72,-.61,-1,4.56)
 // Umbrella and notice stands beside the asymmetrical gatehouses.
 canopy(f,-22.357,1.387,2.01,1.96,0xb48469,{legs:false})
 speedLimit(f,21.75,5.865)
 lantern(f,24.44,1.63,{height:6.1})
 lantern(f,-24.6,1.63,{height:6.1})
 for(const [x,s] of [[-23.7,1],[23.7,-1]]){
  for(const i of [-1,1]){
   const a=x+i*1.075
   f.column(a,-1.066,.082,.083,1.027,2.46,0xd5d6d0)
  }
  f.column(x,-1.031,2.212,.052,2.447,2.519,0x8b9297)
  f.column(x,-1.014,2.159,.018,1.055,1.13,0x698697)
  f.column(x+s*.444,-1.005,.39,.09,.13,.99,0xdcdedb)
 }
 // Granite spheres along the north edge of the yellow crosshatched
 // forecourt. Seen as two scales in the 2026 oblique school photograph.
 for(let j=-2;j<=2;j++)bollard(f,j*7.52,-15.16,.246,true)
 for(let j=-4;j<=4;j++)bollard(f,j*4.13,-20.24,.159,false)
 // Low contrasting kerb on the street side only. The public lane and
 // side openings stay level so a walker can pass both flanks.
 const edge=[[565.25,92.85],[583,73.1],[610.6,73.4],[628.85,94.48]]
 line(edge,.305,0xbcbab1,.102)
 line(edge,.087,0xe0ddd3,.108)
}
// In the 2019 overflight the grey roof by the four lanes has a low
// rectangular cap. Its single support is offset from the centre (frames
// 6086 and 6113). Keep it on a divider, clear of both walking axes.
function westShelter(f){
 const {column,beam,solid}=f
 const x=-5.147,z=3.34,mast=-5.875
 column(mast,z,.166,.391,.058,.134,0xd2d1c8,paint.concrete)
 column(mast,z,.145,.194,.128,.196,0x8a8f8e,paint.steel)
 column(mast,z,.076,.086,.172,2.34,0xd7dad9,paint.steel)
 solid(mast-.084,z-.196,mast+.084,z+.196)
 for(const d of [-.304,.304]){
  beam([mast,2.076,z],[mast+.563,2.319,z+d],.037,0x9fa4a3,paint.steel)
  column(x,z+d,2.281,.041,2.302,2.356,0xb0b7ba,paint.steel)
 }
 column(x,z,2.429,1.786,2.347,2.379,0x646c73)
 column(x,z,2.502,1.863,2.367,2.464,0xb6b9bf)
 column(x,z,2.426,1.784,2.464,2.483,0x939ba4)
 column(x,z-.251,.776,.439,2.481,2.58,0x79838a)
 column(x,z-.251,.816,.481,2.58,2.619,0xa9aeb6)
}
function west(){
 use('M')
 group('Gate_approach_W',3)
 const apron=[[35,1008],[54,1005.4],[79,1004],[99,1001],[109,997],[104,1010],[103,1028],[108,1040],[94,1037],[79,1037],[36,1030.5]]
 flat(apron,road,.0675)
 meta.paths.push([15.8,[[50,1020],[80.5,1020],[100,1020]].map(p=>loc(...p))])
 for(const pts of [
  [[41,1019.7],[69,1019.7],[69,1026.4],[77,1026.4]],
  [[82,1012.87],[87,1012.87],[87,1020.4],[99,1020.4]],
  [[44,1007.42],[73,1005.1],[88,1004.2]],
  [[44,1031.18],[74,1035.6],[92,1036.4]]
 ])line(pts,.266,lineWhite,.0748)
 line([[74.1,1013.6],[74.1,1025.9]],.42,lineWhite,.074)
 for(let i=0;i<4;i++){
  const u=82.73+1.28*i
  line([[u,1014.82],[u,1025.62]],.312,0xe0ded3,.0763)
 }
 // White right-turn arrow on the inner approach.
 flat([[87.1,1027],[93.2,1027],[96.1,1030.2],[96.91,1029.4],[96.94,1032.94],[93.29,1032.91],[94.57,1031.67],[92.33,1028.94],[87.1,1028.94]],lineWhite,.078)
 innerApproach()
 // u points into campus, v runs south. The west-facing local frame has
 // positive x southwards, positive z out to the public street.
 const f=siteFrame('M',81,1020,90)
 group('Gate_W_entry')
 // Remote end of each portal joins the stone screens from architecture.mjs.
 coveredLanes(f,-4.792,0,4,1.083,2.061)
 coveredLanes(f,4.908,0,2,1.091,2.061)
 accordion('M',[81,1004.01],[81,1006.02],{count:9,chrome:true,apron:.069})
 boom(f,3.211,2.55,-1,5.83,{pink:true})
 // A low equipment shelter and matching dark information kiosk. They sit
 // outside the six covered channels, leaving the central access lane clear.
 westShelter(f)
 kiosk(f,7.232,3.605,1.73,1.585,{height:2.604,roof:.197})
 lantern(f,-8.772,2.235,{height:6.89,arm:1.788,sides:[1]})
 lantern(f,9.053,2.197,{height:6.89,arm:1.788,sides:[-1]})
 // Brushed inset panels, stone returns and weather caps on both sides.
 for(const side of [-1,1]){
  const a=side<0?-8:8.5,u=a+side*.83
  f.column(u,1.53,1.519,.104,.067,3.841,0xdcd8cf,paint.granite)
  f.column(u,1.589,1.08,.039,2.134,2.431,0x567c8e)
  f.column(u,1.611,.797,.007,2.231,2.259,0xd7ddda)
  f.column(u,1.58,1.56,.173,3.802,3.896,0x777978)
  f.column(u,-1.549,1.534,.135,.055,3.83,0xdad6ca,paint.granite)
 }
 innerDetails()
}

function side(){
 use('M')
 group('Gate_approach_SIDE',3)
 flat([[1272,85],[1302,85],[1297.5,105],[1295,119],[1279,119],[1276.5,105]],road,.07)
 line([[1279,99],[1295,99]],.263,lineWhite,.076)
 group('Gate_SIDE')
 const f=siteFrame('M',1287,105)
 for(const s of [-1,1]){
  jamb(f,s*5.06,0,2.967,1.171)
  accordion('M',[1287+s*8.624,105],[1287+s*5.26,105],{count:10,wing:true,apron:.071})
 }
 lantern(f,-6.277,1.628,{height:5.44,arm:1.292,sides:[1]})
}
function southLink(){
 // A service lane in the road data meets the south edge. A gate at this
 // position is conjectural, with a clear passage for the virtual route.
 const f=siteFrame('M',1090,1120.5,-3.58)
 group('Gate_M_link')
 for(const side of [-1,1]){
  jamb(f,4.01*side,0,2.134,.392)
  accordion('M',[1090+7.55*side,1120.5-.471*side],[1090+5.43*side,1120.5-.339*side],{count:7,apron:.059})
 }
}
function parkStone(){
 // Projected relation to the ring and the opening from drjz_2025_01_b.
 // The 2025 news picture constrains the visible face and the two inscriptions.
 const f=siteFrame('F',549,947.8,0,false)
 const outline=[[-2.88,-.21],[-2.891,.26],[-2.819,1.313],[-2.683,1.424],[-2.25,1.51],[-1.607,1.464],[-1.48,1.499],[-.156,1.574],[.727,1.52],[1.44,1.563],[2.21,1.621],[2.676,1.602],[2.818,1.442],[2.84,.923],[2.883,.768],[2.817,-.182]]
 const p=(j,z,k)=>[outline[j][0]*k,outline[j][1]*k,z]
 const count=outline.length
 for(let j=0;j<count;j++){
  const i=(j+1)%count,c=tone(0xc5c0b0,.92+.08*sin(37*j))
  f.tri([0,.72,.299],p(i,.299,1),p(j,.299,1),0xe3dece,paint.concrete)
  f.tri([0,.72,-.342],p(j,-.342,.982),p(i,-.342,.982),0xdfd9c9,paint.concrete)
  f.quad(p(j,.299,1),p(i,.299,1),p(i,.19,1.016),p(j,.19,1.016),c,paint.concrete)
  f.quad(p(j,.19,1.016),p(i,.19,1.016),p(i,-.342,.982),p(j,-.342,.982),c,paint.concrete)
 }
 f.solid(-2.92,-.343,2.92,.343)
 inscription(f,'东软健康园',-.12,.849,.367,2.392,0x766f5c,.073)
 inscription(f,'Neusoft Healthcare Park',-.095,.398,.353,3.873,0x746e60,.059)
 for(const x of [-1.544,0,1.544]){
  f.column(x,.717,.304,.209,-.06,.147,0x383d3c)
  f.quad([x-.12,.153,.641],[x+.12,.153,.641],[x+.12,.195,.787],[x-.12,.195,.787],0xffe6b1)
  ;(meta.streetLights??=[]).push(f.at(x,.203,.727))
 }
}
// The school flyover from the south, frames 5220–5255, shows the
// park-facing elevation of the larger booth. Keep the glazed street side
// and model the pale panel joints, door head and small square end window.
function eastBoothBack(f,x){
 const wall=0xebebe7,frame=0x393c45
 const cladding=(l,r,b,t,d=.008,c=wall)=>f.box(x+l,1.525,x+r,1.548+d,b,t,c)
 cladding(-3.339,3.339,.05,2.968)
 for(let i=1;i<8;i++){
  const p=6.678*i/8-3.339
  cladding(p-.006,p+.006,.083,2.952,.011,0xbabcb9)
 }
 for(let j=1;j<5;j++)cladding(-3.339,3.339,j*.594,j*.594+.014,.012,0xc4c6c3)
 for(const [q,w,a,b] of [[-2.482,1.487,.082,2.208],[-.114,.947,.082,1.911],[1.873,.494,1.112,1.818]]){
  const l=q-w*.5,r=q+w*.5
  f.box(x+l-.032,1.545,x+r+.032,1.608,a,b,frame)
  f.box(x+l+.026,1.609,x+r-.026,1.612,a+.041,b-.055,0x395464,paint.glass)
  if(a>1)continue
  f.column(x+q,1.618,w-.04,.017,.084,.256,0x5d605f)
  f.column(x+q,1.619,w-.03,.021,1.667,1.72,frame)
  if(w>1)f.column(x+q,1.622,.048,.028,.214,b-.014,frame)
  for(const delta of w>1?[-.092,.092]:[-.322])f.post(x+q+delta,1.638,.012,.924,1.259,0xb2b1a9,paint.steel)
  if(w<1){
   f.column(x+q,1.668,1.268,.336,2.423,2.499,0x777c7b)
   f.column(x+q,1.606,1.127,.186,2.402,2.432,frame)
  }
 }
}
function health(){
 use('F')
 healthFrontage()
 group('Gate_approach_F',3)
 flat([[728,101],[768,99],[774,125],[725,125]],road,.063)
 flat([[511,948],[532,948],[538,965],[506,965]],road,.068)
 for(const x of [735.5,757.7])line([[x,102],[x,117]],.246,lineWhite,.075)
 group('Gate_F12_N')
 const f=siteFrame('F',746.5,110.5)
 // On the school flyover the east box is visibly larger and both have
 // recessed flat roofs. The two lightweight awnings frame the opening.
 kiosk(f,-8.255,0,3.544,2.967,{height:3.21,roof:.22})
 kiosk(f,10.219,0,6.683,2.967,{height:3.21,roof:.24})
 eastBoothBack(f,10.219)
 for(const [x,w] of [[-8.255,3.544],[10.219,6.683]]){
  f.column(x,0,w-.494,2.45,3.208,3.221,0x959996)
  for(const side of [-1,1]){
   f.column(x+side*(w/2-.082),0,.166,2.954,3.216,3.408,0xddddd9)
   f.column(x,side*1.392,w-.225,.162,3.216,3.408,0xddddd9)
  }
 }
 canopy(f,-4.987,-.57,2.762,2.842,0xd98d8e)
 canopy(f,5.349,-.575,2.849,2.87,0xeedfa4)
 f.curb(0,-.684,.54,2.982,.165,0xd0d0c8)
 f.column(0,-.765,.273,.324,.16,1.233,0xecece8)
 f.column(0,-.754,.291,.34,1.229,1.285,0x566064)
 f.solid(-.279,-2.17,.279,.807)
 // F15 northeast corner, near the marked crossing at the tramline.
 group('Gate_F15_NE')
 const corner=siteFrame('F',1009.5,113.5,45)
 canopy(corner,-2.403,.044,2.337,2.506,0xeeead4)
 for(const s of [-1,1])jamb(corner,s*3.842,0,1.969,.341)

 group('Gate_health_south')
 for(const [u,z] of [[505,954],[539,954],[277,954],[306,954]]){
  const f=siteFrame('F',u,z)
  f.column(0,0,.203,.222,-.057,1.288,0x8a908c,paint.steel)
  f.column(0,0,.231,.246,1.264,1.309,0xb9bdb8,paint.steel)
  f.solid(-.107,-.116,.107,.116)
 }
 accordion('F',[505.2,954],[514.7,954],{count:16,apron:.065,chrome:true,height:1.125})
 accordion('F',[538.8,954],[529.1,954],{count:16,apron:.065,chrome:true,height:1.125})
 accordion('F',[277.22,954],[279.42,954],{count:7,apron:.06,chrome:true,height:1.19})
 accordion('F',[305.79,954],[294.7,954],{count:18,apron:.06,chrome:true,height:1.19})
 group('Gate_health_stone')
 parkStone()
}
export function entrances(){
 north();west();side();southLink();health()
}
