// The map uses a north-up centre crop at eye level. Check that CSS, wheel
// zoom and the backing bitmap agree, including after a jump between campuses.
import {drive} from './browser-driver.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const d=await drive(1480,850,60,'',process.argv[2]||'dist/index.html'),p=d.page
const out={picks:[],stops:[],errors:d.errors,requests:d.requests}
const panel=()=>p.locator('#mini').boundingBox()
const mapState=()=>p.locator('#mini').evaluate(c=>({scope:c.dataset.scope,scale:+c.dataset.scale}))
const point=s=>[+s.east,-s.north]
const metres=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
const dir='checks/mini/'
mkdirSync(dir,{recursive:true})
async function click(sel,button='left'){
 const b=await p.locator(sel).boundingBox()
 assert(b,sel)
 await p.mouse.click(b.x+b.width/2,b.y+b.height/2,{button})
}
async function hover(){
 const b=await panel()
 await p.mouse.move(b.x+b.width/2,b.y+b.height/2)
}
async function wheel(y){
 await hover()
 await p.mouse.wheel(0,y)
 await p.waitForTimeout(68)
 await d.tick(3)
}
async function pick(u,v,button='left'){
 const b=await panel(),{scope,scale}=await mapState(),before=await d.next()
 assert.equal(scope,'near')
 const x=Math.round(b.x+b.width*(.5+u*scale/310))
 const y=Math.round(b.y+b.height*(.5+v*scale/410))
 const pos=point(before)
 const target=[pos[0]+((x-b.x)/b.width-.5)*310/scale,pos[1]+((y-b.y)/b.height-.5)*410/scale]
 await p.mouse.click(x,y,{button})
 await p.waitForTimeout(48)
 const after=await d.tick(3)
 if(button==='right'){
  assert.equal(after.route,'GROUND')
  assert(metres(point(after),pos)<.8)
  // Let the camera turn around first. The walking model brakes while
  // facing away from a new destination, limiting its turn to 2.32 rad/s.
  let walked=after,span=0
  for(let i=0;i<104;i++){
   const s=await d.next()
   const delta=metres(point(walked),point(s))
   assert(delta<.036,'route moved too far in one frame: '+delta)
   span+=delta
   walked=s
  }
  out.distance=metres(point(walked),pos)
  out.travelled=span
  assert(out.distance>.4,'no progress after turning toward point')
  assert(metres(point(walked),target)<metres(pos,target)-.3)
  await d.down('s')
  const free=await d.tick(5)
  await d.up('s')
  assert.equal(free.route,'')
  out.takeover=true
  return
 }
 const miss=metres(point(after),target)
 out.picks.push({scale,miss,from:pos,to:point(after),target})
 assert(miss<.02,JSON.stringify(out.picks.at(-1)))
 assert.equal(after.heading,before.heading)
 assert.equal(after.pitch,before.pitch)
 assert.equal(after.fov,before.fov)
}
try{
 const init=await d.tick(3)
 assert.equal(init.mode,'walk')
 assert.equal((await mapState()).scope,'near')
 await p.screenshot({path:dir+'start.jpg',quality:91})
 await d.look(-117,92)
 await d.tick(4)
 await wheel(-180)
 assert((await mapState()).scale>2.22)
 await pick(-3,-6)
 await wheel(120)
 await pick(4,-5)
 await p.screenshot({path:dir+'local.jpg',quality:91})
 await pick(-16,-2,'right')
 await click('#mapRange')
 await d.tick(2)
 assert.equal((await mapState()).scope,'both')
 await p.screenshot({path:dir+'overview.jpg',quality:91})
 await click('#mapRange')
 await d.tick(2)
 assert.equal((await mapState()).scope,'near')
 await click('#landscapeStops')
 await p.screenshot({path:dir+'menu.jpg',quality:91})
 const names=await p.locator('#localMenu button').evaluateAll(bs=>bs.map(b=>b.dataset.land))
 for(const name of ['KNOLL','METALTREE','TERRACE','T','LAKERD','ARCADE','C7','DINING','FMIRROR','GROVE','FSTAIRS'])assert(names.includes(name),name)
 let prev=point(await d.tick(2))
 for(const [i,id]of names.entries()){
  if(i)await d.click('#landscapeStops')
  await d.click('[data-land="'+id+'"]')
  const s=await d.tick(2)
  assert.equal(s.mode,'walk')
  assert.equal(+s.layer,0)
  assert(metres(prev,point(s))>1,id)
  prev=point(s)
  out.stops.push({id,position:prev,eye:s.camera.split(',').map(Number),yaw:+s.heading,pitch:+s.pitch})
  if(['TERRACE','T','LAKERD','ARCADE','C7','DINING','FMIRROR','FSTAIRS','KNOLL'].includes(id))await d.store(dir+id+'.jpg')
 }
 assert.equal(d.requests.length+d.errors.length,0)
 console.log(out.stops.length+' starting points, click errors (m)',out.picks.map(p=>p.miss))
}finally{
 writeFileSync('checks/minimap.json',JSON.stringify(out,null,2))
 await d.close()
}
