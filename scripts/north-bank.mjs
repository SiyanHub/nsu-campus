import {plant,replaceTrees} from './botany.mjs'
import {meta,plane} from './mesh.mjs'
import {grid,project} from './plan.mjs'

// Three ground-level headings in the May sequence constrain relative trunk
// positions. The metre scale comes from the aerial references. It is much
// less certain than the centre ordering and the direction of the two leans.
export const Mlocal=(x,z)=>[800+1.9645745*(x+45)+.3747626*(z+105),640-.3747626*(x+45)+1.9645745*(z+105)]
export function bankClearing(clear){
 const clearing=(u,v)=>u>552&&u<631&&v>511&&v<572
 replaceTrees((x,z)=>clearing(...Mlocal(x,z)))
 meta.bankTrees=meta.bankTrees.filter(({u,v})=>!clearing(u,v))
 meta.ridgeTrees=meta.ridgeTrees.filter(([u,v])=>!clearing(u,v))
 const g=grid.M,info=[]
 meta.northBank={reference:'sources/campus-field.json',observed:'2026-05',estimated:true,trees:info}
 const add=(species,u,v,R,H,angle,dx=0,dz=0)=>{
  // Move a tree only if the measured point would put the trunk in water
  // or on a different physical object. Do not fill the central clearing.
  for(let i=0;i<49;i++){
   const a=2.39996*i,r=.49*Math.sqrt(i)
   const U=u+Math.cos(a)*r,V=v+Math.sin(a)*r
   const [x,z]=project('M',U,V)
   if(!clear(x,z,.32)||meta.plants.some(([a,b])=>(a-x)**2+(b-z)**2<1.12**2))continue
   plant(species,x,z,R,H,angle)
   meta.plants.push([x,z])
   info.push({u:U,v:V,base:plane(x,z),r:R,h:H,species,dx,dz})
   return
  }
 }
 for(const [u,v,dx,dz,d,h]of [
  [608,539,.155,-.155,.47,17.9],[601,540,.10,-.09,.31,15.5],
  [602,544,-.03,-.02,.36,16.3],[601,551,-.01,-.03,.33,14.6],
  [594,545,0,-.03,.54,18.7]
 ]){
  const lean=Math.hypot(dx,dz)>.10
  const angle=-Math.atan2(dz,dx)-g.a*Math.PI/180
  add(lean?'LeanPine':'BankPine',u,v,4.24*d/.47,h,angle,dx,dz)
 }
 for(const [u,v,r,h,dx]of [
  [579,546,2.44,6.5,.028],[579,542,2.22,5.9,-.085],[575,544,2.83,7.35,.038],
  [572,550,2.4,6.9,.1],[568,546,2.51,6.1,-.059]
 ]){
  add('BankShade',u,v,r,h,(dx>0?0:Math.PI)-g.a*Math.PI/180+Math.cos(u)*.23,dx,0)
 }
 add('BankWillow',590,514,3.48,8.1,Math.PI*.5-g.a*Math.PI/180)
 add('BankWillow',581,515.3,2.68,7.02,Math.PI*.52-g.a*Math.PI/180)
 const pines=info.filter(s=>s.species.endsWith('Pine'))
 if(pines.length!==5)throw Error('Five bank pines required')
}
