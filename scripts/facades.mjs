import {face,quad,tone,box,p,loc,ground,meta,cos,sin,PI,mix} from './mesh.mjs'
// Native photo coordinates. Only planar regions are sampled; signs and cornices remain volumetric.
import {openBuild} from './release-mode.mjs'
import {publicPanel} from './open-panel.mjs'
export function study(mat,at,X,W,y,Y,d,TL,TR,BR,BL,n=2,m=1,tint=0xffffff){
 if(openBuild)return publicPanel(mat,at,X,W,y,Y,d,tint)
 const [w,h]=[[1920,1080],[1440,1080],[1620,1080],[800,533],null,null,[1037,691],[922,519],[812,540],[843,562],[810,540],[720,540],[900,507],[900,506],[900,600],[810,540]][mat-17]
 const uv=(a,b)=>[0,1].map(k=>mix(mix(BL[k],BR[k],a),mix(TL[k],TR[k],a),b)/(k?h:w))
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
 const pts=[[i/n,j/m],[i/n,(j+1)/m],[(i+1)/n,(j+1)/m],[(i+1)/n,j/m]]
 const [a,b,c,e]=pts.map(([u,v])=>at(mix(X,W,u),mix(y,Y,v),d))
 face(a,b,c,tint,e,{mat,uv:pts.map(q=>uv(...q))})
 }
}
const red=0x792c27,pale=0xf1eee3,metal=0x8a9290
export function oldSchool(at,L,levels,H,hide){
 const storey=H/levels
 const n=Math.max(1,Math.round((L-3)/16.6)),bay=(L-2.6)/n
 const plate=(a,b,h,k,d,col)=>quad(at(a,h,d),at(a,k,d),at(b,k,d),at(b,h,d),col)
 const strip=(a,b,h,k,d,c,base=.09)=>{
 plate(a,b,h,k,d,c)
 for(const u of [a,b])quad(at(u,h,base),at(u,k,base),at(u,k,d),at(u,h,d),tone(c,.8))
 for(const f of [h,k])quad(at(a,f,base),at(b,f,base),at(b,f,d),at(a,f,d),tone(c,f===h?.65:.94))
 }
 strip(-1.76,L+1.76,H-.22,H+.07,2.14,red,-.2)
 strip(-1.76,L+1.76,H-.25,H-.21,2.21,0x572827,1.99)
 quad(at(-1.77,H-.24,-.1),at(-1.77,H-.24,2.12),at(L+1.77,H-.24,2.12),at(L+1.77,H-.24,-.1),0xdbd6c4)
 for(let t=.6;t<L;t+=3.84){
 for(let u of [t,t+.18])face(at(u,H-.25,1.92),at(u,H-.25,0),at(u,H-.62,0),0xe3e1d2)
 quad(at(t,H-.25,1.92),at(t,H-.62,0),at(t+.18,H-.62,0),at(t+.18,H-.25,1.92),pale)
 }
 strip(0,L,.72,.84,.22,red)
 for(let j=1;j<levels;j++)strip(0,L,j*storey+.36,j*storey+.48,.19,red)
 if(L<9.6)return
 for(let i=0;i<n;i++){
 const u=1.3+(i+.5)*bay
 if(hide?.(u))continue
 const count=Math.max(2,Math.min(5,Math.round(bay*.78/3.13)))
 const span=Math.min(bay*.80,3.31*count),s=span/count,left=u-.5*span
 for(let j=0;j<levels;j++){
 const low=storey*j+.87,top=(j+1)*storey-.54
 for(let k=0;k<count;k++){
 let a=left+k*s,b=a+s,v=(k+i+(j%2)*2)%4
 const l=a+.26,r=b-.26
 if(j===0&&k===0)strip(a-.11,a+.27,.73,H-.28,.225,red)
 if(!j)strip(b-.26,b+.095,.73,H-.28,.236,red)
 const A=[1093,1152,1219,1291][v],B=[1136,1201,1273,1350][v]
 const corners=j===levels-1?[[A,146-(A-1090)*.34],[B,146-(B-1090)*.34],[B,221-(B-1090)*.29],[A,221-(A-1090)*.29]]:
 j===0?[[A,453-(A-1090)*.126],[B,453-(B-1090)*.126],[B,550-(B-1090)*.05],[A,550-(A-1090)*.05]]:
 [[A,297-(A-1090)*.233],[B,297-(B-1090)*.233],[B,371-(B-1090)*.155],[A,371-(A-1090)*.155]]
 plate(l-.09,r+.09,low-.02,top+.03,.104,0x3c2722)
 study(18,at,l,r,low,top,.133,...corners,1,2)
 for(let f of [l+.13,r-.13])plate(f-.024,f+.024,low,top,.18,metal)
 if(j!==levels-1)strip(a,b,low+.54,low+.705,.244,red)
 plate(l,r,top-.35,top-.315,.163,metal)
 }
 strip(left-.1,left+span+.1,low-.14,low,.257,red)
 strip(left-.1,left+span+.1,top,top+.163,.263,red)
 }
 }
}
export function balcony(x,z,r,b,y,style){
 const [x0,x1]=[Math.min(x,r),Math.max(x,r)]
 const top=y+4.19
 box(x0,z,x1,b,top-.39,top+.03,0xe2dacc)
 box(x0-.16,z-.36,x1+.24,b+.37,top,top+.23,0x732d26)
 box(x0-.2,z-.44,x1+.29,b+.5,top+.22,top+.31,0x473d37)
 for(let X of [x0+1.28,x1-1.28])for(let Z of [z+1.4,b-1.4]){
 box(X-.63,Z-.64,X+.63,Z+.64,y-1.1,top,0x9d9a86)
 box(X-.79,Z-.8,X+.79,Z+.8,top-.89,top-.63,0x9d9a86)
 box(X-.85,Z-.86,X+.85,Z+.86,y-.9,y+.54,0x9d9a86)
 meta.plants.push(loc(X,Z))
 }
 const fx=style==='east'?x1:x0,dir=style==='east'?1:-1
 for(let i=0;i<4;i++){
 let l=fx+dir*i*.61,u=l+dir*.61
 box(Math.min(l,u),z,Math.max(l,u),b,y-1.04,y+.51-i*.133,0xc7c4bd)
 }
}
