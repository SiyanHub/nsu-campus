// E3 is the long block between D3 and the track on the main campus map.
// https://www.nsu.edu.cn/img/article/129/01.jpg
// South elevation, left to right when seen from the playing field:
// https://img.nsu.edu.cn/upload/2024/9/20240914_085101.jpg (centre)
// https://img.nsu.edu.cn/upload/2024/9/20240914_085151.jpg (east end)
// https://img.nsu.edu.cn/upload/2025/9/20250915_102704.jpg (lintels)
// https://img.nsu.edu.cn/upload/2026/5/20260529_152506.jpg (screens and sills)
// Dimensions, open casements, the roof and the other three faces are inferred.
// No photos are mapped onto the mesh.
import {p,box,face,ground,tone} from './mesh.mjs'
import {keys} from './surfaces.mjs'

const limestone={mat:keys.indexOf('Limestone')},glass={mat:keys.indexOf('Glass')}
const chalk=0xf1f4fa,returnStone=0xd3d7de,frame=0x212827,brass=0x695951
const variant=k=>.5+.5*Math.sin(427.3*Math.sin(63.1*k+102))
const pane=k=>[0x436470,0x617e8b,0x526e79,0x394d55,0x4c6772][Math.floor(variant(k)*4.999)]

// Local distances in metres. s runs left to right, d positive toward the viewer.
// The grid transform (including the small rotation of E3) is owned by wing().
function facade(x,z,u,v,y){
 const at=(s,h,d)=>p(x+2*(s*u-d*v),z+2*(s*v+d*u),y+h)
 function panel(l,r,h,k,d,col,mat){
  face(at(l,h,d),at(r,h,d),at(r,k,d),col,at(l,k,d),mat)
 }
 function side(s,h,k,d,e,col,mat){
  face(at(s,h,e),at(s,h,d),at(s,k,d),col,at(s,k,e),mat)
 }
 function ledge(l,r,h,d,e,col,mat){
  face(at(l,h,e),at(r,h,e),at(r,h,d),col,at(l,h,d),mat)
 }
 // Recessed glazing uses actual reveals, so muntins and partly open windows
 // remain visible in profile as well as from the opposite side of the track.
 function pier(l,r,h,k,d=0,back=-.46){
  panel(l,r,h,k,d,chalk,limestone)
  side(l,h,k,d,back,returnStone,limestone)
  side(r,h,k,back,d,returnStone,limestone)
  ledge(l,r,k,back,d,chalk,limestone)
  if(h>0)ledge(l,r,h,d,back,returnStone,limestone)
 }
 return {at,panel,side,ledge,pier}
}

function windowPair(w,m,pitch,story,n,seed,half=0){
 const {at,pier,panel,ledge}=w
 const h=n*story,head=h-.73
 const a=.039*pitch,b=.116*pitch
 // A dropped lintel bridges the slots. A plain stone rib divides them.
 pier(m-a,m+a,-1.65,head,-.12)
 pier(half<0?m-a:m-b,half>0?m+a:m+b,head,h)
 for(const sign of [-1,1]){
  if(half===sign)continue
  // At street level each opening widens into the outside pier. Follow
  // the sloping stone return across the change in width at the transom.
  const outer=m+sign*.239*pitch,c=m+sign*b,f=c+sign*.19
  const h0=story-.43,h1=story+.09
  const lo=sign<0?outer:c,hi=sign<0?c:outer
  const lowL=sign<0?outer:f,lowR=sign<0?f:outer
  panel(lo,hi,h1,h,0,chalk,limestone)
  panel(lowL,lowR,-1.65,h0,0,chalk,limestone)
  face(at(lowL,h0,0),at(lowR,h0,0),at(hi,h1,0),chalk,at(lo,h1,0),limestone)
  const d=sign>0?0:-.46,e=sign>0?-.46:0
  w.side(outer,-1.65,h,e,d,returnStone,limestone)
  w.side(c,h1,h,d,e,returnStone,limestone)
  w.side(f,-1.65,h0,d,e,returnStone,limestone)
  face(at(f,h0,e),at(f,h0,d),at(c,h1,d),returnStone,at(c,h1,e),limestone)
  ledge(lo,hi,h,-.46,0,chalk,limestone)
  for(let j=0;j<n;j++){
   const t=j*story,k=seed+j*3+sign
   const l=sign<0?(j?c:f):m+a,r=sign<0?m-a:(j?c:f)
   const low=t+1.02,top=t+story-.93,open=variant(k)>.37
   if(!j)panel(l,r,-1.6,.25,-.26,0x827f78)
   panel(l,r,t+.17,Math.min(head,t+story),-.32,frame)
   panel(l+.036,r-.036,t+.27,low-.065,-.279,0x6e7d7e,glass)
   panel(l+.043,r-.043,low,top,-.28,open?0x263237:pane(k+12),open?undefined:glass)
   if(j<n-1)panel(l+.036,r-.036,top+.28,t+story+.202,-.277,0x819096,glass)
   for(let i=0;i<4;i++)panel(l,r,top+.019+i*.05,top+.048+i*.05,-.235,0x495254)
   ledge(l,r,low-.022,-.3,-.11,0x424a4b)
   if(open){
    const ext=.35+.23*variant(k+16),height=1.43,base=top-height
    const tilt=(s,h,d)=>at(s,h,d+ext*(top-h)/height)
    const sash=(a,b,y,t,d,col,mat)=>face(tilt(a,y,d),tilt(b,y,d),tilt(b,t,d),col,tilt(a,t,d),mat)
    sash(l,r,base,top,-.215,frame)
    sash(l+.041,r-.041,base+.057,top-.047,-.197,0x9fb2be,glass)
    face(tilt(l,base,-.246),tilt(r,base,-.246),tilt(r,base,-.215),0x243038,tilt(l,base,-.215))
   }
  }
 }
}

