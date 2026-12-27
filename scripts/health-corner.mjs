import {box,p,face,quad} from './mesh.mjs'
import {study} from './facades.mjs'
const ivory=0xefeeec,shade=0xc2c5c4,slate=0x45515a,alum=0x899a9d
// On park12 the white edge of F2 folds across the south-east corner.
// Build the diagonal upper wall and ruled soffit, retaining the floor plate.
export function whiteCorner(y){
 const wall=(x,z,u,v,n,bottom,top,reverse=false)=>{
  const L=Math.hypot(x-u,z-v),dx=(u-x)/L,dz=(v-z)/L
  const at=(s,h,d)=>p(x+s*dx-d*dz,z+s*dz+d*dx,y+h)
  const panel=(l,r,a,b,d,col)=>quad(at(l,a,d),at(r,a,d),at(r,b,d),at(l,b,d),col)
  const cheek=(l,r,a,b,d,c)=>{
   panel(l,r,a,b,d,c)
   for(const q of [l,r])quad(at(q,a,d),at(q,a,-1.76),at(q,b,-1.76),at(q,b,d),shade)
  }
  const head=u=>bottom+(top-bottom)*u/L
  const step=L/n
  panel(0,L,-.6,11.96,-.96,0x303942)
  for(let i=0;i<n;i++){
   const l=i*step,r=l+step,w=i?step*.23:step*.305
   const a=l+w,b=r-step*.19,m=(a+b)/2
   const high=Math.min(head(a),head(b))-.94
   cheek(l,a,-1.17,head(a),0,ivory)
   cheek(b,r,-1.17,head(b),0,ivory)
   panel(a,b,.16,high,-.435,0x3c5b6a)
   for(let j=0;j<3;j++){
    const h=.31+j*3.47,t=Math.min(h+3.301,high)
    if(t<h+.27)break
    study(30,at,a+.06,b-.06,h,t,-.37,...(reverse?[[759,75],[802,50],[830,192],[783,215]]:[[219,150],[257,163],[253,273],[213,268]]),2,2,reverse?0xcad6db:0xa5b5be)
    panel(a,b,t-.046,t+.087,-.28,slate)
    panel(a,b,h+1.07,h+1.12,-.29,slate)
    for(const q of [a,m,b])panel(q-.064,q+.064,h-.09,t+.1,-.262,slate)
   }
   quad(at(l,head(l)+.01,.02),at(r,head(r)+.01,.02),at(r,high,.02),at(l,high,.02),ivory)
   for(let j=1;j<14;j++){
    const h=j*.965
    if(h+1>head(l)||h+1>head(r))break
    panel(l,a,h,h+.022,.033,shade);panel(b,r,h,h+.022,.033,shade)
   }
   panel(r-.036,r+.014,.1,Math.min(head(l),head(r))-.04,.039,shade)
  }
 }
 wall(540,854.22,588.66,854.22,4,13.36,10.67)
 wall(588.66,854.22,588.66,812.23,4,10.67,13.36,true)
 const at=(a,b,h)=>p(a,b,y+h)
 const pt=(t,r,up=0)=>{
  const u=540+48.66*t,v=812.23+41.99*t
  return at(u+(588.66-u)*r,854.22+(v-854.22)*r,13.36+(10.67-13.36)*t+up)
 }
 box(535.38,850.09,540,854.125,y-.8,y+15.23,0x394544)
 for(let j=0;j<3;j++){
  const y0=y+j*4.41+.63
  box(535.43,854.13,539.92,854.29,y0,y0+2.89,0x3c5b6a)
  box(535.55,854.32,539.97,854.5,y0+2.07,y0+2.126,slate)
 }
 // Two lower corner walls join the diagonal plane to the cap.
 const seamCol=0xb4b6b5
 for(let i=0;i<18;i++){
  const a=i/18,b=(i+1)/18
  const panel=(t,h)=>pt(0,t,h-13.36)
  quad(panel(a,13.32),panel(a,15.25),panel(b,15.25),panel(b,13.32),ivory)
  for(let j=0;j<9;j++){
   const l=j/9,r=(j+1)/9
   face(pt(l,a),pt(l,b),pt(r,b),i%3===1?0xf5f4ef:ivory)
   face(pt(l,a),pt(r,b),pt(r,a),i%3===1?0xf5f4ef:ivory)
   quad(pt(l,a,.01),pt(l,a+.0016,.01),pt(r,a+.0016,.01),pt(r,a,.01),seamCol)
   quad(pt(l,a,.012),pt(l,b,.012),pt(l+.003,b,.012),pt(l+.003,a,.012),seamCol)
  }
  quad(panel(a,15.27),panel(a,15.39),panel(b,15.39),panel(b,15.27),alum)
  quad(panel(a,13.33),panel(a,13.39),panel(b,13.39),panel(b,13.33),seamCol)
  quad(panel(a,13.35),panel(a,15.26),panel(a+.0016,15.26),panel(a+.0016,13.35),seamCol)
 }
 // Slanted metal coping and inner roof plane.
 const a=at(540,854.22,15.26),b=at(588.66,812.23,15.26),c=at(540,812.23,15.26)
 face(a,b,c,0x88949a)
 quad(b,c,at(540,812.23,11.72),at(588.66,812.23,11.72),shade)
 quad(c,a,at(540,854.22,11.7),at(540,812.23,11.7),slate)
 box(493.1,816,540.15,853.9,y+11.8,y+15.029,0x909398)
 for(let j=0;j<6;j++)box(498+6.22*j,817.3,498.18+6.22*j,853.32,y+15.024,y+15.093,0x818892)
 // The western return appears lower than the peaked portal.
 const west=(u,h,d)=>p(u,854.5+d,y+h)
 const ramp=(x)=>10.57+2.87*(x-435.5)/55.03
 for(let i=0;i<5;i++){
  const l=435.5+i*11.006,r=l+11.006
  const a=l+2.274,b=r-2.021
  const h=ramp(l)-.81
  // On drjz_2025_02_b the returns at the glass are separate narrow
  // stones. Wrap the joint around each jamb and clip the upper courses
  // at the raking head to avoid a dark strip above the highest windows.
  const joint=0x777d83
  box(l,852.64,a,854.32,y-1.22,y+h,joint)
  box(b,852.64,r,854.32,y-1.22,y+h,joint)
  quad(west(l,h,-.17),west(r,h,-.17),west(r,ramp(r),-.17),west(l,ramp(l),-.17),joint)
  const veneer=(x1,x2,base,k)=>{
   for(let j=-1;j<20;j++){
    const col=[0xe5f1ff,0xe6f3ff,0xe7f4ff,0xe4f1fd][(i*7+k*3+j*13+j*j*3+16)%4]
    const lo=Math.max(base,j<0?-.72:.212+j*.741+.006),hi=.212+(j+1)*.741-.006
    if(hi<=lo||ramp(x2)<=lo)continue
    const u=x1+.012,w=x2-.012
    const at=(x,h)=>west(x,h,-.119)
    // A course cut by the sloping roof may end in a triangle.
    const cut=h=>435.5+(h-10.57)*55.03/2.87
    const left=Math.max(u,cut(lo)),brk=Math.max(left,Math.min(w,cut(hi)))
    if(left>=w)continue
    if(brk-left>.0001){
     const lower=at(left,lo),right=at(brk,lo),high=at(brk,ramp(brk))
     face(lower,right,high,col)
     if(ramp(left)-lo>.0001)face(lower,high,at(left,ramp(left)),col)
    }
    if(w-brk>.0001)quad(at(brk,lo),at(w,lo),at(w,hi),at(brk,hi),col)
    if(k===1||k===2){
     const x=k===1?x2:x1,t=Math.min(hi,h)
     if(t>lo){
      const side=x+(k===1?.007:-.007)
      quad(west(side,lo,-.119),west(side,lo,-.444),west(side,t,-.444),west(side,t,-.119),0xd5e0eb)
     }
    }
   }
  }
  veneer(l,a-.267,-.712,0)
  veneer(a-.267,a,-.712,1)
  veneer(b,b+.267,-.712,2)
  veneer(b+.267,r,-.712,3)
  veneer(a,b,h,4)
  // A pale sill reaches the dark metal frame at each opening.
  box(a,853.81,b,854.373,y-.7,y+.207,0xd3dce0)
  box(a,854.075,b,854.387,y+.202,y+.223,0xe4f1fd)
  // The uppermost opening follows the rising parapet. Close the full
  // reveal before putting in the glass, especially over the taller bays.
  box(a,853.64,b,853.76,y-.71,y+h+.07,0x253139)
  const mid=(a+b)/2
  for(let k=0;k<3;k++){
   const u=k*3.3+.211,v=k===2?h:u+3.3
   const tint=(i+k)%3===1?0x355c75:0x3c5b6a
   quad(west(a,u,-.42),west(b,u,-.42),west(b,v,-.42),west(a,v,-.42),tint)
   for(const post of [a+.053,mid,b-.053])box(post-.054,854.082,post+.054,854.227,y+u,y+v,slate)
   for(const height of [u+.757,u+1.783,v])box(a,854.09,b,854.211,y+height-.038,y+height+.034,slate)
   if((i+k)%3===2)continue
   for(const [l,r] of [[a+.122,mid-.072],[mid+.072,b-.122]]){
    // A top hinge and slim outer aluminium frame project beyond the
    // fixed panes. The stay returns to the original mullion.
    const at=(x,t,offset=0)=>west(x,u+.796+.945*t,.281-.54*t+offset)
    const pane=(p,q,s,t,d,col)=>quad(at(p,s,d),at(q,s,d),at(q,t,d),at(p,t,d),col)
    pane(l,r,0,1,0,0x739ca9)
    pane(l,r,0,.047,.012,slate)
    pane(l,r,.968,1,.012,slate)
    for(const x of [l,r-.076]){
     pane(x,x+.076,0,1,.01,slate)
     quad(at(x,.116),at(x,.16),west(x,u+1.373,-.299),west(x,u+1.323,-.299),alum)
    }
    box(l+.027,854.701,r-.027,854.792,y+u+.785,y+u+.816,slate)
   }
  }
 }
 for(let x of [434.89,490.5])box(x,852.3,x+2.58,854.37,y-.38,y+ramp(x),slate)
 box(435.46,836.11,493.02,852,y+11.77,y+12.135,0x9ba4a9)
}

