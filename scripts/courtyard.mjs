import {meta,p,quad,box,loc,rect,pad,ground,post,line,g,face,PI,sin,cos,ellipse} from './mesh.mjs'
import {study} from './facades.mjs'
import {pandas} from './pandas.mjs'
import {plant} from './botany.mjs'
const panel=0xe5e4df,trim=0xc3c5be,trimDrk=0x464d51,glass=0x3c5b6a
const solid=(x,z,u,v)=>meta.obstacles.push({id:'F1',pts:rect(x,z,u,v).map(q=>loc(...q))})
// Park image 13. The end gallery can be seen through a double row of
// glazing. We open a single bay as a virtual passage. Access is unverified.
export function archedGallery(y){
 // Leave one centre cell open in the collision mesh.
 const start=765.0,width=49/11,c=6,open=start+c*width
 solid(261,755,277,open+.49);solid(261,open+width-.49,277,814)
 box(261,755,277,open+.48,y-.94,y+4.32,0xa8aaa6)
 box(261,open+width-.48,277,814,y-.94,y+4.32,0xa8aaa6)
 box(261,755,277,814,y+3.64,y+4.46,panel)
 box(260.52,755,277.27,814,y+4.36,y+4.51,trim)
 box(261,755,276.81,814,y+4.48,y+7.63,glass)
 for(const east of [1,-1]){
  const pt=(u,h,d)=>p((east===1?277:261)+d*east,u,y+h)
  const pane=(u,v,h,k,d,col)=>quad(pt(u,h,d),pt(v,h,d),pt(v,k,d),pt(u,k,d),col)
  for(let i=0;i<11;i++){
   const l=start+i*width,b=l+width,m=l+width*.5
   if(i!==c){
    pane(l,b,.22,3.68,.085,0x30393d)
    study(31,pt,l+.48,b-.48,.39,3.04,.104,[302,292],[317,292],[317,318],[302,318],1,2,0xdddfdc)
    pane(m-.065,m+.065,.28,3.54,.134,trimDrk)
    for(let t of [1.13,2.33])pane(l,b,t,t+.073,.134,trimDrk)
    for(let d of [-.15,.15])pane(m+d-.03,m+d+.03,1.04,1.51,.16,0xa89c82)
   }else{
    for(let k=0;k<4;k++){
     const a=261.13+4*k
     box(a,open+.38,a+.11,open+width-.38,y+3.56,y+3.621,0xffe9ac)
    }
   }
   pane(l,l+.49,-.54,4.32,.253,panel)
   pane(b-.48,b,-.54,4.32,.253,panel)
   for(let d of [l+.49,b-.48])quad(pt(d,-.3,.24),pt(d,-.3,.027),pt(d,3.11,.027),pt(d,3.11,.24),trim)
   for(let k=0;k<8;k++){
    const a=l+.48+(width-.96)*k/8,d=a+(width-.96)/8
    const peak=x=>3.036+.555*Math.cos(PI*(x-m)/(width-.96))
    quad(pt(a,peak(a),.25),pt(a,4.34,.25),pt(d,4.34,.25),pt(d,peak(d),.25),panel)
    quad(pt(a,peak(a),.25),pt(a,peak(a),.023),pt(d,peak(d),.025),pt(d,peak(d),.25),trim)
   }
   pane(l+.017,l+.051,.1,4.32,.26,trim)
  }
  for(let i=0;i<15;i++){
   const a=start+49*i/15,b=start+49*(i+1)/15
   study(31,pt,a,b,4.54,7.69,.027,[352,245],[369,245],[369,271],[352,271],1,2,0xe1edfc)
   pane(a-.047,a+.061,4.49,7.72,.115,trimDrk)
   for(let h of [5.47,6.84,7.47])pane(a,b,h,h+.056,.09,trimDrk)
  }
 }
 for(let i=0;i<16;i++){
  const a=765+49*i/15
  for(let k=0;k<8;k++){
   const arc=(j,v)=>p(269+8.093*cos(j*PI/8),v,y+7.66+.833*sin(j*PI/8))
   if(i<15)quad(arc(k,a),arc(k+1,a),arc(k+1,a+49/15),arc(k,a+49/15),0x739ca9)
   quad(arc(k,a-.06),arc(k+1,a-.06),arc(k+1,a+.079),arc(k,a+.079),trimDrk)
  }
 }
 // The north return is visible at right in the picture.
 box(260.51,753.93,283.21,764.93,y-.84,y+14.23,panel)
 box(260.31,753.91,283.37,765.13,y+14.23,y+14.44,trim)
 for(let l=0;l<15;l++){
  box(283.21,754,283.25,764.92,y+l*.949,y+l*.949+.026,trim)
  box(262,764.93,283.22,764.98,y+l*.949,y+l*.949+.026,trim)
 }
 for(let i=0;i<5;i++)box(283.21,755+2*i,283.26,755.05+2*i,y,y+14.31,trim)
 solid(277,755,283.19,764.92)
 pad(258,open-.62,281,open+width+.62,0xd7cebc,.11)
 return y+14.44
}
function wing(y,z,d){
 const at=(u,h,j)=>p(u,z+j*d,y+h)
 const panelAt=(a,b,h,k,l,c)=>quad(at(a,h,l),at(b,h,l),at(b,k,l),at(a,k,l),c)
 const cast=(a,b,h,k,l,c)=>box(a,Math.min(z,z+l*d),b,Math.max(z,z+l*d),h+y,k+y,c)
 // Three courses of concrete bays approaching the glazed skywalk.
 for(let i=0;i<15;i++){
  const a=210.3+6.95*i,b=a+6.95
  panelAt(a,b,-.34,14.33,.592,0x74777a)
  cast(a-.44,a+.46,-.87,14.59,1.52,panel)
  for(let j=0;j<3;j++){
   const h=j*4.58
   panelAt(a+.4,b-.4,h+.31,h+4.32,.65,0x394041)
   panelAt(a+.76,b-.77,h+.43,h+4.28,.693,glass)
   for(let k=0;k<3;k++)panelAt(a+2.1+k*1.43,a+2.17+k*1.43,h+.44,h+4.26,.701,trimDrk)
   panelAt(a+.49,b-.52,h+3.51,h+3.587,.734,trimDrk)
   cast(a,b,h-.31,h+.81,1.44,panel)
   if(j){
    panelAt(a+.37,b-.35,h+.78,h+2,1.334,0x4f5555)
    panelAt(a+.34,b-.36,h+1.948,h+2.064,1.407,0x1a2221)
    for(let k=0;k<17;k++)panelAt(a+.51+k*.352,a+.563+k*.352,h+.823,h+2.02,1.378,0x2e3334)
   }
  }
  cast(a,b,13.49,14.38,1.49,panel)
 }
 // Continuous blue curtain-wall return. Mapped by bay, with open top-hung lights.
 const first=314.57,stop=383
 cast(first-.83,first+.5,-.91,14.54,1.77,panel)
 for(let i=0;i<23;i++){
  const l=first+(stop-first)*i/23,r=first+(stop-first)*(i+1)/23
  for(let j=0;j<3;j++){
   const h=4.57*j+.22
   const tex=d<0?[[77,95],[114,113],[114,167],[77,151]]:[[705,131],[729,114],[729,179],[705,191]]
   study(31,at,l,r,h,h+4.57,1.17,...tex,2,2,j===0?0x8da5bd:i%3===0?0xd5dae0:0xc3d0dc)
   panelAt(l,r,h,h+.096,1.223,0x253441)
   panelAt(l,r,h+2.76,h+2.83,1.22,trimDrk)
   if(i%2===1&&!(i===5&&d===1)){
    const k=h+(j===0?.44:1.48),s=k+1.21
    panelAt(l+.12,r-.12,k,s,1.226,0x293543)
    const a=at(l+.12,k,2),b=at(l+.12,s,1.23),c=at(r-.12,s,1.23),e=at(r-.12,k,2)
    quad(a,b,c,e,0x739ca9)
    quad(at(l+.12,k-.051,2),a,e,at(r-.12,k-.051,2),trimDrk)
    face(a,b,at(l+.12,k,1.23),trimDrk);face(e,c,at(r-.12,k,1.23),trimDrk)
   }
   if((i===2||i===3)&&j>0&&d>0){
    panelAt(l,r,h,h+4.54,1.229,0x525251)
    for(let k=0;k<4;k++)panelAt(l,r,h+1.06*k,h+1.06*k+.04,1.249,trimDrk)
   }
  }
  panelAt(l-.057,l+.07,-.01,14.29,1.265,trimDrk)
  panelAt(l,r,13.87,14.31,1.29,trimDrk)
 }
}
export function gardenCourt(y){
 wing(y,814,-1);wing(y,755,1)
 // Flush pavers, dark aggregate edges and a continuous central lawn.
 for(let [l,r] of [[772.77,778.72],[791.63,797.59]]){
  pad(286.3,l-.31,378.2,r+.31,0x656d70,.063)
  pad(286.4,l,378.1,r,0xd2c7af,.079)
  for(let i=0;i<16;i++)line([[289.2+5.66*i,l],[289.2+5.66*i,r]],.044,0xb2aba3,.09)
 }
 for(const [a,b]of [[277.09,292.41],[376.2,383.1]])pad(a,759.6,b,808.4,0xd2c7af,.083)
 for(let v of [763.03,805.67]){
  for(let i=0;i<69;i++){
   const u=284.6+i*1.36
   if(u<288&&v<778)continue
   const [x,z]=loc(u,v)
   plant('Hedge',x,z,.91+.069*cos(i*1.514),1.071+.1*cos(i*2.87),i*.27)
   if(i%2===1){
    const [a,b]=loc(u,v+(v<780?1.38:-1.38))
    plant('Shrub',a,b,.71,.67+.093*cos(i*2.53),2.41*i)
   }
  }
 }
 for(let x of [303,325,347.3,369])for(let z of [770.15,799.44]){
  const y=ground(x,z)
  post(x,z,.099,y,y+.65,0x323831,6)
  box(x-.18,z-.19,x+.18,z+.19,y+.62,y+.94,0xffe9ac)
  box(x-.19,z-.22,x+.19,z+.22,y+.94,y+.979,0x353737)
  meta.plants.push(loc(x,z))
  ;(meta.streetLights??=[]).push(p(x,z,y+.77))
 }
 pandas()
}
