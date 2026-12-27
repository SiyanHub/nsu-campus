// Courtyard and garden details, using the campus metre grid. The placements are indicative.
import {lakeTerrace,nearTerrace} from './lake-terrace.mjs'
import {softShore,southLanterns} from './pond-edge.mjs'
import {southCourt} from './health-courtyard.mjs'
import {nearLotus} from './lotus-bed.mjs'
import {sedges} from './margins.mjs'
import {group,meta,ground,use,loc,p,g,plane,inPoly,quad,face,tone,pad,box,post,ellipse,flat,band,line,PI,cos,sin,mix,min,max} from './mesh.mjs'
let state=76433
const rng=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
function cycad(x,z,k,planter){
 const y=x===475&&(z===381||z===404)?meta.stairs.find(q=>q.id==='A4').y-.016:ground(x,z),h=y+(planter?.58:0)*k,c=0x59483d
 if(planter){
 post(x,z,.49*k,y+.02,h-.075,c,12,.77*k)
 post(x,z,.81*k,h-.094,h,c,12,.81*k)
 post(x,z,.72*k,h,h+.012,0x33271e,12)
 }
 post(x,z,.24*k,h,h+.64*k,0x5d472b,7,.19*k)
 const shades=[0x456730,0x657d35,0x284b22,0x446532,0x526e28]
 for(let j=0;j<18;j++){
 const a=j*2.39996,span=k*(.56+1.26*j/18),tilt=k*(1.12-j/23)
 const c=shades[j%5]
 function at(t,s,w){
 const d=span*t
 return p(x+d*cos(a)-s*sin(a),z+d*sin(a)+s*cos(a),h+k*.47+tilt*t+k*.85*t*(1-t)+w)
 }
 for(let i=0;i<13;i++){
 const t=i/13,u=(i+1)/13
 quad(at(t,-.016,0),at(t,.016,0),at(u,.016,0),at(u,-.016,0),0x72843b)
 if(i<2)continue
 for(let s of [-1,1]){
 const w=k*s*(.12+.3*sin(t*PI))
 face(at(t,0,0),at(t+.074,0,0),at(t+.19,w,-.081*k),tone(c,.73+.52*rng()))
 }
 }
 }
 meta.plants.push(loc(x,z))
}
function boulder(x,z,Y,r){
 const k=6+Math.floor(3*rng()),height=r*(.59+.34*rng()),col=tone(0xe6e4c5,.83+rng()*.27)
 const ring=(s,h)=>Array.from({length:k},(_,i)=>{
 const a=i*6.283/k
 return p(x+s*r*cos(a)*(.82+rng()*.38),z+s*r*sin(a)*(.84+rng()*.37),Y+height*(h+rng()*.29))
 })
 const a=ring(1,-.76),b=ring(.92,.28),m=ring(.64,.61),top=p(x-.13*r,z+.12*r,Y+height*.86)
 if(nearTerrace(x,z,r*1.3))return
 const norm=q=>{
  const nx=(q[0]-x)/r,ny=(q[1]-Y)/height*1.31,nz=(q[2]-z)/r,d=Math.hypot(nx,ny,nz)||1
  return [nx/d,ny/d,nz/d]
 }
 const paint=q=>tone(col,min(1.01,.68+.49*(q[1]-Y)/height))
 function patch(u,v,w){
  face(u,v,w,col,null,{mat:35,norm:[u,v,w].map(norm),tints:[u,v,w].map(paint)})
 }
 for(let i=0;i<k;i++){
 const j=(i+1)%k
 patch(a[i],b[i],a[j])
 patch(b[i],b[j],a[j])
 patch(b[i],m[i],b[j])
 patch(m[i],m[j],b[j])
 patch(m[i],top,m[j])
 }
}
export function details(){
 use('W')
 for(let j=0;j<2;j++){
 group('Shore_stone_'+j)
 let pts=meta.water[j]
 for(let i=0;i<pts.length;i++){
 if(j===1&&i>=7&&i<54)continue
 const a=pts[i],b=pts[(i+1)%pts.length]
 const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/.62)
 for(let k=0;k<n;k++){
 const q=k/n,x=mix(a[0],b[0],q),z=mix(a[1],b[1],q)
 const s=(j===0?-1:1)*(.29+.24*rng()),r=.43+.13*sin(i*.38)+rng()*.41
 const u=x-(b[1]-a[1])*s/d,v=z+(b[0]-a[0])*s/d
 // Two rings have opposite winding. Uneven boulders sit toward
 // the water and the smaller profiles leave openings for grass.
 const shelf=.205+.165*cos(i*.62+k*.8)
 const size=min(.76,r)*(.84+.16*sin(1.61*i+k*.91))
 boulder(u,v,Math.max(meta.lakeLevels[j]-.03,ground(u,v)-shelf),size)
 }
 }
 }
 softShore();southLanterns();sedges();lakeTerrace();use('M');lotusBorders();group('Potted_cycads')
 for(let [x,z,s]of [[834.84,309.69,.83],[834.84,324.31,.84],[802.5,466,1.07],[802.3,486,1.15],[771.4,378.8,.88],[775,413,.91],[749,380,.85],[701,385,.82],[701,405,.81],[475,381,.83],[475,404,.79],[373.5,179.65,.83],[385.14,134.6,.89]])cycad(x,z,s,true)
 for(let [x,z,s]of [[414,439,1.69],[412.9,444.2,1.65],[414.7,448,1.6],[685,313,1.65],[722,314,1.4],[742,315,1.62],[692,476,1.39],[731,470,1.36],[169.86,996.43,1.45],[188,1002,1.66],[240,1004,1.24],[400,1011,1.06],[537,269,1.15],[680,301,1.22]])cycad(x,z,s,false)
 group('Court_details')
 for(let z of [382.4,411.3,419.7]){
 const x=774,y=ground(x,z)
 box(x-.32,z-.32,x+.32,z+.32,y+.06,y+.1,0x4b4840)
 post(x,z,.27,y+.1,y+.67,0xe66028,8,.06)
 post(x,z,.184,y+.34,y+.46,0xe8e3d3,8,.14)
 }
 for(let [u,v]of [[790,453],[794,298],[147,501],[950,598],[569,164],[1280,533],[686,1035],[519,359],[524,427]]){
 const y=ground(u,v)
 flat(ellipse(u,v,.78,.78,18),0x383733,.081)
 flat(ellipse(u,v,.69,.69,18),0x645e56,.084)
 line(ellipse(u,v,.42,.42,16),.044,0x47443c,.087,true)
 }
 // Physical stone returns at the east end of A3; the two projecting fins flank a dark recess.
 for(let v of [440,444.3]){
 box(762,v,769.7,v+1.96,ground(768,442)-.4,ground(768,442)+11.13,0xb09b7d)
 box(761.78,v-.05,769.81,v+2.05,ground(768,442)+11.13,ground(768,442)+11.28,0x887d6d)
 }
 box(762,441,769.1,445,ground(768,442),ground(768,442)+10.6,0x40494a)
 for(let [x,z]of [[820,424],[862,424],[908,424],[942,424]]){
 const y=ground(885,466)+8.01
 for(let i=0;i<3;i++){
 const X=x+i*6
 if(X>942)continue
 const at=(a,b,offset)=>p(X+a,z+b,y+(b+1.64)*.155+offset)
 quad(at(0,4,.34),at(2.46,4,.34),at(2.46,8,.34),at(0,8,.34),0xd4d3c9)
 quad(at(.14,4.2,.36),at(2.32,4.2,.36),at(2.32,7.8,.36),at(.14,7.8,.36),0x64777f)
 }
 }
 use('F');group('Park_courtyard',3)
 for(let x of [496,527])pad(x-2,742,x+4,813,0xd7cebc,.071)
 pad(483,750,539,756,0xd7cebc,.074);pad(483,798,539,804,0xd7cebc,.073)
 southCourt()

}


