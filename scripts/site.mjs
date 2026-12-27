import {terraceWater} from './lake-terrace.mjs'
import {heightOnGrade} from '../viewer/grade.js'
import {steppingStones} from './stepping.mjs'
import {southTrail} from './pond-edge.mjs'
import {jumpStrip} from './trackside.mjs'
import {swale} from './lawn-detail.mjs'
import {blueStand,westGround} from './west-courts.mjs'
import {readFileSync} from 'node:fs'
import {southernRoad,parkingCurbs,treeCourt} from './health-site.mjs'
import {northCourts} from './north-courts.mjs'
import {eastPlaza} from './east-lawn.mjs'
import {stoneWalk} from './lakewalk.mjs'
import {stands} from './athletics.mjs'
import {ShapeUtils,Vector2} from 'three'
import {grid,project,parcels,water} from './plan.mjs'
import {group,meta,area,plane,use,ground,loc,g,p,face,quad,flat,pad,band,box,post,ellipse,line,rect,bbox,tone,mix,rand,cos,sin,hypot,min,max,abs,round,PI,smooth,inPoly} from './mesh.mjs'
const road=0x717878,walk=0xdbcdb1,border=0xeee2cb,light=0xf6edd8,grass=0x9eb66d
const margin=[]
function exclude(pts){margin.push(pts.map(q=>loc(...q)))}
// Clip a connected OSM road to the walking rectangle. Clamping each vertex
// separately would bend a road into an extra corridor along the map edge.
function clipRoad(pts,x0,z0,x1,z1){
 const out=[]
 for(let i=1;i<pts.length;i++){
  const [x,z]=pts[i-1],[a,b]=pts[i],dx=a-x,dz=b-z
  let lo=0,hi=1
  for(const [p,q] of [[-dx,x-x0],[dx,x1-x],[-dz,z-z0],[dz,z1-z]]){
   if(p<0)lo=max(lo,q/p)
   else if(p>0)hi=min(hi,q/p)
   else if(q<0)hi=-1
  }
  if(hi-lo<1e-7)continue
  const start=[x+dx*lo,z+dz*lo]
  if(!out.length)out.push(start)
  else if(hypot(out.at(-1)[0]-start[0],out.at(-1)[1]-start[1])>.001)throw Error('Split disconnected context road')
  out.push([x+dx*hi,z+dz*hi])
 }
 if(out.length<2)throw Error('Road is outside the walking area')
 return out
}
function roadline(pts,w=13,type=0,close=false,stripes=true,centre=pts){
 const col=[road,walk,0x656d70,0xc1c0ae,0xb2a583][type]
 const d=type===1?.025:type==3?.033:.05
 line(pts,w+1.32,type===1?0xacab8c:0xc5c3af,d-.012,close)
 line(pts,w,col,d,close)
 const xy=centre.map(([x,z])=>loc(x,z))
 if(close)xy.push(xy[0])
 meta.paths.push([w*grid[area].k,xy])
 if(type===2&&stripes){
 let s=0
 for(let i=1;i<pts.length;i++){
 let [x,z]=pts[i-1],[r,b]=pts[i],l=hypot(x-r,z-b)
 for(;s<l;s+=13/grid[area].k){
 const q=[s,min(l,s+4.2/grid[area].k)]
 if(q[0]!=q[1])line(q.map(v=>[mix(x,r,v/l),mix(z,b,v/l)]),.17/grid[area].k,0xeed89a,.086)
 }
 s-=l
 }
 }
}
const minor=(points,width=5)=>roadline(points,width,1)
function bikes(areaId,start,end){
 use(areaId)
 for(let i=start;i<end;i+=9)line([[i,252],[i+4,252]],.26,0xfff5dc,.074)
}
// A worn footway on the south flank. The centreline is read in the reference
// grid and constrained at the bank by the 2024 aerial in the school album.
function lawnTrail(){
 // The arc continues through sparse trees to the curb. The last seven
 // metres hidden by the canopy are an estimate, kept out of the roadway.
 const pts=smooth([[380.2,756],[388.6,754],[396.1,750.2],[404.2,747],[412.3,743.7],[418,743],[460,747],[491,750],[521,743],[537,743],[553,748],[587,751],[608,748],[632,735],[649,732],[674,733],[693,739],[720,749],[741,751],[768,750],[809,746]],2,false)
 const xy=pts.map(([x,z])=>loc(x,z))
 meta.crossLawn={width:.975,routeIndex:meta.paths.length,estimated:true,...steppingStones(xy)}
 meta.paths.push([.975,xy])
}
function base(){
 use('M')
 let ponds=water.map(pts=>smooth(pts,2).map(q=>loc(...q)))
 meta.water.push(...ponds)
 ponds[1]=terraceWater(ponds[1],'terrain')
 use('W')
 group('Land',3)
 let corners=rect(-632,-627,552,992)
 const knoll=(s,t)=>ellipse(0,0,s.rx*t,s.rz*t,192).map(([u,v])=>[s.x+u*s.cos-v*s.sin,s.z+v*s.cos+u*s.sin])
 // Follow both curved banks with one continuous sheet in the main 0.5 m grid.
 const limits=[[437,588,753],[446,578,754],[470,561,755],[478,559,757.5],[484,557,760.5],[490,556,765],[500,553,781],[515,547,800],[530,541.5,817],[540,537,826],[550,531.5,832],[566,525,839],[586,522,840],[610,523,841],[627,525,839],[654,531,829],[670,537,819],[686,548,806],[706,560,791],[717,569,779],[724,572,769],[735,578,757],[744,583,754],[762,592,750],[781,601,740]]
 // The lower grass strip shares its south contour with the water mask.
 // Include breakpoints of the measured sections so an oblique shoreline
 // does not cut across the field or leave a vertical step above the rocks.
 const shelf=meta.knoll.bank
 for(const [x] of shelf){
  const i=limits.findIndex(p=>p[0]>x)
  if(i<1||limits[i-1][0]===x)continue
  const a=limits[i-1],b=limits[i],t=(x-a[0])/(b[0]-a[0])
  limits.splice(i,0,[x,mix(a[1],b[1],t),mix(a[2],b[2],t)])
 }
 function bankRow(u,top,bottom,k,n){
  const i=shelf.findIndex(q=>q[0]>=u)
  const t=k/n
  if(i<=0||i>=shelf.length)return mix(top,bottom,t)
  const a=shelf[i-1],b=shelf[i],f=(u-a[0])/(b[0]-a[0])
  const weight=min(1,i-1+f,shelf.length-i-f)
  const end=mix(bottom,mix(a[1],b[1],f)-.09,weight)
  // Concentrate the last 16 rows within the last few metres.
  const density=min(1,(i-1+f)/3.4,(shelf.length-i-f)/3.4)
  const pivot=mix(mix(top,end,1-16/n),end-8.6,density)
  const w=1-16/n
  return k<n-16?mix(top,pivot,t/w):mix(pivot,end,(k-n+16)/16)
 }
 const grid=[],across=155
 for(let i=1;i<limits.length;i++){
  const [a,l,r]=limits[i-1],[b,t,d]=limits[i],steps=Math.ceil((b-a)/(a<478?.57:a>485&&a<718?1.19:1.8))
  for(let j=i===1?0:1;j<=steps;j++){
   const s=j/steps,u=mix(a,b,s),n=across*(u<=478?3:1)
   grid.push(Array.from({length:n+1},(_,k)=>project('M',u,bankRow(u,mix(l,t,s),mix(r,d,s),k,n))))
  }
 }
 const boundary=[...grid.map(c=>c[0]),...grid.at(-1).slice(1),...grid.slice(0,-1).reverse().map(c=>c.at(-1)),...grid[0].slice(1,-1).reverse()]
 const terrainHoles=ponds.concat([boundary,knoll(meta.westRise,1)])
 let holes=terrainHoles.map(arr=>arr.map(q=>new Vector2(...q)))
 let surface=ShapeUtils.triangulateShape(corners.map(q=>new Vector2(...q)),holes)
 let P=corners.concat(...terrainHoles).map(q=>g(...q))
 for(const [i,j,k]of surface)face(P[i],P[k],P[j],0x8db667)
 for(let i=1;i<grid.length;i++)for(let k=0;k<grid[i].length-1;k++){
  const q=grid[i-1],r=grid[i]
  if(q.length===r.length)quad(g(...q[k]),g(...q[k+1]),g(...r[k+1]),g(...r[k]),0x8db667)
  else{
   // Stitch the fine stream profile to the neighbouring coarser lawn.
   const t=k*3
   face(g(...q[t]),g(...q[t+1]),g(...r[k]),0x8db667)
   quad(g(...q[t+1]),g(...q[t+2]),g(...r[k+1]),g(...r[k]),0x8db667)
   face(g(...q[t+2]),g(...q[t+3]),g(...r[k+1]),0x8db667)
  }
 }
 for(const s of [meta.westRise]){
 let inner=[g(s.x,s.z)]
 for(let bandNo=1;bandNo<=63;bandNo++){
  const outer=knoll(s,bandNo/63).map(t=>g(...t))
  for(let i=0;i<outer.length;i++){
   const j=(i+1)%outer.length
   if(bandNo===1)face(inner[0],outer[j],outer[i],0x8db667)
   else quad(inner[i],inner[j],outer[j],outer[i],0x8db667)
  }
  inner=outer
 }
 }
 // Physical railings, walls and gates follow the observed frontage in perimeter.mjs.
 for(const key of ['M','F']){
 use(key);const pts=parcels[key]
 meta.boundaries.push(pts.map(pt=>loc(...pt)))
 }
 use('W')
 meta.lakeLevels=[]
 for(const [j,pts]of ponds.entries()){
 const level=min(...pts.map(([x,z])=>heightOnGrade(x*meta.plane[1]+z*meta.plane[2],meta.profile)))-.18
 meta.lakeLevels.push(level)
 group('Lake_edge_'+j,3)
 for(let i=0;i<pts.length;i++){
 const a=pts[i],b=pts[(i+1)%pts.length]
 const edge=j===1&&i>=7&&i<54?.009:.024
 quad(g(...a,edge),p(...a,level-.08),p(...b,level-.08),g(...b,edge),0x665c42)
 }
 if(j===1){
  // The low C5 terrace interrupts the raised edging along the south bank.
  line(pts.slice(54,101),.22,0x877c60,.021)
  line(pts.slice(104).concat(pts.slice(0,8)),.22,0x877c60,.021)
 }
 else line(pts,.22,0x877c60,.026,true)
 group('Lake_'+j,1)
 flat(pts,0x408985,0,level)
 }
}
function grounds(){
 use('M')
 group('Roads_main',3)
 for(let path of [
 // Vehicle lanes pass the actual gaps beside the portals. The
 // middle forecourt has separate pedestrian and sight lines.
 [[557,48],[557,109],[566,135],[566,251],[623,251],[626,141],[635,109],[635,50]],
 [[566,142],[627,142]],[[561,82],[561,140]],[[634,80],[630,141]],
 [[151,1019],[151,674],[151,482],[151,281],[154,262],[163,253],[177,250],[627,251],[798,250],[1059,249],[1287,248],[1287,113],[1287,78],[1287,42]],
 [[151,403],[255,403],[269,398],[273,390],[273,250]],
 [[273,385],[397,385],[397,281],[403,270],[522,270]],
 [[397,385],[398,482]],[[521,251],[522,481]],
 [[151,480],[398,481],[520,482],[539,479],[563,465],[583,455],[597,452],[615,456],[653,475],[676,488],[796,490]],
 [[665,251],[665,475],[670,483],[674,488]],[[798,250],[798,316],[798,348]],[[798,388],[798,462],[797,599],[805,668],[812,700],[812,1120]],
 [[798,598],[1009,598],[1284,597]],[[1018,249],[1018,598]],[[1018,337],[1210,337]],
 [[1018,414],[1284,414]],[[1286,248],[1284,720],[1283,861],[1277,875],[1268,885],[1265,914],[1265,1095]],
 [[1285,393],[1501,393]],[[1458,125],[1458,393]],[[1093,720],[1284,720],[1508,720]],[[1086,597],[1086,721],[1094,736]],
 [[812,758],[894,758],[956,765],[1015,766],[1014,922],[1013,1108]],[[1014,906],[1268,906]],[[811,921],[906,921]],[[958,921],[1014,921]],
 [[650,921],[811,921]],[[151,673],[373,673]],[[372,481],[373,673],[380,952],[309,952],[309,1031]],
 [[147,1019],[157,1016.925],[164,1016.925],[189,1012],[290,1012],[310,1031]],[[679,920],[676.1,954],[676.1,977.5],[679.94,990],[679.85,1001.2],[672,1013.51],[672,1090],[679,1126]],[[151,1019],[153,1155],[275,1151],[812,1120],[1013,1108],[1264,1095]],
 [[100,1020],[13,1020]],[[811,977],[856,977],[856,1109]]
 ]){
  // Lawn paths are visibly narrower than the clock street, both on the
  // ground photo and on the oblique campus views. Keep the west access wide.
  if(path[0][0]===151&&path[0][1]===480){
   roadline(path.slice(0,3));roadline(smooth(path.slice(2),2,false),8.04,3)
  }else if(path[0][0]===665)roadline(path,7.83,3)
  else roadline(path)
 }
 // The west-campus lane is a warm laid stone surface in the C5 walk-through.
 roadline([[310,1031],[432,1021],[497,1017],[550,1016],[607,1010],[672,1003]],13,3)
 bikes('M',180,521);bikes('M',648,1265)
 roadline(ellipse(126,1019,24,24),11,0,true)
 for(let a of [
 [[151,616],[334,615],[375,611]],[[245,613],[245,890],[223,909],[223,911]],[[247,719],[277,722]],[[246,820],[346,820],[347,844]],[[256,880],[306,880]],
 [[396,928],[386,913],[379,889]],[[156,908],[306,907]],[[157,782],[242,782],[265,808],[304,809]],[[157,681],[244,681],[278,699]],
 [[258,1013],[258,1149]],[[294,1015],[295,1149]],[[410,1026],[409,1141]],[[544,1017],[544,1135]],
 [[375,953],[405,949],[490,933.5],[515,930],[547,920],[681,912]],[[550,932],[550.8,1016]],[[418,945],[418,1023]],
 [[525,410],[540,418],[562,437],[595,454]],
 // The interior bank here is turf right up to the stone edge. In the
 // two opposite obliques the continuous path is on the far bank.
 [[662,1013],[662,1096],[815,1095]],
 [[811,828],[830,828]],[[952.33,848],[1013,848],[1075,848]],[[809,932],[1009,946]],[[964,756],[1019,758],[1077,748]],
 [[1258.8,905],[1258.8,1039],[1250,1092]],[[1266,1024],[1016,1024]],
 [[696,262],[694,299],[771,300],[789,321]],[[1059,250],[1059,388]],[[1305,122],[1305,721]],
 [[740,469],[763,489],[800,491]],[[895,388],[952,389],[997,402],[1007,443]],[[1286,612],[1416,612]],
 [[329,251],[327,271]],[[151,241],[435,237],[551,236]],[[151,498],[369,498]],[[151,903],[313,904]]
 ])minor(a,3.7)
 southTrail()
 lawnTrail()
 // School main-campus map, lower-left corner of A2 to the lane north of E2.
 // Aerial images hide the centre of the path under the canopy. Width is inferred.
 const shaded=[[797.6,530.23],[810.8,533.6],[828.87,539.94],[856.6,548.78],[892.7,560.52],[928.6,572.05],[973.4,586.71],[1002.7,596.96]]
 meta.bambooWalk={path:meta.paths.length,from:'A2',to:'E2',width:1.6,points:shaded,estimated:true}
 minor(shaded,3.2)
 for(let pts of [
 [[167,244],[165,137],[166,89],[213,84],[345,84],[390,87],[478,116],[540,145],[547,248]],
 [[359.39,157.5],[387,157.5],[406,154],[425,131],[501,179],[545,180]],[[389,158],[427,145],[500,137],[507,106]],
 [[388,158],[392,184],[394,226],[395,240]],[[391,153],[388,129],[389,91]],
 [[628,124],[661,147],[690,201],[748,213],[773,242]],[[642,244],[662,200],[722,145],[767,136]],
 [[731,201],[706,170],[710,122],[746,110],[769,112]],[[633,170],[667,182],[713,225],[751,240]],
 [[169,453],[216,418],[248,433],[287,467],[353,420],[398,406]],[[157,411],[228,464],[285,459],[350,462],[382,482]]
 ])minor(smooth(pts,2,false),5.4)
 // The north bank runs along the base of the A4 lawn. The edge meanders
 // separately from the vehicle route to the north; the southern bank path
 // carries on past the grassy knoll.
 stoneWalk()
 minor([[396,581],[405,578]],3.4)
 minor([[471,480],[481,494]],3.9)
 minor([[675,486],[678,495]],4)
 minor([[1305,127],[1287,123],[1272,125],[1235,125]],4.3)
 const plaza=[[534,50],[658,55],[641,98],[641,123],[631,145],[620,149],[571,149],[558,141],[551,116],[551,98]]
 flat(plaza,0x717878,.065);exclude(plaza)
 // The stone approach, dark border and diagonal yellow hatch are visible
 // beneath the four towers in the school drone photograph park00.
 const stoneEdge=[[565.25,92.85],[583,73.1],[610.6,73.4],[628.85,94.48]]
 // Complete the inboard half of the octagonal forecourt. Visible in both the
 // 37369 screen and the school image park00 from the opposite direction.
 const forecourt=stoneEdge.concat([[628,115.6],[609.55,136.64],[582.22,136.39],[564.4,113.98]])
 flat(forecourt,0xcdbea1,.087)
 line(forecourt,.82,0x434340,.096,true)
 line(forecourt,.34,0xc5c7b8,.099,true)
 for(const [x,z] of [[563,94],[630.5,95.8]]){
  line([[x-1.2,z+2],[x-1.2,z+13],[x+1.1,z+13],[x+1.1,z+2]],.18,0xc7c9c8,.092)
 }
 const inner=smooth([[574,151],[580,151],[610,151],[618.5,151],[619,160],[616.5,236],[614,244],[578,244],[573.4,241],[573.4,158]],3)
 const rim=smooth([[566,142],[580,142],[620,142],[625,142],[625,152],[622,240],[622,251],[568,251],[567,240],[567,149]],2)
 flat(rim,0x717878,.066)
 flat(inner,0x87a348,.102)
 line(inner,.88,0xb7b6a9,.104,true)
 line(inner,.19,0xe4dece,.112,true)

 for(let i of [-1,1]){
  const limit=z=>i>0?Math.min(94,73.3+Math.max(0,z-610)*1.166):Math.min(93,73.3+Math.max(0,583-z)*1.136)
  for(let k=-5;k<25;k++){
   let prev=null
   for(let z=65;z<=94;z+=.5){
    let x=565.25+k*5.55+(z-65)*i
    if(x<565.25||x>628.85||z>limit(x)-.82){prev=null;continue}
    if(prev)line([prev,[x,z]],.212,0xf3dda7,.085+(i>0?.002:0))
    prev=[x,z]
   }
  }
 }
 line([[565.25,92.85],[565.25,65.1],[628.85,65.1],[628.85,94.48]],.38,0xfbf1d8,.099)
 for(let i=0;i<5;i++){
  const z=74+i*8
  line([[544,z],[564.3,z]],.235,0xd8d4bf,.091)
  line([[630.1,z],[647,z]],.235,0xd8d4bf,.091)
 }
 // The forecourt in the tower photos continues all the way to the covered passages.
 for(const [x,z,r,b,c] of [
 [760,352,842,423,0x878783],[768,419,817,464,0x878783],[761,453,814,486,0x878783],
 [675,462,738,465,0xd2c7af],[664,377,710,413,0x9a9992],[470,378,523,413,0x9a9992],
 [766,299,846,352,0x878783],[798,352,855,373,0x878783],[427,461,512,470,0xd2c7af],
 [806,467,815,510,0xd2c7af],[185,880,236,905,0x878783],[219,607,318,664,0x878783],
 [320,964,393,1019,0x878783]
 ]){pad(x,z,r,b,c,.054);exclude(rect(x,z,r,b))}
 for(let i=0;i<5;i++)line([[764,393+i*6],[773,393+i*6]],.19,0xe3d3ae,.072)
 line([[775,449],[775,486],[785,491]],.17,0xe6dcc1,.071)
 line([[809,424],[809,482]],.17,0xe6dcc1,.071)
 // Crossings lie on the outer roadway on the historic overhead view.
 for(let c of [559.4,656.8]){
  const rw=(x,v)=>[c+x+(v-44)*.049,v+(c-574)*.045+x*.04]
  for(let j=0;j<11;j++){
   let b=34.78+j*1.77
   flat([rw(-5.2,b),rw(5.2,b),rw(5.2,b+.88),rw(-5.2,b+.88)],0xe1ddd0,.094)
  }
 }
 // Contextual roads, including the roads linking the two campuses
 use('W');group('Connecting_roads',3)
 const osm=JSON.parse(readFileSync('sources/roads.json','utf8'))
 for(let id of [495967999,495968319,495971396,495971399,1193773850,1193773841,1193773842,1193773832,1193773833,1193773834,1008108054,1125226683]){
 const line=osm[id].points
 const visible=clipRoad(line,-637,-633,557,995)
 const walkable=clipRoad(line,-627.5,-623.5,547.5,986.5)
 roadline(visible,id===1008108054?19:id===495971396?12:id<500000000?10:6.8,2,false,id!==1008108054,walkable)
 }
 roadline([[-366,-498],[-395,-380],[-423,-228],[-444,-106],[-477,113],[-490,296],[-513,480],[-545,744]],16,2)
 use('F')
 group('Roads_new',3)
 for(let path of [
 [[156,929],[174,719],[188,530],[217,512],[571,492],[695,486],[707,473],[635,127],[641,120],[710,120],[752,123],[792,119],[984,119],[1000,138],[994,274],[990,412],[990,555],[1005,694],[1010,916],[997,937],[815,939],[815,743],[762,743],[762,704],[741,691],[180,686]],
 [[992,607],[785,607],[786,686],[801,727],[1002,727]],[[788,602],[788,166],[783,141],[755,123]],
 [[420,685],[480,655],[590,655],[603,689]],
 [[760,607],[785,607],[817,607]],[[783,270],[831,274]],
 [[172,766],[198,766],[194,925],[211,937],[342,936],[401,917],[465,919],[479,914],[491,912]],
 smooth([[552,912],[562,912],[578,910],[589,908],[601,909],[611,917],[638,931],[658,941],[666,945],[677,946],[716,946],[747,942],[797,938]],2,false),
 [[174,936],[278,936],[293,974]],[[522,943],[522,971]],[[802,742],[993,742]],[[758,687],[785,683]]
 ])roadline(path,12)
 roadline([[745,82],[745,123]],11)
 minor([[1025,98],[1009.5,113.5],[994.5,128.5]],6.4)
 roadline(ellipse(522,912,31.2,31.2,64),12,0,true)
 const fc=smooth([[592,909],[598,893],[599,872],[596,850],[594.7,828],[594.6,816],[597.88,800],[597.37,778],[596,756],[598,721],[598,688]],2,false)
 roadline(fc,12)
 line(fc.map(([x,z])=>[x+5.6,z]),.26,0xf1c151,.066)
 line(fc.map(([x,z])=>[x-5.55,z]),.18,0xeac96a,.067)
 roadline([[599,797],[615,791],[644,790],[675,792],[686,786],[689,771],[678,758],[616,758],[598,750]],9)
 line([[590.36,793],[588.3,808],[588.2,840],[589.6,853],[579,882]],2.98,0xd2c7af,.072)
 line([[606,798],[603,806],[603,824],[606,853],[599,872]],3.29,0xd2c7af,.070)
 line([[594,798],[599,798],[599,803],[594,803]],.24,0xefbe40,.072,true)
 // Parking stalls follow the angle of the southern access road on the school aerial.
 for(const [x,z,n,theta] of [[624.74,909.18,8,.464],[676.04,928.76,6,.024],[381.6,930.64,6,-.26]]){
  const c=cos(theta),s=sin(theta)
  const pt=(a,b)=>[x+c*a-s*b,z+s*a+c*b]
  flat([pt(0,0),pt(0,9.4),pt(n*4.9,9.4),pt(n*4.9,0)],0x878783,.054)
  line([pt(0,0),pt(n*4.9,0),pt(n*4.9,9.4),pt(0,9.4)],.18,0xe3dfdc,.061,true)
  for(let k=1;k<n;k++)line([pt(4.9*k,0),pt(4.9*k,9.4)],.16,0xf7f2e8,.063)
  parkingCurbs(pt,n)
  exclude([pt(-1,-1),pt(-1,10),pt(n*4.9+1,10),pt(n*4.9+1,-1)])
 }
 for(let a of [
 [[185,691],[217,662],[336,657],[438,661],[506,664],[603,665]],[[375,685],[376,636]],
 [[420,848],[411,924]],[[584,856],[575,908]],[[514,860],[522,881]],[[727,850],[747,879],[767,888]],
 [[786,225],[844,225],[916,201]],[[791,303],[830,305]],[[786,543],[824,543]],
 [[781,634.2],[801,632.9],[837,632.8],[851,635.4],[917,638],[932,654]],[[245,850],[259,873],[293,872]],[[572,497],[565,569],[579,664]],
 [[420,802],[432,798]],[[500,640],[513,691]],[[825,750],[815,916],[966,921]],
 [[678,260],[690,369],[718,488],[707,510],[708,676]]
 ])minor(a,4.6)
 const walkway=smooth([[716,191],[722,221],[742,281],[757,295]],2,false)
 line(walkway,23,0xe6d7b5,.038);line(walkway,3.8,0xc6745b,.056)
 for(let [x,z,w,d] of [[522,912,21.9,21.9]]){flat(ellipse(x,z,w+5,d+5),0xccc6ae,.058);flat(ellipse(x,z,w,d),0x749650,.075)}
 pad(826,917,964,941,0xd0c3a8)
 for(let [x,z,r,b] of [[492,849,543,883],[580,763,624,816],[509,938,535,952],[718,710,807,760],[238,908,285,932],[363,635,437,654],[801,603,950,633]]){
 pad(x,z,r,b,0xd7cebc,.041);exclude(rect(x,z,r,b))
 }
 exclude([[274,750],[388,750],[388,816],[274,816]])
 minor([[198,766],[228,775],[247,790],[264,793.8],[281,793.8],[292,794.6]],3.12)
 treeCourt(exclude)
 southernRoad(exclude)
 northCourts(exclude,minor)
 // The southern strip shown as a park only on the plan is not treated as confirmed construction.
}
import {goal,hoop,tennisNet,perimeter} from './wirework.mjs'
function field(){
 use('M');group('Stadium',3)
 const x=1414,z=979,tangent=84.39
 const arc=(u,v,r,a,span,n)=>ellipse(u,v,r,r,n+1,a,span*(n+1)/n)
 const oval=(r,n=80)=>[...arc(x,z-tangent,r,PI,PI,n),...arc(x,z+tangent,r,0,PI,n)]
 // Keep the original exclusion polygon, independent of curve tessellation.
 exclude(oval(111,41))
 exclude(rect(1270,884,1319,1076))
 flat(oval(109),0x338a78,.055)
 // The red surface continues through the two D-shaped areas beyond the goals.
 const rubber=0xcf5546,paint=0xf6f1e7
 flat(oval(94),rubber,.076)
 pad(x-94,z-138,x-73,z+138,rubber,.078)
 for(let i=0;i<=8;i++){
  const radius=73+i*2.44
  line(oval(radius),.113,paint,.099,true)
  // Only the two extensions of the sprint lanes need a second stroke.
  for(const sign of [-1,1])line([[x-radius,z+sign*tangent],[x-radius,z+sign*138]],.113,paint,.102)
 }
 // Recessed drainage strip immediately outside the turf. The short slots
 // are visible along the near touchline in the 2025 overhead photograph.
 for(const sign of [-1,1]){
  const u=x+sign*72.51
  pad(u-.257,z-tangent,u+.257,z+tangent,0xb44937,.084)
  for(let i=-84;i<=84;i++)pad(u-.092,z+i-.135,u+.092,z+i+.135,0x733728,.095)
 }
 // 13 alternating strips from the halfway line to each goal. Clip each
 // end to the track radius and leave a short apron behind the white line.
 const edge=v=>Math.sqrt(72.19**2-max(abs(v)-tangent,0)**2)
 for(let i=-13;i<13;i++){
  const a=i===-13?-107.6:i*105/13,b=i===12?107.6:(i+1)*105/13
  const n=max(abs(a),abs(b))>tangent?6:1
  const green=i%2?0x78ad5b:0x57904f
  for(let j=0;j<n;j++){
   const u=mix(a,b,j/n),v=mix(a,b,(j+1)/n),r=edge(u),s=edge(v)
   quad(g(x-r,z+u,.113),g(x-s,z+v,.113),g(x+s,z+v,.113),g(x+r,z+u,.113),green)
  }
 }
 const mark=(pts,closed=false)=>line(pts,.227,paint,.127,closed)
 mark(rect(x-68,z-105,x+68,z+105),true)
 mark([[x-68,z],[x+68,z]])
 mark(ellipse(x,z,18.3,18.3,60),true)
 flat(ellipse(x,z,.23,.23,12),paint,.129)
 for(const s of [-1,1]){
  const end=z+s*105
  for(const [r,d] of [[40.32,33],[18.3,11]])mark([[x-r,end],[x-r,end-s*d],[x+r,end-s*d],[x+r,end]])
  const a=Math.asin(11/18.3)
  mark(arc(x,end-s*22,18.3,-s*a,-s*(PI-2*a),22))
  flat(ellipse(x,end-s*22,.23,.23,12),paint,.129)
  for(const e of [-1,1]){
   mark(arc(x+e*68,end,2,e===1?PI:0,s*e*PI/2,10))
   post(x+e*7.32,end,.14,ground(x+e*7.32,end),ground(x+e*7.32,end)+2.44,light,8)
  }
  goal(x,end,s,ground(x,end))
  box(x-7.42,end-.12,x+7.42,end+.12,ground(x,end)+2.4,ground(x,end)+2.56,light)
  for(let i=0;i<4;i++)line([[x+73,z+s*84-i*1.3],[x+92.5,z+s*84-i*1.3]],.113,paint,.108)
 }
 for(const v of [z-132,z-99,z,z+92,z+135])line([[x-92.6,v],[x-73,v]],.113,paint,.108)
 stands()
}
const slate2=0x50616a
function court(x,z,axis=0,tennis=false){
 const pt=(a,b)=>axis?[x+b,z-a]:[x+a,z+b]
 const r=(a,b,c,d)=>rect(a,b,c,d).map(p=>pt(...p))
 const shape=r(-19,-32,19,32)
 exclude(shape)
 const west=area==='M'&&x===110&&!tennis
 flat(shape,west?0x4479a8:tennis?0xb57964:area==='M'?0x647f98:0xbd806a,.065)
 flat(r(-15,-28,15,28),west?0x4184b4:tennis?0x518575:area==='M'?0x436c8b:0x59958a,.078)
 const mark=(ps,cl=false)=>line(ps,west?.113:.15,west?0xf4f4eb:0xf4e6cc,.106,cl)
 if(tennis){tennisNet(x,z,axis);mark(r(-11,-24,11,24),true);mark(r(-8,-24,8,24),true);mark(r(-8,-13,8,13),true);mark([pt(0,-13),pt(0,13)])}
 else {
 mark(r(-15,-28,15,28),true)
 flat(ellipse(x,z,3.62,3.62),west?0xcc6557:0xc27a51,.087)
 mark(ellipse(x,z,3.62,3.62),true)
 for(let e of [-1,1]){
 flat(r(-4.86,16*e,4.86,28*e),west?0xce5449:0xb56b4b,.09)
 mark(r(-4.86,16*e,4.86,28*e),true)
 mark(ellipse(...pt(0,16*e),3.6,3.6,24),true)
 mark(ellipse(0,24.85*e,13.46,13.46,28,PI*e,PI*e).map(a=>pt(...a)))
 const [u,v]=pt(0,29*e),y=ground(u,v)
 if(west)blueStand(u,v,e)
 else post(u,v,.19,y,y+3.5,0x285452,6)
 let [i,j]=pt(0,25.6*e)
 if(!west)box(i-(axis?.16:1.85),j-(axis?1.85:.16),i+(axis?.16:1.85),j+(axis?1.85:.16),y+2.94,y+4.13,0xf4f2e7)
 hoop(i,j,u,v,y,e,axis)
 let X=pt(0,25.6*e),B=pt(0,29*e)
 if(!west)box(min(i,u)-.15,min(j,v)-.15,max(i,u)+.15,max(j,v)+.15,y+3.32,y+3.52,0x237768)
 }
 }
 mark([pt(-15,0),pt(15,0)])
}
function sports(){
 field();jumpStrip(exclude);westGround(exclude);use('M');group('Courts_main')
 for(let z of [336,404,470,539,605,676,743,838,908])court(110,z)
 for(let z of [424,488,553])court(1502,z)
 for(let z of [942,1006])court(1236,z,0,true)
 perimeter()
 use('F');group('Courts_new')
 for(let [x,z]of [[650,641],[688,641],[986,809],[986,875]])court(x,z)
 court(664,571,1,true)
 pad(340,568,470,639,0xe2d9c6,.081);exclude(rect(338,565,478,646))
 group('Pool',1)
 pad(353,579,460,626,0x459fa9,.11)
 for(let i=0;i<9;i++)line([[354,580+5.56*i],[459,580+5.56*i]],.37,i===0||i===8?0xfbde68:0xa9d8dc,.132)
 meta.water.push(rect(352,578,460,627).map(pt=>loc(...pt)))
}
import {e5Approach} from './e5-elevation.mjs'
export function site(){base();grounds();sports();swale();use('M');e5Approach(exclude)}
export function plazaLayout(){eastPlaza(exclude)}
export {margin}
