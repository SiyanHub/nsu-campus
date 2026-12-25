// Historical tour 36866 / 41130. Local +v points out of the entrance,
// +u is camera-right. One court opens toward the southern plaza and the
// second toward the western pedestrian walk. Canopy stairs are mirrored.
import {box,p,post,rect,loc,meta,quad,pad,ground,face,tone,ellipse,flat,line} from './mesh.mjs'
import {bicycleRow} from './cycles.mjs'
import {classroom} from './plan.mjs'
import {projectQuad} from './court.mjs'
const stone=0xbcae99,slate=0x485057,plaster=0xedede8,putty=0xd9dbd7
const trim=0xb9bbb9,frame=0x48515a,pane=0x345268,shadow=0x202831,white=0xe5e7e4
const {abs,sin,cos,PI,min,max}=Math

export function pairedClassrooms(q,y,title){
 const last=q.id==='A7',sign=last?-1:1
 const xy=(u,v)=>classroom(q.id,u,v)
 const at=(u,v,h)=>p(...xy(u,v),y+h)
 const bounds=(x,z,r,b)=>{
  const [i,j]=xy(x,z),[a,c]=xy(r,b)
  return [min(i,a),min(j,c),max(i,a),max(j,c)]
 }
 const fill=(x,z,r,b,l,h,c)=>box(...bounds(x,z,r,b),y+l,y+h,c)
 const mass=(x,z,r,b)=>meta.obstacles.push({id:q.id,pts:rect(...bounds(x,z,r,b)).map(b=>loc(...b))})
 const pave=(x,z,r,b,c,offset)=>pad(...bounds(x,z,r,b),c,offset)
 const ledge=(u,v,w,h)=>post(...xy(u,v),w,y-.42,y+h,trim,12)
 const levels=3,H=12.5
 const campusFace=(x,v,h,d)=>at(x,v+d,h)
 const finish=(x,z,r,b,h)=>{
  fill(x,z,r,b,-1.8,h,plaster)
  fill(x-.09,z-.09,r+.09,b+.09,-1.62,.46,0x958370)
  fill(x,z,r,b,h,h+.15,0x727577)
  for(const [l,t,s,f]of [[x,z,x+.38,b],[r-.38,z,r,b],[x,z,r,z+.38],[x,b-.38,r,b]]){
   fill(l,t,s,f,h+.06,h+.84,0x888d90)
   fill(l-.085,t-.085,s+.085,f+.085,h+.82,h+.94,0xc0c3c2)
  }
 }
 function airConditioner(x,v,side=false){
  let a=side?.81:1.16,b=side?1.16:.81
  fill(x-a,v-b,x+a,v+b,H+.185,H+1.04,0xd3d7d6)
  fill(x-a+.115,v+b,x+a-.115,v+b+.04,H+.27,H+.934,0x495056)
  fill(x-a+.08,v-b+.13,x+a-.06,v+b-.1,H+1.038,H+1.074,0xe3e6e1)
 }
 // Plate glass inset in light coloured piers. Two staggered groups alternate
 // narrow lights and wider, subdivided openings.
 function wall(x,z,dx,dz,lo,hi,span=4.44,inner=false,skip=0){
  const point=(u,h,d)=>at(x+u*dx-dz*d,z+u*dz+dx*d,h)
  const rect=(l,r,h,k,d,c)=>quad(point(l,h,d),point(l,k,d),point(r,k,d),point(r,h,d),c)
  const n=Math.max(2,Math.round((hi-lo)/span)),step=(hi-lo)/n
  for(let i=0;i<n;i++){
   const u=lo+(i+.5)*step
   if(skip&&abs(u)<skip)continue
   const narrow=(i%4===0||i%4===1)
   const size=(narrow?.198:.337)*step
   for(let j=0;j<levels;j++){
    const h=.6+j*3.89,k=h+(inner?2.85:2.76)
    const w=u-size,r=u+size
    rect(w-.12,r+.12,h-.08,k+.135,.038,shadow)
    const reflection=sin(i*367.5+j*17.3)
    rect(w,r,h,k,.071,tone(pane,.88+.21*reflection))
    for(let v of [w,r,(w+r)/2])rect(v-.036,v+.036,h,k,.129,trim)
    for(let v of [h+.51,k-.645])rect(w,r,v-.032,v+.032,.116,trim)
    rect(w-.175,r+.175,h-.134,h-.02,.138,putty)
    quad(point(w-.16,h-.04,.07),point(w-.16,h-.04,.37),point(r+.16,h-.04,.37),point(r+.16,h-.04,.07),0xaaaead)
    if((i+j)%5===0&&!narrow){
     const v=(w+r)*.5
     quad(point(v,k-.666,.141),point(v,h+.62,.46),point(r,h+.62,.46),point(r,k-.666,.141),0x384a4c)
    }
   }
  }
  rect(lo,hi,H-.18,H+.025,.14,trim)
 }
 // Courtyard, pitched edges to the central drainage channel and inner paving.
 pave(-38,-29,38,29,0xcdbea1,.093)
 for(let v of [-13.2,-4,4.9,13.8])pave(-36.1,v,36.1,v+.19,0x74777b,.103)
 for(let x of [-28,28]){
  pave(x-6,-12,x+6,16,0x87a348,.129)
  for(let i=0;i<4;i++)post(...xy(x,-8+i*6),1.18,y,y+1.15+.45*sin(i),0x596a42,8,1.62)
 }
 for(let side of [-1,1]){
  const v0=side<0?-47:26.1,v1=side<0?-26.1:47
  finish(-49,v0,49,v1,H)
  wall(0,v1,1,0,side<0?-35.96:-48.1,side<0?35.96:48.1,4.37,side<0,12.6)
  wall(0,v0,-1,0,side<0?-48.1:-35.96,side<0?48.1:35.96,4.37,side>0,10.1)
  for(const d of [-1,1])for(const u of [14.2,17.1,20,29.6,32.5,35.45])
    airConditioner(u*d,side*44.81)
  const x0=side<0?-68:36,x1=side<0?-36:68
  finish(x0,-45,x1,46,H)
  wall(side*36,0,0,side,-26.05,26.05,4.13,true)
  const outside=side*68
  for(const v of [-27,-11,5,21]){
   airConditioner(side*52.6,v,true)
   airConditioner(side*52.6,v+2.78,true)
   airConditioner(side*52.6,v+5.56,true)
  }
  // Side returns visible on the wide admissions cylinder. The raised masonry
  // spine carries an overhanging slope. Glazed corner bays extend all the
  // way around to meet the open square in the high screen.
  const panel=(v,h,d)=>at(outside+side*d,v,h)
  const stripe=(a,b,h,k,d,c)=>quad(panel(a,h,d),panel(a,k,d),panel(b,k,d),panel(b,h,d),c)
  fill(outside,-36.8,outside+side*.43,36.8,-1.52,H+.31,0x46404a)
  for(let edge of [-1,1]){
   for(let i=0;i<4;i++){
    const z0=36.18+2.54*i,z1=z0+2.48,fn=(v,h,d)=>panel(edge*v,h,d)
    for(let j=0;j<5;j++){
     const h=.13+2.62*j
     projectQuad(fn,z0,z1,h,h+2.57,.474,[[649,374],[694,414],[685,535],[645,511]],2,2,
       edge>0?0xd9e1ef:0xabbdd1,24,1920,1080)
     stripe(edge*z0,edge*z1,h,h+.074,.53,shadow)
    }
    stripe(edge*z0,edge*(z0+.132),.01,13.27,.535,frame)
   }
   const v=edge*35.79
   fill(outside,v-.84,outside+side*1.16,v+.84,-.7,13.59,0x5a4e4d)
  }
  for(let i=0;i<15;i++){
   const a=-32.4+4.625*i
   const large=i===2||i===11
   const l=a-(large?2.79:.97),r=a+(large?2.79:.97)
   for(let floor=0;floor<3;floor++){
    const h=.75+floor*3.98,k=h+3.06
    stripe(l-.14,r+.14,h-.16,k+.14,.462,0x211e28)
    projectQuad(panel,l,r,h,k,.49,[[664,356],[721,385],[700,528],[651,510]],2,3,
      large?0xabbfd8:0xcee2ef,24,1920,1080)
    if(large)stripe(a-.073,a+.073,h,k,.57,frame)
    for(const v of [l,r])stripe(v-.059,v+.059,h,k,.55,trim)
    stripe(l,r,k-.74,k-.67,.56,slate)
    fill(outside+side*.45,l-.16,outside+side*.86,r+.16,h-.09,h+.03,0x756e6d)
   }
   if(large)for(let j=0;j<3;j++){
    const h=.75+j*3.98
    stripe(l,r,h-.89,h-.14,.5,0x323540)
   }
  }
  // Broad, grey standing seams with boxed fascia and a shadowed soffit.
  const roofPoint=(d,v,h)=>at(side*d,v,15.61-(d-50)*.113+h)
  for(let s of [-1,1]){
   const v=s*35.09
   for(let e of [-.32,.32])quad(at(side*50.07,v+e,12.39),roofPoint(50.07,v+e,-.13),roofPoint(70.09,v+e,-.13),at(side*70.09,v+e,12.39),0x544445)
   fill(side*50.13,v-.39,side*70.09,v+.39,11.83,12.41,0x544445)
   quad(roofPoint(50,v,-.38),roofPoint(50,v,0),roofPoint(73,v,0),roofPoint(73,v,-.38),0x39333b)
  }
  for(let h of [0,-.33])quad(roofPoint(50.14,-35.28,h),roofPoint(50.14,35.28,h),roofPoint(73,35.28,h),roofPoint(73,-35.28,h),h?0x494142:0x6a6a6b)
  quad(roofPoint(73,-35.28,-.38),roofPoint(73,-35.28,0),roofPoint(73,35.28,0),roofPoint(73,35.28,-.38),0x403239)
  for(let i=0;i<49;i++){
   const v=-34.63+1.44*i
   quad(roofPoint(50.18,v,.045),roofPoint(50.18,v+.079,.045),roofPoint(72.98,v+.079,.045),roofPoint(72.98,v,.045),0x85827e)
  }
  // Extended stone screens. Each square at the tip is a true opening.
  for(const dir of [-1,1]){
   const l=side*48.56,r=side*50.05
   const block=(s,t,h,k,c)=>fill(l,dir*s,r,dir*t,h,k,c)
   block(0,46.32,-.97,16.28,stone)
   block(46.32,55.87,-.97,12.03,stone)
   block(46.32,55.87,14.41,16.28,stone)
   block(46.32,48.36,12.03,14.41,stone)
   block(53.18,55.87,12.03,14.41,stone)
   block(0,55.87,16.28,16.41,0xbbbebf)
   mass(l,dir*45,r,dir*55.87)
   for(let v of [37.04,39.18,41.3]){
    for(let h of [1.13,4.92,8.75]){
     fill(r,v*dir,(r+side*.051),(v+.84)*dir,h,h+2.68,0x202b37)
    }
   }
   // Projecting glazed bays, including the corner photographed at A7.
   const u=side*68.22
   for(let i=0;i<4;i++){
    const left=side*(50.06+4.53*i)
    const right=left+side*4.53
    const fn=(x,h,d)=>at(side*x,dir*(46.37+d),h)
    for(let j=0;j<5;j++){
     const h=.13+2.62*j
     projectQuad(fn,abs(left),abs(right),h,h+2.57,.027,
      [[475,415],[526,395],[515,527],[462,539]],2,2,dir===1?0xf2f8ff:0xb7c3cc,24,1920,1080)
     fill(left,dir*46.40,right,dir*46.62,h,h+.081,shadow)
    }
    fill(left,dir*46.36,left+side*.152,dir*46.67,0,13.24,shadow)
   }
   fill(u,dir*46.19,u+side*.184,dir*46.64,-.13,13.31,frame)
  }
 }
 // Diagonal courtyard screen and stairway.
 for(let dir of [-1,1]){
  fill(-12.3,dir*26,12.3,dir*26.5,.25,11.78,shadow)
  for(let j=0;j<10;j++){
   const x=-12.17+j*2.43
   const uv=(u,h)=>at(u,dir*25.9,h)
   quad(uv(x,.32),uv(x+2.21,.32),uv(x+2.21,11.55),uv(x,11.55),0x375467)
   for(let h=1.86;h<11.5;h+=2.37)fill(x,dir*25.71,x+2.45,dir*25.97,h,h+.066,0x8a9394)
  }
 }
 for(let i=0;i<21;i++){
  const x=i*1.57-16.5,h=(i+1)*.158
  fill(x,-25.5,x+1.57,-20.5,.15,h+.19,0xc0c3be)
  fill(x,-20.8,x+.105,-20.6,h,h+1.16,0x969d9c)
 }


 // West/south portico. The two trapezoidal lattices are different in plan
 // and in elevation. The outer stairs remain outside the through passage.
 const v=x=>65.5+sign*x*.217
 const tick=(x,t,h)=>at(x,47+(v(x)-47)*t,h)
 const sill=(x,h)=>at(x,47.45+h*.13+sign*x*.125,h)
 fill(-12.62,46.81,12.62,47.34,-.4,12.07,slate)
 for(let i=0;i<12;i++){
  const x=-12+i*2
  fill(x,47.31,x+1.86,47.42,.29,4.91,i<3||i>8?0x294351:0x355367)
  fill(x,47.44,x+.114,47.54,.21,4.95,0xa6b3b7)
 }
 fill(-12.02,47.41,12.05,47.61,3.26,3.44,trim)
 for(let x of [-6,-2,2,6])fill(x-.13,47.43,x+.13,47.66,1.31,2.14,trim)
 for(let i=0;i<17;i++){
  const x=-12.32+i*1.46,r=x+1.45
  quad(sill(x,6.47),sill(r,6.47),sill(r,11.93),sill(x,11.93),0x3b5970)
  quad(sill(x,6.47),sill(x+.115,6.47),sill(x+.115,11.93),sill(x,11.93),white)
 }
 for(let j=0;j<10;j++){
  const h=6.43+j*.613
  const v=(x,h)=>at(x,47.57+h*.13+sign*x*.125,h)
  quad(v(-12.43,h),v(-12.43,h+.064),v(12.5,h+.064),v(12.5,h),trim)
 }
 for(let i=0;i<8;i++){
  const l=-12.5+i*3.125,r=l+3.125
  quad(tick(l,0,6.58),tick(l,1,6.32),tick(r,1,6.32),tick(r,0,6.58),0x566e87)
  const beam=(l,r)=>quad(tick(l,0,6.69),tick(l,1,6.5),tick(r,1,6.5),tick(r,0,6.69),white)
  beam(l,l+.31)
  if(i===7)beam(r-.31,r)
 }
 for(let j=0;j<=27;j++){
  const t=j/27,h=6.67-.191*t
  quad(tick(-12.65,t,h),tick(-12.65,t+.018,h),tick(12.65,t+.018,h),tick(12.65,t,h),white)
 }
 for(let f of [0,1]){
  quad(tick(-12.95,f,5.81),tick(-12.95,f,6.68),tick(12.95,f,6.68),tick(12.95,f,5.81),white)
  for(let side of [-1,1]){
   const x=12.93*side
   quad(tick(x,0,5.81),tick(x,0,6.68),tick(x,1,6.68),tick(x,1,5.81),white)
   quad(tick(12.29*side,1,5.85),tick(x,1,5.85),tick(x,0,5.85),tick(12.29*side,0,5.85),0xb3b6b9)
  }
 }
 for(let s of [-1,1]){
  const x=11.44*s,w=v(x)-1.24
  fill(x-.91,w-.81,x+.91,w+.81,-1,6.12,0xc0c1bd)
  mass(x-.91,w-.81,x+.91,w+.81)
  for(let h=.59;h<5.8;h+=.87)fill(x-.94,w-.82,x+.94,w+.82,h,h+.027,0xa7a8a6)
 }
 // Stair and cantilevered landing offset to the long edge of the canopy.
 const x=10.38*sign
 const vx=v(x)
 for(let j=0;j<17;j++){
  const w=vx+6.9-j*.698,k=.29+.161*j
  fill(x-1.6,w-.72,x+1.6,w,k-.33,k,0x9d9a86)
  if(!(j%2))for(let i of [-1,1])ledge(x+i*1.7,w-.1,.045,k+.91)
 }
 mass(x-1.73,vx-5,x+1.73,vx+7.14)
 for(let i of [-1,1]){
  const t=x+i*1.71
  quad(at(t,vx+6.89,1.18),at(t,vx+6.89,1.24),at(t,vx-4.84,3.96),at(t,vx-4.84,3.9),trim)
 }
 fill(x-1.94,47,x+1.94,vx-4.45,2.82,3.04,putty)
 // Distinct paving, recessed tree beds and approach to the north-facing side.
 pave(-49,46.41,49,61.6,0xd2c7af,.116)
 pave(-15.5,47.06,15.5,81,0xcdbea1,.119)
 for(let i of [-1,1]){
  for(const u of [21,33.5,44]){
   const [a,b]=xy(i*u,53.6)
   pave(i*u-3.49,50.1,i*u+3.49,57.09,0x87a348,.128)
   line(rect(...bounds(i*u-3.49,50.1,i*u+3.49,57.09)),.31,0x939591,.136,true)
  }
 }
 if(last){
  bicycleRow(xy,mass)
  pave(-66,61,65,75.2,0xd2c7af,.114)
  // Preserve the legible A7 lettering, reassigned to the west-facing fascia.
  fill(32.7,47.25,48.3,47.67,9.93,12.93,0x343e51)
  title('A7',692.15,1043.15,y+10.78,3.41,-90,0xe1e4e8,.06)
 }else{
  pave(-82,61,56,118.2,0x9a9992,.112)
  for(let i of [-1,1])for(let u of [19,31.65,44.28]){
   const x=u*i
   pave(x-3.14,73.9,x+3.14,80.32,0x87a348,.125)
   line(rect(...bounds(x-3.18,73.9,x+3.18,80.32)),.36,0xbdbcae,.137,true)
  }
 }
 return y+16.41
}
