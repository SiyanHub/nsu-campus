// E5, calibrated to the same survey grid as the adjacent teaching blocks.
// 4421, frames 378/405: south stair, silver handrails, square windows,
// sloping red metal hoods, grey plinth and staked trees. Frame 864: north
// and west fronts, recessed courts, white roof wells and the parking strip.
// The roof heights, door intervals and internal divisions remain estimates.
import {p,box,pad,loc,ground,meta,rect,rand} from './mesh.mjs'
import {tools,paint} from './barrier-parts.mjs'
export {e5Approach,e5Planting} from './e5-site.mjs'
const {min,max,round,hypot}=Math
const shell=0xf8f8f2,limestone=paint.limestone,dark=0x25292c,alu=0x949fa1
const tint=[0x30434c,0x263940,0x3b4f55,0x2e3c45,0x263842]
const baseH=1.198
// [west, east, window rows, bays, stair bay]. A window row need not be a
// full storey. On the north there are also bands of smaller clerestories.
const south=[[797,815,3,2],[815,863,2,7,3],[863,893,3,4],[893,935,2,6,2],[935,974,2,5],[974,1012,3,5,1],[1012,1040,2,4],[1040,1068,3,4,1]]
const north=[[796,846,2,7],[846,866,3,2],[866,902,2,5],[902,932,3,4],[932,985,2,7],[985,1015,3,4],[1015,1065,2,7]]
const storeys=[0,2,4,4,2,0]
const height=n=>baseH+4.138*n+.571

