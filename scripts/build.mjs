import {openBuild,outDir,roadSource,sceneCache,exportFile} from './release-mode.mjs'
import {photographs} from './photos.mjs'
import {gzipSync} from 'node:zlib'
import {build} from 'esbuild'
import {readFileSync,writeFileSync,existsSync,mkdirSync,copyFileSync} from 'node:fs'
const str=(v)=>JSON.stringify(v,(k,x)=>typeof x==='number'?(Math.abs(x)<.05||k==='cos'||k==='sin'?Math.round(x*1e9)/1e9:Math.round(x*1000)/1000):x)
for(const dir of [outDir,'checks','work'])mkdirSync(dir,{recursive:true})
const load=file=>JSON.parse(readFileSync(file,'utf8'))
const poster=(name,fallback='')=>{
 const file='sources/posters/'+name+'.jpg'
 if(!existsSync(file))return fallback
 return 'data:image/jpeg;base64,'+readFileSync(file).toString('base64')
}
if(!process.argv.includes('--web')){
 // Decouple web-only rebuilds from generation scripts and source assets.
 const {vehicleLibrary}=await import('./vehicles.mjs')
 const {verges}=await import('./verges.mjs')
 const {perimeter}=await import('./perimeter.mjs')
 const {site}=await import('./site.mjs')
 const {buildings}=await import('./architecture.mjs')
 const {garden}=await import('./garden.mjs')
 const {meta,finish}=await import('./mesh.mjs')
 const {project}=await import('./plan.mjs')
 site();buildings();perimeter();garden();verges();vehicleLibrary()
 const osm=JSON.parse(readFileSync(roadSource,'utf8'))
 const controls=[
 [14245714958,'M',1414,979,'足球场'],
 ...[336,404,470,539,605,676,743,838,908].map((z,i)=>[14245714979-i,'M',110,z,'西侧球场 '+(i+1)]),
 ...[424,488,553].map((z,i)=>[14245714983-i,'M',1502,z,'东侧球场 '+(i+1)]),
 [14245714966,'F',650,641,'泳池东侧球场 1'],[14245714967,'F',688,641,'泳池东侧球场 2'],
 [14245731347,'F',986,809,'综合体东侧球场 1'],[14245731348,'F',986,875,'综合体东侧球场 2']
 ]
 for(const [id,q,u,v,name] of controls){
 const [x,z]=project(q,u,v),[a,b]=osm[id].points[0]
 meta.control.push({id,q,name,x,z,a,b,delta:Math.hypot(x-a,z-b)})
 }
 if(openBuild){
  meta.public=true
  if(existsSync('sources/public-guards.json'))meta.guards=load('sources/public-guards.json')
  else if(!process.argv.includes('--model'))throw new Error('Missing public clearance data')
 }
 const {terraceWater}=await import('./lake-terrace.mjs')
 meta.water[1]=terraceWater(meta.water[1])
 const out=finish()
 writeFileSync(exportFile('campus.json'),str(meta))
 writeFileSync(sceneCache,gzipSync(out,{level:6}))
}
if(!process.argv.includes('--model')&&existsSync('viewer/main.js')){
 const dem=load('sources/terrain.json')
 const st=JSON.parse(readFileSync(exportFile('campus.json')))
 st.canopyIndex??=JSON.parse(readFileSync('sources/lawn-index.json','utf8'))
 const result=await build({entryPoints:['viewer/main.js'],format:'iife',target:'es2021',bundle:true,minify:true,write:false,legalComments:'inline'})
 if(!!st.public!==openBuild)throw new Error('Regenerate the correct model before --web')
 const fallback='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22%3E%3C/svg%3E'
 const album=photographs(openBuild?(id=>poster(id,fallback)):null)
 const scans=load(openBuild?'sources/public-views.json':'sources/relief/index.json')
 const route=load(openBuild?'sources/public-walk.json':'sources/walk.json')
 if(openBuild){
  for(const p of route.strolls)p.modelThumb=poster('route-'+p.id,fallback)
 }
 const vr=JSON.parse(readFileSync('sources/vr-register.json'))
 if(!openBuild){
 for(const station of scans){
  const photo=album.find(p=>p.stem===station.file)
  if(!photo||photo.id!==station.id)throw Error('Missing matching photograph '+station.id)
  station.z=readFileSync('sources/relief/'+station.depthFile).toString('base64')
 }
 writeFileSync('dist/全景对照.json',JSON.stringify(vr,null,2))
 writeFileSync('dist/实拍来源.txt',['成都东软学院 · 公开照片查阅清单','照片版权归成都东软学院及相应权利人所有。拍摄日期、当时机位和目前状况均未逐项核实。','序号与校园实拍页对应。带 * 的照片还用于模型表面取样。','',...album.map(({id,title,url},i)=>String(i+1).padStart(2,'0')+(['T','A11','RED','GREY','A10','A7','W','GATE','A1OLD','A3','A4','FC','FA','N','MEET','LIB'].includes(id)?'*':' ')+'　'+title+'　'+url)].join('\r\n')+'\r\n')
 }
 const page=readFileSync('viewer/index.html','utf8').replace('/*STYLE*/',()=>readFileSync('viewer/main.css','utf8'))
 .replace('/*LANDING*/',()=>openBuild?poster('start',fallback):existsSync('sources/start.jpg')?'data:image/jpeg;base64,'+readFileSync('sources/start.jpg').toString('base64'):'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22%3E%3C/svg%3E')
 .replace('/*PATHSPEC*/',()=>JSON.stringify(route))
 .replace('/*WALKFEE*/',()=>readFileSync('sources/walk.bin.gz').toString('base64'))
 .replace('/*LAWNINDEX*/',()=>readFileSync('sources/lawn-index.bin').toString('base64'))
 .replace('/*MODEL*/',()=>readFileSync(sceneCache).toString('base64'))
 .replace('/*PHOTOS*/',()=>JSON.stringify(album))
 .replace('/*STATIONS*/',()=>JSON.stringify({scans,vr,cover:JSON.parse(readFileSync('sources/a3-fit.json'))}))
 .replace('/*SENSOR*/',()=>JSON.stringify(load('sources/region.json')))
 .replace('/*FOOTHILL*/',()=>readFileSync('sources/foothills.gz').toString('base64'))
 .replace('/*FOOTINFO*/',()=>JSON.stringify(load('sources/foothills.json')))
 .replace('/*REGION*/',()=>readFileSync('sources/region.r4.gz').toString('base64'))
 .replace('/*LIGHT*/',()=>readFileSync('sources/surface/kloofendal_48d_partly_cloudy_puresky_2k.hdr').toString('base64'))
 .replace('/*DATA*/',()=>str(st)).replace('/*DEM*/',()=>str(dem)).replace('/*SCRIPT*/',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script'))
 if(process.argv.includes('--inspect')){mkdirSync('work/vr',{recursive:true});writeFileSync('work/vr/map-preview.html',page);process.exit(0)}
 writeFileSync(exportFile('index.html'),page)
 if(!openBuild){
 mkdirSync('dist/地点与路线',{recursive:true})
 for(const [file,anchor] of [['地图选点步行','PICK'],['南湖双机位航拍','AIR-PAIR'],['校园实拍','PHOTOS'],['钟楼步行','WALK-T'],['实景漫游','FREE-KNOLL'],['情人坡自由步行','FREE-KNOLL'],['C5竹林步行','FREE-GROVE'],['南湖观景台','FREE-TERRACE'],['C7亲水平台','FREE-C7DECK'],['D12门廊','FREE-DORME'],['草坡竹丛','FREE-BAMBOO'],['行政楼竹林','FREE-GARDEN'],['钟楼实拍对照','REAL-T'],['自由步行','FREE'],['钟楼自由步行','FREE-T'],['F6图书馆','FREE-F6'],['俯瞰校园','FLY'],['钟楼斜航拍机位','COVER'],['草坪望A3','REAL-A3'],['草坪宽幅实拍','REAL-WIDE'],['南湖航拍','REAL-HILL'],['南湖看山','REAL-RIDGE'],['健康园暮色','REAL-FN'],['熊猫庭院','REAL-FA'],['熊猫庭院漫步','TRAIL-PANDA'],['情人坡环湖','TRAIL-LAKE'],['走过情人坡双坡','TRAIL-CREST'],['穿行A2竹径','TRAIL-SHADE'],['穿过C5石廊','TRAIL-CLOISTER'],['从红大门到钟楼','TRAIL-NORTH'],['图书馆到北湖','TRAIL-WEST'],['北湖石径到钟楼','TRAIL-BEND'],['穿过健康园连廊','TRAIL-F'],['新校区公寓广场','TRAIL-COMMON'],['E2小广场','TRAIL-EAST'],['图书馆航拍','REAL-LIB'],['图书馆门厅','REAL-A11'],['全景对照','VR'],['模型环视','SPHERE'],['情人坡全景校对','SPHERE-36424'],['北门全景校对','SPHERE-37369'],['A6全景校对','SPHERE-36866'],['A7全景校对','SPHERE-41130'],['草坪地面校对','SPHERE-171637'],['钟楼上空校对','SPHERE-12113536']]){
 writeFileSync('dist/地点与路线/'+file+'.html','<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=../index.html#'+anchor+'"><title>'+file+' · 成都东软学院</title><a href="../index.html#'+anchor+'">进入'+file+'</a>')
 }
 }
 copyFileSync('sources/surface/EZ-Tree-LICENSE.txt',exportFile('EZ-Tree-LICENSE.txt'))
 copyFileSync('node_modules/three/LICENSE',exportFile('Three-LICENSE.txt'))
 if(openBuild&&existsSync('DATA.md'))copyFileSync('DATA.md',exportFile('DATA.md'))
 console.log('Offline viewer',Math.round(Buffer.byteLength(page)/1e5)/10,'MB')
}
