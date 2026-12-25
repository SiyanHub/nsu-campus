// Photo-supported permanent geometry. Distances along the facade and its normal
// use the half metre survey grid. Heights use metres. Every opening is a real reveal.
import {meta,p,box,quad,loc,rect,ground,post,pad,face,tone} from './mesh.mjs'
import {whiteCorner} from './health-corner.mjs'
import {study} from './facades.mjs'
const cap=0x373b3d,white=0xf2efe1,stone=0x9d9a86,red=0x852a24
function plane(x,z,ux,uz,y){
 const at=(u,h,d)=>p(x+ux*u-uz*d,z+uz*u+ux*d,y+h)
 const slab=(a,b,h,k,d,f,c)=>{
  const x1=x+ux*a-uz*d,z1=z+uz*a+ux*d,x2=x+ux*b-uz*f,z2=z+uz*b+ux*f
  box(Math.min(x1,x2),Math.min(z1,z2),Math.max(x1,x2),Math.max(z1,z2),y+h,y+k,c)
 }
 const panel=(a,b,h,k,d,c)=>quad(at(a,h,d),at(a,k,d),at(b,k,d),at(b,h,d),c)
 const paint=(id,a,b,h,k,d,uv,n=2,m=3,tint=0xffffff)=>study(id,at,a,b,h,k,d,...uv,n,m,tint)
 return {at,slab,panel,paint}
}
function obstacle(id,x,z,r,b){
 meta.obstacles.push({id,pts:rect(x,z,r,b).map(t=>loc(...t))})
}
function courses(w,a,b,h,k,d,type='west',tint=0xffffff){
 const warm=type==='warm',gym=type==='gym'
 let id=warm?17:gym?23:25
 const uv=warm?[[214,308],[351,322],[309,435],[304,414]]:
 gym?[[554,387],[733,374],[736,462],[554,468]]:
 [[186,119],[222,125],[222,267],[185,267]]
 let n=Math.ceil((b-a)/(warm?4.3:gym?13.1:4.1)),m=Math.ceil((k-h)/(warm?2.2:gym?3.15:6.7))
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const l=a+(b-a)*i/n,t=a+(b-a)*(i+1)/n
  const low=h+(k-h)*j/m,high=h+(k-h)*(j+1)/m
  w.paint(id,l,t,low,high,d,uv,1,1,tint)
 }
}
// Wind-and-rain gym. Four stepped corner piers, paired high-level vents,
// one row of seven recessed red bays and the dark roof fascia in the NSU photograph.
export function gymWing(j,x,z,r,b,y){
 const H=j?14.2:12.6
 pad(x-3,z-3,r+3,b+3,0xd2c7af,.043)
 box(x,z,r,b,y-1.42,y+H,stone)
 box(x-.22,z-.22,r+.22,b+.22,y+H,y+H+.26,cap)
 if(j){
  const w=plane(r,z,-1,0,y),L=r-x
  w.slab(14,L-14,.12,6.3,.02,.17,0x3a4445)
  w.slab(10,14,-.65,13.1,-.22,1.63,stone);w.slab(L-14,L-10,-.65,13.1,-.22,1.63,stone)
  for(let i=0;i<=9;i++)w.slab(14+(L-28)*i/9-.08,14+(L-28)*i/9+.08,.14,6.3,.24,.35,0x899393)
  w.slab(12,L-12,6.16,6.46,0,3.4,0xb6ada0)
  for(let i=0;i<4;i++)w.slab(10,L-10,-.81,.39-.11*i,1.71+i*.65,2.4+i*.65,0xd5d0c3)
  w.slab(14,L-14,9.42,11.7,.12,.27,0x354454)
  for(let a=14;a<L-14;a+=2.1)w.slab(a,a+.1,9.42,11.7,.26,.33,0x2c3132)
  return y+H+.26
 }
 const L=b-z
 for(const side of [1,-1]){
  const w=side===1?plane(r,b,0,-1,y):plane(x,z,0,1,y)
  w.slab(2,L-2,10.97,12.79,-.8,.53,0x525458)
  for(let k=0;k<8;k++)w.slab(2,L-2,11+k*.236,11.04+k*.236,.51,.58,0x2b3033)
  for(const l of [0,L-21]){
   const a=l-1.07,end=l+21.24
   w.slab(a,end,-.63,13.65,-1.2,1.99,stone)
   w.slab(a-.12,end+.12,13.65,13.84,-1.37,2.16,cap)
   courses(w,a,end,.03,13.61,2.005,'gym')
   for(let m of [3.5,7.4,14.3,18.2])for(let h of [3.1,8.5]){
    w.slab(l+m-.11,l+m+1.41,h-.08,h+.72,2.01,2.06,0x454446)
    w.panel(l+m,l+m+1.3,h,h+.64,2.077,0x222529)
    w.panel(l+m+.09,l+m+1.23,h+.07,h+.41,2.11,0x405462)
   }
  }
  for(let [a,c]of [[22,41],[41,60],[60,78],[78,L-21]])courses(w,a,c,.16,10.88,.115,'gym')
  for(let k=0;k<7;k++){
   const l=24+k*10.33,i=l+5.4
   w.slab(l,i,.74,10.83,.14,.25,0x421d22)
   const uv=[[442,398],[470,392],[469,532],[442,534]]
   w.paint(23,l+.29,i-.32,.98,10.23,.26,uv,2,4)
   for(let t of [l,i-.33])w.slab(t,t+.33,.95,10.84,.18,.73,0x701e21)
   for(let h of [5.25,10.17])w.slab(l,i,h,h+.59,.24,.67,red)
   for(let h of [1.07,5.91]){
    w.slab(l+2.57,l+2.73,h,h+4.09,.26,.38,0x322e2c)
    w.slab(l,i,h+1.7,h+1.8,.28,.37,0x302829)
   }
  }
  w.slab(54,61.2,.06,3.37,.78,.96,0x565b58)
  w.slab(53.6,61.65,3.38,3.56,.11,3.25,0x807c73)
  for(const a of [54,57.5,61])w.slab(a,a+.18,.06,3.37,1,1.1,0xb8b8b5)
 }
 for(const [xx,zz,c] of [[x,b,1],[r,z,-1]]){
  const w=plane(xx,zz,c,0,y),a=r-x
  for(const l of [-1,a-18]){
   w.slab(l,l+19.5,-1,13.65,-.48,1.25,stone)
   courses(w,l,l+19.5,0,13.63,1.265,'gym')
   w.slab(l-.16,l+19.68,13.65,13.83,-.5,1.4,cap)
   for(const g of [l+6.5,l+10.2]){
    w.slab(g,g+1.65,1.1,10.25,1.29,1.46,0x272d30)
    w.slab(g+.2,g+1.44,1.3,10.2,1.48,1.5,0x344b52)
   }
  }
 }
 // Light standing seams on the low pitch metal roof. The ends hide the roof from the road.
 box(x+2,z+3,r-2,b-3,y+12.85,y+13.04,0x7a8184)
 for(let u=x+2;u<r-3;u+=2.9)box(u,z+3,u+.091,b-3,y+13.04,y+13.15,0x9fa5a6)
 return y+13.84
}
// Open vertical slots at the west end of the north-projecting C1 wing.
export function westReturn(x,z,r,b,y){
 box(x+1,z+13.75,r,b,y-1.2,y+10.46,0xaba999)
 const wall=plane(x,z,0,1,y)
 for(const [l,t] of [[0,4.34],[6.18,10.38],[12.25,15.72]]){
  wall.slab(l,t,-1,11.0,-1.61,.12,stone)
  courses(wall,l,t,.01,11.0,.14,'west',0xe2e0d7)
 }
 for(const [l,t]of [[4.3,6.24],[10.34,12.29]]){
  for(const [h,k]of [[10.06,11.0],[8.56,9.14]]){
   wall.slab(l,t,h,k,-1.51,.12,stone)
   courses(wall,l,t,h,k,.145,'west')
  }
 }
 wall.slab(15.61,b-z,-1,10.96,-2.55,.14,stone)
 wall.slab(.02,b-z,10.94,11.04,-1.74,.16,0x868079)
 wall.slab(16,b-z,.22,9.31,.15,.22,0x385467)
 for(let k=16;k<b-z;k+=4.1)wall.slab(k,k+.14,.23,9.31,.23,.41,0x312e2d)
 for(let h=0;h<9.4;h+=1.84)wall.slab(16,b-z,h,h+.112,.23,.38,0x373b39)
 wall.slab(16,b-z,9.31,10.93,.11,.26,stone)
 for(let l of [15.65,33.8]){
  wall.slab(l,l+3.74,-1,11.04,-.54,1.07,stone)
  courses(wall,l,l+3.74,0,11.02,1.081,'west',0xd1d0cf)
 }
 const w=plane(r,z+13.72,-1,0,y)
 w.slab(0,r-x,.01,10.71,-1.43,.1,0x847f75)
 w.slab(2,18,.32,9.78,.12,.19,0x355c75)
 for(let j=2;j<18;j+=3)w.slab(j,j+.11,.32,9.78,.19,.3,0x8a8d8f)
 box(x+1,z+14,r,b,y+10.45,y+10.67,0x747577)
 return y+11.05
}


