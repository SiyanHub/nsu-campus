// Local eye-level plan and dual-campus overview. Keep the bitmap stationary
// in world space while walking. Only the route, heading and crop move until
// we approach the edge of the overscan area.
export function miniMap(canvas,button,data,refresh){
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height
 const sheet=document.createElement('canvas'),base=sheet.getContext('2d')
 sheet.width=W*2;sheet.height=H*2
 const {PI,round,min,max}=Math,pi2=PI*2
 const whole=.254,scales=[.86,1.46,2.22,3.85,6.48]
 let index=2,wide=false,scale=whole,cx=164,cz=157,cache=null
 const path=(c,pts,fill,stroke,width)=>{
  c.beginPath()
  for(const [x,z]of pts)c.lineTo(x,z)
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
 }
 const at=(x,z)=>[scale*x+cx,scale*z+cz]
 function repaint(x,z,selected){
  const u=round(sheet.width/2-scale*x),v=round(sheet.height/2-scale*z)
  cache={scale,u,v,selected}
  const c=base
  c.setTransform(1,0,0,1,0,0);c.fillStyle='#e9eddf';c.fillRect(0,0,sheet.width,sheet.height)
  c.setTransform(scale,0,0,scale,u,v);c.lineJoin='round';c.lineCap='round'
  const local=scale!==whole
  if(local)for(const p of data.exterior||[])path(c,p,'#d9dbce','#c9cebd',.7)
  for(const p of data.boundaries)path(c,p,'#cddfbb','#7e9778',1.6/scale)
  for(const [width,p]of data.paths)path(c,p,null,'#bec7b4',max(width,1.19/scale)+1.52/scale)
  for(const [width,p]of data.paths)path(c,p,null,'#fffdf4',max(width,1.19/scale))
  for(const p of data.water)path(c,p,'#7eb9b5','#5c9d9b',1.45/scale)
  if(local){
   c.fillStyle='#52875565'
   c.beginPath()
   for(const [x,z]of data.plants){
    const a=x*scale+u,b=z*scale+v
    if(a<0||a>sheet.width||b<0||b>sheet.height)continue
    const r=min(2,7/scale)
    c.moveTo(x+r,z);c.arc(x,z,r,0,pi2)
   }
   c.fill()
   c.save();c.translate(1,1.4)
   for(const q of data.foot)path(c,q.pts,'#44634b4d')
   c.restore()
  }
  for(const q of data.foot)path(c,q.pts,selected===q.id?'#d96137':local?'#efdebb':'#849884',
   local?'#aa9f87':null,1.08/scale)
  if(!local)return
  c.setTransform(1,0,0,1,0,0)
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
  const taken=[]
  for(const q of data.items){
   const a=round(q.x*scale+u),b=round(q.z*scale+v)
   if(a<-25||a>sheet.width+25||b<-20||b>sheet.height+20)continue
   const name=q.size?q.id:({T:'钟楼',W:'西门',L:'情人坡',N:'北门',FN:'南门',S:'体育场',P:'泳池',SIDE:'侧门',E2P:'E2 广场'})[q.id]
   if(!name||taken.some(([x,z])=>Math.abs(x-a)<48&&Math.abs(z-b)<25))continue
   c.font=q.size?'bold 23px Arial':'bold 21px "Microsoft YaHei",sans-serif'
   c.lineWidth=4;c.strokeStyle='#fffef1';c.strokeText(name,a,b)
   c.fillStyle=q.size?'#374e43':'#325f4e';c.fillText(name,a,b)
   taken.push([a,b])
  }
 }
 function update(state,walk,selected,travel,hFov){
  const local=walk&&!wide
  scale=local?scales[index]:whole
  cx=local?W/2-state.x*scale:164
  cz=local?H/2-state.z*scale:157
  if(!cache||scale!==cache.scale||cache.selected!==selected||cache.u-cx<2||cache.v-cz<2||
     cache.u-cx>sheet.width-W-2||cache.v-cz>sheet.height-H-2)repaint((W/2-cx)/scale,(H/2-cz)/scale,selected)
  ctx.drawImage(sheet,cache.u-cx,cache.v-cz,W,H,0,0,W,H)
  ctx.save()
  ctx.lineCap='round';ctx.lineJoin='round'
  ctx.setTransform(scale,0,0,scale,cx,cz)
  const finish=travel.route((p,f,s,w)=>path(ctx,p,f,s,(local?1.48:1)*w/scale))
  ctx.restore()
  if(finish){
   ctx.beginPath();ctx.arc(...at(...finish),local?8.2:6.4,0,pi2);ctx.fillStyle='#ce562c';ctx.fill()
   ctx.strokeStyle='#fff';ctx.lineWidth=2.8;ctx.stroke()
  }
  ctx.save();ctx.translate(...at(state.x,state.z));ctx.rotate(state.a)
  if(local){
   const lens=ctx.createRadialGradient(0,0,5,0,0,92)
   lens.addColorStop(0,'#195d50a8');lens.addColorStop(1,'#195d5000')
   ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,92,-PI*.5-hFov/2,-PI*.5+hFov/2)
   ctx.closePath();ctx.fillStyle=lens;ctx.fill()
  }
  ctx.fillStyle='#bc4727';ctx.strokeStyle='#fff';ctx.lineWidth=3.1;ctx.lineJoin='round';ctx.beginPath()
  ctx.moveTo(0,-18);ctx.lineTo(-11,11);ctx.lineTo(0,7);ctx.lineTo(11,11);ctx.closePath();ctx.fill();ctx.stroke()
  ctx.restore()
  if(local){
   const metres=[5,10,20,50,100].find(m=>m*scale>=36)||100
   ctx.save()
   ctx.font='bold 19px Arial';ctx.textAlign='left'
   ctx.strokeStyle='#fffef2';ctx.lineWidth=4;ctx.strokeText(metres+' m',16,H-21)
   ctx.fillStyle='#245348';ctx.fillText(metres+' m',16,H-21)
   ctx.beginPath();ctx.moveTo(16,H-16);ctx.lineTo(16,H-11);ctx.lineTo(16+metres*scale,H-11);ctx.lineTo(16+metres*scale,H-16)
   ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#245348';ctx.lineWidth=2.4;ctx.stroke()
   ctx.restore()
  }
  button.hidden=!walk
  const kind=local?'near':'both'
  if(canvas.dataset.scope!==kind){
   button.textContent=local?'全图':'附近'
   button.title=local?'查看两区全图':'跟随当前位置'
   canvas.dataset.scope=kind
  }
  canvas.dataset.scale=String(scale)
 }
 function pick(event){
  const b=canvas.getBoundingClientRect()
  return [((event.clientX-b.left)/b.width*W-cx)/scale,((event.clientY-b.top)/b.height*H-cz)/scale]
 }
 button.onclick=()=>{wide=!wide;refresh()}
 canvas.addEventListener('wheel',event=>{
  if(button.hidden||event.ctrlKey||event.metaKey||!event.deltaY)return
  event.preventDefault()
  if(wide){
   if(event.deltaY<0){wide=false;index=0}
  }else if(!index&&event.deltaY>0)wide=true
  else index=max(0,min(scales.length-1,index-Math.sign(event.deltaY)))
  refresh()
 },{passive:false})
 return {update,pick}
}
