// North drive and the inner side of the west entrance. Distances in the
// M plan are half-metre cells. The rows and edges are estimates from
// https://www.nsu.edu.cn/HTML/image/2025/11/article_4421.html (frame 6804)
// https://www.nsu.edu.cn/HTML/image/2025/01/article_4132.html (frame 331)
// https://www.nsu.edu.cn/HTML/image/article_201.html (twdr_2025_12_b)
// and the field views park00, park03 and env4. Reuse existing materials.
import {area,use,group,loc,g,p,ground,meta,face,quad,post,line,flat,pad,ellipse,smooth,mix,tone} from './mesh.mjs'
import {grid} from './plan.mjs'
import {margin} from './site.mjs'
import {foliage,plant,replaceTrees} from './botany.mjs'
import {tube} from './landmarks.mjs'

const {PI,hypot,cos,sin,abs,ceil}=Math
const M=grid.M,c=cos(M.a*PI/180),s=sin(M.a*PI/180)
function cell(x,z){
 const a=x-M.x,b=z-M.z
 return [M.u+(a*c+b*s)/M.k,M.v+(b*c-a*s)/M.k]
}
const around=(u,v,a,r)=>[u+cos(a)*r,v+sin(a)*r]
const noise=t=>sin(t*583.41+sin(t*99.2)*31.7)
const between=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]

// Keep neighbouring sections joined at their mitres, including at bends.
// Return a function for each section which can also place a narrow joint.
function ribbon(points,closed,step,draw){
 const n=points.length,end=closed?n:n-1
 const sides=points.map(([x,z],i)=>{
  const [a,b]=points[(i+1)%n],L=hypot(a-x,b-z)
  return [(b-z)/L,(x-a)/L]
 })
 const section=points.map(([x,z],i)=>{
  const [a,b]=sides[i===0&&!closed?0:(i+n-1)%n]
  const [u,v]=sides[i===n-1&&!closed?n-2:i]
  const k=1/(1+a*u+b*v)
  return d=>[x+d*(a+u)*k,z+d*(b+v)*k]
 })
 let id=0
 for(let i=0;i<end;i++){
  const j=(i+1)%n,length=hypot(points[i][0]-points[j][0],points[i][1]-points[j][1])
  const m=ceil(length/step)
  for(let b=0;b<m;b++){
   const at=(t,d)=>between(section[i](d),section[j](d),(b+t)/m)
   draw(at,id++,length/m,i===0&&!b,i===end-1&&b===m-1)
  }
 }
}

// The white edge on either side of the grass island is separate from its
// narrow vertical reveal. The underlying road and verge stay in site.mjs.
function median(){
 // Suppress the generic straight kerbs beneath this continuous curved edge.
 margin.push([[571.56,148.12],[621,148.12],[618.95,245],[571.56,245]].map(q=>loc(...q)))
 const inner=smooth([[574,151],[580,151],[610,151],[618.5,151],[619,160],[616.5,236],[614,244],[578,244],[573.4,241],[573.4,158]],3)
 ribbon(inner,true,2.44,(at,i,len)=>{
  const q=(t,d,h)=>g(...at(t,d),h),k=1+.042*noise(i)
  const strip=(d,h,e,y,col,b=1)=>quad(q(0,d,h),q(b,d,h),q(b,e,y),q(0,e,y),col)
  strip(.021,.138,.472,.138,tone(0x99978a,k))
  strip(.472,.138,.472,.061,tone(0x55534e,k))
  strip(.472,.073,.636,.073,0x3c3e3b)
  strip(.636,.079,.837,.079,0xe9e8df)
  strip(.02,.142,.472,.142,0x6e6a60,.021/len)
 })
 line([[559.89,148.8],[559.89,239.6]],.222,0xe7e7dd,.065)
 const east=v=>[632.08-(v-141)*3/110,v]
 for(const [a,b] of [[147.4,166.4],[174.1,240.8]])line([east(a),east(b)],.212,0xe6e5dc,.065)
}

