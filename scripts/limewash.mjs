// Lime coats are short shells following each individual trunk section.
// Their surface is also present in the standalone GLB, with no shader needed.
import {Matrix4,Vector3,Quaternion,Matrix3} from 'three'
import {meta,face,tone,group} from './mesh.mjs'
import {keys} from './surfaces.mjs'
const material=keys.indexOf('Limewash')
export function limewash(groups){
 const stats={northBank:0,westGate:0,library:0,teaching:0,avenue:0}
 const region=(name,x,z)=>{
  const u=800+1.9645745*(x+45)+.3747626*(z+105),v=640-.3747626*(x+45)+1.9645745*(z+105)
  if(/BankPine|LeanPine|BankShade/.test(name))return 'northBank'
  if(u>71&&u<170&&v>938&&v<1084&&!/WestCypress|WestPlum/.test(name))return 'westGate'
  if(u>805&&u<1083&&v>258.1&&v<263.4)return 'teaching'
  if(u>540&&u<650&&v>132&&v<248)return 'avenue'
  if(u>396&&u<821&&v>431&&v<495)return 'avenue'
  if(u>373&&u<392&&v>190&&v<317)return 'library'
  if(u>613&&u<825&&v>306&&v<512&&name==='Ginkgo')return 'avenue'
  return ''
 }
 group('Limewash_M',0,{estimated:true,observations:'sources/campus-field.json'})
 for(const {name,instances,trunks} of groups){
  if(!trunks.length)continue
  for(const {translation:t,scale,rotation:q}of instances){
   const zone=region(name,t[0],t[2])
   if(!zone||scale[1]<.43)continue
   stats[zone]++
   const mat=new Matrix4().compose(new Vector3(...t),new Quaternion(...q),new Vector3(...scale))
   const N=new Matrix3().getNormalMatrix(mat)
   const cutoff=t[1]+.985+.117*Math.cos(t[0]*5.83-t[2]*14.78)
   const shade=.965+.042*Math.sin(t[0]*22.4+t[2]*17.24)
   const coat=tone(0xe1e1d8,shade)
   for(const {a,b,r1,r2,n,ring} of trunks){
    const stripe=(i)=>{
     const normal=ring(i*2*Math.PI/n),dir=normal.clone().applyNormalMatrix(N)
     const offset=p=>p.applyMatrix4(mat).addScaledVector(dir,.0065)
     const u=offset(a.clone().addScaledVector(normal,r1))
     const v=offset(b.clone().addScaledVector(normal,r2))
     const stop=cutoff+.014*Math.sin(i*4.73+t[2]*31)+.023*Math.cos(i*8.37+t[0])
     if(u.y>stop||v.y<u.y+.009)return null
     const top=v.y>stop?u.clone().lerp(v,(stop-u.y)/(v.y-u.y)):v
     return [u,top,dir.toArray()]
    }
    const arc=Array.from({length:n},(_,i)=>stripe(i))
    for(let i=0;i<n;i++){
     const s=arc[i],v=arc[(i+1)%n]
     if(!s||!v)continue
     const root=tone(coat,s[0].y<t[1]+.13?.78:.99)
     face(s[0].toArray(),v[0].toArray(),v[1].toArray(),root,s[1].toArray(),{mat:material,norm:[s[2],v[2],v[2],s[2]],tints:[root,root,coat,coat]})
    }
   }
  }
 }
 meta.limewash={counts:stats,estimated:true}
}