function advanceSeed(q,j){
 const corners=rect(...q.rects[j])
 for(let k=0;k<4;k++){
  const [x,z]=corners[k],[u,v]=corners[(k+1)%4]
  const L=hypot(u-x,v-z),dx=(u-x)/L,dz=(v-z)/L
  if(L<10)continue
  const n=max(1,round((L-3)/8.2))
  for(let i=0;i<n;i++){
   const t=1.5+(i+.5)*(L-3)/n
   const a=x+dx*t+dz,b=z+dz*t-dx
   if(q.rects.some(([l,t,r,bottom],m)=>m!==j&&a>l&&a<r&&b>t&&b<bottom))continue
   for(let f=0;f<q.levels;f++){rand();rand()}
  }
 }
}
// Local coordinates are metres. Positive d points from the masonry to
// the street, so lettering is read in the same direction as built.
function wall(u,v,du,dv,base){
 const map=(s,d)=>[u+2*(du*s-dv*d),v+2*(dv*s+du*d)]
 const f=tools((s,y,d)=>p(...map(s,d),base+y))
 const panel=(l,r,b,h,d,col,mat=0)=>f.quad([l,b,d],[r,b,d],[r,h,d],[l,h,d],col,mat)
 const solid=(l,b,r,d)=>{
  const pts=[[l,b],[r,b],[r,d],[l,d]].map(([x,z])=>loc(...map(x,z)))
  meta.obstacles.push({id:'E5',pts})
 }
 return {...f,panel,map,solid}
}
function windowPane(f,l,r,b,h,k,slim=false,door=false){
 const {panel,quad}=f
 const m=(l+r)/2,D=.166,col=tint[Math.abs(k)%tint.length]
 panel(l-.03,r+.03,b-.039,h+.03,.128,dark)
 for(const x of [l-.03,r+.03])quad([x,b-.05,.111],[x,b-.05,.392],[x,h+.03,.392],[x,h+.03,.111],0x918b7d)
 quad([l,b-.05,.145],[r,b-.05,.145],[r,b-.05,.427],[l,b-.05,.427],0x999689)
 panel(l+.066,r-.066,b+.078,h-.062,D,col,paint.glass)
 if(slim)return
 const transom=h-(door?.547:.714)
 panel(l,r,transom-.053,transom+.048,.209,0x202626)
 panel(l,r,transom+.058,transom+.093,.214,0x5e6261)
 for(const x of door?[m]:[m-(r-l)*.253,m+(r-l)*.253])panel(x-.034,x+.034,b,h,.211,0x23272a)
 if(door){
  for(const x of [m-.144,m+.144])f.tube([x,b+.743,.265],[x,b+1.27,.265],.017,alu,paint.steel,6)
  return
 }
 // A few open casements give the frame its depth from an oblique view.
 if(k%9===2&&h-b>1.6){
  const r0=l+(r-l)*.22
  quad([l+.074,b+.131,.461],[r0,b+.131,.461],[r0,transom-.09,.241],[l+.074,transom-.09,.241],0x42575e,paint.glass)
  quad([l+.065,b+.084,.469],[r0,b+.084,.469],[r0,b+.143,.469],[l+.065,b+.143,.469],dark)
 }
 if(k%3!==1)panel(l+.011,r-.011,b+.315,b+.356,.216,0x666a68)
}
// A folded canopy with sloping returns and a rolled lower lip. Its depth
// matters in the oblique walking view along the south service road.
function hood(f,l,r,h,small=false){
 const scale=small?.8:1,profile=[[.172,.739],[.513,.635],[.714,.471],[.757,.338],[.757,-.374],[.711,-.451],[.512,-.609],[.174,-.609]]
 const reds=[0xb85a50,0xc3635b,0xb35451,0xb34f49,0xa0423d,0x8b3c39,0x713631]
 const shape=profile.map(([z,y])=>[z*scale,h+y*scale])
 const coord=([z,y],x)=>[x,y,z]
 for(let i=1;i<shape.length;i++){
  const a=shape[i-1],b=shape[i]
  f.quad(coord(a,l),coord(a,r),coord(b,r),coord(b,l),reds[i-1])
 }
 for(const x of [l,r])for(let i=2;i<shape.length;i++)f.tri(coord(shape[0],x),coord(shape[i-1],x),coord(shape[i],x),0x7b3c39)
 const seams=max(2,round((r-l)/.913))
 for(let i=1;i<seams;i++){
  const x=l+i*(r-l)/seams
  f.panel(x-.006,x+.006,h-.361*scale,h+.337*scale,.758*scale+.006,0x86372f)
 }
}
function stairs(f,mid){
 const width=3.474,run=2.186,back=3.941,door=.329
 const {map,box,tube,solid}=f
 const start=loc(...map(mid-width/2,back)),finish=loc(...map(mid-width/2,door))
 const w=hypot(finish[0]-start[0],finish[1]-start[1])
 const base=f.at(0,0,0)[1],bottom=ground(...map(mid,back))+.076-base
 const n=max(6,round((baseH-bottom)/.164)),rise=(baseH-bottom)/n
 const l=mid-width/2,r=mid+width/2
 for(let i=0;i<n;i++){
  const d=back-run*i/n,y=bottom+rise*(i+1)
  box(l,d-run/n-.004,r,d,bottom-.156,y,0xdad9d3)
  box(l,d-.047,r,d+.006,y-.014,y+.006,0xb8b8b4)
 }
 box(l,door,r,back-run,bottom-.21,baseH,0xd8d8d1)
 for(const x of [l+.056,r-.056]){
  const lo=bottom+rise,hi=baseH
  const coords=[[back-.044,lo],[back-run*.52,lo+(hi-lo)*.52],[back-run,hi],[door+.114,hi]]
  for(const [z,h] of coords){
   tube([x,h-.126,z],[x,h+1.029,z],.026,alu,paint.steel,8)
   tube([x,h-.036,z],[x,h+.04,z],.046,0x727c82,paint.steel,8)
  }
  for(let j=0;j<coords.length-1;j++){
   const [z,h]=coords[j],[v,t]=coords[j+1]
   for(const y of [.145,1.026])tube([x,h+y,z],[x,t+y,v],y>.8?.031:.015,0xc1c6c5,paint.steel,8)
   const count=round((z-v)/.169)
   for(let i=1;i<count;i++){
    const a=i/count,d=z+(v-z)*a,b=h+(t-h)*a
    tube([x,b+.139,d],[x,b+1.026,d],.0095,0xb6bdbf,paint.steel,5,.0095,false)
   }
  }
  solid(x-.039,door,x+.039,back)
 }
 const [x,z]=start
 ;(meta.stairs??=[]).push({id:'E5',x,z,ux:(finish[0]-x)/w,uz:(finish[1]-z)/w,
  w,l:width,side:1,y:base+baseH+.002,run:run-.054,risers:n,rise,estimated:true})
 const [u,v]=map(mid,9.29)
 const stem=[map(mid,door),map(mid,back),[u,v]]
 meta.paths.push([width,stem.map(pt=>loc(...pt))])
}
function bank(f,L,n,bays,{entry=-1,showHoods=true,outer=false,slits=false,quiet=false}={}){
 const H=height(n),pitch=L/bays,W=min(2.68,pitch*.725),D=outer?.589:.418
 const {panel,box}=f
 panel(0,L,-1.68,H,.085,shell,limestone)
 panel(0,L,-1.1,baseH-.091,.348,0x9b9991,paint.granite)
 box(0,.08,L,.417,baseH-.131,baseH-.017,0xe0ded8)
 for(let i=0;i<bays;i++){
  const t=pitch*(i+.5),door=i===entry
  const edge=slits&&(i===0||i===bays-1)
  const a=t-W*.5,b=t+W*.5
  if(!edge){
   if(door){
    stairs(f,t)
    box(a-.179,.071,b+.179,1.59,4.148,4.261,0xb9bdbe)
    box(a-.179,1.476,b+.179,1.63,4.012,4.183,0x727b7b)
    for(const x of [a-.095,b+.095])box(x-.089,.058,x+.089,.321,baseH-.011,4.18,0xbbbaae)
   }else box(a-.081,.085,b+.081,.452,baseH+.246,baseH+.39,0xd5cdc4)
   for(let k=0;k<n;k++){
    const bottom=baseH+k*4.138+(k===0&&door?0:k===0?.403:.459),top=baseH+(k+1)*4.138-.937
    windowPane(f,a,b,bottom,top,i*5+k+round(L),false,k===0&&door)
   }
   if(showHoods)hood(f,a-.118,b+.118,baseH+3.782,!outer)
   if(outer&&n===2)panel(a,b,H-1.11,H-.497,.149,0x263238,paint.glass)
  }else{
   for(const x of [t-.653,t+.653])windowPane(f,x-.249,x+.249,baseH+.432,H-1.241,i,true)
  }
 }
 for(let i=0;i<=bays;i++){
  const c=i*pitch,r=quiet?.181:min(.391,pitch*.106)
  const a=max(0,c-r),b=min(L,c+r)
  box(a,.071,b,D,baseH-.042,H+(outer?.234:.013),shell,limestone)
  if(outer){
   box(a-.032,.065,b+.032,D+.076,H+.229,H+.317,0xd2d3cb)
   if(i<bays&&n===2){
    const m=c+pitch*.5
    f.tri([c+.112,H+.047,.184],[m,H+.695,.184],[c+pitch-.112,H+.047,.184],0xf7f6ef,limestone)
    f.quad([c+.112,H+.047,.213],[m,H+.695,.213],[m,H+.695,-1.824],[c+.112,H+.047,-1.824],0x858b8e)
    f.quad([m,H+.695,.213],[c+pitch-.112,H+.047,.213],[c+pitch-.112,H+.047,-1.824],[m,H+.695,-1.824],0x9ba1a3)
   }
  }
 }
 box(0,-.041,L,.152,H-.071,H+.078,0xa3a6a5)
}
function roof(x,z,r,b,y,n,service=false){
 const h=y+height(n),W=(r-x)/2,D=(b-z)/2
 const f=wall(x,z,1,0,h),{box}=f
 box(0,0,W,D,-.167,.015,service?0xcbcbc3:0xd8d5cf)
 for(const a of [0,D-.194])box(0,a,W,a+.194,0,.57,0xd6d3ca)
 for(const a of [0,W-.194])box(a,.194,a+.194,D-.194,0,.576,0xd6d3ca)
 if(!service)return
 // Vents, white membrane strips and a row of small condenser housings.
 const col=[0xd4d5d2,0xc1c7c4,0xb1b8b8]
 const count=round(W/4.72)
 for(let i=0;i<count;i++)box(.44+i*(W-.88)/count,1.41,.423+(i+1)*(W-.88)/count,D-1.55,.025,.044,col[i%3])
 for(let i=0;i<min(5,round(W/3.3));i++){
  const a=1.84+i*1.546
  box(a,3.12,a+1.182,3.82,.073,1.045,0xcaccc9)
  box(a+.093,3.789,a+1.083,3.844,.136,.934,0x616766)
  for(let k=0;k<6;k++)box(a+.129,3.847,a+1.024,3.859,.194+.125*k,.22+.125*k,0x919592)
  box(a-.06,3.056,a+1.217,3.851,1.054,1.176,0xe2e2dd)
 }
 if(W>15){
  const x=W*.57
  for(const k of [0,1.32])box(x+k,D-4.37,x+1.117+k,D-3.612,.164,1.086,0xd9d8d1)
  for(const k of [.48,1.47])box(x+k,D-4.434,x+k+.17,D-3.532,.145,1.101,0x9e4941)
  box(x-.206,D-4.373,x+2.563,D-4.181,.068,.187,0x7f3934)
 }
}
// The raised corners are largely solid and have a short bank of dark
// roof glazing. The western view also shows a recessed, level entrance.
function endBlock(f,L,H,label,door=true){
 const {box,panel}=f
 panel(0,L,-1.28,H,.116,shell,limestone)
 panel(0,L,-1.22,.46,.154,0xaaa6a0,paint.granite)
 box(0,.023,L,.296,H-.073,H+.079,0xb6b4b0)
 const m=L*(label?.33:.71)
 box(0,0,.487,.468,.034,H+.524,shell,limestone)
 box(L-.761,0,L,.468,.034,H+.524,shell,limestone)
 const v=label?L*.543:L*.284
 const a=v-1.871,b=v+1.871
 f.quad([a,H-.464,.342],[b,H-.464,.342],[b,H+.426,-.451],[a,H+.426,-.451],0x667480)
 for(let k=0;k<9;k++){
  const t=a+(b-a)*k/8
  f.quad([t,H-.42,.34],[t+.04,H-.42,.34],[t+.04,H+.438,-.405],[t,H+.438,-.405],0xa7adae)
 }
 if(door){
  panel(m-1.624,m+1.624,-.56,3.04,.157,0x5d6060)
  windowPane(f,m-1.438,m+1.438,.004,2.83,2,false,true)
  box(m-2.01,.052,m+2.01,2.613,3.028,3.268,0xc4c1b4)
  for(const t of [m-1.774,m+1.774]){
   box(t-.108,2.178,t+.108,2.434,-.61,3.07,0x898987)
   f.solid(t-.108,2.178,t+.108,2.434)
  }
  windowPane(f,m-1.113,m+1.113,3.856,H-1.74,1)
 }
 if(label){
  // Raised E5 characters above the south-west corner.
  const s=L-1.435,y=H-1.546
  const mark=(x0,y0,x1,y1)=>box(s+x0,.091,s+x1,.238,y+y0,y+y1,0x6c6964)
  mark(-.589,0,-.503,.816)
  for(const h of [0,.359,.73])mark(-.504,h,-.111,h+.086)
  for(const h of [0,.359,.73])mark(.073,h,.552,h+.086)
  mark(.073,.443,.156,.743);mark(.467,.081,.552,.362)
 }
}
function wingEnds(q,j,base){
 const [x,z,r,b]=q.rects[j]
 const n=storeys[j],H=height(n),L=(b-z)/2,W=(r-x)/2
 box(x,z,r,b,base-1.82,base+H,0xb6ada0)
 roof(x,z,r,b,base,n,n===2)
 bank(wall(x,z,0,1,base),L,n,6,{showHoods:j!==4,slits:j===1})
 bank(wall(r,b,0,-1,base),L,n,6,{showHoods:j!==1,slits:j===4})
 // High end walls of each raised middle court clear the connecting roofs.
 if(n>2){
  for(const f of [wall(r,z,-1,0,base),wall(x,b,1,0,base)]){
   f.panel(0,W,8.512,H,.133,shell,limestone)
   for(let i=0;i<7;i++){
    const m=W*(i+.5)/7
    for(let k=2;k<n;k++)windowPane(f,m-1.048,m+1.048,baseH+4.138*k+.647,baseH+4.138*k+3.154,i+k)
   }
  }
 }
 return base+H+(n===2?1.223:.592)
}

