// East shore. The unobstructed part of the near elevation in park02 has four
// rows between the red eave and ground. Compare the *background* of the two
// 2026 outdoor events, not the temporary stalls and banners. No people or
// event posters are baked into the walls. Grid lengths = 0.5 m, heights = m.
import {meta,loc,g,p,box,pad,line,post,quad,face,rect,flat,rand,smooth,tone,group,use,ground} from './mesh.mjs'
import {project} from './plan.mjs'
import {plant} from './botany.mjs'
import {d12Front,d12Trees} from './d12-front.mjs'
const {abs,min,max,round,hypot,sin,cos}=Math
const white=0xf5f2ea,reed=0x903e34,red=0xa74036,rim=0x802526,granite=0xb6ada0
const frame=0x20272a,louvre=0x8a8c83,ash=0x979992
const story=3.40,eave=4*story,roofRise=2.91
const random=(n)=>.5+.5*sin(453.73*sin(n*415.51+371.72))
const glass=k=>[0x2e4553,0x3f5b68,0x405560,0x49626c,0x324e60,0x52717e,0x364f59][Math.floor(6.999*random(k))]
function wall(x,z,u,v,y){
 const L=hypot(x-u,z-v),a=(u-x)/L,b=(v-z)/L
 const loc=(s,d)=>[x+a*s+b*d,z+b*s-a*d],at=(s,h,d)=>p(...loc(s,d),y+h)
 const paint=(l,r,h,k,d,c)=>quad(at(l,h,d),at(l,k,d),at(r,k,d),at(r,h,d),c)
 const slab=(l,r,h,k,d,f,c)=>{
  const [lx,lz]=loc(l,d),[rx,rz]=loc(r,f)
  box(min(lx,rx),min(lz,rz),max(lx,rx),max(lz,rz),y+h,y+k,c)
 }
 return {paint,slab,L,at,loc}
}
function wingFace(w,start,finish,num,detail,seed){
 const {paint,slab,at}=w,step=(finish-start)/num
 if(step<4.9)return
 // In the face-on May group photograph three successive mullions are at
 // x~129, 299 and 465 on a 540 px canvas. Projecting grille pairs straddle
 // each centre pier. A narrow top-hung light opens on both sides of the bay.
 for(let i=0;i<num;i++){
  const m=start+step*(i+.5),r=step*.292,l=step*.045
  slab(m-l,m+l,-.18,eave,.044,.32,reed)
  for(let t=0;t<4;t++){
   const h=t*story,base=seed+i*29+t*89
   const lintel=h+2.747,sill=h+1.247
   for(const s of [-1,1]){
    const xl=s>0?m+l:m-r,xr=s>0?m+r:m-l
    const short=m+s*step*.405,hh=step*.038
    const gray=tone(ash,.91+.13*random(base*3+s))
    paint(xl-.041,xr+.041,sill-.033,lintel+.047,.113,frame)
    paint(xl+.08,xr-.08,sill+.064,lintel-.038,.129,glass(base+15*s))
    for(let k=1;k<3;k++){
     const c=xl+(xr-xl)*k/3
     paint(c-.048,c+.048,sill,lintel,.164,frame)
    }
    paint(xl,xr,lintel-.44,lintel-.377,.173,frame)
    paint(short-hh,short+hh,h+.192,h+1.075,.153,reed)
    paint(short-hh,short+hh,sill-.053,lintel+.045,.119,frame)
    paint(short-hh+.067,short+hh-.067,sill+.021,lintel-.031,.135,glass(base*3+s))
    const top=lintel-.43
    paint(short-hh,short+hh,top,top+.077,.153,frame)
    if(detail&&random(base*17+s)>.433){
     const d=.38+.38*random(base*3)
     const slant=(a,b,h,k,col)=>{
      const f=(x,g)=>at(x,g,.17+(top-g)*d)
      quad(f(a,h),f(a,k),f(b,k),f(b,h),col)
     }
     const a=short-hh,b=short+hh,h=sill+.021
     slant(a+.021,b-.021,h+.065,top-.04,glass(base+2))
     for(let e of [a,b-.079])slant(e,e+.079,h,top,frame)
     slant(a,b,h,h+.081,frame)
    }
    // Deep vents are distinct from the glass. Use individual horizontal
    // blades where the path passes within a few metres of the west wall.
    paint(xl,xr,h+.18,h+1.118,.631,0x3d4240)
    if(detail){
     for(let b=0;b<10;b++){
      const bh=h+.206+b*.089
      quad(at(xl,bh,.745),at(xl,bh+.069,.651),at(xr,bh+.069,.651),at(xr,bh,.745),b%3?gray:louvre)
     }
     for(const x of [xl+.04,xr-.04,(xl+xr)*.5])paint(x-.038,x+.038,h+.158,h+1.112,.757,gray)
     slab(xl-.13,xr+.13,h+.082,h+.212,.045,.835,white)
     slab(xl-.13,xr+.13,h+1.1,h+1.189,.042,.813,white)
     for(const a of [xl-.042,xr-.027])slab(a,a+.079,h+.17,h+1.102,.072,.69,gray)
    }else{
     for(let b=0;b<7;b++)paint(xl,xr,h+.2+b*.126,h+.264+b*.126,.652,gray)
     slab(xl-.07,xr+.07,h+.096,h+.19,.04,.764,white)
    }
   }
   slab(m-l+.076,m+l-.076,h+.08,h+story+.083,.22,.897,red)
   for(let s of [-1,1])paint(m+s*l*.39-.022,m+s*l*.39+.022,h+.137,h+story,.91,0x632924)
  }
 }
}
function endPanel(w,l,r,windows=true){
 const {paint,slab}=w
 slab(l,r,-1.86,eave+2.556,-.16,.64,granite)
 slab(l-.073,r+.073,eave+2.55,eave+2.718,-.24,.775,0x938f83)
 if(!windows||r-l<6.1)return
 const c=(l+r)/2,d=min((r-l)*.287,3.36)
 for(let i=0;i<4;i++){
  const h=i*story
  paint(c-d,c+d,h+.38,h+2.729,.677,frame)
  paint(c-d+.09,c+d-.09,h+.53,h+2.664,.701,glass(i*7))
  for(const u of [c-d*.51,c,c+d*.51])paint(u-.085,u+.085,h+.38,h+2.73,.789,0x232e36)
  paint(c-d,c+d,h+2.131,h+2.199,.765,frame)
  slab(c-d-.22,c+d+.22,h-.34,h+.52,.634,1.13,i?reed:0x958370)
 }
}
function roof(x,z,r,b,y,panels){
 const N=b-z>r-x,len=N?b-z:r-x,span=N?r-x:b-z
 const mid=span*.5,span2=mid+1.22
 const q=(t,d,h=0)=>N?p(x+mid+d,z+t,y+h):p(x+t,z+mid+d,y+h)
 for(let sign of [-1,1]){
  const pt=(t,d,h)=>q(t,sign*d,h+roofRise*(1-d/span2))
  const sheet=(a,c,l,k,h,col,mat)=>{
   const A=pt(a,l,h),B=pt(a,k,h),C=pt(c,k,h),D=pt(c,l,h)
   const [v,w]=(N?sign>0:sign<0)?[D,B]:[B,D]
   face(A,v,C,col,w,mat===undefined?undefined:{mat})
  }
  sheet(-.34,len+.34,0,span2,0,0x535e61)
  quad(pt(-.34,span2,-.261),pt(-.34,span2,.036),pt(len+.34,span2,.036),pt(len+.34,span2,-.261),rim)
  if(panels===true||panels==='east'&&sign>0){
   const n=round((len-3.4)/2.43)
   for(let i=0;i<n;i++){
    const a=1.72+(len-3.44)*i/n,u=1.72+(len-3.44)*(i+1)/n
    if(i===4&&len>75)continue
    sheet(a,u,1.3,span2-1.72,.04,0xb4bebc,0)
    for(let j=0;j<3;j++){
     const l=1.3+(span2-3.02)*j/3,k=1.3+(span2-3.02)*(j+1)/3
     sheet(a+.053,u-.053,l+.057,k-.057,.084,tone(0x154774,.91+.14*random(i+31*j)),0)
    }
   }
  }
 }
 for(const t of [-.33,len+.33])face(q(t,-span2),q(t,0,roofRise),q(t,span2),granite)
 const a=N?[x+mid-.32,z-.6,x+mid+.32,b+.6]:[x-.6,z+mid-.32,r+.6,z+mid+.32]
 box(...a,y+roofRise-.047,y+roofRise+.098,0x8a8984)
}


