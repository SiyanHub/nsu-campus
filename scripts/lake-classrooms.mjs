// South Lake, looking south. The east end is on camera left. Dimensions in
// plan are half metres. Heights are metres relative to the existing plinth.
// See sources/lake-classrooms.json for the control views and their limits.
import {omitStairFromScatter} from './court-steps.mjs'
import {face,quad,loc,meta,tone,ground} from './mesh.mjs'
const {sin,cos,PI,min}=Math
const rock=0x9d9a86,graphite=0x656972,shadow=0x292c31,joint=0x393d43
const silver=0xd4d7d4,zinc=0x9da3a4,gunmetal=0x464a4f
const glass=[0x487182,0x355c75,0x3c5b6a,0x325c70]

// The edge of the projecting pane is a trapezoid in section. The dark
// recess at its back and the two stays remain visible at grazing angles.
export function casement(f,l,r,h,k,depth,projection){
 const at=(u,v,d=0)=>f(u,v,depth+.064+d+projection*(k-v)/(k-h))
 const pane=(a,b,c,d,e,col)=>quad(at(a,c,e),at(a,d,e),at(b,d,e),at(b,c,e),col)
 quad(f(l,h,depth),f(l,k,depth),f(r,k,depth),f(r,h,depth),0x151a1d)
 pane(l,r,h,k,0,0x739ca9)
 for(const u of [l,r]){
  const v=u===l?u+.081:u-.081
  pane(u,v,h,k,.019,silver)
  quad(at(u,h),at(u,k),at(u,k,-.09),at(u,h,-.09),joint)
  quad(at(u,h+.16,-.09),at(u,h+.19,-.09),f(u,h+.49,depth),f(u,h+.46,depth),zinc)
 }
 for(const y of [h,k-.047])pane(l+.08,r-.08,y,y+.047,.018,silver)
 quad(at(l,h),at(r,h),at(r,h,-.09),at(l,h,-.09),gunmetal)
}

// A continuous head light sits above seven repeated courses. Slim bars
// project beyond the gasket. The long sill also forms the arcade soffit.
function curtain({main,plate,fill,D},a,b,h,k,red){
 const step=(b-a)/17
 const levels=Array.from({length:8},(_,i)=>h+(k-h)*i/7.59).concat(k)
 const d=2.08
 const out=(x,z)=>red?((z===5&&[1,4,8,13,15].includes(x))||(z===1&&[5,11].includes(x))):
                       ((z===1&&[3,15].includes(x))||(z===5&&[6,11].includes(x)))
 for(let i=0;i<17;i++){
  const l=a+i*step,r=l+step
  for(let j=0;j<8;j++){
   const y=levels[j],t=levels[j+1]
   if(out(i,j))casement(main,l+.062,r-.062,y+.034,t-.034,d,.42+.08*(i%3))
   else plate(main,l,r,y,t,d,glass[(i*3+Math.floor(j/3))%4])
  }
 }
 for(let i=0;i<18;i++){
  const u=a+i*step
  plate(main,u-.102,u+.102,h,k,d+.018,shadow)
  fill(u-.071,D+d+.03,u+.071,D+d+.198,h-.04,k+.04,silver)
 }
 for(const y of levels){
  plate(main,a,b,y-.053,y+.052,d+.023,shadow)
  fill(a,D+d+.033,b,D+d+.178,y-.033,y+.033,silver)
 }
}

