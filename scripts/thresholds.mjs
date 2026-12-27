// Estimated paved links at the glazed entrance of each paired teaching block.
// The door axis is the actual mesh axis, including the individual roof rotation.
// Boundaries/paths are approximated from plan imagery. None are surveyed entrances.
import {meta,loc,line,flat} from './mesh.mjs'
const via={
 B2:[10.8], B3:[23.0], B6:[31.85],
 B5:[5.87,[334.8,771.1],[335.1,790.3],[332.98,812],[330.88,819.83],[314.1,820]],
 C2:[15.9], C5:[17.12], C7:[9.23],
 C3:[8.6,[359.85,1111.8],[370.3,1114.05],[389.62,1116.06],[409.18,1116]],
 C6:[6.81,[484.9,1103.9],[519.67,1104.5],[543.94,1104.5]],
 C8:[6.42,[613.8,1093.9],[646.5,1095.04],[662,1095]]
}
export function thresholds(id,xy,D,center,doorWidth){
 const [reach,...bends]=via[id]
 const a=(t,v)=>xy(center+t,D+v)
 const chain=[a(0,1.3),a(0,reach),...bends]
 const wide=reach>6.7&&!bends.length&&id!=='C5'?5.66:4.36
 const entry=doorWidth/2+1.69
 const land=Math.min(4.8,reach*.65)
 const draw=(l,u,r,v,h,c)=>flat([a(l,u),a(r,u),a(r,v),a(l,v)],c,h)
 const q=meta.paths.length
 // Enter both sides into the navigation surface. Avoid steps, kerbs and
 // isolated, floating thresholds across sloping terrain.
 meta.paths.push([wide*.5,chain.map(t=>loc(...t))])
 meta.paths.push([land*.5,[a(-entry+1.0,land*.52),a(entry-1.0,land*.52)].map(t=>loc(...t))])
 if(!meta.approaches)meta.approaches=[]
 // The entrance plane lies .239 grid units outside the main wall, as in
 // stoneCollege(). The visitor's centre stops before the physical pane.
 const glass=.239,standOff=.47
 meta.approaches.push({id,paths:[q,q+1],estimated:true,threshold:loc(...a(0,glass)),standOff,
  pedestrian:loc(...a(0,glass+standOff*2)),width:doorWidth*.50})
 line(chain,wide+.51,0x928f82,.040)
 line(chain,wide,id==='B5'||id[0]==='C'?0xcdbea1:0xe2d9c6,.0442)
 draw(-entry,.01,entry,land,.0583,0xb3b0a4)
 draw(-entry+.23,.013,entry-.23,land-.23,.0624,0xd2c7af)
 draw(-doorWidth*.5-.28,.04,doorWidth*.5+.28,1.24,.071,0x82837e)
 // A narrow grate and a shadow line at the masonry base.
 draw(-doorWidth*.5,1.31,doorWidth*.5,1.57,.070,0x4a4a46)
 for(let z=1.34;z<1.59;z+=.063)draw(-doorWidth*.5,z,doorWidth*.5,z+.021,.073,0x939187)
 for(let i=-Math.floor(doorWidth);i<=doorWidth;i++)
  draw(i*.49-.017,1.31,i*.49+.017,1.59,.075,0x5f625e)
 for(const side of [-1,1]){
  const t=entry*side,v=wide*.51*side
  flat([a(t,land),a(v,land),a(v,land+1.69)],0xd2c7af,.054)
  const k=entry*side-.61*side
  draw(k-.036,.54,k+.036,land-.2,.070,0x87877f)
 }
}
