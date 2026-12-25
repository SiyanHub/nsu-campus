import {unpack} from './binary.js'
import * as T from 'three'
import {evening} from './evening.js'
import {air,contextGrid,outskirts} from './outskirts.js'
import {landHeight} from './grade.js'

// Geographic samples are north-up. The regression is a local transform from
// the campus east/south plane to the native reflectance sample grid.
export const region={regional:{value:null},geoA:{value:new T.Vector3()},geoB:{value:new T.Vector3()},geoC:{value:new T.Vector3()},geoD:{value:new T.Vector3()}}
export const samples=`
uniform sampler2D regional;
uniform vec3 geoA,geoB,geoC,geoD;
vec2 regionUV(vec2 p){
 vec3 a=vec3(1.,p);
 vec3 b=vec3(p.x*p.y,p.x*p.x,p.y*p.y);
 return vec2(dot(a,geoA)+dot(b,geoB),dot(a,geoC)+dot(b,geoD));
}
vec3 regionalColour(vec2 p){
 vec4 b=texture2D(regional,regionUV(p));
 float ndvi=(2.*b.a-b.r)/max(.01,(2.*b.a+b.r));
 float forest=smoothstep(.32,.72,ndvi);
 vec3 c=max(vec3(.014),(b.rgb-vec3(.073,.067,.076))*vec3(.81,.9,.9));
 c=mix(c*vec3(1.04,.99,.93),c*vec3(.58,.83,.53),forest);
 c*=.82+.17*smoothstep(.25,.68,ndvi);
 return c;
}`
export async function mountains(scene,data,geo,trees){
 const extra=await contextGrid()
 const sensor=window.regionInfo
 const records=await unpack('regional')
 if(records.byteLength!==sensor.w*sensor.h*4)throw Error('远景数据不完整')
 const tile=new T.DataTexture(new Uint8Array(records),sensor.w,sensor.h,T.RGBAFormat)
 tile.minFilter=T.LinearMipmapLinearFilter;tile.magFilter=T.LinearFilter
 tile.generateMipmaps=true;tile.anisotropy=6;tile.needsUpdate=true
 region.regional.value=tile
 const k=sensor.coefficients
 for(let [u,l,n]of [[region.geoA,0,0],[region.geoB,0,3],[region.geoC,1,0],[region.geoD,1,3]])u.value.set(k[n][l],k[n+1][l],k[n+2][l])
 const {x,z,alt}=geo
 const vertices=[],idx=[],surface=new Float32Array(x.length*z.length)
 for(let i=0;i<z.length;i++)for(let j=0;j<x.length;j++){
  const u=x[j],v=z[i],edge=Math.max(-632-u,u-552,-627-v,v-992)
  let k=Math.min(1,Math.max(0,(edge-70)/495))
  k=k*k*(3-2*k)
  const base=data.plane[1]*u+data.plane[2]*v
  const top=landHeight(u,v,data)
  // Detail layer has its own grade and water cuts. Bring the two smoothly
  // together just outside the detailed campus.
  const y=(edge<-84?Math.min(base-5.8,top-5.8):top-.48)*(1-k)+alt[i][j]*k
  vertices.push(u,y,v)
  surface[i*x.length+j]=edge<0?top:y
  if(i&&j){
   const l=i*x.length+j,m=l-x.length
   if(edge<-90)continue
   idx.push(m-1,l-1,l,l,m,m-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(idx);g.computeVertexNormals()
 const mat=new T.ShaderMaterial({
  uniforms:{...region,evening,heights:{value:extra.mask},tilebounds:{value:extra.bounds}},side:T.DoubleSide,fog:false,
  vertexShader:`
   varying vec3 surface,up;
   #include <common>
   #include <logdepthbuf_pars_vertex>
   void main(){
     up=normal;
     surface=position;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     #include <logdepthbuf_vertex>
   }`,
  fragmentShader:air+samples+`
   uniform sampler2D heights;
   uniform vec3 tilebounds;
   varying vec3 surface,up;
   #include <common>
   #include <logdepthbuf_pars_fragment>
   void main(){
    #include <logdepthbuf_fragment>
    float dst=length(cameraPosition-surface),flatDist=length(cameraPosition.xz-surface.xz);
    vec3 n=normalize(up);
    vec3 c=regionalColour(surface.xz);
    vec3 sunDir=normalize(vec3(1190.,1530.,661.));
    float daylight=.54+.93*max(0.,dot(n,sunDir));
    c=c*daylight;
    vec2 st=(surface.xz-tilebounds.xy)/tilebounds.z;
    float dmin=min(min(st.x,st.y),min(1.-st.x,1.-st.y));
    float range=smoothstep(.0,.18,dmin);
    float peak=texture2D(heights,st).r;
    float canopy=texture2D(heights,st+vec2(.72,.37)*.00137).r;
    vec4 remote=texture2D(regional,regionUV(surface.xz));
    float ndvi=(2.*remote.a-remote.r)/max(.01,2.*remote.a+remote.r);
    float woodland=smoothstep(.32,.74,ndvi);
    float light=mottled(surface.xz*.097)*.89+mottled(surface.xz*.23)*.62+mottled(surface.xz*.74)*.31;
    float tall=clamp(.34+light*.72,.38,1.9);
    c*=mix(1.,tall,woodland);
    c*=1.-range*(.48*canopy+.47*peak);
    c*=mix(1.,.77+.43*mottled(surface.xz/28.),woodland);
    c=mix(c,c*vec3(.46,.67,.63),woodland*.75);
    c=distant(c,surface);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 })
 const item=new T.Mesh(g,mat)
 item.name='Qingcheng_GLO30_S2'
 scene.add(item)
 const level=(u,v)=>{
  const a=(u-x[0])/(x[1]-x[0]),b=(v-z[0])/(z[1]-z[0]),i=Math.floor(a),j=Math.floor(b)
  const s=a-i,t=b-j,l=j*x.length+i,k=l+x.length
  // Use the exact triangles rendered above, rather than a bilinear estimate.
  return t>s?surface[l]*(1-t)+surface[k]*(t-s)+surface[k+1]*s:
   surface[l]*(1-s)+surface[l+1]*(s-t)+surface[k+1]*t
 }
 outskirts(scene,extra,level,trees)
}
