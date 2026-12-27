// Branching trees in metre units, with shared glTF meshes per growth habit.
// Leaves use alpha-tested EZ Tree branch maps. No campus photos are draped on the geometry.
import {Vector3 as Vec} from 'three'
import {limewash} from './limewash.mjs'
import {readFileSync} from 'node:fs'
import {group,face,tone,meta,plane,rand,PI,cos,sin,min,max} from './mesh.mjs'
const groves=new Map()
export const foliage=[]
const up=new Vec(0,1,0),xAxis=new Vec(1,0,0)
const radial=(ang,l,h=0)=>new Vec(cos(ang)*l,h,sin(ang)*l)
const between=(v,w,t)=>v.clone().lerp(w,t)
const nxyz=v=>v.normalize().toArray()
const at=(a,v,b)=>a.clone().addScaledVector(v,b)
let pruning=false,seed=75017
const draw=()=>pruning?((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296):rand()
const r=(a=0,b=1)=>a+(b-a)*draw()
let captured=[]
const habits={BankTopiary:[.93,1.86,14],LeanPine:[4.24,17,15],BankPine:[4.24,17,15],BankShade:[2.55,6.97,13],BankWillow:[3.78,8.21,14],Sapling:[1.37,3.97,13],GateTree:[8.8,14.3,14],Canopy:[3.72,9.1,13],Grove:[3.6,9.1,14],Crown:[3.82,8.6,13],WestPlum:[3.82,8.6,13],WestCypress:[2.65,11.2,14],Ginkgo:[3.53,9.4,16],Cedar:[2.65,11.2,15],Willow:[3.96,9,14],Shrub:[1,.96,13],Hedge:[1,1.35,14]}
export function plant(name,x,z,radius,height,yaw=r(0,6.283),sx=1){
 const [R,H]=habits[name],s=radius/R
 if(!groves.has(name))groves.set(name,[])
 groves.get(name).push({translation:[x,plane(x,z)-.03,z],scale:[s*sx,height/H,s],rotation:[0,sin(yaw/2),0,cos(yaw/2)]})
 foliage.push([x,z,radius,height])
}
function stem(a,b,r1,r2,n){
 const dir=b.clone().sub(a).normalize()
 const dx=new Vec().crossVectors(dir,absDot(dir,up)>.9?xAxis:up).normalize(),dz=new Vec().crossVectors(dir,dx)
 const ring=t=>dx.clone().multiplyScalar(cos(t)).addScaledVector(dz,sin(t))
 if(a.y<2.7&&b.y>a.y+.1&&r1>.034)captured.push({a,b,r1,r2,n,ring})
 for(let i=0;i<n;i++){
 const u=ring(i*2*PI/n),v=ring((i+1)*2*PI/n),uv=[[i/n,-a.y*.5],[(i+1)/n,-a.y*.5],[(i+1)/n,-b.y*.5],[i/n,-b.y*.5]]
 face(at(a,u,r1).toArray(),at(a,v,r1).toArray(),at(b,v,r2).toArray(),0xe1dfe3,at(b,u,r2).toArray(),{mat:12,norm:[u,v,v,u].map(q=>q.toArray()),uv})
 }
}
const absDot=(a,b)=>Math.abs(a.dot(b))
const leafUV=[[0,.94],[1,.94],[1,0],[0,0]]
let type,R,H,tex,variant
function sprig(center,ang,tilt,l,light=1,spread=1){
 const direction=radial(ang,cos(tilt),sin(tilt)),side=radial(ang+PI*.5,1)
 const bitangent=direction.clone().cross(side)
 const twist=r(-1.5,1.5)
 const width=side.multiplyScalar(cos(twist)).addScaledVector(bitangent,sin(twist))
 const w=l*r(.4,.55)*spread
 const a=at(center,direction,-.11*l),b=at(center,direction,l)
 const pts=[at(a,width,-w),at(a,width,w),at(b,width,w),at(b,width,-w)]
 // Smooth normals over the canopy envelope instead of the individual planes.
 const normal=pts.map(q=>nxyz(new Vec(q.x/R*.64,q.y/H*1.22+.12,q.z/R*.64)))
 const lum=max(.31,min(1,light*(.42+.40*b.y/H+.22*Math.hypot(b.x,b.z)/R+r(-.09,.13))))
 const shade=tone(variant,lum),dark=tone(shade,.77)
 face(pts[0].toArray(),pts[1].toArray(),pts[2].toArray(),shade,pts[3].toArray(),{mat:tex,uv:leafUV,norm:normal,tints:[dark,dark,shade,shade]})
}
function canopy(raised=false){
 const willow=type==='Willow',tight=type==='Ginkgo',crown=type==='Crown'||type==='WestPlum'
 const trunk=[new Vec(0,-.16,0)]
 for(let i=1;i<=9;i++){
 const v=trunk.at(-1).clone().add(radial(r(0,6.28),r(.027,.147),.81))
 stem(trunk.at(-1),v,[.315,.213,.195,.169,.146,.12,.109,.074,.051][i-1],[.213,.195,.169,.146,.12,.109,.074,.051,.022][i-1],i<4?9:5)
 trunk.push(v)
 }
 const count=willow?17:17
 for(let j=0;j<count;j++){
 const t=j/(count-1),w=j*2.396+r(-.37,.37)
 const u=raised?(willow?4.84+3.45*t:5.45+2.84*t):2.7+5.59*t,q=Math.floor(u)
 const start=between(trunk[q],trunk[q+1],u-q)
 const breadth=R*(.66+.21*sin(t*PI)-.62*t*t)*r(.85,1.12)*(tight?.78:1)
 const height=(crown?1.65:2.26)+t*.25+r(-.6,.65)
 const mid=start.clone().add(radial(w+r(-.28,.28),breadth*.43,height*.39))
 const end=start.clone().add(radial(w,breadth,height*.78))
 stem(start,mid,.099-.063*t,.059-.031*t,5);stem(mid,end,.059-.031*t,.013,4)
 for(let k=0;k<6;k++){
 const offset=k/6,angle=w+(k%2?1:-1)*r(.55,1.5)
 const a=between(mid,end,offset)
 const b=a.clone().add(radial(angle,r(.31,.89),r(.34,1.19)))
 stem(a,b,.028,.008,3)
 if(willow){
 const h=raised?max(.15,min(r(1.2,3.24),b.y-4.74)):r(1.2,3.24)
 let last=b
 for(let s=0;s<6;s++){
 const v=b.clone().add(radial(angle,.64*(1-Math.exp(-s*.94)),-s*h/5))
 if(s>0&&s<=3)stem(last,v,.008,.004,3)
 const len=n=>raised?min(n,max(.18,(v.y-3.78)*.93)):n
 sprig(v,angle+r(-1,1),r(-1.75,-.98),len(r(.95,1.5)),1.03,.83)
 sprig(v,angle+r(-.9,.9),r(-1.66,-1.02),len(r(.76,1.36)),1.09,.77);last=v
 }
 }else{
 const total=tex===14?14:tight?12:9
 for(let s=0;s<total;s++){
 const angle2=angle+2.399*s+r(-.4,.4)
 const tilt=r(raised?-.21:-.69,1.47)
 const d=between(a,b,r(.26,1.05))
 sprig(d,angle2,tilt,r(.86,1.46)*(crown?1.04:1),1.03)
 }
 }
 }
 }
}
// The entrance photograph sees the underside of a large, asymmetric tree.
 // Branch clusters have their own small leaf sprays instead of enlarging an
 // entire sapling (which gives unnaturally large leaves at pedestrian scale).
function overhang(){
 const hub=[new Vec(0,-.19,0),new Vec(.154,1.21,-.022),new Vec(.42,2.54,-.04),new Vec(.38,3.39,.06),new Vec(.66,4.46,.18)]
 for(let i=1;i<hub.length;i++)stem(hub[i-1],hub[i],.54-i*.054,.495-i*.055,11)
 const e=(u,y,v)=>new Vec(u*.9823-v*.1874,y,u*.1874+v*.9823)
 const v=[[13.6,8.8,-5.34],[10.4,8,-2.1],[6.34,6.48,.4],[6.78,8.16,4.38],[3.39,9.2,6.69],[-1.65,9.53,6.42],[-4.6,8.91,4.44],[-6.85,8.12,1],[-4.57,7.8,-3.8],[-.18,9.12,-5.66],[4.45,8.46,-5.1],[2.1,12.15,-2.8],[3.52,11.6,.7],[.5,12.74,2.2],[-3.1,11.72,1.7],[-2.2,12.3,-1.7],[8.6,11.1,-2.4]]
 for(let j=0;j<v.length;j++){
  const tip=e(...v[j]),s=hub[j<3?2:j<10?3:4],angle=Math.atan2(tip.z,tip.x)
  const mid=between(s,tip,.41).add(radial(angle+1.57,r(-.69,.65),r(0,1.33)))
  const tail=between(mid,tip,.52).add(radial(angle-1.57,r(.34,.78),r(-.32,.58)))
  stem(s,mid,j<3?.229:.166,.107,8);stem(mid,tail,.109,.068,6);stem(tail,tip,.069,.026,5)
  const times=j<3?14:10
  for(let k=0;k<times;k++){
   const f=.25+.75*k/times
   const origin=f>.5?between(tail,tip,2*f-1):between(mid,tail,f*2)
   const yaw=angle+(k%2?-1:1)*r(.59,1.93)
   const a=origin.clone().add(radial(yaw,r(.27,1.22),r(-.66,.71)))
   const b=a.clone().add(radial(yaw+r(-.83,.83),r(.41,1.26),r(-.49,1.20)))
   stem(origin,a,.052,.029,5);stem(a,b,.029,.01,4)
   for(let q=0;q<5;q++){
    const shoot=between(a,b,q/4),turn=yaw+2.4*q+r(-.34,.34)
    const d=shoot.clone().add(radial(turn,r(.47,1.01),r(-.77,1.02)))
    stem(shoot,d,.013,.004,3)
    for(let m=0;m<9;m++)sprig(between(shoot,d,r(.26,1.1)),turn+2.39*m,r(-1.2,1.17),r(.63,1.12),1.26,.92)
   }
  }
 }
}
// Closely spaced, ascending sprays form the pointed silhouette in the
// southern planting bed of the west gate. The botanical species is unknown.
function cypress(){
 stem(new Vec(0,-.13,0),new Vec(0,H,0),.24,.011,9)
 for(let i=0;i<21;i++){
  const t=i/20,h=1.31+t*9.18,rad=R*(.91-.829*t**1.59)
  const n=i<16?8:6
  for(let j=0;j<n;j++){
   const angle=2*PI*j/n+i*2.41+r(-.174,.174)
   const tip=radial(angle,rad*r(.84,1.071),h+r(.29,.93)*(1-.52*t))
   const start=new Vec(0,h,0)
   stem(start,tip,.051-.034*t,.007,4)
   for(let k=0;k<10;k++){
    const side=k%2?1:-1
    sprig(between(start,tip,.26+.076*k),angle+side*r(.3,.86),
     r(.39,1.38),r(.723,1.26)*(1-.514*t**2.3),1.21,.94)
   }
  }
 }
}

// Leaning conifers at the north bank. After the first few metres the
// main trunk recovers towards the light, rather than tilting the crown.
function bankPine(){
 const lean=type==='LeanPine'?.208:.033
 const pivot=y=>{
  const t=Math.max(0,y-4.2)
  return new Vec(lean*(Math.min(y,4.2)+1.59*(1-Math.exp(-t*.63)))+.052*Math.sin(y*1.28),y,.094*Math.sin(y*.51))
 }
 const heights=[-.18,.18,.83,1.62,2.78,4.04,5.7,7.35,8.8,10.6,12.3,13.88,15.,16.3,H]
 const radius=i=>[.315,.263,.235,.223,.199,.18,.164,.146,.124,.106,.083,.063,.044,.021,.006][i]
 for(let i=1;i<heights.length;i++)stem(pivot(heights[i-1]),pivot(heights[i]),radius(i-1),radius(i),i<5?13:8)
 for(let i=0;i<24;i++){
  const t=i/23,h=3.38+t*12.98,rad=R*(1.-.893*Math.pow(t,1.56))
  const n=i<10?6:5
  for(let j=0;j<n;j++){
   if(i<3&&r()<.24)continue
   const angle=i*2.23+j*2*PI/n+r(-.27,.27),width=rad*r(.73,1.12)
   const start=pivot(h+r(-.132,.13)),drop=r(-.98,-.10)*(1.-t)+.53*t
   const elbow=start.clone().add(radial(angle,width*.48,drop*.47))
   const end=elbow.clone().add(radial(angle+r(-.16,.16),width*.52,drop*.45+.48*t))
   const twig=.046-.027*t
   stem(start,elbow,twig,twig*.58,5)
   stem(elbow,end,twig*.61,.003,4)
   for(let k=0;k<9;k++){
    const s=.08+k*.103,v=s<.5?between(start,elbow,s*2):between(elbow,end,s*2-1)
    const a=angle+(k%2?1:-1)*r(.47,1.27),size=r(.55,1.14)*(1-t*.48)
    const down=Math.max(-.77,-1+(.9*t)+r(-.2,.36))
    const tip=v.clone().add(radial(a,size,Math.max(2.09-v.y,size*down)))
    stem(v,tip,.011,.002,3)
    for(let l=0;l<4;l++){
     const p=between(v,tip,.23+.22*l),slope=Math.max(-.96,down+r(-.47,.86))
     const span=Math.min(r(.5,.88)*(1-t*.32),Math.max(.28,p.y-1.63))
     sprig(p,a+(l%2?1:-1)*r(.27,.87),slope,span,1.13,.92)
    }
   }
  }
 }
}
function bankShade(willow){
 const lean=willow?.106:.067
 const core=(y,spread=0)=>new Vec(lean*y+spread,y,.057*sin(y*1.6))
 const trunk=[-.15,.33,.99,1.85,2.33,3.02,4.75,6.03]
 const radius=willow?[.31,.24,.225,.192,.144,.121,.085,.025]:[.142,.101,.093,.082,.073,.065,.032,.009]
 for(let i=1;i<trunk.length;i++)stem(core(trunk[i-1]),core(trunk[i]),radius[i-1],radius[i],10)
 for(let j=0;j<18;j++){
  const t=j/18,w=j*2.398+r(-.31,.34),toward=willow?.29+.71*Math.max(0,cos(w)):1
  const b=R*(.75+.25*toward)*(1.-.64*t*t)*r(.76,1.05)
  const a=core(1.95+3.83*t)
  const u=a.clone().add(radial(w,b*.41,r(.89,1.31)))
  const v=u.clone().add(radial(w+.118,b*.46,r(.41,1.25)))
  if(willow)v.x+=.65
  stem(a,u,.068-.045*t,.031-.019*t,6)
  stem(u,v,.033-.019*t,.009,5)
  for(let k=0;k<7;k++){
   const c=between(u,v,k/7),turn=w+(k%2?1:-1)*r(.37,1.39)
   const bud=c.clone().add(radial(turn,r(.45,.93),r(-.31,.82)))
   stem(c,bud,.014,.003,4)
   if(willow){
    const drop=min(bud.y-(toward>.55?.76:2.51),r(1.02,3.79)*(.46+.57*toward))
    let prev=bud
    for(let i=0;i<7;i++){
     const p=bud.clone().add(radial(turn,.37*(1.-Math.exp(-.73*i)),-i*drop/7))
     if(i>0&&i<5)stem(prev,p,.007,.002,3)
     sprig(p,turn+r(-1.27,1.29),r(-1.7,-1.09),r(.62,.95),1.29,.63)
     sprig(p,turn+r(-1.52,1.52),r(-1.57,-1.02),r(.53,.79),1.14,.59)
     prev=p
    }
   }else{
    for(let i=0;i<12;i++)sprig(between(c,bud,r(.04,1.14)),turn+i*2.42,r(-.5,1.24),r(.56,1.03),1.22,.94)
   }
  }
 }
}

function cedar(raised=false){
 const a=new Vec(0,-.13,0)
 stem(a,new Vec(0,H,0),.24,.008,9)
 for(let i=raised?3:0;i<13;i++){
 const h=1.38+i*.77,rad=R*(.94-.72*i/12),n=i<7?8:6
 for(let j=0;j<n;j++){
 const angle=2*PI*j/n+i*1.425+r(-.21,.21)
 const start=new Vec(0,h,0),b=radial(angle,rad*r(.8,1.09),h+r(-.57,.12))
 stem(start,b,.052-.0023*i,.008,4)
 for(let k=0;k<14;k++)sprig(between(start,b,.25+.69*k/14),angle+(k%2?1:-1)*r(.43,1.1),r(.04,.9),r(.61,1.27)*(1-.035*i),1.17)
 }
 }
}
// Young deciduous crowns among the irregular mature clumps beside the lakes.
// Branch ends are thin enough to see the roofline through in a pedestrian view.
function youngTree(){
 const root=new Vec(0,-.03,0)
 const tip=new Vec(.063,3.93,.047)
 stem(root,tip,.057,.009,8)
 for(let i=0;i<19;i++){
  const t=i/19,yaw=i*2.4+r(-.18,.26)
  const a=between(root,tip,.37+.55*t)
  const b=a.clone().add(radial(yaw,r(.41,.98)*(1.-.78*t),r(.26,.77)*(1.-.36*t)))
  stem(a,b,.013-.008*t,.003,4)
  for(let k=0;k<3;k++){
   const origin=between(a,b,r(.29,1.06)),dir=yaw+k*2.5
   const c=origin.clone().add(radial(dir,r(.12,.31),r(.09,.26)))
   stem(origin,c,.005,.002,3)
   for(let j=0;j<4;j++)sprig(between(origin,c,r(.09,1.01)),dir+r(-1.67,1.67),r(-.32,1.21),r(.22,.43),1.23,.74)
  }
 }
}
// A clipped crown on a visible short stem, repeatedly seen along the east
// bend of the south lawn. The outside twigs stop at slightly different radii.
function bankTopiary(){
 const fork=new Vec(.018,.73,-.023)
 stem(new Vec(0,-.08,0),fork,.068,.039,7)
 for(let j=0;j<19;j++){
  const theta=j*2.4,angle=r(-.12,.92),radius=.38*cos(angle)
  const knot=new Vec(radius*cos(theta),.79+.42*sin(angle),radius*sin(theta))
  stem(fork,knot,.016,.004,4)
  for(let i=0;i<13;i++){
   const a=theta+r(-.51,.51),k=(i+.05+r(0,.85))/13
   const elev=Math.asin(2*k-1),width=.56*cos(elev)
   const start=new Vec(width*cos(a),1.03+.48*sin(elev),width*sin(a))
   sprig(start,a+r(-.41,.41),elev+.07,r(.27,.37),1.02,1.16)
  }
 }
}
function shrub(){
 for(let i=0;i<26;i++){
 let a=i*2.4,b=radial(a,r(.25,.76),r(.18,.7)*H)
 stem(new Vec(0,-.06,0),b,.018,.005,3)
 for(let j=0;j<12;j++)sprig(at(b,up,r(-.26,.04)),a+r(-1.6,1.6),r(-.55,1.32),r(.35,.69),1.12)
 }
}
export function replaceTrees(inside){
 // Only clear coordinates occupied by vegetation. Lamps and signs also
 // register with the pedestrian collision grid and must stay in that grid.
 const removed=new Set()
 for(const [name,items] of groves){
  groves.set(name,items.filter(({translation:[x,y,z]})=>{
   if(!inside(x,z))return true
   removed.add(x+'|'+z);return false
  }))
 }
 const keep=([x,z])=>!removed.has(x+'|'+z)
 meta.plants=meta.plants.filter(keep)
 meta.crowns=meta.crowns.filter(keep)
 for(let i=foliage.length-1;i>=0;i--)if(!keep(foliage[i]))foliage.splice(i,1)
}
export function treeLibrary(){
 // Tree origins stay fixed. Beside model paths, share a second
 // growth habit with the lowest crown limbs pruned, outside the normal
 // random stream so the rest of the landscape does not change.
 const flagged=JSON.parse(readFileSync('sources/path-pruning.json')).instances
 const clear=new Map(),main=new Map()
 let count=0
 for(const [name,items] of groves){
  const regular=[],higher=[]
  for(const item of items){
   const [x,,z]=item.translation
   const hit=flagged.find(q=>q.name===name&&Math.abs(q.x-x)<.0002&&Math.abs(q.z-z)<.0002)
   if(!hit){regular.push(item);continue}
   count++
   if(hit.sy<.5||name==='Shrub'){
    const [a,b,c]=item.scale,k=min(1,(hit.nearest-.39)/hit.r)
    regular.push({...item,scale:[a*k,b,c*k]})
   }else higher.push(item)
  }
  if(regular.length)main.set(name,regular)
  if(higher.length)clear.set(name,higher)
 }
 if(count!==flagged.length)console.log('Path canopy matches',count,'of',flagged.length)
 meta.trimming={selected:count,raised:Array.from(clear.values()).reduce((n,a)=>n+a.length,0),assumed:true}
 const coats=[]
 for(const [name,instances] of [...main,...clear]){
 captured=[]
 const raised=clear.get(name)===instances
 // Isolate the west entrance forms from the seeded campus-wide stream.
 const local=/^(West|Bank|Lean)/.test(name),savedSeed=seed
 pruning=raised||local
 group('Plant_'+name+(raised?'_trimmed':''),0,{},instances)
 type=name;[R,H,tex]=habits[name]
 variant=({BankTopiary:0xc1e1b1,LeanPine:0xbecbd4,BankPine:0xb6c8d1,BankShade:0xdae9bb,BankWillow:0xf1f7cb,Sapling:0xf8ffdc,GateTree:0xe7f4cb,Canopy:0xedf4ff,Grove:0xf3faff,Crown:0xffefb7,WestPlum:0xb057cb,WestCypress:0xd9edb8,Ginkgo:0xfbdf8a,Cedar:0xbedaff,Willow:0xeaffc2,Hedge:0xddeacc,Shrub:0xe3eab9})[name]
 if(name==='GateTree')overhang()
 else if(name==='Cedar')cedar(raised)
 else if(name==='LeanPine'||name==='BankPine')bankPine()
 else if(name==='BankShade'||name==='BankWillow')bankShade(name==='BankWillow')
 else if(name==='WestCypress')cypress()
 else if(name==='Sapling')youngTree()
 else if(name==='BankTopiary')bankTopiary()
 else if(H<2)shrub()
 else canopy(raised)
 if(!['Shrub','Hedge'].includes(name))coats.push({name,instances,trunks:captured})
 if(local)seed=savedSeed
 }
 pruning=false
 captured=[]
 limewash(coats)
 meta.vegetation=Object.fromEntries(Array.from(groves,([n,f])=>[n,f.length]))
 console.log('Plant instances',meta.vegetation)
}
