// North wall in article_4916 (August 2026). The welcome banners are
// temporary and are not part of the model. The two thin windows and
// pink panel courses are also visible from above in the school's 2025 film.
import {face,quad,tone,box,band,flat} from './mesh.mjs'

export function tiledNorthWall(i,at,n){
 const panel=(a,b,bottom,top,d,c,mat=0)=>face(at(a,bottom,d),at(a,top,d),at(b,top,d),c,at(b,bottom,d),{mat})
 const right=(s,b,t,d,e,c)=>quad(at(s,b,d),at(s,t,d),at(s,t,e),at(s,b,e),c)
 panel(0,n,-.76,7.982,.04,0x706561)
 const narrow=i===5
 const edge=narrow?1.987:0
 const tile=(a,b)=>{
  const rows=11,cols=Math.max(1,Math.round((b-a)/1.651))
  for(let r=0;r<rows;r++)for(let j=0;j<cols;j++){
   const l=a+(b-a)*j/cols+.007,k=a+(b-a)*(j+1)/cols-.007
   const y=-.501+r*.765
   const shade=.98+.027*Math.sin(12.716*j+129.37*r+i*91.6)
   const tint=(r+3*j)%7===0?0xbb857e:0xc08b85
   panel(l,k,y+.004,y+.759,.066,tone(tint,shade))
  }
 }
 tile(edge,n-edge)
 if(narrow){
  for(const side of [-1,1]){
   const l=side<0?0:n-edge,b=l+edge
   panel(l,b,-.56,6.915,.048,0x263337)
   panel(l+.092,b-.092,.049,6.826,.052,0x36525e,11)
   for(const y of [.32,1.734,3.69,5.55,6.735])panel(l,b,y,y+.071,.078,0x222a2f)
   for(const x of [l+.047,b-.047]){
    panel(x-.041,x+.041,-.49,6.911,.077,0x252e32)
    right(x,.027,6.886,.049,.077,0x313536)
   }
   panel(l,b,6.913,7.154,.066,0xb5837c)
   panel(l,b,7.163,7.909,.066,0xb68580)
  }
 }
 panel(0,n,7.924,8.079,.075,0x424445)
 panel(0,n,8.072,8.163,.082,0xcacacc)
 panel(0,n,-.414,.466,.069,0x686561)
}
export function greenRoof(ring,top){
 // Preserve the floor outline. A white perimeter fascia and an inset lawn
 // replace the dark flat roof on just the head of the building.
 band(ring,top,top+.242,0xe6e6e2)
 const roof=[[742.87,155.36],[748.91,161.57],[748.91,177.39],[723.87,177.39],[723.87,161.66],[729.98,155.36]]
 flat(roof,0x749650,0,top+.248)
 const hatch=(x,z,d,w)=>{
  box(x,z,x+w,z+d,top+.248,top+.336,0xe6e7e3)
  box(x+.168,z+.142,x+w-.162,z+d-.135,top+.335,top+.356,0x526069)
 }
 hatch(734.47,158.64,2.814,2.59)
 hatch(734.89,162.66,1.194,1.645)
}
