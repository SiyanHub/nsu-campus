// Guard the public release boundary as well as the geometry. The in-browser
// renderer may only use model posters and the redistributable texture set.
import {readFileSync as read,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const hash=b=>createHash('sha256').update(b).digest('hex')
const canvas=read('web/index.html','utf8'),glb=read('web/NSU.glb')
const end=20+glb.readUInt32LE(12),header=JSON.parse(glb.toString('utf8',20,end))
const meta=JSON.parse(read('web/campus.json'))
assert.equal(meta.public,true)
assert(header.materials.every(m=>!m.name.startsWith('Nsu')))
const licensed=new Set(readdirSync('sources/surface').filter(n=>/\.(png|jpg)$/.test(n)).map(n=>hash(read('sources/surface/'+n))))
const generated=new Set(['Rubble','Rubble_ARM','Rubble_Normal','Granite','Granite_ARM','Granite_Normal','Limestone','BambooCulm','LeafBamboo','BananaSkin','GrassPaver','SportSurface'])
for(const image of header.images){
 const b=header.bufferViews[image.bufferView]
 const offset=end+8+(b.byteOffset||0)
 if(generated.has(image.name)){
  assert.equal(image.mimeType,'image/png')
 }else assert(licensed.has(hash(glb.subarray(offset,offset+b.byteLength))),image.name)
}
const parsed=id=>JSON.parse(canvas.split('id="'+id+'" type="application/json">')[1].split('</script>')[0])
const photos=parsed('photoset'),s=parsed('stations'),post=name=>'data:image/jpeg;base64,'+read('sources/posters/'+name+'.jpg').toString('base64')
assert.equal(photos.length,s.scans.length)
for(const p of photos){
 assert(p.src===post(p.id),p.id)
 assert.match(p.url,/^https:\/\/(www|img|zs)\.nsu\.edu\.cn\//)
 assert(!p.stem)
}
for(const s1 of s.scans)assert(!s1.z&&!s1.file&&!s1.depthFile)
const walks=JSON.parse(canvas.split('window.pathMap=')[1].split(';window.regionInfo=')[0])
for(const q of walks.strolls)assert(q.modelThumb===post('route-'+q.id),q.id)
assert(canvas.includes('id="firstPhoto" src="'+post('start')+'"'))
assert(!/data:video\/|data:audio\/|[A-Z]:[\\/](?:Users|Program)[\\/]/i.test(canvas))
console.log('Verified '+header.images.length+' surfaces, '+photos.length+' model views, '+walks.strolls.length+' route cards and start image')
console.log('GLB SHA-256',hash(glb))
console.log('HTML SHA-256',hash(canvas))
