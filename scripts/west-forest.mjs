// West entrance. Ground positions are half-metre plan cells. Heights and
// planting distances are estimated from two eastward views of the gate.
// https://www.nsu.edu.cn/HTML/image/2019/04/article_2503.html (frame 6113)
// https://www.nsu.edu.cn/HTML/image/article_201.html (twdr_2025_12_b)
// Foliage colour is a visual match, not an identification of the cultivars.
import {plant,replaceTrees} from './botany.mjs'
import {group,meta,tone} from './mesh.mjs'
import {grid,project} from './plan.mjs'
import {siteFrame,paint} from './barrier-parts.mjs'

const {sin,cos,PI,hypot}=Math
const angle=grid.M.a*PI/180
const us=cos(angle),vs=sin(angle)
function local(x,z){
 const a=x-grid.M.x,b=z-grid.M.z
 return [grid.M.u+2*(a*us+b*vs),grid.M.v+2*(b*us-a*vs)]
}

// These are narrow patches of verge, avoiding the basketball hedge, the
// entrance lanes and the open view across the roundabout to the stone portals.
function replacePatch(u,v){
 // Six generic path shrubs used to overhang the asphalt and the B1 wall.
 // Border generation still consumes its normal sequence before this trim.
 if(u>165.9&&u<177.6&&Math.abs(v-1005)<.01)return true
 return u>61&&u<137&&((v>943&&v<998)||(v>1040&&v<1083))||
        u>160&&u<171&&((v>968&&v<1000)||(v>1044&&v<1078))
}

const patches=[
 // Joined oval crowns between the rail and the flags.
 ['Grove',82.1,946.7,2.54,8.18],['Canopy',82.7,952.7,2.85,8.46],
 ['Grove',82.6,958.9,2.76,8.44],['Canopy',83.1,965.2,2.81,8.16],
 ['Grove',83.3,971.8,2.7,8.31],['Canopy',84.6,978,2.76,7.93],
 ['Grove',87.8,984.5,2.45,7.96],['Canopy',89.8,992.3,2.53,7.36],
 // The taller clumps stand beyond the row of poles, with a gap on the street side.
 ['Canopy',111,948.1,4.53,12.66],['Grove',110.1,958.6,4.58,13.61],
 ['Canopy',111.4,970,4.27,12.09],['Crown',108.9,981.2,4.29,10.8],
 ['Grove',122.3,951.4,4.12,12.2],['Grove',123.1,964.3,5.6,13.55],
 ['Canopy',122.4,977.9,5.38,12.81],['Crown',133.1,948.8,3.76,9.4],
 ['Grove',132.1,959,4.12,10.24],['Canopy',131.9,970.3,4.51,11.11],
 ['Grove',132.6,982.4,4.6,11.8],
 // Lower, dark foliage on the street side of the fence.
 ['WestPlum',67.4,945.2,2.2,4.18],['WestPlum',69.2,951.3,2.42,4.43],
 ['WestPlum',67.6,957,2.27,4.09],['Sapling',70.8,962.7,1.94,5.2],
 ['WestPlum',69.3,968.4,2.46,4.87],['WestPlum',72,974.3,2.37,5.09],
 ['Crown',70.4,982.3,3.29,7.1],['Canopy',71.7,989.3,2.75,7.39],
 ['Grove',69.9,997.1,3.01,6.76],['Sapling',63.4,992.7,1.88,4.82],
 // South verge and its high, sharply pointed skyline.
 ['Canopy',73.7,1044.1,2.38,7.66],['Crown',71.8,1050.9,2.66,7.45],
 ['WestPlum',70.2,1057.9,2.18,4.34],['WestPlum',73.8,1063.7,2.33,4.1],
 ['Grove',76,1070.4,2.46,7.22],['Canopy',75.7,1077.2,2.55,7.6],
 ['Grove',88.4,1044.7,2.45,8.38],['Canopy',88.9,1051.6,2.98,8.89],
 ['Crown',88.4,1058.6,3.22,8.04],['Grove',88.1,1066.4,3.53,8.73],
 ['WestPlum',87.9,1073,2.36,4.7],['Canopy',88.1,1079.6,3.5,9.03],
 ['Grove',98.3,1050.7,4.18,10.92],['WestPlum',98.3,1059.2,2.14,5.17],
 ['Canopy',98.9,1068.5,4.14,9.13],['WestCypress',103.6,1080.6,2.34,13.5],
 ['Canopy',108,1054.5,3.94,10.82],['Grove',117.8,1055.1,3.54,10.32],
 ['Crown',127.7,1053.7,3.92,9.65],['Canopy',137.9,1053.6,3.81,10.34],
 ['Grove',111,1066.8,4.92,12.53],['Canopy',111.5,1077.7,3.82,10.12],
 ['WestCypress',120.6,1063.8,2.36,16.65],['WestCypress',137.5,1064.5,2.38,18.15],
 ['WestCypress',129.4,1072,2.21,18.75],['WestCypress',138.1,1079.4,2.37,19.71],
 ['WestCypress',118.2,1082.8,2.38,15.97],['Grove',126.9,1081,4.24,10.08],
 // The facade trees are elongated along the street. Their depth is limited
 // to keep the back of each crown in front of the B1 / C1 windows.
 // 2019 2503/6113 locates the row. The taller middle crowns and the
 // clipped shrubs below the B1 glazing follow the later winter photograph.
 ['Canopy',162.5,973.8,3.83,12.26,.78],['Grove',163,979.9,3.68,13.36,.76],
 ['Crown',164.1,989.1,3.17,11.57,.82],['Grove',165.1,998.05,3.98,14.69,.73],
 ['Grove',163.6,1048.8,3.81,10.46,.76],['Canopy',164.1,1054.4,3.29,11.55,.74],
 ['Crown',165.1,1060.2,3.19,9.19,.73],['Grove',165.1,1072.5,3.79,9.23,.73],
 ['Shrub',173.65,1003.29,.83,1.39],['Shrub',164.7,973.13,.81,1.02]
]

