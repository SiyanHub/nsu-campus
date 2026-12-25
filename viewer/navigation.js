import {views,vr,shotById,shotPhoto,panoFor,vrById,isSample} from './reality.js'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const fmt=i=>String(i).padStart(2,'0')
const svg=(tag,text='',attrs={})=>{let el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(let k in attrs)el.setAttribute(k,attrs[k]);el.textContent=text;return el}
export function navigatorPanel({data,launch,nearby,over,sphere,photograph,toggle,routeTo,canWalk,stroll}){
 const dialog=$('#journey'),grid=$('#views'),network=$('#sightlines'),trail=$('#trail')
 let current='T',page=0,station=42923,token=''
 const groups=[views.filter(s=>!s.aim&&!isSample(s)),views.filter(s=>s.aim),views.filter(isSample)]
 const route=groups.flat()
 const openModel=data.public
 const titles=['地面实拍','空中俯瞰','待定位样本','官方全景','连续漫步']
 const notes=[
 '点击照片直达机位。步行时也可以选「走过去」，按 WASD 随时接管。转身或离开实拍范围后可继续在模型里走。',
 '拖动环绕或滚轮拉近。飞出原图覆盖范围后仍可自由俯瞰，双击空地进入步行。',
 '这三张实拍的具体楼号还无法确定。仅手动打开时在相似区域展示，经过时不会自动出现。',
 '校方链接指向 720 云的历史全景。可按历史视线环视本地模型，或前往原站看全景照片。离线包未包含全景原片。',
 '选一条路线从起点开始。拖动可看四周，按住 Shift 加速，按 WASD 立即接管。距离按模型计算。'
 ]
 if(openModel){
  titles[0]='地面视角';titles[1]='俯瞰视角';titles[2]='同类建筑'
  notes[0]='点击模型预览进入步行。步行中可选「走过去」，随时用 WASD 接管。'
  notes[1]='拖动环绕，滚轮缩放，双击空地进入步行。'
  notes[2]='以下机位按同类建筑推测。位置、开间和外墙细节有待确认。'
 }
 const go=id=>{if(dialog.open)dialog.close();current=id;launch(id)}
 function choose(id){
  current=id
  if(!id)return
  const q=shotById(id)
  page=q?.aim?1:isSample(q)?2:0
 }
 const step=dir=>{
  const i=route.findIndex(p=>p.id===current)
  go(route[(Math.max(i,0)+dir+route.length)%route.length].id)
 }
 $('#lastSpot').onclick=()=>step(-1);$('#nextSpot').onclick=()=>step(1)
 $('#whichSpot').onclick=()=>open()
 $('#realSwitch').onclick=toggle
 $('#trailClose').onclick=()=>dialog.close()
 $('#journeys').onclick=()=>open()
 $('#panoramas').onclick=()=>open(true)
 function tabs(){
  $('nav').innerHTML=titles.map((t,i)=>'<button aria-pressed="'+(i===page)+'">'+t+'<span>'+(i===4?window.pathMap.strolls.length:groups[i]?.length??vr.stations.length)+'</span></button>').join('')
  all('#journey nav button').forEach((el,i)=>el.onclick=()=>{page=i;display()})
 }
 function display(){
  tabs()
  $('#journey h2').textContent=page===3?'全景与校园位置':page===4?'连续步行路线':openModel?'三维漫游视角':'照片对照'
  $('#journey header p').textContent=notes[page]
  grid.hidden=page===3;network.hidden=page!==3
  if(page===3){drawNetwork();return}
  grid.replaceChildren()
  if(page===4){
   for(const [i,p]of window.pathMap.strolls.entries()){
    const card=document.createElement('section')
    card.innerHTML='<button data-stroll="'+p.id+'"><img draggable="false" alt=""><div class="overprint"><span>'+fmt(i+1)+'</span><small>'+Math.round(p.total)+' m</small></div><strong>'+p.title+'</strong><p>'+p.note+'</p></button><footer><span>'+'全程三维'+'</span><button>开始步行</button></footer>'
    card.querySelector('img').src=p.modelThumb||shotPhoto(p.thumb).src
    card.querySelectorAll('button').forEach(b=>b.onclick=()=>{dialog.close();stroll(p)})
    grid.append(card)
   }
   grid.scrollTop=0;return
  }
  for(const p of groups[page]){
   const card=document.createElement('section')
   const photo=shotPhoto(p.id)
   const index=route.indexOf(p)+1
   card.innerHTML='<button data-shot="'+p.id+'" title="'+p.note+'"><img draggable="false" alt=""><div class="overprint"><span>'+fmt(index)+'</span><small>'+(p.area==='F'?'新校区':'主校区')+'</small></div><strong>'+p.title+'</strong><p>'+p.note+'</p></button><footer><span>'+p.confidence+'</span><button title="打开校方照片并放大查看">原图</button></footer>'
   if(openModel){
    const show=card.querySelector('footer button')
    show.title='打开模型图集与对照链接';show.textContent='图集'
   }
   card.classList.toggle('active',p.id===current)
   card.querySelector('img').src=photo.src
   card.querySelector('[data-shot]').onclick=()=>go(p.id)
   card.querySelector('footer button').onclick=()=>{dialog.close();photograph(p.id)}
   if(page===0&&canWalk()){
    const foot=document.createElement('button')
    foot.textContent='走过去';foot.dataset.walkTo=p.id
    foot.title='沿校园道路步行到'+p.title
    foot.onclick=()=>{dialog.close();routeTo(p)}
    card.querySelector('footer').append(foot)
   }
   grid.append(card)
  }
  grid.scrollTop=0
 }
 function open(panorama=false,ref){
  document.body.classList.remove('clear','moving')
  if(document.pointerLockElement)document.exitPointerLock()
  if(ref==='trails')page=4
  else if(panorama){page=3;station=ref||panoFor(current)?.sid||42923}
  else choose(current)
  display()
  if(!dialog.open)dialog.showModal()
 }
 const assign=s=>{station=s;drawNetwork()}
 function drawNetwork(){
  const q=vrById(station),list=[vrById(42923),...vr.stations.filter(r=>r.sid!==42923)]
  network.innerHTML='<aside></aside><section><div id="vrMap"></div><small id="vrDate"></small><h3></h3><p></p><div id="vrActions"></div></section>'
  for(const [i,s] of list.entries()){
   const b=document.createElement('button')
   b.dataset.scene=s.sid
   b.innerHTML='<span>'+fmt(i+1)+'</span>'+s.title+(s.origin?'':'<em>未定位</em>')
   b.setAttribute('aria-pressed',s===q)
   b.onclick=()=>assign(s.sid)
   network.querySelector('aside').append(b)
  }
  $('#vrDate').textContent='720 云  /  '+vr.creator+'　·　创建于 '+vr.created+'　·　页面记录更新于 '+vr.updated
  network.querySelector('h3').textContent=q.title
  network.querySelector('p').textContent=q.desc+(q.frame?' 使用 '+q.frame.controlCount+' 个地物参照点。':q.sid===42923?' 开场投影采用 '+vr.projection.picks+' 个地物参照点。':q.origin?' 依据 '+q.usable+' 条视线定向，方向差中位数为 '+q.medianDeg+'°。':'')+' 完整画面在原站打开，观看条件由平台决定。'
  $('#vrActions').innerHTML='<a class="primary" target="_blank" rel="noopener noreferrer" id="vrDirect" href="'+q.url+'">看官方全景 ↗</a>'+(q.origin?'<button id="vrSphere">360° 模型环视</button><button id="vrAir">俯瞰</button><button id="vrWalk">'+(q.frame?.height<2?'从这里步行':'到附近步行')+'</button>':'')
  if(q.origin){
   $('#vrSphere').onclick=()=>{dialog.close();sphere(q)}
   $('#vrAir').onclick=()=>{dialog.close();over(q)}
   $('#vrWalk').onclick=()=>{dialog.close();nearby(q)}
  }
  const map=svg('svg','',{viewBox:'-520 -541 990 795',role:'img','aria-label':'主校区的全景方位估计与指向关系'})
  $('#vrMap').append(map)
  function path(pts,fill,stroke,weight,close=false){
   const line=svg('path','',{d:'M'+pts.map(t=>t.join(' ')).join(' L')+(close?'Z':''),fill,stroke,'stroke-width':weight,'stroke-linejoin':'round','stroke-linecap':'round'})
   map.append(line);return line
  }
  path(data.boundaries[0],'#d7e3d0','#93ad91',2,true)
  for(const [w,p]of data.paths)if(p[0][1]<252)path(p,'none','#fefcf4',Math.max(3.1,w))
  for(const a of data.water)path(a,'#7daea7','none',0,true)
  for(const a of data.foot)if(a.pts[0][1]<254)path(a.pts,'#94a893','#849b84',1.8,true)
  const lineOfSight=new Set()
  if(q.origin){
   for(const ray of q.bearings){
    const target=vrById(ray.to)?.origin
    if(!target)continue
    const a=ray.angle*Math.PI/180
    const [x,z]=q.origin,r=Math.hypot(target[0]-x,target[1]-z)
    const end=[x+Math.sin(a)*r,z-Math.cos(a)*r]
    const line=path([q.origin,end],'none','#ad6127',3)
    line.setAttribute('stroke-dasharray','8 8')
    line.append(svg('title',ray.label+' · '+ray.angle+'°'))
    lineOfSight.add(ray.to)
   }
  }
  for(const [i,s]of list.entries()){
   if(!s.origin)continue
   const g=svg('g','',{transform:'translate('+s.origin.join(' ')+')',class:'target',role:'button',tabindex:0,'aria-label':s.title})
   const here=s===q
   if(here)g.append(svg('circle','',{r:42,fill:'#db703d40'}))
   g.append(svg('circle','',{r:here?28:23,fill:here?'#bd562b':lineOfSight.has(s.sid)?'#345347':'#718878',stroke:'#ffffff','stroke-width':3}))
   g.append(svg('text',fmt(i+1),{'text-anchor':'middle',y:8,'font-size':23,'font-weight':700,fill:'white'}))
   g.append(svg('title',s.title))
   g.onclick=()=>assign(s.sid)
   g.onkeydown=e=>{if(e.key==='Enter')g.onclick()}
   map.append(g)
  }
  map.append(svg('text','N',{x:401,y:-467,'font-size':27,fill:'#26473b','font-weight':700}))
  path([[411,-454],[400,-411],[411,-418],[422,-411]],'#345347','none',0,true)
  map.append(svg('text','校方历史场景   /   估计方向',{x:-486,y:223,'font-size':22,fill:'#54695f'}))
 }
 function status(mode,shot,focus,enabled,air,steady){
  steady=steady&&mode==='walk'
  const id=shot?.id||focus||current
  if(shotById(id))current=id
  const active=mode==='walk'||!!air?.shot
  const next=[active,current,shot?.id,enabled,mode,steady].join('|')
  if(next===token)return
  token=next
  trail.hidden=!active
  trail.classList.toggle('explore',steady)
  $('#walkJump').hidden=!steady
  $('#steady').hidden=mode!=='walk'||steady
  $('#realSwitch').hidden=openModel||steady
  document.body.classList.toggle('inPhoto',!!shot)
  const s=shotById(current)
  const where=shot?(shot.multiView?'双机位实拍':shot.arcDeg?'宽幅实拍':isSample(shot)?'待定位样本':shot.id==='A1OLD'?'历史门面':'实拍重建'):(steady?'定焦步行':mode==='walk'?'三维步行':'三维俯瞰')
  $('#whichSpot span').textContent=where+(shot?'　'+fmt(route.indexOf(s)+1)+' / '+route.length:'')
  $('#whichSpot b').textContent=shot?s.title:openModel?'选择三维视角':'选择实拍视角'
  $('#whichSpot').title=shot?shot.note:openModel?'打开三维视角 (G)':'打开实景漫游 (G)'
 }
 dialog.onkeydown=e=>e.stopPropagation()
 return {status,open,step,choose}
}