// Tall dark grey A7 panels, vertical window cuts, projecting glazed stairwell,
// and the rectangular void in the high stone blade, based on the readable A7 sign.
export function aSeven(y,title){
 const w=plane(696,1016,0,1,y),ht=15.28
 w.slab(0,41,-1.2,15.82,.34,1.09,0x3a414c)
 for(let l=1.8;l<40;l+=5.35){
  for(let j=0;j<4;j++){
   const h=.41+j*3.62
   w.slab(l,l+2.06,h,h+2.84,1.1,1.18,0x172428)
   w.slab(l+.27,l+1.73,h+.1,h+2.71,1.19,1.23,0x365466)
   w.slab(l+1.02,l+1.12,h+.1,h+2.71,1.24,1.29,0x949a9a)
  }
 }
 for(let h of [3.63,7.24,10.86,14.49])w.slab(0,41,h,h+.066,1.08,1.12,0x242e35)
 title('A7',694.39,1042.7,y+13.96,3.73,-90,0xf2f4ec,.068)
 // The two sides are independent panes. Re-use only the unobscured upper bay.
 const stair=plane(694,1061,0,1,y),turn=plane(694,1080,1,0,y)
 for(const [w,len,glass] of [[stair,19,0x2b445b],[turn,19,0x547586]]){
  w.slab(0,len,-.9,15.92,-2,.01,glass)
  const n=Math.round(len/4.92)
  for(let i=0;i<n;i++){
   const l=i*len/n,r=l+len/n
   for(let j=0;j<5;j++){
    w.paint(24,l,r,.22+j*3.12,.22+(j+1)*3.12,.032,[[255,180],[278,171],[274,245],[252,257]],1,2,w===stair?0xd9ebff:0xf8f2ee)
    w.slab(l,r,j*3.12+.16,j*3.12+.27,.045,.26,0x272f36)
   }
   w.slab(l,l+.16,.06,15.93,.04,.25,0x262f38)
  }
  w.slab(-.12,len+.1,15.84,16.02,-.08,.3,0x3c424a)
 }
 const pier=plane(687.9,1059,1,0,y)
 for(const [l,r,h,k]of [[0,2.43,-1,17.51],[2.43,6.62,-1,12.64],[2.43,6.62,14.97,17.51],[6.62,15.74,-1,17.51]]){
  pier.slab(l,r,h,k,-.48,.83,stone)
  courses(pier,l,r,h,k,.85,'west',0x898b8d)
 }
 w.slab(42.47,43.83,-1,17.51,6.23,8.1,stone)
 courses(w,42.47,43.83,.05,17.51,8.11,'west',0x8c9097)
 // Stone roof light, bright reveals on the inner corners.
 pier.slab(2.36,6.68,12.60,12.69,-.46,.91,0xcac4b4)
 pier.slab(2.36,6.68,14.95,15.03,-.62,.91,0x575248)
 pier.slab(2.44,6.66,12.66,14.98,-.91,-.57,0x9aa5b5)
 turn.slab(18,28,-1,13.94,-.72,1.03,0x464a50)
 obstacle('A7',687.7,1058.4,696.3,1059.9);obstacle('A7',693.8,1061,713,1080)
 return y+17.53
}
export function oldHall(y,title){
 // The use of the hall and its signs have changed. The historical photograph
 // constrains physical edges only. No library name or person on the mesh.
 const w=plane(844,286,0,1,y),slab=w.slab
 const C=31,edge=26.078,top=14.197,returnD=6.063,awning=11.133,lip=7.342
 const col=20.199,faceD=5.452,wall=1,beam=4.736,landing=.6
 const darkRed=0x661d25,wine=0x90232b,band=0xa43637,silver=0xaaa99e
 slab(.02,61.98,-.63,10.977,.03,.65,white)
 slab(7.85,54.15,3.71,10.91,.64,wall,white)
 slab(.11,61.87,.12,.99,.644,1.02,0x887d6d)
 for(const [a,b]of [[.11,27.24],[34.76,61.87]])slab(a,b,.97,1.124,.62,1.06,wine)
 for(const k of [-1,1]){
  for(const dist of [edge,edge-3.10]){
   const z=C+k*dist
   slab(z-.602,z+.602,-1.1,top-.09,-8.09,returnD,0xb09b7d)
   slab(z-.663,z+.663,top-.12,top,-8.13,returnD+.05,0x877e75)
   obstacle('A1',844-returnD,286+z-.602,844,286+z+.602)
  }
  const z=C+k*(edge-1.5)
  slab(z-1.01,z+1.01,-.2,12.98,.66,1.34,0x978974)
 }
 // Wide coping with a shallow red return and a step at the ends.
 for(const [d,f,h,k,c]of [[0,lip-.21,10.36,10.78,white],[-.28,lip,10.77,awning,band],[lip-.2,lip+.05,10.63,10.75,darkRed],[lip-.22,lip+.13,10.46,10.64,wine]]){
  slab(3.2,58.8,h,k,d,f,c)
 }
 for(let k of [-1,1]){
  const a=k<0?-2.32:58.79,b=k<0?3.21:64.32
  slab(a,b,10.53,10.91,0,4.66,white)
  slab(a,b,10.77,10.979,0,5,red)
 }
 // Upper floor. Six panes in three pairs, a separate row of transom bays.
 slab(11.66,50.34,10.031,10.37,1.01,1.229,darkRed)
 slab(.11,61.87,8.37,8.625,1.006,1.16,wine)
 for(let j=0;j<=11;j++){
  const t=12.1+j*3.433
  slab(t-.157,t+.157,8.5,10.132,1,1.29,darkRed)
 }
 for(let i=0;i<6;i++){
  const a=12.26+i*6.795,r=a+3.64
  slab(a-.08,r+.12,5.47,8.402,1,1.063,darkRed)
  w.paint(27,a,r,5.57,8.35,1.084,[[275,243],[310,243],[310,294],[273,294]],2,2)
  for(const z of [a,r])slab(z-.073,z+.073,5.44,8.42,1.046,1.181,darkRed)
  slab(a,r,6.131,6.27,1.061,1.19,wine)
  if(i%2===0)slab(a-.38,r+7.176,5.26,5.49,1.002,1.28,red)
 }
 // Lower windows with stone plinths and a recessed central door.
 for(const k of [-1,1]){
  const off=k===-1?12.29:39.75
  slab(off-.41,off+8.87,.51,3.9,.64,.954,0xeae5d6)
  for(let i=0;i<2;i++){
   const a=off+i*4.42
   slab(a-.12,a+3.39,1.02,3.881,.95,1.01,0x4d3834)
   w.paint(27,a,a+3.16,1.143,3.8,1.04,[[236,341],[267,341],[265,390],[233,390]],2,3)
   slab(a,a+3.24,1.83,1.98,1.03,1.17,red)
   slab(a,a+3.24,3.34,3.393,1.05,1.13,silver)
  }
 }
 const left=C-3.632,right=C+3.632
 slab(left-.33,right+.33,.59,3.57,.59,.95,0xd8d5c5)
 for(let i=0;i<6;i++){
  let a=left+(right-left)*i/6,b=left+(right-left)*(i+1)/6
  w.paint(27,a,b,.639,3.21,1,[[363,355],[376,355],[375,405],[363,405]],1,2,0xbbbebb)
  slab(a-.043,a+.05,.59,3.237,1.001,1.13,0x918574)
  if(i===1||i===4)slab(b-.18,b-.114,1.24,1.97,1.137,1.245,0xc2b9a8)
 }
 slab(right-.045,right+.041,.61,3.234,1.013,1.13,0x918573)
 slab(left,right,2.462,2.531,1,1.137,0xa59982)
 slab(left,right,.568,.682,.84,1.16,0x736f61)
 slab(9.22,52.78,beam-.97,beam-.105,.59,faceD,0xf3eedb)
 slab(9.22,52.78,beam-.17,beam,.58,faceD+.29,band)
 slab(9.22,52.78,beam-.97,beam-.875,wall,faceD+.14,red)
 for(const s of [-col,-col/3,col/3,col]){
  const z=C+s
  slab(z-1,z+1,.31,3.928,3.458,faceD,stone)
  slab(z-1.16,z+1.16,.438,1.12,3.274,faceD+.14,0xb6ada0)
  slab(z-1.22,z+1.22,1.069,1.235,3.183,faceD+.255,0xbcae99)
  slab(z-.87,z+.87,3.921,beam-.09,3.67,faceD+.13,red)
  slab(z-.53,z+.53,3.936,beam-.295,faceD+.12,faceD+.17,white)
  obstacle('A1',844-faceD-.22,286+z-1.17,844-3.14,286+z+1.17)
 }
 const depth=faceD+3.25
 slab(9.37,52.63,-.57,landing,.33,faceD+.15,0xbfc0b5)
 for(let i=0;i<5;i++){
  const d=faceD+.15+i*.62
  slab(9.37-i*.21,52.63+i*.21,-.56,landing-.102*i,d,d+.62,0xc5c2b6)
  slab(9.37-i*.21,52.63+i*.21,landing-.124-.102*i,landing-.095-.102*i,d+.6,d+.666,0x998c75)
 }
 const [x,z]=loc(844-depth,295.2),[u,v]=loc(843.68,295.2)
 const width=Math.hypot(u-x,v-z)
 ;(meta.stairs??=[]).push({id:'A1',x,z,ux:(u-x)/width,uz:(v-z)/width,w:width,l:21.8,y:y+landing,side:1,run:1.67})
 title('A1',842.74,288.38,y+6.026,1.74,-90,0xc1bcaf,.041)
 return y+top
}
// Simple corner benches along the two walks. Position and count are indicative.
export function bankDetails(){
 // The west two are visible in K. The eastern pair on the
 // same planted margin, the count and locations are approximate.
 for(const [u,v,h]of [[605.4,839.8,3.29],[625,843.6,3.52],[659.7,826,3.31],[687.6,806,3.52]]){
  const y=ground(u,v),top=y+h
  post(u,v,.27,y-.1,y+.19,0x7f8074,8)
  post(u,v,.142,y+.17,y+.7,0x435248,8,.119)
  post(u,v,.098,y+.65,top-.28,0x9da491,8,.076)
  post(u,v,.12,top-.33,top-.27,0x6e8578,7,.266)
  post(u,v,.228,top-.27,top-.054,0xecebd9,9,.275)
  post(u,v,.37,top-.05,top+.08,0x425e51,9,.08)
  meta.obstacles.push({id:'lake-light',pts:rect(u-.23,v-.23,u+.23,v+.23).map(q=>loc(...q))})
 }
 for(const [x,z,angle]of [[435.57,538.02,-.52],[491,568,-.22],[628,533,.13],[699,570,.68],[736,596,.62],[617,738,-.12],[567,824,.17]]){
  const y=ground(x,z),c=Math.cos(angle),s=Math.sin(angle)
  const at=(a,b,h)=>p(x+a*c-b*s,z+a*s+b*c,y+h)
  const beam=(a,b,r,t,h,k,col)=>{
   const lo=[[a,b],[r,b],[r,t],[a,t]]
   for(let n=0;n<4;n++){
    let v=lo[n],w=lo[(n+1)%4]
    quad(at(...v,h),at(...v,k),at(...w,k),at(...w,h),tone(col,.84))
   }
   quad(at(a,b,k),at(a,t,k),at(r,t,k),at(r,b,k),col)
  }
  for(const l of [-1.36,1.27]){
   for(const b of [-.435,.388]){
    beam(l,b,l+.1,b+.097,.015,.43,0x343e37)
    beam(l-.037,b-.06,l+.147,b+.157,.017,.055,0x4f524b)
   }
   beam(l,-.46,l+.105,.475,.354,.431,0x343e39)
   beam(l,-.56,l+.104,-.455,.394,.83,0x3e4942)
   beam(l,-.61,l+.119,-.52,.72,.898,0x41483f)
   beam(l,-.53,l+.103,.39,.577,.619,0x3c443e)
   beam(l,.29,l+.11,.401,.393,.587,0x384338)
  }
  for(let n=0;n<6;n++)beam(-1.62,-.461+.156*n,1.62,-.323+.156*n,.419,.465,n%2?0x796752:0x776351)
  for(let n=0;n<5;n++)beam(-1.62,-.451-.032*n,1.62,-.38-.032*n,.519+n*.079,.584+n*.079,n%2?0x7a674f:0x806c55)
  const pts=[[-1.8,-.57],[1.8,-.57],[1.8,.57],[-1.8,.57]].map(q=>{const [x,,z]=at(...q,0);return[x,z]})
  meta.obstacles.push({id:'Seats',pts})
 }
}
export function sideGate(){
 for(const side of [-1,1]){
  const u=1287+side*10.12,v=105,y=ground(u,v)
  box(u-1.17,v-1.19,u+1.17,v+1.19,y-.56,y+2.8,0x9d9a86)
  box(u-1.34,v-1.34,u+1.34,v+1.34,y+2.81,y+2.98,0x827766)
  for(let i=1;i<10;i++){
   let q=u+side*i*.38
   box(q-.055,v-.17,q+.055,v+.14,y+.1,y+1.49,0x394544)
  }
  const a=Math.min(u,u+side*19.4),b=Math.max(u,u+side*19.4)
  box(a,v-.19,b,v+.14,y+1.31,y+1.41,0x384441)
  for(let t=a;t<b;t+=.85)post(t,v,.061,y-.17,y+1.63,0x42453e,6)
  obstacle('SIDE',a,v-.31,b,v+.31)
 }
}