// drjz_2025_12_b, seen frontally. X follows the original half-metre grid,
// heights are metres. Treat the outer lip and inner section separately.
export function portalFinish(y,top){
 const X=514,outer=10.08,flat=2.016,shoulder=4.27,crown=6.55
 const pos=(x,h,z=858.032)=>p(X+x,z,y+h)
 const front=[[-outer,-.89],[-outer,shoulder],[-flat,crown],[flat,crown],[outer,shoulder],[outer,-.89]]
 const back=[[-8.1,-.89],[-8.1,3.02],[-1.64,5.12],[1.64,5.12],[8.1,3.02],[8.1,-.89]]
 // Project each light strip and joint onto the five ruled reveal panels.
 for(let i=0;i<5;i++){
  const at=(t,d,inset=0)=>{
   const pt=(j,k)=>front[j][k]*(1-d)+back[j][k]*d
   const x=pt(i,0)*(1-t)+pt(i+1,0)*t,h=pt(i,1)*(1-t)+pt(i+1,1)*t
   return pos(x+(i===0?inset*2:i===4?-2*inset:0),h-(i>0&&i<4?inset:0),858.032-d*3.71)
  }
  const strip=(l,r,a,b,d,c)=>quad(at(l,a,d),at(r,a,d),at(r,b,d),at(l,b,d),c)
  const n=[9,8,4,8,9][i]
  for(let j=0;j<n;j++)for(let k=0;k<4;k++){
   strip(j/n,(j+1)/n,k/4,(k+1)/4,0,0x5d393c)
   const color=[0x834f4e,0x7e494c,0x7b494c,0x79494b][(j+3*k+i)%4]
   strip(j/n+.0016,(j+1)/n-.0016,k/4+.004,(k+1)/4-.004,.007,color)
  }
  if(i>0&&i<4)for(const d of [.114,.716]){
   for(let j=0;j<n;j++){
    strip(j/n,(j+1)/n,d-.015,d+.052,.013,0x423737)
    strip(j/n,(j+1)/n,d,d+.037,.017,0xffe9ac)
   }
  }
 }
 // A continuous dark bed behind the cut stones prevents light leaks.
 const low=x=>x<=flat?crown:crown-(x-flat)*(crown-shoulder)/(outer-flat)
 const panel=(a,b,l,r,h,depth,col,mat=0)=>{
  const left=pos(a,l,depth),right=pos(b,r,depth),A=pos(a,h,depth),B=pos(b,h,depth)
  if(h-l>1e-5&&h-r>1e-5)face(left,right,B,col,A,{mat})
  else if(h-l>1e-5)face(left,B,A,col,undefined,{mat})
  else if(h-r>1e-5)face(A,right,B,col,undefined,{mat})
 }
 panel(-.912,.912,crown,crown,6.965,858.029,0x975e5c)
 for(const side of [-1,1]){
  const stone=(a,b,l,r,...v)=>side<0?panel(-b,-a,r,l,...v):panel(a,b,l,r,...v)
  stone(.91,flat,crown,crown,6.58,858.014,0x764446)
  stone(flat,outer,crown,shoulder,6.58,858.014,0x764446)
  // Relative block counts visible on one red leaf. Clip at each mitre
  // instead of projecting joint lines across the entrance opening.
  const width=(21-.91)/11,height=(top+.672)/27
  for(let i=0;i<11;i++)for(let j=0;j<27;j++){
   const x=.91+i*width+.014,u=x+width-.028,y0=-.672+j*height+.007,y1=y0+height-.014
   const color=[0xffc7d6,0xfbc3ce,0xf9bac3,0xf3b5c4,0xffc1c9,0xfcbcc8][(i*37+j*19+i*j*31+j*j*3+(side+1)*5)%6]
   const cuts=[x,flat,outer,u]
   for(const h of [y0,y1])if(h>shoulder&&h<crown)cuts.push(flat+(crown-h)*(outer-flat)/(crown-shoulder))
   const bounds=cuts.filter(q=>q>=x&&q<=u).sort((a,b)=>a-b)
   for(let k=1;k<bounds.length;k++){
    const a=bounds[k-1],b=bounds[k],bottom=t=>a>=outer?y0:Math.max(y0,low(t))
    if(b-a<1e-4||Math.min(bottom(a),bottom(b))>=y1)continue
    stone(a,b,bottom(a),bottom(b),y1,858.037,color,7)
   }
  }
 }
}
