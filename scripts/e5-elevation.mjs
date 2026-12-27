// E5 ground floor, upper galleries and street elevations.
// The 2025 floor diagrams constrain wing junctions. Frames 378, 405, 864
// and 918 constrain the visible steps, roof levels and masonry rhythm.
// Scale, materials and limits are recorded in sources/e5-fit.json.
import {p,box,pad,loc,ground,meta,rand} from './mesh.mjs'
import {tools,paint} from './barrier-parts.mjs'
import {flights,northLandings,westLandings} from './e5-register.mjs'
import {terrace} from './e5-roof.mjs'
export {e5Approach,e5Planting} from './e5-site.mjs'
const {min,max,round,hypot}=Math
const shell=0xf7f7f0,limestone=paint.limestone,dark=0x25292c,alu=0x949fa1
const tint=[0x30434c,0x263940,0x3b4f55,0x2e3c45,0x263842]
const baseH=1.198
const height=n=>baseH+4.138*n+.571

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
function stairs(f,mid,{width,hall}){
 const run=hall?2.304:2.186,back=3.941,door=.329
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
 box(l,hall?-1.147:door,r,back-run,bottom-.21,baseH,0xd8d8d1)
 if(hall)for(let k=1;k<10;k++){
  const u=l+(r-l)*k/10
  box(u-.006,-1.116,u+.006,back-run,baseH,baseH+.004,0xa09a90)
 }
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
 // A pedestrian can turn here without standing in the door leaf or pull.
 const stem=[map(mid,1.21),map(mid,back),[u,v]]
 meta.paths.push([width,stem.map(pt=>loc(...pt))])
}
function bank(f,L,n,bays,{showHoods=true,outer=false,slits=false,quiet=false,gables=false}={}){
 const H=height(n),pitch=L/bays,W=min(2.68,pitch*.725),D=outer?.589:.418
 const {panel,box}=f
 panel(0,L,-1.68,H,.085,shell,limestone)
 panel(0,L,-1.1,baseH-.091,.348,0x9b9991,paint.granite)
 box(0,.08,L,.417,baseH-.131,baseH-.017,0xe0ded8)
 for(let i=0;i<bays;i++){
  const t=pitch*(i+.5)
  const edge=slits&&(i===0||i===bays-1)
  const a=t-W*.5,b=t+W*.5
  if(!edge){
   box(a-.081,.085,b+.081,.452,baseH+.246,baseH+.39,0xd5cdc4)
   for(let k=0;k<n;k++){
    const bottom=baseH+k*4.138+(k===0?.403:.459),top=baseH+(k+1)*4.138-.937
    windowPane(f,a,b,bottom,top,i*5+k+round(L))
   }
   if(showHoods)hood(f,a-.118,b+.118,baseH+3.782,!outer)
   if(outer&&n===2&&!gables)panel(a,b,H-1.11,H-.497,.149,0x263238,paint.glass)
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
   if(gables&&i<bays&&n===2){
    const m=c+pitch*.5
    f.tri([c+.112,H+.047,.184],[m,H+.695,.184],[c+pitch-.112,H+.047,.184],0xf7f6ef,limestone)
    f.quad([c+.112,H+.047,.213],[m,H+.695,.213],[m,H+.695,-1.824],[c+.112,H+.047,-1.824],0x858b8e)
    f.quad([m,H+.695,.213],[c+pitch-.112,H+.047,.213],[c+pitch-.112,H+.047,-1.824],[m,H+.695,-1.824],0x9ba1a3)
   }
  }
 }
 box(0,-.041,L,.152,H-.071,H+.078,0xa3a6a5)
}
// The raised corners are largely solid and have a short bank of dark
// roof glazing. The western view also shows a recessed, level entrance.
function endBlock(f,L,H,label,door=true){
 const {box,panel}=f
 panel(0,L,-1.28,H,.116,shell,limestone)
 panel(0,L,-1.22,.46,.154,0xaaa6a0,paint.granite)
 box(0,.023,L,.296,H-.073,H+.079,0xb6b4b0)
 const m=(westLandings[label?1:0][1]-(label?209:131))*.5
 box(0,0,.487,.468,.034,H+.524,shell,limestone)
 box(L-.761,0,L,.468,.034,H+.524,shell,limestone)
 const v=label?L*.543:L*.284
 const a=v-1.871,b=v+1.871
 f.quad([a,H-.642,.482],[b,H-.642,.482],[b,H+.526,-.041],[a,H+.526,-.041],0x667480)
 for(let k=0;k<9;k++){
  const t=a+(b-a)*k/8
  f.quad([t,H-.639,.498],[t+.04,H-.639,.498],[t+.04,H+.533,-.029],[t,H+.533,-.029],0xa7adae)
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
// Each service leaf is modelled in the wall plane; the extra clearance
// section around its projection comes from the GLB, as for the handrails.
function serviceDoor(f,m){
 const {box,panel}=f
 box(m-1.26,.053,m+1.26,.295,-.18,2.716,0xb6b2a7)
 for(const t of [m-.998,m+.008]){
  panel(t,t+.99,.033,2.474,.312,0xbdb6a5)
  panel(t+.253,t+.696,1.314,2.137,.33,0x364852,paint.glass)
 }
 for(const k of [-1,1])f.tube([m+k*.119,.91,.37],[m+k*.119,1.329,.37],.021,alu,paint.steel,6)
 box(m-1.477,.11,m+1.477,1.045,2.671,2.772,0xc7c2b3)
}
function courtWall(f,L,n){
 // The raised west/east spans have a central pier between paired window
 // groups. Small full-height slots flank the larger dark window reveals.
 const H=height(n)
 f.panel(0,L,-1.71,H,.088,shell,limestone)
 f.panel(0,L,-1.06,baseH-.064,.162,0x9f9b92,paint.granite)
 const pitch=(L-5.32)/2
 for(const x of [1.208,2.041,L-2.041,L-1.208])
  for(let k=0;k<n;k++)windowPane(f,x-.282,x+.282,baseH+4.138*k+.62,baseH+4.138*k+3.212,k,true)
 for(const x of [2.66,L*.5]){
  const a=x+.339,b=x+pitch-.339
  for(let k=0;k<n;k++){
   const z=baseH+4.138*k+.647
   for(let j=0;j<3;j++){
    const l=a+(b-a)*j/3+.072,r=a+(b-a)*(j+1)/3-.072
    windowPane(f,l,r,z,z+2.538,k+j*3)
   }
   f.box(a-.086,.104,b+.086,.52,z-.345,z-.198,0xd7d2c8)
  }
  f.box(a-.058,.138,b+.058,.58,baseH+3.43,baseH+4.226,0xb04b49)
  f.box(a-.071,.123,b+.071,.604,baseH+4.226,baseH+4.304,0xd4cebd)
 }
 for(const x of [0,L*.5-.162,L-.324])f.box(x,.08,x+.324,.451,baseH-.1,H+.114,shell,limestone)
}
// West elevation, photographed above the parking lane. A broad stone
// frame surrounds two groups of narrow lights and six larger bays.
function westFace(f,L){
 const H=height(2)
 f.panel(0,L,-1.54,H,.106,shell,limestone)
 f.panel(0,L,-1.24,.374,.168,0xaaa89f,paint.granite)
 for(const x of [1.171,2.722,L-1.171,L-2.722])
  for(const y of [.489,4.885])windowPane(f,x-.308,x+.308,y,y+3.881,0,true)
 const b=(L-8.38)/6
 for(let i=0;i<6;i++){
  const x=4.19+b*(i+.5)
  const r=b*(i===2||i===3?.339:.431)
  for(let k=0;k<2;k++)windowPane(f,x-r,x+r,.861+k*4.132,3.946+k*4.132,3*i+k)
 }
 for(const [i,j]of [[0,2],[2,3],[3,4],[4,6]])hood(f,4.25+b*i,4.13+b*j,4.408,true)
 for(const x of [0,3.694,4.19+2*b-.274,4.19+4*b-.274,L-4.223,L-.543]){
  const r=x+.543
  f.box(x,.071,r,.437,-.2,H+.369,shell,limestone)
  f.box(x-.033,.061,r+.033,.54,H+.351,H+.45,0xbebeb4)
 }
 f.box(0,.028,L,.236,H-.034,H+.09,0xabaca5)
}

function southPortal(base,q,L,R,n){
 const f=wall(q.u,231,1,0,base)
 const half=(R-L)/4,H=height(n),{box,panel}=f
 const start=q.hall?-1.188:0
 // Shade and depth in the two wider halls are from the projecting side
 // walls and deep lintel. There is no implied through-route indoors.
 panel(-half,half,-1.35,H,start+.074,0xddd9ce,limestone)
 for(const x of [-half,half-.334])box(x,start-.08,x+.334,.521,-.84,H+.112,shell,limestone)
 if(q.hall){
  const w=q.width*.5-.287
  const inset=wall(q.u,231+2*start,1,0,base)
  box(-half,start,half,.22,4.485,5.418,0xb8b6ad,paint.concrete)
  box(-w-.449,.088,w+.449,.399,4.51,4.628,0x737b7d)
  for(let k=0;k<4;k++){
   const a=-w+2*w*k/4,b=-w+2*w*(k+1)/4
   windowPane(inset,a+.092,b-.092,baseH+.015,4.391,k,false,k===1||k===2)
   for(let j=1;j<n;j++){
    const y=baseH+4.138*j+.397
    windowPane(inset,a+.077,b-.077,y,y+2.819,k+j)
   }
  }
  for(const x of [-w,-w*.5,0,w*.5,w])
   box(x-.104,start+.091,x+.104,start+.434,baseH,4.511,0x6a6e6a)
  panel(-w,w,5.034,5.348,.234,0x656b69)
  for(let k=1;k<14;k++)panel(-w+2*w*k/14-.031,-w+2*w*k/14+.031,5.035,5.348,.24,0x959f9e)
 }else{
  const w=1.304
  windowPane(f,-w,w,baseH+.005,4.016,1,false,true)
  for(const x of [-w-.113,w+.113])box(x-.089,.058,x+.089,.321,baseH-.011,4.18,0xbbbaae)
  box(-w-.203,.061,w+.203,1.604,4.128,4.261,0xc1c2bd)
  box(-w-.203,1.481,w+.203,1.653,4.012,4.183,0x858b89)
  hood(f,-w-.217,w+.217,baseH+3.782)
  for(let k=1;k<n;k++){
   const y=baseH+4.138*k
   windowPane(f,-w,w,y+.459,y+3.201,k)
  }
 }
 stairs(f,0,q)
}

function cap(l,z,r,b,base,n,kind){
 const h=height(n)
 terrace(wall(l,z,1,0,base+h),(r-l)/2,(b-z)/2,kind)
 return base+h+(kind==='tall'?.954:.62)
}
function transverseWing(q,j,base){
 const [x,z,r,b,n]=q.rects[j],H=height(n),L=(b-z)/2,W=(r-x)/2
 box(x,z,r,b,base-1.82,base+H,0xb6ada0)
 const top=cap(x,z,r,b,base,n,j===1?'west':j===4?'east':'tall')
 const west=wall(x,z,0,1,base),east=wall(r,b,0,-1,base)
 if(j===1)westFace(west,L)
 else courtWall(west,L,n)
 if(j===4)bank(east,L,n,7,{slits:true,outer:true})
 else courtWall(east,L,n)
 if(j===1||j===4){
  // Short stone returns beside the recessed ends of the long wing.
  for(const f of [wall(r,z,-1,0,base),wall(x,b,1,0,base)])f.panel(0,W,-1.013,H,.029,shell,limestone)
 }else{
  for(const f of [wall(r,z,-1,0,base),wall(x,b,1,0,base)]){
   f.panel(0,W,height(2)-.162,H,.091,shell,limestone)
   for(let i=0;i<7;i++){
    const m=W*(i+.5)/7
    windowPane(f,m-1.048,m+1.048,height(2)+.578,H-.89,i+3)
   }
  }
 }
 return top
}
function northFront(base,x,z,r,b){
 const H=height(2)
 box(x,z,r,b,base-1.917,base+H,0xb6ada0)
 cap(x,z,r,b,base,2,'north')
 // Stepped profiles alternate with short ridged metal hoods. The two
 // full-height interruptions are quiet service doors facing the street.
 for(const [l,h,n,gables] of [
  [796,816,2,true],[816,840,3,false],[840,848.6,1,true],
  [856.6,866,1,true],[866,908,5,false],[948,989,5,false],
  [989,1015,3,true],[1015,1043.2,3,false],[1051.2,1065,2,true]
 ])bank(wall(h,z,-1,0,base),(h-l)/2,2,n,{outer:true,gables})
 for(const [u] of [northLandings[0],northLandings[3]]){
  const f=wall(u,z,-1,0,base)
  f.panel(-2,2,-1.3,H,.079,shell,limestone)
  serviceDoor(f,0)
  windowPane(f,-1.16,1.16,5.6,8.603,3)
  hood(f,-1.21,1.21,4.394,true)
 }
 endBlock(wall(x,z,0,1,base),(b-z)/2,H,false)
 endBlock(wall(r,b,0,-1,base),(b-z)/2,H,false,false)
 return base+H+2.54
}
function frontExtension(x,z,r,b,base){
 const H=height(2)+.48,L=(b-z)/2,W=(r-x)/2
 box(x,z,r,b,base-1.53,base+H,0xd8d2c5)
 const f=wall(r,z,-1,0,base)
 f.panel(0,W,-1.234,H,.108,shell,limestone)
 for(let i=0;i<4;i++){
  const s=W*(i+1)/5
  for(let k=0;k<2;k++)windowPane(f,s-.901,s+.901,.934+k*4.204,4.134+k*4.204,i+k)
  hood(f,s-.921,s+.921,4.658,true)
 }
 f.box(0,-.049,W,.254,H-.037,H+.087,0xabafa7)
 for(const side of [wall(x,z,0,1,base),wall(r,b,0,-1,base)]){
  side.panel(0,L,-1.09,H,.106,shell,limestone)
  side.panel(0,L,-.89,.221,.169,0xa39f93,paint.granite)
  side.box(0,.09,L,.24,H-.096,H+.09,0xb8b6ae)
 }
 serviceDoor(wall(x,z,0,1,base),2.7)
 serviceDoor(wall(r,b,0,-1,base),2.3)
 terrace(wall(x,z,1,0,base+H),W,L)
 return base+H+.64
}
function southFront(base,x,z,r,b){
 const bounds=[[836.3,866],[894.6,902.32],[953.71,961.43],[988.73,1018.43]]
 const modules=[[x,836.3,3,5],[866,894.6,3,4],[902.32,911,3,1],[911,945,2,5],[945,953.71,3,1],[961.43,988.73,3,4],[1018.43,r,3,6]]
 for(const [l,h,n,bays] of modules){
  const H=height(n)
  box(l,z,h,b,base-1.92,base+H,0xb6ada0)
  cap(l,z,h,b,base,n,'plain')
  bank(wall(l,b,1,0,base),(h-l)/2,n,bays,{outer:true,slits:l===x||h===r})
 }
 const lower=height(2)
 for(const [u,t,v] of [[911,-1,b],[945,1,z]]){
  wall(u,v,0,t,base).panel(0,(b-z)/2,lower-.052,height(3),.074,shell,limestone)
 }
 for(const [i,q] of flights.entries()){
  const [l,h]=bounds[i],back=q.hall?b-2.376:b
  box(l,z,h,back,base-1.92,base+height(3),0xb6ada0)
  if(q.hall)box(l,back,h,b,base+height(3)-.36,base+height(3),0x9d988f)
  cap(l,z,h,b,base,3,'plain')
  southPortal(base,q,l,h,3)
 }
 endBlock(wall(x,z,0,1,base),(b-z)/2,height(3),true)
 endBlock(wall(r,b,0,-1,base),(b-z)/2,height(3),false,false)
 return base+height(3)+.857
}
// The plan shows stairs pushing into the two outer courts. Their backs
// are visible beneath low flat caps in the northwest flyover. The western
// cap is the clearer of the two. Use the same section at the eastern end.
function courtReturn(u,v,base){
 const l=u-10.125,r=u+10.125,z=v-14.25,H=height(2)
 box(l,z,r,v,base-1.71,base+H,0xb5afa1)
 const front=wall(r,z,-1,0,base)
 front.solid(0,-7.125,10.125,0)
 for(const [f,W,n] of [[front,10.125,4],[wall(l,z,0,1,base),7.125,3],[wall(r,v,0,-1,base),7.125,3]]){
  f.panel(0,W,-1.55,H,.074,shell,limestone)
  for(let j=0;j<n;j++){
   const a=.34+(W-.68)*j/n,b=.34+(W-.68)*(j+1)/n
   for(const h of [1.863,5.994])windowPane(f,a+.074,b-.074,h,h+2.901,j)
  }
  f.box(0,.061,W,.383,H-.173,H+.189,0xdcdad1,limestone)
 }
 const deck=wall(l,z,1,0,base+H)
 deck.box(0,0,10.125,7.125,-.074,.08,0xb1b6b2)
 for(const x of [.18,5.09]){
  deck.box(x,.469,x+4.798,6.627,.08,.227,0x898b89)
  deck.box(x+.099,.561,x+4.694,6.534,.223,.25,0xb4b8b3)
 }
}
function courtEnds(q,isSouth,base){
 const rows=q.rects
 for(let i=1;i<=3;i++){
  const west=rows[i][2],east=rows[i+1][0],v=rows[i][isSouth?3:1]
  const f=isSouth?wall(east,v,-1,0,base):wall(west,v,1,0,base)
  const L=(east-west)/2,n=isSouth&&i!==2?3:2
  bank(f,L,n,4,{quiet:true,showHoods:false})
  if(isSouth&&i!==2)courtReturn(flights[i===1?0:3].u,v,base)
  if(!isSouth){
   pad(west,rows[i][1],east,rows[i][3],0xb5b7ac,.026)
   for(const x of [west+2.106,east-2.106])
    pad(x-.14,rows[i][1]+2,x+.14,rows[i][3]-2,0x6c716c,.039)
  }
 }
}

export function e5Elevation(q,j,base){
 // The earlier procedural block consumed 1,440 draws. Keep subsequent
 // buildings and plant variants stable across this local reconstruction.
 if(j===0)for(let n=0;n<1440;n++)rand()
 const [x,z,r,b]=q.rects[j]
 pad(x-2.03,z-2.03,r+2.03,b+2.03,0xd2c7af,.047)
 if(j===6)return frontExtension(x,z,r,b,base)
 if(j!==0&&j!==5)return transverseWing(q,j,base)
 courtEnds(q,j===5,base)
 return j===5?southFront(base,x,z,r,b):northFront(base,x,z,r,b)
}
