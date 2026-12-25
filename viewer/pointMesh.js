// Reconstruct a perspective metric surface in the local camera frame. -Z looks forward.
// Triangles use the shorter logarithmic-depth diagonal so that high-contrast edges
// do not zigzag. The independent GLBs omit every unbounded and torn triangle.
export function cameraMesh(station, depths, display=false){
 const {width:w,heightPx:h,fx,fy}=station,count=w*h
 const cylinder=station.projection==='cylindrical',tilt=station.pitch*Math.PI/180
 const ct=Math.cos(tilt),st=Math.sin(tilt)
 const position=new Float32Array(count*3),uv=new Float32Array(count*2)
 const tris=new Uint32Array((w-1)*(h-1)*6)
 let end=0
 for(let j=0,i=0;j<h;j++){
  const v=j/(h-1)
  for(let k=0;k<w;k++,i++){
   const u=k/(w-1),depth=depths[i]*.01||750
   if(cylinder){
    const az=(u-.5)/fx,e=(.5-v)/fy+st/ct,cz=Math.cos(az)
    position[3*i]=Math.sin(az)*depth
    position[3*i+1]=(e*ct-cz*st)*depth
    position[3*i+2]=-(cz*ct+e*st)*depth
   }else{
    position[3*i]=(u-.5)*depth/fx
    position[3*i+1]=(.5-v)*depth/fy
    position[3*i+2]=-depth
   }
   uv[2*i]=u;uv[2*i+1]=v
   if(!j||!k)continue
   const a=i-w-1,b=i-w,c=i-1,d=i
   const dist=(a,b)=>Math.abs((depths[a]||75000)-(depths[b]||75000))/((depths[a]||75000)+(depths[b]||75000))
   if(dist(a,d)<=dist(b,c)){tri(a,c,d);tri(a,d,b)}
   else {tri(a,c,b);tri(b,c,d)}
  }
 }
 function tri(a,b,c){
  if(!display){
   const far=Math.max(depths[a],depths[b],depths[c])
   if(!far||Math.min(depths[a],depths[b],depths[c])<far*.86)return
  }
  tris[end++]=a;tris[end++]=b;tris[end++]=c
 }
 return {position,uv,index:tris.subarray(0,end)}
}
export function cameraAngles(p){
 return [p.pitch*Math.PI/180,-p.heading*Math.PI/180,0,'YXZ']
}
