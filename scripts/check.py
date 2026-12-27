from pathlib import Path
import sys
out=Path('web') if '--open' in sys.argv or not Path('sources/field/high1.jpg').exists() else Path('dist')
Path('checks').mkdir(exist_ok=True)
import shapely as s, json,numpy as np
from pyproj import Transformer,Geod
from pyproj.enums import TransformDirection
import csv,io
t=Transformer.from_crs("EPSG:4326","+proj=aeqd +lat_0=30.89 +lon_0=103.595 +ellps=WGS84 +units=m",always_xy=True)
def wgs(x,z):
 lon,lat=t.transform(x,-z,direction=TransformDirection.INVERSE)
 return [round(lon,8),round(lat,8)]
geod=Geod(ellps='WGS84')
def table(name,arr):
 with open(out/(name+'.csv'),'w',encoding='utf-8-sig',newline='')as f:csv.writer(f).writerows(arr)
m=json.load(open(out/'campus.json',encoding='utf8'))
f=[s.Polygon(i['pts']) for i in m['obstacles']]
water=[s.Polygon(q) for q in m['water']]
issues=[]
for i,[w,path] in enumerate(m['paths']):
 l=s.LineString(path)
 hit=[(m['obstacles'][j]['id'],round(x.intersection(l).length,2)) for j,x in enumerate(f) if x.intersection(l).length>.05]
 if hit or any(x.intersects(l) for x in water):
  issues.append([i,w,hit,'water',[(i,round(X.intersection(l).length,2)) for i,X in enumerate(water) if X.intersects(l)],path[:2]])
for i,g in enumerate(f):
 for j,h in enumerate(f[:i]):
  if m['obstacles'][i]['id']!=m['obstacles'][j]['id'] and g.intersection(h).area>.2:issues.append(["Conflict",m['obstacles'][i]['id'],m['obstacles'][j]['id']])
for k in issues: print(k)
delta=[q["delta"] for q in m['control']]
print('mean, median, max',np.mean(delta),np.median(delta),max(delta))
table('对照点',[['校区','位置','OSM 节点','模型东 m','模型北 m','OSM 东 m','OSM 北 m','平面差 m']]+[[q['q'],q['name'],q['id'],q['x'],-q['z'],q['a'],-q['b'],q['delta']] for q in m['control']])
buildings={q['id']:q for q in m['items'] if not q.get('poi')}
rows=[['楼号','名称','校区','估算中心经度 WGS84','估算中心纬度 WGS84','东西轴尺寸 m（校区坐标）','南北轴尺寸 m（校区坐标）','长边或斜翼方位角 °（真北起顺时针，模180）','轴向依据','影像拟合纵轴 °（筛选前）','支持线段数','有效长度占比','主入口方向','模型主层数（估）','模型高度 m（估）','分块数','备注']]
geo=[]
err=[]
def feature(props,typ,xy):
 geo.append(dict(type='Feature',geometry=dict(type=typ,coordinates=xy),properties=props))
for k,q in buildings.items():
 parts=[g['pts'] for g in m['foot'] if g['id']==k]
 # Keep the building wings as independent GeoJSON features to avoid moving touching walls.
 for i,pts in enumerate(parts):
  w=[wgs(*pt) for pt in pts]
  for j,(x,z) in enumerate(pts):
   a,b=pts[j-1]
   az,_,ds=geod.inv(*w[j-1],*w[j])
   err.append(abs(ds-np.hypot(x-a,z-b)))
  feature(dict(id=k,title=q['title'],part=i+1,model_axis_180=q['axis'],entrance=None,inferred_front_deg=q.get('front'),inferred_front_source=q.get('frontSource'),source='school plan + approximate image interpretation',surveyed=False,layer='building'),'Polygon',[w+[w[0]]])
 rows.append([k,q['title'],'主校区' if q['area']=='M' else '新校区',*wgs(q['x'],q['z']),*q['size'],q['axis'] if q['axis'] is not None else '近八角形，无唯一长边',q['method'],q['alignment']['angle'],q['alignment']['n'],q['alignment']['support'],('约 %.1f° · %s'%(q['front'],q['frontSource']))if 'front' in q else '待核',q['levels'],round(q['y']-q['base'],2),len(parts),q['desc']])
for i,pts in enumerate(m['water']):
 feature(dict(id='water'+str(i),layer='water'),'Polygon',[[wgs(*p) for p in pts+[pts[0]]]])
for i,(width,pts) in enumerate(m['paths']):
 approach=next((q['id'] for q in m.get('approaches',[]) if i in q['paths']),None)
 desc={'door_by_inference':approach,'surveyed':False} if approach else {}
 feature(dict(id='path'+str(i),width_assumed_m=width,layer='route',**desc),'LineString',[wgs(*p) for p in pts])
for obj in m['items']:
 if obj.get('poi'):feature(dict(id=obj['id'],title=obj['title'],layer='landmark'),'Point',wgs(obj['x'],obj['z']))
table('楼栋位置与朝向',rows)
(out/'NSU.geojson').write_text(json.dumps(dict(type="FeatureCollection",features=geo),ensure_ascii=False),encoding='utf8')
report=dict(buildings=len(buildings),wings=len(m['foot']),route_centerlines=len(m['paths']),pitches_compared=len(delta),mean_m=np.mean(delta),max_m=max(delta),coordinate_conversion_max_distance_error_m=max(err),issues=issues)
print(report)
Path('checks/geometry.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
assert not issues
