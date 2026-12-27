// West roundabout. Visible in twdr_2025_12_b and the 2019 overflight.
// The south-side sign and bin are references, not navigation guidance.
import {group,flat,line,use,meta,tone} from './mesh.mjs'
import {siteFrame,paint} from './barrier-parts.mjs'
const {cos,sin,PI}=Math
const alum=0x9caaa9

// Both the paving and kerb generator use this outline. Only the widened
// junction needs clipping. Along the straight verge preserve the road edge.
const boundary=[[145.9,1019],[140.4,1003.5],[145.8,997],[145.4,970],[158.1,970],[158.3,995.9],[163.4,999.8],[173.95,1000.5],[173.78,1023.9],[169.9,1025.4],[169.8,1038.47],[159.6,1041.8],[158.96,1045.53],[159.11,1069.5],[146.13,1069.84],[145.6,1044.44],[139.38,1035.57]]
const court=[[169.95,1000.46],[198,999.7],[199.51,1023.74],[169.95,1023.87]]
export const westJunction=[[144.2,997.8],...boundary.slice(5,8),...court.slice(1,3),
 ...boundary.slice(8,13),boundary[15]]
export function innerApproach(){
 use('M')
 const chalk=0xe2e3db
 // Widen the apron on the B1/C1 side. Stop before the circular paving.
 flat(boundary,0x717878,.062)
 line(boundary.slice(4,12),.207,chalk,.075)
 line([[145.6,975],[145.87,991],[144.91,998]],.19,chalk,.076)
 for(const v of [971,980,989,1048,1057,1066]){
  const x=v<1010?156.826:157.648
  line([[x,v],[x,v+3.385]],.191,chalk,.079)
 }
 // The school photograph shows broad paving continuing to the dining hall.
 flat(court,0xd7cebc,.069)
}

function parking(f){
 const {column,post,solid,quad}=f,white=0xf2f1e7
 post(0,0,.043,-.033,2.53,0x43524e,paint.steel)
 column(0,.072,.661,.065,1.779,2.629,white)
 column(0,.109,.62,.013,1.801,2.608,0x175793)
 column(-.221,.119,.06,.013,2.224,2.566,white)
 column(-.149,.119,.156,.013,2.517,2.566,white)
 column(-.149,.119,.156,.013,2.357,2.409,white)
 for(let j=0;j<10;j++){
  const pt=(n,h)=>[-.092+cos((n/10-.5)*PI)*h,2.4615+sin((n/10-.5)*PI)*h,.127]
  quad(pt(j,.106),pt(j+1,.106),pt(j+1,.055),pt(j,.055),white)
 }
 column(.136,.119,.185,.014,2.344,2.373,white)
 for(const side of [-1,1])f.beam([.158,2.358+side*.069,.124],[.231,2.358,.124],.024,white)
 column(0,.118,.531,.012,1.914,1.935,0x7babc2)
 column(0,.118,.518,.012,2.076,2.102,0x7199b6)
 solid(-.055,-.055,.055,.055)
}

function bin(f){
 const {column,post,solid}=f
 const dark=0x1f3038
 column(0,0,1.026,.433,.037,.109,0x394646)
 for(const k of [-1,0,1])column(k*.48,0,.053,.44,.073,.998,0x556466)
 for(const k of [-1,1]){
  const x=.239*k
  column(x,0,.412,.401,.091,.712,dark)
  column(x,0,.409,.426,.698,.736,alum,paint.steel)
  column(x,-.18,.407,.022,.722,1.019,0x142024)
  column(x,0,.419,.451,.929,.978,dark)
  column(x,.209,.066,.016,.531,.592,k<0?0x75a3be:0x8aab83)
 }
 column(0,0,1.04,.46,.98,1.012,alum,paint.steel)
 post(0,.111,.046,1.01,1.092,0x646967)
 solid(-.516,-.225,.516,.225)
}