// The eastern bay is rounded on both buildings. The red and grey curved
// panels each have paired slit windows on two tiers, not a full glazed ring.
// Recess the glazing into the skin and return each jamb into the opening.
function drum({at,fill,L,ridge,high},edge,base,red){
 const r=red?8.11:8.72,x=L-(red?13.06:11.66),z=ridge+10.07,n=48
 const top=high+(red?1.91:1.68),paint=red?0x9f2645:0x727881
 const v=(i,h,d=0)=>at(x+(r+d)*cos(2*PI*i/n),z+(r+d)*sin(2*PI*i/n),h)
 const ring=(i,a,b,d,col)=>quad(v(i+1,a,d),v(i+1,b,d),v(i,b,d),v(i,a,d),col)
 const ledge=(i,y,d,e,col)=>quad(v(i,y,d),v(i+1,y,d),v(i+1,y,e),v(i,y,e),col)
 const jamb=(i,a,b,d,e,col)=>quad(v(i,a,d),v(i,b,d),v(i,b,e),v(i,a,e),col)
 fill(edge-.6,ridge+.51,x+.94,z,base,top-.03,graphite)
 fill(edge-1,ridge+.52,x+1.65,z,-1.31,base,gunmetal)
 for(let i=0;i<n;i++){
  const inside=-1.47
  const color=tone(paint,1+.019*sin((i>>1)*6.72))
  face(at(x,z,top),v(i,top),v(i+1,top),gunmetal)
  ledge(i,base,inside,0,shadow)
  ring(i,base,base+.103,0,joint)
  ring(i,top-.128,top,0,zinc)
  ring(i,-1.4,.35,inside,joint)
  ring(i,.35,base,inside,glass[i%4])
  ring(i,base-.18,base,inside+.032,shadow)
  jamb(i,.31,base,inside,inside+.12,zinc)
  const bay=i>=1&&i<=3||i>=8&&i<=10
  let y=base+.103
  for(const tier of [.243,.66]){
   const t=base+tier*(top-base),a=t-.39,b=t+.39
   ring(i,y,a,0,color)
   if(bay){
    ring(i,a,b,-.205,glass[i%4])
    for(const k of [a,b])ledge(i,k,-.21,0,joint)
    jamb(i,a,b,-.209,i===1||i===8?0:-.115,joint)
    if(i===3||i===10)jamb(i+1,a,b,-.207,0,joint)
    else ringBar(i+1,a,b)
   }else ring(i,a,b,0,color)
   y=b
  }
  ring(i,y,top-.128,0,color)
  const seam=base+.454*(top-base)
  ring(i,seam-.016,seam+.011,.017,tone(color,.72))
  if(i===5){
   for(const [a,b] of [[.193,.374],[.634,.699]]){
    ring(i,base+a*(top-base),base+b*(top-base),.058,red?0xbfc1bc:joint)
   }
  }
 }
 function ringBar(i,a,b){
  quad(v(i-.054,a,-.111),v(i-.054,b,-.111),v(i+.054,b,-.111),v(i+.054,a,-.111),zinc)
 }
}

// Keep the threshold at D + .239 and put the whole upper volume in front
// of it. The columns stand under the overhang within the existing footprint.
// None of the column bases or door pulls obstruct the clear approach.
function arcade({main,plate,fill,center,doorWidth,D},a,b,edge,base,sill){
 const left=center-doorWidth/2,right=center+doorWidth/2
 const panel=(l,r,h,k,d,c)=>plate(main,l,r,h,k,d,c)
 const west=a-5.56
 fill(west,D-.27,edge,D+.033,-1.78,base,shadow)
 fill(west,D-.12,edge,D+.161,-1.31,.162,joint)
 for(const [x,y,door] of [[west,left,false],[left,right,true],[right,edge,false]]){
  const count=door?6:Math.round((y-x)/1.93),d=door?.239:.174
  for(let i=0;i<count;i++){
   const l=x+(y-x)*i/count,r=x+(y-x)*(i+1)/count
   panel(l,r,.163,2.37,d,glass[i%4])
   panel(l,r,2.37,base,d,glass[(i+2)%4])
   panel(l,r,.156,.224,d+.021,zinc)
   if(door){
    panel(l+.047,r-.047,1.22,1.246,d+.023,zinc)
    for(const u of [i%2===0?r-.195:l+.16]){
     fill(u,D+d+.061,u+.043,D+d+.104,.927,1.583,silver)
     for(const t of [1.016,1.512])fill(u,D+d,u+.042,D+d+.131,t,t+.034,zinc)
    }
   }
   fill(l-.057,D+.149,l+.057,D+d+.086,.144,base,door?silver:zinc)
  }
 }
 fill(west,D+.25,edge,D+.297,2.346,2.415,zinc)
 fill(left,D+.28,right,D+.395,2.372,2.479,silver)
 fill(west,D+.12,edge,D+.38,base-.084,base+.03,gunmetal)
 fill(west-.15,D-.09,edge+.09,D+2.29,base,sill-.021,graphite)
 fill(west-.18,D+.23,edge+.12,D+2.33,base-.013,base+.054,joint)
 fill(a-.28,D+2.16,b+.33,D+2.38,sill-.091,sill-.002,zinc)
 const c0=a-.41,c2=left-1.27,c3=b+.94
 for(const x of [c0,(c0+c2)/2,c2,c3]){
  fill(x-.697,D-.25,x+.697,D+.23,-.55,base,rock)
  fill(x-.747,D-.31,x+.747,D+.28,-.76,.235,0x8e8575)
  fill(x-.763,D-.28,x+.763,D+.29,base-.136,base+.009,0x998c75)
 }
}

