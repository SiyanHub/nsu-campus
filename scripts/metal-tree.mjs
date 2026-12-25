// Sculpture: metallic folded plates, angular forks and ridged metallic leaves.
// Three camera poses, independent overhead plate and local controls in tree-geometry.json.
import {readFileSync} from 'node:fs'
import {Vector3 as V} from 'three'
import {meta,p,loc,ground,group,face,ellipse,tone} from './mesh.mjs'
const survey=JSON.parse(readFileSync('sources/tree-geometry.json','utf8'))
const [u,v]=survey.centreUV
const {sin,cos,hypot,PI,abs,min,max}=Math
const up=new V(0,1,0)
const rad=a=>new V(cos(a),0,sin(a))
const plus=(a,dir,k=1)=>a.clone().addScaledVector(dir,k)
const direction=(a,b)=>b.clone().sub(a).normalize()
const lerp=(a,b,t)=>a.clone().lerp(b,t)
const cSteel=0xf2f7fd, cGold=0xfbef91
let y
const world=X=>p(u+X.x*2,v+X.z*2,y+X.y)
function quad(A,B,C,D,col,mat=21){
 face(world(A),world(B),world(C),col,D&&world(D),{mat})
}
// A crease is shared by each pair of rods. Tapered square sections have a small
// bevel to catch highlights, even when a broad face is reflecting the lawn.
function spine(points,widths,yaw,col=cSteel,metal=21){
 const ref=rad(yaw+PI/2),corners=[[-1,-.89],[-.89,-1],[.89,-1],[1,-.89],[1,.89],[.89,1],[-.89,1],[-1,.89]]
 let row
 for(let i=0;i<points.length;i++){
  const ctr=points[i],d=direction(points[max(0,i-1)],points[min(points.length-1,i+1)])
  const norm=d.clone().cross(ref).normalize(),side=norm.clone().cross(d).normalize()
  const next=corners.map(([a,b])=>plus(plus(ctr,side,widths[i]*a),norm,widths[i]*b*.94))
  if(row)for(let j=0;j<8;j++){
   const n=(j+1)%8
   quad(row[j],row[n],next[n],next[j],tone(col,j%2?1:.85),metal)
  }
  row=next
 }
}
// A pointed leaf with a small split by the petiole, raised central fold and
// inset ridges. Its plane is fixed to its twig, independent of the viewer.
function ornament(centre,dir,axis,w,mode){
 const across=axis.clone().cross(dir).normalize()
 if(across.lengthSq()<.4)return
 const out=dir.clone().cross(across).normalize()
 const n=16,C=mode===0?0xe2b84c:mode===1?0xffed98:0xffdc78
 const edge=(j,sign)=>{
  const t=j/n
  const b=.007+Math.pow(sin(PI*t),.72)*(1.3-.88*t)
  return plus(plus(centre,dir,(t*2-1+.16*Math.exp(-18*t))*w*1.16),across,w*b*sign)
 }
 for(const sign of [-1,1]){
  let row
  const folds=mode===1?12:4
  for(let i=0;i<=n;i++){
   const t=i/n
   const A=edge(i,sign),B=edge(i,-sign)
   const section=[]
   for(let j=0;j<=folds;j++){
    const p=j/folds
    const offset=.13*(1-p)+.038*(j%2)+.10*(t-.37)**2
    section.push(plus(lerp(lerp(A,B,.5),A,p),out,w*offset))
   }
   if(row)for(let j=0;j<folds;j++)quad(row[j],section[j],section[j+1],row[j+1],j%2?C:tone(C,.94),22)
   row=section
  }
 }
 const a=plus(centre,dir,-1.36*w),b=plus(centre,dir,1.29*w)
 const yaw=Math.atan2(across.z,across.x)-Math.PI/2
 spine([plus(a,out,w*.12),plus(b,out,w*.13)],[w*.053,w*.017],yaw,cGold,22)
}
export function metalTree(){
 group('Lawn_metal_tree')
 y=ground(u,v)
 const footAngles=[1.06,3.47,5.69]
 const roots=footAngles.map((a,i)=>{
  const at=(l,h)=>plus(rad(a).multiplyScalar(l),up,h)
  const base=at(.526,-.26),A=at(.493,.17),B=at(.357,1.29),C=at(.355,1.48)
  spine([base,A,B,C,at(.424,1.76)],[.289,.264,.19,.192,.248],a+.31)
  const ring=ellipse(u+base.x*2,v+base.z*2,.747,.747,10)
  meta.obstacles.push({id:'Lawn_metal_tree',feature:'root-'+i,pts:ring.map(p=>loc(...p))})
  return C
 })
 survey.armTips.forEach(([dx,dy,dz],i)=>{
  const end=new V(dx,dy,dz),a=Math.atan2(dz,dx)
  const r=hypot(dx,dz)
  const root=roots[footAngles.map((b,k)=>[cos(b-a),k]).sort((p,q)=>q[0]-p[0])[0][1]]
  const out=rad(a),side=rad(a+PI/2)
  const inside=r<1.75,outer=r>3
  const joint=(l,h,s)=>plus(plus(out.clone().multiplyScalar(l),up,h),side,s)
  const A=lerp(root,joint(max(.36,r*.23),1.91+.12*sin(8*i),.07*cos(3*i)),.77)
  const B=joint(r*(inside?.72:.56),inside?2.72:1.88+(dy-2.66)*.39+.121*sin(a*3),.144*sin(5.31*i))
  const C=joint(inside?r*.96:r*.76,dy-(inside?1.10:outer?.46:.918),.103*cos(i*5.17))
  const topDir=direction(C,end),D=plus(end,topDir,-.304)
  spine([root,A,B,C,D],[.13,.133,.081,.062,.037],a+.021*sin(i))
  spine([D,end],[.016,.012],a,cGold,22)
  const twist=a+.48*cos(41*i)
  const look=rad(twist)
  ornament(end,topDir,plus(look,up,-.37),.164+.023*cos(1.71*i),i%3)
  for(let k=0;k<2;k++){
   const U=lerp(C,D,.37+.54*k)
   const f=plus(plus(topDir,side,k?1.32:-1.44),look,.62).normalize()
   const L=plus(U,f,.289+.054*sin(i))
   spine([U,L],[.009,.005],twist+.44,cGold,22)
   ornament(L,f,plus(out,up,.293),.108+.017*sin(4.26*i+k),0)
  }
 })
 meta.metalTree={uv:[u,v],base:y,height:5.095,ends:survey.armTips.length,estimate:true}
}