function cone(f,x){
 const {column,post,solid}=f
 column(x,0,.332,.328,.063,.12,0x353737)
 post(x,0,.137,.12,.57,0xbc543c,0,12,.041)
 post(x,0,.045,.569,.597,0x394142,0,10)
 for(const y of [.173,.332,.453]){
  const r=.138-(y-.12)*.2134
  post(x,0,r+.004,y,y+.069,0xe6e3d9,0,12,r-.009,false)
 }
 solid(x-.164,-.164,x+.164,.164)
}

// A Cycas rosette with bent pinnate fronds, descending outer whorl,
// tighter upright crown and pairs of narrow folded leaflets.
function cycad(f,phase,scale){
 const {post,tri,quad,solid,tube}=f
 post(0,0,.194,-.123,.571*scale,0x645239,0,10,.124)
 for(let j=0;j<9;j++){
  post(0,0,.214-j*.009,.06+j*.047,.122+j*.047,0x594532,0,9,.182-j*.008,false)
 }
 for(let i=0;i<34;i++){
  const k=i/34,theta=phase+i*2.39996,c=cos(theta),s=sin(theta)
  const w=scale*(1.549-.529*k+.07*sin(i*76.3)),start=scale*(.486+k*.088),a=1.315+.16*k,b=1.676-1.123*k
  const axis=(t,d=0,h=0)=>[c*w*t-s*d,start+scale*t*(a-b*t)+h,s*w*t+c*d]
  const color=tone(i%3===0?0x426328:0x325628,.602+.473*k+.226*sin(i*8.992))
  for(let j=0;j<5;j++)tube(axis(j/5),axis((j+1)/5),.0113-.0015*j,0x66672d,0,4,.0098-.0015*j,false)
  for(let j=0;j<22;j++){
   const t=.11+.0373*j,F=.057+.128*sin(PI*t)
   for(const side of [-1,1]){
    const tip=axis(t+.071,side*F,(.048+sin(phase+i*13+j*.711)*.049)-.13*k)
    const mid=axis(t+.021,side*F*.34,.053)
    const left=axis(t-.019),right=axis(t+.017)
    tri(left,tip,mid,color)
    tri(mid,tip,right,tone(color,.87))
    tri(left,mid,right,color)
   }
  }
 }
 solid(-.192,-.192,.192,.192)
}
// A slender Y support and dark tapered lantern on each inner verge.
// Their locations are based on the 2025 image. Neither is a new tree.
function pathLamp(f){
 const {post,tube,solid}=f
 post(0,0,.046,-.038,2.797,0xd1d1c8,paint.steel,8,.036)
 post(0,0,.048,1.934,2.011,0x343c3d)
 for(let s of [-1,1])tube([0,2.571,0],[s*.124,3.328,0],.017,0xcccbbf,paint.steel,6)
 post(0,0,.043,2.787,3.12,0x263438,0,8,.115)
 post(0,0,.113,3.12,3.409,0xbac0b5,0,8,.138)
 post(0,0,.172,3.406,3.474,0x374243,0,8,.152)
 post(0,0,.147,3.473,3.519,0x63696a,paint.steel,8,.051)
 solid(-.046,-.046,.046,.046)
}
export function innerDetails(){
 group('Gate_W_roadside')
 // Four visible cones on the eastern shoulder in twdr_2025_12_b.
 // They are temporary street furniture. The 2019 flight showed eight.
 const posts=siteFrame('M',160.1,1020.9,90)
 for(const v of [1014.66,1020.33,1026.68,1033.94])cone(posts,(v-1020.9)/2)
 bin(siteFrame('M',161.74,1043.9,90))
 parking(siteFrame('M',162.35,1050.34,90))
 pathLamp(siteFrame('M',162.6,998.58,90))
 pathLamp(siteFrame('M',165.15,1041.36,90))
 group('Gate_W_cycads')
 cycad(siteFrame('M',165.46,994.04,90,false),.74,1.063)
 cycad(siteFrame('M',164.97,1046.61,90,false),.141,1.11)
}