// NSU 2020 scenery 6 and 13. Lotus extent and flowering season vary.
// Cups follow polar ribs. Shore positions are clipped to the actual model water.
function lotusBorders(){
 const water=meta.water[0],level=Math.min(...water.map(v=>plane(...v)))-.18
 const at=(x,z,r,h,a)=>p(x+r*Math.cos(a)*2,z+r*Math.sin(a)*2,level+h)
 let seed=934641
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const leaf=(x,z,r,h)=>{
  const a=random()*6.28,angle=.33*(random()-.5),bend=.048+random()*.10,wave=random()*.047
  const col=tone([0x569345,0x397638,0x73a344,0x62792a,0x518432][Math.floor(random()*5)],.87+.2*random())
  const pt=(s,i)=>{
   const t=i*6.2831/9
   return at(x,z,r*s*(1+.04*Math.sin(t*3)),h+s*(angle*Math.cos(t)+bend*s+wave*Math.sin(t*3)),a+t)
  }
  for(let j=0;j<9;j++){
   const tint=tone(col,.87+random()*.16)
   face(pt(0,0),pt(.54,j+1),pt(.54,j),tone(tint,1.16))
   quad(pt(.54,j),pt(.54,j+1),pt(1,j+1),pt(1,j),tint)
  }
  if(h>.11)post(x,z,.026,level-.08,level+h+.02,0x426433,4,.016)
 }
 const flower=(x,z)=>{
  const h=.59+random()*.34
  post(x,z,.018,level-.08,level+h+.07,0x537038,4)
  post(x,z,.052,level+h,level+h+.11,0xecbb59,7,.079)
  for(let i=0;i<15;i++){
   const a=i*2.3998,s=i/15,r=.12-.052*s,c=s>.59?0xf9c6cc:0xe991a0
   const low=at(x,z,.018,h,a),l=at(x,z,r*.69,h+.09,a-.57),v=at(x,z,r*.69,h+.09,a+.57)
   face(low,l,v,0xfee9dc)
   face(l,at(x,z,r,h+.14+.095*s,a),v,c)
  }
 }
 group('Lotus_north_lake',0,{estimated:true})
 for(let [u,v,rx,rz,num]of [[424,620,7.9,11.5,167],[427,606,7.6,15,165],[427,580,4.1,15,125],[440,562,9.4,8,96],[484,543,13,5,82],[653,501,11,6.3,94],[684,522,22,15,421],[710,537,22,16,585],[731,551,18,12,362],[744,562,16,10,251],[764,570,17,10,277],[780,579,13,11,199]]){
  for(let i=0;i<num;i++){
   const theta=random()*PI*2,offset=Math.sqrt(random())
   const x=u+Math.cos(theta)*offset*rx,z=v+Math.sin(theta)*offset*rz
   if(!inPoly(...loc(x,z),water))continue
   const h=random()>.34?(x<442&&z>574?.36+random()*.89:.1+random()*.57):.025+random()*.12
   leaf(x,z,.166+random()*.202,h)
   if(random()<.031)flower(x,z)
  }
 }
 nearLotus(level)
}
