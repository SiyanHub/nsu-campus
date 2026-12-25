// Native decoding avoids building an ordinary JS array of millions of bytes.
// Older engines use at most one small scratch string.
export function blobBytes(text){
 if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(text)
 const stride=4*16384
 const out=new Uint8Array((text.length>>2)*3-(text.endsWith('==')?2:text.endsWith('=')?1:0))
 let offset=0
 for(let start=0;start<text.length;start+=stride){
  const x=atob(text.slice(start,start+stride))
  for(let i=0;i<x.length;i++)out[offset++]=x.charCodeAt(i)
 }
 if(offset!==out.length)throw Error('内嵌数据长度有误')
 return out
}
export function assetBytes(id){
 const el=document.getElementById(id)
 const bytes=blobBytes(el.textContent.trim())
 el.textContent=''
 return bytes
}
export async function unpack(id){
 const source=new Response(assetBytes(id))
 return new Response(source.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