export function e5Elevation(q,j,base){
 advanceSeed(q,j)
 const [x,z,r,b]=q.rects[j]
 pad(x-2.03,z-2.03,r+2.03,b+2.03,0xd2c7af,.047)
 if(j!==0&&j!==5)return wingEnds(q,j,base)
 const isSouth=j===5
 for(const [l,h,n,bays,entry] of isSouth?south:north){
  const H=height(n),L=(h-l)*.5
  box(l,z,h,b,base-1.917,base+H,0xb6ada0)
  roof(l,z,h,b,base,n,true)
  const f=isSouth?wall(l,b,1,0,base):wall(h,z,-1,0,base)
  bank(f,L,n,bays,{entry,outer:true,slits:l===797||l===1015})
  const inside=isSouth?wall(h,z,-1,0,base):wall(l,b,1,0,base)
  const center=(l+h)*.5
  if(!q.rects.slice(1,5).some(([a,,d])=>center>a+2&&center<d-2))bank(inside,L,n,bays,{quiet:true,showHoods:false})
  if(n>2){
   const from=height(2)
   for(const [side,u,v,t]of [[-1,l,z,1],[1,h,b,-1]]){
    if(side<0&&u===x||side>0&&u===r)continue
    const f=wall(u,v,0,t,base)
    f.panel(0,(b-z)/2,from+.074,H,.047,shell,limestone)
   }
  }
 }
 endBlock(wall(x,z,0,1,base),(b-z)/2,height(isSouth?3:2),isSouth)
 endBlock(wall(r,b,0,-1,base),(b-z)/2,height(isSouth?3:2),false,false)
 return base+height(3)+1.19
}