// The west return sits beside the wide glazing. On the face are a narrow
// full-height light and just two horizontal slots cut into the grey panels.
function westEnd({at,fill,plate,main,D,ridge,west},a,base,sill,top){
 const l=a-5.61,r=a-3.74
 const side=(v,h,d)=>at(west-d,v,h)
 const plane=2.307
 fill(west+.01,D-.93,l,D+.346,-1.25,base+.014,graphite)
 const returnEnd=ridge+5.28
 for(let j=0;j<7;j++){
  const y=base+(top-base)*j/7
  plate(side,returnEnd,D+2.27,y,y+.024,.031,gunmetal)
 }
 for(let v=returnEnd+.3;v<D+2.26;v+=4.24)plate(side,v,v+.036,base,top-.09,.034,gunmetal)

 const left=west+(l-west)*.254,right=west+(l-west)*.705
 let y=base
 for(const j of [.231,.734]){
  const h=base+(top-base)*j,k=h+.26
  fill(west,D+1.65,l,D+plane,y,h,graphite)
  fill(west,D+1.71,left,D+plane,h,k,graphite)
  fill(right,D+1.71,l,D+plane,h,k,graphite)
  plate(main,left,right,h,k,1.84,0x325c70)
  for(let i=1;i<4;i++){
   const u=left+(right-left)*i/4
   fill(u-.045,D+1.83,u+.045,D+2.04,h,k,zinc)
  }
  fill(left-.045,D+1.8,right+.045,D+plane+.09,h-.035,h+.011,zinc)
  y=k
 }
 fill(west,D+1.65,l,D+plane,y,top-.018,graphite)
 fill(r,D-.08,a,D+plane,sill-.127,top-.021,graphite)
 for(const x of [l,r])fill(x-.067,D+2.019,x+.067,D+2.36,sill-.09,top-.019,zinc)
 for(let j=0;j<7;j++){
  const h=sill+(top-sill)*j/7
  plate(main,l,r,h,h+(top-sill)/7,2.079,glass[(j+1)%4])
  fill(l,D+2.067,r,D+2.277,h-.028,h+.028,zinc)
 }
 for(let j=1;j<=6;j++){
  const h=sill+(top-sill)*j/7
  for(const [x,z] of [[west+.08,l],[r,a]])plate(main,x,z,h-.013,h+.011,plane+.029,gunmetal)
 }
 const v=ridge+.89,e=v+4.19
 fill(west-.205,v-.15,west,e+.08,base,top-.086,shadow)
 for(let k=0;k<3;k++){
  const x=v+(e-v)*k/3
  plate(side,x,x+(e-v)/3,base,top-.14,.238,glass[k])
  fill(west-.346,x-.05,west-.18,x+.056,base,top-.12,zinc)
 }
 for(let j=0;j<=6;j++){
  const h=base+(top-base-.17)*j/6
  fill(west-.304,v,west-.18,e,h-.03,h+.03,zinc)
 }
}

