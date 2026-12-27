// The east–west span is sighted from the south in drjz_2020_1_b.
// The October 2026 campus photograph shows the inserts, the pier courses,
// the white pipe and the open gaps in the fascia. Dimensions are inferred.
// Horizontal units below are 0.5 m on the main campus grid.
import {box,face,ground,loc,meta,p,post,rect,line,tone} from './mesh.mjs'
import {keys} from './surfaces.mjs'

const stone=keys.indexOf('Granite')
const red=0x933640,edge=0xab434b,shade=0x653438,cream=0xe6e2d8
const {max,min,sin}=Math

export function stonePier(u,v,y,H,width,step,collar,id){
 const core=(w,h,k,c)=>box(u-w/2,v-w/2,u+w/2,v+w/2,y+h,y+k,c)
 core(width-.03,-.44,H+.017,0x5e605e)
 const ashlar=(w,h,k,n)=>{
  for(let i=0;i<4;i++){
   const x=[1,0,-1,0][i],z=[0,1,0,-1][i]
   const pt=(a,t)=>p(u+x*a+z*w/2,v+z*a-x*w/2,y+t)
   const split=(n+i)%2?.117*w:-.138*w
   for(const [a,b]of [[-w/2,split-.008],[split+.008,w/2]]){
    // Use one piece of the running bond per block. The darker core
    // shows through the real joints between the two pieces in a row.
    const row=(n+2*i)%16,colIndex=(n*3+2*i+(a<0?2:0))%8-(row%2)*.5
    const l=(colIndex+.043)/8,r=(colIndex+.957)/8,t=(row+.066)/16,d=(row+.934)/16
    const col=tone(0xe5ecec,.974+.055*sin(n*21+17*i+u*4+17*a))
    face(pt(a,h),pt(a,k),pt(b,k),col,pt(b,h),{mat:stone,uv:[[l,d],[l,t],[r,t],[r,d]]})
   }
  }
 }
 const count=Math.round((H-step)/.323)
 for(let n=0;n<count;n++){
  const h=step+n*(H-step)/count,k=h+(H-step)/count
  ashlar(width,n?h+.004:h-.21,k-.004,n)
 }
 core(width+.068,step-.16,step+.045,0x858680)
 // A projecting belt separates the pale plinth and the stone shaft.
 if(collar>0){
  core(width+.076,collar-.048,collar+.027,0x838781)
  core(width+.216,collar+.022,collar+.099,0xc3c1b6)
  core(width+.117,collar+.098,collar+.37,0x565b58)
  ashlar(width+.153,collar+.103,collar+.373,8)
  core(width+.181,collar+.373,collar+.41,0xb1b0a7)
 }
 core(width+.074,H-.145,H+.017,0xa8ada6)
 core(width+.119,H-.087,H-.057,0xb6b6af)
 const s=width*.5
 meta.obstacles.push({id,feature:'Masonry pier',pts:rect(u-s,v-s,u+s,v+s).map(q=>loc(...q))})
}

function towerBays(){
 // The row of white bays and the diagonal line of small cones are
 // visible from above the clock tower in frame 2571. The fixed car and
 // the separate four cones at the A3 steps are placed in plaza().
 const z=385.82
 for(let j=0;j<=4;j++)line([[810.88,z+j*5],[821.28,z+j*5]],.176,0xe3e1d8,.078)
 for(const x of [810.88,821.28])line([[x,z],[x,z+20]],.174,0xe5e1d6,.079)
 for(let j=0;j<6;j++){
  const u=809.43-j*.78,v=409.01+5.93*j,a=ground(u,v)+.057
  box(u-.321,v-.321,u+.321,v+.321,a,a+.042,0x353633)
  post(u,v,.263,a+.038,a+.575,0x9c3e2a,10,.054)
  post(u,v,.206,a+.208,a+.31,0xf2eadc,10,.164)
  post(u,v,.124,a+.413,a+.479,0xe3d7bc,10,.10)
  meta.plants.push(loc(u,v))
 }
 // Squat hydrant beside the last parking bay, with two capped outlets.
 const u=814.34,v=409.81,y=ground(u,v)+.054
 post(u,v,.269,y,y+.122,0x72302f,10)
 post(u,v,.201,y+.114,y+.644,0x9f2c2e,10)
 post(u,v,.27,y+.595,y+.677,0xc94a41,10)
 post(u,v,.197,y+.677,y+.792,0x9e3932,10,.085)
 box(u-.41,v-.112,u+.41,v+.112,y+.36,y+.499,0x802325)
 meta.plants.push(loc(u,v))
}

