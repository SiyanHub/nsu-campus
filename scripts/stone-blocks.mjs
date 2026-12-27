// Inferred profiles of the small teaching buildings west and south of the lake.
// Each break is the measured change of roof tone across the short side, in
// plan-grid units. The side with a roof overhang depends on the row. The
// upper stairs and light wells reproduce a type seen in the campus album.
// Individual floor counts and access sides have no surveyed status.
import {box,p,quad,pad,face,tone,meta,loc} from './mesh.mjs'
import {thresholds} from './thresholds.mjs'
import {projectQuad} from './court.mjs'
import {lakeClassrooms,lakeRidge} from './lake-classrooms.mjs'
const blocks={
 B2:[13,1,0],B5:[9.4,1,0],B3:[34,-1,1],B6:[39,-1,1],
 C2:[28,-1,2],C5:[27,-1,2],C7:[26,-1,2],C3:[33,1,3],C6:[30,1,3],C8:[28,1,3]
}
export const stoneStudy=id=>!!blocks[id]
const lakePair=id=>id==='C5'||id==='C7'
export const stoneNote=id=>lakePair(id)?
 '北面依南湖影像细化挑檐、幕墙和'+(id==='C7'?'红色':'灰色')+'弧墙。开窗和层高按画面比例推估，入口与现状待核。':stoneStudy(id)?
 '屋面分界按影像估计。'+(id==='B5'?'临湖侧大挑檐参考南湖山景图，照片楼号仍待核。':'')+
 '楼梯、方形开孔与玻璃幕墙参考校方建筑相册的同类建筑。门前铺装和连接路径按模型推估，入口方向待核。':''
