import {readFileSync} from 'node:fs'
const archive=f=>'https://www.nsu.edu.cn/images/video/2020/'+f+'_b.jpg'
const campus=f=>'https://www.nsu.edu.cn/img/article/31/0'+f+'_b.jpg'
const recruit=t=>'https://zs.nsu.edu.cn/upload/img/202405/20240531_'+t+'.png'
const field=t=>'https://img.nsu.edu.cn/upload/2024/12/20241210_'+t+'.jpg'
const views=[
 ['N','北正门与校名石墙','fj16',archive('drfj_2020_16')],
 ['N2','俯看北门中轴','park00',field('100549')],
 ['A11','华天图书馆门厅近景','env3',campus(3)],
 ['LIB','华天图书馆 · 东侧双翼','env4',campus(4)],
 ['A3','草坪对面的教学楼','high20',archive('drjz_2020_20')],
 ['A4','面向草坪的开敞庭院','park09',field('100824')],
 ['T','钟楼广场','high1',archive('drjz_2020_1')],
 ['TOP','钟楼的拱檐','high14',archive('drjz_2020_14')],
 ['L','中央草坪与钟楼','env2',campus(2)],
 ['HILL','从南湖看情人坡','park02',field('100626')],
 ['TREE','草坪上的金属树','park14',field('100933')],
 ['WIDE','草坪宽幅 · A6 到钟楼','refnew00',recruit('163742')],
 ['J','湖畔步道','refnew01',recruit('163800')],
 ['K','隔湖看钟楼','refnew02',recruit('163857')],
 ['RED','教学楼的红窗格','high8',archive('drjz_2020_8')],
 ['GREY','石墙和连廊','high13',archive('drjz_2020_13')],
 ['W2','西侧环岛与立体字','park03',field('100644')],
 ['FN','东软健康园南入口','park12',field('100904')],
 ['FC','健康园的连廊','park08',field('100809')],
 ['FA','健康园的熊猫庭院','park13',field('100921')],
 ['MEET','体育场 · 第十一届运动会','games26','https://img.nsu.edu.cn/upload/2026/6/20260602_101712.jpg'],
 ['GAMES','体育场 · 第九届运动会','games24','https://img.nsu.edu.cn/upload/2024/6/20240604_170737.jpg'],
 ['STAND','球网后的看台顶棚','canopy',archive('drfj_2020_3')],
 ...[['RIDGE','南湖与山脊','fj',24],['BANK','北湖步道与 A4','fj',4],['LOTUS','荷叶与钟楼','fj',13],['REFLECT','南湖的倒影','fj',18],['W','西门环岛','fj',15],['GATE','红大门内侧','jz',11],['WOOD','林间望钟楼','fj',14],['RIVER','弯道与湖岸','fj',20],['PAN','隔水看草坪','fj',12],['A1OLD','A1 的旧图书馆门厅','jz',6],['A7','A7 石墙与玻璃','jz',23],['A10','风雨操场','jz',18]].map(([id,title,c,n])=>{
 const f='dr'+c+'_2020_'+n;return [id,title,f+'_b',archive(f)]
 })
]
export function photographs(poster=null){
 return views.map(([id,title,stem,url])=>{
 if(poster)return {id,title,url,src:poster(id)}
 let f=readFileSync('sources/field/'+stem+'.jpg')
 return {id,title,stem,url,src:'data:image/'+(f[0]===137?'png':'jpeg')+';base64,'+f.toString('base64')}
 })
}
