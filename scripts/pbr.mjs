// Poly Haven CC0. Packed ARM channels are in glTF channel order (AO, roughness, metal).
// Keep maps paired by source scan so seams, cracks and sand texture light coherently.
export const surfaces={
 Rubble:['rubble',1.13,.94],Granite:['granite',.87,.86],
 Asphalt:['asphalt_01',1.08,.76],
 Pavers:['concrete_pavement',.92,.81],
 Plaster:['grey_plaster',.85,.54],
 Shingle:['roof_tiles_14',1.15,.76],
 Lawn:['leafy_grass',.85,.76],
 CastStone:['concrete_floor_02',1.24,.8],
 RiverStone:['mossy_rock',.94,.83],
 Setts:['pavement_05',1.15,.9]
}
// Triangles have distinct face vertices. Reconstruct the UV derivative and
// Gram-Schmidt it against each surface normal. Mirrored faces retain handedness.
export function tangents(m){
 const t=new Float32Array(m.pos.length/3*4),p=m.pos,n=m.norm,u=m.uv
 function basis(a,b,c){
  const i=a*3,j=b*3,k=c*3
  const du=u[b*2]-u[a*2],dv=u[b*2+1]-u[a*2+1],su=u[c*2]-u[a*2],sv=u[c*2+1]-u[a*2+1]
  const w=(du*sv-dv*su)<0?-1:1
  const ax=p[j]-p[i],ay=p[j+1]-p[i+1],az=p[j+2]-p[i+2]
  const bx=p[k]-p[i],by=p[k+1]-p[i+1],bz=p[k+2]-p[i+2]
  const x=w*(ax*sv-bx*dv),y=w*(ay*sv-by*dv),z=w*(az*sv-bz*dv)
  const X=w*(bx*du-ax*su),Y=w*(by*du-ay*su),Z=w*(bz*du-az*su)
  for(const v of [a,b,c]){
   const ix=v*3,it=v*4,nx=n[ix],ny=n[ix+1],nz=n[ix+2]
   const dot=x*nx+y*ny+z*nz
   let r=x-dot*nx,s=y-dot*ny,h=z-dot*nz
   let l=Math.hypot(r,s,h)
   if(l<1e-9){
    if(Math.abs(ny)<.95){r=nz;s=0;h=-nx}
    else{r=ny;s=-nx;h=0}
    l=Math.hypot(r,s,h)
   }
   t[it]=r/l;t[it+1]=s/l;t[it+2]=h/l
   t[it+3]=(ny*h-nz*s)*X+(nz*r-nx*h)*Y+(nx*s-ny*r)*Z<0?-1:1
  }
 }
 for(let ind of m.indices.values())for(let k=0;k<ind.length;k+=3)basis(ind[k],ind[k+1],ind[k+2])
 return t
}
