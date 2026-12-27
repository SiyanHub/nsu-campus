// A short return beside A3 fills much of the field of view from the
// tower forecourt. Give its courses depth, including the side reveals.
// Camera-facing image planes would be conspicuous when walking past.
import {face,tone} from './mesh.mjs'
import {terrain} from '../viewer/kernel.js'
const repeat=4.8,step=repeat/20
export function raisedStone(point,width,height,key){
 const tile=(coords,tint)=>{
  const [a,b,c,d]=coords.map(([u,v,x,y,h])=>point(x,y,h))
  face(a,b,c,tint,d,{mat:8,uv:coords.map(([u,v])=>[u,v])})
 }
 for(let course=0;course*step<height;course++){
  const row=(course*7+key+Math.floor(course/20)*3)%20
  const start=course*step,stop=Math.min(height,start+step)
  if(stop-start<.018)continue
  // Stagger the bond and break up any coincident seams between repeats.
  const offset=((row*.277+course*.093+key*.017)%1)*repeat
  const edge=i=>repeat*terrain.ashlar_cut(row,i)-offset
  for(let i=-2;edge(i)<width;i++){
   const l=edge(i),r=edge(i+1)
   const a=Math.max(0,l),b=Math.min(width,r)
   if(b-a<.018)continue
   const raw=terrain.ashlar_depth(row,i),d=raw+.004*Math.sin(course*23+i*31)
   const col=tone(0xe4d9c0,.967+.056*Math.sin(i*24.514+course*1.471+key))
   const p=(x,y,depth)=>[(x+offset)/repeat,row/20+(start+step-y)/repeat,x,y,depth]
   const ring=(gap,z)=>[p(a+gap,start+gap,z),p(b-gap,start+gap,z),p(b-gap,stop-gap,z),p(a+gap,stop-gap,z)]
   const front=ring(.0057,d),back=ring(.0027,.0015)
   tile(front,col)
   for(let k=0;k<4;k++){
    const j=(k+1)%4
    tile([back[k],back[j],front[j],front[k]],tone(col,.88))
   }
  }
 }
}
