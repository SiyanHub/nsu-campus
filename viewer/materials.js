import {facadeGlass as glass,panes} from './glazing.js'
import * as T from 'three'
import {evening,spill,eveningGround,eveningWall} from './evening.js'
import {assetBytes} from './binary.js'
import {terrain} from './kernel.js'
import {region,samples} from './foothills.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
let seed=909153
const pixels=new Uint8Array(256*256)
for(let i=0;i<pixels.length;i++)pixels[i]=(seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>24
const grain=new T.DataTexture(pixels,256,256,T.RedFormat)
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter
grain.generateMipmaps=true;grain.minFilter=T.LinearMipmapLinearFilter;grain.needsUpdate=true
export const shared={...region,spill,evening,mirror:{value:null},mirrorHeight:{value:1e6},mirrorMatrix:{value:new T.Matrix4()},grain:{value:grain},skymap:{value:null},groundMap:{value:null},localSky:{value:null},probe:{value:0}}
const skyFn=`
uniform sampler2D skymap;
uniform float evening;
uniform sampler2D spill;
vec3 skydome(vec3 direction){
 vec3 d=normalize(direction);
 vec2 uv=vec2(.5+.15915494*atan(d.z,d.x)+.117,.5+.318309886*asin(clamp(d.y,0.002,1.)));
 vec3 hdr=texture2D(skymap,uv).rgb;
 vec3 raw=hdr*vec3(1.55,1.89,2.28);
 vec3 mapped=1.-exp(-raw);
 float horizon=smoothstep(.012,.65,d.y);
 vec3 day=mix(vec3(.592,.705,.817),mapped,.48+.45*horizon);
 // Preserve blue in the gaps between sunlit clouds. The same environment
 // is used in the view, in shade and by the glass and water shaders.
 float openBlue=smoothstep(.08,.35,mapped.b-mapped.r);
 day*=mix(vec3(1.),vec3(.654,.94,1.056),openBlue*(.38+.62*horizon));
 // Atmospheric scattering in the foothills softens colour at the horizon.
 day=mix(day,vec3(dot(day,vec3(.23,.70,.07))),.018+.056*(1.-horizon));
 vec3 night=mix(vec3(.144,.302,.527),vec3(.023,.086,.245),smoothstep(.0,.58,d.y));
 night+=vec3(.141,.082,.034)*pow(max(0.,dot(d,normalize(vec3(-1.,.06,.2)))),5.)*(1.-smoothstep(.04,.22,d.y));
 night+=.064*(mapped-.5);
 return mix(day,night,evening);
}
`
export function skyDome(){
 const arr=assetBytes('dome')
 const hdr=new HDRLoader().parse(arr.buffer)
 const map=new T.DataTexture(hdr.data,hdr.width,hdr.height,T.RGBAFormat,hdr.type)
 map.flipY=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearFilter;map.wrapS=T.RepeatWrapping;map.needsUpdate=true
 shared.skymap.value=map
 const sky=new T.Mesh(new T.SphereGeometry(11500,56,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:shared,
 vertexShader:`varying vec3 ray;
 void main(){ray=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
 fragmentShader:skyFn+`
 varying vec3 ray;
 void main(){
 gl_FragColor=vec4(skydome(ray),1.);
 #include <colorspace_fragment>
 }`
 }))
 sky.renderOrder=-50;sky.frustumCulled=false;return sky
}
const funcs=`
varying vec3 campusPos;
uniform vec3 baseTint;
uniform sampler2D grain;
uniform sampler2D groundMap;
uniform samplerCube localSky;
uniform sampler2D mirror;
uniform float mirrorHeight;
uniform mat4 mirrorMatrix;
uniform float probe;
float noiseAt(vec2 q){return texture2D(grain,q*(1./256.)).r-.5;}
vec2 groundAt(vec2 v){return texture2D(groundMap,(v+640.)/vec2(1216.,1664.)).rg;}
float seam(float t,float gap){
 float d=max(.0001,fwidth(t));
 return (1.-smoothstep(gap,gap+d,abs(fract(t+.5)-.5)))*(1.-smoothstep(.12,.93,d));
}
`+skyFn
const earth=`
vec2 f=campusPos.xz;
vec4 ga=texture2D(groundMap,(f+640.)/vec2(1216.,1664.));
float shade=ga.x;
float detail=noiseAt(f*9.)*.084+noiseAt(f*85.)*.22;
diffuseColor.rgb*=shade*(1.+detail);
`
// Use a single surveyed colour field for the blades and the surface. Neutral
// cells outside the plate retain fine variation from the scanned grass material.
const pasture=`
 float variation=noiseAt(f*.15)*.34+noiseAt(f*.49)*.27+noiseAt(f*2.23)*.16;
 float patches=noiseAt(f*1.22)+noiseAt(f*4.30)*.72+noiseAt(f*14.4)*.21;
 float band=noiseAt(vec2(dot(f,vec2(.982,.187))*.81,dot(f,vec2(-.187,.982))*.086));
 float wear=smoothstep(.15,.81,ga.a+patches*.203+variation*.14);
 float vigor=clamp(.53+(ga.b-.5)*.97+variation*.54+patches*.113+band*.078,0.,1.);
 float edgeOfPath=(1.-smoothstep(.22,1.,ga.g))*smoothstep(.12,.37,ga.g);
 float seedLight=1.+patches*.212+variation*.25+band*.051;
 // Centre of the lawn is closely cut. Base turf and individual shoots share
 // the same root colour so changing their screen coverage leaves no halo.
 float summer=smoothstep(.15,.66,vigor+.08);
 vec3 leafBase=mix(vec3(.161,.121,.039),vec3(.095,.173,.029),summer);
 leafBase=mix(leafBase,vec3(.059,.142,.017),smoothstep(.60,.995,vigor));
`
const lawn=pasture+`
 vec2 gg=mat2(.73,.68,-.68,.73)*vMapUv;
 vec3 soil=texture2D(map,gg*.62).rgb;
 float s=diffuseColor.g*2.98+soil.g*2.31;
 float dry=clamp(.74*(.51-ga.b)+.6*noiseAt(f*.26)+.25*noiseAt(f*.075),0.,1.);
 vec3 meadow=leafBase;
 meadow=mix(meadow,vec3(.155,.118,.046),dry*.49);
 meadow=mix(meadow,vec3(.117,.071,.029)*(.93+patches*.36+detail),max(wear,.51*edgeOfPath));
 float slow=noiseAt(f*.071)*.235+noiseAt(f*.027)*.19;
 diffuseColor.rgb=meadow*(.28+s)*(.82+.19*vColor.g)*(.98+slow+detail+patches*.075)*shade*seedLight;
float edgeR=max(max(-632.-f.x,f.x-552.),max(-627.-f.y,f.y-992.));
float dOut=smoothstep(-144.,-2.,edgeR);
if(dOut>0.)diffuseColor.rgb=mix(diffuseColor.rgb,regionalColour(f)*.48*shade,dOut);
`
const water=`
vec2 f=campusPos.xz;
vec2 wind=mat2(.95,.31,-.31,.95)*f;
float rough=.77+.39*noiseAt(wind*.22)+.32*noiseAt(wind*.094);
float rip=(noiseAt(wind*vec2(1.43,6.42))+.8*noiseAt(wind*vec2(3.,19.4))+.24*noiseAt(f*51.))*rough;
vec3 eye=normalize(cameraPosition-campusPos);
vec3 r=normalize(vec3(-eye.x+rip*.017,eye.y+rip*.085,-eye.z+rip*.022));
float rim=pow(1.-abs(eye.y),2.7);
vec3 reflected=skydome(r);
if(probe>.5)reflected=mix(reflected,textureCube(localSky,r).rgb,.86);
if(abs(campusPos.y-mirrorHeight)<.10){
 vec4 clip=mirrorMatrix*vec4(campusPos,1.);
 vec2 base=clip.xy/clip.w*.5+.5;
 float wave2=noiseAt(f*vec2(.81,3.4))+.47*noiseAt(f*vec2(2.6,15.));
 vec2 loc=base+vec2(.0023*wave2,.0104*rip+.0042*wave2);
 vec2 d=min(base,1.-base);
 float weight=smoothstep(.002,.044,min(d.x,d.y));
 vec3 real=textureLod(mirror,loc,clamp(1.23+abs(rip)*1.04,0.,2.)).rgb;
 reflected=mix(reflected,real,weight);
}
// Suspended sediment absorbs the blue and red components fastest.
float haze=1.-smoothstep(.46,.87,reflected.b);
float shade=groundAt(f).x;
vec3 dark=mix(vec3(1.,.99,1.),vec3(.77,.855,.58),haze);
float lightNoise=.88+.15*rip+.15*noiseAt(f*.137);
diffuseColor.rgb*=vec3(.372,.251,.098)*lightNoise*(1.-rim*.835)*shade;
float fresnel=.097+.649*rim+.058*rip;
totalEmissiveRadiance+=dark*pow(max(vec3(0.),reflected),vec3(1.14))*fresnel*shade;
`
const general=`
 vec3 outward=abs(normalize(cross(dFdx(campusPos),dFdy(campusPos))));
 vec2 w=vec2(dot(campusPos.xz,outward.x>outward.z?vec2(-.187,.982):vec2(.982,.187)),campusPos.y);
 if(outward.y>.7)w=campusPos.xz;
 float mottle=noiseAt(w*.9)*.039+noiseAt(w*7.)*.063+noiseAt(w*68.)*.12;
 float h=campusPos.y+dot(campusPos.xz,vec2(.00975,.01427));
 float dust=1.-.33*exp(-max(0.,h)*2.3);
 diffuseColor.rgb*=dust*(1.+mottle);
 if(outward.y<.17){
 // Damp stone around plinths and fine drip marks vary with the wall plane.
 float rain=noiseAt(w*vec2(1.28,.136))*.56+noiseAt(w*vec2(13.13,.49))*.31+noiseAt(w*vec2(63.2,1.14))*.16;
 float streak=smoothstep(.14,.46,rain);
 float dirt=1.-smoothstep(0.,2.65,h+rain*1.47);
 diffuseColor.rgb*=mix(vec3(1.),vec3(.73,.76,.784),.52*streak+dirt*.46);
 vec3 s=diffuseColor.rgb;
 if((abs(s.r-.776)<.009&&abs(s.b-.687)<.04)||(abs(s.r-.352)<.009&&abs(s.g-.133)<.01)){
 vec2 tile=w/vec2(1.25,.96);
 diffuseColor.rgb*=1.-max(seam(tile.x,.004),seam(tile.y,.004))*.14+noiseAt(floor(tile))*.047;
 }
 }
`
const leaf=`
 vec3 leafy=campusPos;
 float bunch=noiseAt(leafy.xz*.52+leafy.y*.36)*.42+noiseAt(leafy.xz*3.1+leafy.y*1.3)*.31;
 float againstSky=smoothstep(.07,.72,normalize(campusPos-cameraPosition).y);
 float light=(1.-.37*againstSky)*(1.+bunch);
 diffuseColor.rgb*=vec3(1.227,1.235,.972)*light;
 // Leaves transmit warm light most strongly when seen against the sun.
 vec3 fromEye=normalize(campusPos-cameraPosition);
 float throughBlade=pow(max(.0,dot(fromEye,normalize(vec3(1190.,1530.,661.)))),3.1);
 float transmit=smoothstep(-.13,.27,bunch)*(.027+throughBlade*.257);
 totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.037+.041*(1.-againstSky))+
  vec3(1.12,1.04,.61)*transmit*(1.-evening));
`
// Sample the same Rust surface that positions the camera and the mesh.
// Half-float linear interpolation gives the grass roots a continuous 25 cm
// grid without maintaining a third copy of the two relief formulas in GLSL.
function grassHeights(){
 const w=704,h=720,field=new Uint16Array(w*h)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=432+i*.5,v=508+j*.5
  field[j*w+i]=T.DataUtils.toHalfFloat(terrain.lawn_height(u,v)+terrain.bank_height(u,v))
 }
 const out=new T.DataTexture(field,w,h,T.RedFormat,T.HalfFloatType)
 out.minFilter=T.LinearFilter;out.magFilter=T.LinearFilter;out.needsUpdate=true
 return {value:out}
}
function glslGrade(){
 const {plane,profile}=window.campusData
 const f=v=>Number(v).toFixed(10)
 let source='float raw=dot(transformed.xz,vec2('+f(plane[1])+','+f(plane[2])+')); float grade=raw;\n'
 for(let i=1;i<profile.length;i++){
  const [a,b]=profile[i-1],[c,d]=profile[i]
  source+='if(raw>='+f(a)+' && raw<'+f(c)+')grade='+f(b)+'+(raw-('+f(a)+'))*'+f((d-b)/(c-a))+';\n'
 }
 const mound=window.campusData.knoll
 if(mound?.lobes){
  const {x,z,cos,sin,u,v}=mound
  source+='{vec2 localHill=vec2('+f(u)+','+f(v)+')+2.*mat2('+[cos,-sin,sin,cos].map(f)+')*(transformed.xz-vec2('+f(x)+','+f(z)+'));'
  source+='grade+=texture2D(raisedLawn,((localHill-vec2(432.,508.))*2.+.5)/vec2(704.,720.)).r;}\n'
 }
 for(const k of [mound?.lobes?null:mound,window.campusData.westRise])if(k)source+='{vec2 vHill=transformed.xz-vec2('+f(k.x)+','+f(k.z)+');vec2 hUV=mat2('+f(k.cos)+','+f(-k.sin)+','+f(k.sin)+','+f(k.cos)+')*vHill/vec2('+f(k.rx)+','+f(k.rz)+');float hillCap=max(0.,1.-dot(hUV,hUV));grade+='+f(k.rise)+'*hillCap*hillCap*(1.+(1.-hillCap)*'+f(k.shape||0)+');}\n'
 return source
}
// Base maps, lighting colours and PBR textures are uniforms. Reuse the
// compiled program whenever the extra vertex and fragment code is identical.
// Three keys built-in flags, shadow count and output transform separately.
const families=new Map()
function family(source){
 if(!families.has(source))families.set(source,'campus-'+families.size)
 return families.get(source)
}
export function style(mat,kind){
 const plant=kind.startsWith('Leaf'),blade=kind==='Blades'
 const soil=['Ground','Pavers','Lawn','Asphalt','Setts','GrassPaver','SportSurface','Blades'].includes(kind)
 let body=soil?earth:kind==='Glass'?glass:kind==='Water'?water:plant?leaf:kind==='Bark'?'':general
 if(kind==='Lawn')body+=lawn
 if(kind==='WhiteLetters')body+=`
  diffuseColor.rgb*=1.+noiseAt(campusPos.xy*88.+campusPos.z*41.)*.16;
  totalEmissiveRadiance+=diffuseColor.rgb*(.54*(1.-evening));
  `
 if(kind==='Skylight')body+=`
 vec3 ray=normalize(campusPos-cameraPosition);
 vec3 sheet=normalize(cross(dFdx(campusPos),dFdy(campusPos)));
 vec3 reflected=reflect(ray,sheet);
 vec3 skyTerm=reflected.y>0.?skydome(reflected):vec3(.065,.098,.104);
 if(probe>.5)skyTerm=textureCube(localSky,reflected,1.).rgb;
 float fresnel=.05+.79*pow(1.-abs(dot(sheet,ray)),5.);
 diffuseColor.a=clamp(diffuseColor.a+fresnel,.12,.92);
 diffuseColor.rgb*=.3;
 totalEmissiveRadiance+=skyTerm*mix(.27,.82,fresnel);
 `
 if(kind==='RoadPaint'||kind==='AutoWindow')body+=`
 vec3 V=normalize(campusPos-cameraPosition);
 vec3 N=inverseTransformDirection(normalize(vNormal),viewMatrix);
 vec3 R=reflect(V,N);
 vec3 bounce=R.y>.0?skydome(R):vec3(.076,.096,.079);
 if(probe>.5)bounce=textureCube(localSky,R,${kind==='AutoWindow'?'0.67':'1.66'}).rgb;
 float grazing=pow(max(0.,1.-abs(dot(V,N))),4.);
 float clearcoat=${kind==='AutoWindow'?'.38+.54*grazing':'.078+.37*grazing'};
 diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.93,.95,.96),min(bounce,vec3(1.65)),clearcoat);
 `
 if(kind==='Steel'||kind==='Brass')body+=`
 vec3 unitRay=normalize(campusPos-cameraPosition);
 vec3 metalN=inverseTransformDirection(normalize(vNormal),viewMatrix);
 vec3 specularView=reflect(unitRay,metalN);
 vec3 env=specularView.y>0.?skydome(specularView):vec3(.08,.135,.087);
 if(probe>.5)env=textureCube(localSky,specularView,1.45).rgb;
 float edge=pow(1.-abs(dot(unitRay,metalN)),3.0);
 float scuff=.055*noiseAt(campusPos.xz*114.+campusPos.y*57.);
 totalEmissiveRadiance+=diffuseColor.rgb*(env*(.74+scuff+.14*edge)+vec3(.009));
 diffuseColor.rgb*=.12;`

 const tints={
  CastStone:[2.09,2.21,2.39],Setts:[2.01,2.28,2.53],Pavers:[1.92,2.25,2.64],
  Granite:[1.08,1.07,1.04],Rubble:[1.08,1.07,1.04],
  Plaster:[1.38,1.44,1.59],Shingle:[1.,1.04,1.43],Bark:[.64,.64,.64],
  NsuDorm26:[1.26,1.30,1.33],NsuGym:[1.73,1.77,1.79],NsuLibrary:[1.24,1.24,1.24]
 }
 let tint=tints[kind]||[1,1,1]
 if(kind.startsWith('Nsu')){
 if(['NsuClass','NsuHealth','NsuGarden','NsuA7'].includes(kind))body=`
 vec3 sight=normalize(campusPos-cameraPosition);
 vec3 outside=normalize(cross(dFdx(campusPos),dFdy(campusPos)));
 vec3 aim=reflect(sight,outside);
 float edge=pow(1.-abs(dot(sight,outside)),2.);
 vec3 glint=skydome(aim);
 if(probe>.5)glint=textureCube(localSky,aim).rgb;
 float metal=1.-smoothstep(.1,.38,diffuseColor.r-diffuseColor.b);
 diffuseColor.rgb*=vec3(1.33,1.31,1.25);
 totalEmissiveRadiance+=(.12+.19*edge)*glint*metal;
 `
 else{body='';tint=tints[kind]||[1.23,1.19,1.13]}
 }
 if(kind==='RiverStone')body+=`vec2 rock=campusPos.xz;
 float wet=1.-smoothstep(2.165,2.66,campusPos.y+.093*noiseAt(rock*5.4));
 float spots=noiseAt(rock*.93)+.49*noiseAt(rock*6.7)+.157*noiseAt(rock*59.);
 diffuseColor.rgb*=mix(vec3(2.09,1.97,1.72),vec3(.91,.86,.61),wet)*(.84+spots*.38);
 diffuseColor.rgb*=mix(vec3(1.),vec3(.53,.79,.31),smoothstep(.16,.47,spots+.21*wet));`


 if(kind==='Asphalt')body+=`diffuseColor.rgb*=vec3(1.61,1.61,1.71)*(.94+noiseAt(f*.13)*.23+noiseAt(f*1.6)*.069); `
 if(kind==='Limewash')body+=`
 vec2 bands=campusPos.xz+campusPos.y*vec2(.035,-.032);
 float coarse=noiseAt(bands*vec2(86.,111.)+.46*campusPos.y);
 float flecks=noiseAt(campusPos.xz*47.+campusPos.y*23.);
 float grooved=noiseAt(bands*183.+campusPos.y*2.31);
 float wash=1.-.66*smoothstep(.26,.52,abs(coarse+flecks*.28+grooved*.4));
 diffuseColor.rgb*=vec3(.75,.757,.735)*wash*(.94+.32*flecks+.17*grooved);
 `
 if(kind==='LeafBamboo')body+=`
 float bambooLevel=smoothstep(1.1,8.,campusPos.y-2.45);
 diffuseColor.rgb*=mix(vec3(.76,.79,.73),vec3(1.,.97,1.05),bambooLevel);
 `
 if(kind==='BambooCulm')body+=`
 float humid=smoothstep(.9,3.9,campusPos.y-2.53);
 diffuseColor.rgb*=mix(vec3(.54,.61,.50),vec3(1.06,.97,.84),humid);
 `
 if(blade)body+=pasture+`
 if(ga.y<.83||distance(f,cameraPosition.xz)>15.)discard;
 vec3 grassTone=leafBase*vec3(.93,.965,.885);
 grassTone=mix(grassTone,vec3(.108,.089,.039),wear);
 diffuseColor.rgb=grassTone*(.38+vColor.g*3.12)*shade*seedLight;
 totalEmissiveRadiance+=diffuseColor.rgb*vec3(.082,.091,.056)*smoothstep(.1,.27,vColor.g)*(1.-evening);
 `
 if(kind==='Backdrop'){
 body=`vec3 outN=abs(normalize(cross(dFdx(campusPos),dFdy(campusPos))));
 if(outN.y<.3){
 vec2 coord=vec2((outN.x>outN.z?campusPos.z:campusPos.x)*.31,campusPos.y*.31);
 vec2 bay=fract(coord);
 float glassy=step(.27,bay.x)*step(.39,bay.y);
 diffuseColor.rgb=mix(diffuseColor.rgb*.83,vec3(.096,.16,.19)+noiseAt(floor(coord))*.073,glassy);
 totalEmissiveRadiance+=evening*glassy*step(.375,noiseAt(floor(coord)+.83))*vec3(.326,.179,.047);
 }`
 }
 body+='\ndiffuseColor.rgb*=baseTint;\n'
 body+=soil?eveningGround:eveningWall(kind)
 const heights=blade?grassHeights():null
 const key=family((kind==='Glass'||kind==='Lawn'||blade||plant?kind==='Blades'?'blades':plant?'leaf':kind:'base')+'\n'+body)
 mat.customProgramCacheKey=()=>key
 mat.onBeforeCompile=s=>{
 Object.assign(s.uniforms,shared)
 if(blade)s.uniforms.raisedLawn=heights
 s.uniforms.baseTint={value:new T.Vector3(...tint)}
 s.vertexShader=(blade?'attribute vec2 rootXZ; uniform sampler2D groundMap, raisedLawn;':'')+'varying vec3 campusPos;\n'+s.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 ${blade?`
 vec2 offset=floor((cameraPosition.xz-rootXZ+16.)/32.)*32.;
 transformed.xz+=offset;
 ${glslGrade()}
 vec4 bed=texture2D(groundMap,(transformed.xz+640.)/vec2(1216.,1664.));
  float heightVariation=.58+.41*bed.b+.15*sin(dot(rootXZ,vec2(4.5132,3.7708)))+.15*sin(dot(transformed.xz,vec2(.7132,2.3778)));
  float openBed=(1.-smoothstep(.06,.61,bed.a))*smoothstep(.72,.98,bed.g);
  transformed.y=grade-.014+position.y*heightVariation*openBed*(1.-smoothstep(6.,15.,distance(transformed.xz,cameraPosition.xz)));
 `:''}
 vec4 origin=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 origin=instanceMatrix*origin;
 #endif
 campusPos=(modelMatrix*origin).xyz;
 `)
 s.fragmentShader=(kind==='Lawn'?samples:'')+funcs+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+body)
 if(kind==='Glass'){
   s.vertexShader='attribute vec4 lightwell; varying vec4 vPane;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPane=lightwell;')
   s.fragmentShader='varying vec4 vPane;\n'+s.fragmentShader
 }
 if(plant||blade)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
 }
}
export function materialsFor(model,renderer){
 const mats=new Map()
 model.traverse(o=>{
 if(!o.isMesh)return
 const name=o.material.name
 if(name==='Glass')panes(o.geometry)
 if(mats.has(name))return
 const map=o.material.map,leaf=name.startsWith('Leaf')
 if(map)map.anisotropy=Math.min(leaf?2:8,renderer.capabilities.getMaxAnisotropy())
 const opt={vertexColors:true,map,side:T.DoubleSide}
 if(o.material.normalMap){
  const src=o.material
  for(const k of ['normalMap','aoMap','roughnessMap','normalScale','aoMapIntensity','roughness'])opt[k]=src[k]
  opt.metalness=0
  for(const k of ['normalMap','aoMap','roughnessMap'])opt[k].anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
 }
 const m=opt.normalMap?new T.MeshStandardMaterial(opt):name==='Water'?new T.MeshPhongMaterial({...opt,specular:0x669493,shininess:40}):new T.MeshLambertMaterial(opt)
 if(leaf){m.alphaTest=.29}
 // The library skylight is two-sided single-sheet glazing with trusses
 // and a real void beneath it. Keep the original glTF alpha in the viewer.
 if(name==='Skylight'){
  m.transparent=true;m.depthWrite=false;m.opacity=o.material.opacity
  m.forceSinglePass=true
 }
 m.name=name;style(m,name);mats.set(name,m)
 })
 return mats
}
