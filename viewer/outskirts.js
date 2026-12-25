// Compact school-free context. Heights and plan positions are historical
// estimates. The sparse canopy is independent of the walk collision grid.
import * as T from 'three'
import {unpack} from './binary.js'
import {evening} from './evening.js'

export const air=`
uniform float evening;
float hash12(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float mottled(vec2 p){
 vec2 q=floor(p),t=fract(p);t=t*t*(3.-2.*t);
 float l=mix(hash12(q),hash12(q+vec2(1,0)),t.x);
 float r=mix(hash12(q+vec2(0,1)),hash12(q+vec2(1)),t.x);
 return mix(l,r,t.y);
}
vec3 distant(vec3 linearColour, vec3 worldPosition){
 float d=length(worldPosition-cameraPosition);
 float farMist=1.-exp(-pow(max(0.,d-575.)*.000199,1.39));
 float layer=1.-exp(-max(0.,d-180.)*.00077);
 vec3 blueHaze=mix(vec3(.042,.163,.274),vec3(.480,.645,.756),smoothstep(1650.,7400.,d));
 vec3 light=mix(linearColour,blueHaze,layer*.76);
 float bottom=.142*(1.-smoothstep(16.,510.,worldPosition.y));
 vec3 day=mix(light,vec3(.601,.746,.831),min(.984,farMist*(.835+bottom)+smoothstep(6600.,9600.,d)*.14));
 vec3 night=day*vec3(.103,.188,.352)+vec3(.008,.026,.063)*smoothstep(240.,2100.,d);
 return mix(day,night,evening);
}
`
export async function contextGrid(){
 const meta=window.foothillInfo
 const decoded=await unpack('foothill')
 if(decoded.byteLength!==meta.unpacked)throw Error('校外地形包不完整')
 const mask=new T.DataTexture(new Uint8Array(decoded,0,meta.cells*meta.cells),meta.cells,meta.cells,T.RedFormat)
 mask.minFilter=T.LinearMipmapLinearFilter;mask.magFilter=T.LinearFilter;mask.generateMipmaps=true
 mask.needsUpdate=true
 const samples=new Int16Array(decoded,meta.cells*meta.cells)
 const bounds=new T.Vector3(meta.ox,meta.oz,meta.cells*meta.cell)
 return {samples,meta,bounds,mask}
}
export function outskirts(scene,info,level,forest){
 const {samples,meta}=info
 const p=[],uv=[],idx=[],c=[]
 let offset=meta.trees*3
 for(let j=0;j<meta.exteriorBuildings;j++){
  const n=samples[offset++],h=.1*samples[offset++],loop=[]
  let x=0,z=0,lo=1e6,high=-1e6
  for(let i=0;i<n;i++){
   const a=.25*samples[offset++],b=.25*samples[offset++]
   loop.push(new T.Vector2(a,b));x+=a;z+=b
   const g=level(a,b)
   lo=Math.min(g,lo);high=Math.max(g,high)
  }
  const ctr=level(x/n,z/n),y=Math.max(ctr+h,high+.38)
  const seed=(.5+Math.sin(x*.1735+z*.10038)*.5)
  let a=p.length/3
  for(let i=0;i<n;i++){
   const u=loop[i],v=loop[(i+1)%n],b=u.distanceTo(v),k=p.length/3
   const tint=.79-.225*(v.y-u.y)/Math.max(.01,b)+.18*seed
   p.push(u.x,lo-1.85,u.y,u.x,y,u.y,v.x,y,v.y,v.x,lo-1.85,v.y)
   uv.push(0,y-lo+1.85,0,0,b,0,b,y-lo+1.85)
   idx.push(k,k+1,k+2,k,k+2,k+3)
   for(let e=0;e<4;e++)c.push(tint,seed,0)
  }
  a=p.length/3
  for(const pt of loop){
   p.push(pt.x,y,pt.y);uv.push(pt.x*.27,pt.y*.27);c.push(.93,seed,1)
  }
  for(const [k,u,v] of T.ShapeUtils.triangulateShape(loop,[]))idx.push(a+k,a+v,a+u)
 }
 if(offset!==samples.length)throw new Error('校外围合轮廓条数不一致')
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('tone',new T.Float32BufferAttribute(c,3));geo.setIndex(idx)
 const mat=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{evening},
  vertexShader:`
   varying vec3 world,palette;
   varying vec2 st;
   attribute vec3 tone;
   #include <common>
   #include <logdepthbuf_pars_vertex>
   void main(){
    palette=tone;
    world=position;
    st=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    #include <logdepthbuf_vertex>
   }
  `,
  fragmentShader:air+`
   varying vec3 world,palette;
   varying vec2 st;
   #include <common>
   #include <logdepthbuf_pars_fragment>
   void main(){
    #include <logdepthbuf_fragment>
    vec3 c;
    if(palette.z>.5){
     c=mix(vec3(.087,.093,.097),vec3(.234,.251,.248),palette.y);
     c*=.83+.27*mottled(st*1.8);
    }else{
     c=mix(vec3(.35,.335,.315),vec3(.65,.59,.47),palette.y*.75);
     vec2 a=(st-vec2(.17,.69))/vec2(2.94,3.35);
     vec2 q=abs(fract(a)-vec2(.5));
     vec2 box=smoothstep(vec2(.21),vec2(.342),q);
     float d=length(world-cameraPosition);
     float lit=(1.-box.x)*(1.-box.y)*step(.74,st.y);
     lit=mix(lit,.27,smoothstep(550.,1360.,d));
     c=mix(c,vec3(.032,.061,.078),lit);
     c*=palette.x*(.86+.12*hash12(floor(a)+world.xz*.00001));
    }
    gl_FragColor=vec4(distant(c,world)+evening*step(.978,hash12(floor(st*vec2(.7,.39))))*vec3(.58,.277,.057),1.);
    #include <colorspace_fragment>
   }`
 })
 const walls=new T.Mesh(geo,mat)
 walls.name='CBMF_external_context'
 scene.add(walls)
 // The regional maxima are height samples, not surveyed trunk positions.
 // Keep their stems on the exact terrain triangles and use the compact
 // impostor layers from the campus tree library beyond the detailed site.
 const species=['Grove','Crown','Canopy','Cedar'],poses=[]
 for(let j=0;j<meta.trees;j++){
  const a=j*3,x=samples[a]*.25,z=samples[a+1]*.25,h=samples[a+2]*.1
  const y=level(x,z)
  if(Number.isFinite(y))poses.push([species[j%4],x,y-Math.max(.52,h*.064),z,h])
 }
 forest.outside(poses,air)
}