// Return the curtain around the exposed eastern corner, in front of the
// stone pier separating it from the drum. The uppermost light is continuous.
function eastEnd({at,fill,plate,D,ridge},b,edge,base,sill,top){
 const side=(v,h,d)=>at(edge+d,v,h)
 const rear=D-7.13
 fill(edge-.155,rear,edge+.091,D+.026,-1.22,base,shadow)
 fill(edge-.135,rear,edge+.146,D+2.288,base-.04,sill,graphite)
 fill(edge-.45,rear-1.32,edge+.74,rear,-1.25,top,rock)
 fill(b,D+.65,edge,D+2.29,base,top-.97,graphite)
 fill(b,D+.38,edge,D+1.74,top-.98,top,graphite)
 plate((x,h,d)=>at(x,D+d,h),b,edge,top-.97,top,2.12,0x487182)
 for(let i=0;i<4;i++){
  const v=rear+(D+2.21-rear)*i/4,w=v+(D+2.21-rear)/4
  for(let j=0;j<7;j++){
   const h=sill+(top-sill)*j/7
   plate(side,v,w,h,h+(top-sill)/7,.086,glass[(i+j)%4])
  }
  if(v<D-.05)plate(side,v,min(w,D),.18,base,.107,glass[(i+2)%4])
  fill(edge+.07,v-.059,edge+.254,v+.059,.13,top,zinc)
 }
 for(let j=0;j<8;j++){
  const h=sill+(top-sill)*j/7
  fill(edge+.065,rear,edge+.218,D+2.248,h-.034,h+.034,zinc)
 }
 fill(edge+.01,D+2.17,edge+.26,D+2.32,sill-.027,top+.04,silver)
}

// The two square openings in the stone spine are voids, not dark patches.
// Keep the original screen footprint even when the narrower C7 overrun
// means part of an aperture falls above the adjoining roof.
function spine({id,xy,fill,ridge,roofTop,L,cap}){
 const stone=(l,r,y,t)=>fill(l,ridge-.52,r,ridge+.5,y,t,rock)
 const margin=2.62,width=3.12
 const sill=roofTop-2.95,head=sill+width*.5
 stone(-cap,L+cap,-1.81,sill)
 stone(-cap,L+cap,head,roofTop)
 stone(-cap+margin+width,L+cap-margin-width,sill,head)
 for(const [u,dir] of [[0,-1],[L,1]]){
  const outer=u+cap*dir,inner=outer-margin*dir
  meta.obstacles.push({id,feature:'screen',pts:[[u,ridge-.52],[u,ridge+.5],[outer,ridge+.5],[outer,ridge-.52]].map(c=>loc(...xy(...c)))})
  stone(outer,inner,sill,head)
  for(const depth of [-.54,.49])fill(inner,ridge+depth,inner-dir*width,ridge+depth+.087,sill-.095,sill,0x998c75)
 }
 fill(-cap-.12,ridge-.57,L+cap+.12,ridge+.61,roofTop,roofTop+.121,0x999a9c)
}

