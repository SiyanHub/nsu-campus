// Small-scale studies from drjz_2020_1 and the historical A7 view.
// Parked objects are not surveyed. Avoid the through street in front of the tower.
import {meta,use,loc,g,p,box,post,ground,pad,quad,line,tone,group,PI,cos,sin} from './mesh.mjs'
import {tube} from './landmarks.mjs'
import {car} from './vehicles.mjs'
export function plaza(title){
 use('M')
 group('Tower_furniture',0,{estimated:true})
 const y=ground(824,397)
 // West-facing walkway. The motto can also be read on the north stone screen.
 const a=397.24,b=423.52,x=817.45
 box(x,a,x+.101,b,y+3.989,y+5.517,0xc91833)
 box(x-.007,a,x+.059,b,y+5.493,y+5.541,0xe83b43)
 box(x-.009,a,x+.092,b,y+3.953,y+4.007,0x9f1f21)
 title('精勤博学  学以致用',x-.064,(a+b)/2,y+4.219,2.357,-90,0xfffbf0)
 for(let k=0;k<6;k++){
  const v=a+.45+k*(b-a-.8)/5
  box(x-.1,v,x+.603,v+.076,y+5.504,y+5.72,0x424643)
  box(x-.41,v-.17,x-.038,v+.22,y+5.57,y+5.66,0x585d56)
  box(x-.415,v-.148,x-.284,v+.184,y+5.534,y+5.573,0xffe9ac)
 }
 // Four red cones mark the foot of the arcade. Collision radii are retained.
 for(let i=0;i<4;i++){
  // Leave the level landing and the centre of the stair entirely clear.
  const u=786.65-.06*i,v=[434.61,431.86,418.73,415.78][i]
  const h=ground(u,v)+.066
  box(u-.383,v-.383,u+.383,v+.383,h,h+.061,0x202828)
  post(u,v,.341,h+.058,h+.819,0xd94323,10,.057)
  post(u,v,.248,h+.32,h+.461,0xffede1,10,.197)
  post(u,v,.125,h+.645,h+.709,0xffd7a4,10,.102)
  meta.plants.push(loc(u,v))
 }
 // Faded bay edges, a cast-iron circular inspection cover and a squared drain.
 for(let v of [431.51,437.31,443.11])line([[773.79,v],[784.73,v]],.136,0xdecc92,.075)
 line([[784.73,437.31],[784.73,465.47]],.126,0xd6bf81,.077)
 for(let [x,z]of [[789.2,439.44],[803,412.2],[791,473],[646,527],[601,108.6]]){
  const y=ground(x,z)
  post(x,z,.726,y+.06,y+.076,0x67685f,19)
  post(x,z,.638,y+.071,y+.078,0x393f39,20)
  post(x,z,.591,y+.075,y+.08,0x71736c,20)
  for(let i=-3;i<=3;i++){
   let f=Math.sqrt(.51**2-(i*.125)**2)
   line([[x-f,z+i*.125],[x+f,z+i*.125]],.059,0x545653,.084)
  }
 }
 // Three unobstructed parking bays in the actual photograph. Keep number
 // plates blank and model no pedestrians.
 car(779.35,434.19,-.02,0xbbbcb2,true,1.101)
 car(775.64,456.11,.01,0x325063,false,1.01)
 car(816.3,403.16,Math.PI-.009,0x747373,false,1.054)
}
