import * as T from 'three'
import {evening} from './evening.js'

// Distant canopy is sampled only from the trees in this GLB. Place a complete
// profile between two crown slices on each upright axis. At the horizon
// only the two centre profiles and the overhead section are needed.
//                   azimuth, near side, far side, geometry offset
const sections=[
 [0,.101,1,.188],[0,-1,1,0],[0,-1,-.101,-.18],
 [1,.101,1,.188],[1,-1,1,0],[1,-1,-.101,-.18],
 [2,-1,1,0]
]

export function bake(renderer,classes){
 const count=classes.size,columns=Math.max(1,Math.ceil(Math.sqrt(count/sections.length))),rows=Math.ceil(count/columns)
 const w=columns*sections.length,h=rows,res=Math.min(224,Math.floor(renderer.capabilities.maxTextureSize/Math.max(w,h)))
 const stage=new T.Scene(),camera=new T.OrthographicCamera()
 const sun=new T.DirectionalLight(0xfff4dc,2.05)
 const direction=new T.Vector3(1190,1530,661).normalize()
 stage.add(new T.HemisphereLight(0xe0edff,0xffe6cd,1.62),sun,sun.target)
 sun.castShadow=true
 sun.shadow.mapSize.setScalar(512)
 sun.shadow.normalBias=.022;sun.shadow.bias=-.00014
 const shadowRequested=renderer.shadowMap.needsUpdate
 const sheet=new T.WebGLRenderTarget(res*w,res*h,{generateMipmaps:false,minFilter:T.LinearMipmapLinearFilter})
 sheet.texture.name='Canopy slices'
 // Bake cut-outs into the transparent atlas with straight 0/1 coverage.
 // Partial multisample alpha would brighten the mipmapped silhouettes twice.
 const covered=new Map()
 for(const c of classes.values())for(const {material:m} of c.near){
  if(!m.alphaToCoverage)continue
  covered.set(m,m.alphaTest)
  m.alphaToCoverage=false;m.alphaTest=.27
 }
 const target=renderer.getRenderTarget(),old=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),clear=renderer.autoClear
 renderer.autoClear=false
 renderer.setRenderTarget(sheet);renderer.setClearColor(0,0);renderer.clear(true,true,true)
 let n=0
 try{
  for(const c of classes.values()){
   const models=c.near.map(p=>new T.Mesh(p.geometry,p.material))
   for(const model of models)model.castShadow=model.receiveShadow=true
   stage.add(...models)
   const {size,height}=c,x=(n%columns)*sections.length,y=Math.floor(n/columns)
   c.uv=[x/w,y/h]
   Object.assign(camera,{left:-size*.5,right:size*.5,bottom:-size*.5,top:size*.5})
   const middle=new T.Vector3(0,height*.5,0)
   const radius=1.1*size
   // Preserve the branch light and the shadowed centre of the real crown.
   // Refresh this local shadow once per species, not per depth interval.
   sun.target.position.copy(middle)
   sun.position.copy(middle).addScaledVector(direction,size*2)
   const ortho=sun.shadow.camera,r=size*.74
   Object.assign(ortho,{left:-r,right:r,bottom:-r,top:r,near:size*.8,far:size*3.2})
   ortho.updateProjectionMatrix()
   renderer.shadowMap.needsUpdate=true
   for(const [i,[axis,a,b]] of sections.entries()){
    camera.up.set(0,1,0)
    if(axis===2)camera.up.set(0,0,-1)
    camera.position.set(axis===1?radius:0,axis===2?radius:0,axis===0?radius:0).add(middle)
    camera.near=radius-b*size;camera.far=radius-a*size
    camera.lookAt(middle);camera.updateProjectionMatrix()
    // Viewport coordinates are in target pixels and independent of screen DPR.
    sheet.viewport.set((x+i)*res,y*res,res,res)
    sheet.texture.generateMipmaps=(n===count-1&&i===sections.length-1)
    renderer.setRenderTarget(sheet)
    renderer.render(stage,camera)
   }
   stage.remove(...models)
   n++
  }
 }finally{
  sun.shadow.dispose()
  renderer.shadowMap.needsUpdate=shadowRequested
  renderer.setRenderTarget(target);renderer.setClearColor(old,alpha);renderer.autoClear=clear
  for(const [m,a] of covered){m.alphaToCoverage=true;m.alphaTest=a;m.needsUpdate=true}
 }
 return {w,h,texture:sheet.texture}
}

