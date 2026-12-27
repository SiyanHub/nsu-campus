// Each ground or wall class has a physical repeat distance in metres.
// The block courses below are authored as seamless material maps for this model.
import {deflateSync,crc32} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {openBuild} from './release-mode.mjs'
import {terrain} from '../viewer/kernel.js'
function paving(kind){
 const ptr=terrain.surface_map(kind)
 return png(512,512,3,new Uint8Array(terrain.memory.buffer,ptr,512*512*3))
}
function botanical(stem){
 const w=stem?128:512,h=stem?256:512
 const ptr=terrain.botanical_map(stem?1:0)
 return png(w,h,4,new Uint8Array(terrain.memory.buffer,ptr,w*h*4))
}
export function png(w,h,n,bytes) {
 const word=i=>{const a=Buffer.alloc(4);a.writeUInt32BE(i);return a}
 const chunk=(name,arr)=>{const a=Buffer.concat([Buffer.from(name),arr]);return Buffer.concat([word(arr.length),a,word(crc32(a))])}
 const header=Buffer.concat([word(w),word(h),Buffer.from([8,({1:0,3:2,4:6})[n],0,0,0])])
 const data=Buffer.alloc(h*(w*n+1))
 for(let j=0;j<h;j++)data.set(bytes.subarray(j*w*n,(j+1)*w*n),j*(w*n+1)+1)
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),chunk('IDAT',deflateSync(data,{level:5})),chunk('IEND',Buffer.alloc(0))])
}
const {max,min,abs,sin,floor}=Math
let seed=6754101
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
function limestone(){
 const h=1024,sz=h*h*3,buffer=new Uint8ClampedArray(sz),s=128,t=64
 const W=h/s,H=h/t
 let stones=Array.from({length:W*H},()=>[rnd(),rnd(),rnd(),rnd()])
 const texture=Array.from({length:97*97},rnd)
 const noise=(x,y,k)=>texture[(floor(x/k)%96)+96*(floor(y/k)%96)]-.5
 for(let y=0,i=0;y<h;y++)for(let x=0;x<h;x++){
 const ry=floor(y/t),u=(x+(ry%2?s*.5:0))%h
 const n=stones[floor(u/s)+ry*W],a=u%s,b=y%t
 const d=min(a,s-1-a,b,t-1-b),rough=rnd(),fine=rough-.5
 const f=noise(x,y,8)*16+noise(x,y,4)*20+noise(x,y,2)*26+fine*41
 const bed=d<.75+rough*.54
 const edge=d<2.2+rough?.75*(min(a,b)<3?33:-43):0
  const k=bed?165+f*.66:214+(n[0]-.5)*23+f*.71+edge*.6+sin((b+n[3]*35)*.64)*3
  const tint=bed?0:(n[1]-.5)*21
  buffer[i++]=k+tint*.48;buffer[i++]=k-10+n[2]*5;buffer[i++]=k-23-tint+n[3]*6
 }
 return png(h,h,3,new Uint8Array(buffer.buffer))
}
// One periodic base colour, +Y normal and linear ARM set per stone.
// Copy out before the next Rust allocation can grow the WASM memory.
const sets=new Map()
export function stoneMap(warm,layer){
 if(!sets.has(warm)){
  const n=1024,span=n*n*3,ptr=terrain.ashlar_texture(warm?1:0)
  const data=new Uint8Array(terrain.memory.buffer,ptr,span*3)
  sets.set(warm,[0,1,2].map(i=>png(n,n,3,data.subarray(span*i,span*(i+1)))))
 }
 return sets.get(warm)[layer]
}
export const styles={
 Campus:[],Water:[],Backdrop:[],Ground:[],
 Lawn:['leafy_grass_diff_1k.jpg',3.3],Asphalt:['asphalt_01_diff_1k.jpg',5.12],
 Pavers:['concrete_pavement_diff_1k.jpg',2.8],Plaster:['grey_plaster_diff_1k.jpg',3.9],
 Rubble:[()=>stoneMap(true,0),4.8],Granite:[()=>stoneMap(false,0),3.424],Shingle:['roof_tiles_14_diff_1k.jpg',2.95],
 Glass:[],Bark:['oak_color_1k.jpg',2.4],
 LeafOak:['oak_color.png',1],LeafAsh:['ash_color.png',1],LeafPine:['pine_color.png',1],LeafGold:['aspen_color.png',1],
 NsuCourt:['../field/high1.jpg',1],NsuClass:['../field/high8.jpg',1],NsuStone:['../field/high13.jpg',1],NsuLibrary:['../field/env3.jpg',1],Steel:[],Brass:[],
 NsuGym:['../field/drjz_2020_18_b.jpg',1],NsuA7:['../field/drjz_2020_23_b.jpg',1],
 NsuWest:['../field/drfj_2020_15_b.jpg',1],NsuPortal:['../field/drjz_2020_11_b.jpg',1],
 NsuOldHall:['../field/drjz_2020_6_b.jpg',1],NsuLawn:['../field/high20.jpg',1],
 NsuWings:['../field/park09.jpg',1],NsuHealth:['../field/park08.jpg',1],
 NsuGarden:['../field/park13.jpg',1],NsuNorth:['../field/fj16.jpg',1],
 CastStone:['concrete_floor_02_diff_1k.jpg',2.24],Setts:['pavement_05_diff_1k.jpg',3.21],RiverStone:['mossy_rock_diff_1k.jpg',1.64],NsuDorm:['../field/games24.jpg',1],NsuDorm26:['../field/games26.jpg',1],NsuHall:['../field/env4.jpg',1],Limestone:[limestone,2.2],WhiteLetters:[],
 BambooCulm:[()=>botanical(true),.47],LeafBamboo:[()=>botanical(false),1],BambooTwig:[],BananaSkin:[()=>paving(2),1],GrassPaver:[()=>paving(0),1.92],SportSurface:[()=>paving(1),1.8],RoadPaint:[],AutoWindow:[],Limewash:[],Skylight:[]
}
export const keys=Object.keys(styles)
if(openBuild)for(const key of keys)if(key.startsWith('Nsu'))styles[key]=[]
export function fileData(id){
 if(typeof id==='function')return id()
 if(openBuild&&!/^[a-z0-9_]+\.(jpg|png)$/.test(id))throw Error('Not a distributable surface '+id)
 return readFileSync('sources/surface/'+id)
}
// Assign a material at export, so the standalone GLB contains the same textured surfaces as the viewer.
export function assign(name,base,hex,nx,ny,nz){
 if(base>3||base===1||base===2)return [base,hex]
 if([{v:0xa0666c},{v:0x754750},{v:0xcd9391}].some(o=>o.v===hex))return [0,hex]
 if([0x325c70,0x487182,0x355c75,0x3c5b6a,0x739ca9].includes(hex))return [11,hex]
 if(name==='Courts_west_parking'&&hex===0xd4d6c7)return [keys.indexOf('GrassPaver'),0xfafcfc]
 // Use the neutral Rust grain for the track and the two shades of artificial
 // turf. The natural lawn material would replace both greens with one tint.
 if(name==='Stadium'&&[0x338a78,0xcf5546,0xb44937,0x78ad5b,0x57904f].includes(hex))return [keys.indexOf('SportSurface'),hex]
 if(name==='Stadium_jump'&&[0x96a997,0x8e5153].includes(hex))return [keys.indexOf('SportSurface'),hex]
 if(name==='Courts_main'&&[0x4479a8,0x4184b4,0xcc6557,0xce5449].includes(hex))return [keys.indexOf('SportSurface'),hex]
 if(name==='Neusoft_roundabout'){
  if(hex===0x82a5ba)return [9,0xd7d3c9]
  if(hex===0x749650)return [4,0xd2ff93]
  if(hex===0xfdfdf8)return [40,0xfdfbf3]
 }
 if(name.startsWith('Shore_stone_'))return [35,0xede5dc]
 if(name.startsWith('Lake_edge_'))return hex===0x877c60?[35,0xa7a776]:[35,0x796e53]
 if(name==='North_gate_lettering'&&hex===0x9d998b)return [33,0xfbfffd]
 if(name==='North_gate_lettering'&&hex===0x767368)return [33,0xd4d1c9]
 if(name==='North_gate_lettering'&&hex===0xdbd6c7)return [0,0xe8e9dc]
 if(hex===0xcdbea1)return [34,0xe9e5de]
 if(hex===0x87a348)return [4,0xdefabe]
 if(hex===0x5b984f||hex===0x639e54)return [4,hex===0x5b984f?0x71c68d:0x8ada9d]
 if(hex===0x749650)return [4,0x90d095]
 const r=(hex>>16)&255,g=(hex>>8)&255,b=hex&255,flat=abs(ny)>.97
 if((name==='A6'||name==='A7')&&[0x46404a,0x5a4e4d,0x544445].includes(hex))return [9,hex===0x46404a?0x5e5159:0x675358]
 if((name==='E2'||name==='D11'||name==='D12')&&hex===0xf5f2ea)return [0,0xf7f6ee]
 if((name==='E2'||name==='D11'||name==='D12')&&hex===0xb6ada0)return [39,0xe8e2cf]
 if(name==='A11'&&hex===0xb6ada0)return [39,0xfffdfa]
 if(name==='A11'&&[0x72827f,0x8ca19b,0x6c726a].includes(hex))return [0,hex]
 if(name==='Land'||(flat&&[0x749650,0x538852,0x5b984f,0x639e54].includes(hex)))return [4,name==='Land'?0xb6f18c:0x90d095]
 if(flat&&[0x717878,0x656d70,0x878783,0x9a9992].includes(hex))return [5,hex===0x656d70?0xb8c6d7:0xd8eeff]
 if(flat&&[0xd2c7af,0xc3bdab,0xd7cebc,0xdbcdb1,0xcdbea1,0xe6d7b5,0xd0c3a8,0xe2d9c6,0xc1c0ae,0xccc6ae].includes(hex))return [6,0xf4ffff]
 if(base===3)return [base,hex]
 if([0xc1ac8f,0xb09b7d,0xb9a387,0xc5a780,0x927557,0x907258,0xdec496,0xab8e69].includes(hex))return [8,hex===0x927557?0xbda583:hex===0xc5a780?0xfce8ce:0xd5c5ab]
 if([0xbcae99,0x958370,0x938f83,0x887d6d,0x998c75,0xa69a86,0x8e8575,0x9d9a86,0xa49582,0x9d907e,0x8c8d82,0xb6ada0,0xc2b19a,0x897962].includes(hex))return [9,hex===0x9d9a86?0xe1e3dd:hex===0x998c75?0x969796:hex===0xb6ada0?0xe8ddd1:hex===0xbcae99?0xb0b1ad:0xb2b3ac]
 if(!flat&&abs(ny)<.09&&b>r*1.25&&b>g&&r>28&&b<159&&![0x354454,0x3e4b52,0x232e36].includes(hex))return [11,hex]
 if(!flat&&abs(ny)>.4&&r<145&&b>=r&&b>48)return [10,r>110?0xe0f0ff:0x8498b5]
 if([0xcbbba2,0x9a8970,0x827766,0x9a9a8e,0x92948d,0x99978c].includes(hex))return [7,0xf4f7fe]
 return [0,hex]
}
export function xy(mat,point,nx,ny,nz){
 const [x,y,z]=point
 const t=styles[keys[mat]][1]||1
 if(mat===10||abs(ny)>.7){
 let a=x*.98229+z*.18738,b=z*.98229-x*.18738
 return mat===10&&abs(nx)>abs(nz)?[b/t,-a/t]:[a/t,b/t]
 }
 const L=Math.hypot(nx,nz)||1
 return [(x*nz-z*nx)/L/t,-y/t]
}
