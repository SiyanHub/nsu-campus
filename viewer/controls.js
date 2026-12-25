// The scene owns the camera and collisions. This module binds hardware input
// to an explicit set of preferences and never moves the visitor itself.
const defaults = { sensitivity:100, speed:100, fov:55, resolution:100, sway:false, capture:true, smooth:true }
const preferences = 'nsu-walk-preferences-4'
export const settings = {...defaults}
const $=id=>document.getElementById(id)
function validate(q){
 for(const [k,v] of Object.entries(defaults)){
  const el=$('pref-'+k)
  settings[k]=typeof v==='boolean'?(typeof q?.[k]==='boolean'?q[k]:v):
   Number.isFinite(q?.[k])?Math.min(+el.max,Math.max(+el.min,q[k])):v
 }
}
export function options({reset,apply,release}){
 const panel=$('walkOptions'),keys=Object.keys(defaults)
 try{validate(JSON.parse(localStorage.getItem(preferences)))}catch{}
 function sync(){
  for(const k of keys){
   const el=$('pref-'+k)
   if(el.type==='checkbox')el.checked=settings[k]
   else{
    el.value=settings[k]
    $('value-'+k).value=k==='fov'?settings[k]+'°':k==='speed'?(1.64*settings[k]*.01).toFixed(2)+' m/s':settings[k]+'%'
   }
  }
 }
 const change=field=>{
  sync()
  try{localStorage.setItem(preferences,JSON.stringify(settings))}catch{}
  apply(field)
 }
 for(const k of keys){
  const el=$('pref-'+k)
  el.oninput=()=>{settings[k]=el.type==='checkbox'?el.checked:+el.value;change(k)}
 }
 $('walkSetup').onclick=()=>{
  if(panel.open){panel.close();return}
  release()
  sync()
  panel.showModal()
 }
 $('pref-close').onclick=()=>panel.close()
 $('pref-default').onclick=()=>{validate(defaults);change('all')}
 $('pref-reset').onclick=()=>{reset();panel.close()}
 panel.addEventListener('pointerdown',event=>{
  if(event.target!==panel)return
  const b=panel.getBoundingClientRect()
  if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)panel.close()
 })
 sync()
}
// Speed stays in metres / second on displays with different refresh rates.
export const walkSpeed=fast=>(fast?5.45:1.64)*settings.speed*.01
