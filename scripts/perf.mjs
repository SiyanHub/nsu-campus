// Local render timing with an ordinary rAF clock and no screenshots between frames.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {writeFileSync,mkdirSync} from 'node:fs'
const [key='free',width=1600,height=900,engine='chrome',entry='dist/index.html',seconds=3.8]=process.argv.slice(2)
const b=await chromium.launch({channel:engine,headless:true,args:['--disable-background-timer-throttling','--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:+width,height:+height},deviceScaleFactor:1,offline:true})
const issues=[],requests=[];p.on('pageerror',e=>issues.push(e.message))
p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,430))})
p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
try{
 const t=Date.now()
 await p.goto(pathToFileURL(entry).href,{timeout:100000})
 await p.waitForFunction(()=>window.nsuReady,null,{timeout:78000})
 const start=Date.now()-t
 const adapter=await p.evaluate(()=>{const gl=document.querySelector('#view canvas').getContext('webgl2');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)})
 const data={width:+width,height:+height,engine,headless:true,adapter,loadMs:start,samples:[],issues,requests}
 console.log(engine,adapter,start)
 for(let [name,start,move,sprint=false] of [['knoll','FREE-KNOLL','ArrowRight'],['shade','FREE-GARDEN','w'],['turn','FREE-GARDEN','ArrowRight'],['lane','FREE-GROVE','ArrowRight'],['north','FREE-T','ArrowLeft'],['main','FREE-N','w'],['school','FREE-HALLWAY','w',true],['pine','FREE-PINES','ArrowRight'],['stairs','FREE-FSTAIRS','w',true],['fence','FREE-WESTGATE','w',true]]){
  await p.evaluate(k=>location.hash=k,start)
  await p.waitForTimeout(520)
  if(sprint)await p.keyboard.down('Shift')
  await p.keyboard.down(move)
  const sample=await p.evaluate(n=>new Promise((resolve,reject)=>{
    const view=document.querySelector('#view'),canvas=view.querySelector('canvas')
    let frames=[],t0,prev=-1,first,x,z,st=view.dataset.frame
    function step(now){
     const d=view.dataset
     if(prev>=0){
      if(st!==d.frame){frames.push(now-prev);prev=now;st=d.frame}
     }else{prev=now;t0=now;x=+d.east;z=+d.north;first=Number(st)}
     if(now-t0>n*1000+2200&&frames.length<4){reject(Error('未检测到连续移动帧 '+location.hash));return}
     if(now-t0<n*1000||frames.length<4){requestAnimationFrame(step);return}
     const delta=frames.slice(2).sort((a,b)=>a-b)
     const quant=p=>Number(delta[Math.floor((delta.length-1)*p)].toFixed(1))
     resolve({elapsedMs:Math.round(now-t0),frames:Number(st)-first,fps:+(frames.length*1000/(now-t0)).toFixed(1),p50:quant(.5),p90:quant(.9),p99:quant(.99),max:quant(1),travel:+Math.hypot(d.east-x,d.north-z).toFixed(3),buffer:[canvas.width,canvas.height],over50:delta.filter(t=>t>50).length,over33:delta.filter(t=>t>33.4).length,calls:+d.draw.split(',')[0],triangles:+d.draw.split(',')[1],mode:d.mode,layer:d.layer})
    }
    requestAnimationFrame(step)
  }),+seconds)
  await p.keyboard.up(move)
  if(sprint)await p.keyboard.up('Shift')
  console.log(name,sample.fps,sample.p50,sample.p90,sample.max,sample.travel,sample.buffer,sample.triangles)
  data.samples.push({name,...sample})
 }
 mkdirSync('checks',{recursive:true})
 writeFileSync('checks/timing-'+key+'.json',JSON.stringify(data,null,2))
 if(issues.length||requests.length)throw Error(JSON.stringify({issues,requests}).slice(0,620))
}finally{await b.close()}
