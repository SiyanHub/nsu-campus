// Generic static road vehicles, no brands, identifiers or passengers.
// Profile coordinates are in metres, positive X points towards the headlights.
import {face,box,tone} from './mesh.mjs'
import {keys} from './surfaces.mjs'
import {tube} from './landmarks.mjs'
const {cos,sin,PI,abs,sqrt,pow,min,max,exp}=Math
const paint=keys.indexOf('RoadPaint'),tint=keys.indexOf('AutoWindow')
const dark=0x141719,liner=0x222526,alloy=0xadadab,tyre=0x222324
const mix=(a,b,t)=>a+(b-a)*t
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const delta=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
function normal(a,b){
 const x=a[1]*b[2]-a[2]*b[1],y=a[2]*b[0]-a[0]*b[2],z=a[0]*b[1]-a[1]*b[0]
 const l=Math.hypot(x,y,z)
 return l>1e-10?[x/l,y/l,z/l]:null
}
function panel(a,b,c,d,col,mat=0,norm=null){
 face(a,b,c,col,d,norm?{mat,norm}:{mat})
}
function patch(pt,xs,ys,hint,col,mat=paint){
 const vertex=(x,y)=>{
  const q=pt(x,y),dx=delta(pt(x+.00012,y),pt(x-.00012,y)),dy=delta(pt(x,y+.00012),pt(x,y-.00012))
  const n=normal(dx,dy)||hint
  return [q,n]
 }
 const mesh=xs.map(x=>ys.map(y=>vertex(x,y)))
 for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){
  let row=[mesh[i-1][j-1],mesh[i][j-1],mesh[i][j],mesh[i-1][j]]
  const n=normal(delta(row[1][0],row[0][0]),delta(row[2][0],row[0][0]))
  if(!n)continue
  if(dot(n,hint)<0)row=[row[0],row[3],row[2],row[1]]
  const ns=row.map(([_,v])=>dot(v,hint)<0?v.map(a=>-a):v)
  panel(...row.map(a=>a[0]),col,mat,ns)
 }
}
const range=(lo,hi,n)=>Array.from({length:n+1},(_,i)=>mix(lo,hi,i/n))
const row=(a,b,width,hex,mat=0)=>tube(a,b,width,width,hex,mat,5)
function seal(pt,t,r=.009,col=dark){
 let old=pt(t[0])
 for(const a of t.slice(1)){const q=pt(a);row(old,q,r,col);old=q}
}
function wheel(x,k,r,z,design){
 const rubber=(a,d,s)=>[x+cos(a)*s,r+.006+sin(a)*s,k*d]
 const rings=[[z-.193,r-.018],[z-.158,r],[z-.03,r],[z,r-.025],[z+.006,r-.076],[z+.005,r-.106],[z+.013,r-.114]]
 const strips=[liner,tyre,0x29292a,0x212224,tyre,alloy]
 for(let i=0;i<28;i++){
  const a=PI*2*i/28,b=PI*2*(i+1)/28
  for(let j=0;j<rings.length-1;j++){
   const a0=rings[j],a1=rings[j+1]
   panel(rubber(a,...a0),rubber(b,...a0),rubber(b,...a1),rubber(a,...a1),strips[j])
  }
  const R=r-.112
  face(rubber(a,z-.005,R),rubber(b,z-.005,R),rubber(b,z-.005,0),0x343737)
  panel(rubber(a,z-.003,.15),rubber(b,z-.003,.15),rubber(b,z-.003,.182),rubber(a,z-.003,.182),0x5c5a55)
 }
 const n=design?5:7
 for(let i=0;i<n;i++){
  const a=2*PI*i/n+.34
  for(const k of [-.073,.073]){
   panel(rubber(a-.235,z+.012,.041),rubber(a+.231,z+.012,.041),rubber(a+k+.053,z+.01,r-.109),rubber(a+k-.063,z+.01,r-.109),0xb9bfc2)
  }
 }
 for(let i=0;i<12;i++){
  face(rubber(i*PI/6,z+.014,.047),rubber((i+1)*PI/6,z+.014,.047),rubber(0,z+.014,0),0x727775)
 }
}
// Form a rounded shoulder and a recessed glasshouse. Six separate door panes,
// two lights and rear glass use the view-dependent environment in the viewer.
export function bodywork(suv,col){
 const front=suv?2.233:2.302,rear=suv?-2.239:-2.335
 const W=suv?.92:.904,H=suv?1.652:1.449,axles=[suv?-1.402:-1.414,suv?1.353:1.358],R=suv?.348:.323
 const width=x=>W-.124*pow(abs(x)/2.34,9)+.017*exp(-((abs(x)-1.39)**2)/.196)
 const waist=x=>.903+.059*(suv?1:0)-.068*x-.102*(x/front)**6
 const hood=(x,t)=>[x,waist(x)+.063-.063*t*t,t*(width(x)-.052)]
 const arc=x=>min(abs(x-axles[0]),abs(x-axles[1]))
 const skirt=x=>{
  const a=arc(x),rr=R+.056
  return a>rr?.152+.057*(suv?1:0):R+.023+sqrt(max(0.,rr*rr-a*a))
 }
 const steps=[rear,rear+.035,rear+.12,rear+.3,front-.38,front-.16,front-.07,front-.018,front,...range(-.992,.954,11)]
 for(const x of axles){
  steps.push(x-R-.118,x-R-.061,x+R+.061,x+R+.12)
  for(let i=0;i<=13;i++)steps.push(x+(R+.0555)*cos(i*PI/13))
 }
 const xs=[...new Set(steps)].filter(t=>t>=rear&&t<=front).sort((a,b)=>a-b)
 patch(hood,xs,range(-1,1,9),[0,1,0],col)
 // The underbody and the wheel wells darken the strip between the tyres.
 box(-1.929,-W+.132,1.954,W-.132,.197,.565,0x171819)
 for(const k of [-1,1]){
  const pt=(x,v)=>[x,mix(skirt(x),waist(x),v),k*(width(x)-.043+.048*sin(PI*(v-.078))-.023*v**5)]
  // Sidewalls converge with the hood at the upper sill.
  patch(pt,xs,[0,.056,.27,.49,.74,.885,1],[0,0,k],col)
  for(let i=1;i<xs.length;i++){
   const a=xs[i-1],b=xs[i]
   panel(pt(a,1),pt(b,1),hood(b,k),hood(a,k),col,paint)
  }
  for(const x of axles){
   const r=R+.061
   let last
   for(let j=0;j<=16;j++){
    const a=j/16*PI,xx=x+r*cos(a),yy=R+.026+r*sin(a)
    const points=[[xx,yy,k*(width(xx)-.03)],[x+(r+.024)*cos(a),yy+.025*sin(a),k*(width(xx)-.023)],[xx,yy,k*(width(xx)-.156)]]
    if(last){
     panel(last[0],points[0],points[1],last[1],suv?0x232425:col,suv?0:paint)
     panel(last[0],points[0],points[2],last[2],0x121719)
    }
    last=points
   }
   wheel(x,k,R,width(x)-.024,suv)
  }
  row([-1.02,.199,k*(W-.024)],[.971,.199,k*(W-.024)],.025,suv?0x252628:0x899193)
  // The waist is interrupted at the door seams. Handles sit below the glass.
  for(const x of [-1.305,-.241,.875]){
   const a=skirt(x)>.55?.01:.08
   seal(v=>{const q=pt(x+.061*v,v);q[2]+=k*.006;return q},range(a,1,5),.006,0x262b2b)
   if(x<0){
    const a=pt(x+.131,.77),b=pt(x+.279,.78)
    a[2]+=.019*k;b[2]+=.019*k
    row(a,b,.017,0x899193)
   }
  }
  // A one-piece door mirror.
  row([.793,.91,k*.793],[.76,1.012,k*1.005],.034,dark)
  const mirror=(u,v)=>[.76+.079*cos(u)*cos(v),1.03+.071*sin(v),k*(.956+.136*sin(u)*cos(v))]
  for(let i=0;i<9;i++){
   for(let j=0;j<4;j++){
    const a=i*2*PI/9,b=(i+1)*2*PI/9,t=-1.48+j*.74,q=t+.74
    panel(mirror(a,t),mirror(b,t),mirror(b,q),mirror(a,q),j<2?0x222323:col,j<2?0:paint)
   }
  }
 }
 const cabin=(u,t,k)=>{
  const rearX=mix(suv?-2.117:-1.938,suv?-1.596:-1.017,t)+.084*t*(1.-t)
  const noseX=mix(1.143,.245,t)-.063*t*(1.-t)
  const x=mix(rearX,noseX,u)
  const y=mix(waist(x)+.022,H-.098,t)+.10*t*(1.-t)
  const w=mix(width(x)-.072,.661-.068*(u-.45)**2,t)+.021*4*t*(1.-t)
  return [x,y,w*k]
 }
 for(const k of [-1,1]){
  patch((u,t)=>cabin(u,t,k),range(0,1,9),range(0,1,5),[0,0,k],col)
  for(const [l,r] of [[.047,.21],[.221,.541],[.576,.947]]){
   const pane=(a,b)=>{
    const x=mix(l,r,a),f=(l<.05?.207*(1.-a)**2:.0)+(r>.9?.13*a**2:0.)
    const q=cabin(x,mix(.064,.927-f,b),k)
    q[2]+=.009*k;return q
   }
   const s=range(0,1,4)
   patch(pane,s,s,[0,0,k],0x27404b,tint)
   for(const z of [0,1]){
    seal(u=>pane(u,z),s,.013,z===0?0x787e80:dark)
    seal(v=>pane(z,v),s,.014)
   }
  }
  const alf=(u,t)=>{
   const q=cabin(u,t,k)
   q[2]+=.011*k;return q
  }
  patch(alf,[.542,.576],[.056,.96],[0,0,k],0x131616,0)
 }
 const roof=(u,s)=>{
  const q=cabin(u,1,s)
  q[1]+=.072*(1-s*s)+.031*sin(PI*u);return q
 }
 patch(roof,range(0,1,9),range(-1,1,8),[0,1,0],col)
 for(const [u,k] of [[0,-1],[1,1]]){
  const wind=(s,t)=>{
   const q=cabin(u,t,s)
   q[0]+=k*(.121*sin(PI*t)+.069)*(1.-s*s)*(1-t)
   q[1]+=(1-s*s)*(.053+t*.02)+sin(PI*t)*.056
   return q
  }
  const grid=[-1,-.972,...range(-.9,.9,8),.972,1]
  patch(wind,grid,range(0,1,5),[k,.5,0],col)
  const pane=(a,b)=>{
   const q=wind(a,b)
   q[0]+=k*.014;q[1]+=.017;return q
  }
  const g=range(-.917,.917,12),h=range(.054,.923,6)
  patch(pane,g,h,[k,.5,0],0x244050,tint)
  for(const t of [h[0],h.at(-1)])seal(s=>pane(s,t),g,.013)
  for(const s of [g[0],g.at(-1)])seal(t=>pane(s,t),h,.012)
  const x=k>0?front:rear
  const end=(s,t)=>[x+k*(.061*(1.-s*s)+.053*sin(t*PI)),mix(.173,waist(x)+.062*(1-s*s),t),s*(width(x)-.048)]
  patch(end,grid,[0,.08,.32,.53,.78,1],[k,0,0],col)
  const lens=(s,t)=>{
   const q=end(s,t)
   q[0]+=.009*k;return q
  }
  const grill=(t,r,s,c)=>{
   const g=range(-s,s,10)
   patch(lens,g,[t,r],[k,0,0],c,0)
  }
  if(k===1){
   grill(.084,.416,.828,0x141719)
   grill(.474,.816,.485,0x292c2e)
   for(let j=0;j<3;j++)seal(s=>lens(s,.528+j*.107),range(-.468,.468,7),.007,0x92989b)
  }else{
   grill(.031,.19,.92,0x191d21)
   seal(s=>lens(s,.823),range(-.91,.91,12),.012,0x741923)
  }
  for(let j of [-1,1]){
   const pt=(s,t)=>{const q=lens(j*(s-.056*t),t);q[0]+=k*.004;return q}
   patch(pt,range(.504,.992,6),[.593,.728,.796,.891],[k,0,0],k>0?0xb7c4c4:0xc71918,paint)
   seal(s=>pt(s,.788),range(.541,.959,5),.019,k>0?0xe6eff2:0xef4939)
   const x0=k>0?front:rear
   const corner=(s,t)=>[x0-s*k,mix(waist(x0)*.722,waist(x0)*.92,t),j*(width(x0-s*k)-.009)]
   patch(corner,[0,.137,.28],[0,1],[0,0,j],k>0?0xabb8b6:0xb01615,paint)
  }
  const a=lens(-.275,k>0?.28:.403),b=lens(.275,k>0?.28:.403)
  const x0=x+k*.132
  panel([x0,a[1],a[2]],[x0,b[1],b[2]],[x0,b[1]+.114,b[2]],[x0,a[1]+.114,a[2]],0x375675)
 }
}
