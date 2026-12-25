// The canopy at A7 overlooks a staggered row of parked two-wheelers.
// Approximate bicycle and step-through frames without logos.
import {meta,p,loc,ground,quad,rect,face,cos,sin,PI} from './mesh.mjs'
import {tube} from './landmarks.mjs'
export function bicycleRow(xy,mass){
 const rubber=0x222328,chrome=0xbac4cb,frame=0x47484a
 const shades=[0x445577,0x66533f,0x293445,0x57738e,0x484543,0x313941,0x566f81,0x283353,0xb3342f,0x363d46,0x434747,0xb6beb4]
 const park=(u,v,angle,color,scooter)=>{
  const y=ground(...xy(u,v))+.121
  const at=(a,b,h)=>p(...xy(u+2*(a*cos(angle)+b*sin(angle)),v+2*(b*cos(angle)-a*sin(angle))),y+h)
  const rod=(a,b,r,c)=>tube(at(...a),at(...b),r,r,c,0,5)
  const cuboid=(a,b,c,d,h,k,col)=>{
   const q=[[a,b],[c,b],[c,d],[a,d]]
   for(let i=0;i<4;i++){
    const s=q[i],t=q[(i+1)%4]
    quad(at(...s,h),at(...s,k),at(...t,k),at(...t,h),col)
   }
   quad(at(a,b,k),at(a,d,k),at(c,d,k),at(c,b,k),col)
  }
  const R=scooter?.226:.313,W=scooter?.045:.026
  for(let b of [-.54,.54]){
   const rim=(i,a,r)=>at(a,b+r*cos(i*PI/8),R+r*sin(i*PI/8))
   for(let i=0;i<16;i++){
    quad(rim(i,-W,R),rim(i+1,-W,R),rim(i+1,W,R),rim(i,W,R),rubber)
    for(let d of [-W,W]){
     quad(rim(i,d,R),rim(i+1,d,R),rim(i+1,d,R-.037),rim(i,d,R-.037),rubber)
     quad(rim(i,d,R-.037),rim(i+1,d,R-.037),rim(i+1,d,R-.059),rim(i,d,R-.059),chrome)
     if(scooter)face(rim(i,d,R-.055),rim(i+1,d,R-.055),rim(i,d,.0),i%2?frame:0x707273)
    }
    if(!scooter&&i<8)quad(rim(i,0,R-.055),rim(i+.093,0,R-.055),rim(i+8.09,0,R-.055),rim(i+8,0,R-.055),0xa3a5a7)
   }
  }
  for(let k of [-.071,.071]){
   rod([k,-.54,R],[k,-.42,.779],.021,chrome)
   rod([k,.54,R],[k,.12,.675],.017,color)
   rod([k,.54,R],[k,0,.31],.013,frame)
  }
  rod([0,-.437,.661],[0,-.388,1.021],.031,chrome)
  rod([0,-.425,.74],[0,0,.323],.031,color)
  rod([0,0,.316],[0,.142,.854],.026,color)
  rod([-.308,-.381,1.016],[.308,-.381,1.016],.019,chrome)
  for(let d of [-1,1])rod([.199*d,-.382,1.016],[.322*d,-.382,1.016],.026,rubber)
  rod([.046,.147,.313],[.184,.17,.008],.012,rubber)
  if(scooter){
   cuboid(-.13,.029,.13,.568,.294,.654,color)
   cuboid(-.142,.016,.142,.568,.65,.759,rubber)
   cuboid(-.128,-.344,.128,.053,.216,.339,frame)
   cuboid(-.16,-.536,.16,-.366,.457,.837,color)
   cuboid(-.123,-.566,.123,-.54,.727,.808,0xf7f2d9)
   cuboid(-.129,.571,.129,.596,.49,.532,0xc0392f)
   for(let d of [-1,1]){
    rod([.157*d,-.392,.996],[.251*d,-.46,1.16],.012,chrome)
    cuboid(.26*d-.059,-.472,.26*d+.059,-.443,1.131,1.202,rubber)
   }
  }else{
   rod([0,-.426,.721],[0,.113,.691],.021,color)
   cuboid(-.087,.018,.087,.253,.838,.915,rubber)
   rod([-.126,0,.31],[.13,0,.31],.012,chrome)
   rod([0,.528,.317],[0,.435,.703],.013,frame)
   cuboid(-.074,.32,.074,.688,.693,.714,frame)
  }
 }
 for(let i=0;i<12;i++)park(16.11+i*2.48,59.29+sin(i*12.02)*.28,.13+.19*sin(i*43.273),shades[i],i%3!==1)
 mass(15.44,57.45,44.31,61.04)
 for(let i=0;i<3;i++)park(-30.9-i*1.87,59.89,.149*i,shades[7+i],false)
 mass(-35.55,57.96,-30.2,61.8)
}
