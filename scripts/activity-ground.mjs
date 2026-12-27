// F12 northern entrance court. The two curved paths, tapered planting bed
// and flanking trees are constrained by the 2025 campus flyover and the
// student welcome photograph dated August 2026. Dimensions are estimates.
import {meta,group,use,flat,line,smooth,loc,rect,tone} from './mesh.mjs'
import {grid,project} from './plan.mjs'
import {activityWalkPlanting} from './activity-path.mjs'
import {healthCourtPlanting} from './health-courtyard.mjs'
import {plantHealthFrontage} from './health-frontage.mjs'
import {plant,replaceTrees} from './botany.mjs'
import {siteFrame,paint} from './barrier-parts.mjs'
import {curb} from './health-site.mjs'
const {cos,sin,PI}=Math

export function activityGarden(){
 activityWalkPlanting()
 plantHealthFrontage()
 // Replace only this patch and use explicitly seeded yaw angles so the
 // existing campus-wide sequence of branches and garden layouts is stable.
 const q=grid.F,c=cos(q.a*PI/180),s=sin(q.a*PI/180)
 replaceTrees((x,z)=>{
  const u=q.u+((x-q.x)*c+(z-q.z)*s)/q.k,v=q.v+((z-q.z)*c-(x-q.x)*s)/q.k
  return u>704.6&&u<772&&v>126&&v<190
 })
 const shrub=(u,v,r,h,k,sx=1)=>{
  const [x,z]=project('F',u,v)
  plant('Shrub',x,z,r,h,k,sx)
 }
 for(const [u,v,d,h] of [[721.37,153.36,2.009,7.71],[751.36,153.51,2.07,7.915],[720.18,168.8,1.65,6.22],[754.15,172.02,1.94,6.59]]){
  const [x,z]=project('F',u,v)
  plant('Sapling',x,z,d,h,u*.162,1.03)
  meta.plants.push([x,z])
 }
 for(let i=0;i<29;i++){
  const u=718.66+1.248*i,v=147.58-.16*sin(i*.423)+.0032*(u-736.38)**2
  shrub(u,v,.539+.035*sin(i*12.56),.696+.051*cos(i*4.73),i*9.21,1.23)
 }
 for(let i=0;i<19;i++){
  const u=726+i*1.16
  shrub(u,151.24,.465,.397+.061*cos(i*3.96),i*6.79,1.41)
 }
 for(let i=0;i<9;i++)shrub(731.85+i*1.15,144.62,.44,.536+.052*sin(i*17),i*3.61,1.14)
 healthCourtPlanting()
}
function board(){
 const f=siteFrame('F',751.996,144.86,12.85),{column}=f
 column(0,0,1.568,.298,-.12,.132,0x6c7274,paint.concrete)
 column(0,0,1.431,.181,.126,2.145,0xa9b1b5)
 column(.608,0,.224,.215,.113,2.298,0xa74031)
 column(0,0,1.441,.202,1.919,2.236,0x226881)
 column(-.059,-.101,1.144,.034,.608,1.869,0xd9dedc)
 // Coloured map panels, no invented legible place names.
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  if(i===2&&j===1)continue
  const x=.269-.235*i
  column(x,-.122,.142,.009,.888+j*.254,1.043+j*.254,i===3?0x94a887:0x718b98)
 }
 column(-.252,-.104,.435,.021,2.033,2.108,0xf3f2e6)
 meta.obstacles.push({id:'F12_court',pts:[[-.797,-.156],[.797,-.156],[.797,.156],[-.797,.156]].map(p=>f.footprint(...p))})
}
function grasses(){
 // Short curved rosettes in the little bed in front of the red tiles.
 const f=siteFrame('F',736.382,143.11)
 for(let i=0;i<21;i++){
  const x=(i-10)*.204,z=sin(i*32.94)*.163
  for(let j=0;j<14;j++){
   const r=j*2.39996+i*17.41,L=.236+.088*sin(i+2.136*j),h=.36+.096*cos(3.256*i+1.702*j)
   const pt=(t,w)=>[x+cos(r)*L*t-sin(r)*w,h*t*(2.861-2.016*t),z+sin(r)*L*t+cos(r)*w]
   const color=tone(j%3?0x4b7236:0x7d8c45,.862+.114*sin(j*14))
   for(let n=0;n<3;n++){
    const a=n/3,b=(n+1)/3,w=.024*(1-.67*a)
    f.quad(pt(a,-w),pt(b,-w*.81),pt(b,w*.81),pt(a,w),color)
   }
  }
 }
}
export function activityGround(){
 use('F');group('Gate_approach_F12',3)
 // West access continues to the coloured promenade on the south side.
 const left=smooth([[710,120],[709.42,138],[709.41,171],[710.68,179],[713.36,189],[716,191]],2,false)
 const right=smooth([[773.51,121],[770,133],[763.51,149.1],[763.51,181],[768,197],[780,210],[788,210]],2,false)
 const walk=smooth([[716.65,190.79],[716.25,157],[716.78,147.3],[720.31,140.4],[729.7,136.75],[747.8,136.75],[754.33,141.2],[757.12,149.36],[757.338,189]],3,false)
 const road=0x717878
 for(const chain of [left,right]){
  line(chain,9.68,0xb9b5aa,.049)
  line(chain,9.27,road,.07)
  meta.paths.push([4.636,chain.map(q=>loc(...q))])
 }
 const front=[[706.26,123.7],[772.25,123.8],[768.42,145.21],[754,140],[747,138.7],[729,138.9],[716.42,146],[707.36,142.53]]
 flat(front,road,.074)
 line(walk,4.768,0x968f85,.078)
 line(walk,4.506,0xd7cebc,.107)
 line(walk,4.188,0xdbcdb1,.109)
 const outside=smooth([[713.956,189.54],[713.93,148.2],[716.64,141.18],[722.63,136.6],[731.2,134.42],[746.32,134.42],[752.6,136.17],[757.34,141.41],[759.63,149.16],[759.6,188]],3,false)
 curb(outside,.24,.067,.139)
 line(outside.map(([x,z])=>[x+(x>736?.487:-.487),z-.699]),.198,0xe5b54b,.09)
 meta.paths.push([2.25,walk.map(q=>loc(...q))])
 // A short walk meets the opening beneath the north roof.
 line([[715.94,184.41],[724,184.41]],4.118,0xd7cebc,.081)
 meta.paths.push([2.06,[[715.94,184.41],[724,184.41]].map(q=>loc(...q))])
 group('F12_forecourt_details')
 board()
 grasses()
 const lamp=siteFrame('F',715.15,140.14)
 lamp.post(0,0,.061,.01,3.08,0xbac0be,paint.steel)
 lamp.column(0,0,.276,.231,2.841,3.284,0xd9dad2)
 lamp.column(0,0,.318,.267,3.284,3.339,0x8a8d88)
 meta.plants.push(lamp.footprint(0,0))
 ;(meta.streetLights??=[]).push(lamp.at(0,3.031,0))
}