// The former uncalibrated block consumed part of a shared scatter sequence.
// Keep the rest of the campus unchanged as window detail is refined here.
function keepSeed(q,j){
 const points=rect(...q.rects[j])
 for(let t=0;t<4;t++){
  const f=wall(...points[t],...points[(t+1)%4],0)
  if(f.L<10)continue
  const n=max(1,round((f.L-3)/7.1))
  for(let i=0;i<n;i++){
   const [x,z]=f.loc(1.5+(i+.5)*(f.L-3)/n,1)
   if(!q.rects.some(([a,c,d,e],k)=>k!==j&&x>a&&z>c&&x<d&&z<e)){
    for(let t=0;t<12;t++)rand()
   }
  }
 }
}
export function eastWing(q,j,y){
 keepSeed(q,j)
 const [x,z,r,b]=q.rects[j],H=y+eave
 pad(x-1.51,z-1.51,r+1.51,b+1.51,0xd2c7af,.043)
 box(x,z,r,b,y-1.96,H,white)
 box(x-.105,z-.105,r+.105,b+.105,y-1.97,y+.154,0x958370)
 const n=wall(x,z,r,z,y),s=wall(r,b,x,b,y),e=wall(r,z,r,b,y),w=wall(x,b,x,z,y)
 const end=(f,glass=true)=>endPanel(f,0,f.L,glass)
 if(j===0){
  wingFace(n,2,132.5,10,true,102)
  end(w,false);end(e)
  wingFace(s,40.2,95.5,4,false,343)
 }else if(j===1){
  wingFace(w,4.6,w.L-1.1,6,true,64)
  wingFace(e,1.1,e.L-2.1,6,false,538)
  endPanel(w,-.24,4.65,true)
  end(s)
  // Downpipes between paired vents are visible against white render.
  for(const u of [15.66,44.76,73.86]){
   post(x-.39,z+u,.092,y-.14,H-.09,0xd7d6cb,8)
   for(let t=1.35;t<eave;t+=story)post(x-.39,z+u,.139,y+t,y+t+.065,0x949189,9)
  }
  // Slender stone returns at the top and bottom of the west wing.
  box(x-.22,z-.37,x+.56,z+1.01,y-.5,H+2.92,granite)
  for(let i=0;i<4;i++)box(q.rects[0][0]-.8,z-4.1,q.rects[0][0]-.59,z-.92,y+2.24+i*story,y+2.78+i*story,reed)
  box(x-.76,b-.3,r+.46,b+.78,y+eave+2.22,H+3.04,granite)
 }else if(j===2){
  wingFace(w,.96,w.L-.88,4,false,148)
  wingFace(e,.96,e.L-.88,4,false,462)
 }else if(j===3){
  wingFace(s,2,s.L-2,12,true,101)
  wingFace(n,2,57,4,false,96)
  wingFace(n,98.6,126.4,2,false,695)
  end(e)
 }else{
  wingFace(w,1.72,w.L-1.72,6,false,255)
  wingFace(e,1.72,e.L-1.72,6,true,101)
  end(n)
 }
 box(x-.48,z-.48,r+.48,b+.48,H-.25,H-.019,rim)
 roof(x,z,r,b,H,j===1||j===2||j===4)
 return H+(j===1?3.04:roofRise+.098)
}
export function eastPlaza(exclude){
 use('M')
 group('Park_courtyard_E2',3,{estimated:true})
 // North fan, an S-shaped paved walk, and the larger square to the south.
 // The footprint is traced separately from the roof. The tile size, exact
 // planting and lamp spacing are visual estimates from the May photographs.
 const start=[[809,612],[818,606.2],[838.6,606.1],[839.3,614.4],[832.4,624.1],[826.9,628.5],[819.3,623.5],[807.7,621.7]]
 const lower=[[822.1,712.1],[835.46,713.3],[846.51,708.6],[852.1,713.12],[852.49,731.31],[854,733.5],[855.11,744.7],[858.43,750.79],[819.2,750.9],[819.7,728.2]]
 const island=[[814.7,605.03],[826.6,605.04],[824.9,612.86],[820.76,615.52],[815.21,612.4]]
 const flanks=smooth([[821.1,619.45],[827.43,625.29],[826.99,635.58],[829.55,648.36],[833.28,655.51],[827.63,666.1],[830.22,681.66],[841.1,698.31],[844.1,705.7],[838.16,712.1],[830.6,715.36],[827.23,719.5]],2,false)
 // Use one world-space concrete joint grid through both ends of the walk.
 const paving=ring=>{flat(ring,0xc1c0ae,.056);exclude(ring)}
 paving(start);paving(lower)
 flat(island,0x749650,.069)
 line(flanks,7.96,0xc7c1b0,.039)
 line(flanks,5.61,0xc1c0ae,.047)
 const paths=[]
 const way=(w,pt)=>{paths.push(meta.paths.length);meta.paths.push([w,pt.map(p=>loc(...p))])}
 way(3.61,flanks)
 for(const chain of [[[802,618.3],[813.55,618.6],[821.1,619.45]],[[834.48,611],[835.17,597.9]],
   [[827.23,719.5],[829.62,731.4],[830,741.37],[836.9,758.01]],[[812.1,737.23],[832.25,737.1],[851,737]]]){
  line(chain,5.24,0xcdbea1,.043)
  way(2.61,chain)
 }
 for(const [x,z]of [[808.75,636.74],[812.44,668.8],[820.5,704.23]]){
  const y=ground(x,z)
  post(x,z,.233,y-.32,y+.4,0x434744,12,.162)
  post(x,z,.143,y+.4,y+4.35,0x788082,10,.085)
  for(let i=0;i<12;i++){
   const arm=(k,d=0)=>p(x+1.65-(1.65+d)*cos(k*.131),z,y+4.35+(.939+d*.5)*sin(k*.131))
   for(let s of [-.073,.073]){
    const offset=(pt)=>[pt[0],pt[1],pt[2]+s*.5]
    quad(offset(arm(i,-.081)),offset(arm(i,.081)),offset(arm(i+1,.081)),offset(arm(i+1,-.081)),0x768286)
   }
  }
  box(x+1.4,z-.22,x+2.83,z+.22,y+5.186,y+5.327,0x626d70)
  box(x+1.49,z-.16,x+2.75,z+.16,y+5.102,y+5.204,0xe3e1cf)
  meta.plants.push(loc(x,z))
 }
 meta.eastCourt={refs:['HILL','L','NSU 4554','NSU E8332BFE'],paths,estimated:true,windowRows:4,westBays:6,westEave:eave,roofRise,mainSquare:lower.map(q=>loc(...q)),fan:start.map(q=>loc(...q))}
}
export function plazaCanopy(){
 d12Trees()
 // Avoid repeated hallmarks across different buildings. Heights here are assumed.
 for(const [name,u,v,r,h]of [['Crown',820.8,609.9,2.49,6.61],['Grove',817,632.6,3.57,8.61],
  ['Sapling',842.12,647.1,1.53,5.16],['Crown',842.3,676.7,2.23,6.48],['Canopy',828.7,701,5.63,11.64],
  ['Grove',823.23,697.4,3.19,7.56],['Sapling',847.86,688.54,2.03,6.9],['Cedar',852.8,607.5,2.67,8.86]]){
  const [x,z]=project('M',u,v)
  if(meta.plants.some(([a,b])=>hypot(x-a,z-b)<1.21))continue
  plant(name,x,z,r,h,u*1.081);meta.plants.push([x,z])
 }
}


