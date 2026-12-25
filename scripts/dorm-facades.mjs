// Repeated paired windows and screened balcony openings. The rear wing in
// the historical A7 view is the primary D5 reference. D6 and the older
// residences use the same vocabulary by analogy, not individual surveys.
import {p,quad,box,rand,tone} from './mesh.mjs'
import {projectQuad} from './court.mjs'
const dark=0x282d35,stone=0x9d9a86,coursed=0xbcae99,metal=0xa8ada9
const {abs,sin,cos,hypot,round,max,min}=Math
const historic=new Set(['D1','D2','D3','D5','D6'])
export function dormFamily(q){return historic.has(q.id)}
export function dormNote(id){
 if(id==='D5')return '按 A7 上空历史视图里能看到的临湖楼翼，推估深色坡顶、端墙和成组阳台。其它楼面待核。'
 if(historic.has(id))return '旧公寓的石材、阳台和屋面参考同类楼栋，实际开窗、楼层与入口需核实。'
 return ''
}
export function dormFace(q,x,z,a,b,y,H,levels,hide){
 const L=hypot(a-x,b-z),ux=(a-x)/L,uz=(b-z)/L
 const at=(u,h,d)=>p(x+ux*u+uz*d,z+uz*u-ux*d,y+h)
 const plate=(l,r,h,k,d,c)=>quad(at(l,h,d),at(l,k,d),at(r,k,d),at(r,h,d),c)
 const wall=(l,r,h,k,v,w,c)=>{
  const a=x+l*ux+uz*v,b=x+r*ux+uz*w,e=z+l*uz-ux*v,f=z+r*uz-ux*w
  box(min(a,b),min(e,f),max(a,b),max(e,f),y+h,y+k,c)
 }
 const visible=t=>!hide(x+ux*t+uz,z+uz*t-ux)
 const pitch=H/levels
 if(L<10)return
 // Isolate garden scatter from changes to the glazing tessellation.
 const former=max(1,round((L-3)/7.1))
 for(let i=0;i<former;i++)if(visible(1.5+(i+.5)*(L-3)/former)){
  for(let j=0;j<levels;j++){rand();rand()}
 }
 const nearLake=q.id==='D5'||q.id==='D6'
 const short=L<44
 const outside=abs(uz)>.51
 const body=nearLake?0x3b454d:0x4b5156
 if(short){
  if(!visible(.5*L))return
  const count=L<32?2:3
  for(let i=0;i<count;i++){
   const c=L*(.24+i*.52/(count-1)),w=1.86
   if(!visible(c))continue
   wall(c-w-.36,c+w+.36,-.16,H+.24,.022,.24,body)
   for(let j=0;j<levels;j++){
    const u=j*pitch+.83
    plate(c-w,c+w,u,u+1.64,.26,dark)
    plate(c-w+.13,c+w-.13,u+.08,u+1.54,.28,0x487182)
    for(const t of [c-.83,c+.83])plate(t-.05,t+.05,u,u+1.56,.33,metal)
    wall(c-w-.12,c+w+.12,u-.1,u+.022,.21,.72,coursed)
   }
  }
  return
 }
 // Four-bay sections with a glass stair return and masonry blade ends.
 const over=nearLake?8.6:6.1
 const count=max(3,round((L-over*2)/8.89)),step=(L-2*over)/count
 const left=over,right=L-over
 for(let dir of [-1,1]){
  const mid=dir<0?left/2:L-over*.5
  if(!visible(mid))continue
  const u=mid+dir*over*.31,v=mid-dir*over*.33
  const a=min(u,v),b=max(u,v)
  wall(mid-over*.5,mid+over*.5,-1.27,H+2.3,-.27,1.08,coursed)
  wall(mid-over*.5-.18,mid+over*.5+.18,H+2.25,H+2.41,-.3,1.24,0x8d8b80)
  wall(a,b,-.03,H-.32,1.07,1.15,0x555e67)
  for(let j=0;j<levels;j++){
   const h=j*pitch
   plate(a+.43,b-.43,h+.82,h+2.32,1.18,0x23323e)
   for(let i=0;i<3;i++){
    const w=(b-a-.86)/3,l=a+.43+i*w
    plate(l+.068,l+w-.068,h+.914,h+2.24,1.195,0x487182)
    plate(l+.015,l+.073,h+.79,h+2.33,1.21,metal)
   }
   plate(a,b,h+2.91,h+2.938,1.18,metal)
  }
 }
 const bright=[[604.4,167.6],[623.75,167.4],[623.75,198.4],[604.4,198.5]]
 const dim=[[578.7,181.9],[602.6,181.9],[602.6,201.3],[578.7,201.3]]
 for(let i=0;i<count;i++){
  const u=left+step*i,r=u+step,c=(u+r)*.5
  if(!visible(c))continue
  wall(u,r,.14,H,-.24,.153,body)
  const end=i===0||i===count-1
  wall(u-.064,u+.27,-.13,H+.1,.138,.86,end?stone:0x383b40)
  const blue=(i%2===0)===outside
  const l=blue?u+.36:c+.13,s=blue?c-.054:r-.093
  const e=blue?c+.09:u+.33,f=blue?r-.09:c-.053
  for(let j=0;j<levels;j++){
   const h=pitch*j,k=h+pitch
   const pat=(i*7+j*13+q.id.charCodeAt(1))%17
   const shade=tone(0xc6d0de,.81+pat*.014)
   plate(l,s,h+.29,k-.12,.172,dark)
   projectQuad(at,l+.095,s-.093,h+.68,k-.19,.201,bright,1,1,shade,37,800,459)
   for(let t of [.3,.68]){
    const x=l+(s-l)*t
    plate(x-.057,x+.057,h+.64,k-.12,.249,metal)
   }
   plate(l,s,k-.749,k-.678,.244,dark)
   if(pat===5||pat===12){
    const x=l+.3*(s-l),y=l+.68*(s-l)
    quad(at(x,k-.677,.27),at(y,k-.677,.27),at(y,h+.77,.841),at(x,h+.77,.841),0x487182)
   }
   // Open dark recess, projecting side cheeks, a distinct soffit and rail.
   plate(e,f,h+.15,k-.09,.19,0x1d2326)
   projectQuad(at,e+.17,f-.12,h+.21,k-.27,.205,dim,1,1,0x837e83,37,800,459)
   wall(e-.14,f+.04,h+.074,h+.188,.16,1.04,0x3d464b)
   quad(at(e,h+.19,.21),at(e,k-.08,.21),at(e,k-.08,1.03),at(e,h+.19,1.03),0x545357)
   quad(at(f,k-.08,.21),at(f,h+.19,.21),at(f,h+.19,1.03),at(f,k-.08,1.03),0x585860)
   plate(e,f,h+.175,h+.628,1.054,tone(0x53616a,.82+.017*pat))
   for(let v of [.711,.915,1.161])plate(e,f,h+v,h+v+.043,1.066,metal)
   for(let v of [.05,.5,.96]){
    const x=e+v*(f-e)
    plate(x-.046,x+.046,h+.568,h+1.18,1.066,metal)
   }
   if(pat%3!==1){
    const a=(e+f)*.5-.74,b=a+1.46
    plate(a,b,h+.26,h+.686,1.1,0x818989)
    for(let t=0;t<3;t++)plate(a+.07,b-.07,h+.36+t*.092,h+.408+t*.092,1.12,0x454b49)
   }
  }
 }
 wall(left-.4,right+.4,H-.306,H+.09,-.17,1.73,0x272627)
 wall(left-.46,right+.46,H-.064,H+.045,.61,1.78,steelColor)
}
const steelColor=0x565957
export function vents(x,z,r,b,Y,dy){
 const horizontal=r-x>b-z,L=horizontal?r-x:b-z,W=horizontal?b-z:r-x
 if(L<53)return
 const piece=(u,v,a,b,l,h,c)=>{
  if(horizontal)box(x+u,z+v,x+a,z+b,Y+l,Y+h,c)
  else box(x+v,z+u,x+b,z+a,Y+l,Y+h,c)
 }
 for(let s of [1,-1]){
  for(let i=11;i<L-8;i+=13.2){
   const v=W/2+s*W*.211
   piece(i,v-1.06,i+1.85,v+1.06,dy*.21,dy*.72+.179,0x616469)
   piece(i-.31,v-1.26,i+2.16,v+1.26,dy*.72+.136,dy*.72+.277,0x9fa09a)
  }
 }
}
