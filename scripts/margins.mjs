import {nearTerrace} from './lake-terrace.mjs'
import {group,meta,ground,plane,use,loc,p,g,quad,face,tone,PI,cos,sin,mix,min,max} from './mesh.mjs'
// Low vegetation follows the meanders of the two observed shorelines. Occurrence
// and density are inferred from campus years/seasons, not per-plant measurements.
export function sedges(){
 let seed=12816547
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 use('W')
 let count=0
 for(let j=0;j<2;j++){
  group('Lake_grasses_'+j,0,{estimated:true})
  const bank=meta.water[j]
  const water=meta.lakeLevels[j]
  for(let i=0;i<bank.length;i++){
   const a=bank[i],b=bank[(i+1)%bank.length]
   const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)
   if(d<.04)continue
   const u=dx/d,v=dz/d
   for(let l=random()*.38;l<d;l+=.35+.5*random()){
    const x=a[0]+u*l,z=a[1]+v*l
    const cover=(.56+.28*sin(.51*x+.186*z)+.42*sin(.55*z-x*.31)+.22*sin(x+.97*z))
    if(cover<.27||random()>.84)continue
    const wet=random()>.38
    const f=(j===0?-1:1)*(wet?.43+.42*random():-.59-.42*random())
    const r=.08+.2*random(),h=(.16+random()*.29)*(wet?1.18:.8)*min(1.4,cover+.29)
    const y=wet?water-.055:plane(x-v*f,z+u*f)-.037
    const color=tone([0x78923d,0x8da442,0x4c7439,0x84a059,0xc3b058,0x53793e][Math.floor(random()*6)],.8+.33*random())
    count++
    for(let k=0;k<11;k++){
     const a=k*2.4+random(),c=cos(a),s=sin(a)
     const baseX=x-v*f+c*r*random(),baseZ=z+u*f+s*r*random()
     const height=h*(.6+.6*random()),lean=(.26+random()*.6)*height,w=.011+random()*.014
     const pt=(t,b)=>[baseX+c*lean*t*t-s*w*b,y+height*t*(1-.19*t),baseZ+s*lean*t*t+c*w*b]
     if(nearTerrace(baseX,baseZ,.46))continue
     const low=tone(color,.45),tip=tone(color,1.15)
     face(pt(0,-1),pt(0,1),pt(.59,.65),color,pt(.59,-.65),{mat:0,tints:[low,low,color,color]})
     face(pt(.59,-.65),pt(.59,.65),pt(1,0),color,null,{mat:0,tints:[color,color,tip]})
    }
   }
  }
 }
 meta.marginTufts=count
}