function canopy({at,fill,D,ridge,roofTop,high},edge,red){
 const low=high+.395,peak=roofTop-(red?2.02:1.9)
 const a=red?11.02:4.16,b=edge+1.246
 const roof=(u,t,h=0)=>at(u,ridge+.47+(D-ridge+3.93)*t,peak+(low-peak)*t+h)
 const strip=(l,r,h,c)=>quad(roof(l,0,h),roof(r,0,h),roof(r,1,h),roof(l,1,h),c)
 strip(a,b,-.253,0x343536)
 quad(roof(a,1,-.254),roof(b,1,-.254),roof(b,1),roof(a,1),joint)
 quad(roof(a,1,-.07),roof(b,1,-.07),roof(b,1,.032),roof(a,1,.032),0x838689)
 for(const x of [a,b])quad(roof(x,0),roof(x,1),roof(x,1,-.255),roof(x,0,-.255),gunmetal)
 const n=Math.round((b-a)/1.244)
 for(let i=0;i<n;i++){
  const l=a+(b-a)*i/n,r=a+(b-a)*(i+1)/n,t=(i+.5)/n
  const light=red&&(t<.145||t>.26&&t<.331||t>.79&&t<.92)
  strip(l,r,0,tone(light?0x939596:red?0x5e5c5b:0x777675,.962+.054*sin(i*7.37)))
  strip(l,l+.057,.032,light?0xb2b1ab:0x93928d)
 }
 // The wedge is closed along both returns. Otherwise a viewer walking in
 // from either lane can see daylight straight through the roof.
 const slope=(v)=>peak+(low-peak)*(v-ridge-.47)/(D-ridge+3.93)-.217
 const rear=ridge+.51,front=D+1.83
 for(const x of [a+.148,edge-.12]){
  quad(at(x,rear,high-.052),at(x,rear,slope(rear)),at(x,front,slope(front)),at(x,front,high-.052),joint)
 }
 fill(a-.19,ridge+.5,edge+.06,ridge+.96,peak-.182,peak+.071,gunmetal)
 fill(a-.048,ridge+.52,edge,D+1.746,high-.021,high+.071,joint)
}


