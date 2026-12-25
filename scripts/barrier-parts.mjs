// Small-scale metrical geometry shared by the campus entrances and the
// repeating rail panels. Only positions on the school grid use half metres.
import {face,plane,meta,tone} from './mesh.mjs'
import {grid,project} from './plan.mjs'

const {PI,cos,sin,hypot}=Math
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const unit=a=>{const l=hypot(...a);return a.map(q=>q/l)}
export const paint={body:0,glass:11,steel:21,granite:9,concrete:33,paving:34,stone:35,plaster:7,limestone:39,asphalt:5}

// The frame axes are along the fence, up, and across the fence. x,z are
// metres relative to the origin, h is relative to the underlying grade.
export function siteFrame(area,u,v,degrees=0,follow=true){
 const theta=(grid[area].a+degrees)*PI/180
 const [x0,z0]=project(area,u,v),y0=plane(x0,z0),c=cos(theta),s=sin(theta)
 const point=(x,h,z)=>{
  const a=x0+x*c-z*s,b=z0+x*s+z*c
  return [a,(follow?plane(a,b):y0)+h,b]
 }
 return tools(point)
}
export const localFrame=()=>tools((x,h,z)=>[x,h,z])
export function tools(at){
 const footprint=(x,z)=>{const q=at(x,0,z);return [q[0],q[2]]}
 const solid=(a,b,c,d)=>{
  if(!(c>a&&d>b))throw Error('Empty barrier footprint')
  meta.perimeterSolids.push([[a,b],[c,b],[c,d],[a,d]].map(p=>footprint(...p)))
 }
 const quad=(a,b,c,d,color,mat=0)=>face(at(...a),at(...b),at(...c),color,d&&at(...d),{mat})
 const tri=(a,b,c,color,mat=0)=>quad(a,b,c,null,color,mat)
 // a,b,c,d are minimum x,z and maximum x,z respectively.
 const box=(a,b,c,d,y,h,col,mat=0,caps=true)=>{
  const A=[a,y,b],B=[c,y,b],C=[c,y,d],D=[a,y,d]
  const E=[a,h,b],F=[c,h,b],G=[c,h,d],H=[a,h,d]
  quad(A,E,F,B,col,mat);quad(B,F,G,C,col,mat)
  quad(C,G,H,D,col,mat);quad(D,H,E,A,col,mat)
  if(caps){
   quad(E,H,G,F,col,mat)
   quad(A,B,C,D,col,mat)
  }
 }
 const column=(x,z,w,d,y,h,col,mat=0,caps=true)=>box(x-w*.5,z-d*.5,x+w*.5,z+d*.5,y,h,col,mat,caps)
 // t-shaped sections, rails, rollers and bolts. A tapered tube is a cone
 // when the second radius is zero. Intermediate profiles omit the end caps.
 const tube=(a,b,r,col,mat=0,n=8,end=r,caps=true,angle=0)=>{
  const t=unit(b.map((x,i)=>x-a[i])),u=unit(cross(t,Math.abs(t[2])>.98?[0,1,0]:[0,0,1])),v=cross(t,u)
  const rim=(p,k,i)=>p.map((x,j)=>x+k*(u[j]*cos(i*2*PI/n+angle)+v[j]*sin(i*2*PI/n+angle)))
  const bottom=[],top=[]
  for(let i=0;i<n;i++){
   bottom.push(rim(a,r,i));top.push(end?rim(b,end,i):b)
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n
   quad(bottom[i],bottom[j],top[j],end?top[i]:null,col,mat)
   if(caps&&i>0&&j>0){
    tri(bottom[0],bottom[j],bottom[i],col,mat)
    if(end)tri(top[0],top[i],top[j],col,mat)
   }
  }
 }
 const beam=(a,b,width,c,mat=0,end=width,caps=true)=>tube(a,b,width*.70710678,c,mat,4,end*.70710678,caps,PI/4)
 const post=(x,z,r,y,h,c,mat=0,n=8,end=r,caps=true)=>tube([x,y,z],[x,h,z],r,c,mat,n,end,caps)
 const curb=(x,z,width,depth,h,col)=>{
  column(x,z,width,depth,-.15,h-.04,tone(col,.73),paint.concrete)
  column(x,z,width+.02,depth+.02,h-.04,h,col,paint.concrete)
 }
 return {at,footprint,solid,quad,tri,box,column,tube,beam,post,curb}
}
