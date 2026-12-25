// The individual leaf centres come from hand bearings in drfj_2020_13_b.
// Stem lengths, cupping, local orientation and colour remain estimates.
import {meta,loc,inPoly,face,p,tone,post,PI,cos,sin} from './mesh.mjs'
import {tube} from './landmarks.mjs'
const heads=[[418.89,611.13,1.41,.304],[421.49,609.7,1.40,.313],[420.77,612.71,1.36,.22],
 [421.81,613.32,1.61,.19],[421.76,614.74,1.64,.31],[423.46,614.80,1.78,.294],
 [422.66,615.97,1.17,.348],[421.53,618.18,1.47,.229],[418.96,615.76,1.53,.19],[419.38,617.77,1.53,.205]]
export function nearLotus(level){
 let seed=719
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function stem(x,z,h,dry){
  const dx=rng()*.47-.235,dz=rng()*.47-.235,col=dry?0x806d38:0x526a28
  const mid=p(x+dx*.73,z+dz*.81,level+.57*h)
  tube(p(x+dx,z+dz,level-.07),mid,.009,.0069,col,0,5)
  tube(mid,p(x,z,level+h),.0069,.0056,tone(col,1.13),0,5)
 }
 function leaf(x,z,h,r,first){
  const dry=!first&&rng()<.13
  const base=(dry?[0x9b8944,0xbfaa69,0x967f42]:[0x598323,0x739e39,0x527d2d,0x6c9d26,0x507625,0x4e832d,0x6f8a1d])
  const col=tone(base[Math.floor(rng()*base.length)],.80+.34*rng())
  const a=first?.794+(rng()-.5)*.75:2*PI*rng(),t=first?.76+rng()*.53:(rng()-.43)*1.93
  const w=2*PI*rng(),cup=dry?-.42:.14+rng()*.27,n=first?36:18
  const flakes=Array.from({length:n},()=>rng()*.066)
  function at(i,s){
   const k=i*2*PI/n,l=i%n
   const rad=s*r*(.976+.058*sin(3*k+w)+.024*cos(8*k)-flakes[l]-.056*sin(4*k-w*.8))
   const right=rad*cos(k),along=rad*sin(k)
   const bend=s*r*(.056*sin(3*k+w)+.069*cos(5*k+2*w)+s*cup+flakes[l]+(l%2?.022:-.016)-.084*cos(2*k-w))
   const len=along*cos(t)-bend*sin(t)
   return p(x+2*(right*cos(a)+len*sin(a)),z+2*(right*sin(a)-len*cos(a)),level+h+along*sin(t)+bend*cos(t))
  }
  const c=at(0,0),inner=tone(col,first?.66:.85)
  for(let j=0;j<n;j++){
   const A=at(j,.42),B=at(j+1,.42),C=at(j,1),D=at(j+1,1)
   const cl=tone(col,1.05+flakes[j]-(j%2)*.092)
   const rim=tone(cl,1.06+.07*cos(2*PI*j/n))
   face(c,A,B,col,null,{mat:0,tints:[inner,cl,cl]})
   face(A,C,D,col,B,{mat:0,tints:[cl,rim,rim,cl]})
   if(first&&j%2===0){
    const rib=tone(cl,1.24)
    const off=(a,b)=>a.map((v,k)=>v*.948+b[k]*.052+(k===1?.0014:0))
    face(c,A,off(A,B),rib)
    face(A,C,off(C,D),tone(rib,.956),off(A,B))
   }
  }
  stem(x,z,h,dry)
  if(first)post(x,z,.027,level+h-.006,level+h+.009,0x98aa46,6,.018)
 }
 for(const h of heads)leaf(...h,true)
 for(let i=0;i<86;i++){
   const x=418.8+14.4*rng(),z=608+15*rng()
   if(!inPoly(...loc(x,z),meta.water[0])||heads.some(([u,v])=>Math.hypot(u-x,v-z)<.95))continue
   const h=.85+rng()*.59
   if(rng()<.10){
     stem(x,z,h+.15,true)
     post(x,z,.057,level+h+.132,level+h+.205,0x928136,8,.133)
     for(let k=0;k<6;k++)post(x+.075*cos(k*PI/3),z+.075*sin(k*PI/3),.022,level+h+.204,level+h+.211,0x4f5528,4,.012)
   }else leaf(x,z,h,.17+rng()*.124,false)
 }
}