// White low walls following the footpaths east of the lawn. Each section
// has an inset plinth, a slightly proud coping and a recessed mortar joint.
function seat(points){
 ribbon(smooth(points,1,false),false,2.51,(at,i,len,first,last)=>{
  const q=(t,d,h)=>g(...at(t,d),h)
  const side=(d,h,e,y,col)=>quad(q(0,d,h),q(1,d,h),q(1,e,y),q(0,e,y),col)
  const k=.99+.028*noise(i)
  for(const a of [-1,1]){
   side(a*.311,-.032,a*.311,.268,tone(0xbdbdb1,k))
   side(a*.383,.255,a*.383,.346,tone(0xe4e4dd,k))
   side(a*.311,.256,a*.383,.255,0x9a998c)
  }
  side(-.383,.346,.383,.346,tone(0xf6f4ec,k))
  const t=.022/len
  quad(q(0,-.382,.349),q(t,-.382,.349),q(t,.382,.349),q(0,.382,.349),0xafafa4)
  for(const end of [0,1])if(end?last:first){
   for(const [w,h,y] of [[.311,-.032,.257],[.383,.255,.346]])
    quad(q(end,-w,h),q(end,-w,y),q(end,w,y),q(end,w,h),0xd6d4ca)
  }
 })
}
function gardenWalk(){
 // Restrict the light paving to visible connections. The original curves
 // continue underneath and beyond the oblique camera's field of view.
 const lane=smooth([[636.34,140.2],[641.9,140.2],[653.5,143.7],[665.32,156.8],[670.23,168.1],[667.3,182.62]],2,false)
 line(lane,6.41,0x87877d,.032)
 line(lane,6.02,0xd2c7af,.041)
 seat([[640.2,148.2],[645.7,150.3],[651.1,155.6],[656.2,163.8],[660.9,171.4],[662.36,176.6]])
 seat([[655.6,128.2],[655.2,133.2],[661.4,139.9],[673.6,147.1],[684.3,149.84]])
 seat([[730.5,185.9],[735.1,193.6],[734.2,198.7]])
 // Flush circular inspection cover just in from the driveway.
 const center=[638.75,140.4]
 for(const [r,h,col] of [[.708,.049,0x484842],[.634,.054,0x77776f],[.535,.058,0x52524f]])
  flat(ellipse(...center,r,r,16),col,h)
}

// Earth, a few dry leaves and narrow blades below selected trunks. Blade
// bases are shaded separately. These are small two-sided folded surfaces,
// with no additional instanced tree types, billboards or alpha passes.
function root(u,v,r,y,clumps=0){
 const circle=ellipse(u,v,r,r,11).map(([x,z],i)=>{
  const k=.92+.121*noise(i+u)
  return g(mix(u,x,k),mix(v,z,k),y+.009)
 })
 for(let i=0;i<11;i++){
  const rim=tone(0x696345,.97+.14*noise(i+v))
  face(g(u,v,y+.026),circle[(i+1)%11],circle[i],rim,undefined,{mat:3,tints:[0x3f3729,rim,rim]})
 }
 for(let i=0;i<6;i++){
  const a=i*2.4+u,rho=r*(.53+noise(v+i)*.23)
  const [x,z]=around(u,v,a,rho),l=.14+.05*noise(i-u),b=a+sin(v+i)
  const pt=(yaw,d,h)=>g(...around(x,z,yaw,d),y+h)
  face(pt(b,l,.025),pt(b+PI*.5,.042,.032),pt(b+PI,l,.024),tone(0x9a7e45,.95+.22*sin(i*v)),pt(b-PI*.5,.052,.029))
 }
 for(let j=0;j<clumps;j++){
  const angle=v+2*PI*j/clumps+.21*noise(u+j)
  const [x,z]=around(u,v,angle,r*(.82+.23*sin(v+j)))
  const base=g(x,z,y+.004)
  for(let i=0;i<9;i++){
   const a=i*2.39+.9*noise(x+i),l=.39+.2*noise(z-i)
   const h=.24+.092*sin(i*9.1+x)-.19*l
   const [m,n]=around(x,z,a,l*.37)
   const left=g(...around(m,n,a-PI*.5,.037),y+h)
   const right=g(...around(m,n,a+PI*.5,.034),y+h)
   const tip=g(...around(x,z,a,l),y+h*.67)
   const col=tone(0x73853c,.96+.25*sin(a+v))
   face(base,left,right,col,undefined,{mat:3,tints:[0x384125,col,col]})
   face(left,tip,right,col,undefined,{mat:3,tints:[col,tone(col,1.14),col]})
  }
 }
}
function prop(u,v,large=false){
 const h=large?1.59:1.29,w=large?.32:.134,y=ground(u,v)+h
 post(u,v,w+.044,y-.065,y+.05,0x574a38,8)
 for(let i=0;i<3;i++){
  const a=u+2*PI*i/3
  tube(g(...around(u,v,a,large?1.69:1.29),-.015),g(...around(u,v,a,w),h+.085),.039,.03,0x887254,3,5)
 }
}

