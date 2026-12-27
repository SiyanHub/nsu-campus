// Stepping around the lower pond in 2502 (frames 3249 and 3420) and
// the reverse autumn oblique. Horizontal grid steps are 0.5 m. The
// fixtures, bounds of plant clusters and individual rocks are estimates.
import {group,meta,ground,use,loc,p,g,face,post,box,line,plane,smooth,tone,PI,cos,sin,mix} from './mesh.mjs'
import {project} from './plan.mjs'
// Reprojected from the autumn oblique. Set back from the walking ribbon.
const lights=[[497.3,770.04],[514.21,800.41],[541.38,826.98],[589.75,848.52],[623.64,845.30],[650.16,830.91],[682.27,808.95],[710.49,785.67],[726.95,762.73]]
const path=[[492.84,748.62],[511,797],[553,835],[592,845],[622,843],[665,820],[710,783],[719.48,748.06]]
export function southTrail(){
 const trail=smooth(path,2,false)
 const width=1.23
 meta.southWalk={width,edge:.085,estimated:true,routeIndex:meta.paths.length,lights,lampHeight:4.28}
 line(trail,2*width+.34,0x9f997a,.019)
 line(trail,2*width,0xdbcdb1,.03)
 meta.paths.push([width,trail.map(q=>loc(...q))])
}
export function southLanterns(){
 use('M')
 group('Lake_south_lanterns',0,{estimated:true})
 for(const [u,v] of lights){
  const base=ground(u,v)
  box(u-.315,v-.315,u+.315,v+.315,base-.09,base+.079,0x888477)
  const neck=0x303638
  post(u,v,.208,base+.06,base+.21,neck,10,.18)
  post(u,v,.148,base+.19,base+3.31,0xb3b9b8,10,.093)
  post(u,v,.126,base+2.16,base+2.27,neck,10)
  post(u,v,.104,base+3.24,base+3.81,neck,10,.285)
  post(u,v,.318,base+3.78,base+3.858,0x272d2f,12)
  post(u,v,.282,base+3.84,base+4.188,0xf1f1df,12,.39)
  for(let j=0;j<4;j++){
   const a=PI*j*.5
   post(u+.351*cos(a),v+.351*sin(a),.031,base+3.84,base+4.193,neck,5)
  }
  post(u,v,.472,base+4.177,base+4.219,0x939991,12)
  post(u,v,.466,base+4.21,base+4.28,0xb5bcba,12,.163)
  const q=loc(u,v)
  meta.plants.push(q)
  ;(meta.streetLights??=[]).push([q[0],base+4.01,q[1]])
 }
}
// Build each rock from a few offset rings. The lower rings are buried,
// and the crown is sloped and naturally fractured in a local direction.
function stone(rng,x,z,y,r,tilt,angle,colour,small){
 const n=small?5:8,phase=PI*rng(),aspect=.44+.37*rng()
 const skew=rng()-.5,ca=cos(angle),sa=sin(angle)
 const base=Array.from({length:n},(_,i)=>{
  const a=phase+2*PI*(i+.22*rng())/n,b=.8+.27*rng()
  return [cos(a)*b,sin(a)*b*aspect]
 })
 const one=(k,h)=>base.map(([u,v])=>{
  const m=k*(.9+.17*rng()),a=r*(u*m+h*skew*.35),b=r*v*m
  return [x+ca*a-sa*b,y+r*tilt*(h+.19*u+.15*rng()),z+sa*a+ca*b]
 })
 const rings=small?[one(1,-.67),one(.83,.36)]:[one(.9,-.85),one(1,.06),one(.8,.43),one(.62,.68)]
 for(let i=0;i<n;i++){
  const j=(i+1)%n
  for(let k=1;k<rings.length;k++){
   const a=rings[k-1],b=rings[k],col=tone(colour,.79+.07*k+.092*rng())
   face(a[i],b[i],b[j],col,a[j],{mat:small?9:35})
  }
  face(rings.at(-1)[i],[x,y+tilt*r*.78,z],rings.at(-1)[j],colour,null,{mat:small?9:35})
 }
}
const sections=[]
function clearPath([x,z],r){
 const points=meta.paths[meta.southWalk.routeIndex][1]
 for(let j=1;j<points.length;j++){
  const [a,b]=points[j-1],[c,d]=points[j]
  const t=Math.min(1,Math.max(0,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)))
  if(Math.hypot(a+(c-a)*t-x,b+(d-b)*t-z)<.81+r)return false
 }
 return true
}
function towardWater(position,t,range,r){
 let p=position(t,range)
 while(range>.38&&!clearPath(p,r)){range-=.115;p=position(t,range)}
 return p
}
export function softShore(){
 use('W')
 group('South_pond_scattered_stones',0,{estimated:true})
 let s=7468049
 const rng=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
 const pts=meta.water[1],surface=meta.lakeLevels[1]
 let length=0,place=2.9,hedge=4.8,rocks=0,small=0
 sections.length=0
 for(let i=7;i<54;i++){
  const [x,z]=pts[i],[a,b]=pts[i+1],dx=a-x,dz=b-z,d=Math.hypot(dx,dz)
  const u=dx/d,v=dz/d,al=Math.atan2(v,u)
  const position=(t,r)=>[x+t*u+r*v,z+t*v-r*u]
  for(;place<length+d;place+=3.2+rng()*6.55){
   const at=place-length
   // Small clusters submerged just below the edge of the turf.
   for(let j=0,n=1+Math.floor(3.1*rng());j<n;j++){
    const [bx,bz]=position(at+j*.56,.04+.17*rng())
    const r=.36+.52*rng()
    stone(rng,bx,bz,Math.max(surface+.036,plane(bx,bz)-.133),r,.27+.46*rng(),al+.45*(rng()-.5),0xc3ae99,false)
    rocks++
   }
   if(rng()<.58){
    for(let k=0;k<13;k++){
     const [bx,bz]=position(at+.8+rng()*2.03,-.09-rng()*.18)
     stone(rng,bx,bz,surface+.007,.042+.092*rng(),.64+rng()*.24,al+2.1*rng(),0xffedd2,true)
     small++
    }
   }
   // Boulders set back into the lawn, separated from the shore rocks.
   if(i>12&&i<43&&rng()<.64){
    const [bx,bz]=towardWater(position,at,1.04+.65*rng(),.915)
    const clear=lights.every(q=>{
     const [a,b]=project('M',...q)
     return Math.hypot(bx-a,bz-b)>.99
    })
    if(clear){
     const r=.58+.294*rng()
     stone(rng,bx,bz,plane(bx,bz)-.12,r,.72+.49*rng(),al+1.44*rng(),0xc5aba2,false)
     meta.plants.push([bx,bz])
     rocks++
    }
   }
  }
  for(;hedge<length+d;hedge+=3.43+6.7*rng()){
   const [px,pz]=towardWater(position,hedge-length,1.12+.66*rng(),.82)
   sections.push([px,pz,.41+.41*rng(),.55+.64*rng(),rng()*6.28])
  }
  length+=d
 }
 Object.assign(meta.southWalk,{stones:rocks,cobbles:small})
}
// x anchors are the column of the crown in the uncropped 1920px autumn
// view. Water-side stems stay within the bank. Older summer images show
// much denser growth, particularly near u=520. Leave the 2025 gaps open.
const shorelineForms=[
 [1259,493.56,767.43,.90,1.38],[1254,495.3,768.08,.86,1.74],
 [1247,497.11,773.8,.97,1.46],[1213,506.58,791.21,.55,.89],
 [1160,524.8,815.1,1.03,1.41],[1154,527.3,817.42,.85,1.09],
 [1098,550.63,835.33,.86,1.83,'Sapling'],
 [1045,572.18,846.38,.80,1.74,'BankTopiary'],
 [1032,577.6,848.1,2.02,5.26,'BankShade'],
 [983,598.46,850.5,.88,1.68,'BankTopiary'],[977,600.88,851.1,.64,1.05],
 [903,631.51,843.76,1.06,1.78],[900,633,841.6,.63,.83],
 [844,655.27,829.43,.92,1.77,'BankTopiary'],
 [808,669.23,819.51,.78,1.91,'BankTopiary'],
 [755,689.11,805.25,.84,1.95,'BankTopiary'],
 [732,697.35,799.35,.87,2.04,'BankTopiary'],
 [710,705.24,793.03,.94,1.95,'BankTopiary'],
 [694,710.62,789.84,.70,1.91,'BankTopiary'],[681,714.64,782.99,1.07,1.34],
 [677,715.6,781.14,.93,1.21],[670,717.7,778.2,.91,1.59],
 [667,718.55,776.77,.68,1.65],
 // Two small uprights on the grass side of the path.
 [1153,524.4,802.81,.68,2.28,'Sapling'],[1167,520.89,801.6,.86,1.17]
]
export function southPlanting(plant,free){
 const minStem=(form,r)=>form==='Shrub'?r*.37:.47
 const register=[]
 for(const [col,u,v,r,h,form='Shrub'] of shorelineForms){
  const [x,z]=project('M',u,v)
  let placed=false
  for(let i=0;!placed&&i<72;i++){
   const a=2.4*i+.08*col,d=i?.131*Math.sqrt(i):0
   const A=x+d*cos(a),B=z+d*sin(a)
   const clearance=form==='BankShade'?1.22:r
   if(!clearPath([A,B],clearance)||!free(A,B,.14)||meta.plants.some(([j,k])=>(A-j)**2+(B-k)**2<(.21+minStem(form,r))**2))continue
   plant(form,A,B,r,h,col*.14)
   if(h>1.2)meta.plants.push([A,B])
   register.push({col,form,x:A,z:B,height:h,radius:r,adjustment:d})
   placed=true
  }
  if(!placed)throw Error('Lake edge planting intersects path at '+col)
 }
 meta.southWalk.reference='sources/south-verge.json'
 meta.southWalk.forms=register
 let count=0
 for(const [x,z,r,h,a] of sections){
  if(!register.some(q=>(q.x-x)**2+(q.z-z)**2<(q.radius+r*.6)**2)&&clearPath([x,z],r)&&free(x,z,.25)&&!meta.plants.some(([u,v])=>(x-u)**2+(z-v)**2<(r+.16)**2)){
   plant('Shrub',x,z,r,h,a)
   count++
  }
 }
 meta.southWalk.shrubs=count+register.filter(t=>t.form==='Shrub'||t.form==='BankTopiary').length
}