export function redBridge(x,z,r,b,base){
 const northSouth=b-z>r-x
 // Join the two open-air decks at a T without running the railings
 // through one another, into the tower, or across the landing.
 const low=northSouth?372:761.94,high=northSouth?424.11:856.14
 const left=northSouth?x:z,right=northSouth?r:b
 const xy=(a,d)=>northSouth?[d,a]:[a,d]
 const put=(l,t,a,d,h,k,c)=>{
  const [u,v]=xy(min(l,t),min(a,d)),[U,V]=xy(max(l,t),max(a,d))
  box(u,v,U,V,base+h,base+k,c)
 }
 const start=northSouth?380.45:low
 put(low,high,left+.19,right-.19,3.925,4.249,0xc6c1b3)
 put(low,high,left+.141,right-.141,4.249,4.335,0x92918c)
 put(low,high,left+.304,right-.304,3.89,3.928,cream)
 for(let a=low+.69;a<high-.37;a+=3.217)put(a,a+.034,left+.24,right-.24,4.334,4.342,0x686964)
 const sideRail=(l,t,side)=>{
  const D=side>0?right:left
  const beam=(a,b,u,v,h,k,c)=>put(a,b,D+side*u,D+side*v,h,k,c)
  // Lower slotted band, narrow string course, recessed body and
  // stepped red handrail. The openings are clear all the way through.
  beam(l,t,-.305,.134,3.367,3.484,red)
  beam(l,t,-.293,.107,3.331,3.369,shade)
  beam(l,t,-.302,.077,3.886,4.068,red)
  beam(l,t,-.256,.114,4.063,4.115,edge)
  beam(l,t,-.266,.057,4.099,4.545,red)
  beam(l,t,-.293,.142,4.533,4.584,shade)
  beam(l,t,-.335,.172,4.575,4.633,edge)
  beam(l,t,-.257,.101,5.413,5.509,red)
  beam(l,t,-.278,.126,5.492,5.536,shade)
  beam(l,t,-.363,.205,5.531,5.598,edge)
  // A square panel alternates with a smaller, higher horizontal
  // insert. Each panel is inset on both faces of the parapet.
  const pitch=(t-l)/max(1,Math.round((t-l)/6.496))
  for(let j=0;j*pitch<t-l-.08;j++){
   const a=l+pitch*(j+.5),m=a-pitch/2
   const band=(u,w,h,k,s,c)=>beam(u-w,u+w,-.073-s,-.073+s,h,k,c)
   band(a,.232,3.891,5.482,.265,red)
   band(a,.876,3.893,4.877,.291,red)
   band(a,.638,4.036,4.729,.295,cream)
   band(a,.646,4.723,4.771,.306,shade)
   band(a,.181,3.465,3.9,.226,cream)
   band(a,.183,4.857,5.515,.237,edge)
   band(m,.199,4.481,5.524,.206,red)
   band(m,.668,4.423,5.04,.262,red)
   band(m,.424,4.632,4.911,.271,cream)
   band(m,.434,4.913,4.949,.278,shade)
   for(let s of [-1,1]){
    const v=a+s*1.519
    band(v,.091,3.461,3.911,.154,cream)
   }
   if(j%3===0){
    const [u,v]=xy(m,D-side*.064)
    post(u,v,.085,base+5.581,base+5.708,0x39373a,6)
    post(u,v,.092,base+5.705,base+5.848,0xc5bea7,6,.133)
    post(u,v,.166,base+5.846,base+5.919,0x474041,6,.038)
   }
  }
  beam(t-.14,t+.068,-.33,.154,4.19,5.543,red)
 }
 if(northSouth){
  sideRail(start,high,-1)
  sideRail(low,high,1)
 }else{
  sideRail(low,high,-1)
  sideRail(low,808.49,1)
  sideRail(829.95,high,1)
  towerBays()
 }
 const piers=northSouth?[383.55,396.48,410.38,423.13]:[769.11,782.06,794.97,807.95,820.88,833.83,846.69,855.27]
 for(const [i,a] of piers.entries()){
  put(a-.55,a+.55,left+.294,right-.294,3.554,3.91,0xdad5c9)
  put(a-.615,a+.615,left+.301,right-.301,3.536,3.607,cream)
  for(const side of [-1,1]){
   if(!northSouth&&side>0&&a>807.5&&a<830)continue
   const D=side>0?right-.946:left+.946
   const [u,v]=xy(a,D)
   stonePier(u,v,base,3.952,1.421,.051,0,'T')
   if((i+(side>0?1:0))%3===1){
    const [X,Z]=xy(a+.814,D+side*.394),h=ground(X,Z)
    post(X,Z,.104,h+.052,base+3.799,0xb9b9ac,8)
    for(const y of [.59,2.14,3.34])post(X,Z,.12,base+y,base+y+.056,0x575557,8)
    put(a+.687,a+.935,D+side*.318,D+side*1.011,3.756,3.875,0xc9c5bb)
   }
   // Pier light on the inside face, away from the narrow fascia.
   const lamp=(w,d,e,h,k,c)=>put(a-w,a+w,D-side*d,D-side*e,h,k,c)
   lamp(.158,.679,.84,2.311,2.672,0x343334)
   lamp(.108,.836,1.073,2.365,2.568,0xb6b5a0)
   lamp(.18,.821,1.142,2.567,2.671,0x474342)
  }
 }
}
