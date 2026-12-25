// Ground positions use the same X/Z axes and the exact same collision function
// as the walking controller. Nothing in this map requires a live tile service.
import {views,shotPhoto,vr,isSample} from './reality.js'
const {PI,sin,cos,atan2,hypot,min,max,round}=Math,rad=PI/180
const cap=(v,a,b)=>max(a,min(b,v)),bearing=a=>(a/rad%360+360)%360
const deg=a=>String(round(bearing(a))%360).padStart(3,'0')+'°'
const sym=(d)=>'<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+d+'"/></svg>'
export function launchMap({data,blocked,status,go,sphere,stroll,revisit,route,flight}){
 const root=document.createElement('dialog')
 root.id='walkMap';root.setAttribute('aria-label','选起点和朝向')
 root.innerHTML=`<header>
 <h2>地图选点步行</h2>
 <div class="banks" role="group" aria-label="校园范围"><button data-c="0">主校区</button><button data-c="1">新校区</button><button data-c="2">两区</button></div>
 <button id="mpClose" title="关闭地图 (Esc)" aria-label="关闭地图">${sym('M6 6l12 12M18 6 6 18')}</button></header>
 <div class="mpViewer">
 <section class="sheet">
  <canvas id="pickCanvas" tabindex="0" aria-label="点击地面设置起点，从起点向外拖动定朝向，滚轮缩放，右键拖动平移"></canvas>
  <div class="mapCompass">北<i></i></div>
  <section class="zoomSet"><button id="mpHere" title="回到当前位置" aria-label="回到当前位置">${sym('M12 2v4M12 18v4M2 12h4M18 12h4M12 5a7 7 0 1 0 .01 0M12 10a2 2 0 1 0 .01 0')}</button><button id="mpIn" aria-label="放大">+</button><button id="mpOut" aria-label="缩小">−</button></section>
  <output id="mpScale"></output>
  <div id="mpAlert" role="status" hidden></div>
 </section>
 <aside>
 <nav aria-label="地图标注"></nav>
 <select aria-label="选择机位或漫步路线" id="mpList"></select>
 <div class="mpInfo">
 <section id="mpImage"><img alt=""><span></span></section>
 <div id="mpType"></div><h3 id="mpTitle"></h3><p id="mpText"></p>
 <section id="mpAim"><label for="mpBearing">面朝方向 <output></output></label><input id="mpBearing" aria-label="步行朝向" type="range" min="0" max="359" step="1"><div><i>北</i><i>东</i><i>南</i><i>西</i><i>北</i></div></section>
 <div id="mpCoords"></div>
 </div>
 <button id="mpGo"></button>
 <button id="mpSecond"></button>
 <a id="mpExternal" target="_blank" rel="noopener">看校方链接的原全景 ↗</a>
 </aside></div>
 <footer><span>左键定起点，向外拖动定朝向</span><span>右键拖动平移　·　滚轮缩放　·　M 收起</span><span>米制模型　·　可通行范围为估计</span></footer>`
 document.body.append(root)
 const el=s=>root.querySelector(s)
 const map=el('#pickCanvas'),ctx=map.getContext('2d'),list=el('#mpList'),scale=el('#mpScale')
 const goBtn=el('#mpGo'),alt=el('#mpSecond'),external=el('#mpExternal'),aim=el('#mpBearing'),alert=el('#mpAlert')
 const buildings=data.items.filter(s=>s.size),walks=window.pathMap
 const getPhoto=s=>({id:s.id,x:s.x,z:s.zWorld,a:s.a,p:s.p,name:s.title,shot:s})
 const getVR=s=>{
  let top=+s.sid===42923,pt=top?vr.projection.ground:s.origin
  return {id:s.sid,x:pt[0],z:pt[1],a:rad*(top?vr.projection.screenBearing:s.frame?.heading??s.heading??0),name:s.title,station:s}
 }
 const types=['选点','地面','航拍','全景','路线']
 const colors=['#185341','#176a56','#9f4c27','#545692','#a65727']
 const choices=[[],views.filter(q=>!q.aim).map(getPhoto),views.filter(q=>q.aim).map(getPhoto),vr.stations.map(getVR),
 walks.strolls.map(q=>({id:q.id,x:q.points[0][0],z:q.points[0][1],a:q.angle,name:q.title,track:q}))]
 const pinIn=(c,q)=>c===2||(c===0?q.z<300:q.z>=300)
 const inView=(x,z)=>x>-32&&z>-30&&x<W+32&&z<H+32
 const pointsFor=c=>choices[c].filter(q=>pinIn(bank,q))
 const palettes=types.map((s,k)=>{
   const b=document.createElement('button');b.textContent=s;b.dataset.layer=k
   b.onclick=()=>change(k);el('nav').append(b);return b
 })
 let W=1,H=1,bank=0,layer=0,selection,press=null,hover=null,notice=0,anchor,task=0
 let mx=0,mz=0,ppm=1,pins=[]
 const px=(x,z)=>[W*.5+(x-mx)*ppm,H*.5+(z-mz)*ppm]
 const world=(x,z)=>[mx+(x-W*.5)/ppm,mz+(z-H*.5)/ppm]
 function resize(fit=true){
  if(!root.open)return
  const box=map.getBoundingClientRect(),dpr=min(2,devicePixelRatio||1)
  W=box.width;H=box.height
  map.width=round(W*dpr);map.height=round(H*dpr)
  ctx.setTransform(dpr,0,0,dpr,0,0)
  if(fit)fitBank()
  draw()
 }
 function fitBank(){
  const pts=bank===2?data.boundaries.flat():data.boundaries[bank]
  const xa=pts.map(p=>p[0]),za=pts.map(p=>p[1]),l=min(...xa),r=max(...xa),t=min(...za),b=max(...za)
  mx=(l+r)/2;mz=(t+b)/2;ppm=min((W-54)/(r-l),(H-56)/(b-t))
 }
 function zoom(k,x=W/2,z=H/2){
  const [a,b]=world(x,z)
  ppm=cap(ppm*k,.15,16)
  const [c,d]=world(x,z)
  mx+=a-c;mz+=b-d;request()
 }
 function circle(x,y,r,fill,stroke,width=1){
  ctx.beginPath();ctx.arc(x,y,r,0,2*PI)
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
 }
 function line(pts,color,w=1,closed=false,fill=''){
  ctx.beginPath()
  for(const pt of pts)ctx.lineTo(...px(...pt))
  if(closed)ctx.closePath()
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(w){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()}
 }
 function txt(str,x,y,color,weight=600,sz=11,bg='#fffdf3'){
  ctx.fillStyle=color;ctx.font=weight+' '+sz+'px "Microsoft YaHei UI", sans-serif'
  if(bg){ctx.strokeStyle=bg;ctx.lineWidth=3.5;ctx.strokeText(str,x,y)}
  ctx.fillText(str,x,y)
 }
 function gridPoint(area,i,j){
  const {x,z,u,v,k,a}=data.grid[area],s=sin(a*rad),c=cos(a*rad)
  return [x+k*((i-u)*c-(j-v)*s),z+k*((i-u)*s+(j-v)*c)]
 }
 // The same lane and court dimensions as scripts/site.mjs, in half metres.
 function sports(){
  const arc=(r,span)=>Array.from({length:82},(_,i)=>{
   const theta=PI*((i%41)/40+(i<41?1:0))
   return gridPoint('M',1414+r*cos(theta),979+(i<41?-span:span)+r*sin(theta))
  })
  const field=(pts,stroke,fill,width=.94)=>line(pts.map(([u,v])=>gridPoint('M',1414+u,979+v)),stroke,width,true,fill)
  line(arc(109,84.39),'#699e82',.81,true,'#85b398')
  line(arc(94,84.39),'#c3886c',.6,true,'#cb896e')
  line(arc(73,84.39),'#faebce',.8,true,'#87b180')
  field([[-68,-105],[68,-105],[68,105],[-68,105]],'#f3f3df')
  field([[-68,0],[68,0]],'#f3f3df')
  line(arc(18.3,0),'#f3f3df',.84,true)
  for(const area of ['M','F']){
   const loc=area==='M'?[...[336,404,470,539,605,676,743,838,908].map(z=>[110,z]),...[424,488,553].map(z=>[1502,z]),[1236,942],[1236,1006]]:[[650,641],[688,641],[986,809],[986,875],[664,571,true]]
   for(const [u,v,rot]of loc){
    const P=(a,b)=>rot?gridPoint(area,u+b,v-a):gridPoint(area,u+a,v+b)
    const corners=(w,d)=>[P(-w,-d),P(w,-d),P(w,d),P(-w,d)]
    line(corners(19,32),'#faf8eb',.72,true,area==='F'?'#c59374':'#81a8af')
    line(corners(15,28),'#fbf7dd',.58,true,area==='F'?'#69a28c':'#81a8af')
    line([P(-15,0),P(15,0)],'#f8f0dc',.6)
   }
  }
  const pt=(u,v)=>gridPoint('F',u,v)
  for(let i=1;i<8;i++)line([pt(354,580+5.56*i),pt(459,580+5.56*i)],'#ddf5eb',.69)
 }
 function draw(){
  if(!root.open||!selection)return
  ctx.clearRect(0,0,W,H)
  ctx.lineCap=ctx.lineJoin='round';ctx.textAlign='center';ctx.textBaseline='middle'
  // Buildings are laid out by the model footprints, never by label bounds.
  ctx.fillStyle='#e9eddf';ctx.fillRect(0,0,W,H)
  let [x0,z0]=world(0,0),[x1,z1]=world(W,H)
  const step=[5,10,20,25,50,100,200,500].find(v=>v*ppm>63)||500
  for(let x=Math.floor(x0/step)*step;x<x1;x+=step)line([[x,z0],[x,z1]],'#d7dfd4',.65)
  for(let z=Math.floor(z0/step)*step;z<z1;z+=step)line([[x0,z],[x1,z]],'#d7dfd4',.65)
  for(const p of data.exterior||[])line(p,'#b6bca9',.47,true,'#d9dbce')
  for(const p of data.boundaries)line(p,'#9aaf96',1,true,'#cddfbb')
  for(const [w,p]of data.paths)line(p,w>7?'#b7beb6':'#d2d1c4',max(.72,w*ppm)+.9)
  for(const [w,p]of data.paths)line(p,w>7?'#f7f4e9':'#fffbee',max(.72,w*ppm))
  for(const p of data.water)line(p,'#77aaa2',.91,true,'#8ec7c1')
  sports()
  for(const p of data.plants){
   const [x,z]=px(...p)
   if(inView(x,z))circle(x,z,min(8,max(.7,1.5*ppm)),'#4e895943')
  }
  ctx.save();ctx.translate(max(1,ppm*.95),max(1,ppm*1.7))
  for(const q of data.foot)line(q.pts,'',0,true,'#657a6357')
  ctx.restore()
  for(const q of data.foot)line(q.pts,'#958a73',.87,true,'#f1e4c6')
  for(const p of data.sharedCourt?.outlines||[]){
   const {x,z,u,v,k,a}=data.grid.F,s=sin(a*rad),c=cos(a*rad)
   line(p.map(([i,j])=>[x+k*((i-u)*c-(j-v)*s),z+k*((i-u)*s+(j-v)*c)]),'#918677',1,true,'#f7eee0')
  }
  if(ppm>.486){
   for(const q of buildings){
    const [x,z]=px(q.x,q.z);if(!inView(x,z))continue
    txt(q.id,x,z,'#5e5645',600,cap(ppm*13,9,14),'#fff7e4d9')
   }
   for(const q of data.items.filter(t=>!t.size)){
    const [x,z]=px(q.x,q.z)
    if(!inView(x,z))continue
    txt(q.title.split(' · ')[0],x,z-8,'#305b49',700,cap(ppm*14,10,13))
   }
  }else for(const [x,z,t]of [[-65,-315,'主校区'],[-44,573,'新校区']])txt(t,...px(x,z),'#144b3d',700,17)
  const q=selection
  if(layer===4&&q.track){
   for(const s of pointsFor(4))if(s!==q)line(s.track.points,'#a3673281',2.2)
   line(q.track.points,'white',6);line(q.track.points,colors[4],3.5)
   const [x,y]=px(...q.track.points.at(-1));circle(x,y,6,'#fff',colors[4],2)
  }
  const [x,y]=px(q.x,q.z)
  if(!q.station&&!q.track){
   const a=q.a-PI/2,b=q.shot?min(1.52,q.shot.hfov*rad*.5):.68,r=cap((q.shot?.aim?160:49)*ppm,48,182)
   let g=ctx.createRadialGradient(x,y,1,x,y,r)
   g.addColorStop(0,'#cb632fd9');g.addColorStop(1,'#cb632f05')
   ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,r,a-b,a+b);ctx.fill()
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+cos(a)*r*.88,y+sin(a)*r*.88);ctx.strokeStyle='#b44821';ctx.lineWidth=2;ctx.stroke()
   circle(x+cos(a)*r*.88,y+sin(a)*r*.88,3.45,'#b44821','white',1.25)
  }
  pins=[]
  // Keep selectable camera points at their original position. Zooming or
  // using the dropdown disambiguates nearly coincident camera centres.
  for(const p of pointsFor(layer)){
   const [a,b]=px(p.x,p.z)
   if(!inView(a,b))continue
   pins.push({p,a,b})
   if(p===q)continue
   const sample=p.shot&&isSample(p.shot)||p.station?.sid===43136
   circle(a,b,p===hover?8:5.4,sample?'#fff8e2':colors[layer],sample?colors[layer]:'white',2)
   if(sample)circle(a,b,1.6,colors[layer])
  }
  if(anchor&&anchor.walk&&hypot(anchor.x-q.x,anchor.z-q.z)>.75){
   const [a,b]=px(anchor.x,anchor.z)
   if(inView(a,b)){circle(a,b,6.5,'white','#3475aa',2);circle(a,b,3.4,'#3475aa')}
  }
  circle(x,y,14,'#b8502e25','#b8502e57',1)
  circle(x,y,8,'#b84a25','#fffef6',2.5);circle(x,y,2.1,'white')
  if(hover&&!press){
   const [a,b]=px(hover.x,hover.z)
   txt(hover.name,cap(a,92,W-92),b<34?b+23:b-21,'#143f34',700,14,'#fffef3')
  }
  scale.value=step+' m';scale.style.width=step*ppm+'px'
  map.dataset.x=mx;map.dataset.z=mz;map.dataset.ppm=ppm;map.dataset.choice=q.id||'ground'
 }
 function request(){if(!task)task=requestAnimationFrame(()=>{task=0;draw()})}


 function flash(message){
  clearTimeout(notice);alert.hidden=false;alert.value=message;alert.textContent=message
  notice=setTimeout(()=>alert.hidden=true,3000)
 }
 const setAction=(btn,title,act)=>{
  btn.hidden=!act;btn.textContent=title
  btn.onclick=()=>{if(!act)return;root.close();act()}
 }
 function updateBearing(){
  const q=selection
  if(!q)return
  el('#mpAim output').textContent=deg(q.a)
  aim.value=String(round(bearing(q.a))%360)
  const t=(n,pos,neg)=>(n<0?neg:pos)+Math.abs(n).toFixed(1)+' m'
  el('#mpCoords').textContent=t(q.x,'东 ','西 ')+'　'+t(-q.z,'北 ','南 ')+(layer&&q.station?.sid!==42923?'　方位 '+deg(q.a):'')
 }
 function show(s,move=false){
  selection=s;el('.mpInfo').scrollTop=0
  const {shot:q,station:pan,track:track}=s
  const thumb=q?.id??track?.thumb
  el('#mpImage').hidden=!thumb
  if(thumb){
   el('#mpImage img').src=track?.modelThumb||shotPhoto(thumb).src
   el('#mpImage img').alt=s.name
   el('#mpImage span').textContent=window.campusData.public||track?.modelThumb?'模型视图':track?'路线参考照片':'校方实拍'
  }
  el('#mpTitle').textContent=s.name
  el('#mpAim').hidden=!!layer
  external.hidden=true
  alt.hidden=true
  let type='',desc=''
  if(q){
   type=(window.campusData.public?(q.aim?'模型俯瞰':'模型步行'):(q.aim?'实拍俯瞰':'实拍地面'))+'　·　'+q.confidence
   desc=q.note
   if(isSample(q))desc='仅作为同类建筑示例。'+desc
   setAction(goBtn,q.aim?'进入航拍机位':'从这里步行',()=>revisit(q.id))
   if(q.multiView)setAction(alt,'双机位飞行',flight)
   else if(!q.aim&&!isSample(q)&&q.id!=='A1OLD'&&anchor.walk)setAction(alt,'从当前位置走过去',()=>route(q))
   else if(!q.aim)setAction(alt,'同机位定焦步行',()=>go(s))
  }else if(pan){
   type='历史全景　·　'+(pan.sid===43136?'热点推估':'参照公开画面')
   desc=pan.desc+' 离线查看对应方向的模型，原全景需在 720 云联网查看。'
   setAction(goBtn,'从这里环视模型',()=>sphere(pan))
   external.hidden=false;external.href=pan.url
  }else if(track){
   type='连续漫步　·　约 '+round(track.total)+' m'
   desc=track.note+' 按 WASD 随时接管。'
   setAction(goBtn,'开始漫步',()=>stroll(track))
  }else{
   type='定焦步行　·　'+(s.z<280?'主校区附近':'新校区附近')
   desc=s.desc||'在地面上单击选定起点，按住左键拉出朝向。进入后用 WASD 移动，鼠标拖动转头。'
   setAction(goBtn,'从这里步行',()=>go({...s,p:s.p??-.04363}))
   if(anchor.walk&&hypot(anchor.x-s.x,anchor.z-s.z)>1.51)setAction(alt,'从当前位置走过去',()=>route(null,s))
  }
  el('#mpType').textContent=type
  el('#mpText').textContent=desc
  updateBearing()
  if(layer)list.value=String(s.id)
  if(move){
   const [x,z]=px(s.x,s.z)
   if(x<30||x>W-30||z<30||z>H-30){mx=s.x;mz=s.z}
  }
  request()
 }
 function buttons(){
  root.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.c===bank)))
  for(const [k,b] of palettes.entries()){
   b.setAttribute('aria-pressed',String(layer===k))
   b.disabled=!!k&&!pointsFor(k).length
   b.title=b.disabled?'此范围暂无参考':k?types[k]+' · '+pointsFor(k).length:'自选位置和方向'
  }
 }
 function change(k,target){
  if(k&&!pointsFor(k).length)k=0
  layer=k
  hover=null
  buttons()
  list.hidden=!layer
  if(k){
   const pts=pointsFor(k)
   list.replaceChildren(...pts.map(p=>new Option(p.name+(p.shot&&isSample(p.shot)?'（示例）':''),p.id)))
   const old=selection??anchor
   const closest=pts.reduce((a,p)=>hypot(p.x-old.x,p.z-old.z)<hypot(a.x-old.x,a.z-old.z)?p:a)
   show(target||closest,true)
  }else{
   const src=target||selection||anchor
   let q=pointAt(src.x,src.z,src.a)
   if(!q&&pinIn(bank,anchor))q=pointAt(anchor.x,anchor.z,anchor.a)
   show(q||home(bank),true)
  }
 }
 function home(k){const p=choices[1].find(v=>v.id===(k===1?'FC':'T'));return {x:p.x,z:p.z,a:p.a,name:p.name+'附近'}}
 function contains(x,z,pts){
  let inside=false
  for(let i=0,j=pts.length-1;i<pts.length;j=i++){
   const [a,b]=pts[j],[u,v]=pts[i]
   if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
  }
  return inside
 }
 function pointAt(x,z,a){
  if(!blocked(x,z))return {x,z,a,name:'自选起点'}
  const wing=data.foot.find(q=>contains(x,z,q.pts))
  const stop=walks.stops[wing?.id]
  if(stop&&!blocked(stop[0],stop[1]))return {x:stop[0],z:stop[1],a:stop[2],p:stop[3],name:wing.id+' 楼外',desc:'已选择该楼的室外观察点。可以再拖动下方滑杆，设置开始步行时面朝的方向。'}
  if(data.water.some(arr=>contains(x,z,arr)))return null
  for(let r=.39;r<1.95;r+=.39)for(let i=0;i<20;i++){
   const u=x+r*sin(i*PI/10),v=z+r*cos(i*PI/10)
   if(!blocked(u,v))return {x:u,z:v,a,name:'附近空地',desc:'为避开障碍，起点移至约 '+r.toFixed(1)+' 米外的空地。橙色圆点是实际起步位置。'}
  }
  return null
 }
 function setBank(k){
  bank=k;fitBank()
  const old=selection
  if(!layer)show(pinIn(bank,old)?old:home(bank))
  change(layer)
 }
 function open(){
  if(root.open)return
  anchor=status()
  bank=anchor.z<290?0:1
  layer=0;selection=anchor
  root.showModal();resize()
  if(anchor.walk&&!blocked(anchor.x,anchor.z)){
   change(0,anchor)
   show({...anchor,name:'当前位置'})
  }else{
   const subject=[...choices[1],...choices[2]].find(p=>p.id===anchor.id)
   if(subject&&pinIn(bank,subject))change(subject.shot.aim?2:1,subject)
   else change(1,homeView(bank))
  }
  draw();map.focus({preventScroll:true})
 }
 function homeView(k){return choices[1].find(s=>s.id===(k===1?'FC':'T'))}
 function cursor(e){
  const box=map.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top]
 }
 function hit(x,z){
  return pins.map(({p,a,b})=>({p,d:hypot(x-a,z-b)})).filter(v=>v.d<=12).sort((a,b)=>a.d-b.d)[0]?.p
 }
 const choose=e=>{
  const [x,z]=cursor(e),[u,v]=world(x,z)
  const pin=hit(x,z)
  if(pin){show(pin);return}
  const q=pointAt(u,v,selection.a)
  if(!q){flash('这里是水面、障碍物或模型边界外。请点路面或空地。');return}
  layer=0;list.hidden=true;hover=null;buttons();show(q)
 }
 map.onpointerdown=e=>{
  if(press)return
  e.preventDefault();map.setPointerCapture(e.pointerId)
  const [x,z]=cursor(e)
  alert.hidden=true
  press={x,z,mx,mz,drag:e.button!==0||e.shiftKey,aim:false,moving:false}
  if(press.drag){map.style.cursor='grabbing';return}
  const [u,v]=world(x,z)
  press.q=pointAt(u,v,selection.a)
 }
 map.onpointermove=e=>{
  const [x,z]=cursor(e)
  if(!press){
   const h=hit(x,z)
   if(h!==hover){hover=h;map.style.cursor=h?'pointer':'crosshair';request()}
   return
  }
  const dx=x-press.x,dz=z-press.z
  if(!press.moving&&hypot(dx,dz)<5)return
  press.moving=true
  if(press.drag){
   mx=cap(press.mx-dx/ppm,-620,540);mz=cap(press.mz-dz/ppm,-620,975)
  }else if(press.q){
   if(!press.aim){
    layer=0;list.hidden=true;hover=null;buttons();show(press.q)
    press.aim=true
   }
   selection.a=atan2(dx,-dz);updateBearing()
  }
  request()
 }
 map.onpointerup=e=>{
  if(!press)return
  if(!press.drag&&!press.moving)choose(e)
  else if(!press.drag&&!press.q)flash('起点不可通行，请从附近路面或空地开始拖动。')
  press=null;map.style.cursor='crosshair';request()
 }
 map.onlostpointercapture=map.onpointercancel=()=>{press=null;map.style.cursor='crosshair'}
 map.onpointerleave=()=>{hover=null;request()}
 map.onwheel=e=>{e.preventDefault();zoom(Math.exp(-cap(e.deltaY,-180,180)*.003),...cursor(e))}
 map.oncontextmenu=e=>e.preventDefault()
 el('#mpClose').onclick=()=>root.close()
 el('#mpHere').onclick=()=>{
  bank=anchor.z<290?0:1;fitBank();change(0,anchor)
  mx=selection.x;mz=selection.z;ppm=max(2.7,ppm);request()
 }
 el('#mpIn').onclick=()=>zoom(1.4);el('#mpOut').onclick=()=>zoom(1/1.4)
 root.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>setBank(+b.dataset.c))
 list.onchange=()=>show(pointsFor(layer).find(q=>String(q.id)===list.value),true)
 aim.oninput=()=>{selection.a=+aim.value*rad;updateBearing();request()}
 root.onkeydown=e=>{
  e.stopPropagation()
  if(e.code==='KeyM'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();if(!e.repeat)root.close()}
  if(e.target===map&&e.key==='Enter'){e.preventDefault();goBtn.click()}
  if(e.target===map&&e.key.startsWith('Arrow')){
   e.preventDefault()
   const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'),dz=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp')
   if(!layer&&dx&&!e.shiftKey){selection.a+=dx*rad*5;updateBearing()}else{mx+=dx*55/ppm;mz+=dz*55/ppm}
   request()
  }
 }
 root.onclose=()=>{press=null;hover=null;alert.hidden=true;clearTimeout(notice)}
 window.addEventListener('resize',()=>resize(false))
 return {open,root}
}
