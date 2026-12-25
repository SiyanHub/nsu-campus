import {metalTree} from './metal-tree.mjs'
import {archStairs} from './court-steps.mjs'
import {Vector3 as V} from 'three'
import {readFileSync} from 'node:fs'
import {smooth} from './mesh.mjs'
const west=JSON.parse(readFileSync('sources/west-fit.json'))
import {group,use,loc,p,ground,face,quad,line,box,ellipse,post,pad,flat,band,meta,tone,cos,sin,PI} from './mesh.mjs'
import {oldSchool,study} from './facades.mjs'
export function tube(a,b,r,t,col,mat,n=6,s=0){
 const A=new V(...a),B=new V(...b),normal=B.clone().sub(A).normalize()
 const x=new V(normal.z,0,-normal.x)
 if(x.length()<.0001)x.set(1,0,0);else x.normalize()
 const z=normal.clone().cross(x)
 const ring=(v,j,r)=>v.clone().addScaledVector(x,cos(s+j*2*PI/n)*r).addScaledVector(z,sin(s+j*2*PI/n)*r).toArray()
 for(let i=0;i<n;i++)face(ring(A,i,r),ring(A,i+1,r),ring(B,i+1,t),col,ring(B,i,t),{mat})
}
function ring(title){
 const x=126,z=1019,y=ground(x,z)+.109
 group('Neusoft_roundabout')
 const rim=ellipse(x,z,18.64,18.64,72)
 band(rim,y-.48,y+.145,0x81847f,false)
 flat(rim,0x82a5ba,0,y+.145)
 const edge=ellipse(x,z,18.24,18.24,72)
 for(let i=0;i<72;i++){
   const j=(i+1)%72,at=a=>p(...a,y+.163)
   quad(at(edge[i]),at(edge[j]),at(rim[j]),at(rim[i]),0x434647)
 }
 // The near sod edge is back-projected from twenty points in park03.
 const a=Math.PI*.609,pts=[]
 for(let k=0;k<=76;k++){
  const t=-a+k*2*a/76
  pts.push([x+17.99*cos(t),z+17.99*sin(t)])
 }
 pts.push(...smooth(west.turf,2,false).reverse())
 band(pts,y+.142,y+.191,0x719242,false)
 flat(pts,0x749650,0,y+.191)
 line(ellipse(x,z,19.42,19.42,82),.29,0xe5e3d4,.085,true)
 const [X,step,bias]=west.lights
 for(let k=-2;k<=2;k++){
  const Z=z+step*k+bias
  box(X-.31,Z-.33,X+.27,Z+.33,y+.19,y+.284,0x404742)
  box(X-.23,Z-.25,X+.23,Z+.25,y+.276,y+.412,0x343936)
  quad(p(X-.16,Z-.19,y+.408),p(X-.16,Z+.19,y+.408),p(X+.21,Z+.19,y+.342),p(X+.21,Z-.19,y+.342),0xfff4c6)
  for(let v of [-.23,.23])box(X-.14,Z+v-.021,X+.219,Z+v+.021,y+.305,y+.441,0x414540)
 }
 meta.westIsland={...west,center:[x,z],radius:9.32,anchors:['W','W2'],estimated:true}
 title('Neusoft',129,z,y+.19,5.31,-90,0xfdfdf8,.92,west.verticalScale)
 meta.obstacles.push({id:'W',pts:[[129,z-10.5],[130.1,z-10.5],[130.1,z+10.5],[129,z+10.5]].map(t=>loc(...t))})
}
export function landmarks(title){use('M');ring(title);metalTree()}
export function parkFace(q,y,x,z,r,b,Y){
 const level=Y-y
 const points=[[x,z],[r,z],[r,b],[x,b]]
 for(let i=0;i<4;i++){
 let [u,v]=points[i],[c,d]=points[(i+1)%4]
 if(q.id==='F3'&&x===610&&z===808){
  if(i===0)u=627.75
  if(i===3)continue
 }
 const L=Math.hypot(c-u,d-v),dx=(c-u)/L,dz=(d-v)/L
 const p1=(a,g,w)=>p(u+dx*a+dz*w,v+dz*a-dx*w,y+g)
 const pane=(a,b,h,t,w,col)=>quad(p1(a,h,w),p1(a,t,w),p1(b,t,w),p1(b,h,w),col)
 const recess=(a,b,h,t,w,col)=>{
 pane(a,b,h,t,w,col)
 for(let u of [a,b])quad(p1(u,h,w),p1(u,h,0),p1(u,t,0),p1(u,t,w),0xbdb8ad)
 }
 if(q.id==='F2'&&b===852&&(i===1||i===2))continue
 const inner=q.id==='F2'&&(x===545&&i===3||r===476&&i===1||b===742&&i===2||z===813&&i===0)
 const n=Math.max(2,Math.round(L/(inner?5.1:8.95))),w=L/n,H=level/q.levels
 pane(0,L,-1.5,level,.02,0xece8dc)
 for(let j=0;j<n;j++){
 const a=j*w,b=(j+1)*w,t=(a+b)/2
 if(q.id==='F1'&&(i===2&&v===755||i===0&&z===814)&&u+dx*t>211&&u+dx*t<384)continue

 const light=0xe4e1d7,width=inner?w*.438:w*.281
 recess(a,a+w*.168,-1.05,level,.54,light)
 pane(t-width,t+width,.23,level-1.35,.09,0x325c70)
 for(let k=0;k<q.levels;k++){
 const h=k*H,g=inner?.24:.83
 pane(t-width,t+width,h+.72,h+H-.28,.12,(k+j)%3?0x487182:0x355c75)
 if(inner){
  const a=j%2===0
  study(31,p1,t-width,t+width,h+.71,h+H-.32,.158,...(a?[[77,95],[114,113],[114,167],[77,151]]:[[705,131],[729,114],[729,179],[705,191]]),2,2,0xc9d9ea)
 }else if(q.id==='F2'||(i===2&&q.id==='F3')){
  study(30,p1,t-width,t+width,h+.73,h+H-.3,.159,[235,190],[259,197],[256,258],[232,252],2,2,0xb7cbd9)
 }
 for(let d of [-.94,0,.94])pane(t+width*d-.046,t+width*d+.046,h+.65,h+H-.21,.18,0x313f44)
 pane(t-width,t+width,h+H-1.06,h+H-.976,.18,0x444a4d)
 if(inner&&(k+j)%3===2){
 quad(p1(t-width*.91,h+H-.91,.19),p1(t-width*.91,h+H-.29,.13),p1(t-.06,h+H-.29,.13),p1(t-.06,h+H-.91,.69),0x739ca9)
 }
 if(k>0)pane(t-width,t+width,h-.29,h+.67,.17,inner?0x314958:0x1b313f)
 }
 }
 recess(-.09,L+.1,level-.99,level+.31,.59,0xe9e5dc)
 for(let h=0;h<level;h+=1.01)pane(0,L,h,h+.029,.585,0xbdbab4)
 }
}
export function parkEntry(y,H){
 const rose=0xa0666c,shadow=0x754750,trim=0xcd9391
 const X=514
 const unit=(a,t,d)=>p(X+a,d,y+t)
 // Two stone leaves, a recessed entrance and its semicircular intrados.
 const radius=8.1,base=1.07
 box(494,852,534,854.2,y-.94,y+H+.54,0x3e3b40)
 box(504,854,524,854.34,y-.45,y+5.84,0x3c5b6a)
 for(let t=-4;t<=4;t++)box(X+t*2,854.25,X+t*2+.087,854.49,y+.14,y+5.63,0xb8ac86)
 for(let g of [-1,1]){
 const a=g>0?radius:-21,b=g>0?21:-radius
 box(X+a,852.11,X+b,858,y-.89,y+H+.68,rose)
 box(X+a-.1,852,X+b+.1,858.2,y+H+.63,y+H+.75,trim)
 }
 for(let i=0;i<36;i++){
 const pos=t=>[radius*cos(t*PI/36),base+.5*radius*sin(t*PI/36)]
 let [a,b]=pos(i),[c,d]=pos(i+1),mid=(a+c)/2
 const pt=(x,z)=>unit(x,z,858)
 quad(pt(a,b),pt(c,d),pt(c,H+.66),pt(a,H+.66),Math.abs(mid)<.53?0x513943:rose)
 quad(pt(a,b),unit(a,b,854.2),unit(c,d,854.2),pt(c,d),shadow)
 }
 // Keep each warm line tight against the inner curve.
 for(let i=1;i<35;i++){
  const at=(a,d)=>unit((radius-.044)*cos(a*PI/36),base+.5*(radius-.044)*sin(a*PI/36),d)
  for(const h of [855.2,857.3])quad(at(i,h),at(i,h+.147),at(i+1,h+.147),at(i+1,h),0xffdea7)
 }
 archStairs(y)
 pad(491,856,537,866,0xd7cebc,.068)

}
