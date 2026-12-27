// A11. Positions follow the original rotated half-metre M grid.
// The official floor plans place the west entrance between 111 and 113.
// The exact fenestration in the screened recess is inferred. The visible
// south-west corner and roof projections follow drjz_2025_21_b.
import {p,ground,face,quad,pad,loc,rect,meta,tone,inPoly} from './mesh.mjs'
import {replaceTrees} from './botany.mjs'
import {keys} from './surfaces.mjs'

const stone=0xb6ada0,metal=0x313a3c,edge=0xc3c6c0,trim=0x697079
const pane=keys.indexOf('Glass'),clearPane=keys.indexOf('Skylight')
const {sin}=Math
const joints=(a,b,n)=>Array.from({length:n+1},(_,j)=>a+(b-a)*j/n)

// One continuous branch from the existing north-south walk. Previously
// the rectangular landing stopped more than three metres short of it.
let paved=[]
export function westLibraryPlanting(){
 replaceTrees((x,z)=>paved.some(p=>inPoly(x,z,p)))
}
function paving(){
 paved=[]
 const cover=(x,z,u,v,j0)=>{
  pad(x,z,u,v,0x888884,.093)
  paved.push(rect(x-.22,z-.27,u+.24,v+.28).map(q=>loc(...q)))
  const rows=joints(z,v,Math.round((v-z)/1.17))
  for(let k=1;k<rows.length;k++){
   const dz=rows[k-1]+.007,high=rows[k]-.007
   for(let j=0;x+j*2.38<u+1.19;j++){
    const start=x+(j-(k%2)*.5)*2.38
    const a=Math.max(start,x)+.008,b=Math.min(start+2.38,u)-.008
    if(b-a>.009)pad(a,dz,b,high,tone(0xbfbdb3,1+.034*sin(j0+74*k-93*j)),.104)
   }
  }
 }
 cover(174.69,144.2,190.58,169.3,0)
 cover(166.93,151.92,174.7,161.79,7)
}
function westGlazing(block,floor){
 const z0=156.95
 const sill=ground(190.3,z0)+.104,offset=sill-floor
 const slab=(a,b,x,u,h,t,col)=>block(x,z0+a,u,z0+b,offset+h,offset+t,col)
 const at=(a,h,x)=>p(x,z0+a,sill+h)
 const glass=(l,r,x,h,t,col,mat=pane)=>face(at(l,h,x),at(r,h,x),at(r,t,x),col,at(l,t,x),{mat})
 // Keep the narrow side lights on the existing curtain wall datum and
 // align the head to the ground-floor canopy, independent of the east rise.
 const jambs=[-15.43,-12.3,-9.18,-6.03,-3.1,0,3.1,6.03,9.21,12.36,15.01]
 const rails=[-.53,1.73,3.69,5.20,7.11,8.94,10.81,12.76,14.49]
 slab(-15.45,15.05,191.13,191.58,-1.06,14.86,metal)
 for(let i=1;i<jambs.length;i++){
  const a=jambs[i-1],b=jambs[i]
  for(let j=1;j<rails.length;j++){
   if(j<=2&&a>=-6.03&&b<=6.03)continue
   glass(a+.078,b-.078,191.06,rails[j-1]+.05,rails[j]-.042,(i+2*j)%4===0?0x5b7886:0x3d5e69)
  }
  slab(a,b,190.65,191.28,-.71,-.023,0x83837d)
 }
 for(const a of jambs)slab(a-.075,a+.075,190.73,191.17,Math.abs(a)<6?3.82:.011,14.59,trim)
 for(const h of rails.slice(1)){
  const ranges=h<3.816?[[-15.43,-6.03],[6.03,15.06]]:[[-15.43,15.06]]
  for(const [a,b] of ranges)slab(a,b,190.83,191.16,h,h+.087,metal)
 }
 // Four glazed panels within the pre-existing west return. Door positions
 // on the library plan are reliable, but widths and hardware are estimates.
 // Entrance glazing uses a clear sheet over a dark recess. The regular
 // office window material would project blinds across the swinging doors.
 slab(-5.95,5.95,190.982,191.18,-.35,3.86,0x2b3636)
 for(let j=0;j<4;j++){
  const a=-5.89+2.945*j,b=a+2.945
  glass(a+.064,b-.064,190.375,.091,2.84,0x5a8792,clearPane)
  glass(a+.064,b-.064,190.375,2.90,3.74,0x62909b,clearPane)
  slab(a-.061,a+.061,190.216,191.006,.034,3.814,0x2b3031)
  slab(a,b,190.212,191.006,.046,.114,trim)
  slab(a,b,190.246,191.006,2.823,2.913,metal)
  slab(a,b,190.229,191.006,3.722,3.819,0x252f32)
 }
 slab(5.827,5.951,190.216,191.006,.034,3.814,0x2b3031)
 for(const d of [-.293,.293]){
  slab(d-.043,d+.043,190.014,190.095,.919,1.733,0xb1b7b5)
  for(const h of [.98,1.63])slab(d-.036,d+.036,190.086,190.405,h,h+.053,trim)
 }
 slab(-6.09,6.09,189.85,190.49,-.039,.054,0x959792)
 slab(-7.27,7.47,187.64,191.32,3.85,4.07,metal)
 slab(-7.35,7.56,187.5,191.36,4.07,4.16,edge)
 for(let j=0;j<10;j++)slab(-7.172+j*1.57,-7.121+j*1.57,187.51,191.16,4.16,4.194,trim)
 for(const v of [-5.72,5.86])slab(v,v+.29,187.91,190.73,3.69,3.87,metal)
 meta.obstacles.push({id:'A11',feature:'West glazing',pts:rect(190.19,150.97,191.5,162.94).map(t=>loc(...t))})
}
function sidePanes(block,floor){
 // Windows face out of the two solid west wings. The apron's clear width
 // and wall edges are unchanged. The rhythm under the trees is approximate.
 for(const [z,b] of [[102,141.5],[172,212.6]]){
  const rail=(l,r,d,e,h,t,c)=>block(175.6-e,l,175.6-d,r,h,t,c)
  const frame=(u,h,d)=>p(175.6-d,u,floor+h)
  rail(z,b,0,.252,-.33,1.789,0xa49582)
  for(let i=0;i<4;i++){
   const m=z+(b-z)*(i+.5)/4,l=m-2.87,r=m+2.87
   rail(l,r,.01,.08,2.37,15.65,metal)
   for(let j=0;j<3;j++){
    const h=2.451+j*4.56
    for(const [a,b] of [[l+.126,m-.046],[m+.046,r-.126]]){
     const at=(x,y)=>frame(x,h+y,.116)
     face(at(a,0),at(b,0),at(b,3.917),j===0?0x304c5b:0x45636e,at(a,3.917),{mat:pane})
     rail(a,b,.121,.213,h+2.902,h+2.973,metal)
    }
    rail(m-.064,m+.064,.114,.263,h,h+3.97,metal)
    rail(l-.083,r+.083,.117,.446,h-.094,h+.003,edge)
    if(j<2)rail(l,r,.107,.223,h+3.93,h+4.46,0x2b4145)
   }
  }
  // Return beside the recess. These bays line up with the floor plans
  // without inserting another doorway on the courtyard sides.
  const n=b<157?1:-1,v=n>0?b:z
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){
   const u=179.44+7.76*i,h=2.45+j*4.56
   const band=(l,r,d,a,b,c)=>block(l,v,r,v+n*d,a,b,c)
   band(u-1.42,u+1.42,.062,h,h+3.81,0x30434b)
   band(u-1.3,u+1.3,.088,h+.09,h+3.72,0x3c5b6a)
   band(u-1.39,u+1.39,.155,h+2.88,h+2.962,metal)
   band(u-1.447,u+1.447,.387,h-.088,h,edge)
  }
 }
}
export function westDoor(block,floor){
 westGlazing(block,floor)
 sidePanes(block,floor)
 paving()
}
// Low green patches west of the glazed roof appear between paler strips
// near the top edge of drjz_2025_21_b. The obscured boundaries are
// schematic and the cover is not identified to species.
export function westRoof(block,floor,R){
 const top=floor+R-.215
 const at=(u,v)=>p(u,v,top)
 for(const [u,v,r,b] of [[198.8,125,215.66,140.8],[200.2,155.3,216.4,177.3],[195.6,188.1,215.44,209.9]]){
  block(u-.21,v-.22,r+.24,b+.24,R-.417,R-.24,0x9e9b92)
  face(at(u,v),at(u,b),at(r,b),0xe6eead,at(r,v),{mat:keys.indexOf('Lawn')})
  for(const a of [u,r])block(a-.116,v-.19,a+.116,b+.15,R-.243,R-.171,0xc3bfae)
  for(const a of [v,b])block(u+.114,a-.113,r-.115,a+.113,R-.243,R-.171,0xc3bfae)
 }
}
// The south-west corner is visible beyond A10 in drjz_2025_21_b. Use
// the wall as drawn, adding the A11 locator, slots, tall paired openings
// and sloped grey flashings over the projecting stone ribs.
export function southWest(block,wall,floor,R){
 const south=215.35,ink=0x272f34
 const at=(x,h,d=.172)=>p(x,south+d,floor+h)
 const bay=(x,r,h,k,bars)=>{
  wall(x,r,.031,.113,h,k,ink)
  for(let i=0;i<bars;i++){
   const a=x+i*(r-x)/bars,b=x+(i+1)*(r-x)/bars
   const lo=h+.072,hi=k-.072
   face(at(a+.076,lo),at(b-.076,lo),at(b-.076,hi),i%2?0x264956:0x365368,at(a+.076,hi),{mat:pane})
   wall(a-.047,a+.047,.125,.224,h,k,metal)
  }
  wall(x-.08,r+.08,.023,.336,h-.074,h+.012,edge)
 }
 for(const u of [196.24,203.14])bay(u,u+1.367,9.31,14.34,1)
 for(const [x,r] of [[217.31,222.84],[233.6,239.09],[249.57,262.1],[274.12,280.38]]){
  const n=r-x>8?2:1
  for(let i=0;i<n;i++){
   const u=x+(r-x)*i/n,v=x+(r-x)*(i+1)/n
   for(let j=0;j<3;j++){
    const h=2.286+4.487*j
    bay(u+.33,v-.33,h,h+3.92,2)
    wall(u+.33,v-.33,.112,.236,h+1.291,h+1.371,metal)
    wall(u+.33,v-.33,.112,.236,h+3.257,h+3.339,metal)
    if(j>0)wall(u+.33,v-.33,.117,.176,h-.49,h-.082,0x29454e)
   }
  }
 }
 for(const [a,b] of [[241.03,248.52],[263.54,272.63]])bay(a,b,6.068,8.436,4)
 for(const [a,b] of [[209.74,216.19],[225.55,231.96],[240.95,248.61],[263.37,272.96],[282,287.76]]){
  const transom=b-a>7
  wall(a,b,-.033,1.966,transom?8.52:-.891,R-1.52,stone)
  if(transom)wall(a,b,-.028,1.966,-.891,5.937,stone)
  const roof=(x,d,h)=>at(x,R-.048-.752*d+h,d)
  quad(roof(a,0,0),roof(a,2.029,0),roof(b,2.029,0),roof(b,0,0),0x657882)
  for(const u of [a,b])face(roof(u,0,0),roof(u,2,0),roof(u,0,-1.55),0x505d64)
  for(let u=a+.16;u<b-.092;u+=1.011)quad(roof(u,0,.016),roof(u,2.028,.016),roof(u+.055,2.028,.016),roof(u+.055,0,.016),0x778a91)
  wall(a-.019,b+.019,1.947,2.044,R-1.656,R-1.574,trim)
 }
 const mark=(u,h)=>p(180.38+u,212.749,floor+R-1.996+h)
 for(const dir of [-1,1]){
  quad(mark(-1.85+dir*.93,0),mark(-1.85+dir*.181,.968),mark(-1.85,.968),mark(-1.85+dir*.583,0),ink)
 }
 const bar=(x,r,h,k)=>block(180.38+x,212.609,180.38+r,212.744,R-1.996+h,R-1.996+k,ink)
 bar(-2.374,-1.326,.308,.44)
 for(const u of [-.41,.62]){
  bar(u,u+.305,0,.966)
  bar(u-.316,u+.305,.79,.966)
 }
}
