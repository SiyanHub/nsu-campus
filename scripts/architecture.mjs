import {courtStairs} from './court-steps.mjs'
import {f6} from './f6.mjs'
import {eastWing,dormitory} from './east-lawn.mjs'
import {lawnCourt} from './lawncourt.mjs'
import {plaza} from './plaza.mjs'
import {gardenCourt,archedGallery} from './courtyard.mjs'
import {dormFamily,dormFace,dormNote,vents} from './dorm-facades.mjs'
import {e5Elevation} from './e5-elevation.mjs'
import {e3Elevation} from './e3-elevation.mjs'
import {isHealthResidence,healthResidence} from './health-residences.mjs'
import {stoneCollege,stoneStudy,stoneNote} from './stone-blocks.mjs'
import {library} from './library.mjs'
import {pairedClassrooms} from './academics.mjs'
import {standResidences} from './residences.mjs'
import {gallery,courtDoor,towerFinish,lawnWall,westernClassroom,roofLanterns} from './court.mjs'
import {readFileSync} from 'node:fs'
import {screens,screenLetters} from './north.mjs'
import {details} from './features.mjs'
import {westFacades,healthBridge,aFour,parkScreens,bankDetails,gymWing,westReturn,aSeven,oldHall} from './reference-architecture.mjs'
import {landmarks,parkFace,parkEntry} from './landmarks.mjs'
import {oldSchool,study,balcony} from './facades.mjs'
import {activities} from './activities.mjs'
import {signage} from './release-mode.mjs'
const texts=JSON.parse(readFileSync(signage,'utf8'))
import {grid,project,list,extras} from './plan.mjs'
import {rotateGrid,group,meta,area,use,ground,loc,g,p,face,quad,flat,pad,band,box,post,ellipse,line,rect,bbox,tone,mix,rand,cos,sin,hypot,min,max,abs,round,PI} from './mesh.mjs'
const ink=0x354454,red=0x913938,cream=0xf3eee3,stone=0xc1ac8f,lime=0xd1c4ad,slate=0x3e4b52
function obstacle(pts,id){
 const world=pts.map(q=>loc(...q))
 meta.obstacles.push({id,pts:world})
}
function roof(x,z,r,b,y,dy,color,over=1.65){
 const W=r-x,D=b-z,vert=D>W
 const A=vert?D:W,B=vert?W:D,X=(x+r)/2,Z=(z+b)/2
 const pt=(a,b,h)=>vert?p(X-b,Z+a,h):p(X+a,Z+b,h)
 const a=A/2+over,c=B/2+over,f=max(.04,a-c*.83)
 const u=pt(-a,-c,y),v=pt(a,-c,y),w=pt(a,c,y),k=pt(-a,c,y),s=pt(-f,0,y+dy),t=pt(f,0,y+dy)
 quad(u,s,t,v,color);quad(w,t,s,k,color);face(k,s,u,tone(color,.91));face(v,t,w,tone(color,.94))
 const rim=(a,b,c,d,col,h)=>{quad(a,b,[b[0],b[1]-h,b[2]],[a[0],a[1]-h,a[2]],col)}
 for(const [a,b] of [[u,v],[v,w],[w,k],[k,u]])rim(a,b,null,null,0x232e36,.23)
 quad(u,v,w,k,0x414044)
 if(vert)box(X-.33,Z-f,X+.33,Z+f,y+dy-.08,y+dy+.15,tone(color,1.35))
 else box(X-f,Z-.33,X+f,Z+.33,y+dy-.08,y+dy+.15,tone(color,1.35))
 for(let j=-1;j<=1;j+=2)for(let i=-1;i<=1;i+=2){
 const A=pt(j*a,i*c,y+.06),B=pt(j*f,0,y+dy+.06)
 quad(A,B,pt(j*f-.41,0,y+dy+.06),pt(j*a-.41,i*c,y+.06),tone(color,1.24))
 }
 if(c<12)return
 for(let s=-f+1;s<f;s+=3){
 for(let j of [-1,1]){
 quad(pt(s,j*c,y+.025),pt(s+.09,j*c,y+.025),pt(s+.09,0,y+dy+.025),pt(s,0,y+dy+.025),tone(color,1.13))
 }}
}
function elevation(kind){return ({modern:3.24,dorm:3.18,classic:3.94,stone:3.95,block:3.82,hall:4.45,gym:12.6,library:4.28,pavilion:4.1})[kind]}
function side(x,z,a,b,y,height,levels,kind,wall,det,hide){
 const dx=a-x,dz=b-z,L=hypot(dx,dz),ux=dx/L,uz=dz/L
 // x,z are the two ends of the wall, oriented clockwise in plan.
 function at(t,h,d){return p(x+t*ux+uz*d,z+t*uz-ux*d,y+h)}
 function panel(l,r,bot,top,d,col){quad(at(l,bot,d),at(l,top,d),at(r,top,d),at(r,bot,d),col)}
 let warm=kind=='classic',mon=kind=='modern',res=kind=='dorm'||mon,gray=kind=='stone'||kind=='library',blk=kind=='block',gym=kind=='gym'
 let frame=warm?0x70302d:gray?0x26434d:res?0x5b696b:0x37525e
 const floor=height/levels,n=max(1,round((L-3)/(res?7.1:gym?10:8.2))),step=(L-3)/n
 const accent=warm?red:mon?0x9a5347:res?0xb8a489:gray?0x897962:0x777162
 panel(0,L,-.6,.58,.07,warm?0x958370:0x938f83)
 if(warm){
 oldSchool(at,L,levels,height,t=>hide?.(x+ux*t+uz,z+uz*t-ux));return
 }
 if(det&&warm){panel(0,L,height-.75,height-.05,.22,red);panel(0,L,height-.31,height-.12,.26,0xb56248)}
 if(L<10)return
 const end=res&&L<46&&n<6
 for(let i=0;i<n;i++){
 const l=1.5+i*step,r=l+step,mid=(l+r)*.5
 if(hide&&hide(x+ux*mid+uz,z+uz*mid-ux))continue
 const w=end?step*.24:step*(warm?.365:gray?.382:blk?.419:.342)
 if(warm){
 const left=mid-w-.48,right=mid+w+.48
 panel(left,left+.38,.57,height-.56,.12,0x793832)
 panel(right-.38,right,.57,height-.56,.12,0x793832)
 for(let t=0;t<levels;t++)panel(l,r,t*floor+.4,t*floor+.77,.11,red)
 }
 if((gray&&i%4==0||blk&&i%3==1||mon&&i%5==2)&&!end)panel(l,r,.6,height-.08,.1,accent)
 if((i%3===0||i===n-1)&&warm)panel(l-.52,l+.52,.43,height-.55,.23,cream)
 if(!end&&(mon||gray)&&i%3==1){
 const cm=warm?0xd7c7a8:mon?0xd2c4ae:0xb9a994
 const pl=l-.47,pr=l+.47
 panel(pl,pr,.38,height-.19,.53,cm)
 for(let e of [pl,pr])quad(at(e,.38,.1),at(e,.38,.53),at(e,height-.19,.53),at(e,height-.19,.1),tone(cm,.82))
 }
 for(let j=0;j<levels;j++){
 let low=j*floor+(gym?2.25:res?.78:gray?.68:.86),top=(j+1)*floor-(gym?2.0:warm?.86:.61)
 if(top-low<.3)continue
 let glass=[0x365264,0x3d5766,0x5b777e,0x4b6974,0x2b4659,0x557279][Math.floor(rand()*6)]
 if(rand()<.022)glass=0x9f926d
 panel(mid-w-.31,mid+w+.31,low-.12,top+.12,.165,frame)
 panel(mid-w,mid+w,low,top,.19,glass)
 panel(mid-.081,mid+.081,low,top,.227,warm?0x62383a:0x9caba7)
 if(warm||gray||gym||blk){
 panel(mid-w,mid+w,top-(gym?1.2:.57),top-(gym?1:.47),.233,frame)
 if(warm||gym)for(let s of [-.51,.51])panel(mid+w*s-.06,mid+w*s+.06,low,top,.232,frame)
 }
 panel(mid-w-.25,mid+w+.25,low-.18,low-.085,.26,warm?0xe3d6bd:0xb5b4a7)
 if((mon||res)&&j>0&&!end&&i%3!==0){
 panel(l+.3,r-.3,low-.34,low+.28,.7,mon?0xede4d7:0xc9c0ae)
 panel(l+.3,r-.3,low+.24,low+.32,.72,0x655a53)
 quad(at(l+.3,low-.34,.1),at(l+.3,low-.34,.7),at(r-.3,low-.34,.7),at(r-.3,low-.34,.1),0x867e70)
 }
 }
 }
}
function wing(q,rect0,base,j){
 const [x,z,r,b,n=q.levels,roofType]=rect0,X=(r+x)/2,Z=(z+b)/2,H=q.id==='E3'?16.2:q.id==='A3'?8.53:q.id==='A1'&&j===1?10.82:q.id==='F1'&&[0,1,3].includes(j)?13.65:n*elevation(q.kind),Y=base+H
 const warm=q.kind=='classic',blk=q.kind=='block',lib=q.kind=='library',res=q.kind=='dorm',mon=q.kind=='modern',gym=q.kind=='gym',hall=q.kind=='hall',sto=q.kind=='stone'
 const wall=warm?cream:blk?0xbcae99:lib||sto?0xb6ada0:res?(dormFamily(q)?0xbcae99:0xe6decc):mon?0xeae4d6:0xcbbba2
 const pts=rect(x,z,r,b)
 meta.foot.push({id:q.id,pts:pts.map(pt=>loc(...pt)),levels:n})
 if(q.id==='F1'&&j===2)return archedGallery(base)
 if(q.id==='F6')return f6(q,j,base,obstacle)
 obstacle(pts,q.id)
 if(q.id==='E3')return e3Elevation(q,j,base,H,n)
 if(q.id==='E5')return e5Elevation(q,j,base,H,n)
 if(isHealthResidence(q.id))return healthResidence(q,j,base,H,n)
 if(stoneStudy(q.id))return stoneCollege(q,base)
 if(q.id==='A11')return base
 if(q.id==='A7'||q.id==='A6')return base+16.4
 if(q.id==='E2')return eastWing(q,j,base)
 if(q.id==='D11'||q.id==='D12')return dormitory(q,j,base)
 if(q.id==='A10')return gymWing(j,x,z,r,b,base)
 if(q.id==='C1'&&j===1)return westReturn(x,z,r,b,base)
 if(q.kind=='pavilion'){
 const ring=ellipse(X,Z,(r-x)*.58,(b-z)*.58,8,PI/8)
 meta.foot.at(-1).pts=ring.map(pt=>loc(...pt))
 meta.obstacles.at(-1).pts=meta.foot.at(-1).pts
 band(ring,base-1.5,Y,0xdbcbb1)
 ring.forEach(([u,v],i)=>{
 side(u,v,...ring[(i+1)%8],base,H,n,'hall',wall,true)
 face(p(u,v,Y),p(X,Z,Y+4),p(...ring[(i+1)%8],Y),i%2?0x7a8279:0x606765)
 })
 post(X,Z,3,Y+3,Y+4.8,slate,8);return Y+4.8
 }
 pad(x-3,z-3,r+3,b+3,0xd2c7af,.043)
 const southF2=q.id==='F2'&&b===852
 const galleryCorner=q.id==='F3'&&j===2
 // The lowest glass return by the bend shows two window bands. The upper
 // floor is recessed here only. Keep the full south elevation on the road.
 if(galleryCorner){
  box(x,z,r,b,base-1.95,base+8.12,wall)
  box(627.75,z,r,b,base+8.095,Y,wall)
  box(x,835.66,627.76,b,base+8.11,Y,wall)
  box(x,z,627.8,835.74,base+8.113,base+8.212,0x8f9392)
  for(let i=0;i<9;i++){
   box(609.96+i*1.985,807.58,611.945+i*1.985,808.05,base-.44,base+8.31,0xe6e5dc)
   box(610.02+i*1.985,807.44,611.91+i*1.985,807.62,base+4.02,base+8.14,0x325c70)
  }
  for(let h of [8.17,11.38])box(627.54,z,627.82,835.76,base+h,base+h+.257,0xa8a6a0)
 }else box(x,z,r,b,base-1.95,southF2?base+10.451:Y,wall)
 box(x-.34,z-.34,r+.34,b+.34,base-1.8,base+.38,0x887d6d)
 const hide=(u,v)=>q.rects.some(([a,c,d,f],k)=>k!=j&&u>a&&u<d&&v>c&&v<f)
 if(['F1','F2','F3'].includes(q.id))parkFace(q,base,x,z,r,b,Y)
 else for(let t=0;t<4;t++){
  if(q.id==='D9'&&t===1&&(j===0||j===3)||q.id==='D10'&&t===0||q.id==='D8'&&j===3&&t===2)continue
  if(q.id==='A3'&&(t===3||(j===1&&t===2)||(j===2&&t===0)||(j===4&&t===2)))continue
  if(q.id==='A2'&&t===2&&(j===0||j===3))continue
  if(q.id==='A4'&&j===1&&[2,3].includes(t))continue
  if(q.id==='A1'&&j===1&&t===3)continue
  if(dormFamily(q)){dormFace(q,...pts[t],...pts[(t+1)%4],base,H,n,hide);continue}
  side(...pts[t],...pts[(t+1)%4],base,H,n,q.kind,wall,true,hide)
 }
 if(q.id==='F2'){
  rand()
  if(southF2){
   box(435.94,813,587,852,base+10.435,base+10.524,0x8d979b)
   return base+15.39
  }
  box(x-.12,z-.12,r+.12,b+.12,Y-.08,Y+.15,0x8b959a)
  for(let [l,t,u,v]of [[x,z,r,z+.48],[x,b-.48,r,b],[x,z,x+.48,b],[r-.48,z,r,b]])box(l,t,u,v,Y+.091,Y+.68,0xbec1c0)
  for(let i=0;i<3;i++)box(X-8+i*3.89,Z-1,X-5+i*3.89,Z+1.4,Y+.147,Y+.951,0x838988)
  return Y+.951
 }
 if(galleryCorner){
  for(const [a,c,t,d]of [[627.75,808,r,b],[x,835.66,627.75,b]]){
   box(a,c,t,d,Y-.07,Y+.178,0x969288)
   for(const [u,v,k,h]of [[a,c,t,c+.511],[a,c,a+.42,d],[a,d-.55,t,d],[t-.44,c,t,d]])box(u,v,k,h,Y+.08,Y+.73,0xc0bfb9)
  }
  for(let i=0;i<4;i++)box(X+9*i,Z-3,X+9*i+4.1,Z+4,Y+.11,Y+1.24,0x97998c)
  return Y+1.24
 }
 const col=warm?0x393c3f:res?0x52595b:0x526062
 box(x-.61,z-.61,r+.61,b+.61,Y-.23,Y+.06,warm?red:slate)
 if(!roofType&&(warm||res||gym||hall&&q.id==='A8')){
 const dy=Math.min((min(r-x,b-z)*.086),warm?4.15:gym?4.8:3.3)
 roof(x,z,r,b,Y+.13,dy,tone(col,.94+rand()*.1))
 if(dormFamily(q))vents(x,z,r,b,Y+.13,dy)
 return Y+dy+.28
 }
 box(x+.1,z+.1,r-.1,b-.1,Y+.04,Y+.16,lib?0x99978c:mon?0x9a9a8e:0x92948d)
 for(let [u,v,l,s] of [[x,z,r,z+.7],[x,b-.7,r,b],[x,z,x+.7,b],[r-.7,z,r,b]])box(u,v,l,s,Y+.06,Y+.85,0xd4cbb8)
 if(gym){
 for(let i=0;i<4;i++)box(x+6,z+14+i*29,r-6,z+22+i*29,Y+.15,Y+1.3,0x517582)
 }else if(r-x>18&&b-z>15){
 box(X-6,Z-4,X+6,Z+4,Y+.1,Y+1.74,0xc1bba9)
 box(X-6.7,Z-4.7,X+6.7,Z+4.7,Y+1.74,Y+1.93,0x647278)
 for(let t=0;t<(mon?4:2);t++){
 const u=x+4+(r-x-8)*(.1+t*.22)
 box(u,z+4,u+2.3,z+6,Y+.18,Y+.92,0xcccbbf)
 }
 }
 return Y+1.93
}
function hallways(){
 const ways=[
 ['M',357,349,432,358],['M',757,361,854,372],['M',818,369,830,425],
 ['F',413,750,438,765],['F',586,775,699,786],['F',503,540,519,579]
 ]
 for(const [q,x,z,r,b] of ways){
 use(q);let base=ground((x+r)/2,(z+b)/2),h=base+4.6
 group('Walkway_'+x)
 if(q==='F'&&x===586){healthBridge(base);continue}
 const traditional=q==='M'&&x>700
 if(traditional)h=base+4.11
 if(q==='F'&&x!==503){
 box(x,z,r,b,h-.33,h+.21,0xdfd9cf)
 box(x,z+.1,r,b-.1,h+.21,h+3.74,0x487182)
 const n=Math.round((r-x)/3.6)
 for(let i=0;i<=n;i++){
 const u=mix(x,r,i/n)
 if(i<n){
  const U=mix(x,r,(i+1)/n)
  for(let d of [b+.039,z-.039]){
   const face=(a,v,k)=>p(a,k,h+v)
   study(30,face,u,U,.34,3.72,d,[227,152],[260,164],[255,264],[223,260],2,3,0xbce7f0)
  }
 }
 box(u-.066,z-.14,u+.066,b+.14,h+.18,h+3.84,0x414644)
 }
 for(let g of [1.8,3.49])box(x,z-.08,r,b+.08,h+g,h+g+.087,0x414646)
 box(x-.34,z-.31,r+.34,b+.31,h+3.67,h+4.03,0xcfc8b9)
 }
 box(x,z,r,b,h-.34,h,0x9a8970);box(x-.35,z-.35,r+.35,b+.35,h,h+.27,slate)
 let vert=b-z>r-x,steps=Math.ceil(max(r-x,b-z)/14)
 if(traditional){
 const axis=(a,c,t,d)=>vert?[x+c,z+a,x+d,z+t]:[x+a,z+c,x+t,z+d]
 const len=Math.max(r-x,b-z),wid=Math.min(r-x,b-z)
 for(let c of [.09,wid-.59]){
 for(let dy of [-.25,.17,.93,1.18])box(...axis(0,c,len,c+.52),h+dy,h+dy+.15,0x8e2a26)
 let k=Math.round(len/5.2)
 for(let i=0;i<=k;i++){
 const a=i*len/k
 box(...axis(a-.133,c,a+.133,c+.56),h-.39,h+1.31,red)
 box(...axis(a-.92,c-.09,a+.92,c+.69),h+.12,h+1.02,red)
 box(...axis(a-.65,c-.13,a+.65,c+.72),h+.27,h+.87,0xeadfca)
 }
 }
 }
 for(let i=0;i<=steps;i++)for(let d of [0,1]){
 let u=vert?mix(x+1,r-1,d):mix(x+1,r-1,i/steps),v=vert?mix(z+1,b-1,i/steps):mix(z+1,b-1,d)
 box(u-.56,v-.56,u+.56,v+.56,base-1,h-.32,traditional?0x9d9a86:stone)
 if(traditional)box(u-.77,v-.77,u+.77,v+.77,h-.66,h-.24,0x9d9a86);meta.plants.push(loc(u,v))
 }
 }
}
function tower(){
 use('M');group('T',0,{landmark:'Tower court'})
 const x=816,z=373,y=ground(x,z),w=7.56
 const square=(a,l,t,c)=>box(x-a,z-a,x+a,z+a,y+l,y+t,c)
 square(7,-1,35.1,0xc5a780);square(w,-.6,8.77,0x9d9a86)
 square(7.72,8.75,8.91,0x77312a);square(7.88,8.91,9.02,0xae5c41)
 square(7.75,9.02,9.12,0x70302b);square(7.29,9.12,9.24,0xd9b893)
 square(7.54,34.36,34.54,red);square(7.81,34.54,34.7,0x6f2921)
 square(7.67,34.70,34.78,0xaf5949);square(7.38,34.78,34.94,cream)
 square(7.24,34.94,38.53,cream)
 square(7.38,34.81,34.93,red);square(7.4,38.26,38.55,0xfffdf1)
 square(9.02,38.55,38.71,0x682825);square(9.12,38.7,38.92,0x953931)
 obstacle(rect(x-w,z-w,x+w,z+w),'T')
 for(let n=0;n<4;n++){
 const u=cos(n*PI/2),v=sin(n*PI/2)
 const at=(a,h,d)=>p(x+a*u+v*d,z+a*v-u*d,y+h)
 const panel=(a,b,c,d,t,col)=>quad(at(a,c,t),at(a,d,t),at(b,d,t),at(b,c,t),col)
 const block=(a,b,h,k,d,f,c)=>{
 let A=at(a,h,d),B=at(b,h,d),C=at(b,k,d),D=at(a,k,d)
 let U=at(a,h,f),V=at(b,h,f),W=at(b,k,f),Z=at(a,k,f)
 quad(U,Z,W,V,c);quad(A,D,Z,U,c);quad(B,V,W,C,c);quad(A,U,V,B,c);quad(D,C,W,Z,c)
 }
 function pane(a,h,b,t,d,wide=false,bar=true){
 const grey=0xb6b6a6
 panel(a,b,h,t,d,0x332f29)
 panel(a+.11,b-.11,h+.06,t-.06,d+.03,0x3e5864)
 for(const o of [a,(a+b)/2,b])panel(o-.042,o+.042,h,t,d+.067,grey)
 for(const o of [h+.046,t-.042,t-.37])panel(a,b,o-.032,o+.032,d+.069,grey)
 if(bar){
 panel(a,b,h+.38,h+.425,d+.116,0x8d9593)
 block(a-.29,b+.29,h+.445,h+.615,d,d+.22,wide?0x793934:0x722f2d)
 }
 }
 // Project the unobstructed brickwork either side of the tower windows.
 for(const sign of [-1,1]){
 const a=sign<0?-7.19:2.05
 study(17,at,a,a+5.14,9.22,30.44,7.31,[958,426],[980,426],[981,786],[957,786],2,8,0xffede0)
 }
 for(let i=0;i<7;i++){
 const h=[1.66,5.13,9.42,13.61,17.99,22.34,26.64][i],D=i<2?7.62:7.11
 const hh=i===0?1.65:2.61
 if(i>1){
 panel(-1.84,1.84,h-.28,h+hh+.32,D,0xf9f5e8)
 for(const a of [-1.64,1.64])block(a-.16,a+.16,h-.67,h+hh+.41,D,D+.19,cream)
 }
 for(const t of [h-.11,h+hh+.06])block(-1.97,1.97,t,t+.116,D,D+.32,red)
 pane(-1.08,h,1.08,h+hh,D+.085)
 }
 block(-5.24,5.24,30.42,34.48,7.0,7.5,cream)
 towerFinish(at)
 for(let sign of [-1,1]){
 const x=6.16*sign
 block(x-1.02,x+1.02,9.18,34.36,6.98,7.28,0xc5a780)
 block(x-1.21,x+1.21,33.98,34.17,7.1,7.42,0x997959)
 block(x-1.31,x+1.31,34.17,34.34,7.32,7.59,0x8f433b)
 block(3.55*sign-.23,3.55*sign+.23,34.90,38.51,7.22,7.99,cream)
 }
 block(-2.89,2.89,34.86,38.62,7.32,9.54,0xfffaf0)
 pane(-1.13,35.19,1.13,37.01,9.57,true,false)
 block(-1.5,1.5,35.05,35.18,9.54,9.86,0xd7d5c6)
 const pt=(a,r,d)=>at(cos(a)*r*2,38.29+sin(a)*r,d+1.36)
 for(let i=0;i<48;i++){
 let t=i*PI/24,j=(i+1)*PI/24
 if(i<24){
 face(at(0,38.29,9.54),pt(j,1.58,8.18),pt(t,1.58,8.18),cream)
 for(let [r,b,d,c] of [[1.35,1.44,8.45,0x77322b],[1.44,1.64,8.64,0x9e4b37],[1.64,1.74,8.74,0x602b29],[1.74,1.93,8.96,0x9e3f34]]){
 quad(pt(t,r,d),pt(j,r,d),pt(j,b,d),pt(t,b,d),c)
 quad(pt(t,r,d),pt(j,r,d),pt(j,r,d-.94),pt(t,r,d-.94),tone(c,.76))
 }
 quad(pt(t,1.93,8.96),pt(j,1.93,8.96),pt(j,1.93,4.3),pt(t,1.93,4.3),red)
 }
 face(at(0,38.29,9.56),pt(j,.78,8.21),pt(t,.78,8.21),0x292d31)
 quad(pt(t,.78,8.21),pt(j,.78,8.21),pt(j,.79,8.53),pt(t,.79,8.53),0x938776)
 quad(pt(t,.79,8.53),pt(j,.79,8.53),pt(j,.92,8.53),pt(t,.92,8.53),0xfffdf5)
 }
 for(const a of [-.57,.57])for(let j=0;j<14;j++){
 const pt=(k,r,d)=>at(a+2*r*cos(k*PI/7),38.02+r*sin(k*PI/7),d+1.36)
 quad(pt(j,.079,8.23),pt(j+1,.079,8.23),pt(j+1,.235,8.57),pt(j,.235,8.57),0x7a7873)
 face(pt(j,.215,8.58),pt(j+1,.215,8.58),at(a,38.02,9.8),0x443f38)
 }
 }
 roof(x-7.4,z-7.4,x+7.4,z+7.4,y+38.95,5.85,0x313940,1.82)
 post(x,z,.28,y+44.61,y+45.88,0x564c46,9,.17)
 post(x,z,.15,y+45.87,y+49.38,0x25272c,8,.052)
}
function gates(){
 use('M');group('N')
 const {step,depth,span,height}=JSON.parse(readFileSync('sources/north-fit.json')).portal
 const course=(height-.47)/9,half=span/2,row=95.08,rear=row+depth
 // Two leaves in each portal, nine courses of six rounded bosses per outer face.
 for(let i of [-3,-1,1,3]){
 const a=596+i*step*.5,y=ground(a,101)
 box(a-1.28,94.8,a+1.28,110.6,y-.3,y+.45,0x9f2f26)
 box(a-half+.09,row+.06,a+half-.09,rear-.05,y+.39,y+height,0x5e221f)
 obstacle(rect(a-1.28,94.8,a+1.28,110.6),'N')
 for(let j=0;j<9;j++){
 const h=y+.47+j*course
 for(let t of [-1,1]){
 const b=a+t*(half*.5+.014),x=a+t*half,w=half*.5-.026
 box(b-w,row,b+w,rear,h,h+course-.019,0xb52524)
 // Each solid jamb has a separate weathered enamel face, taken outside the studs.
 const enamel=(v,H,d)=>p(x+t*d,v,h+H)
 study(26,enamel,row+.008,rear-.008,.012,course-.026,.013,[123,166],[133,168],[133,182],[123,181],3,2)
 study(26,(u,H,d)=>p(u,rear+d,h+H),b-w+.004,b+w-.004,.009,course-.03,.020,[123,166],[133,168],[133,182],[123,181],1,2)
 function boss(v,level,radius,emblem){
 const pt=(k,r,d)=>p(x+t*d,v+2*r*cos(k*PI/5),level+r*sin(k*PI/5))
 const layers=emblem?[[1,.0],[1,.065],[.88,.09],[.7,.072],[.46,.16],[0,.26]]:[[1,0],[.83,.12],[.55,.19],[0,.219]]
 for(let l=1;l<layers.length;l++){
 const [r0,d0]=layers[l-1],[r1,d1]=layers[l]
 for(let s=0;s<10;s++){
 const c=emblem&&l===2?0xbe955f:emblem?0x70533a:0x897961
 const A=pt(s,r0*radius,d0),B=pt(s+1,r0*radius,d0),C=pt(s+1,r1*radius,d1),D=pt(s,r1*radius,d1)
 if(r1)quad(A,B,C,D,c);else face(A,B,C,c)
 }
 }
 }
 for(let k=0;k<6;k++)boss(row+depth*(k+.53)/6,h+course*.49,.124,false)
 if(j===4)boss(rear-depth*.123,h+.015,.286,true)
 }
 }
 }
 screens()
 for(let i=-4;i<=4;i++){
 let x=596+i*12,y=ground(x,265),c=i==0?0xd63520:i%3?0x3b7aae:cream
 post(x,265,.162,y-.14,y+9.1,0xb6b9b3,8,.14)
 meta.plants.push(loc(x,265))
 post(x,265,.203,y+9.08,y+9.18,0xbaa575,8,.115)
 const flag=(q,t)=>p(x+.06+1.98*q,265+.87*q+.21*q*sin(11*q+i+t),y+9-t*1.06-.47*q-.16*q*sin(7*q+i)-.29*q*t)
 for(let j=0;j<10;j++)for(let l=0;l<3;l++){
  const a=j/10,b=(j+1)/10,u=l/3,v=(l+1)/3
  quad(flag(a,u),flag(b,u),flag(b,v),flag(a,v),c)
 }
 }
 group('W')
 for(let v of [983,1037]){
 const y=ground(81,v)
 box(78,v,84,v+21,y-.63,y+3.8,0x8e8575);box(77.6,v-.6,84.4,v+21.6,y+3.8,y+4.12,slate)
 obstacle(rect(78,v,84,v+21),'W')
 }
}
const obs=JSON.parse(readFileSync('sources/axes.json','utf8'))
// Connected wings share one rigid transform. Preserve their touching wall lines.
const joints=[['D2','D3'],['D7','D8'],['F15','F16']]
function estimate(q,u,v){
 let ids=joints.find(ids=>ids.includes(q.id))||[q.id]
 let usable=ids.filter(id=>{
 let z=obs[id];return z&&z.n>=5&&z.length>=100&&z.support>=.7&&z.dev<=1&&id!=='F12'&&id!=='F5'
 })
 let angle=grid[q.area].a,method='校区轴线估计'
 if(usable.length){
 angle=round(10*usable.reduce((s,id)=>s+obs[id].angle*obs[id].length,0)/usable.reduce((s,id)=>s+obs[id].length,0))/10
 method=ids.length>1?'连体楼影像直边':'影像直边'
 }
 if(ids.length>1){
 const [x,z,r,b]=bbox(list.filter(f=>ids.includes(f.id)).flatMap(f=>f.rects.flatMap(k=>[[k[0],k[1]],[k[2],k[3]]])))
 u=(x+r)*.5;v=(z+b)*.5
 }
 rotateGrid(u,v,angle-grid[q.area].a)
 return {angle,method}
}
export function buildings(){
 for(const q of list){
 use(q.area)
 if(q.id==='F12'){activities(q);continue}
 const [l,r,a,b]=bbox(q.rects.flatMap(w=>[[w[0],w[1]],[w[2],w[3]]]))
 const u=(l+a)/2,v=(r+b)/2,{angle,method}=estimate(q,u,v),[x,z]=loc(u,v),base=ground(u,v)
 group(q.id,0,{code:q.id,campus:q.area,title:q.title,estimated:true})
 let top=max(...q.rects.map((w,i)=>wing(q,w,base,i)));accents(q,base);standResidences(q,base)
 if(q.id==='A4'){aFour(base);westernClassroom(base);top=max(top,base+15.57)}
 if(q.id==='A2')top=max(top,base+15.42)
 if(q.id==='A3')top=max(top,base+12.20)
 if(q.id==='A3'||q.id==='A4')roofLanterns(q.id,base)
 if(['F2','F3'].includes(q.id))parkScreens(q,base)
 if(q.id==='A6'||q.id==='A7')top=max(top,pairedClassrooms(q,base,title))
 if(q.id==='A11')top=library(q,base,title)
 if(q.id==='A1')top=max(top,oldHall(base,title))
 const size=[(a-l)/2,(b-r)/2],axis=q.id==="F5"?null:(angle+(size[0]>size[1]?90:0))%180
 meta.items.push({id:q.id,title:q.title,desc:q.desc||stoneNote(q.id)||dormNote(q.id),area,x,z,y:top,base,size,axis,angle,method,alignment:obs[q.id],uncertain:q.uncertain||false,levels:q.levels,parts:q.rects.length,...(q.front!==undefined?{front:(angle+q.front)%360,frontSource:q.frontSource||'校方历史全景中的雨棚侧，现用主入口待核'}:{})})
 }
 hallways();tower();gates();lettering();landmarks(title);details();plaza(title);use('M');group('Lakeside_benches');bankDetails()
 for(const [id,title,q,u,v,height,desc] of extras){
 use(q);let [x,z]=loc(u,v),base=ground(u,v)
 meta.items.push({id,title,desc,area:q,x,z,y:base+(id==='N'?meta.north.portal.height:height),base,poi:true})
 }
}