// Hipped end walls, recessed lecture hall screen, and planted stair surrounds
// on the east elevation of A4. Style and proportions read on park09.
export function aFour(y){
 const cream=0xf0eee5,trim=0x952c28
 const capEnd=(z,b)=>{
  const end=plane(510.1,b,0,-1,y)
  end.slab(0,b-z,.36,7.6,-6.7,.24,cream)
  end.slab(-.12,b-z+.12,.61,.76,.25,.38,trim)
  end.slab(-.14,b-z+.11,7.5,7.83,-.17,.65,trim)
  end.slab(-.37,b-z+.35,-.77,.61,-.16,.29,0x9d9a86)
  end.slab(-.41,b-z+.39,7.81,7.96,-1,.75,0x453e36)
 }
 capEnd(448,463);capEnd(326,342)
 for(let [x,z,scale] of [[515,443,1],[515,344,-1]]){
  const w=plane(x,z,0,-1,y)
  w.slab(-4,3.5,-1.3,10.96,-5,.27,stone)
  w.slab(-3.7,-2.46,-.85,11.21,.21,.78,stone)
  w.slab(1.69,3.49,-.82,11.22,.24,.78,stone)
  w.slab(-2.38,1.62,.78,10.33,.27,.31,0x212b2e)
  w.slab(-2.02,1.29,1.04,10.18,.32,.39,0x315261)
  w.slab(-.42,-.24,1.04,10.18,.4,.53,0x697b76)
  for(let h=2;h<=10;h+=1.55)w.slab(-2.24,1.42,h,h+.069,.4,.5,0x424f50)
  const Z=scale>0?435:368,r=plane(511.9,Z,0,-1,y)
  r.slab(-.18,18.6,-.6,6.5,-.91,.56,0xa69a86)
  r.slab(-.43,18.9,6.43,6.58,-1.23,.8,0x968469)
  for(let j=0;j<5;j++){
   const q=2.44+j*2.69
   r.slab(q,q+1.02,.98,5.22,.58,.71,0x303530)
   r.slab(q+.16,q+.85,1.18,5.04,.72,.79,0x49636b)
  }
  r.slab(16,17.43,.46,5.62,.58,.7,0x294341)
 }
 // The two-floor projecting return facing the inner courtyard.
 const wall=plane(473.5,412,0,-1,y)
 wall.slab(0,39,3.63,10.28,-.61,.16,stone)
 wall.slab(-.12,39.1,10.22,10.43,-5,.27,0x9d9a86)
 for(let j=0;j<9;j++){
  const z=5.26+j*3.46
  wall.slab(z,z+1.26,4.12,9.0,.21,.29,0x2a3635)
  wall.slab(z+.19,z+.92,4.34,8.69,.3,.35,0x40565e)
  wall.slab(z+.19,z+.92,6.07,6.19,.36,.42,0xd7d2c6)
 }
 for(let j=0;j<5;j++){
  const z=j*7.57+.6
  wall.paint(29,z,z+7.33,.36,3.45,.36,[[446,225],[487,218],[487,242],[447,248]],2,2,0xf0f6fa)
  const l=z+.44,r=z+7.37
  wall.panel(l,r,.46,2.766,.411,0x2b3f45)
  for(let n=0;n<3;n++){
   const a=l+n*(r-l)/3,b=l+(n+1)*(r-l)/3
   wall.panel(a+.069,b-.071,.503,2.758,.45,[0x355c75,0x325c70,0x3c5b6a][(j+n)%3])
   wall.slab(a-.069,a+.079,.456,3.434,.448,.523,0x898885)
   if(j===2&&n<2)wall.slab(b-.364,b-.283,1.219,2.108,.507,.75,0xb9ab96)
  }
  wall.slab(l,r,2.694,2.792,.46,.581,0x646768)
  wall.slab(z-.16,z+.44,-.8,3.81,.39,.8,0xc2b19a)
 }
 // Distinct red bays from the inner elevation in the oblique aerial.
 const right=plane(460,368,1,0,y)
 for(let j=0;j<4;j++){
  const t=1.33+10.49*j
  right.slab(t,t+9.91,.54,7.68,.94,1.15,cream)
  right.paint(29,t+.62,t+9.27,.85,7.51,1.16,[[612,211],[646,218],[646,263],[612,255]],3,3,0xf2f3f3)
  // Close views resolve the dark panes and narrow red frames which are
  // sub-pixel in the oblique plate used behind them.
  for(let k=0;k<2;k++)for(let r=0;r<2;r++){
   const l=t+.96+k*4.37,b=l+3.52,h=r?5.31:1.25,e=r?7.24:3.79
   right.panel(l,b,h,e,1.205,0x262729)
   right.panel(l+.132,b-.12,h+.139,e-.12,1.221,[0x355c75,0x325c70,0x3c5b6a][(k+j*2+r)%3])
   for(let q of [l,l+(b-l)*.5,b])right.slab(q-.086,q+.086,h,e,1.184,1.347,0x6b2224)
   for(let h0 of [h,h+.44,e-.42,e-.115])right.slab(l,b,h0,h0+.074,1.232,1.377,0x762428)
   right.slab(l-.174,b+.178,h-.065,h+.025,1.153,1.576,0xc2b19a)
  }
  for(const u of [t+.35,t+4.72,t+9.09])right.slab(u,u+.41,.75,7.62,1.18,1.39,trim)
  for(const h of [1.01,3.8,5.16,7.27])right.slab(t+.37,t+9.36,h,h+.13,1.38,1.51,trim)
 }
}
export function parkScreens(q,y){
 if(q.id==='F2')whiteCorner(y)
 // Rose-coloured slits on the projecting F3 bays seen on the eastern flank.
 if(q.id==='F3'){
  for(let [x,z] of [[613,846],[697,914],[776,914]]){
   const w=plane(x,z,1,0,y)
   const s=12.51
   w.slab(0,18,-.9,s+.46,-.9,2.54,0xa0666c)
   w.slab(3.66,14.4,.13,s-1.54,2.56,2.81,0x21272d)
   w.slab(6.9,11.12,-.72,s-3.09,2.88,3.05,0xa0666c)
   w.slab(-.12,18.14,s+.32,s+.56,-.23,2.83,0xcd9391)
   for(let t of [4.07,11.35])for(let j=0;j<3;j++){
    w.slab(t,t+2.66,1.06+j*3.5,3.94+j*3.5,2.87,2.92,0x355c75)
   }
  }
 }
}

