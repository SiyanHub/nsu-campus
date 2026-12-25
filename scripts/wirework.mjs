import {p,box,ground,post,meta,loc,rect,quad,face,PI,cos,sin} from './mesh.mjs'
import {tube} from './landmarks.mjs'
// Open diamond wire mesh. End coordinates in the site grid, spacing and radius in m.
// Using fine strips rather than an opaque photograph keeps objects behind the fence visible.
function fence(u,v,U,V,h,k,color,pitch=.122,wire=.0024,pattern=1){
 const L=Math.hypot(U-u,V-v)/2
 function at(x,y){return p(u+(U-u)*x/L,v+(V-v)*x/L,y)}
 for(let slope of [pattern,-pattern]){
  for(let l=h-L;l<k+L;l+=pitch){
   let x=Math.max(0,slope>0?h-l:l-k),z=Math.min(L,slope>0?k-l:l-h)
   if(z-x<.01)continue
   const a=l+slope*x,b=l+slope*z
   face(at(x,a-wire),at(z,b-wire),at(z,b+wire),color,at(x,a+wire),{mat:21})
  }
 }
}
const green=0x355344
export function perimeter(){
 const side=1255.52
 for(const z of [910,974]){
  const y=ground(side,z+32)
  for(let i=0;i<9;i++){
   const v=z+8*i
   if(i<8||z===974){
    post(side,v,.126,y-.65,y+6.08,green,8)
    meta.plants.push(loc(side,v))
   }
   if(i===8||v===1022)continue
   for(let h of [.19,3.15,6.05])box(side-.101,v,side+.101,v+8,y+h-.065,y+h+.053,green)
   fence(side,v,side,v+8,y+.2,y+6.04,green,.119,.0033)
  }
  for(const [a,b] of (z===974?[[974,1022],[1030,1038]]:[[910,974]]))meta.obstacles.push({id:'Court wire',pts:rect(side-.07,a,side+.07,b).map(v=>loc(...v))})
 }
}
export function tennisNet(x,z){
 const y=ground(x,z)
 for(let i of [-1,1]){
  post(x+13*i,z,.084,y-.41,y+1.14,green)
  meta.plants.push(loc(x+13*i,z))
 }
 for(let i=-13;i<13;i+=.214){
  let h=1.02+.077*Math.abs(i)/13
  box(x+i,z-.006,x+i+.012,z+.006,y+.088,y+h,0x355048)
 }
 for(let k=1;k<=9;k++)box(x-13,z-.005,x+13,z+.005,y+.09+k*.099,y+.096+k*.099,green)
 for(let s of [-1,1]){
  tube(p(x-13*s,z,y+1.107),p(x,z,y+1.026),.028,.028,0xefeee1,21,5)
 }
 meta.obstacles.push({id:'Court nets',pts:rect(x-13,z-.05,x+13,z+.05).map(v=>loc(...v))})
}
export function goal(x,z,s,y){
 const ivory=0xeeeeed
 for(let d of [-1,1]){
  const X=x+d*7.32
  for(const [i,j,k,l]of [[0,2.44,1.86,2.44],[1.86,2.44,3.74,.14],[0,.11,3.74,.11]])
   tube(p(X,z+s*i,y+j),p(X,z+s*k,y+l),.05,.05,ivory,21,6)
  meta.plants.push(loc(X,z))
  for(let i=1;i<=22;i++){
   const h=i*.104
   tube(p(X,z,y+h),p(X,z+s*(3.76-.78*h),y+h),.004,.004,ivory,21,4)
  }
 }
 for(let i=0;i<=63;i++){
  const X=x+(i/63-.5)*14.64
  const w=i===0||i===63?.032:.004
  tube(p(X,z+s*1.86,y+2.44),p(X,z+s*3.74,y+.14),w,w,ivory,21,4)
  tube(p(X,z,y+2.44),p(X,z+s*1.86,y+2.44),w,w,ivory,21,4)
 }
 for(let j=-8;j<=22;j++){
  const h=j<0?2.44:2.44-j*.1045,v=j<0?1.86+j*.222:1.86+j*.0854
  const w=j===0||j===22?.034:.004
  tube(p(x-7.32,z+s*v,y+h),p(x+7.32,z+s*v,y+h),w,w,ivory,21,5)
 }
 meta.obstacles.push({id:'Goal',pts:rect(x-7.39,z+s*3.62,x+7.39,z+s*3.81).map(t=>loc(...t))})
}
export function hoop(a,b,x,z,y,s,axis){
 const fn=(t,h,d)=>p(a+(axis?-s*d:t),b+(axis?t:-s*d),y+h)
 const panel=(l,r,h,k)=>quad(fn(l,h,.18),fn(r,h,.18),fn(r,k,.18),fn(l,k,.18),0xb34823)
 for(let t of [-1,1])panel(t*.59-.038,t*.59+.038,3.075,3.542)
 for(let f of [3.075,3.54])panel(-.628,.628,f,f+.044)
 const ring=(n,h=3.05,k=.457)=>fn(cos(n*PI/8)*k,h,.77+sin(n*PI/8)*k)
 for(let j=0;j<16;j++){
  tube(ring(j),ring(j+1),.014,.014,0xbd4722,21)
  for(let i of [-2,2])tube(ring(j),ring(j+i,2.66,.274),.0028,.0028,0xf6eee1,21,4)
 }
 tube(fn(0,3.05,.165),fn(0,3.05,.369),.044,.044,0xbb482c,21)
 meta.plants.push(loc(x,z))
}