// Four separate stone portals, half-landings and paired exterior flights.
// Local z runs south from the north edge here. Estimate the foot of each
// pier on the terrain, not on the distant approach path or the slope.
function westernStair({id,at,xy,D,fill,y}){
 const f=(l,a,r,b,h,k,c)=>fill(l,D-a,r,D-b,h,k,c)
 const atGrade=(u,z)=>ground(...xy(u,D-z))-y
 const guard=(feature,x,z,r,b)=>meta.obstacles.push({id,feature,estimated:true,
  pts:[[x,z],[r,z],[r,b],[x,b]].map(([u,t])=>loc(...xy(u,D-t)))})
 const west=-14.38,east=-2.47,thick=.73,front=23.38,rear=31.32,head=11.29
 guard('west-stair',west-thick,front,east+thick,rear)
 // C7_SW already clears this corner after the first planting pass. Keep
 // the unrelated scatter sequence stable. The final clearance test and
 // pedestrian collisions still see the real stair outline.
 omitStairFromScatter(meta.obstacles.at(-1))
 const low=Math.min(...[west,east].flatMap(u=>[front,rear].map(v=>atGrade(u,v))))-.51
 const portal=1.42
 for(let i=0;i<4;i++){
  const u=west+i*(east-west)/3
  f(u-thick,front,u+thick,front+portal,low,head,rock)
  f(u-thick,rear-portal,u+thick,rear,low,head,rock)
  f(u-thick,front+portal,u+thick,rear-portal,head-.68,head,rock)
  f(u-thick-.056,front-.04,u+thick+.056,rear+.04,head,head+.068,0x998c75)
 }
 const start=atGrade(east,front)+.12,rise=(7.96-start)/4
 const c=east-1.96,b=west+1.86
 const a=front+portal+.038,r=rear-portal-.038,w=(r-a)*.5-.137
 function bar(x,z,h,v,k,t){
  const p=(u,d)=>at(u,D-z,d)
  quad(p(x,h),p(x,h+t),p(v,k+t),p(v,k),t>.09?zinc:gunmetal)
 }
 for(let j=0;j<4;j++){
  const back=j%2===1,z=back?r-w:a
  const x=back?b:c,x1=back?c:b
  const run=(x1-x)/12,h=start+j*rise,k=h+rise
  for(let i=0;i<12;i++){
   const v=h+rise*i/12,l=x+i*run
   f(l,z,l+run,z+w,v-.11,v+rise/12,0x858789)
   f(l,z,l+run*.106,z+w,v+rise/12-.033,v+rise/12+.006,0xadb1af)
   if(i%3===0)for(const t of [z+.063,z+w-.12])f(l,t,l+.083,t+.073,v+.017,v+1.12,gunmetal)
  }
  for(const t of [z-.016,z+w+.016]){
   bar(x,t,h-.24,x1,k-.24,.315)
   for(const m of [.44,.76,1.092])bar(x,t,h+m,x1,k+m,.047)
  }
  const l=back?c:west-thick,r0=back?.09:b
  if(back){
   // Return the upper two landings into the recessed shadow of the wall.
   const p=a+.42,q=r-.38
   f(-.046,p,.01,q,k,k+2.58,shadow)
   for(const x of [p+.08,(p+q)/2,q-.08])f(-.115,x-.056,-.044,x+.056,k,k+2.49,zinc)
   f(-.096,p,-.04,q,k+2.48,k+2.554,zinc)
  }
  f(l,a,r0,r,k-.224,k,0x99978c)
  f(l,a,r0,r,k-.264,k-.116,zinc)
  for(const z0 of [a,r]){
   for(const u of [l+.048,(l+r0)/2,r0-.126])f(u,z0-.051,u+.074,z0+.063,k,k+1.072,gunmetal)
   for(const t of [.46,.758,1.08])f(l,z0-.042,r0,z0+.042,k+t,k+t+.038,gunmetal)
  }
  if(!back){
   for(let i=0;i<4;i++)f(l,a+(r-a)*i/4,l+.074,a+(r-a)*i/4+.066,k,k+1.08,gunmetal)
   for(const t of [.46,.758,1.08])f(l,a,l+.082,r,k+t,k+t+.04,gunmetal)
  }
 }
 // Two long slots in the coping wall facing the lake. Its back edge stays
 // clear of the facade. Its front edge follows the building side of path 50.
 const x=-5.61,x1=39.35,z=-1.441,z1=-.568
 const h=atGrade((x+x1)/2,z)+2.04,slot=h-.72
 f(x,z,x1,z1,low,slot,rock)
 for(const [l,v] of [[x,x+1.63],[x+11.28,x1-11.54],[x1-1.69,x1]])f(l,z,v,z1,slot,h-.38,rock)
 f(x,z,x1,z1,h-.38,h,rock)
 f(x-.054,z-.048,x1+.054,z1+.049,h,h+.058,0x998c75)
 guard('lake-wall',x-.054,z-.048,x1+.054,z1+.049)
}

// Keep the partly hidden rear storeys independent of the measured lake face.
// The roof height used by the building index is this same ridge plus its cap.
export const lakeRidge=id=>id==='C7'?18.32:18.65
export function lakeClassrooms(s){
 const {id,D,ridge,fill}=s,red=id==='C7'
 const [a,b,base,sill,low]=red?[26.34,69.38,3.31,4.29,12.52]:[20.04,63.13,3.49,4.55,13.13]
 const edge=b+2.52,top=low-.229,west=red?10.827:4.13
 const high=low-.395
 spine(s)
 // Dark backing stops behind the face and behind both glazed returns.
 fill(0,ridge+.501,edge-.034,D-.21,-1.59,base,gunmetal)
 fill(-.04,ridge+.591,west+.01,D-.13,base-.022,base+.075,graphite)
 fill(west,ridge+.531,edge-.044,D+1.72,base,top-.164,graphite)
 arcade(s,a,b,edge,base,sill)
 curtain(s,a,b,sill,top,red)
 westEnd({...s,west},a,base,sill,top)
 if(red)westernStair(s)
 eastEnd(s,b,edge,base,sill,top)
 drum({...s,high},edge,base,red)
 canopy({...s,high},edge,red)
}