// One stable subpixel transition shared by the solid and sampled geometry.
// Both passes use the visitor's position, even during a mirror or cube capture.
const transition=`
 uniform vec4 treeEye;
 float profileCoverage(vec3 centre,float reach){
  float scale=treeEye.w*reach;
  if(scale<.01)return 1.;
  return smoothstep(.74*scale,scale,length(centre-treeEye.xyz));
 }
`
const pixel=`
float threshold(){
 vec2 p=floor(gl_FragCoord.xy);
 return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
}
`

export function detailMaterial(src,eye){
 const mat=src.clone()
 const leaf=src.name.startsWith('Leaf')
 // These species share one shader. Only the bound branch texture changes.
 // Bamboo has a separate height-dependent treatment in materials.js.
 const code=['LeafOak','LeafAsh','LeafPine','LeafGold'].includes(src.name)?'Leaf':src.name
 mat.customProgramCacheKey=()=>code+'_crown'
 if(leaf){mat.alphaToCoverage=true;mat.alphaTest=.156}
 mat.onBeforeCompile=(s,r)=>{
  src.onBeforeCompile(s,r)
  s.uniforms.treeEye=eye
  s.vertexShader=`
   #ifdef USE_INSTANCING
   attribute vec4 tree;
   varying float vFar;
   ${transition}
   #endif
  `+s.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   #ifdef USE_INSTANCING
    vFar=profileCoverage(tree.xyz,tree.w);
    if(vFar>=1.)gl_Position=vec4(2.,2.,2.,1.);
   #endif
  `)
  s.fragmentShader=`
   #ifdef USE_INSTANCING
    varying float vFar;
    ${pixel}
   #endif
  `+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
   #include <clipping_planes_fragment>
   #ifdef USE_INSTANCING
    if(vFar>0.&&vFar>threshold())discard;
   #endif
  `)
  if(leaf)s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>',`
   #include <alphatest_fragment>
   float yLeaf=dot(diffuseColor.rgb,vec3(.213,.715,.072));
   vec3 crownTint=mix(vec3(1.15,1.01,1.06),vec3(1.05,1.03,.96),smoothstep(.02,.26,yLeaf));
   diffuseColor.rgb=mix(diffuseColor.rgb,crownTint*yLeaf,.093);
   float solar=dot(normalize(campusPos-cameraPosition),normalize(vec3(1190.,1530.,661.)));
   float transmission=smoothstep(-.12,.86,solar);
   vec3 scattered=diffuseColor.rgb*vec3(1.17,1.04,.84);
   totalEmissiveRadiance+=(1.-evening)*(scattered*transmission*.115+vec3(.00155,.0018,.0023));
  `)
 }
 return mat
}

// Local axes of an upright tree are east (+X), up (+Y), and south (+Z).
// The top is located in the crown, not through the middle of the trunk.
export function stencil(sheet,outer=false){
 const p=[],uv=[],idx=[],axis=[]
 for(const i of outer?[6,1,4]:[0,1,2,3,4,5,6]){
  const [k,,,offset]=sections[i],j=p.length/3
  for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
   let u=a-.5,v=b-.5
   p.push(...(k===0?[u,v,offset]:k===1?[offset,v,-u]:[u,0,-v]))
   uv.push((i+.003+.994*a)/sheet.w,(.003+.994*b)/sheet.h)
   axis.push(k)
  }
  idx.push(j,j+1,j+2,j,j+2,j+3)
 }
 const g=new T.BufferGeometry()
 g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('treeAxis',new T.Float32BufferAttribute(axis,1))
 return g
}
export function canopyMaterial(sheet,eye,depth=false,air=''){
 const opt={map:sheet.texture,side:T.DoubleSide,alphaTest:.295}
 const mat=depth?new T.MeshDepthMaterial({...opt,depthPacking:T.RGBADepthPacking}):new T.MeshBasicMaterial(opt)
 mat.customProgramCacheKey=()=>depth?'CrownDepth':air?'CrownHorizon':'CrownProfiles'
 mat.onBeforeCompile=s=>{
  s.uniforms.treeEye=eye
  s.vertexShader=`
   attribute vec4 tree;
   attribute float treeAxis;
   varying float vFar;
   varying float vEdge;
   ${transition}
  `+s.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   vMapUv+=tree.xy;
  `).replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float relief=1.;
   if(treeAxis>1.5)transformed.y+=tree.z;
   else if(abs(transformed.x)+abs(transformed.z)>.51){
    // Collapse the side sheets into their centre before the spatial
    // batch switches to the three-profile geometry.
    float d=length(instanceMatrix[3].xyz-treeEye.xyz)/max(treeEye.w,.01);
    relief=1.-smoothstep(113.,176.,d);
    if(treeAxis<.5)transformed.z*=relief;
    else transformed.x*=relief;
   }
  `).replace('#include <project_vertex>',`
   #include <project_vertex>
   vec3 root=instanceMatrix[3].xyz;
   vFar=profileCoverage(root,tree.w);
   vec3 ray=isOrthographic?vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]):normalize(cameraPosition-root);
   vec2 axis=abs(vec2(dot(ray,normalize(instanceMatrix[0].xyz)),dot(ray,normalize(instanceMatrix[2].xyz))));
   float face=treeAxis<.5?axis.y:treeAxis<1.5?axis.x:abs(ray.y);
   float alignment=face/max(max(axis.x,axis.y),abs(ray.y));
   vEdge=smoothstep(.59,.995,alignment)*relief;
   if(vFar<=0.||vEdge<.0001)gl_Position=vec4(2.,2.,2.,1.);
  `)
  if(!depth)s.uniforms.evening=evening
  s.fragmentShader=`
   varying float vFar;
   varying float vEdge;
   ${air?air+'varying vec3 treeWorld;':'uniform float evening;'}
   ${pixel}
  `+s.fragmentShader.replace('#include <alphatest_fragment>',`
   #include <alphatest_fragment>
   if(vFar<1.&&vFar<=threshold())discard;
   // Never thin the dominant slice. Trim silhouettes of oblique
   // slices at their edges first to keep the centre of a crown solid.
   if(vEdge<.999 && (diffuseColor.a<.8-.52*vEdge||threshold()>vEdge))discard;
   ${depth?'':`
    diffuseColor.rgb/=max(.47,diffuseColor.a);
    diffuseColor.rgb*=mix(vec3(.899,.93,.976),vec3(.142,.203,.348),evening);
   `}
  `)
  // The distant slices span only a small fraction of the camera distance.
  // Interpolate logarithmic depth between their vertices to retain early Z
  // rejection behind opaque walls. Close foliage still writes per-pixel
  // depth, as do the orthographic shadow maps.
  if(!depth){
   s.vertexShader=s.vertexShader.replace('#include <logdepthbuf_pars_vertex>',`
    #ifdef USE_LOGARITHMIC_DEPTH_BUFFER
     uniform float logDepthBufFC;
    #endif
   `).replace('#include <logdepthbuf_vertex>',`
    #ifdef USE_LOGARITHMIC_DEPTH_BUFFER
     if(!isOrthographic&&gl_Position.w>.0){
      gl_Position.z=(log2(1.+gl_Position.w)*logDepthBufFC-1.)*gl_Position.w;
     }
    #endif
   `)
   s.fragmentShader=s.fragmentShader.replace('#include <logdepthbuf_pars_fragment>','').replace('#include <logdepthbuf_fragment>','')
  }
  if(air){
   s.vertexShader='varying vec3 treeWorld;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n treeWorld=(instanceMatrix*vec4(transformed,1.)).xyz;')
   s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>','')
    .replace('#include <opaque_fragment>','outgoingLight=distant(outgoingLight,treeWorld);\n #include <opaque_fragment>')
  }
 }
 return mat
}
