// NSU video 4131, frames 870 and 2366. The sand strip is inferred from its
// position outside the curve: no run-up fits between the east track and net.
import {g,p,face,line,pad,box,post,meta,loc,plane,tone,ground,use,group,rect,cos,sin,PI} from './mesh.mjs'
import {replaceTrees,plant} from './botany.mjs'
import {project} from './plan.mjs'
import {tube} from './landmarks.mjs'
import {car} from './vehicles.mjs'

export function jumpStrip(exclude){
 use('M');group('Stadium_jump',3)
 const u=1434.1,v=1174.4,w=14.6,r=2.89
 pad(1358,1156.34,1460,1177,0x538879,.054)
 pad(1369,1176.9,1452,1181.89,0x538879,.054)
 exclude(rect(1358,1156.34,1460,1181.9))
 // 38 m of approach plus take-off board and roughly 7.3 m of sand, scaled in metres.
 pad(1358.5,v-1.3,u,v+1.3,0x974749,.076)
 for(const z of [v-1.29,v+1.29])pad(1358.6,z-.05,u,z+.05,0xefe3d2,.086)
 pad(u-3.2,v-1.21,u-2.8,v+1.21,0xe8dfcf,.095)
 pad(u-2.8,v-1.21,u-2.68,v+1.21,0x622a20,.093)
 const x0=u-.26,x1=u+w+.26,z0=v-r-.23,z1=v+r+.23
 for(const z of [z0,z1-.2])pad(x0,z,x1,z+.2,0xbdac9a,.103)
 for(const x of [x0,x1-.25])pad(x,z0,x+.25,z1,0xbdac9a,.108)
 pad(u-.025,v-r-.045,u+w+.038,v+r+.05,0x817164,.064)
 const dx=76,dz=24
 const pt=(i,j)=>{
  const t=i/dx,q=j/dz,x=u+w*t,z=v-r+r*q*2
  const ripple=sin(x*8+z*4.67)*.007+sin(z*21.5-x*.72)*.007
  const edge=sin(t*PI)*sin(q*PI)
  const pit=Math.exp(-((x-u-6.8)**2/1.5+(z-v-.247)**2*1.84))
  return g(x,z,.091+edge*(.013+ripple-.021*pit))
 }
 for(let i=0;i<dx;i++)for(let j=0;j<dz;j++){
  const tint=tone(0xc6af91,.92+.065*cos(i*7+j*.64)+.042*sin(j*3+i*.105))
  face(pt(i,j),pt(i,j+1),pt(i+1,j+1),tint,pt(i+1,j),{mat:33})
 }
 meta.jumpPit={u:u+w/2,v,span:[w/2,r],area:'M',estimated:true,video:'4131 @ 78.87 s'}
 // A narrow pedestrian strip immediately behind the eastern chain link.
 group('Stadium_edge_walk',3)
 pad(1523.5,884,1528.55,1060,0xd7cebc,.054)
 for(const x of [1523.5,1528.24])line([[x,884],[x,1060]],.19,0xd6d2c6,.063)
 meta.paths.push([2.41,[loc(1526,884),loc(1526,1060)]])
 exclude(rect(1523.36,884,1528.57,1060))
 group('Stadium_lights')
 for(const [x,z] of [[1529.8,925],[1529.8,1038]]){
  const h=ground(x,z),k=h+15.5
  post(x,z,.36,h-.28,h+.48,0x82837d,10)
  post(x,z,.21,h+.45,k+.27,0x3a4041,12,.135)
  meta.plants.push(loc(x,z))
  for(let d of [-1,1])tube(p(x,z+d*1.18,k-.31),p(x,z+d*1.18,k+2.5),.033,.033,0x474647,0)
  for(let i=0;i<3;i++){
   const y=k+i*.87
   box(x-.12,z-2.78,x+.08,z+2.78,y-.052,y+.049,0x494d4a)
   for(let j of [-1,0,1]){
    const a=z+1.58*j
    box(x-.26,a-.67,x+.28,a+.67,y-.32,y+.38,0x323837)
    const light=(t,q)=>p(x-.52-q*.785,a+t,y+q)
    face(light(-.55,-.24),light(-.55,.29),light(.55,.29),0xd1d4cc,light(.55,-.24),{mat:0})
   }
  }
 }
 group('Stadium_kerbside')
 for(const [i,z] of [883,905,928,942,985,1014,1044].entries()){
  car(1563.7,z,PI*.495,[0x275891,0x282f37,0xcaccc7,0x414746,0xdadddd,0x9da7a7,0x363939][i],i%3===0,.96)
 }
}
export function jumpGreen(){
 const t=10.8*PI/180,c=cos(t),s=sin(t)
 replaceTrees((x,z)=>{
  const u=800+2*((x+45)*c+(z+105)*s),v=640+2*((z+105)*c-(x+45)*s)
  return (u>1522.3&&u<1537&&v>882&&v<1061)||(u>1356&&u<1472&&v>1158&&v<1182.3)
 })
 const add=(key,u,v,r,h)=>{
  const [x,z]=project('M',u,v)
  if(h>2&&meta.plants.some(p=>Math.hypot(x-p[0],z-p[1])<1.7))return
  plant(key,x,z,r,h,u*.721+v*3.0927)
  if(h>2)meta.plants.push([x,z])
 }
 for(let v=884;v<1052;v+=11.3){
  add('Sapling',1530.6,v,1.63+.22*sin(v*93),4.17+.34*cos(v*2.51))
  for(let k=0;k<8;k++)add('Hedge',1529.83,v+k*1.42,.535,.51+.033*sin(12*v+k))
 }
 for(let v=875;v<1052;v+=13.37){
  add('Grove',1542+cos(v*.45)*1.6,v,3.51+.44*sin(v),9.91+1.84*cos(v*4.36))
  add('Crown',1571+.65*cos(v),v-6,3.95+.577*sin(v*.263),11.37+.94*sin(66*v))
 }
 for(let x=1368;x<1458;x+=11.71)add('Grove',x,1193+sin(x)*3,4.17+.37*cos(x),11.1+sin(x*23))
}
