// New campus, east of F12. Visible plan features in nsu02.jpg and the
// rectified aerial (work/F.png). Heights, underside, planters and columns
// are inferred. Do not count the covered shared spaces as a 53rd building.
import {use,group,ground,g,p,loc,box,band,quad,flat,line,pad,rect,ellipse,meta,smooth,post} from './mesh.mjs'
import {plant} from './botany.mjs'
const limestone=0xbcae99,coping=0xe2ded2,granite=0x9d9a86,shade=0x393e40
const {cos,sin,PI,abs,round,hypot}=Math
const lane=[[788,422],[803,422],[808,418],[813,406],[820,401],[839,401],[849,406],[856,415],[864,422],[879,423],[989,423]]
const lower=[[803,422],[810,434],[818,441],[838,443],[850,438],[855,426],[864,422]]
const octagon=[[855,406],[866,394],[906,394],[906,443],[866,443],[855,432]]
const entry=rect(950,410,981,443)
const west=smooth(lane.slice(0,11),2,false)
const planters=[],columnSamples=[]
const point=v=>loc(...v)
const edge=(poly,h,H,color)=>{
 const b=poly.map(([x,z])=>g(x,z,h)),t=poly.map(([x,z])=>g(x,z,H))
 for(let i=0;i<t.length;i++){const j=(i+1)%t.length;quad(b[i],t[i],t[j],b[j],color)}
}
// A low kerb follows the grade. Keep the clear section of the route at the
// same height as the walk graph, including underneath the roof.
function boxGarden(x,z,w,d,rounding=false){
 const s=rounding?ellipse(x,z,w,d,28):rect(x-w,z-d,x+w,z+d)
 flat(s,0x749650,.175);edge(s,.06,.194,granite)
 line(s,.32,coping,.2,true)
}
function paving(exclude,path){
 for(const r of [[795,375,984,464],[746,308,781,503],[802,171,928,238],[854,626,924,674]])exclude(rect(...r))
 const outline=[[793,378],[874,378],[882,390],[914,391],[914,406],[987,406],[987,440],[934,440],[920,449],[908,449],[900,460],[794,460]]
 flat(outline,0xcdbea1,.066)
 line(outline,.74,granite,.079,true)
 for(let z of [390,399,446,454])line([[793,z],[864,z]],.49,granite,.084)
 for(let x of [801,811,843,852,860,869,904]){
  line([[x,389],[x,448]],.46,granite,.084)
  if(x>860||x<811)line([[x+1,389],[x+1,448]],.19,0xa19f96,.085)
 }
 for(let x=917;x<981;x+=5.4)line([[x,413],[x,438]],.4,granite,.084)
 for(let z of [415,431])line([[872,z],[986,z]],.65,0x6f7471,.085)
 // Two visible lines of tree wells, with a square at each gap.
 for(const z of [384.7,454])for(const a of [804,816.6,839,851,863,875]){
  boxGarden(a,z,2.49,2.49);planters.push([a,z])
 }
 for(const z of [407,432]){
  boxGarden(824,z,4.1,4.23)
  for(let j=-2;j<=2;j++){
   const y=ground(824,z)+.4
   box(820.1,z+j*.73-.3,827.9,z+j*.73+.3,y,y+.071,0xa1734c)
  }
  for(let x of [821,827])box(x,z-1.9,x+.37,z+1.9,ground(x,z)+.15,ground(x,z)+.408,shade)
 }
 boxGarden(832.8,420.2,8,8,true)
 line(ellipse(832.8,420.2,9.5,9.5,40),.7,0x77716b,.08,true)
 line(ellipse(832.8,420.2,10.5,10.5,40),.57,0xe6ddcb,.083,true)
 // Small planted area in front of the canopy, split for pedestrian traffic.
 for(const [z,b] of [[391,398],[448,452]]){
  boxGarden(880,(z+b)*.5,8,(b-z)*.5)
 }
 const paths=[]
 const record=(a,w)=>{paths.push(meta.paths.length);meta.paths.push([w*.5,a.map(point)])}
 record(west,7.45);record(smooth(lower,2,false),6.23)
 // The two northern and southern open ends have paths drawn through their courts.
 for(const [z,sgn]of [[176,1],[668,-1]]){
  const k=sgn>0?848:881
  const points=[[830,z+49*sgn],[k,z+49*sgn],[k+9,z+38*sgn],[k+9,z]]
  path(points,6.3)
  for(let j=0;j<3;j++){
   let h=z+sgn*(5+j*13)
   path([[k+8,h],[934,h]],4.32)
   if(j<2)for(let x=k+21;x<933;x+=13){
    const a=h+sgn*6.57
    boxGarden(x,a,2.67,2.67)
    planters.push([x,a])
   }
  }
 }
 for(const z of [303.5,542]){
  const outline=[[874,z-14],[890,z-14],[899,z-6],[899,z+7],[892,z+12],[874,z+12]]
  flat(outline,0xcdbea1,.064);line(outline,.64,granite,.078,true)
  boxGarden(909,z,4.4,4.4,true)
  planters.push([909,z])
 }
 return paths
}
function column(u,v,t,half=.86){
 const y=ground(u,v),w=half
 box(u-w,v-w,u+w,v+w,y-.4,t,limestone)
 box(u-w-.14,v-w-.14,u+w+.14,v+w+.14,y-.34,y+.461,granite)
 box(u-w-.044,v-w-.044,u+w+.044,v+w+.044,t-.36,t+.001,shade)
 for(let i=1;i<=4;i++){
  const h=y+.46+(t-.93-y)*i/5
  box(u-w-.014,v-w-.014,u+w+.014,v+w+.014,h,h+.029,0x696760)
 }
 meta.obstacles.push({id:'F16-17 shared canopy',pts:rect(u-w-.15,v-w-.15,u+w+.15,v+w+.15).map(point)})
 columnSamples.push([u,v,t-y])
}
function soffit(pts,y,col){
 // Only use a fan with a point inside the visibility kernel.
 const c=pts.reduce((r,k)=>[r[0]+k[0]/pts.length,r[1]+k[1]/pts.length],[0,0])
 const a=p(...c,y)
 for(let i=0;i<pts.length;i++){
  const l=pts[i],r=pts[(i+1)%pts.length]
  quad(a,p(...l,y),p((l[0]+r[0])*.5,(l[1]+r[1])*.5,y),p(...r,y),col)
 }
}
function crown(pts,Y){
 band(pts,Y,Y+.48,limestone)
 band(pts,Y+.48,Y+.616,shade)
 band(pts,Y+.616,Y+.82,0x938f83)
 soffit(pts,Y,0xe7dfce)
 for(let i=0;i<pts.length;i++){
  const [x,z]=pts[i],[r,b]=pts[(i+1)%pts.length],L=hypot(x-r,z-b)
  const dx=(b-z)*.36/L,dz=(x-r)*.36/L
  band([[x-dx,z-dz],[x+dx,z+dz],[r+dx,b+dz],[r-dx,b-dz]],Y+.8,Y+1.06,coping)
 }
}