function windowStrip(w,l,r,story,n,seed){
 const {panel,ledge}=w
 panel(l,r,-1.55,.23,-.323,0x817e78)
 panel(l,r,.23,n*story-.2,-.39,frame)
 for(let i=0;i<n;i++){
  const y=i*story,k=seed+7*i
  const a=l+.048,b=r-.048,m=(l+r)*.5
  const sill=y+1.02,bar=y+2.6
  panel(a,b,y+.28,sill-.072,-.36,0x708285,glass)
  panel(a,m-.032,sill,bar,-.36,pane(k),glass)
  panel(m+.032,b,sill,bar,-.36,pane(k+1),glass)
  panel(a,b,bar+.073,y+story-.26,-.36,0x7898a8,glass)
  ledge(l,r,sill-.04,-.381,-.246,0x4b5352)
  if(i<n-1)panel(l,r,y+story-.14,y+story+.19,-.32,0x675f56)
 }
}

function screen(w,m,pitch,story,n,seed,detail){
 const {at,side,panel,ledge,pier}=w
 const h=n*story,a=.083*pitch,b=.106*pitch
 const l=m-a,r=m+a
 pier(m-b,l,-1.65,h,-.037)
 pier(r,m+b,-1.65,h,-.037)
 pier(l,r,-1.65,1.28,-.052)
 pier(l,r,h-.7,h,-.052)
 panel(l,r,1.28,h-.7,-.141,0x504341)
 side(l,1.28,h-.7,-.141,-.072,brass)
 side(r,1.28,h-.7,-.072,-.141,brass)
 for(let j=0;j<n;j++){
  const low=j?j*story:1.28,high=(j+1)*story-(j===n-1?.7:.04)
  panel(l+.03,r-.03,low,high,-.119,tone(brass,.94+.06*variant(seed+j)))
  if(detail){
   // Low contrast silhouettes beneath a copper-coloured ventilating screen.
   for(let i=0;i<2;i++){
    const y=low+.41+i*.76
    const rim=k=>at(m+.35*Math.cos(k*Math.PI/5),y+.35*Math.sin(k*Math.PI/5),-.107)
    for(let k=0;k<10;k++)face(at(m,y,-.105),rim(k),rim(k+1),0x574844)
   }
   for(let i=1;i<5;i++){
    const y=low+(high-low)*i/5
    panel(l,r,y,y+.027,-.086,0x75625b)
   }
  }
  ledge(l,r,high,-.127,-.074,0x7a665d)
 }
 if(detail)for(let i=1;i<17;i++){
  const s=l+(r-l)*i/17
  panel(s-.009,s+.009,1.28,h-.72,-.079,0x705d56)
 }
}

function punched(w,m,width,h,k,count,seed,bar=false){
 const {panel,ledge}=w,l=m-width*.5,r=m+width*.5
 panel(l-.082,r+.082,h-.074,k+.08,-.13,frame)
 const top=bar?k-.39:k
 for(let i=0;i<count;i++){
  const u=l+width*i/count,v=l+width*(i+1)/count
  panel(u+.03,v-.03,h,top,-.111,pane(seed+i),glass)
 }
 if(bar)panel(l+.024,r-.024,top+.063,k,-.111,0x789097,glass)
 ledge(l-.083,r+.083,h-.047,-.13,-.043,0x676961)
}

