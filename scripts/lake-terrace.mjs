// C5 and C7 lake stairs, estimated from the campus views listed in
// sources/lake-terrace.json. The photographs constrain the general layout.
// Riser heights and the tie-in to the existing path are model estimates.
import {terrain} from '../viewer/kernel.js'
import {project,grid} from './plan.mjs'
import {meta,group,plane,tone,mix,face} from './mesh.mjs'
import {keys} from './surfaces.mjs'
import {tools} from './barrier-parts.mjs'
import {omitStairFromScatter} from './court-steps.mjs'

const reference='sources/lake-terrace.json'
const {hypot,cos,sin,PI,min,max,abs}=Math
const g=grid.M,angle=g.a*PI/180,c=cos(angle),s=sin(angle)
const xy=(u,v)=>project('M',u,v)
const uv=(x,z)=>[g.u+((x-g.x)*c+(z-g.z)*s)/g.k,g.v+((z-g.z)*c-(x-g.x)*s)/g.k]
const tie=terrain.terrace_join
const profile={deck:.19,rise:.09,risers:4,rail:1.07}
const high=profile.deck+profile.rise*profile.risers
const sites=[
 {id:'C5',u:515.3,v:925,front:918.9,heel:923.5,crest:926,west:509.8,east:520.8,left:508,right:522.6},
 {id:'C7',u:620.3,v:907,front:898.9,heel:903.5,crest:906,west:614.8,east:625.8,left:613,right:627.6}
].map(q=>({...profile,...q,
 join:(q.id==='C5'?[q.left,515,q.right]:[q.left,q.right]).map(u=>[u,tie(u)])}))

// The GLB and the walking camera use the same profile. Only physical
// treads are emitted on the four risers.
export const terraceHeight=terrain.terrace_height

// x,z and footprint radii are world metres, not reference-image coordinates.
export function nearTerrace(x,z,r=0){
 const [u,v]=uv(x,z),d=(r+.11)/g.k
 for(const m of sites)if(u>=m.left-d&&u<=m.right+d&&v>=m.front-d&&v<=tie(u)+d)return true
 return false
}

// Keep separate outlines for the rendered water and the walker's water
// exclusion. The C7 apron spans the original bank. On C5 alone the raised
// bank would emerge through the steps, so the terrain needs a shallow cut.
export function terraceWater(pts,kind='walk'){
 for(const m of sites)pts=shore(pts,m,kind)
 return pts
}
function shore(pts,m,kind){
 const a=pts.map(p=>uv(...p))
 const find=(axis,value)=>{
  const i=a.findIndex(([u,v],j)=>v>m.front&&abs(u-m.u)<26&&a[j+1]&&
   (axis? v<value&&a[j+1][1]>=value : u>value&&a[j+1][0]<=value))
  if(i<0)throw Error('Missing '+m.id+' shore intersection')
  const t=(value-a[i][axis])/(a[i+1][axis]-a[i][axis])
  return [i,a[i].map((x,j)=>mix(x,a[i+1][j],t))]
 }
 const [i,R]=find(0,m.right),[j,L]=find(0,m.left)
 if(i>j||R[1]<=m.heel||L[1]<=m.heel)throw Error(m.id+' shore profile changed')
 let part
 if(kind==='terrain'){
  if(m.id==='C7'){
   if([R,...a.slice(i+1,j+1),L].some(p=>p[1]<m.crest))throw Error('C7 bank intersects stair')
   return pts
  }
  const cut=925.31,[k,Q]=find(1,cut)
  if(!(i<k&&k<j&&L[1]>cut))throw Error('C5 shore profile changed')
  part=[R,[m.right,cut],Q,...a.slice(k+1,j+1),L]
 }else{
  part=[R,[m.right,m.heel],[m.east,m.heel],[m.east,m.front],[m.west,m.front],[m.west,m.heel],[m.left,m.heel],L]
 }
 return [...pts.slice(0,i+1),...part.map(t=>xy(...t)),...pts.slice(j+1)]
}