// Fixed lettering and architectural details that are legible in public campus photos.
function title(text,x,z,y,scale,heading,col,depth=0,heightFactor=1){
 const {tris,width,edges}=texts[text]
 const a=heading*PI/180,c=cos(a),s=sin(a)
 const pt=([u,v],d=0)=>p(x+(u-width/2)*scale*c+s*d,z-(u-width/2)*scale*s+c*d,y+v*scale*.5*heightFactor)
 for(let [i,j,k] of tris)face(pt(i),pt(j),pt(k),col)
 if(depth>0){
 for(let ring of edges)for(let i=0;i<ring.length;i++){
 const q=ring[i],r=ring[(i+1)%ring.length]
 quad(pt(q),pt(q,-depth),pt(r,-depth),pt(r),tone(col,.75))
 }
 for(let [i,j,k] of tris)face(pt(k,-depth),pt(j,-depth),pt(i,-depth),col)
 }
}
function lettering(){
 use('M')
 screenLetters(title)

}
function accents(q,y){
 if(q.id==='C5')title('C5',537.96,998.04,y+11.68,1.73,90,0xfdfdf8,.106,.994)
 if(q.id==='B1'||q.id==='C1')westFacades(q.id,y)
 let stone=0xb09b7d
 function glass(x,z,r,b,top){box(x,z,r,b,y+.18,y+top,0x34505a)}
 if(q.id==='A3')lawnCourt(y,roof)
 if(q.id==='A4'){
 const x=511,k=-1,m=472
 const wall=(a,z,b,d,h,j,c)=>box(x-b,z,x-a,d,y+h,y+j,c)
 for(const z of [344,443]){
  const edge=z>400?63:86
  wall(-4,z-2,edge,z+1.9,-.8,11.02,stone)
  wall(-4,z+3,edge,z+4.7,-.8,10.61,0xb9a387)
  wall(-3.7,z+1.9,-1.5,z+3,.5,10.31,0x484f50)
  wall(-4.18,z-2.28,edge,z+2,11.01,11.21,0x827766)
 }
 wall(59,327,61,462,7.55,11.24,stone)
 wall(52,330,59,458,9.45,9.59,0x716f66)
 pad(457,369,523,420,0x878783,.082)
 box(458,373,471,412,y+6.95,y+8.95,stone)
 box(470,375,473,409,y-.74,y+8.96,0xb09b7d)
 for(let i=0;i<9;i++){
 const z=377+i*3.55
 box(472,z,473.17,z+1.18,y+3.15,y+8.16,0x354b55)
 box(472,z,473.31,z+1.18,y+.03,y+2.56,0x385260)
 }
 courtStairs(y,obstacle)
 for(let z of [348,426]){
 box(503,z,506,z+14.1,y-.77,y+7.09,stone)
 for(let i=0;i<4;i++)box(505,z+1.57+i*3,506.2,z+2.81+i*3,y+.82,y+5.83,0x354b55)
 }
 let l=384,r=405
 const dx=(z,h)=>m-z*k
 glass(min(dx(1),dx(-1)),l+5,max(dx(1),dx(-1)),r-5,3.35)
 for(let i=-2;i<=2;i++)box(m-1.2,(l+r)/2+3*i-.15,m+1.2,(l+r)/2+3*i+.15,y,y+3.4,0xaeaaa3)
 box(min(dx(8),m),l-1,max(dx(8),m),r+1,y+3.36,y+3.7,red)
 box(min(dx(8),m),l-1,max(dx(8),m),r+1,y+3.7,y+3.91,slate)
 pad(min(x,m),l,max(x,m),r,0x9a9992,.089)
 }
 if(q.id==='A3')courtDoor(y,roof)
 if(q.id==='A2'){
  gallery(y,roof);lawnWall(y,roof)
  box(806.68,446.72,813.23,453.91,y+4.12,y+8.13,0xeee9de)
  box(806.45,446.58,813.33,454,y+7.95,y+8.18,0x722628)
  title('A2',806.61,450.21,y+5.29,2.21,-90,0x34393b)
 }
 if(q.id==='F1')gardenCourt(y)
 if(q.id==='F2')parkEntry(y,14.58)
 if(q.id==='A1'){
 box(962,265.23,972,266,y+8.65,y+10.97,0xe4decf);title('A1',967,265.16,y+9.16,2.9,180,0x403c35)
 }
 if(q.id==='C1'){
 const [x,z,r,b]=q.rects[0],H=q.levels*3.82
 const vert=b-z>r-x,l=vert?b-z:r-x
 const ax=(u,v,f,h)=>vert?[x+v,z+u,x+h,z+f]:[x+u,z+v,x+f,z+h]
 for(let a of [2,l-10]){
 for(let i=0;i<3;i++){
 const u=a+i*3
 // The 2019 oblique and the 2020 west roundabout photo show a continuous parapet.
 box(...ax(u,-1,u+1.25,5),y-1.35,y+H+.33,0xa49582)
 }
 }
 const d=vert?r-x:b-z
 const wide=(t,g,u)=>vert?p(x-u,z+t,y+g):p(x+t,z-u,y+g)
 let left=vert?l-25:16
 for(const a of [left,left+12]){
 const surface=(t,g,u)=>wide(t,g,u)
 study(19,surface,a,a+11,.08,3.89,1.16,[1015,812],[1206,817],[1206,1027],[1015,1032],5,3)
 }
 box(...ax(15,-.82,l-15,-.38),y+.26,y+H-.13,0x456071)
 for(let i=15;i<l-14;i+=4.6)box(...ax(i,-.96,i+.22,-.62),y+.1,y+H-.13,0xa7b0a9)
 for(let i=1;i<q.levels;i++)box(...ax(14,-1.12,l-14,-.68),y+i*3.82-.11,y+i*3.82+.16,slate)
 }
}
