// Inline to keep file:// navigation offline in Chrome and Edge. No fetch or JS route fallback.
import encoded from './wasm-bytes.js'
const bytes=Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0))
const compiled=new WebAssembly.Module(bytes)
export function newCampus(){
 const api=new WebAssembly.Instance(compiled).exports
 if(api.nsu_core_version()!==0x40001)throw new Error('三维数据与空间计算模块版本不一致')
 return api
}
export const terrain=newCampus()
