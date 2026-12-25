// Static silhouettes based on the parking strips in the health-park oblique.
// Individual cars and their colours are illustrative. No identifiers or logos.
import {loc,meta,group,plane,use} from './mesh.mjs'
import {Matrix4,Vector3,Quaternion} from 'three'
import {bodywork} from './auto-shell.mjs'
const {sin,cos,PI}=Math
const fleet=new Map(),palette=[0xe4e7e6,0xa4a6a5,0x525961,0x1b242b,0x345373,0xaa4139]
function paint(color){
 const cost=t=>[0,8,16].reduce((r,n)=>r+(((t>>n)&255)-((color>>n)&255))**2,0)
 return palette.reduce((p,t)=>cost(t)<cost(p)?t:p)
}
export function car(u,v,turn,color,van,s=1){
 const c=cos(turn),t=sin(turn),[x,z]=loc(u,v),[a,b]=loc(u+c*2,v+t*2)
 const up=new Vector3(plane(x-.55,z)-plane(x+.55,z),1.1,plane(x,z-.55)-plane(x,z+.55)).normalize()
 const dir=new Vector3(a-x,0,b-z).projectOnPlane(up).normalize()
 const side=new Vector3().crossVectors(dir,up).normalize()
 const rotation=new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(dir,up,side)).normalize().toArray()
 const col=paint(color),key=(van?'Cross':'Saloon')+'_'+col.toString(16)
 if(!fleet.has(key))fleet.set(key,{col,van,instances:[]})
 fleet.get(key).instances.push({translation:[x,plane(x,z)+.064,z],rotation,scale:[s,s,s]})
 const footprint=[[-2.29,-.923],[2.256,-.923],[2.256,.923],[-2.29,.923]].map(([a,b])=>loc(u+(a*c-b*t)*s*2,v+(a*t+b*c)*s*2))
 meta.obstacles.push({id:'Parking',pts:footprint})
}
export function vehicleLibrary(){
 use('W')
 for(const [key,{van,col,instances}] of fleet){
  group('Cars_'+key,0,{auto:true},instances)
  bodywork(van,col)
 }
}
export function parkedCars(){
 const bank=[0xe1e6e8,0xd6dacb,0x44474f,0x182632,0xa5b7bd,0xa83633,0x39494f,0xeeeeec,0x737b80]
 let count=0
 for(const [z,xs]of [
  [969.15,[238,326,349,371,425,438,473,558,571,583,618,631,656,669,714,783]],
  [1001.98,[336,441,499,551,576,589,600,650,739]]
 ]){
  for(const x of xs){
   const c=(count*47+7)%bank.length
   car(x,z,z<990?PI:0,bank[c],count%4===2||count%7===1,.91+.023*(count%6))
   count++
  }
 }
}
