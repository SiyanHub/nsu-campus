// Construct fresh, metre-scale geometry inside a patch calibrated from a
// landmark observation. There are no pixels or crop coordinates in the GLB.
import {face,tone,mix} from './mesh.mjs'

export function publicPanel(mat,at,l,r,h,k,d,tint){
 const a=at(l,h,d),b=at(r,h,d),c=at(l,k,d)
 const width=Math.hypot(...a.map((v,i)=>b[i]-v))
 const height=Math.hypot(...a.map((v,i)=>c[i]-v))
 if(width<.002||height<.002)return
 const coord=(x,y,z)=>at(mix(l,r,x/width),mix(h,k,y/height),d+z)
 const plate=(x,u,y,v,m,col,z=0)=>{
  if(u<=x||v<=y)return
  face(coord(x,y,z),coord(x,v,z),coord(u,v,z),col,coord(u,y,z),{mat:m})
 }
 // Stone courses, glazed red gateway tiles and ribs of the clock tower.
 if(mat===26)return plate(0,width,0,height,0,tone(0xab3029,.91+.1*Math.abs(Math.cos(a[1]*26+a[2]*21))))
 if(mat===32)return plate(0,width,0,height,9,0xdedbd4)
 if(mat===19||mat===25||mat===17&&(height>4.9||width<1.1))
  return plate(0,width,0,height,mat===17?8:9,mat===17?0xd4bfaa:0xd2d0c4)
 const dorm=mat===36||mat===37
 const older=[17,18,24,27,28].includes(mat)
 const warm=tint>>>16&255
 const frame=older?0x674c42:dorm?0xb0b2a9:0x343f44
 // Glass is reflective in the viewer. The blue/grey variation remains
 // visible under unlit or studio lighting in a separate glTF application.
 const count=Math.max(1,Math.round(width/(dorm?.86:1.23)))
 const n=Math.max(1,Math.round(height/(older?3.26:3.7)))
 const pitch=width/count,story=height/n
 plate(0,width,0,height,0,frame)
 for(let i=0;i<count;i++)for(let j=0;j<n;j++){
  const x=i*pitch,y=j*story
  const seed=Math.cos(a[0]*1.7+a[1]*29+a[2]*2.9+i*.54+j*2.15)
  const col=tone(dorm?0x4b6065:older?0x466067:0x335766,(.78+.20*seed)*(.62+warm/590))
  const border=Math.min(.031,width*.045,height*.062)
  const dx=x+border,ux=x+pitch-border,dy=y+border,vy=y+story-border
  const cap=story>1.65?y+story*.74:vy
  plate(dx,ux,dy,cap,11,col,.011)
  if(vy>cap)plate(dx,ux,cap+.041,vy,11,tone(col,1.23),.011)
  if(dorm&&seed>.48)plate(dx,ux,dy,dy+.22*story,0,0x727978,.021)
 }
 if(height>.8)plate(0,width,0,.046,0,0x838c88,.034)
}