function pennants(clear){
 // Nine tops visible in the older overflight. Fitting the ring and the
 // portal corners gives a pitch near 2.8 m. Current flags and colours vary.
 const palette=[0xedece4,0x51769a,0x79b5ae,0xd7dacc,0xb64143,0x84a5bd,0xf4f1ea,0x58a8ac,0xeeeae0]
 group('Gate_W_flags')
 for(const [i,color] of palette.entries()){
  const u=98,v=942.4+i*5.59,[x,z]=project('M',u,v)
  if(!clear(x,z,.29))continue
  const f=siteFrame('M',u,v,0,false)
  f.column(0,0,.41,.41,-.1,.184,0xcac8be,paint.concrete)
  f.post(0,0,.069,.17,9.43,0xc6c9c6,paint.steel,8,.039)
  f.post(0,0,.063,9.43,9.52,0xd7c9a8,paint.steel)
  // Loose cloth droops along the pole with a shallow, different wave per banner.
  const cloth=(u,t)=>[
   .05+u*(.38+.16*sin(5*i))+.102*sin(t*4.8+u*5+i)*u,
   9.29-t*1.22-u*(.96+.14*sin(i+.34))-.05*sin(u*7+t+i),
   .016+.31*u+.064*sin(8*u+3*t+i*.63)*u
  ]
  for(let j=0;j<8;j++)for(let k=0;k<4;k++){
   const a=j/8,b=(j+1)/8,c=k/4,d=(k+1)/4
   f.quad(cloth(a,c),cloth(b,c),cloth(b,d),cloth(a,d),tone(color,.91+.09*cos(6*a+i)))
  }
  meta.plants.push([x,z])
 }
}

export function westForest(clear){
 replaceTrees((x,z)=>replacePatch(...local(x,z)))
 meta.photoTrees=meta.photoTrees.filter(q=>q.id!=='W'||!replacePatch(q.u,q.v))
 pennants(clear)
 for(const [kind,u,v,r,h,sx=1] of patches){
  const [x,z]=project('M',u,v)
  const small=kind==='Shrub'
  if(!clear(x,z,small?.27:.53))continue
  if(meta.plants.some(([a,b])=>hypot(x-a,z-b)<(small?.68:1.41)))continue
  const yaw=sx<1?(v%2<1?0:PI)-angle:(u*2.91+v*.43)%(2*PI)
  plant(kind,x,z,r,h,yaw,sx)
  if(!small)meta.plants.push([x,z])
  meta.photoTrees.push({id:'W',u,v,height:h})
 }
}