// All geometry below is in metres, relative to the centre of the lake edge.
function frame(m){
 const centre=m.u,plan=(x,z)=>xy(centre+x/g.k,m.front+z/g.k)
 const F=tools((x,h,z)=>{const [u,v]=plan(x,z);return [u,h,v]})
 const platform=(m.east-m.west)*g.k/2,apron=(m.right-m.left)*g.k/2
 const depth=(m.heel-m.front)*g.k,top=(m.crest-m.front)*g.k
 const path=x=>(tie(centre+x/g.k)-m.front)*g.k
 return {m,centre,plan,F,platform,apron,depth,top,path}
}
const steel=keys.indexOf('Steel'),glazing=keys.indexOf('Skylight'),stone=keys.indexOf('CastStone')
const steelBlue=0xa7b5bb,dark=0x415059
function guard({plan,m},x,z,u,v){
 const r=.037,a=min(x,u)-r,b=min(z,v)-r,c=max(x,u)+r,d=max(z,v)+r
 const q={id:m.id,feature:'lake-terrace',estimated:true,pts:[[a,b],[c,b],[c,d],[a,d]].map(p=>plan(...p))}
 meta.obstacles.push(q)
 omitStairFromScatter(q)
}

// Clip by the perpendicular bisectors of the neighbouring seeds. The end
// stones are cut to the actual shoreline stair and path edges. These are
// convex polygons with shallow joints, not a photograph or a tiled floor.
function clip(poly,distance){
 const out=[]
 for(let j=0;j<poly.length;j++){
  const p=poly[j],q=poly[(j+1)%poly.length],a=distance(...p),b=distance(...q)
  if(a>=0)out.push(p)
  if(a*b<0)out.push(p.map((c,k)=>mix(c,q[k],a/(a-b))))
 }
 return out
}
function paving({F,depth,path,m},boundary,height,seed){
 if(m.id==='C7')seed+=947
 const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const x0=min(...boundary.map(q=>q[0])),x1=max(...boundary.map(q=>q[0]))
 const z0=min(...boundary.map(q=>q[1]))
 const rowLength=Math.round((x1-x0)/.46),seeds=[]
 for(let i=0;i<rowLength;i++){
  const x=x0+(x1-x0)*(i+.5)/rowLength
  const end=z0===0?depth:path(x),n=max(1,Math.round((end-z0)/.44))
  for(let j=0;j<n;j++)seeds.push([x+(noise()-.5)*.28,z0+(j+.5+(noise()-.5)*.52)*(end-z0)/n])
 }
 const mat=keys.indexOf('Limestone'),tints=[0xe3dce7,0xe0dbe5,0xd9dbe8,0xebe5ed,0xe6dde6]
 for(const p of seeds){
  let cell=boundary
  for(const q of seeds){
   const x=q[0]-p[0],z=q[1]-p[1]
   if(q===p||hypot(x,z)>1.68)continue
   cell=clip(cell,(a,b)=>x*((p[0]+q[0])*.5-a)+z*((p[1]+q[1])*.5-b))
  }
  if(cell.length<3)throw Error('Invalid terrace slab')
  const [u,v]=[0,1].map(k=>cell.reduce((s,q)=>s+q[k],0)/cell.length)
  const inner=cell.map(([x,z])=>[mix(x,u,.016),mix(z,v,.016)])
  const high=cell.map(([x,z])=>[mix(x,u,.032),mix(z,v,.032)])
  const color=tints[Math.floor(noise()*tints.length)]
  // Reuse the granular centres of the authored stone map. The rectangular
  // mortar lines of that map never cross the true polygon joints here.
  const a=(Math.floor(noise()*8)+.5)/8,b=(Math.floor(noise()*16)+.5)/16
  const d=.37/max(...cell.map(([x,z])=>hypot(x-u,z-v)))
  const texture=([x,z])=>[a+(x-u)*d/8,b+(z-v)*d/16]
  const tile=([x,z],lift=0)=>[x,height(x,z)+lift,z]
  const middle=tile([u,v])
  for(let i=0;i<cell.length;i++){
   const j=(i+1)%cell.length
   F.quad(tile(cell[i],-.006),tile(cell[j],-.006),tile(inner[j],-.006),tile(inner[i],-.006),0x797275)
   F.quad(tile(inner[i],-.006),tile(inner[j],-.006),tile(high[j]),tile(high[i]),tone(color,.68))
   const points=[[u,v],high[i],high[j]]
   face(F.at(...middle),F.at(...tile(high[i])),F.at(...tile(high[j])),color,null,{mat,uv:points.map(texture)})
  }
 }
 return seeds.length
}
function slabAndStairs(site,level){
 const {m,centre,plan,F,platform,apron,depth,top,path}=site
 const y=level+m.deck,h=level+high,w=platform,d=depth
 // A shallow shadow under the overhanging edge follows the side view.
 F.box(-w+.165, .16,w-.165,d+.16,level-.27,y-.133,0x889587,stone)
 F.box(-w,0,w,d,y-.136,y-.008,0xecf5ff,stone,false)
 F.quad([-w,y-.136,0],[w,y-.136,0],[w,y-.136,d],[-w,y-.136,d],0x747f80)
 // The cap is flush with the outside ring of the paving.
 F.quad([-w,y-.009,0],[-w,y,0],[w,y,0],[w,y-.009,0],0xd7c1bc)
 for(const x of [-w,w])F.quad([x,y-.009,0],[x,y,0],[x,y,d],[x,y-.009,d],0xc8baba)
 F.quad([-w,y-.009,d],[-w,y+.001,d],[w,y+.001,d],[w,y-.009,d],0x6f6664)
 const lower=paving(site,[[-w,0],[-w,d],[w,d],[w,0]],()=>y,19396)
 // Visible tread and riser faces only. There is no ramp beneath the steps.
 const runner=(top-d)/m.risers
 for(let j=0;j<m.risers;j++){
  const a=d+j*runner,b=a+runner,H=y+(j+1)*m.rise
  const n=6+(j&1)
  for(let i=0;i<n;i++){
   const l=mix(-apron,apron,i/n),r=mix(-apron,apron,(i+1)/n)
   const col=tone(0xd1e2ef,.97+.024*sin(3.17*j+2.31*i))
   F.quad([l,H-m.rise,a],[l,H-.014,a],[r,H-.014,a],[r,H-m.rise,a],tone(col,.83),stone)
   F.quad([l,H-.014,a],[l,H,a],[r,H,a],[r,H-.014,a],0x7b8183)
   F.quad([l,H,a],[l,H,b],[r,H,b],[r,H,a],col,stone)
   if(i>0)F.quad([l-.003,H+.002,a],[l-.003,H+.002,b],[l+.003,H+.002,b],[l+.003,H+.002,a],0x5d5754)
   for(const z of [a+.037,a+.058])F.quad([l,H+.002,z],[l,H+.002,z+.005],[r,H+.002,z+.005],[r,H+.002,z],0x666e70)
  }
  for(const x of [-apron,apron])F.quad([x,level-.06,a],[x,level-.06,b],[x,H,b],[x,H,a],0xc2c4c0,stone)
 }
 // Short returns beside the flight close the gap between the platform
 // and the earth. Keep the masonry beneath the glass at the water's edge.
 for(const e of [-1,1]){
  const x=e*apron,t=e*w
  F.quad([t,level-.07,d],[t,y,d],[x,y,d],[x,level-.07,d],0xc2d1ca,stone)
  F.quad([x,level-.09,top],[x,h,top],[x,plane(...plan(x,path(x)))+.045,path(x)],[x,level-.09,path(x)],0xd5d9db,stone)
 }
 const ends=m.join.map(([u])=>(u-centre)*g.k)
 const finish=(x,z)=>terraceHeight(centre+x/g.k,m.front+min(z,path(x))/g.k,plane(...plan(x,z)),level)
 const upper=paving(site,[[-apron,top],...ends.map(x=>[x,path(x)]),[apron,top]],finish,70041)
 // A small finished lip covers the 20 mm difference to the old footpath.
 const lip=(x,y)=>[x,plane(...plan(x,path(x)))+y,path(x)]
 for(let i=1;i<ends.length;i++){
  const a=ends[i-1],b=ends[i]
  F.quad(lip(a,-.022),lip(b,-.022),lip(b,.044),lip(a,.044),0xb8aea4)
 }
 F.quad([-apron,h-.01,top],[-apron,h,top],[apron,h,top],[apron,h-.01,top],0x7b736f)
 return {lower,upper}
}

