// Drive real, offline Chrome via the same UI as a visitor. Pin requestAnimationFrame
// deltas rather than wall-clock time so encoding time cannot change the walk.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {mkdirSync,writeFileSync} from 'node:fs'
export async function drive(width,height,fps=30,start='',entry='dist/index.html'){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling','--enable-unsafe-swiftshader']})
 const page=await browser.newPage({viewport:{width,height},offline:true,deviceScaleFactor:1})
 const errors=[],requests=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,460))})
 page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
 await page.addInitScript(()=>{
  const raf=window.requestAnimationFrame.bind(window)
  const queue=[]
  window.requestAnimationFrame=f=>window.pausedByDriver?(queue.push(f),-queue.length):raf(f)
  window.nextVisual=(dt,snap)=>{
    window.testNow??=performance.now()
    window.testNow+=dt
    let todos=queue.splice(0)
    for(let k of todos)k(window.testNow)
    const view=document.getElementById('view')
    const canvas=view.querySelector('canvas')
    const state={...view.dataset}
    if(snap)state.data=canvas.toDataURL('image/jpeg',.95).split(',')[1]
    return state
  }
  window.deliveryPaused=()=>queue.length>0
 })
 try{
  await page.goto(pathToFileURL(entry).href+start,{timeout:65000})
  await page.waitForFunction(()=>window.nsuReady,null,{timeout:62000})
  await page.evaluate(()=>window.pausedByDriver=true)
  await page.waitForFunction(()=>window.deliveryPaused(),null,{polling:30,timeout:3000})
 }catch(e){console.log(errors);await browser.close();throw e}
 const key=s=>page.keyboard.press(s)
 const down=async(...keys)=>{for(let k of keys)await page.keyboard.down(k)}
 const up=async(...keys)=>{for(let k of keys)await page.keyboard.up(k)}
 const click=sel=>page.evaluate(q=>{
  const b=document.querySelector(q)
  if(!b)throw new Error(q)
  b.click()
 },sel)
 const next=async(snap=false,dt=1000/fps)=>page.evaluate(([d,s])=>window.nextVisual(d,s),[dt,snap])
 const jump=async(id,hide=true)=>{
  await key('g')
  const k=await page.evaluate(id=>{
   const scans=JSON.parse(document.querySelector('#stations').textContent).scans
   const p=scans.find(s=>s.id===id)
   if(!p)throw new Error(id)
   const index=p.aim?1:p.confidence==='同类建筑'?2:0
   document.querySelectorAll('#journey nav button')[index].click()
   document.querySelector('[data-shot="'+id+'"]').click()
   return document.body.classList.contains('clear')
  },id)
  if(k!==hide)await key('h')
  for(let i=0;i<120;i++){
   const e=await next(false)
   if(e.real===id&&e.layer==='1.000'){await page.waitForTimeout(67);return await next(false)}
   await page.waitForTimeout(24)
  }
  throw new Error('Image not ready '+id+' '+JSON.stringify(errors))
 }
 const look=async(dx,dy)=>{
  const x=width/2-dx*.5,y=height/2-dy*.5
  await page.mouse.move(x,y);await page.mouse.down()
  await page.mouse.move(x+dx,y+dy)
  await page.mouse.up()
 }
 const store=async(file)=>{
  const {data,...e}=await next(true)
  writeFileSync(file,Buffer.from(data,'base64'))
  return e
 }
 const close=async()=>await browser.close()
 const tick=async(n)=>{let st;for(let j=0;j<n;j++)st=await next(false);return st}
 return {page,width,height,fps,errors,requests,click,key,down,up,next,tick,jump,look,store,close}
}
