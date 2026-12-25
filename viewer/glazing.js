// Runtime facade detailing. Window reveals and blinds are simulated optics,
// not observations of individual rooms or a source of indoor geometry.
import {BufferAttribute} from 'three'
// The authored wall quads have distinct positions even where two panes
// touch. Four scalar coordinates preserve the exact edges across both
// triangles, unlike flooring position against a grid over the whole campus.
export function panes(g){
 if(g.attributes.lightwell)return
 const pos=g.attributes.position.array,idx=g.index.array
 const normal=g.attributes.normal.array,n=g.attributes.position.count
 const a=new Float32Array(n*4)
 let count=0
 for(let i=0;i+5<idx.length;){
  const o=idx[i]
  if(idx[i+3]!==o||idx[i+4]!==idx[i+2]||idx[i+5]!==o+3){i+=3;continue}
  i+=6
  if(Math.abs(normal[o*3+1])>.04)continue
  const nx=normal[o*3],nz=normal[o*3+2]
  const flip=Math.abs(nz)>Math.abs(nx)?Math.sign(nz):-Math.sign(nx)
  const u=nz*flip,v=-nx*flip
  let l=1e5,r=-1e5,b=l,t=r
  for(let k=o*3;k<o*3+12;k+=3){
   const w=pos[k]*u+pos[k+2]*v,y=pos[k+1]
   l=Math.min(l,w);r=Math.max(r,w);b=Math.min(b,y);t=Math.max(t,y)
  }
  if(t-b<.44||r-l<.32)continue
  for(let j=o;j<o+4;j++){
   a[j*4]=pos[j*3]*u+pos[j*3+2]*v-l
   a[j*4+1]=pos[j*3+1]-b
   a[j*4+2]=r-l
   a[j*4+3]=t-b
  }
  count++
 }
 g.setAttribute('lightwell',new BufferAttribute(a,4))
 g.userData.windows=count
}
export const facadeGlass=`
 vec3 sight=normalize(campusPos-cameraPosition);
 vec3 outside=inverseTransformDirection(normalize(vNormal),viewMatrix);
 float cosine=clamp(abs(dot(sight,outside)),.015,1.);
 float facing=1.-cosine;
 vec3 aim=reflect(sight,outside);
 vec2 axis=vec2(outside.z,-outside.x);
 axis*=abs(axis.x)>abs(axis.y)?sign(axis.x):sign(axis.y);
 // Large curtain-wall sheets use repeated window bays, narrow strips
 // keep just their reflected environment.
 vec2 divides=max(vec2(1.),floor(vPane.zw/vec2(2.18,3.65)+.5));
 vec2 cell=max(vPane.zw/divides,vec2(.5));
 vec2 st=max(vec2(.0001),min(vPane.xy,cell*divides-.0001));
 vec2 uv=fract(st/cell);
 vec2 roomKey=floor(vec2(dot(campusPos.xz,axis),campusPos.y)-cell*(uv-.5)+.21);
 float random=fract(sin(dot(roomKey,vec2(23.37,17.19)))*7548.36);
 float randomB=fract(random*41.172);
 float detailWeight=(1.-smoothstep(45.,145.,distance(campusPos,cameraPosition)))*step(.43,vPane.w);
 // Gentle warp of rolled panes and a little dirt along the gaskets.
 vec2 lip=min(uv,1.-uv)*cell;
 float ends=min(lip.x,lip.y);
 float bevel=exp(-28.*ends);
 float glassDirt=noiseAt(vec2(dot(campusPos.xz,axis)*13.44,campusPos.y*2.1));
 aim.xz+=axis*((randomB-.5)*.011+sin(uv.x*3.14)*.0032)*detailWeight;
 aim.y+=(random-.5)*.012*detailWeight;
 vec3 glint=skydome(aim);
 glint=mix(vec3(.102,.15,.138),glint,smoothstep(-.07,.105,aim.y));
 if(probe>.5)glint=mix(glint,textureCube(localSky,aim).rgb,.91);
 // Trace the transmitted ray to the first plane behind the facade.
 // We shade broad surfaces only. No interior layout is assumed.
 vec2 ray=vec2(dot(sight.xz,axis),sight.y)/max(cosine,.09);
 vec2 halfBox=cell*.5+vec2(1.46,.20);
 vec2 entry=(uv-.5)*cell;
 vec2 limit=(halfBox-entry*sign(ray))/max(abs(ray),vec2(.0001));
 float deep=4.22+randomB*1.52;
 float travel=min(min(limit.x,limit.y),deep);
 vec2 hit=entry+ray*travel;
 float back=step(deep,travel+.0001);
 float side=step(limit.x,travel+.0001);
 float ceiling=step(limit.y,travel+.0001)*step(.0,ray.y);
 float bounce=(.14+1.35*exp(-travel*.64))*(.71+.39*random);
 vec3 reveal=mix(vec3(.0055,.0096,.0095),vec3(.048,.053,.049),ceiling)+side*vec3(.019,.024,.025)+vec3(.034,.036,.034)*back;
 float rail=seam(hit.x/.93,.012);
 reveal*=bounce*(1.-.28*rail*back);
 float strip=smoothstep(.145,.169,abs(fract(hit.x*.86)-.5))*step(.72,fract(travel*.72));
 reveal+=vec3(.13,.158,.18)*ceiling*strip*step(.76,randomB);
 float screen=step(.68,random)*smoothstep(.4,.83,cell.y);
 vec2 atScreen=entry+.133*ray;
 float lineH=(.48-randomB)*cell.y;
 float closed=screen*smoothstep(lineH-.019,lineH+.017,atScreen.y);
 float shade=.82-.36*seam(atScreen.y*17.,.11);
 vec3 blinds=vec3(.119,.129,.111)*(.65+.58*randomB)*shade;
 reveal=mix(reveal,blinds,closed);
 // A recessed aluminium frame at the edge of each actual panel.
 float rim=1.-smoothstep(.008,.026+min(.083,fwidth(ends)),ends);
 float modulate=(1.-bevel*.36)*(1.-.31*rim)*(.98+.082*glassDirt);
 float transmission=.127+.036*random+.59*pow(facing,3.);
 diffuseColor.rgb*=mix(vec3(.41,.44,.39),vec3(.151,.193,.186)*modulate,detailWeight);
 totalEmissiveRadiance+=(glint*vec3(.635,.802,.985)*transmission*(1.-detailWeight*.26*rim))
   +reveal*modulate*detailWeight*(1.-evening*.78);
`
