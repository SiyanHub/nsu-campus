// Lighting study keyed to NSU's 2024 south entrance oblique. This is a
// separate model lighting state, never applied to photo or panorama pixels.
import * as T from 'three'
export const evening={value:0}
export const spill={value:null}
export function projectors(scene,meta){
 const w=1216,h=1664
 const grid=new Uint8Array(w*h)
 function footprint(x,z,r,lum){
  for(let j=Math.max(0,Math.floor(z+640-r));j<Math.min(h,z+640+r);j++){
   for(let i=Math.max(0,Math.floor(x+640-r));i<Math.min(w,x+640+r);i++){
    const q=((i+.5-640-x)**2+(j+.5-640-z)**2)/(r*r)
    if(q<1)grid[i+j*w]=Math.min(255,grid[i+j*w]+Math.round(255*(1-q)**3*lum))
   }
  }
 }
 const points=[]
 for(const [x,y,z] of meta.streetLights||[]){
  footprint(x,z,z>781?9.2:6.83,.98)
  points.push(x,y-.075,z)
 }
 function put(area,u,v,r,k){
  const g=meta.grid[area],a=g.a*Math.PI/180
  const x=g.x+.5*((u-g.u)*Math.cos(a)-(v-g.v)*Math.sin(a))
  const z=g.z+.5*((u-g.u)*Math.sin(a)+(v-g.v)*Math.cos(a))
  footprint(x,z,r,k)
 }
 // Entrance arches, pools beside the glass and facade washes on F1.
 for(let i=0;i<5;i++)put('F',544+10.9*i,854.9,5.1,.83)
 for(let i=0;i<4;i++)put('F',590.3,820+9.2*i,4.65,.94)
 for(let i=0;i<12;i++)put('F',304+9.7*i,847.5,5.8,.91)
 for(let i=0;i<8;i++)put('F',285+6*i,914,5.5,.74)
 put('F',514,859.34,9.3,1.72)
 for(const [u,v,r]of [[816,384,8],[594,101,13],[738,394,7],[826,454,6],[380,157,8],[639,393,6],[599,297,7],[682,1006,7],[244,608,7]])put('M',u,v,r,.82)
 const t=new T.DataTexture(grid,w,h,T.RedFormat)
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true
 spill.value=t
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   varying float edge;
   #include <common>
   #include <logdepthbuf_pars_vertex>
   void main(){
    vec4 pt=modelViewMatrix*vec4(position,1.);
    float d=max(1.,-pt.z);
    pt.xyz-=normalize(pt.xyz)*.15;
    gl_Position=projectionMatrix*pt;
    gl_PointSize=min(320.,max(8.,1450.*projectionMatrix[1][1]/d));
    edge=1.-smoothstep(440.,880.,d);
    #include <logdepthbuf_vertex>
   }`,
  fragmentShader:`
   varying float edge;
   #include <common>
   #include <logdepthbuf_pars_fragment>
   void main(){
    #include <logdepthbuf_fragment>
    float r=2.*length(gl_PointCoord-.5);
    float f=.185*pow(max(0.,1.-r),3.)+.55*exp(-r*18.)+1.89*exp(-r*r*675.);
    gl_FragColor=vec4(vec3(1.,.674,.287)*f*edge,1.);
    #include <colorspace_fragment>
   }`
 })
 const glow=new T.Points(geo,mat);glow.visible=false;glow.name='Campus_lamps';glow.frustumCulled=false
 scene.add(glow)
 return glow
}
export const eveningGround=`
 if(evening>.001){
  float illum=texture2D(spill,(campusPos.xz+640.)/vec2(1216.,1664.)).r;
  totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.22,.22,.245)+vec3(1.24,.686,.246)*illum)*evening;
 }`
// Floor heights here control light only, never geometry, collision or registration.
export function eveningWall(kind){
 const glass=['Glass','NsuClass','NsuGarden','NsuA7','NsuHealth','NsuDorm26','NsuLibrary','NsuLawn','NsuWings','NsuOldHall','NsuDorm','NsuHall'].includes(kind)
 const wall=['Campus','Granite','Limestone','Plaster','NsuCourt','CastStone','NsuStone','NsuA11'].includes(kind)
 if(!wall&&!glass)return ''
 return `
 if(evening>.001){
  vec2 uv=campusPos.xz-vec2(-33.,611.);
  vec2 F=mat2(1.98466,-.24720,.24720,1.98466)*uv+vec2(560.,595.);
  float h=campusPos.y+dot(campusPos.xz,vec2(.009752,.014269));
  bool f1=F.y>698.&&F.y<930.&&F.x>195.&&F.x<420.;
  bool f2=F.y>695.&&F.y<863.&&F.x>430.&&F.x<591.;
  bool arch=f2&&abs(F.x-514.)<9.57&&F.y>851.;
  bool south=f2&&F.x>538.&&F.y>811.;
  bool f3=F.x>606.&&F.x<807.&&F.y>703.&&F.y<923.;
  if(f1)h=campusPos.y+8.375;
  else if(f2)h=campusPos.y+9.295;
  else if(f3)h=campusPos.y+10.621;
  vec3 ed=abs(normalize(cross(dFdx(campusPos),dFdy(campusPos))));
  float bay=ed.x>ed.z?F.y:F.x;
  float frameH=1.-smoothstep(.12,.84,ed.y);
  vec3 pale=vec3(1.,.752,.377);
  vec3 yellow=vec3(1.,.566,.112);
  float fleck=noiseAt(floor(vec2(bay*.225,h*.269)));
  float halo=texture2D(spill,(campusPos.xz+640.)/vec2(1216.,1664.)).r;
  vec3 lamps=diffuseColor.rgb*halo*pale*exp(-max(0.,h)*.48);
  ${glass?`
   float pane=step(.025,h)*step(h,39.);
   float light=step(.217,fleck)*.404+step(.389,fleck)*.27;
   if(f3)light=step(.378,fleck)*.27;
   if(f1)light=.17+step(-.04,fleck)*.67;
   if(f2)light=step(.245,fleck)*.21;
   if(south)light=(1.-smoothstep(5.5,6.9,h))*(2.26+.34*fleck);
   if(arch)light=1.43;
   float windowDetail=clamp(dot(diffuseColor.rgb,vec3(.99,1.52,1.19)),.075,1.);
   if(f1||south||arch)windowDetail=max(.63,windowDetail);
   if(!f1&&!f2&&!f3){
    windowDetail*=smoothstep(-.032,.06,diffuseColor.b-diffuseColor.r)*smoothstep(.047,.21,diffuseColor.g);
    light*=1.76;
   }
   lamps+=mix(pale,yellow,step(.08,fleck))*frameH*pane*light*windowDetail;
  `:`
   bool diffuser=distance(vColor.rgb,vec3(1.,.815,.413))<.058;
   if(diffuser)lamps+=pale*1.16;
   if(f1&&h>0.){
    float line=pow(.5+.5*cos((bay+1.64)*.704),4.);
    float strip=exp(-abs(15.67-h)*2.82);
    float wash=exp(-h*.187)*.99+exp(-abs(15.34-h)*.63)*.85+.1;
    lamps+=yellow*(strip*1.79+wash*(.36+1.37*line))*frameH;
   }
   if(f2&&arch)lamps+=yellow*(1.-smoothstep(4.38,6.82,h))*.32;
   if(south&&h>0.)lamps+=pale*.41*exp(-h*.23)*frameH;
   if(f2&&h>12.7&&F.y<819.)lamps+=pale*.185;
   if(f2&&F.x>527.&&F.y>770.&&h>10.35)lamps+=vec3(.094,.136,.211)*smoothstep(.31,.75,diffuseColor.b);
   if(f2||f3)lamps+=vec3(.066,.085,.132)*smoothstep(.21,.77,diffuseColor.b);
   vec2 tower=campusPos.xz-vec2(-12.126,-234.636);
   if(length(tower)<7.8&&h>2.){
    lamps+=pale*frameH*(.035+.37*exp(-abs(h-34.)*.38)+.28*exp(-h*.17));
   }
  `}
  totalEmissiveRadiance+=evening*lamps;
 }`
}