// Study of the glass connection in the health park. The link is discernible in
// oblique and plan views, while the exact camera and the column grid are estimates.
export function healthBridge(base){
 const ivory=0xf4efe2,frame=0x355059
 const south=plane(586,786,1,0,base),north=plane(699,775,-1,0,base)
 box(586,775,699,786,base+3.79,base+4.47,ivory)
 box(586,775.14,699,785.9,base+4.47,base+10.42,0x355c75)
 const n=41
 for(const wall of [south,north]){
  for(let i=0;i<n;i++){
   const a=i*113/n,b=(i+1)*113/n
   const screen=wall===south&&(i===0||(i>=7&&i<=13&&![11].includes(i))||i===18||i===19||i===27||i===32)
   if(screen){
    wall.slab(a,b,.02,10.84,.09,.67,ivory)
    for(let k=0;k<12;k++)wall.slab(a,b,k*.89,k*.89+.026,.66,.69,0xb3b5b4)
    wall.slab(a,a+.032,.06,10.79,.68,.71,0xa9aca9)
    continue
   }
   wall.paint(30,a,b,4.42,10.37,.071,[[219,148],[257,163],[252,274],[213,268]],2,4,0xd7e7ef)
   wall.slab(a-.06,a+.075,4.39,10.53,.079,.22,frame)
   wall.slab(a,b,3.86,4.49,.05,.23,ivory)
   wall.slab(a,a+.043,3.84,4.49,.24,.25,0x999e9b)
   if(i%5===2)wall.slab(a,b,7.85,8.57,.23,.27,0x3b5860)
  }
  for(let k=0;k<4;k++)wall.slab(0,113,4.58+k*1.63,4.65+k*1.63,.23,.26,frame)
  wall.slab(0,113,10.37,10.57,-.33,.25,0x607373)
 }
 box(585.9,774.85,699.08,786.11,base+10.445,base+10.59,0xbcc1c0)
 for(let u of [590.81,603.2,627,648,670,693])for(let v of [776.45,784.65]){
  box(u-.52,v-.55,u+.53,v+.54,base-1,base+3.84,ivory)
  obstacle('FC',u-.52,v-.55,u+.53,v+.54)
 }
 // Keep the centre of the underpass clear. These are solid fins, reachable from the walk.
 for(let i of [7,8,9,10,12,13,18,19,27,32]){
  const x=586+i*113/n
  obstacle('FC',x,786.02,x+113/n,786.71)
 }
 // Clear glass wall and tiled spandrels on the western return facing the drive.
 const b=ground(610,817),returnWall=plane(609.19,808,0,1,b)
 const step=(27.66-4.5)/8
 // Two glass bands on a low corner. Upper floor set back behind the roof
 // on this part of the west wall, leaving the south elevation intact.
 const cuts=[0,4.5,...Array.from({length:8},(_,i)=>4.5+(i+1)*step),33.1,38]
 for(let i=0;i<cuts.length-1;i++){
  const a=cuts[i],t=cuts[i+1]
  const high=i>=9?12.14:8.34
  if(i===0||i===10){
   returnWall.slab(a,t,-.9,high,-1.32,.48,ivory)
   for(let k=0;k<Math.floor(high/.834);k++)returnWall.slab(a,t,k*.834,k*.834+.026,.47,.51,0xb8b3a5)
   returnWall.slab((a+t)/2,(a+t)/2+.035,0,high,.479,.49,0xb8b3a5)
   continue
  }
  returnWall.slab(a,t,-.73,high-.03,-1.3,.12,0x324851)
  returnWall.paint(30,a,t,.12,3.92,.171,[[758,277],[812,261],[845,349],[796,360]],1,2,0xd9e6ee)
  returnWall.slab(a,a+.084,.11,3.87,.18,.23,0x44676c)
  returnWall.paint(30,a,t,4.1,high-.04,.389,[[761,76],[821,43],[858,196],[792,220]],2,4,0xc0e7ed)
  returnWall.slab(a,t,3.87,4.13,.15,.54,0x6d7778)
  returnWall.slab(a,a+.083,.08,high,.31,.47,frame)
  returnWall.slab(a,t,high-.09,high+.05,-1,.51,ivory)
  for(let h of [2.84,5.86,8.17,10.58])if(h+.075<high)returnWall.slab(a,t,h,h+.075,.39,.46,0x93a4ad)
 }
 obstacle('FC',608.62,808,609.99,845)
}



