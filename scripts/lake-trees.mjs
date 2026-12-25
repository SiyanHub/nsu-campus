import {plant} from './botany.mjs'
import {project} from './plan.mjs'
import {meta} from './mesh.mjs'
// Soft sightline constraints. A canopy in a photograph does not identify an
// exact trunk, or even a species. The placement search keeps roads and water clear.
const references=[
 ['RIDGE',414,858,5.33,13.72,'Crown'],['RIDGE',427,856,4.2,7.55,'Willow'],['RIDGE',419,841,4.32,8.18,'Willow'],
 ['RIDGE',388,835,6.14,14.12,'Grove'],['RIDGE',355,817,5.38,13.44,'Canopy'],['RIDGE',388,815,4.11,9.31,'Crown'],
 ['RIDGE',396,812,1.96,3.95,'Crown'],['RIDGE',393,806,2.25,4.8,'Grove'],['RIDGE',389,791,3.07,6.53,'Crown'],
 ['RIDGE',366,777,6.26,15.62,'Canopy'],['RIDGE',366,760,7.4,21.37,'Grove'],['RIDGE',388,755,6.35,16.1,'Crown'],['RIDGE',386,744,5.72,14.3,'Canopy'],
 ['RIDGE',410,777,4.69,8.85,'Grove'],['RIDGE',408,788,4.59,8.43,'Grove'],['RIDGE',405,771,4.8,9.28,'Canopy'],['RIDGE',409,728,5.12,13.64,'Crown'],['RIDGE',411,709,4.08,9.85,'Crown'],
 ['WIDE',440,623,4.17,7.84,'Willow'],['WIDE',414.7,601.6,4.52,8.53,'Willow'],
 ['WIDE',451,614,2.66,6.77,'Willow'],['WIDE',456,544,3.26,7.15,'Canopy'],
 ['WIDE',471,553,3.1,5.44,'Grove'],['WIDE',495,561,1.51,2.63,'Grove'],
 ['WIDE',513,568,2.15,4.74,'Grove'],['WIDE',532,556,3.07,5.57,'Canopy'],
 ['WIDE',543,546,3.02,6.39,'Canopy'],['WIDE',417,571,1.65,6.81,'Ginkgo'],
 ['LOTUS',414,607,3.34,9.54,'Willow'],['LOTUS',451,555,2.2,5.62,'Crown'],
 ['RIVER',453,495.6,1.16,3.36,'Sapling'],['RIVER',465.8,490.3,1.09,3.37,'Sapling'],
 ['RIVER',488,493,1.18,3.89,'Sapling'],['RIVER',502,493,1.19,3.62,'Sapling'],
 ['J',461,557,2.38,5.45,'Willow'],['J',519,541,2.76,4.71,'Willow'],
 ['J',545,539,2.83,4.9,'Willow'],['J',581,516,2.91,8.4,'Willow'],
 ['J',511,575,3.16,9.93,'Willow'],['J',558,541,3.3,12.05,'Cedar'],
 ['J',560,469,1.6,7.53,'Ginkgo'],['J',574,456,1.43,6.2,'Crown'],
 ['BANK',606,518,3.87,7.27,'Willow'],['BANK',660,531,3.87,8.44,'Willow'],
 ['BANK',709,568,3.32,8.12,'Willow'],['BANK',748,586,3.88,9.3,'Willow'],
 ['TREE',710,589,2.9,12.75,'Cedar'],['TREE',696,589,3.06,11.5,'Cedar'],
 ['PAN',669,912,4.3,9.2,'Grove'],['PAN',650,894,2.47,7.75,'Willow'],
 ['K',562,914.5,4.37,9.15,'Grove'],['K',593,913,4.31,8.92,'Grove'],
 ['REFLECT',598,910,4.17,7.64,'Canopy'],['PAN',634.92,909.71,3.29,8.39,'Crown'],['K',641.1,909.9,3.7,7.52,'Grove'],['REFLECT',548,919,4.33,9.57,'Grove'],
 ['REFLECT',497,809,3.1,6.92,'Willow'],['REFLECT',537,836,2.4,6.41,'Grove'],
 ['REFLECT',576,836,1.83,3.52,'Crown'],['K',628.8,841,.89,3.04,'Sapling'],['K',646.5,836.4,2.46,5.05,'Crown'],['K',652.5,830.5,2.26,5.7,'Grove'],['K',619,822,1.43,4.96,'Sapling'],
 ['REFLECT',651,824,2.84,6.32,'Grove'],['K',696,800,3.62,8.8,'Willow'],
 ['K',700,779,4.45,9.36,'Willow'],['PAN',484,790,3.41,7.32,'Willow'],
 ['HILL',470,575,1.23,2.92,'Grove'],['HILL',590,556,3.79,10.91,'Cedar'],
 ['HILL',573,554,3.46,9.63,'Cedar'],['HILL',547,558,2.62,5.8,'Willow'],
 ['HILL',742,679,5.32,10.17,'Grove'],['HILL',704,693,2.25,5.2,'Crown'],
 ['HILL',727,717,2.11,5.22,'Canopy'],['HILL',410,724,4.36,11.16,'Canopy'],
 // Young tree row in front of A4. Back-projected on the south margin in drfj_2020_20.
 ...[470.7,475.32,479.4,483.11,486.17,489.06,492.18,495.3,498.7,503.67].map((u,i)=>
    ['RIVER',u,471.5+.17*Math.cos(i*2),1.16+.13*Math.sin(i*2.3),3.32+.18*Math.cos(i*2.8),'Sapling']),
 ['RIVER',513.6,464.5,3.05,6.82,'Canopy'],['RIVER',512.3,460.5,2.76,6.38,'Grove'],
 ['RIVER',532.5,469,1.09,2.63,'Sapling'],['RIVER',536.51,468.7,1.19,2.47,'Sapling'],
 ['RIVER',539.81,465.8,1.23,2.97,'Sapling'],['RIVER',541.26,453.7,1.17,3.44,'Crown'],
 ['RIVER',560.42,446,1.87,5.92,'Ginkgo'],['RIVER',566.1,445.53,1.41,4.41,'Ginkgo'],
 ['RIVER',568.21,451.7,1.92,5.79,'Ginkgo'],['J',598.1,446.2,2.22,6.93,'Ginkgo'],
 // Ground points projected from the report cover. Some trees also appear
 // on 36424. No claim that these are current specimens, sizes or species.
 ['COVER',620.85,428.89,1.55,2.33,'Crown'],['COVER',630.61,439.11,1.31,2.52,'Grove'],
 ['COVER',637.1,441.08,1.43,6.28,'Cedar'],['COVER',646.8,444.9,1.34,5.72,'Cedar'],
 ['COVER',748.7,479.4,5.71,14.8,'Crown'],['COVER',743.33,473.2,3.21,8.79,'Canopy'],
 ['COVER',759.9,478.13,4.51,12.85,'Grove'],['COVER',751.7,512.1,2.64,8.56,'Ginkgo'],
 ['COVER',747,503.8,2.35,7.24,'Ginkgo'],['COVER',654.6,486.24,1.91,6.54,'Ginkgo'],
 ['COVER',664.3,490.1,2.05,6.52,'Ginkgo'],['COVER',630.4,458.24,1.77,5.39,'Ginkgo'],
 ['COVER',636.4,475.56,1.72,5.69,'Ginkgo'],['COVER',608,465.09,1.68,5.58,'Sapling'],
 ['L',616.9,552.4,3.99,12.35,'Cedar'],['L',625.4,554.6,3.61,11.82,'Cedar'],
 ['L',609.9,550.3,3.24,10.77,'Cedar'],['L',597.8,547.16,2.16,6.15,'Willow'],
 ['L',600.61,551.54,3.52,6.31,'Grove'],['L',734.8,608.97,3.04,10.99,'Ginkgo'],
 ['L',696.1,546.62,1.1,3.57,'Sapling'],['L',677.4,554.6,1.26,3.15,'Sapling'],
 ['L',789.2,551.1,4.31,10.58,'Cedar'],['L',782.4,555.2,4.65,9.78,'Canopy']
]
export function waterside(clear){
 const list=meta.bankTrees=[]
 let id=0
 for(const [source,U,V,r,h,name]of references){
  id++
  search:for(let l=0;l<=5.61;l+=.82)for(let t=.51;t<6.5;t+=l?.456:7){
   const u=U+l*Math.cos(t),v=V+l*Math.sin(t),[x,z]=project('M',u,v)
   if(!clear(x,z,.64))continue
   if(meta.plants.some(([a,b])=>(x-a)**2+(z-b)**2<Math.max(1.45,r*.7)**2))continue
   if([[414.83,620.49],[434.33,519.49],[414.787,566.107],[627.557,916.728],[592.74,910.99],[606.021,921.166]].some(([a,b])=>(u-a)**2+(v-b)**2<15))continue
   plant(name,x,z,r,h,id*2.41)
   meta.plants.push([x,z])
   list.push({source,u,v,r,h})
   break search
  }
 }
}
