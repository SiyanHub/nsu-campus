// Depth-aware contact shading. Reconstruct distance from Three's perspective log depth,
// pick the smaller depth discontinuity when estimating a surface normal.
import * as T from 'three'
import {evening} from './evening.js'
export function contactPass(renderer){
 // Keep specular peaks until the camera response. The RGBA8 fallback
 // also works on GPUs where half-float colour targets are not renderable.
 const gl=renderer.getContext()
 const hdr=renderer.extensions.has('EXT_color_buffer_float')&&renderer.extensions.has('EXT_float_blend')
 const supported=gl.getInternalformatParameter(gl.RENDERBUFFER,hdr?gl.RGBA16F:gl.RGBA8,gl.SAMPLES)
 const limit=Array.from(supported||[]).filter(n=>n<=4&&n>0)
 const rt=new T.WebGLRenderTarget(2,2,{
 type:hdr?T.HalfFloatType:T.UnsignedByteType,
 generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,
 depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType),
 samples:Math.max(...limit,0)
 })
 const scene=new T.Scene(),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const dims=new T.Vector2(),inverse=new T.Vector2()
 const size={value:new T.Vector2()}
 const photograph={value:null},photoControl={value:new T.Vector4()}
 const mat=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{
 photograph,photoControl,colorMap:{value:rt.texture},depthMap:{value:rt.depthTexture},evening,texel:{value:inverse},extent:size,logRange:{value:Math.log2(14001)}
 },vertexShader:`
 varying vec2 screenUV;
 void main(){gl_Position=vec4(position.xy,0.,1.);screenUV=uv;}`,
 fragmentShader:`
 uniform sampler2D colorMap,depthMap,photograph;
 uniform vec4 photoControl;
 uniform vec2 extent,texel;
 uniform float logRange,evening;
 vec3 radiance(vec2 uv,float level) {
  // A diagonally sampled pyramid avoids square outlines around bright lights.
  vec2 stepSize=exp2(level)*texel*.56;
  vec3 a=textureLod(colorMap,uv+stepSize,level).rgb;
  vec3 b=textureLod(colorMap,uv-stepSize,level).rgb;
  vec3 c=textureLod(colorMap,uv+stepSize*vec2(1.,-1.),level).rgb;
  vec3 d=textureLod(colorMap,uv+stepSize*vec2(-1.,1.),level).rgb;
  return .25*(a+b+c+d);
 }
 vec3 response(vec3 linear){
  // Preserve shadow detail and roll off high values independently of the
  // photograph, which is drawn with its original colour response afterwards.
  vec3 excess=max(vec3(0.),linear-.57);
  return min(linear,vec3(.57))+.454*(1.-exp(-excess/.454));
 }
 varying vec2 screenUV;
 vec3 sampleView(vec2 u){
 float z=exp2(texture2D(depthMap,u).r*logRange)-1.;
 return z*vec3((2.*u-1.)*extent,-1.);
 }
 vec3 difference(vec3 center,vec2 d){
 vec3 p=sampleView(screenUV+d)-center,m=center-sampleView(screenUV-d);
 return abs(p.z)<abs(m.z)?p:m;
 }
 float occlusion(vec3 p){
 vec3 dx=difference(p,vec2(texel.x,0.)),dy=difference(p,vec2(0.,texel.y));
 vec3 norm=normalize(cross(dx,dy));
 float px=max(.0001,-2.*extent.y*p.z*texel.y);
 float reach=clamp(.85/px,6.,94.);
 float radius=max(.9,px*6.);
 float random=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float angle=random*6.283185;
 vec2 dir=vec2(cos(angle),sin(angle));
 float total=0.;
 for(int i=0;i<16;i++){
 dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
 float t=(float(i)+random)*.0625;
 vec2 stepU=floor(dir*(1.75+t*t*reach)+.5)*texel;
 vec3 delta=sampleView(screenUV+stepU)-p;
 float d=length(delta);
 float w=1.-smoothstep(.08,1.48,d/radius);
 total+=max(0.,dot(norm,delta)/max(d,.0001)-.057)*w;
 }
 return 1.-min(.53,total*.184);
 }
 void main(){
 vec3 p=sampleView(screenUV);
 vec3 c=texture2D(colorMap,screenUV).rgb;
 if(-p.z<790.){
 float ao=occlusion(p);
 c*=mix(1.,ao,1.-smoothstep(250.,790.,-p.z));
 }
 vec3 Y=vec3(.213,.715,.072);
 float l=dot(c,Y);
 vec2 center=screenUV*2.-1.;
 // Exposure is adapted over a broad cone. A shaded portico can remain
 // detailed even when the open courtyard is visible under the roof.
 float level=clamp(log2(.025/texel.y),3.,7.);
 vec3 veil=radiance(screenUV,level);
 vec3 scatter=radiance(screenUV,level-2.55);
 vec3 low=textureLod(colorMap,screenUV,level+2.7).rgb;
 float bright=dot(low,Y);
 float adjust=mix(1.54,1.176,smoothstep(.019,.368,bright));
 adjust*=.72+.31*smoothstep(.016,.155,l);
 float dist=-p.z;
 float sky=smoothstep(5000.,9000.,dist);
 float exposure=mix(adjust,1.07,evening);
 vec3 tint=mix(vec3(.872,.974,1.117),vec3(1.032,1.019,.987),smoothstep(.03,.44,l));
 c=mix(vec3(l),c,mix(1.044,1.05,evening));
 c*=tint*mix(exposure,1.075,sky);
 c*=1.039-.055*dot(center,center);
 float veilMask=mix(.34,.069,evening);
 vec3 glow=max(vec3(0.),scatter-veilMask)*.67+max(vec3(0.),veil-veilMask*.78)*.33;
 c+=glow*mix(.068,.355,evening);
 // Keep the sky texture and its contrast at the horizon.
 float air=(1.-exp(-max(0.,dist-16.)*.00049))*(1.-sky);
 vec3 exposed=mix(max(vec3(0.),c),vec3(.55,.624,.68),air*.614);
 vec3 daylight=mix(response(exposed),c,sky*.79);
 vec3 bluehour=mix(response(max(vec3(0.),c)),c,.10);
 c=max(vec3(0.),mix(daylight,bluehour,evening));
 if(photoControl.y>0.) {
  vec4 rgba=textureLod(photograph,screenUV,0.);
  if(rgba.a>.001){
   vec2 off=screenUV-.5+photoControl.zw;
   float r=clamp(length(off*vec2(1.75,.97)),0.,1.);
   float start=.718*smoothstep(.00,1.023,r);
   float detail=smoothstep(start,start+.282,photoControl.x);
   // In high-contrast regions with an offset between two visible edges,
   // keep just one of them for longer. Match the broad lighting field
   // separately. Avoid a bright moving disk in open sky.
   vec3 viewCol=clamp(c,0.,1.);
   vec3 shotCol=clamp(rgba.rgb/rgba.a,0.,1.);
   vec3 modelField=textureLod(colorMap,screenUV,level+1.85).rgb;
   vec4 photoField=textureLod(photograph,screenUV,level+1.85);
   vec3 room=clamp(response(modelField*mix(1.32,1.08,smoothstep(.24,.72,dot(modelField,Y)))),0.,1.);
   vec3 outside=clamp(photoField.rgb/max(.025,photoField.a),0.,1.);
   vec3 lowDifference=clamp(sqrt(outside)-sqrt(room),-.36,.36);
   float amount=mix(.37,.94,sky)*smoothstep(.0,.71,photoField.a);
   float weight=photoControl.y;
   vec3 base=sqrt(viewCol);
   vec3 resolved=mix(base,sqrt(shotCol),detail);
   resolved+=amount*(weight-detail)*lowDifference;
   resolved=mix(base,clamp(resolved,0.,1.),rgba.a);
   c=resolved*resolved;
  }
 }
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 // Sub-LSB dithering in display space, static for a stationary camera.
 float grit=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
 gl_FragColor.rgb+=grit*(.0068+.0024*evening);
 }`})
 let plane=new T.Mesh(new T.PlaneGeometry(2,2),mat);plane.frustumCulled=false;scene.add(plane)
 return (world,camera,apply,plate)=>{
 photograph.value=plate?.texture||null
 if(plate)photoControl.value.copy(plate.params)
 else photoControl.value.set(0,0,0,0)
 if(!apply)return renderer.render(world,camera)
 renderer.getDrawingBufferSize(dims)
 rt.setSize(dims.x,dims.y)
 inverse.set(1/dims.x,1/dims.y);size.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5])
 renderer.setRenderTarget(rt);renderer.render(world,camera)
 renderer.setRenderTarget(null);renderer.render(scene,quadCam)
 }
}