const gray=0x9d9a86,clay=0xbcae99,dark=0x373f49,ink=0x262d3a
const alu=0xbec3c3,cream=0xd8d7d1,steel=0x91999d,bronze=0x544e4f
const {abs,min,max,sin,cos,PI}=Math
export function stoneCollege(q,y){
 const [x,z,r,b]=q.rects[0],n=q.levels,high=3.82*n,lake=q.id==='B5'
 const vertical=q.id[0]==='B',L=vertical?b-z:r-x,D=vertical?r-x:b-z
 const [seam,sgn,type]=blocks[q.id],ridge=sgn>0?seam:D-seam
 const xy=(u,v)=>vertical?[x+(sgn>0?v:D-v),z+u]:[x+u,z+(sgn>0?v:D-v)]
 const at=(u,v,h)=>p(...xy(u,v),y+h)
 const fill=(l,a,m,c,h,k,col)=>{
  const [i,j]=xy(l,a),[s,t]=xy(m,c)
  box(min(i,s),min(j,t),max(i,s),max(j,t),y+h,y+k,col)
 }
 const screen=(u0,v0,u1,v1,h,k,col)=>quad(at(u0,v0,h),at(u0,v0,k),at(u1,v1,k),at(u1,v1,h),col)
 const main=(u,h,d)=>at(u,D+d,h)
 const plate=(fn,a,c,l,h,d,t)=>quad(fn(a,l,d),fn(a,h,d),fn(c,h,d),fn(c,l,d),t)
 const roofTop=lakePair(q.id)?lakeRidge(q.id):high+(type===0?3.83:2.96)
 const limb=type===0?7.4:type===1?9.6:10.9
 const rearWidth=min(ridge-.9,10.5)
 const lo=type===1?8:6,hi=L-limb
 pad(x-1.8,z-1.8,r+1.8,b+1.8,0xd2c7af,.045)
 // Recess the end of the service strip by the stair rather than hiding the
 // stair flights in a solid box. The exterior walls remain the collision limit.
 const north=lakePair(q.id)
 fill(0,rearWidth,L,north?ridge-.52:D,-1.8,high,gray)
 fill(0,0,L-16.6,rearWidth,-1.86,high-.47,type===0?dark:clay)
 fill(L-16.6,0,L,rearWidth,-1.4,.13,0x99978c)
 fill(-.5,0,L-15.3,rearWidth,high-.47,high-.29,0x666d72)
 fill(.13,.08,L-16.7,.53,high-.43,high+.4,0x83796d)
 const spans=Math.round((hi-lo)/3.84)
 const width=(hi-lo)/spans
 const cap=lake?3.08:q.id==='C7'?1.64:4.52
 const center=lo+(Math.floor(spans*.58)+1.5)*width,doorWidth=width*3
 if(north)lakeClassrooms({id:q.id,y,at,fill,plate,main,xy,L,D,ridge,roofTop,cap,center,doorWidth})
 else {
  fill(0,D-.08,L,D+.15,-1.08,.43,0x756e64)
  // Main window. Reflecting glass varies according to the surrounding trees.
  const opening=type===3?3.5:3.82
  const end=high-.13
  const frontage=type===0?0x465468:0x606872
  fill(lo-1,D,hi+.7,D+.33,opening-.67,end+.2,frontage)
  for(let i=0;i<spans;i++){
   let l=lo+(hi-lo)*i/spans,c=lo+(hi-lo)*(i+1)/spans
   for(let j=1;j<n;j++){
    const base=opening+(j-1)*(end-opening)/(n-1),h=opening+j*(end-opening)/(n-1)
    const glass=[0x487182,0x325c70,0x355c75,0x739ca9,0x3c5b6a][(i*5+j+Math.floor(i/2))%5]
    plate(main,l,c,base,h,.375,glass)
    plate(main,l,c,base+.25,h-.47,.411,glass)
    if(j>1)fill(l,D+.32,c,D+1.05,base-.215,base+.03,dark)
    for(let k of [.59,.78])plate(main,l,c,base+k*(h-base),base+k*(h-base)+.066,.483,steel)
    plate(main,l,c,base,base+.117,.474,ink)
   }
   fill(l,D+.332,l+.11,D+.60,opening-.04,end+.03,alu)
   if(i%4===0)fill(l,D+.615,l+.076,D+.667,opening+.5,end-.3,ink)
  }
  for(const u of [lo-1.2,hi+.58]){
   fill(u,D-.4,u+1.03,D+1.12,.34,end+.78,type===2?gray:0x454650)
   for(let j=0;j<n;j++)fill(u-.02,D+1.12,u+1.1,D+1.23,j*3.82+.37,j*3.82+.405,0x989997)
  }
  fill(lo-.5,D+.33,hi+.74,D+1.04,opening-.64,opening,dark)
  // Ground-storey ribbon divided into two panes, glass doors and a narrow sill.
  for(let i=0;i<spans;i++){
   let l=lo+(hi-lo)*i/spans,c=lo+(hi-lo)*(i+1)/spans
   const door=i>=Math.floor(spans*.58)&&i<Math.floor(spans*.58)+3
   const h=door?.11:.81
   if(door){
    projectQuad(main,l,c,.11,opening-.69,.239,[[1014,810],[1100,809],[1102,1027],[1018,1026]],2,3,0xf7f7f7,19,1620,1080)
    fill(l,D+.25,l+.092,D+.43,.07,opening-.7,alu)
    fill(l-.06,D+.29,c+.06,D+.42,2.19,2.26,alu)
    if(i===Math.floor(spans*.58)+1){
     for(let v of [-.17,.18])fill(l+v,D+.43,l+v+.051,D+.61,1.05,1.92,steel)
    }
   }else if(i%2===0){
    const left=l+.62
    plate(main,left,c-.64,.57,2.87,.211,ink)
    plate(main,left+.087,c-.731,.68,2.77,.239,0x3c5b6a)
    plate(main,left,c-.52,2.11,2.18,.269,alu)
   }
  }
  // A folded metal roof over the glazed side. The adjoining thin masonry
  // spine projects beyond the end walls with a true square aperture.
  const roof=(u,t,h=0)=>at(u,ridge+.5+(D-ridge+2.9)*t,roofTop-.65+(high-roofTop+1.17)*t+h)
  const jamb=Math.min(.69,cap*.222),post=Math.min(1.03,cap*.234)
  const piece=(a,b,h,k)=>fill(a,ridge-.52,b,ridge+.5,h,k,gray)
  piece(0,L,-.85,roofTop)
  for(let [u,dir] of [[0,-1],[L,1]]){
   meta.obstacles.push({id:q.id,feature:'screen',pts:[[u,ridge-.52],[u,ridge+.5],[u+cap*dir,ridge+.5],[u+cap*dir,ridge-.52]].map(c=>loc(...xy(...c)))})
   piece(u,u+cap*dir,-.85,roofTop-4.11)
   piece(u,u+cap*dir,roofTop-2.36,roofTop)
   piece(u,u+jamb*dir,roofTop-4.11,roofTop-2.36)
   piece(u+dir*(cap-post),u+dir*cap,roofTop-4.11,roofTop-2.36)
   const a=u+dir*jamb,c=u+dir*(cap-post)
   for(const t of [-1,1]){
    const p1=at(a,ridge,roofTop-3.245+.81*t),p2=at(c,ridge,roofTop-3.245-.81*t)
    quad(p1,[p1[0],p1[1]+.059,p1[2]],[p2[0],p2[1]+.059,p2[2]],p2,steel)
   }
   fill(u-dir*1.73,rearWidth-.09,u+dir*.28,ridge+2.3,high-.28,roofTop-2.17,gray)
  }
  fill(-cap-.12,ridge-.57,L+cap+.12,ridge+.61,roofTop,roofTop+.121,0x999a9c)
  const e0=lo-2.1,e1=hi+2.2
  for(let h of [-.32,0])quad(roof(e0,0,h),roof(e0,1,h),roof(e1,1,h),roof(e1,0,h),h?0x3a3734:0x535355)
  for(let u of [e0,e1])quad(roof(u,0),roof(u,1),roof(u,1,-.32),roof(u,0,-.32),0x2f3437)
  for(let u=e0;u<e1;u+=1.32)quad(roof(u,0,.035),roof(u,1,.035),roof(u+.053,1,.035),roof(u+.053,0,.035),0x777779)
  quad(roof(e0,1),roof(e1,1),roof(e1,1,-.32),roof(e0,1,-.32),0x383839)
  for(let u of [lo,hi]){
   const start=roof(u,0,-.09),end=roof(u,1,-.12)
   face(start,end,at(u,ridge+.5,high-.07),bronze)
   face(at(u,D,high-.07),end,at(u,ridge+.5,high-.07),bronze)
  }
  fill(lo-1,ridge+.56,hi+1,D,high-.01,high+.42,0x4e5151)

  // Two end faces. The high, narrow window immediately beside the stone
  // wall reads as a vertical strip in the archive view.
  for(const [u,dir]of [[0,-1],[L,1]]){
   const side=(v,h,d)=>at(u+dir*d,v,h)
   const k=ridge+1.1
   const width=D-ridge-2.55
   plate(side,k,D-.31,.35,high-.05,.185,dark)
   const narrow=min(5.81,width*.21)
   for(let j=0;j<n;j++){
    const h=j*3.82
    plate(side,k+.2,k+narrow,h+.35,h+3.83,.21,0x487182)
    for(let v of [k+.1,k+narrow/2,k+narrow])plate(side,v,v+.105,h+.24,h+3.83,.33,alu)
    for(let y of [h+.25,h+2.23])plate(side,k+.1,k+narrow+.1,y,y+.059,.34,steel)
    for(let i=0;i<3;i++){
     const v=k+narrow+1.42+(width-narrow-2.61)/3*i
     const r=v+(width-narrow-2.61)/3-.26
     plate(side,v,r,h+1.43,h+2.22,.25,0x202e35)
     plate(side,v+.094,r-.062,h+1.5,h+2.15,.32,0x739ca9)
     plate(side,v+(r-v)*.6,v+(r-v)*.6+.073,h+1.5,h+2.2,.38,steel)
    }
   }
   for(let j=1;j<n;j++)plate(side,k+narrow,D-.31,j*3.82,j*3.82+.023,.233,steel)
  }
 }
 thresholds(q.id,xy,D,center,doorWidth)
 if(q.id==='C5'){
  c5Corner({at,fill,plate,L,D,ridge,high,roofTop,xy})
  return y+roofTop+.121
 }
 const back=(u,h,d)=>at(u,-d,h)
 // Protected back facade. Place the windows in groups with narrow inset panes.
 const bays=Math.floor((L-19)/9.86),step=(L-19)/bays
 for(let i=0;i<bays;i++){
  const a=1.12+i*step
  for(let j=0;j<n;j++){
   const h=j*3.82
   const l=a+.44,r=a+step-.7
   const H=h+(type===1?1.42:.98),K=h+2.94
   plate(back,l-.19,r+.19,H-.11,K+.17,.071,dark)
   plate(back,l,r,H,K,.125,0x487182)
   for(let v of [l,l+(r-l)*.33,l+(r-l)*.66,r])plate(back,v,v+.093,H,K,.17,alu)
   plate(back,l,r,K-.6,K-.52,.183,alu)
   fill(l-.31,-.61,r+.35,-.051,H-.16,H-.04,clay)
  }
 }
 // Exterior stair at the end of the service band. The side-by-side flights
 // turn on full landings between four rectangular masonry arches.
 const run=L-15.1,thick=.825,sole=.156
 const height=3.82*(n-1)+.87
 for(let i=0;i<4;i++){
  const u=run-.87+4.52*i
  for(let v of [.03,rearWidth-1.17])fill(u,v,u+1.19,v+1.12,.1,height+.54,gray)
  fill(u,.03,u+1.19,rearWidth-.05,height+.53,height+1.36,gray)
 }
 for(let j=0;j<2*(n-1);j++){
  const forward=j%2===0
  const h=sole+j*1.91
  const c=(i)=>run+2.07+(forward?i:11-i)*.783
  const v=forward?1.38:rearWidth*.499
  const w=forward?rearWidth*.49:rearWidth-1.47
  const side=(u,y,d)=>at(u,v+d,y)
  const strip=(p,h,q,k,d,s,color)=>quad(side(p,h,d),side(p,h+s,d),side(q,k+s,d),side(q,k,d),color)
  for(let k=0;k<11;k++){
   fill(c(k),v,c(k+1),w,h+1.91*k/11-.08,h+1.91*(k+1)/11,0x989c9e)
   if(k%2===0)fill(c(k),v,c(k)+.104,v+.11,h+1.91*k/11,h+1.91*k/11+1.08,alu)
  }
  strip(c(0),h-.21,c(11),h+1.7,-.18,.36,dark)
  for(let ht of [.49,.79,1.066])strip(c(0),h+ht,c(11),h+ht,-.008,.047,steel)
  const A=forward?L-4.54:L-16.35
  fill(A,1.11,A+(forward?4.5:3.34),rearWidth-.47,h+1.67,h+1.91,dark)
  fill(A,1.11,A+(forward?4.5:3.34),rearWidth-.47,h+1.91,h+1.947,0x9c9990)
  if(!forward){
   fill(A-.18,1.29,A+.07,rearWidth-1.31,h+1.95,h+4.75,0x354454)
   fill(A-.16,2.52,A+.121,2.67,h+1.95,h+4.69,alu)
  }
 }
 return y+roofTop+.121
}
// The oblique return behind the C5 sign is visible from the lane in
// 遇见东软, 03:00 and 03:06–03:09. Positive u points east, v north from the south wall.
function c5Corner({at,fill,plate,L,ridge,high,roofTop,xy}){
 const wall=0x464b53, trim=0x32353c, seam=0x30333a, grout=0x888881
 const east=(v,h,d)=>at(L+d,v,h),south=(u,h,d)=>at(u,-d,h)
 const top=high+1.17
 // Metal cladding, mullions and darker shadow reveals. Depth values below use grid units.
 const flat=(f,l,r,y,t,d,c)=>plate(f,l,r,y,t,d,c)
 function pane(f,a,b,y,t,d,cols,rows=[.65],bright=false){
  const fill=(l,r,z,h,depth,c)=>flat(f,l,r,z,h,d+depth,c)
  fill(a-.18,b+.18,y-.103,t+.104,-.031,0x292c30)
  const count=Math.max(1,cols)
  for(let k=0;k<count;k++){
   const left=a+(b-a)*k/count,right=a+(b-a)*(k+1)/count
   fill(left,right,y,t,0,[0x487182,0x739ca9,0x355c75,0x3c5b6a][(k+Math.floor(2*y))%4])
   if(k%3!==1)fill(left+.036,left+.082,y,t,.026,ink)
   const c=bright?0xdfdeda:0xb9bebd
   fill(left-.038,left+.038,y-.015,t+.02,.085,c)
   if(k+1===count)fill(right-.042,right+.041,y-.016,t+.02,.085,c)
   for(const q of [0,...rows,1]){
    const v=y+q*(t-y)
    fill(left,right,v-.023,v+.022,.067,c)
    fill(left,right,v-.047,v-.024,.062,steel)
   }
  }
 }
 // In place of the external concrete stair of the neighbouring buildings.
 fill(L-18.7,.03,L,11.5,-1.2,high,wall)
 fill(L-17.8,-.69,L+.74,ridge-.66,3.71,top,wall)
 fill(L-17.77,-.72,L+.76,ridge-.67,top-.16,top+.085,trim)
 fill(L-18,-.69,L+.75,ridge-.53,3.57,3.82,trim)
 fill(L+.11,1.9,L+.48,ridge-.62,.18,3.67,grout)
 for(const h of [3.82,7.62,11.36]){
  flat(east,.12,ridge-.57,h-.015,h+.016,.783,seam)
  flat(south,L-17.76,L+.76,h-.015,h+.016,.72,seam)
 }
 for(const v of [4.89,9.68,14.61,19.22,24.52])flat(east,v,v+.026,3.86,top-.17,.776,seam)
 // Upper windows are offset in the plane of the blue-grey panelled return.
 pane(east,7.19,14.15,4.28,7.09,.862,3,[.47],true)
 pane(east,14.98,21.88,8.12,10.97,.862,3,[.51],true)
 // Tall glazed slot around both sides of the southeast corner.
 flat(east,-.70,1.79,3.69,11.45,.809,ink)
 flat(south,L-2.58,L+.73,3.69,11.45,.752,ink)
 for(const y of [3.82,7.63]){
  pane(east,-.49,1.52,y+.12,y+3.37,.87,1,[.47])
  pane(south,L-2.51,L+.58,y+.12,y+3.37,.84,2,[.47])
 }
 fill(L-3.64,-1.27,L-2.62,-.68,3.59,top+.17,trim)
 fill(L-3.16,-1.41,L-2.89,-1.25,3.61,top+.173,wall)
 fill(L-16.63,-.87,L-16.31,-.64,3.46,top+.045,trim)
 // East landing; full height glazing and narrow doors under the service volume.
 pane(east,.32,24.1,.49,3.55,.515,10,[.79],false)
 for(const v of [4.79,7.3,9.83,14.67,17.12,19.47])fill(L+.59,v,L+.76,v+.087,.45,3.56,steel)
 for(const v of [7.15,7.41])fill(L+.69,v,L+.935,v+.095,1.24,2.05,0xd9d9d1)
 for(let i=0;i<3;i++){
  const m=3-i,k=.15*m
  fill(L+.03,.08,L+1.14+.72*i,23.56,-.58,k,0x989891)
  fill(L+1.01+.72*i,.08,L+1.23+.72*i,23.56,k-.037,k+.008,0xc2bfaf)
 }
 // The long southern glazing behind the freestanding masonry lintel.
 const a=8.2,b=L-17.66
 fill(a-.45,-.44,b+.85,1.72,3.25,high-.47,trim)
 fill(a-.75,-1.36,b+.35,1.32,high-.47,high+.24,wall)
 fill(a-.91,-1.4,b+.36,-1.28,high-.49,high-.42,ink)
 pane(south,a,b,4.01,high-.70,.56,Math.floor((b-a)/3.06),[.22,.48,.72,.832,.901],true)
 fill(a-.71,-.96,b+.54,-.51,3.24,3.99,trim)
 pane(south,9.13,L-2.64,.44,3.26,.34,22,[.81],false)
 const e=L-4.72
 fill(a-1.7,-3.91,e,-2.78,3.31,4.55,gray)
 fill(e-2.18,-3.94,e,.17,-.46,4.55,gray)
 fill(a-1.7,-3.95,a+.49,.19,-.51,4.55,gray)
 fill(e-2.17,-4.01,e+.04,-2.79,.03,.159,0x98998e)
 fill(a-1.79,-4.09,a+.51,-2.75,.03,.159,0x98998e)
 fill(e-2.18,-3.95,e+.01,-2.71,4.55,4.583,grout)
 const guard=(a,b,c,d,h)=>meta.obstacles.push({id:'C5',feature:h,pts:[[a,b],[c,b],[c,d],[a,d]].map(([i,j])=>loc(...xy(i,j)))})
 guard(e-2.2,-4.01,e+.04,0,'front-pier')
 guard(a-1.79,-4.09,a+.51,.12,'rear-pier')
 // Glass corner, stop at the outer face of the landing. The road and side path stay clear.
 guard(L,.08,L+2.72,23.56,'landing')
}
