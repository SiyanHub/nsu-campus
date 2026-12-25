// Run after the browser build. Start on the path below F12 and use only
// normal keyboard input after loading. Compare the observed camera against
// the exported run and landing elevations, without calling the viewer solver.
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {drive} from './browser-driver.mjs'
import {exportFile} from './release-mode.mjs'
import {collision} from '../viewer/walk.js'

const {min,max,abs,hypot,atan2,cos,sin,PI}=Math
const data=JSON.parse(readFileSync(exportFile('campus.json')))
const g=data.grid.F,a=g.a*PI/180
const seg=data.f12Stairs
assert.ok(seg?.length,'Build the model with F12 stairs first')
const delta=(a,b)=>[b[0]-a[0],b[1]-a[1]]
const offset=(a,d,t)=>[a[0]+t*d[0],a[1]+t*d[1]]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]
const dist=(a,b)=>hypot(...delta(a,b))
// Exercise the red path below the stairs separately with the Rust walker.
// The centreline alone can miss a bench crossing one side of the track.
function checkPromenade(){
 const path=data.promenade?.redPath
 assert.ok(path?.length>2,'Build the F12 promenade first')
 const blocked=collision(data)
 let metres=0,checks=0,sweeps=0
 for(const gap of [0,-.5,.5,-1,1]){
  const track=path.map((p,i)=>{
   const [dx,dz]=delta(path[max(0,i-1)],path[min(i+1,path.length-1)])
   const k=gap/hypot(dx,dz)
   return offset(p,[-dz,dx],k)
  })
  for(const reverse of [false,true]){
   if(reverse)track.reverse()
   let p=track[0]
   for(let i=1;i<track.length;i++){
    const q=track[i],span=dist(p,q),n=max(1,Math.ceil(span/.1))
    const message='F12 promenade obstructed at '+i+' on '+gap+' m track, reverse='+reverse
    assert.ok(blocked.clear(p,q),message)
    const [dx,dz]=delta(p,q)
    for(let j=0;j<n;j++)p=blocked.sweep(...p,dx/n,dz/n)
    assert.ok(dist(p,q)<.001,message)
    sweeps+=n
    if(!gap&&!reverse)metres+=span
   }
   checks++
  }
 }
 return {promenadeMetres:+metres.toFixed(3),promenadeChecks:checks,promenadeSweeps:sweeps}
}
const promenade=checkPromenade()
const length=s=>dist(s.start,s.end)
const line=seg.map(s=>{
 const [x,z]=delta(s.start,s.end),l=length(s)
 assert.ok(l>.01&&s.width>.8)
 return {...s,l,dir:[x/l,z/l]}
})
for(let i=1;i<line.length;i++){
 assert.ok(dist(line[i-1].end,line[i].start)<.004,'Unconnected stair axis')
 assert.ok(abs(line[i].y0-line[i-1].y1)<.004,'Discontinuous stair height')
}
const turn=line.findIndex(s=>dot(s.dir,line[0].dir)<.95)
assert.ok(turn>0,'F12 has an intermediate turn')
const first=line[0],last=line.at(-1)
const begin=offset(first.start,first.dir,-1.52)
const top=offset(last.end,last.dir,-1.12)
const stop=line[turn].start
const [x,z]=delta([g.x,g.z],begin)
const uv=[g.u+(x*cos(a)+z*sin(a))/g.k,g.v+(-x*sin(a)+z*cos(a))/g.k]
const angle=([x,z])=>atan2(x,-z)*180/PI
const tag='#AT-F,'+[...uv,angle(first.dir)-g.a,9,55].map(x=>x.toFixed(5)).join(',')
const run=!process.argv.includes('--slow'),photos=process.argv.includes('--photos')
const d=await drive(photos?1024:384,photos?576:216,30,tag,exportFile('index.html'))
const fmt=n=>+n.toFixed(4)
const samples=[],steps=[],visited=[new Set(),new Set()]
let metres=0,dyMax=0,lateralMax=0,heightError=0,direction=0,state
mkdirSync('checks',{recursive:true})
function measure(s){
 assert.equal(s.mode,'walk','Starting bookmark might be blocked')
 const [x,y,z]=s.camera.split(',').map(Number)
 const pt=[x,z],elevation=y-1.67,heading=+s.heading
 let best={range:Infinity}
 for(const [i,f] of line.entries()){
  const u=dot(delta(f.start,pt),f.dir)
  const t=min(f.l,max(0,u))
  const range=dist(pt,offset(f.start,f.dir,t))
  if(range<best.range)best={i,u,range,expected:f.y0+(f.y1-f.y0)*t/f.l}
 }
 if(best.i>0||best.u>=.015){
  lateralMax=max(lateralMax,best.range)
  heightError=max(heightError,abs(elevation-best.expected))
  visited[direction].add(best.i)
 }
 if(state){
  metres+=dist(state.pt,pt)
  dyMax=max(dyMax,abs(state.elevation-elevation))
 }
 state={pt,elevation,heading}
 samples.push([fmt(x),fmt(y),fmt(z),heading,best.i])
}
async function advance(dt=60){
 measure(await d.next(false,dt))
}
async function checkpoint(name){
 if(photos)measure(await d.store('checks/f12-'+name+'.jpg'))
 const {pt,elevation,heading}=state
 steps.push({name,position:pt,height:fmt(elevation),heading})
 console.log('F12',name,pt,fmt(elevation),heading)
}
async function rotate(dir){
 const error=()=>((angle(dir)-state.heading+540)%360)-180
 const key=error()>0?'ArrowRight':'ArrowLeft'
 await d.down(key)
 for(let i=0;i<16&&abs(error())>.01;i++)await advance(min(60,abs(error())*PI/180/1.55*1000))
 await d.up(key)
 assert.ok(abs(error())<.08,'Unexpected keyboard turn')
}
async function move(dest,dir,back=false){
 const key=back?'s':'w'
 const keys=run?['Shift',key]:[key]
 const gap=()=>dot(delta(state.pt,dest),dir)*(back?-1:1)
 const speed=run?5.45:1.64
 await d.down(...keys)
 let stalled=0
 for(let i=0;i<380&&gap()>.014*speed;i++){
  const before=gap()
  await advance(max(1,min(60,(before/speed-.011)*1000)))
  if(before-gap()<.0005)stalled++
  else stalled=0
  assert.ok(stalled<8,'F12 blocked near '+state.pt+' at height '+fmt(state.elevation))
 }
 await d.up(...keys)
 for(let k=0;k<5;k++)await advance()
 assert.ok(dist(state.pt,dest)<.32,'Missed point '+dest+' by '+fmt(dist(state.pt,dest))+' m')
}
try{
 measure(await d.tick(2))
 assert.ok(dist(state.pt,begin)<.1,'Starting point is not below the first run')
 const y=state.elevation
 await checkpoint('start')
 await move(stop,first.dir)
 await checkpoint('landing')
 await rotate(last.dir)
 await move(top,last.dir)
 await checkpoint('roof')
 const ascent=state.elevation-y
 direction=1
 await move(stop,last.dir,true)
 await checkpoint('return-landing')
 await rotate(first.dir)
 await move(begin,first.dir,true)
 await checkpoint('return')
 const summary={script:'f12-walk',keys:run?'Shift+W, Left, Shift+W, Shift+S, Right, Shift+S':'W, Left, W, S, Right, S',
  frames:samples.length,segments:line.length,ascended:visited[0].size,descended:visited[1].size,
  ...promenade,horizontalMetres:fmt(metres),climbMetres:fmt(ascent),maxVerticalStep:fmt(dyMax),
  maxLateralError:fmt(lateralMax),maxElevationError:fmt(heightError),
  endDistance:fmt(dist(begin,state.pt)),endHeightDelta:fmt(state.elevation-y),
  errors:d.errors,requests:d.requests,steps}
 console.log(JSON.stringify(summary))
 writeFileSync(run?'checks/f12-walk.json':'checks/f12-walk-slow.json',JSON.stringify(summary,null,2))
 assert.equal(visited[0].size,line.length)
 assert.equal(visited[1].size,line.length)
 assert.ok(ascent>8.45&&ascent<9.4)
 assert.ok(lateralMax<.33&&heightError<.04)
 assert.ok(dyMax<.35)
 assert.ok(dist(begin,state.pt)<.25&&abs(y-state.elevation)<.032)
 assert.deepEqual(d.errors,[])
 assert.deepEqual(d.requests,[])
}finally{await d.close()}
