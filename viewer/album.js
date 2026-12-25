import {panoFor,shotById} from './reality.js'
const sel=q=>document.querySelector(q)
export function photoAlbum(leave){
 const el=sel('#album'),photo=sel('#photoImage'),list=JSON.parse(sel('#photoset').textContent)
 let cur=0,s=1,move=null,dx=0,dy=0
 const rail=sel('#previews')
 for(const [i,p] of list.entries()){
 const b=document.createElement('button'),im=document.createElement('img')
 im.src=p.src;im.alt=p.title;b.title=p.title;b.append(im);rail.append(b);b.onclick=()=>show(i)
 }
 const transform=()=>{
 photo.style.transform='translate('+dx+'px,'+dy+'px) scale('+s+')'
 photo.style.cursor=s>1?'grab':'zoom-in'
 }
 function show(index){
 cur=(index+list.length)%list.length
 const {title,src,url,id}=list[cur]
 dx=dy=0;s=1;move=null;transform()
 sel('#photoStage header div').textContent='成都东软学院　/　'+(id.startsWith('F')?'新校区':'主校区')
 photo.src=src;photo.alt=title
 sel('#photoTitle').textContent=String(cur+1).padStart(2,'0')+'  /  '+list.length+'　'+title
 const p=shotById(id),v=panoFor(id)
 sel('#photoLine').textContent=(window.campusData.public?'三维模型':p.confidence==='同类建筑'?'同类样本':'历史照片')+' · '+p.confidence+'　'
 sel('#vr').href=v.url
 sel('#vr').textContent=(id.startsWith('F')?'主校区历史全景':'VR · '+v.title)+' ↗'
 sel('#goPhoto').lastChild.textContent=p.aim?'进入俯瞰视角':window.campusData.public?'进入步行':'进入实景步行'
 sel('#credit').href=url
 for(const [i,b] of [...rail.children].entries())b.setAttribute('aria-pressed',String(i===cur))
 rail.children[cur].scrollIntoView({behavior:'instant',block:'nearest',inline:'nearest'})
 }
 function zoom(value){s=Math.min(4,Math.max(1,value));if(s===1)dx=dy=0;transform()}
 photo.onwheel=e=>{e.preventDefault();zoom(s*Math.exp(-e.deltaY*.0014))}
 photo.onpointerdown=e=>{move={x:e.clientX-dx,y:e.clientY-dy,a:e.clientX,b:e.clientY};photo.setPointerCapture(e.pointerId)}
 photo.onpointermove=e=>{
 if(!move||s<=1)return
 const clamp=(n,v)=>Math.min(v,Math.max(-v,n))
 dx=clamp(e.clientX-move.x,(s-1)*photo.clientWidth*.5);dy=clamp(e.clientY-move.y,(s-1)*photo.clientHeight*.5)
 transform()
 }
 photo.onpointerup=e=>{if(move&&Math.hypot(e.clientX-move.a,e.clientY-move.b)<4)zoom(s===1?1.85:1);move=null}
 photo.onpointercancel=()=>move=null
 sel('#photoPrev').onclick=()=>show(cur-1);sel('#photoNext').onclick=()=>show(cur+1)
 sel('#photoClose').onclick=()=>el.close()
 sel('#goPhoto').onclick=()=>{el.close();leave(list[cur].id)}
 el.onkeydown=e=>{
 e.stopPropagation()
 if(e.key==='ArrowLeft')show(cur-1)
 if(e.key==='ArrowRight')show(cur+1)
 }
 return id=>{
 if(document.pointerLockElement)document.exitPointerLock()
 el.showModal();show(Math.max(0,list.findIndex(q=>q.id===id)))
 }
}