// Opposite returns on the inner side of the west island. Only the faces visible
// in park03 and drfj_2020_15 are constrained. The unseen flanks are estimates.
export function westFacades(id,y){
 const metal=0x928f85,frame=0x4a4944
 function curtain(w,a,b,h,k,f,n,m){
  w.slab(a,b,h,k,f-.07,f,0x325c70)
  for(let i=0;i<=n;i++){
   const c=a+(b-a)*i/n
   w.slab(c-.065,c+.065,h-.04,k+.04,f+.002,f+.132,metal)
   w.slab(c+.066,c+.084,h,k,f+.004,f+.088,frame)
  }
  for(let i=0;i<=m;i++){
   const t=h+(k-h)*i/m
   w.slab(a,b,t-.046,t+.046,f+.003,f+.091,metal)
  }
 }
 if(id==='B1'){
  const w=plane(174,966,0,1,y)
  w.slab(0,30,-.53,8.96,-.28,.49,0x4b4941)
  curtain(w,0,30,.3,8.55,.56,13,7)
  w.slab(0,30,-.36,.29,.5,.69,stone)
  w.slab(0,30,8.56,9.11,.46,.76,stone)
  for(const k of [1.21,15.4,29.62]){
   w.slab(k-.39,k+.39,-.4,9.15,.37,.84,stone)
   courses(w,k-.39,k+.39,.04,9.14,.852,'west',0xdad5c4)
  }
  const s=plane(174,996,1,0,y)
  s.slab(0,26,-.4,8.88,-.3,.38,stone)
  curtain(s,0,23,.22,8.41,.46,10,7)
  box(173.27,995.53,204,1004.57,y+8.56,y+9.14,0x978e7e)
  box(173.2,995.42,204.11,1004.74,y+9.12,y+9.21,cap)
  // Short masonry blade and side return leave the east-west street open.
  const q=plane(181,998,0,1,y)
  q.slab(0,6.36,-.68,9.15,-2.02,.09,stone)
  courses(q,0,6.36,.01,9.15,.096,'west',0xe3ded2)
  obstacle('B1',180.9,998,183.02,1004.36)
  for(const a of [192,201]){
   box(a,1001.9,a+1.39,1003.31,y-.71,y+8.63,0x9a998f)
   obstacle('B1',a,1001.9,a+1.39,1003.31)
  }
 }else if(id==='C1'){
  const w=plane(176,1061,0,1,y)
  w.slab(0,55,-1.4,11.84,-.27,.84,white)
  w.slab(.05,54.79,10.54,11.91,.86,.98,0xe1dfd5)
  for(const [a,b,n] of [[1,12,4],[16,25,4],[36,42,3]]){
   w.slab(a-.4,b+.37,-.23,9.88,.85,1.18,0x383738)
   curtain(w,a,b,.32,9.48,1.2,n,6)
   w.slab(a-.2,b+.3,4.24,4.88,1.18,1.8,white)
  }
  for(const a of [43.5,45.6,47.7,49.8,51.9]){
   w.slab(a,a+.68,.88,9.91,.93,1.21,0x33474c)
   for(const h of [3.52,7.33])w.slab(a-.04,a+.73,h,h+.13,1.19,1.32,white)
  }
  // The edge in the photograph rises above the white second volume.
  const b=plane(176,1094.34,1,0,y)
  b.slab(-4.55,15.5,-.98,13.62,-1.18,.17,0x75736a)
  b.slab(-4.6,15.5,13.5,13.69,-1.27,.24,cap)
  const blade=plane(171.45,1094.5,1,0,y)
  courses(blade,0,20,.03,13.5,.03,'west',0xb0aba7)
  const t=plane(171.45,1094.5,-1,0,y)
  courses(t,-20,0,.03,13.52,1.37,'west',0x9a978f)
  obstacle('C1',171.44,1093.1,176,1094.6)
  const ledge=plane(172,1040.9,0,1,y)
  ledge.slab(2.4,24.69,8.12,9.27,.48,1.28,white)
  for(const l of [2.4,14.54,23.17])ledge.slab(l,l+1.42,-.44,9.24,.475,1.24,white)
 }
}
