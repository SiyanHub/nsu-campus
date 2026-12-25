// Study of three mirrored pandas visible in NSU's 2024 health-park courtyard.
// Camera pose, poses of the sculptures, faceting and sizes are inferred.
import {Vector3 as V,Quaternion as Q,Euler} from 'three'
import {face,p,post,ellipse,meta,loc,ground} from './mesh.mjs'
const {PI,sin,cos}=Math
export function pandas(){
 // Local +Z points toward the observer. Orient each pose separately.
 function pose(u,v,angle,scale){
  const level=ground(u,v)+.041
  const transform=(a,b,c)=>p(u+2*scale*(-a*sin(angle)+c*cos(angle)),v-2*scale*(a*cos(angle)+c*sin(angle)),level+b*scale)
  const O=new V(...transform(0,0,0))
  const X=new V(...transform(1,0,0)).sub(O).normalize()
  const Y=new V(0,1,0),Z=new V(...transform(0,0,1)).sub(O).normalize()
  const world=q=>X.clone().multiplyScalar(q.x).addScaledVector(Y,q.y).addScaledVector(Z,q.z)
  const surface=(m,r,R,k=0,n=23,t=15)=>{
   let rings=[]
   for(let j=0;j<=t;j++){
    let b=PI*(j/t-.5)
    const a=[]
    for(let i=0;i<n;i++){
     let z=(i+(j%2)*.5)*PI*2/n
     let norm=new V(sin(z)*cos(b),sin(b),cos(z)*cos(b))
     const pos=world(norm.clone().multiply(r).applyQuaternion(R).add(m)).multiplyScalar(scale).add(O)
     const normal=world(norm.divide(r).normalize().applyQuaternion(R))
     a.push({p:pos,n:normal})
    }
    rings.push(a)
   }
   function emit(a,b,c,color,smooth){
    if(smooth){
     face(a.p.toArray(),b.p.toArray(),c.p.toArray(),color,undefined,{mat:21,norm:[a.n.toArray(),b.n.toArray(),c.n.toArray()]})
    }else face(a.p.toArray(),b.p.toArray(),c.p.toArray(),color,undefined,{mat:21})
   }
   for(let j=0;j<t;j++)for(let i=0;i<n;i++){
    const a=rings[j][i],b=rings[j][(i+1)%n],c=rings[j+1][(i+1)%n],d=rings[j+1][i]
    function panel(x,y,z,tile){
     if(!k)return emit(x,y,z,0xe3e7ea,true)
     if(k===2)return emit(x,y,z,0x535762,true)
     const N=[x,y,z].reduce((s,a)=>s.add(a.n),new V()).normalize()
     const D=x.p.clone().add(y.p).add(z.p).multiplyScalar(1/3).addScaledVector(N,.003*scale)
     const normals=N
     // Raised triangles of bright and brushed steel on the dark limbs.
     const tri=(a,b,c,t)=>emit(a,b,c,t,false)
     const inset=p=>({p:D.clone().lerp(p.p,.82),n:normals})
     const A=inset(x),B=inset(y),C=inset(z)
     for(const [a,b,c,d] of [[x,y,A,B],[y,z,B,C],[z,x,C,A]]){
      tri(a,b,c,0xbfc3ce);tri(c,b,d,0xbfc3ce)
     }
     tri(A,B,C,(tile+i+j)%5===0?0xbac2c9:(tile+j)%2?0x7d8995:0x343e45)
    }
    if(j>0)panel(a,b,c,0)
    if(j<t-1)panel(a,c,d,1)
   }
  }
  const oval=(c,r,k=0,angles=[0,0,0],n,t)=>surface(new V(...c),new V(...r),new Q().setFromEuler(new Euler(...angles)),k,n,t)
  const limb=(a,b,r,k=1,sx=1)=>{
   const A=new V(...a),B=new V(...b)
   const axis=B.clone().sub(A)
   surface(A.lerp(B,.5),new V(r,r*.61+.5*axis.length(),r*sx),new Q().setFromUnitVectors(new V(0,1,0),axis.normalize()),k,14,10)
  }
  function head(x,y,z,R=.456,pitch=0,yaw=0,roll=0){
   const q=new Q().setFromEuler(new Euler(pitch,yaw,roll,'YXZ'))
   const el=(x1,y1,z1,rx,ry,rz,k=0,a=0,n=12,t=8)=>{
    const m=new V(x1*R,y1*R,z1*R).applyQuaternion(q).add(new V(x,y,z))
    const rot=q.clone().multiply(new Q().setFromAxisAngle(new V(0,0,1),a))
    surface(m,new V(R*rx,R*ry,R*rz),rot,k,n,t)
   }
   el(0,0,0,1,.899,.928,0,0,32,21)
   for(let i of [-1,1]){
    el(i*.59,.68,.012,.274,.243,.189,2,i*.28)
    el(i*.59,.7,.147,.173,.153,.041,1,i*.3,9,7)
    el(i*.373,.002,.802,.223,.266,.092,2,i*.54)
    el(i*.339,.057,.897,.055,.055,.037,0,0,8,6)
   }
   el(0,-.239,.831,.424,.263,.272,0,0,16,9)
   el(0,-.149,1.077,.132,.074,.065,2)
  }
  return {head,limb,oval}
 }
 {
  const {head,limb,oval}=pose(363.27,783.6,-1.49,1)
  oval([0,.713,.12],[.573,.735,.58],0,[-.36,0,0],30,19)
  oval([0,1.134,-.076],[.573,.292,.457],2)
  head(0,1.538,-.175,.497,-.146,-.42,-.139)
  for(let d of [-1,1]){
   const x=d*.335
   limb([x,.285,.265],[x*1.12,.262,.909],.263,0,1.105)
   oval([x*1.16,.353,.937],[.246,.265,.222],1,[.55,0,d*.23],12,9)
  }
  limb([.431,1.08,-.077],[.694,.726,-.271],.19)
  limb([.692,.776,-.27],[.876,.156,-.37],.171)
  oval([.856,.135,-.402],[.192,.138,.239],1,[0,.45,0],12,8)
  limb([-.43,1.08,-.02],[-.49,.875,.322],.185)
  limb([-.485,.892,.29],[-.375,1.268,.568],.159)
  // Leg and supporting paw project farther than the torso.
  meta.obstacles.push({id:'F1_art',pts:ellipse(363.42,783.96,1.8,1.845,12).map(q=>loc(...q))})
 }
 {
  const {head,limb,oval}=pose(351.29,788.04,.477,.955)
  oval([-.072,.849,0],[.472,.595,.453],0,[.024,0,.214],24,15)
  oval([-.016,1.19,.006],[.485,.293,.391],2)
  head(.078,1.489,.193,.456,.24,.222,-.38)
  limb([-.299,.533,-.09],[-.31,.19,.061],.209)
  limb([.135,.554,.132],[.197,.166,.291],.21)
  limb([-.372,1.264,.018],[-.74,.836,-.195],.157)
  limb([.34,1.29,-.101],[.739,1.017,.293],.155)
  limb([.78,1.019,.313],[.886,1.306,.405],.107)
  for(let d of [-1,1])oval([d*.237-.073,.098,.302+.15*d],[.2,.124,.242],1,[.23,0,-.03],11,7)
  meta.obstacles.push({id:'F1_art',pts:ellipse(351.29,788.04,1.28,1.51,10).map(q=>loc(...q))})
 }
 {
  const {head,limb,oval}=pose(337.85,785.11,.11,1.073)
  oval([0,.88,.047],[.515,.601,.522],0,[0,0,-.097],24,16)
  oval([0,1.274,-.033],[.472,.319,.419],2)
  head(.02,1.69,0,.448,.024,-.053,-.13)
  for(let i of [-1,1]){
   limb([.25*i,.533,0],[.294*i,.12,.069],.21)
   limb([.418*i,1.354,.021],[.887*i,1.024,.137],.163)
   oval([i*.319,.123,.117],[.206,.135,.23],1,[.162,0,0],11,8)
  }
  meta.obstacles.push({id:'F1_art',pts:ellipse(337.85,785.11,1.453,1.846,10).map(q=>loc(...q))})
 }
 for(const [u,v]of [[355.67,788.53],[321.1,780.37]]){
  const h=ground(u,v)
  post(u,v,.606,h,h+.283,0x454a48,16)
  post(u,v,.63,h+.282,h+.31,0xc9d2d8,16)
 }
}
