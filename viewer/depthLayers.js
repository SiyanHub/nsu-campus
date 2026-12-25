import * as T from 'three'
// Outlines follow the source camera in native sensor coordinates. They divide the
// canopy, the ridge of the tower, and the distant background into distinct shells.
// The original photographic texture is read-only. All processing is on geometry.
const horizon={
 T:[[0,0],[0,179],[99,191],[180,289],[364,306],[372,321],[361,359],[394,360],[400,375],[364,523],[491,679],[489,691],[476,695],[464,695],[500,738],[604,743],[607,751],[601,803],[612,793],[630,810],[636,811],[661,851],[648,858],[622,858],[604,861],[604,866],[655,866],[672,843],[675,822],[680,861],[707,865],[709,840],[713,867],[760,869],[774,852],[792,870],[866,872],[878,846],[881,872],[912,873],[911,810],[915,805],[917,434],[921,421],[920,404],[917,401],[926,364],[923,356],[913,355],[921,322],[923,292],[928,288],[930,293],[934,280],[941,281],[982,252],[982,197],[984,197],[985,252],[1056,295],[1064,297],[1052,322],[1047,327],[1049,353],[1045,364],[1058,365],[1077,789],[1088,789],[1088,786],[1184,790],[1216,778],[1210,720],[1224,718],[1224,713],[1260,714],[1254,674],[1251,672],[1250,663],[1253,660],[1248,606],[1177,604],[1165,599],[1164,588],[1196,561],[1107,554],[1107,550],[1090,546],[1089,532],[1507,0]]
}
// A chamfer transform propagates valid vertex indices, never colour values.
function nearest(mask,w,h,seed){
 const n=w*h,d=new Float32Array(n),idx=new Int32Array(n)
 let found=0
 for(let i=0;i<n;i++){
  const hit=seed(mask[i],i)
  d[i]=hit?0:1e6;idx[i]=hit?i:-1
  if(hit)found++
 }
 function take(i,j,c){
  if(d[j]+c<d[i]){d[i]=d[j]+c;idx[i]=idx[j]}
 }
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
  if(x)take(i,i-1,1)
  if(y){take(i,i-w,1);if(x)take(i,i-w-1,1.4142);if(x<w-1)take(i,i-w+1,1.4142)}
 }
 for(let y=h-1,i=n-1;y>=0;y--)for(let x=w-1;x>=0;x--,i--){
  if(x<w-1)take(i,i+1,1)
  if(y<h-1){take(i,i+w,1);if(x<w-1)take(i,i+w+1,1.4142);if(x)take(i,i+w-1,1.4142)}
 }
 return {idx,d,found}
}
function vectorMask(p,source){
 const [W,H]=p.sourceSize,pts=horizon[p.id]
 if(!pts&&p.id!=='TOP')return null
 const mask=document.createElement('canvas')
 mask.width=W;mask.height=H
 const ctx=mask.getContext('2d',{willReadFrequently:true})
 ctx.fillStyle='black';ctx.fillRect(0,0,W,H)
 if(pts){
  ctx.beginPath()
  for(const [x,y]of pts)ctx.lineTo(x,y)
  ctx.closePath();ctx.fillStyle='white';ctx.fill()
 }else{
  // At the native sensor scale the radio mast is only four pixels wide.
  // Preserve its edges without inheriting stray disparities from the leaves.
  const coarse=document.createElement('canvas'),w=p.width,h=p.heightPx
  coarse.width=w;coarse.height=h
  const g=coarse.getContext('2d'),buffer=g.createImageData(w,h)
  for(let i=0;i<source.length;i++){
   buffer.data[i*4]=buffer.data[i*4+1]=buffer.data[i*4+2]=source[i]?0:255
   buffer.data[i*4+3]=255
  }
  g.putImageData(buffer,0,0);ctx.drawImage(coarse,0,0,W,H)
  ctx.beginPath()
  for(let pt of [[778,274],[818,274],[818,502],[799,484],[797,399],[795,398],[795,303],[791,303],[791,398],[789,399],[789,483],[778,495]])ctx.lineTo(...pt)
  ctx.closePath();ctx.fillStyle='white';ctx.fill()
  ctx.fillStyle='black';ctx.fillRect(791,303,4,99);ctx.fillRect(789,399,8,88)
 }
 const texture=new T.CanvasTexture(mask)
 texture.flipY=false
 return {pixels:ctx.getImageData(0,0,W,H).data,texture}
}
// Limit the derivative of inverse depth at unsupported discontinuities, expressed
// in screen-space disparity. Linear and planar regions remain essentially unchanged.
function regularise(inv,w,h,limit,loops=7){
 // A finite support prevents foreground samples pulling the base of a building
 // onto the plane of the asphalt. The upper/lower envelopes preserve straight ramps.
 const lower=inv.slice(),upper=inv.slice(),tmp=inv.slice()
 for(const [field,sign] of [[lower,-1],[upper,1]]){
  for(let t=0;t<loops;t++){
   const op=sign<0?Math.min:Math.max
   for(let i=0;i<field.length;i++){
    const x=i%w
    let v=field[i]
    if(x)v=op(v,field[i-1]-sign*limit)
    if(x<w-1)v=op(v,field[i+1]-sign*limit)
    if(i>=w)v=op(v,field[i-w]-sign*limit)
    if(i<field.length-w)v=op(v,field[i+w]-sign*limit)
    tmp[i]=v
   }
   field.set(tmp)
  }
 }
 for(let i=0;i<inv.length;i++)inv[i]=(upper[i]+lower[i])*.5
 for(let j=0;j<3;j++){
  tmp.set(inv)
  for(let i=w+1;i<inv.length-w-1;i++){
   if(i%w===0||i%w===w-1)continue
   inv[i]=(tmp[i]*4+(tmp[i-1]+tmp[i+1]+tmp[i-w]+tmp[i+w]))*.125
  }
 }
}
export function separate(p,source){
 if(p.projection==='cylindrical')return {z:source}
 const w=p.width,h=p.heightPx,n=w*h
 const mask=new Uint8Array(n)
 const [W,H]=p.sourceSize,k=vectorMask(p,source)
 let sky=0
 for(let i=0;i<n;i++){
  const x=Math.round((i%w)/(w-1)*(W-1)),y=Math.round(Math.floor(i/w)/(h-1)*(H-1))
  const ok=k?k.pixels[(x+y*W)*4]>128:!source[i]
  if(ok){mask[i]=255;sky++}
 }
 const ground=nearest(source,w,h,(d,i)=>d>0&&!mask[i])
 const inv=new Float32Array(n)
 const cap=({TOP:[.77,43],PAN:[.84,12],K:[.54,17.6],N:[.49,6.1],REFLECT:[.46,17],LOTUS:[1,4.9],WOOD:[.64,6.1]})[p.id]
 for(let i=0;i<n;i++){
  const index=ground.idx[i]
  let depth=source[index]*.01
  if(p.id==='T'){
   const x=(index%w)/(w-1)*1920,y=Math.floor(index/w)/(h-1)*1080
   // Apply the surveyed-in-image verticals of the tower and its cornices to
   // the known geometry, preserving the smaller relief of door and window bays.
   if(x>909&&x<1080&&y<975){
    const front=53.0/(1-(.5-y/1080)*Math.tan(p.pitch*Math.PI/180)/p.fy)
    depth=front*.90+Math.max(front-1.7,Math.min(front+1.7,depth))*.10
   }
  }
  // The moving edge of a small near branch would reveal rays never observed.
  // Keep the measured surface for the export. In the viewer bound only that
  // foreground's parallax relative to the observed sky extent.
  const row=Math.floor(index/w)/(h-1)

  if(cap&&row<cap[0]&&depth<cap[1])depth=cap[1]*.89+depth*.11
  if(p.id==='TOP'&&row>=.76&&depth<23)depth=23+depth*.1
  inv[i]=1/Math.max(.8,depth)
 }
 // Hidden rays are extended only for depth interpolation at mask boundaries.
 const parallax=Math.max(.4,p.range[0]*.68,p.range[1]*.28)
 const bound=Math.min(.008,1.42/(p.fx*w*parallax))
 if(p.multiView)regularise(inv,w,h,p.id==='L'?.000040:.000030,33)
 else regularise(inv,w,h,bound)
 const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
 // These constraints operate on *display disparities* only. The exported
 // surfaces retain the physical water plane, rather than reflected objects.
 if(['TOP','RIVER','REFLECT','T'].includes(p.id)){
  const pitch=p.pitch*Math.PI/180
  for(let i=0;i<n;i++){
   const x=i%w/(w-1)*W,y=Math.floor(i/w)/(h-1)*H
   const forward=Math.cos(pitch)-(.5-y/H)*Math.sin(pitch)/p.fy
   let weight=0,target=0
   if(p.id==='TOP'){
    weight=smooth((27-Math.abs(x-793))/15)*smooth((556-y)/42)
    target=forward/97.13
   }else if(p.id==='T'){
    // Hold the masonry verticals across disocclusions at the car roof and
    // behind the veranda. A single plane cannot reveal occluded window bays.
    const u=x*.64,b=y*.64,angle=p.yaw*Math.PI/180
    const across=Math.sin(angle)*forward+Math.cos(angle)*(x/W-.5)/p.fx
    const along=Math.cos(angle)*forward-Math.sin(angle)*(x/W-.5)/p.fx
    const join=(l,r,a,b)=>l+(r-l)*smooth((u-a)/(b-a))
    const west=Math.max(0,-across*2/(p.u-773.43)),east=Math.max(0,across*2/(805.96-p.u))
    let value=join(2*along/(p.v-449.6),west,118,231)
    value=join(value,2*along/(p.v-423.35),274,345)
    value=join(value,2*along/(p.v-372.),379,456)
    value=join(value,2*along/(p.v-380.56),548,589)
    value=join(value,across*2/(818-p.u),680,720)
    value=join(value,east,759,829)
    // Match the projecting west lip of A2, which is closer than the
    // upper glass wall. The fascia is a straight line on the eave plane.
    const lipY=365-.992*Math.max(0,u-785)
    const acrossLip=smooth((u-686)/11)*smooth((lipY+18-b)/55)
    value+=acrossLip*(2*across/(802.71-p.u)-value)
    const spire=smooth((24-Math.abs(x-983))/12)*smooth((287-y)/19)
    target=Math.max(.010,Math.max(0,b-632)/(1.67*691*p.fy)+1/51,value)
    if(b<620)target=Math.max(.008,value)
    target+=(Math.max(.007,along*2/(p.v-373))-target)*spire
    weight=.975
   }else if(p.id==='RIVER'){
    const shore=900-.68*(y-663)
    weight=.96*smooth((x-shore)/183)*smooth((y-591)/91)
    const tower=smooth((170-Math.abs(x-1222))/82)
    target=(1-tower)/117+tower/180
   }else{
    weight=.91*smooth((y-619)/84)
    target=1/(93+108*smooth((179-Math.abs(x-1368))/95))
   }
   inv[i]+=weight*(target-inv[i])
  }
 }
 const z=new Uint16Array(n)
 for(let i=0;i<n;i++)z[i]=Math.min(65534,Math.round(100/inv[i]))
 if(sky<.017*n)return {z}
 const seed=nearest(mask,w,h,(m,i)=>m>0&&ground.d[i]>(k?2.85:4.5))
 if(!seed.found)return {z}
 const tex=k?.texture||new T.DataTexture(mask,w,h,T.RedFormat)
 tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 // Distant rays: borrow only directions in the actually observed sky to cover
 // the very small unsupported strip at a roof line. Never bridge ground to sky.
 const coords=new Float32Array(n*4)
 for(let i=0;i<n;i++){
  const j=seed.idx[i]
  coords[i*4]=((j%w)+.5)/w
  coords[i*4+1]=(Math.floor(j/w)+.5)/h
  coords[i*4+2]=Math.min(seed.d[i],90)
  coords[i*4+3]=1
 }
 const dirs=new T.DataTexture(coords,w,h,T.RGBAFormat,T.FloatType)
 dirs.needsUpdate=true
 return {z,tex,dirs}
}
export function background(p,texture,parts,soft){
 const geometry=new T.PlaneGeometry(750/p.fx,750/p.fy)
 geometry.translate(0,0,-750)
 const uv=geometry.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i))
 const material=new T.MeshBasicMaterial({map:texture,fog:false,toneMapped:false,transparent:true})
 material.customProgramCacheKey=()=>p.multiView?'pairedSky':p.kind==='walk'?'nearSky':'singleSky'
 material.onBeforeCompile=shader=>{
  shader.uniforms.rim=soft
  shader.uniforms.rays={value:parts.dirs};shader.uniforms.skyMask={value:parts.tex}
  shader.fragmentShader='uniform sampler2D skyMask,rays; uniform float rim;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 st=vMapUv;vec2 border=min(st,1.-st);
   vec3 nearestRay=texture2D(rays,st).rgb;
   ${p.multiView?'if(nearestRay.z>10.)discard; diffuseColor.a*=1.-smoothstep(5.,10.,nearestRay.z);':''}
   ${p.kind==='walk'?`// A disoccluded border does not support a large sky extension. Fall
   // back to model geometry where the closest observed sky is far away.
   float reach=mix(12.,47.,smoothstep(.065,.234,min(border.x,border.y)));
   diffuseColor.a*=1.-smoothstep(.58*reach,reach,nearestRay.z);`:''}
   float visible=smoothstep(.40,.77,texture2D(skyMask,st).r)*(1.-smoothstep(.25,2.6,nearestRay.z));
   vec4 behind=textureLod(map,nearestRay.xy,clamp(1.5+.20*nearestRay.z,1.5,3.35));
   diffuseColor*=mix(behind,texture2D(map,st),visible);
   diffuseColor.a*=smoothstep(0.,rim,min(border.x,border.y));`)
 }
 const sky=new T.Mesh(geometry,material)
 sky.renderOrder=-10
 return sky
}
