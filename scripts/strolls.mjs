// Recommended walks. Positions, camera angles and lengths are in world units.
// The two bank segments explicitly follow the modelled path, including the
// worn serpentine section which a shortest-path solver tends to cut across.
import {readFileSync as read,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {planner,collision,along} from '../viewer/walk.js'
import {project} from './plan.mjs'
import {openBuild,exportFile} from './release-mode.mjs'
const walkFile=openBuild?'sources/public-walk.json':'sources/walk.json'
const json=p=>JSON.parse(read(p)),d=json(exportFile('campus.json')),blocked=collision(d)
const catalogue=json(walkFile),nav=planner(catalogue,gunzipSync(read('sources/walk.bin.gz')),blocked)
const shots=Object.fromEntries(json(openBuild?'sources/public-views.json':'sources/relief/index.json').map(q=>[q.id,q]))
let plans=[]
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const pose=id=>[shots[id].position[0],shots[id].position[2]]
const ordered=points=>points.map(p=>typeof p==='string'?pose(p):p)
const path=stations=>{
 const way=ordered(stations),pts=[way[0]]
 for(let i=1;i<way.length;i++){
  const r=nav.path(way[i-1],way[i])
  if(!r)throw Error('No route '+[stations[i-1],stations[i]])
  pts.push(...r.points.slice(1))
 }
 return pts
}
function add(id,title,note,thumb,pts,first=null,end=null){
 let total=0
 const points=[pts[0]],lengths=[0]
 for(let k=1;k<pts.length;k++){
  let l=dist(points.at(-1),pts[k])
  if(l<.001)continue
  lengths.push(total+=l);points.push(pts[k])
 }
 const track={points,lengths,total}
 for(let n=0;n<=total;n+=.05){
  const pos=along(track,n)
  if(blocked(...pos))throw Error('Collision in '+id+' '+pos+' at '+n)
 }
 const [s,t]=[points[0],along(track,3)]
 const angle=Math.atan2(t[0]-s[0],s[1]-t[1])
 plans.push({id,title,note,thumb,first,end,angle,...track})
 console.log(id,points.length,total.toFixed(2),s,points.at(-1))
}
const trail=d.paths.find(q=>q[0]===.975)[1]
const bank=d.paths[d.southWalk.routeIndex][1]
const segment=(a,b)=>{const iStart=near(a),iEnd=near(b);return [a,...trail.slice(iStart+1,iEnd),b]}
const near=p=>trail.map(x=>dist(p,x)).reduce((acc,x,i,list)=>x<list[acc]?i:acc,0)
add('LAKE','情人坡环湖','沿草坪小径向东，绕到南湖水边，再沿湖岸走回起点。','HILL',[...segment(bank[0],bank.at(-1)),...bank.slice().reverse().slice(1)])
add('NORTH','红大门到钟楼','从校名墙出发，经红大门内侧，沿北侧草坪走到钟楼广场。','N',path(['N','GATE','T']),'N','T')
add('WEST','图书馆到北湖','从华天图书馆的门厅出发，走到能同时看见教学楼和钟楼的湖边弯道。','LIB',path(['A11','RIVER']),'A11','RIVER')
add('F','穿过健康园连廊','从健康园连廊的实拍位置起步，穿过架空层后走到北侧的露天道路。','FC',[pose('FC'),project('F',599.85,753)],'FC')
add('PANDA','熊猫庭院','按健康园照片推定的院落，所在楼号待核。沿两排树篱之间的路，穿过模型里留出的拱门。','FA',[pose('FA'),...[ [367.45,785.55],[364.1,786.99],[359.6,791.87],[356.9,794.33],[290,794.33],[276,793.9],[257.4,793.9],[247.61,790.55],[228.48,775.29],[201,766.6] ].map(q=>project('F',...q))],'FA')
// Traverse the lakeside joints rather than shortcutting the bend over grass.
const riverStart=pose('RIVER'),river=d.paths[d.riverWalk.routeIndex][1]
let startIndex=river.reduce((i,p,j)=>dist(p,riverStart)<dist(river[i],riverStart)?j:i,0)
if(dist(riverStart,river[startIndex])>.55)throw Error('Photograph too far off the stone walk')
const bend=[riverStart,...river.slice(startIndex+1)]
add('BEND','北湖石径到钟楼','沿三排石板铺成的弯路走，经过 A4 与 A3 楼南侧，最后抵达钟楼广场。','RIVER',[...bend,...path([river.at(-1),'T']).slice(1)],'RIVER','T')
const courtPath=d.paths[d.sharedCourt.paths[0]][1]
add('COMMON','新校区公寓广场','在 F16 与 F17 之间绕树池向东，穿过切角屋面下的通道。模型根据校图推测，底层开口尚未核实。','FN',[[767,422],[781,422]].map(q=>project('F',...q)).concat(courtPath))
const plaza=d.paths[d.eastCourt.paths[0]][1].slice().reverse()
const via=p=>p.map(q=>project('M',...q))
add('EAST','E2 小广场','从南侧铺地出发，沿草坪东侧的弯道向北。右手是 E2 西翼，四排窗、红色竖框和金属百叶按校方照片重建。','HILL',[
 ...via([[834.7,746.5],[833.3,739],[830.7,728],[828.36,723.78]]),...plaza,
 ...via([[818.74,619.20],[814.21,618.64],[807.46,618.46],[802.65,618.54]])])
// The two routes intentionally cross changes in grade or pass under the planted canopy.
// Each segment is checked at five centimetre intervals against the WASM collider above.
const ridge=via([[766,715],[753,703],[742,695],[727,683],[706,662],[682,644],[675,638],[668,641],[660,643],[648,644],[617,650],[574,651],[540,651],[509,659],[485,666]])
add('CREST','情人坡双坡','从 E2 前的草地向西上坡，经过坡东竹丛，绕过金属树，穿过低处再登上西坡。高程按校方影像估算。','HILL',ridge)
add('SHADE','A2 竹径','按学校主校区图，沿行政楼南侧的斜径向东南走到路口。冠下的开口、路宽和铺装为估计。','RIVER',via(d.bambooWalk.points))
add('CLOISTER','C5 石廊与竹丛','从东西向步道进入 C5 和 C7 之间的小路，沿两侧竹丛向南湖方向走。','A7V',
 via([[586,1012.5],[571,1014],[558,1015.5],[555,1015.2],[552.1,1013.1],[550.79,1009.7],[550.63,989.4],[550.43,965.9],[550.03,935.28]]))
catalogue.strolls=plans
if(!openBuild){
for(const [id,file] of [['CREST','ridge'],['SHADE','shade'],['CLOISTER','c5']]){
 const p=plans.find(s=>s.id===id)
 p.modelThumb='data:image/jpeg;base64,'+read('sources/'+file+'-preview.jpg').toString('base64')
}
catalogue.strolls.find(s=>s.id==='EAST').modelThumb='data:image/jpeg;base64,'+read('sources/east-preview.jpg').toString('base64')
catalogue.strolls.find(s=>s.id==='COMMON').modelThumb='data:image/jpeg;base64,'+read('sources/court-preview.jpg').toString('base64')
}
writeFileSync(walkFile,JSON.stringify(catalogue))
writeFileSync('checks/strolls.json',JSON.stringify(plans.map(({points,lengths,modelThumb,...q})=>({...q,vertices:points.length,sampleM:.05})),null,2))