// D11, read from the original 12113536 opening. The two stone gable
// returns are distinct from the four-window classroom walls at A3.
function snowEnd(w,outerAtLeft){
 const {slab,paint,at,L}=w
 const a=outerAtLeft?0:L*.56,b=outerAtLeft?L*.44:L
 const innerL=outerAtLeft?b:0,innerR=outerAtLeft?L:a
 const thick=outerAtLeft?b:a,high=eave+2.77
 slab(a,b,-1.44,high,.024,.84,granite)
 slab(a+.6,b-.59,.01,eave-.16,.82,1.06,white)
 const h1=outerAtLeft?eave-.16:eave+2.51,h2=outerAtLeft?eave+2.51:eave-.16
 const peak=outerAtLeft?b-.59:a+.6
 face(at(a+.6,eave-.16,1.06),at(peak,eave+2.51,1.06),at(b-.59,eave-.16,1.06),white)
 quad(at(a+.4,h1,1.07),at(a+.4,h1+.235,1.07),at(b-.39,h2+.235,1.07),at(b-.39,h2,1.07),rim)
 slab(thick-.59,thick+.59,-.42,high+.37,-2.4,1.591,granite)
 slab(a-.19,b+.19,high-.05,high+.13,-.17,1.07,0x747776)
 for(let i=1;i<4;i++)paint(a+.62,b-.61,i*story-.031,i*story+.078,1.089,0x998e86)
 const m=(innerL+innerR)*.5
 for(let i=0;i<4;i++){
  let h=i*story
  for(let j=0;j<4;j++){
   const c=innerL+(j+.5)*(innerR-innerL)/4
   paint(c-1.72,c+1.72,h+.74,h+2.78,.193,frame)
   paint(c-1.62,c+1.62,h+.82,h+2.71,.226,glass(i*12+j*49))
   paint(c-.051,c+.051,h+.77,h+2.79,.263,frame)
   paint(c-1.86,c+1.86,h+.66,h+.769,.34,0xa19c8e)
  }
 }
 slab(m-1.62,m+1.62,-1.41,story*3+.28,.31,.83,white)
 for(const d of [-1.73,1.53])slab(m+d,m+d+.21,-.75,story*3+.32,.19,1.04,reed)
 slab(m-1.73,m+1.74,story*3+.14,story*3+.32,.17,1.11,rim)
 slab(innerL,innerR,eave-.16,eave+.12,.016,1.61,rim)
 quad(at(innerL,eave+.115,1.61),at(innerL,eave+1.64,-7),at(innerR,eave+1.64,-7),at(innerR,eave+.115,1.61),0x54575c)
 for(const d of [innerL,innerR-.65])slab(d,d+.65,eave+.05,eave+1.84,-7.1,1.63,granite)
}
function snowFront(w,start,end,n,offset){
 const {slab,paint}=w,L=end-start
 const mid=(start+end)*.5
 for(let i=0;i<n;i++){
  const a=start+i*L/n,b=start+(i+1)*L/n,m=(a+b)*.5
  if(i%3===0)slab(a-.17,a+.17,-1,eave,.025,.28,0xd6ccc0)
  for(let k=0;k<4;k++){
   const h=story*k
   paint(a+.51,b-.51,h+.79,h+2.66,.074,frame)
   paint(a+.63,b-.63,h+.89,h+2.58,.102,glass(offset+7*i+31*k))
   paint(m-.051,m+.051,h+.85,h+2.64,.137,frame)
   paint(a+.53,b-.53,h+2.16,h+2.24,.154,frame)
   paint(a+.38,b-.38,h+.72,h+.815,.175,reed)
   if(i%2===0)paint(a+.48,a+.81,h+2.69,h+3.33,.14,reed)
  }
 }
 slab(start,end,eave-.296,eave+.039,.036,.763,rim)
 if(L<51)return
 for(let a of [mid-8.4,mid+6.8]){
  slab(a,a+1.59,-1.82,eave+2.56,-4.17,1.37,granite)
  slab(a-.14,a+1.71,eave+2.498,eave+2.661,-4.1,1.57,0x777b76)
 }
 slab(mid-6.8,mid+6.8,.19,eave-.136,.44,.55,0x65605b)
 for(let j=0;j<4;j++){
  const h=story*j
  paint(mid-5.17,mid+5.17,h+.39,h+3.01,.63,glass(5+9*j))
  for(let i=-4;i<=4;i++)paint(mid+i*1.125-.052,mid+i*1.125+.052,h+.35,h+3.03,.713,frame)
  slab(mid-6.44,mid+6.44,h+.1,h+.584,.29,1.62,reed)
 }
}
export function dormitory(q,j,y){
 keepSeed(q,j)
 if(q.id==='D11')rand()
 const [x,z,r,b]=q.rects[j],H=y+eave
 pad(x-3,z-3,r+3,b+3,0xd2c7af,.043)
 box(x,z,r,b,y-1.88,H,white)
 box(x-.12,z-.12,r+.12,b+.12,y-1.92,y+.14,0x958370)
 const n=wall(x,z,r,z,y),s=wall(r,b,x,b,y),e=wall(r,z,r,b,y),w=wall(x,b,x,z,y)
 let hi=H+roofRise+.098
 if(q.id==='D11'){
  if(j===1){
   snowFront(w,2,w.L-2,5,37);snowFront(e,1,e.L-1,6,115)
  }else{
   snowFront(n,2,n.L-(j===2?38:2),j===2?19:24,25)
   snowFront(s,j===0?38:2,s.L-2,j===0?19:24,19)
   snowEnd(w,j===2)
   endPanel(e,0,e.L,true)
   hi=H+3.14
  }
  roof(x,z,r,b,H,false)
 }else{
  if(j===0){
   wingFace(n,2,n.L-2,13,false,178)
   wingFace(s,41,147,8,false,16)
   endPanel(w,0,w.L,false);endPanel(e,0,e.L,true)
  }else if(j===1){
   // West facade: six red centres separate paired openings above the tree line.
   wingFace(w,1.24,w.L-1.89,6,true,125)
   wingFace(e,1.24,e.L-1.89,6,false,497)
   endPanel(w,-1.55,1.19,false)
  }else if(j===2){
   wingFace(e,1.4,e.L-2,5,false,987);wingFace(w,1.2,w.L-1.72,5,false,191)
   endPanel(n,0,n.L,true)
  }else if(j===3){
   wingFace(e,1.3,e.L-1.32,8,true,168)
   wingFace(w,1.3,w.L-1.32,8,false,734)
   d12Front(s)
  }else{
   wingFace(s,2,s.L-1.81,9,true,694)
   wingFace(n,39.5,81.14,3,false,155)
   endPanel(e,0,e.L,true);endPanel(w,0,w.L,true)
  }
  box(x-.48,z-.48,r+.48,b+.48,H-.25,H-.016,rim)
  roof(x,z,r,b,H,j>=1&&j<=3?'east':false)
 }
 return hi
}