// One transparent sheet per span. Paired uprights, two clamp buttons at
// each pane edge and a continuous round handrail are visible in DSC_5334-1.
function railing(site,level){
 const {m,F,platform,apron,depth,top}=site
 const present=new Set()
 let panes=0
 const low=level+m.deck
 function bay(a,b,count){
  const [x,z,h]=a,[u,v,k]=b
  const l=hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l
  const at=(t,offset=0,across=0)=>[x+dx*t-dz*across,mix(h,k,t/l)+offset,z+dz*t+dx*across]
  const rail=(start,end,r,mat,color,n=8)=>F.tube(start,end,r,color,mat,n)
  rail(at(-.012,m.rail),at(l+.012,m.rail),.026,steel,steelBlue,12)
  // Keep a narrow space between neighbouring sheets and pairs of posts.
  function upright(t){
   const [px,H,pz]=at(t),id=px.toFixed(4)+'|'+pz.toFixed(4)
   if(present.has(id))return
   present.add(id)
   const from=H+(abs(pz-depth)<.0005&&abs(px)>platform-.06?m.rise:0)
   F.column(px,pz,.074,.074,from-.002,from+.012,dark,steel)
   F.column(px,pz,.037,.037,from+.009,H+m.rail-.02,0x8396a2,steel)
   F.column(px,pz,.054,.054,H+m.rail-.04,H+m.rail-.018,steelBlue,steel)
  }
  guard(site,x,z,u,v)
  for(let i=0;i<count;i++){
   const t=i*l/count+(i?.091:0),r=(i+1)*l/count-(i+1<count?.091:0)
   upright(t);upright(r)
   const start=t+.025,end=r-.025
   const lower=(h!==k||z===depth&&v===depth)?.149:.064,upper=m.rail-.096
   F.quad(at(start,lower),at(start,upper),at(end,upper),at(end,lower),0x8bc9ba,glazing)
   panes++
   for(const d of [lower,upper])rail(at(start,d),at(end,d),.0034,0,0x62847c,5)
   for(const [p,side] of [[start,1],[end,-1]]){
    rail(at(p,lower),at(p,upper),.003,0,0x648b83,5)
    for(const y of [lower+.068,upper-.068]){
     const mid=p+side*.024
     F.beam(at(p-side*.014,y),at(mid,y),.018,dark,steel)
     rail(at(mid,y,-.015),at(mid,y,.015),.017,steel,steelBlue)
     rail(at(mid,y,-.017),at(mid,y,.017),.006,0,dark,6)
    }
   }
  }
 }
 const w=platform-.096,W=apron-.087,front=.093
 bay([-w,front,low],[w,front,low],3)
 for(const e of [-1,1]){
  bay([e*w,front,low],[e*w,depth,low],2)
  bay([e*w,depth,low],[e*W,depth,low],1)
  bay([e*W,depth,low],[e*W,top,level+high],1)
 }
 return {panes,posts:present.size}
}

export function lakeTerrace(){
 const level=meta.lakeLevels[1]
 if(glazing<0||!Number.isFinite(level))throw Error('Missing lake level or glazing')
 meta.lakeTerraces=sites.map(m=>{
  group('South_lake_'+m.id+'_terrace',0,{reference,estimated:true})
  const site=frame(m),blocks=slabAndStairs(site,level),rail=railing(site,level)
  const [x,z]=xy(m.u,m.v)
  return {...m,x,z,cos:c,sin:s,reference,estimated:true,level,blocks,...rail,
   landing:level+m.deck,upper:level+high}
 })
 meta.lakeTerrace=meta.lakeTerraces[0]
}