function hall(w,m,pitch,story,n){
 const {pier,panel,ledge}=w
 const l=m-.394*pitch,r=m+.394*pitch,door=m+.21*pitch
 pier(l,r,-1.65,n*story,-.16)
 for(let j=0;j<n;j++){
  const y=j*story
  punched(w,l+.72,1.19,y+1.03,y+3,2,53+j,true)
  if(j)punched(w,door,2.54,y+1.05,y+2.99,4,12*j,j<n-1)
 }
 // The break in the centre is asymmetric. A short projecting canopy
 // sits below the four-light stack and to the right of the small pair.
 punched(w,door,1.94,.042,2.52,2,57,true)
 for(let sign of [-1,1]){
  const s=door+.116*sign
  panel(s-.018,s+.018,.91,1.32,-.061,0xc4c5c0)
 }
 const a=door-1.43,b=door+1.43
 pier(a,b,2.75,3.074,1.03,-.186)
 ledge(a,b,2.747,1.03,-.148,0x666360)
}

function fieldFace(w,width,story,n,front){
 const pitch=width/12.6
 for(let j=0;j<12;j++){
  const m=(.8+j)*pitch
  screen(w,m,pitch,story,n,j,front)
  if(j!==6)windowStrip(w,m-.261*pitch,m-.106*pitch,story,n,51*j+26)
  if(j!==5)windowStrip(w,m+.106*pitch,m+.261*pitch,story,n,29*j+75)
 }
 for(let j=0;j<=12;j++){
  const m=(.3+j)*pitch
  if(j===6){hall(w,m,pitch,story,n);continue}
  const half=j===0?-1:j===12?1:0
  windowPair(w,m,pitch,story,n,143*j+15,half)
  if(half){
   const l=half<0?0:m+.039*pitch,r=half<0?m-.039*pitch:width
   w.pier(l,r,-1.65,n*story,-.157)
   for(let i=0;i<n;i++)punched(w,(l+r)*.5,1.11,story*i+1.09,story*i+2.83,2,17*j+i)
  }
 }
}

function endFace(w,width,story,n){
 // The short walls are poorly seen. Keep their masonry quiet, without
 // making unverified entrances or signage into landmarks.
 const {pier}=w
 const m=width/2
 pier(.154,m-1.05,-1.65,story*n,-.156)
 pier(m+1.05,width-.154,-1.65,story*n,-.156)
 windowStrip(w,m-1.05,m+1.05,story,n,312)
 for(let j=0;j<n;j++)for(const s of [m-5.31,m+5.31]){
  punched(w,s,1.28,j*story+1.01,j*story+2.86,2,j+30+s,true)
 }
}

export function e3Elevation(q,j,base,H,n){
 const [x,z,r,b]=q.rects[j]
 const width=(r-x)/2,depth=(b-z)/2
 const rows=n,story=Math.max(H/n,4.05)
 const h=base+story*rows
 const bottom=Math.min(...[x,r].flatMap(u=>[z,b].map(v=>ground(u,v))))-.61
 // The dark plinth closes the corner below the recessed stone reveals.
 box(x-.064,z-.064,r+.064,b+.064,bottom-.08,base+.043,0x746e65)
 box(x+.91,z+.91,r-.91,b-.91,bottom,h-.18,0x323534)
 fieldFace(facade(x,b,1,0,base),width,story,rows,true)
 fieldFace(facade(r,z,-1,0,base),width,story,rows,false)
 endFace(facade(x,z,0,1,base),depth,story,rows)
 endFace(facade(r,b,0,-1,base),depth,story,rows)
 // A shallow grey slope and a capped ridge break the otherwise level eave.
 const left=x+.2,right=r-.2,mid=(z+b)/2,low=h-.085,high=h+1.44
 for(const v of [b-.22,z+.22]){
  const a=v>mid?left:right,c=v>mid?right:left
  face(p(a,v,low),p(c,v,low),p(c,mid,high),0x697272,p(a,mid,high))
  for(let i=1;i<74;i++){
   const s=a+(c-a)*i/74,t=s+Math.sign(c-a)*.056
   face(p(s,v,low+.012),p(t,v,low+.012),p(t,mid,high+.012),0x808788,p(s,mid,high+.012))
  }
  face(p(a,v,h-.32),p(c,v,h-.32),p(c,v,low),0x909391,p(a,v,low))
 }
 for(let u of [left,right]){
  const v=u===left?z+.22:b-.22,w=u===left?b-.22:z+.22
  face(p(u,v,low),p(u,w,low),p(u,mid,high),chalk,undefined,limestone)
 }
 box(left,mid-.27,right,mid+.27,high-.08,high+.108,0x96978d)
 return high+.108
}
