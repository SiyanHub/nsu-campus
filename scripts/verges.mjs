// Raised kerbs follow the model centreline continuously. Drop the edge across
// junctions and paved aprons. Dimensions and storm inlet spacing are assumed.
import {meta,use,group,inPoly,bbox,g,quad,line,cos,sin,hypot,mix,tone} from './mesh.mjs'
import {margin} from './site.mjs'
import {project} from './plan.mjs'
import {westJunction} from './west-entry.mjs'
const {floor,min,max,round}=Math
const clip=(t)=>min(1,max(0,t))
function exclude(p){
 const [x,z,r,b]=bbox(p)
 return (u,v)=>u>=x&&v>=z&&u<=r&&v<=b&&inPoly(u,v,p)
}
export function verges(){
 use('W');group('Kerbs',3,{estimated:true})
 const mask=[...margin,...meta.water,...meta.obstacles.map(q=>q.pts)].map(exclude)
 mask.push(exclude(westJunction.map(p=>project('M',...p))))
 const cells=new Map()
 const cell=(i,j)=>i*2000+j,at=(x,z)=>cell(floor(x/12),floor(z/12))
 const segments=[]
 for(const [i,[w,pts]] of meta.paths.entries()){
  for(let k=1;k<pts.length;k++){
   const [x,z]=pts[k-1],[u,v]=pts[k],len=hypot(x-u,z-v)
   if(len<.38)continue
   const dx=(u-x)/len,dz=(v-z)/len
   let test=(a,b)=>{
    const f=min(len,max(0,(a-x)*dx+(b-z)*dz))
    return (a-x-dx*f)**2+(b-z-dz*f)**2<(.5*w+.756)**2
   }
   const o={i,k,w,x,z,u,v,dx,dz,len,test};segments.push(o)
   let r=w*.5+1.4
   for(let a=floor((min(x,u)-r)/12);a<=floor((max(x,u)+r)/12);a++){
    for(let b=floor((min(z,v)-r)/12);b<=floor((max(z,v)+r)/12);b++){
     const key=cell(a,b)
     if(!cells.has(key))cells.set(key,[])
     cells.get(key).push(o)
    }
   }
  }
 }
 let count=0,gullies=0,clippedCorners=0
 for(const s of segments){
  const {i,k,w,x,z,dx,dz,len}=s
  if(w<5.72||w>7.06||len<4.35)continue
  const half=w*.5,N=round(len/1.126)
  // The inside edge of a bend can run across the adjoining stretch of
  // the same road. Clip against its open rectangle, not the round end
  // cap, so straight joins retain their kerb.
  const valid=(x,z)=>!cells.get(at(x,z))?.some(q=>{
   if(q.i!==i||Math.abs(k-q.k)>1)return q.test(x,z)
   if(q.k===k)return false
   const u=x-q.x,v=z-q.z,t=u*q.dx+v*q.dz
   if(t<=.004||t>=q.len-.004)return false
   if(Math.abs(u*q.dz-v*q.dx)<q.w*.5-.105){clippedCorners++;return true}
   return false
  })&&!mask.some(t=>t(x,z))
  for(const sign of [-1,1]){
   const coord=(t,rad)=>[x+t*dx+sign*(half+rad)*dz,z+t*dz-sign*(half+rad)*dx]
   const pt=(t,rad,h)=>g(...coord(t,rad),h)
   function band(a,b,l,r,h,c){quad(pt(a,l,h),pt(a,r,h),pt(b,r,h),pt(b,l,h),c)}
   let prev=false
   for(let n=0;n<N;n++){
    const a=n*len/N,b=(n+1)*len/N,m=(a+b)*.5
    if(!valid(...coord(m,.078))||!valid(...coord(a,-.09))||!valid(...coord(b,-.09))){prev=false;continue}
    const h=.132+.0015*sin(n*13.81)
    const light=.982+.051*cos(sin(m*m+236.*x)*942.8)
    quad(pt(a,-.022,.046),pt(b,-.022,.046),pt(b,-.022,h),pt(a,-.022,h),tone(0x888678,light))
    quad(pt(a,.168,.001),pt(a,.168,h),pt(b,.168,h),pt(b,.168,.001),tone(0x968f7c,light))
    band(a,b,-.022,.168,h,tone(0xc6c1b1,light))
    band(a,a+.012,-.022,.168,h+.001,0x807d76)
    // Dark strip where the wearing course meets concrete, with a recessed metal inlet.
    band(a,b,-.134,-.02,.053,tone(0x4f4d49,light))
    if(prev&&n%27===(4+i*2)%27&&n<N-2&&valid(...coord(m,-.529))){
     band(m-.395,m+.395,-.491,-.057,.056,0x282d2e)
     band(m-.37,m+.37,-.478,-.075,.058,0x14191b)
     for(let j=0;j<10;j++){
      const t=m-.376+j*.0778
      band(t,t+.043,-.48,-.068,.061,0x444743)
     }
     band(m-.385,m+.385,-.288,-.252,.063,0x505250)
     gullies++
    }
    prev=true;count++
   }
  }
 }
 meta.kerbs={segments:count,drains:gullies,clippedCorners,estimated:true}
}
