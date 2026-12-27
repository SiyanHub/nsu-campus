import {readFileSync} from 'node:fs'
import {parcels} from './plan.mjs'
import {beginPlanting,group,meta,plane,use,ground,loc,g,p,face,quad,flat,pad,band,box,post,ellipse,line,rect,bbox,tone,mix,rand,cos,sin,hypot,min,max,abs,round,PI,smooth,inPoly} from './mesh.mjs'
import {plantNorthCourts} from './north-courts.mjs'
import {infill} from './understory.mjs'
import {plazaCanopy} from './east-lawn.mjs'
import {waterside} from './lake-trees.mjs'
import {jumpGreen} from './trackside.mjs'
import {e5Planting} from './e5-elevation.mjs'
import {southPlanting} from './pond-edge.mjs'
import {avenueDetail} from './avenue-detail.mjs'
import {bankClearing} from './north-bank.mjs'
import {libraryPlanting} from './library.mjs'
import {westForest} from './west-forest.mjs'
import {activityGarden} from './activity-ground.mjs'
import {broadLeaves} from './lawn-detail.mjs'
import {westHedges} from './west-courts.mjs'
import {groveLayout} from './groves.mjs'
import {plant,treeLibrary,replaceTrees} from './botany.mjs'
import {margin,plazaLayout} from './site.mjs'
const dist=(x,z,[u,v],[a,b])=>{
 let l=(a-u)**2+(b-v)**2,t=max(0,min(1,((x-u)*(a-u)+(z-v)*(b-v))/(l||1)))
 return (x-u-t*(a-u))**2+(z-v-t*(b-v))**2
}
function testPoly(pts){
 let [u,v,r,b]=bbox(pts)
 return (x,z,k=0)=>x>=u-k&&x<=r+k&&z>=v-k&&z<=b+k&&(inPoly(x,z,pts)||k>0&&pts.some((q,i)=>dist(x,z,q,pts[(i+1)%pts.length])<k*k))
}
let blocked=[],paths=[],apart=[],treegrid=new Map()
function notClear(x,z,k=1){
 return blocked.some(b=>b(x,z,k))||paths.some(([a,b,d])=>dist(x,z,a,b)<(d+k)**2)
}
function city(){
 use('W')
 meta.exterior=[]; const cb=JSON.parse(readFileSync('sources/cbmf.json'))
 const campuses=meta.boundaries.map(testPoly)
 group('Nearby_buildings_context',2)
 let cnt=0
 for(const entry of cb){
 if(entry.campus)continue
 for(let [ring] of entry.xy.coordinates){
 ring=ring.slice(0,-1)
 const [x,z,r,b]=bbox(ring)
 if(r-x<3||b-z<3||ring.some(([a,b])=>campuses.some(f=>f(a,b,5)))||ring.some(([a,b])=>paths.some(([i,j,d])=>dist(a,b,i,j)<d**2)))continue
 const a=plane((x+r)/2,(z+b)/2),h=min(24,max(4,entry.h))
 const col=tone(0xd3c7af,.87+rand()*.19)
 const s=ring.reduce((sum,[a,b],i)=>sum+a*ring[(i+1)%ring.length][1]-b*ring[(i+1)%ring.length][0],0)
 if(s<0)ring.reverse()
 band(ring,a-1.8,a+h,col,false)
 flat(ring,tone(0x858882,.9+rand()*.19),0,a+h)
 apart.push(testPoly(ring));meta.exterior.push(ring);cnt++
 }
 }
 meta.context=cnt
}
const samples=JSON.parse(readFileSync('sources/trees.json','utf8'))
const possible=new Map()
const cell=(x,z)=>Math.floor(x/8)*1024+Math.floor(z/8)
for(let s of samples){
 const [x,z]=s,key=cell(x,z)
 if(!possible.has(key))possible.set(key,[])
 possible.get(key).push(s)
}
function canopyAround(x,z){
 const n=cell(x,z)
 for(let k=-1;k<=1;k++)for(let q=-1;q<=1;q++){
  const near=possible.get(n+1024*k+q)
  if(near&&near.some(([u,v,h,r,area])=>area!==1&&(u-x)**2+(v-z)**2<(r*1.9+3.6)**2))return true
 }
 return false
}
function tree(x,z,r=3,h=9,type=0,ctx=false,observed=false){
 // Keep the open verges and sightlines present in the campus photographs.
 if(z<301){
  const u=800+1.96457*(x+45)+.37476*(z+105),v=640-.37476*(x+45)+1.96457*(z+105)
  // Reserve the north turnstile approach, and keep the photographed
  // central apron across A8 open between the two flanking tree rows.
  if(u>646.2&&u<653.4&&v>73&&v<111||u>1223&&u<1286&&v>631&&v<674)return false
  if(u>375&&u<456&&v>382&&v<573||u>369&&u<421&&v>348&&v<399||u>445&&u<482&&v>459&&v<494)return false
  if(u>354&&u<442&&v>91&&v<225||u>421&&u<492&&v>81&&v<231)return false
  if(u>83&&u<135&&v>295&&v<970)return false
  if(u>158&&u<318&&v>602&&v<675||u>650&&u<696&&v>942&&v<1067)return false
  if(u>811&&u<942&&v>529&&v<548||u>497&&u<543&&v>31&&v<68||u>638&&u<671&&v>221&&v<259 && Math.abs((v-234.7)-(u-647.6))<12 || u>635&&u<692&&v>1040&&v<1144 || u>1202&&u<1283&&v>946&&v<994 || u>415&&u<495&&v>550&&v<648 || u>580&&u<628&&v>891&&v<932 || u>163&&u<190&&v>271&&v<385 || u>258&&u<319&&v>265&&v<389 ||
     u>259&&u<334&&v>248&&v<389 || u>166&&u<210&&v>997&&v<1039 ||
     u>426&&u<641&&v>479&&v<557 || u>473&&u<637&&v>518&&v<610 ||
     u>267&&u<285&&v>225&&v<296 || u>687&&v>74&&v<309&&Math.abs(u-(712+(v-94)*.373))<12 ||
     u>104&&u<178&&v>986&&v<1058||u>744&&u<828&&v>366&&v<486)return false
 }
 const [fx,fz]=projectPoint('F',522,912)
 if(hypot(x-fx,z-fz)<19.15)return false
 const [ax,az]=projectPoint('F',514,856)
 if(z>az-1&&z<az+63&&abs(x-ax-(z-az)*1.49)<9)return false
 const [cx,cz]=projectPoint('F',599,795)
 if(abs(x-cx)<8.1&&abs(z-cz)<28.9)return false
 const [px,pz]=projectPoint('F',512,778);if(Math.abs(x-px)<17.4&&Math.abs(z-pz)<18.6)return false
 const [nx,nz]=projectPoint('M',539,74)
 if(abs(x-nx)<17&&abs(z-nz)<10.5||hypot(x-nx-18,z-nz-4)<9)return false
 if(notClear(x,z,min(1.72,r*.54))||ctx&&apart.some(f=>f(x,z,1)))return false
 let i=Math.floor(x/10),j=Math.floor(z/10)
 for(let m=i-1;m<=i+1;m++)for(let n=j-1;n<=j+1;n++){
 let q=treegrid.get(m*1000+n)
 if(q?.some(([a,b,w])=>(a-x)**2+(b-z)**2<(.675*(w+r))**2))return false
 }
 if(!treegrid.has(1000*i+j))treegrid.set(1000*i+j,[])
 treegrid.get(1000*i+j).push([x,z,r])
 meta.plants.push([x,z])
 // Mature broadleaves frame the north approach, lake and western avenue in the university photos.
 // Vary growth within each stand. Trunk positions and path clearance are preserved.
 const u=800+1.96457*(x+45)+.37476*(z+105),v=640-.37476*(x+45)+1.96457*(z+105)
 const mature=!ctx&&z<344&&(v<273||u<398||v<512&&u<720||v>561&&u>813)
 const growth=.5+.5*sin(13.437*x+23.05*z)
 if(u>811&&u<950&&v>528&&v<588){h=min(h,7.2);r=min(r,4.22)}
 let f=ctx?1.31+.47*growth:mature?1.21+.42*growth:1+.24*growth
 if(type===2)f=1.16
 if(observed)f=1
 h=min(ctx?23:18,h*f);r=r*(1+(f-1)*.74)
 // The lawn cylinder sees the upper floor of A6 above young avenue
 // trees. The treeline near the southern water does not hide the spire.
 if(!ctx&&u>311&&u<417&&v>493&&v<625){
  const t=min(1,(6.3+2.5*growth)/h)
  h*=t;r*=.74*t+.26
 }
 if(!ctx&&u>436&&u<750&&v>762&&v<846)h=min(h,6.5+growth*2.)
 // The health park was newly planted in the 2024 oblique. Protect the
 // sightline from the road across the roundabout to the illuminated arch.
 if(z>665){
  const U=560+1.98466*(x+33)+.2472*(z-611),V=595-.2472*(x+33)+1.98466*(z-611)
  if(U>191&&U<824&&V>849&&V<966){
   const factor=min(1,(V>945?3.1+growth*1.04:4.0+growth*1.63)/h)
   r*=factor*.82+.083;h*=factor
  }
 }
 let t=rand(),species=type===2?'Willow':type===1?'Cedar':t<.39?'Canopy':t<.68?'Grove':t<.965?'Crown':'Ginkgo'
 plant(species,x,z,r,h)
 if(observed)meta.crowns.push([x,z,h,r,ctx?2:0])
 return true
}
function border(q,x,z,r,b,spacing,width,height,name='Hedge'){
 let len=hypot(r-x,b-z),n=Math.ceil(len/spacing)
 for(let i=0;i<=n;i++){
 let [u,v]=projectPoint(q,mix(x,r,i/n),mix(z,b,i/n))
 if(notClear(u,v,width*.64)||!inPoly(mix(x,r,i/n),mix(z,b,i/n),parcels[q]))continue
 plant(name,u,v,width*(.89+rand()*.24),height*(.78+rand()*.39))
 }
}
function planting(){
 // The lawn facing A2 has low clumps near the path, open space right at the wall.
 for(let [u,v,r,h,k]of [[831,563,3.3,6.9,1],[842,566,3,6.2,1],[875,550,4.5,8.25,0],[907,553,4.4,7.8,0],[923,565,4.9,7.9,0],[891,576,4,7.6,0],[881,561,4.6,8,0],[868,558,4.8,8,0],[914,576,4.5,7.8,0],[778,603,3.4,6.1,2],[706,565,3.6,6.2,2],[674,541,3.4,7.1,2]])tree(...projectPoint('M',u,v),r,h,k)
 // Keep the entry axis and the two large east-west views across the lawns open.
 for(let [u,v,r,h] of [[499,80,5.9,13.4],[536,108,5.1,12],[481,90,5.6,13],[665,89,5.1,11],[698,99,4.9,12],[545,110,4.8,11],[652,117,5,12],[472,465,4.3,11],[813,479,3,8],[429,495,4.3,11.8],[566,258,4.5,10.5],[645,265,4.4,11.8],[600,543,5.9,15],[742,656,4,14],[645,467,2.8,7]])tree(...projectPoint('M',u,v),r,h)
 for(let [u,v,r,h] of [[446,581,4,7.5],[470,561,3.6,7],[527,538,2.65,7.4],[650,524,3.1,7.8],[747,583,3.7,7.7],[445,745,3.7,7],[519,798,3.7,7],[664,819,3.9,8],[777,744,3.7,7]])tree(...projectPoint('M',u,v),r,h,2)
 for(let args of [
 [555,140,555,232],[638,134,638,238],[366,237,554,237],[398,263,401,390],[403,291,504,292],
 [160,300,160,764],[138,292,138,973],[188,238,332,237],[215,264,384,264],[803,518,807,590],
 [835,581,991,583],[1033,270,1032,580],[1269,281,1268,585],[1063,915,1230,916],
 [382,577,386,607],[376,685,383,776],[201,667,351,666],[415,709,435,724],[609,917,668,916],
 [548,928,648,924],[206,1021,297,1021],[170,1041,242,1041],[870,716,937,707],
 [409,971,409,1004],[421,1021,529,1013],[708,1005,715,976],[757,851,721,897],
 [448,829,475,896],[613,525,668,545],[810,773,810,887],[1024,811,1023,899],
 [1029,928,1028,1088],[1183,600,1244,600],[470,415,508,417],[639,449,639.7,449]
 ])border('M',...args,2.62,.92,.88)
 for(let args of [
 [589,816,589,846],[607,819,607,847],[608,816,631,815],[483,748,482,803],[538,749,538,807],[488,757,488,795],[535,757,535,795],
 [337,915,384,891],[451,879,486,879],[552,881,589,884],[599,918,658,925],[414,918,472,918],
 [552,917,603,917],[443,864,484,864],[548,863,581,864],[320,859,370,858],[260,695,410,695],
 [206,677,336,677],[214,522,534,503],[766,163,765,240],[805,285,806,406],[800,439,800,590],
 [795,732,985,735],[984,308,982,398],[963,775,969,900],[818,924,955,924],[825,697,912,697],
 [747,524,752,625],[708,324,705,390],[634,662,701,661],[318,651,462,653]
 ])border('F',...args,2.75,.91,.78)
 for(let [area,u,v] of [['M',480,548],['M',538,533],['M',577,528],['M',648,529],['M',692,564],['M',715,577],['M',763,599],['M',392,780],['M',445,863],['M',744,899],['M',788,807],['M',467,89],['M',516,111],['M',824,500],['M',835,553],['F',365,892],['F',572,916],['F',636,882],['F',609,668],['F',453,650]]){
 for(let i=0;i<25;i++){
 let [x,z]=projectPoint(area,u+rand()*24-12,v+rand()*14-7)
 if(!notClear(x,z,.63))plant('Shrub',x,z,.65+rand()*.85,.43+rand()*.83)
 }
 }
}
function grove(q,x,z,r,b,num,scale=1,con=.16){
 for(let i=0;i<num;i++){
 let a=mix(x,r,rand()),d=mix(z,b,rand())
 if(!inPoly(a,d,parcels[q]))continue
 let k=rand()<con,u=scale*(.8+.48*rand()),h=k?12:9
 const [x1,z1]=projectPoint(q,a,d)
 if(q==='M'&&!canopyAround(x1,z1)&&Math.abs(Math.sin(x1*134.137+z1*57.938))>.53)continue
 tree(x1,z1,u*(k?2.55:3.85),u*h,k?1:0)
 }
}
import {project as projectPoint} from './plan.mjs'
function row(q,pts,spacing,size=1){
 let d=rand()*spacing
 for(let m=0;m<pts.length-1;m++){
 let a=pts[m],b=pts[m+1],l=hypot(a[0]-b[0],a[1]-b[1])
 for(;d<l;d+=spacing*(.94+rand()*.12)){
 let x=mix(a[0],b[0],d/l)+rand()*1.1,z=mix(a[1],b[1],d/l)+rand()*1.1
 if(inPoly(x,z,parcels[q]))tree(...projectPoint(q,x,z),size*(2.35+rand()),size*(6.8+rand()*3.2))
 }
 d-=l
 }
}
function lamps(q,lines){
 group('Lighting_'+q)
 for(let [u,v,r,b]of lines){
 let l=hypot(u-r,v-b)
 for(let i=8;i<l;i+=46){
 // A regular pole interval sometimes lands on a crossing. Slide that
 // one foundation along the verge, keeping the light and stem together.
 const station=q==='M'&&u===1273&&v+i===640?i-15:i
 let site
 for(const d of [0,3,-3,6,-6,9,-9,12,-12]){
  const t=(station+d)/l
  if(t<0||t>1)continue
  const [x,z]=projectPoint(q,mix(u,r,t),mix(v,b,t))
  if(blocked.some(f=>f(x,z,.5)))continue
  if(paths.some(([a,b,w])=>dist(x,z,a,b)<min(w+.19,1.76)**2))continue
  site=[x,z];break
 }
 if(!site)continue
 const [x,z]=site
 let y=ground(x,z)
 meta.plants.push([x,z]);post(x,z,.088,y,y+3.61,0x484d4e,6,.059)
 post(x,z,.28,y+3.58,y+3.94,0xffe9ac,6,.37)
 ;(meta.streetLights??=[]).push([x,y+3.77,z])
 post(x,z,.44,y+3.94,y+4.12,0x404c4b,6,.06)
 }
 }
}
import {plantingAreas} from './court-steps.mjs'
export function garden(){
 beginPlanting()
 use('W')
 for(const pts of [...plantingAreas(),...meta.water,...margin])blocked.push(testPoly(pts))
 for(let [w,points] of meta.paths)for(let i=1;i<points.length;i++)paths.push([points[i-1],points[i],w/2])
 city()
 lamps('M',[[554,105,554,230],[637,115,637,247],[163,265,162,1006],[439,263,535,262],[649,262,1272,262],[392,492,392,921],[804,263,805,722],[1273,264,1273,876],[163,1138,1239,1086],[461,469,549,469],[1018,589,1278,588]])
 lamps('F',[[771,156,772,687],[241,923,364,920],[960,115,990,679],[229,679,677,680]])
 planting()
 // Tall deciduous trees frame the left wing of the library in NSU photo 04.
 // The slender right edge and front walk leave the four bays readable.
 for(const [kind,u,v,r,h] of [['Ginkgo',383.2,199.7,3.76,23.65],['Ginkgo',384.7,209.68,3.67,24.75],['Cedar',380.08,219.67,3.3,15.04],['Grove',381,90.4,4.6,11.8],['Grove',406,119.5,2.8,6.34],['Cedar',418,110.7,2.05,8.9],['Ginkgo',389.1,183,1.29,8.32]]){
  const [x,z]=projectPoint('M',u,v)
  if(notClear(x,z,.18))continue
  plant(kind,x,z,r,h,(u*.713)%6.28)
  meta.plants.push([x,z])
 }
 // Regular beds visible under the angled canopies. Keep the stairs and front
 // walk clear. The local axes follow the fitted long sides of the buildings.
 for(const [id,cx,cz]of [['A6',243,557],['A7',740,1007]]){
  const angle=(meta.items.find(q=>q.id===id).angle-meta.grid.M.a)*PI/180
  for(let side of [-1,1])for(let i=0;i<3;i++)for(let j=0;j<(id==='A6'?2:1);j++){
   const u=side*(j?[19,31.65,44.28]:[21,33.5,44])[i],v=j?77.1:53.6
   const [a,b]=id==='A6'?[u,v]:[-v,u]
   const [x,z]=projectPoint('M',cx+a*cos(angle)-b*sin(angle),cz+a*sin(angle)+b*cos(angle))
   if(blocked.some(check=>check(x,z,.41)))continue
   plant(i===2?'Grove':i===1?'Canopy':'Crown',x,z,j?2.1:2.7,j?4.5:6.3)
   meta.plants.push([x,z])
   const code=Math.floor(x/10)*1000+Math.floor(z/10)
   if(!treegrid.has(code))treegrid.set(code,[])
   treegrid.get(code).push([x,z,2.42])
  }
 }
 meta.crowns=[]
 // Historical height peaks have priority after the photo-supported willows.
 // F was built later. Never use the older farmland map as a tree inventory there.
 for(const [x,z,h,r,kind] of samples){
  if(kind===1)continue
  const cedar=h>7&&r<2.67&&Math.sin(x*393.17+z*244.51)>.24
  tree(x,z,r,h,cedar?1:0,kind===2,true)
 }
 console.log('Historical canopy candidates in model',meta.crowns.length,'main',meta.crowns.filter(p=>p[4]===0).length)
 group('Trees_main')
 for(const pts of [[[110,251],[115,157],[175,83],[1517,113]],[[132,272],[130,963]],[[164,313],[162,995]],[[81,262],[85,986]],[[107,1163],[1240,1100]],[[154,1140],[1225,1083]],[[1520,158],[1523,733]],[[1274,140],[1270,895]],[[1298,136],[1297,696]],[[1037,259],[1032,592]],[[1095,610],[1092,709]],[[1064,256],[1250,256]],[[816,619],[822,906]],[[159,491],[390,492]],[[159,469],[379,470]],[[382,491],[391,925]],[[1022,776],[1023,1092]],[[541,131],[550,243]],[[637,103],[642,231]],[[166,239],[554,237]],[[193,266],[390,266]],[[161,666],[361,663]],[[183,1009],[291,1013]],[[818,1106],[814,934]]])row('M',pts,15.8,.94)
 for(let args of [
 [76,82,552,253,840,1.12],[200,450,371,483,155,1.14],[842,551,949,583,25,.68],[832,117,1041,125,54,.96],[386,97,521,239,160,1.14],[103,255,149,967,160,1.14],[630,84,785,247,68,.84],[1044,107,1294,239,41,.9],
 [162,266,406,480,147,1.06],[398,263,514,472,22,.72],[563,429,638,447,5,.52],
 [438,524,475,591,7,.85],[395,582,428,762,18,.66],[463,566,538,672,8,.91],[712,649,768,681,5,1.08,.84],
 [705,595,795,745,29,.86],[512,694,690,741,4,.77],[168,490,370,669,62,.75],
 [164,682,397,1018,80,.72],[155,949,814,1120,124,.71],[407,817,821,970,45,.93],
 [809,389,1013,594,45,.86],[995,420,1284,595,31,.76],[823,600,1268,1085,127,.67],[1304,126,1454,687,76,.75],
 [94,1106,1249,1163,520,1.14],[196,101,516,237,114,.86]
 ])grove('M',...args)
 for(let [u,v,a,b,n] of [[392,691,468,736,5],[537,516,677,553,7],[698,526,785,631,7],[398,481,508,599,6],[424,875,663,926,10],[785,748,815,872,16],[463,809,510,907,5],[755,476,788,508,3],[890,530,998,584,11],[1010,248,1050,600,24],[790,253,840,324,4],[703,499,768,516,4],[336,258,415,327,11],[162,890,340,928,9],[860,544,973,589,10],[313,496,370,655,9]])grove('M',u,v,a,b,n,.7,.05)
 for(let pts of [[[102,1155],[1269,1094]],[[169,1152],[500,1132]],[[122,95],[1460,117]],[[1010,718],[1084,725]],[[170,603],[365,607]],[[1313,399],[1456,400]],[[888,121],[1244,128]],[[909,594],[1256,580]],[[876,784],[979,854]],[[201,1148],[949,1108]]])row('M',pts,12,1.02)
 group('Trees_new')
 for(const pts of [[[188,528],[174,910]],[[202,519],[692,488],[629,111]],[[644,121],[987,111]],[[997,130],[1005,681]],[[779,274],[776,566]],[[164,933],[941,933]],[[197,673],[560,675]],[[807,736],[956,735]]])row('F',pts,14,.81)
 for(let args of [[207,527,558,682,77,.78],[653,127,765,455,58,.7],[798,149,996,698,101,.66],[164,685,986,940,144,.74],[199,530,337,667,51,.73],[668,132,983,681,79,.63],[181,707,804,925,118,.59]])grove('F',...args)
 group('Tree_belt_context',2)
 let near=meta.boundaries.map(testPoly)
 for(let i=0;i<2460;i++){
 let x=mix(-628,548,rand()),z=mix(-622,988,rand())
 if(near.some(f=>f(x,z,6))||(!canopyAround(x,z)&&rand()>.17))continue
 tree(x,z,3+rand()*4,7+rand()*6,rand()>.79?1:0,true)
 }
 // Preserve open lawns and the tower forecourt. Place the extra rows along planted verges.
 for(let [u,v,r,h,k]of [[175,1002,4.4,10,0],[218,1009,3.7,10,0],[255,1005,3.9,8,0],[194,1046,4.1,9,0],[208,1042,4.4,10,0],[226,1046,3.9,8,0],[246,1047,3.7,9,0],[267,1044,4,9,1],[274,1044,3.6,9,0],[724,1089,4.6,10,0],[738,1096,4.8,11,0],[714,1104,3.8,8,0],[435,470,3.4,7.9,0],[492,470,3.3,8.7,0],[773,503,4,9,0],[817,519,4.3,13,0],[837,539,4,10,0],[830,509,4.5,13,0],[847,547,3.9,12,0],[762,270,5,13,0],[787,288,5,13,0],[808,264,5,12,0],[818,284,3.63,10.9,0],[741,246,3.9,11,0],[745,282,4.5,10,0],[724,273,3.5,10,1],[630,552,4.1,10,1],[695,568,4,11,1],[709,578,3.6,9,1],[729,574,3,9,0],[599,569,3,7,0]])tree(...projectPoint('M',u,v),r,h,k)
 for(const [q,x,z,r,b,num,scale] of [
 ['M',634,93,793,239,134,1],['M',776,265,837,299,58,1.23],['M',345,133,551,225,61,1.1],
 ['M',321,302,425,457,112,1.07],['M',530,295,546,327,12,.81],
 ['M',164,989,315,1056,111,1.03],['M',330,960,832,1100,162,.94],['M',827,535,981,588,53,1.17],
 ['M',863,386,1011,419,67,.99],['M',1062,254,1249,294,40,.91],
 ['F',422,866,471,916,21,.91],['F',553,862,651,912,27,.84],['F',296,841,377,900,33,.95]
 ])grove(q,x,z,r,b,num,scale,.09)
 for(const line of [[166,1005,246,1005],[173,1049,263,1049],[411,325,418,421],[437,471,496,471],[510,421,510,437],[510,350,510,366],[905,533,947,533],[445,242,539,242],[629,153,633,234]])border('M',...line,2.3,1.17,1.05,'Shrub')
 for(let [u,v,r,h,s] of [[214,1052,5.1,12,0],[199,1041,3.6,10,0],[171,1052,3.8,8,0],[203,996,3.9,9,0],[1248,120,3.7,10,0],[1264,152,4,12,0],[1314,133,4,11,0],[1254,166,3.8,10,0],[682,123,4.7,13,0],[741,136,4,11,0],[732,159,3.7,11,0],[693,155,5.2,12,0],[735,276,4.1,12,0],[350,331,4.8,12,0],[671,1066,3.7,8,0]])tree(...projectPoint('M',u,v),r,h,s)
 // These silhouettes are visible in ground photographs but are hidden by
 // roofs or too fine for the old height field. Orient toward the measured rays.
 meta.photoTrees=[]
 for(const [id,u,v,r,h,kind] of [
  ['N',499.90,60.3,8.8,14.3,'GateTree'],
  ['W',169.1,1058.6,6.70,10.64,'Crown'],
  ['W',163.2,988.2,4.68,10.7,'Grove'],['W',165.1,999,2.95,8.14,'Crown'],
  ['W',176.1,991.4,5.61,13.5,'Grove'],
  ['FC',606.45,803.8,1.27,8.04,'Grove'],
  ['FC',610.76,802.85,.86,6.23,'Crown'],
  ['FC',588.9,795.5,1.08,4.72,'Ginkgo'],
  ['A7',698.6,1103.3,5.4,10.87,'Grove'],
  ['A7',695.8,1088.2,3.24,7.1,'Canopy'],
  ['A10',312.5,280.3,5.32,15.1,'Grove'],
  ['A10',243.6,317,3.45,17.2,'Cedar'],
  ['GATE',654,110,5.62,11.3,'Canopy'],
  ['RIVER',452.5,493.8,1.16,3.27,'Cedar']
 ]){
  const [x,z]=projectPoint(id==='FC'?'F':'M',u,v)
  if((id!=='FC'?notClear(x,z,.54):paths.some(([a,b,d])=>dist(x,z,a,b)<(d+.42)**2))||meta.plants.some(([a,b])=>(a-x)**2+(b-z)**2<2.25))continue
  plant(kind,x,z,r,h,kind==='GateTree'?0:(u+v)*.371)
  meta.plants.push([x,z]);meta.photoTrees.push({id,u,v,height:h})
 }
 for(let i=0;i<17;i++){
  let a=i*2*Math.PI/17
  const [x,z]=projectPoint('F',608.79+3.44*Math.cos(a),803.24+3.17*Math.sin(a))
  if(!paths.some(([a,b,d])=>dist(x,z,a,b)<(d+.18)**2))plant('Shrub',x,z,.91,.89+.12*Math.sin(13*a),9*a)
 }
 for(const u of [588.7,605.6])for(let v=789.5;v<795;v+=1.25){
  const [x,z]=projectPoint('F',u,v)
  if(!paths.some(([a,b,d])=>dist(x,z,a,b)<(d+.27)**2))plant('Hedge',x,z,.67,.74,v*7)
 }
 // Low planting along the lawn lip seen at the bottom of fj16.
 for(let t=0;t<40;t++){
  const a=3.49+t*.063
  const [x,z]=projectPoint('M',514.816+20.5*Math.cos(a),63.88+10.35*Math.sin(a))
  if(!notClear(x,z,.12))plant('Shrub',x,z,.48+.08*Math.sin(a*83),.45+.07*Math.sin(a*32),a*31)
 }
 const solids=meta.obstacles.map(q=>testPoly(q.pts)).concat(meta.water.map(testPoly))
 waterside((x,z,k)=>!solids.some(f=>f(x,z,k))&&!paths.some(([a,b,d])=>dist(x,z,a,b)<(d+k)**2))
 infill((x,z,d)=>!notClear(x,z,d),solids)
 plantNorthCourts()
 // Replace only the garden immediately west of E2. Keeping the original
 // planting sequence intact preserves every tree outside this perimeter.
 replaceTrees((x,z)=>{
  const u=800+1.96457*(x+45)+.37476*(z+105),v=640-.37476*(x+45)+1.96457*(z+105)
  return u>804.4&&u<857.36&&v>603.8&&v<754.86
 })
 plazaLayout()
 plazaCanopy()
 use('W')
 const canPlant=(x,z,k)=>!solids.some(f=>f(x,z,k))&&!paths.some(([a,b,d])=>dist(x,z,a,b)<(d+k)**2)
 westHedges()
 jumpGreen()
 // F2 / F1 frontages. The name stone has a lower row directly in front.
 for(const [a,b] of [[175,277],[306,504],[539,802]])for(let u=a+.44;u<b-.47;u+=1.67){
  const [x,z]=projectPoint('F',u,953)
  const h=u>=541&&u<=557?.314:.751+.053*Math.sin(u*.52)
  plant('Hedge',x,z,.62+.032*Math.cos(u*2.81),h,u*2.891)
 }
 const borderTest=(meta.perimeterSolids||[]).map(testPoly)
 replaceTrees((x,z)=>borderTest.some(f=>f(x,z,.215)))
 const bamboo=groveLayout((x,z,k)=>canPlant(x,z,k)&&!borderTest.some(f=>f(x,z,k)))
 broadLeaves((x,z,r)=>canPlant(x,z,r)&&!meta.bambooDiscs.some(([a,b,d])=>(a-x)**2+(b-z)**2<(d+.38)**2))
 activityGarden()
 e5Planting()
 const treeSite=(x,z,k)=>canPlant(x,z,k)&&!borderTest.some(f=>f(x,z,k))
 westForest(treeSite)
 libraryPlanting(treeSite)
 bankClearing(treeSite)
 avenueDetail(treeSite)
 southPlanting(plant,treeSite)
 treeLibrary()
 bamboo()
 console.log('Area trees',meta.plants.length,'context buildings',meta.context)
}