function sharedRoof(){
 const Y=ground(882,421)+4.5
 // Shallow, clipped western edge. The school plan shows a return on each
 // wing. The large opening is only an approximation of the covered route.
 crown(octagon,Y)
 for(const c of [[860,408],[860,430],[869,398],[869,439],[885.6,398],[885.6,439],[902.5,398],[902.5,439],[885.6,408],[885.6,433]])column(...c,Y)
 for(let x of [869,885.6,902.5]){
  box(x-.68,396,x+.68,441,Y-.37,Y+.045,coping)
 }
 for(let z of [407.8,418.5,432.7]){
  box(857,z-.58,906,z+.58,Y-.44,Y+.035,coping)
 }
 for(let x of [873,881,889,897])for(let z of [402,413,425.5,436.6]){
  box(x-1.28,z-.41,x+1.28,z+.41,Y-.084,Y+.021,shade)
  box(x-1.15,z-.28,x+1.15,z+.28,Y-.096,Y-.084,0xffefd4)
 }
 // Lower hyphen and cross-link. The east canopy runs from F16 to F17.
 const H=Y-.88
 const mid=rect(905.5,414,952,432)
 crown(mid,H)
 for(let x of [919,937,948])for(let z of [415.8,430.1]){
  column(x,z,H,.66)
  box(x-.34,414,x+.34,432,H-.16,H+.019,shade)
 }
 for(let x=910;x<=950;x+=2.56)box(x-.103,414.44,x+.103,431.56,H-.09,H+.008,0x997958)
 const east=ground(967,423)+5
 crown(entry,east)
 for(let x of [952,975.4])for(let z of [413,439])column(x,z,east)
 for(let x of [952,964,975.4])box(x-.76,410,x+.76,443,east-.53,east+.006,coping)
 for(let z of [415,437])box(950,z-.68,981,z+.68,east-.4,east+.01,coping)
 // Flat upper light panels at the centre, as marked on the site plan.
 box(951.5,421,979.5,427,east+.82,east+1.064,0x3c5860)
 for(let x=952;x<=979;x+=3.82)box(x,420.95,x+.18,427.05,east+1.06,east+1.173,0xc4bdb0)
}
function blueWalk(exclude){
 // In the rectified aerial this is a two-tone fan tapering towards the
 // narrow side of the north-south drive. It lies south of the F12 steps.
 const edgeA=smooth([[756,287],[765,311],[768,339],[766,367],[759,386],[749,407],[746,444],[748,467],[756,484]],2,false)
 const outline=[...edgeA,[781,484],[781,287]]
 flat(outline,0xd2c7af,.064)
 line(edgeA,1.23,0xad6d51,.085)
 const blue=smooth([[768,316],[779,289],[779,481],[754,486],[753,458],[771,439],[765,410],[756,406],[764,386],[777,373],[777,350]],1)
 flat(blue,0x748aaf,.078)
 line(blue,.49,0xc0c2bb,.083,true)
 for(let x of [755,768]){
  for(let z of [414,446]){
   const a=[[x-1.4,z-3],[x+6,z+.42],[x+4,z+7.92],[x-4,z+3.7]]
   flat(a,(x===755)===(z===414)?0xd4c5a6:0x8da1b5,.085)
   line(a,.28,0xf0ece6,.092,true)
  }
 }
 flat(ellipse(758,485,19,19,48),0xd7cebc,.092)
 line(ellipse(758,485,17,17,48),.74,granite,.108,true)
 boxGarden(758,485,5.62,5.62,true)
 planters.push([758,485])
 exclude(outline)
}
export function northCourts(exclude,path){
 use('F')
 group('F16_F17_shared_court',0,{source:'NSU map 02 and aerial reference',estimated:true})
 const paths=paving(exclude,path)
 blueWalk(exclude)
 sharedRoof()
 meta.sharedCourt={area:'F',reference:'https://www.nsu.edu.cn/img/article/129/02.jpg',estimated:true,
  note:'切角屋面、东侧连片、广场树列和铺装参照校图与俯视影像。柱距、标高、底层是否架空，以及花池和树种为推测。',
  gridUnit:.5,outlines:[octagon,rect(905.5,414,952,432),entry],paths,columns:columnSamples,trees:planters}
}
export function plantNorthCourts(){
 use('F')
 let i=0
 for(const [u,v]of [...planters,[832.8,420.2]]){
  const [x,z]=loc(u,v),theta=i*2.39,r=.5+.5*cos(i*67.2)
  const central=u===832.8
  const tree=central?'Canopy':i%5===3?'Crown':i%4===0?'Grove':'Sapling'
  plant(tree,x,z,central?3.92:1.56+.65*r,central?9.1:4.43+1.35*r,theta)
  meta.plants.push([x,z])
  const count=central?12:4
  for(let j=0;j<count;j++){
   const a=theta+j*PI*2/count
   const R=central?2.95:.68
   plant('Shrub',x+cos(a)*R,z+sin(a)*R,central?.94:.446,.48+.17*sin(a*3),a)
  }
  i++
 }
 for(const [u,v]of [[880,394.7],[880,450]]){
  for(let j=-3;j<4;j++){
   const [x,z]=loc(u+j*2,v)
   plant('Hedge',x,z,.785,.94+.07*sin(j*2),j*3)
  }
 }
 use('W')
}
