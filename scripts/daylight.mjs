// Bake a soft reduction of skylight inside eaves, courts and colonnades.
// The rasterizer lives in Rust/WASM and only runs in the model builder.
// Lighting is baked to the standard linear RGB vertex colours shared by
// the standalone GLB and the browser. The viewer still casts sun shadows.
import {terrain} from '../viewer/kernel.js'
import {keys} from './surfaces.mjs'
import {createHash} from 'node:crypto'
import {readFileSync,existsSync,mkdirSync,writeFileSync} from 'node:fs'
const eligible=/^(?:[A-F][0-9]+|T|N|SIDE|W|F16_F17_shared_court|F2_terrace_furniture|Walkway_[0-9]+|Tower_furniture|Stands)$/
const openSky=new Set(['Skylight','Water','WhiteLetters'])
const samples=28,cache='work/sky-cache'
const digest=createHash('sha256').update(readFileSync('campus-core/src/daylight.rs')).update(String(samples)).digest()
export const daylightFor=name=>eligible.test(name)
function visible(pos,norm,faces,count){
 const key=createHash('sha256').update(digest)
 for(const a of [pos,norm,...faces])key.update(a)
 const file=cache+'/'+key.digest('hex')+'.bin'
 if(existsSync(file)){
  const b=readFileSync(file)
  if(b.length===pos.length/3)return b
 }
 const p=terrain.sky_positions(pos.length/3,count/3)
 new Float32Array(terrain.memory.buffer,p,pos.length).set(pos)
 new Float32Array(terrain.memory.buffer,terrain.sky_normals(),norm.length).set(norm)
 const fp=new Uint32Array(terrain.memory.buffer,terrain.sky_triangles(),count)
 let j=0
 for(const indices of faces){fp.set(indices,j);j+=indices.length}
 const ptr=terrain.sky_access(samples)
 const values=new Uint8Array(terrain.memory.buffer,ptr,pos.length/3)
 mkdirSync(cache,{recursive:true})
 writeFileSync(file,values)
 return values
}
export function exposure(m,pos,norm,col){
 const faces=[]
 let count=0
 for(const [mat,indices]of m.indices){
  if(openSky.has(keys[mat]))continue
  faces.push(Uint32Array.from(indices));count+=indices.length
 }
 if(!count)return
 const light=visible(pos,norm,faces,count),seen=new Uint8Array(pos.length/3)
 for(const [mat,idx]of m.indices){
  const kind=keys[mat]
  if(openSky.has(kind))continue
  const strength=kind==='Glass'||kind.startsWith('Nsu')?.26:kind==='Steel'?.34:.602
  for(const i of idx){
   const t=i*4
   if(seen[i])continue
   seen[i]=1
   const shade=Math.min(1,Math.max(0,(217-light[i])/194))
   for(let k=0;k<3;k++)col[t+k]=Math.round(col[t+k]*(1-strength*shade*(1-k*.048)))
  }
 }
}
