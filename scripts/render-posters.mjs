// Capture the real WebGL model with the reference feature disabled. No
// photograph, image URL or source file is ever used as a poster.
import {mkdirSync,writeFileSync} from 'node:fs'
import {drive} from './browser-driver.mjs'
import assert from 'node:assert/strict'
const dir='sources/posters'
mkdirSync(dir,{recursive:true})
const entry='web/index.html'
const d=await drive(1280,720,30,'#FREE-KNOLL',entry)
try{
 const [mode,scans,routes]=await d.page.evaluate(()=>[
  window.campusData.public,JSON.parse(document.querySelector('#stations').textContent).scans,window.pathMap.strolls
 ])
 assert.equal(mode,true)
 assert(scans.every(p=>!p.z&&!p.depthFile))
 const cover=await d.store(dir+'/start.jpg')
 console.log('start',cover.camera)
 const unique=new Set()
 for(const p of [...scans,...routes]){
  const route=!!p.points,id=p.id
  const tab=route?4:p.aim?1:p.confidence==='同类建筑'?2:0
  await d.page.evaluate(({tab,id,route})=>{
   if(route&&document.querySelector('#twilight').getAttribute('aria-pressed')==='true')document.querySelector('#twilight').click()
   document.querySelector('#journeys').click()
   document.querySelectorAll('#journey nav button')[tab].click()
   document.querySelector('['+(route?'data-stroll':'data-shot')+'="'+id+'"]').click()
  },{tab,id,route})
  let q=await d.tick(route?10:3)
  assert.equal(q.layer,'0.000')
  assert.equal(q.mode,!route&&p.aim?'fly':'walk')
  const jpg=await d.page.evaluate(route=>{
   const a=document.querySelector('#view canvas'),b=document.createElement('canvas')
   b.width=route?512:800;b.height=route?288:450
   const ctx=b.getContext('2d',{alpha:false})
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
   ctx.drawImage(a,0,0,b.width,b.height)
   return b.toDataURL('image/jpeg',.86).split(',')[1]
  },route)
  assert(jpg.length>4000)
  writeFileSync(dir+'/'+(route?'route-':'')+id+'.jpg',Buffer.from(jpg,'base64'))
  unique.add([q.camera,q.heading,q.pitch].join('/'))
 }
 assert.deepEqual(d.errors,[])
 assert.deepEqual(d.requests,[])
 console.log(scans.length,'views',routes.length,'routes',unique.size,'unique camera positions')
}finally{console.log(d.errors);await d.close()}