// The west row has much broader crowns. Along the opposite side keep the
// narrower silhouettes and wooden braces seen in the reverse views.
function avenueTrees(clear,stats){
 const cut=new Set()
 for(const [x,z,,h] of foliage){
  if(h>1.74)continue
  const [u,v]=cell(x,z)
  if(abs(u-555)<.025&&v>=139.98&&v<233||abs(u-638)<.025&&v>=133.98&&v<239||
     v>215.8&&v<234.2&&abs(u-(633+(v-234)/20.25))<.025)cut.add(x+'|'+z)
 }
 stats.clearedLow=cut.size
 replaceTrees((x,z)=>cut.has(x+'|'+z))
 const put=(type,u,v,r,h,brace)=>{
  const [x,z]=loc(u,v)
  if(!clear(x,z,.98)||meta.plants.some(([a,b])=>(a-x)**2+(b-z)**2<1.84**2))return
  plant(type,x,z,r,h,u*2.1+v)
  meta.plants.push([x,z])
  meta.photoTrees.push({id:'N',u,v,height:h})
  root(u,v,brace?.653:.913,0)
  if(brace)prop(u,v)
  stats[brace?'young':'mature']++
 }
 for(const [i,v] of [147.5,155.4,165,175.1,185,195.2,208.9,218.5,228.5,237.5].entries())
  put(['Grove','Canopy','Crown'][i%3],556.12+.18*noise(v),v,3.24+.32*noise(i),10.15+1.19*sin(i+4),false)
 for(const v of [153.5,161.2,178.9,188,198.4,208.1,218.2,227.3,237.6])
  put('Sapling',635.56-(v-141)*3/110+.12*noise(v),v,1.48+.243*cos(v*2),5.79+.69*sin(v),true)
}

// Follow the existing level roundabout instead of projecting this band onto
// the sloping road. Use the same subdivision as the original stone lip.
function island(){
 const y=ground(126,1019)+.109
 ribbon(ellipse(126,1019,18.64,18.64,72),true,2,(at,i,len)=>{
  const q=(t,d,h)=>p(...at(t,d),y+h),k=1+.119*noise(i)
  const strip=(d,h,e,z,col,b=1)=>quad(q(0,d,h),q(b,d,h),q(b,e,z),q(0,e,z),col)
  strip(.035,-.128,.035,.154,tone(0x565954,k))
  strip(.035,.154,.01,.169,0xadaea7)
  strip(.01,.169,-.391,.169,tone(0x797e7c,k))
  const t=.026/len
  strip(.041,-.11,.041,.151,0x383a38,t)
  strip(.012,.173,-.393,.173,0x494d4c,t)
 })
}

function treeBed(u,v){
 const outline=[[u-2.27,v-2.26],[u+2.27,v-2.26],[u+2.27,v+2.26],[u-2.27,v+2.26]]
 pad(u-2.26,v-2.25,u+2.26,v+2.25,0x535839,.099)
 ribbon(outline,true,2.32,(at,i)=>{
  const q=(t,d,h)=>g(...at(t,d),h),k=1+.062*noise(i+u)
  const strip=(d,h,e,y,col)=>quad(q(0,d,h),q(1,d,h),q(1,e,y),q(0,e,y),col)
  strip(0,.039,0,.189,tone(0x434a42,k))
  strip(0,.189,-.249,.189,tone(0x898d7e,k))
  strip(-.249,.189,-.249,.093,tone(0x46513e,k))
  strip(-.317,.114,-.364,.251,tone(0x34452a,k))
  strip(-.364,.251,-.57,.269,tone(0x526533,k))
  strip(-.57,.269,-.57,.092,0x364325)
  for(let j=0;j<13;j++){
   const a=(j+.36)/13,h=.26+.029*noise(i*13+j)
   face(q(a-.04,-.36,.23),q(a,-.29,h+.062),q(a+.085,-.55,.263),tone(0x617535,.96+.23*noise(i+j+v)))
  }
 })
 root(u,v,1.18,.099,7)
}

// Register small planting features to real instances, not to rounded plan
// coordinates. Skip an empty bed if the canopy source changes in future.
function plantedEdges(stats){
 island()
 // The grey apron continues through the two portals with no kerb across it.
 margin.push([[169.5,999.6],[247.53,997.2],[247.53,1033.5],[169.5,1024.25]].map(q=>loc(...q)))
 flat([[198,999.7],[205,997.5],[247.1,997.5],[247.1,1033.4],[204.9,1033.4],[199.51,1023.74]],0xd2c7af,.078)
 for(const [x,z,,h] of foliage){
  if(h<4)continue
  const [u,v]=cell(x,z)
  if([[218.2,1001.1],[238.7,1001.5],[212.2,1029.8],[237.7,1024.5]].some(([m,n])=>hypot(u-m,v-n)<.92)){
   treeBed(u,v)
   stats.wells++
  }else if(u>162&&u<168&&(v>979&&v<999.1||v>1048&&v<1061)){
   root(u,v,.91,0,6)
   stats.understory++
  }else if(hypot(u-382.1,v-128.4)<.64||hypot(u-380.4,v-188.8)<.64){
   prop(u,v,true)
   root(u,v,1.21,0,5)
   stats.bracedLibrary++
  }
 }
}

export function avenueDetail(clear){
 const previous=area
 use('M')
 const stats={estimated:true,clearedLow:0,mature:0,young:0,wells:0,understory:0,bracedLibrary:0}
 group('Avenue_details_M',3,{estimated:true})
 median()
 gardenWalk()
 avenueTrees(clear,stats)
 plantedEdges(stats)
 meta.avenueDetail=stats
 use(previous)
}
