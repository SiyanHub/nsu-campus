"""Check the forward view at each selectable walk start against the exported mesh.
Plants, dynamic objects and scenery are outside this eye-level building test.
The checks use model metres, not surveyed clearances or permission to enter.
"""
from pathlib import Path
import json,math,sys,struct
import numpy as np

folder=Path('web' if '--open' in sys.argv else 'dist')
scene=json.loads((folder/'campus.json').read_text(encoding='utf8'))
starts=json.loads(Path('checks/minimap.json').read_text(encoding='utf8'))['stops']
glb=(folder/'NSU.glb').read_bytes()
n=struct.unpack_from('<I',glb,12)[0]
doc=json.loads(glb[20:20+n])
def access(i):
 a=doc['accessors'][i]
 v=doc['bufferViews'][a['bufferView']]
 assert not v.get('byteStride')
 size=3 if a['type']=='VEC3' else 1
 return np.frombuffer(glb,{5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']],size*a['count'],
    28+n+a.get('byteOffset',0)+v.get('byteOffset',0)).reshape((-1,3))

fixed={i['id']for i in scene['items']if i.get('size')}|{'T','N','W','SIDE','Stands','F16_F17_shared_court'}
sections=[]
for mesh in doc['meshes']:
 if mesh['name']not in fixed and not mesh['name'].startswith('Walkway_'):continue
 for p in mesh['primitives']:
  vertices=access(p['attributes']['POSITION'])
  a=doc['accessors'][p['attributes']['POSITION']]
  sections.append((np.array(a['min']),np.array(a['max']),vertices,access(p['indices'])))
def nearby(origin,distance):
 rows=[]
 for low,high,vertices,idx in sections:
  if np.any(low>origin+distance)or np.any(high<origin-distance):continue
  v=vertices[idx]
  hit=np.all((v.min(axis=1)<origin+distance)&(v.max(axis=1)>origin-distance),axis=1)
  if hit.any():rows.append(v[hit])
 if not rows:return None
 a,b,c=np.concatenate(rows).astype(float).transpose((1,0,2))
 return a,b-a,c-a
def cast(geometry,origin,direction,limit):
 if geometry is None:return limit
 a,u,v=geometry
 p=np.cross(direction,v)
 det=np.einsum('ij,ij->i',p,u)
 mask=np.abs(det)>1e-8
 d=np.divide(1.,det,where=mask,out=np.zeros_like(det))
 t=origin-a
 r=np.einsum('ij,ij->i',t,p)*d
 q=np.cross(t,u)
 s=np.einsum('ij,j->i',q,direction)*d
 f=np.einsum('ij,ij->i',v,q)*d
 return float(f[mask&(r>=-1e-6)&(s>=-1e-6)&(r+s<=1.000001)&(f>.0001)].min(initial=limit))
def direction(yaw,pitch):
 a,b=math.radians(yaw),math.radians(pitch)
 return np.array([math.sin(a)*math.cos(b),math.sin(b),-math.cos(a)*math.cos(b)])
results=[]
for start in starts:
 origin=np.array(start['eye'])
 near=nearby(origin,8.)
 grid=[round(cast(near,origin,direction(start['yaw']+dx,start['pitch']+dy),8.),4)
       for dy in [-8,0,8]for dx in [-18,0,18]]
 overhead=cast(near,origin,np.array([0.,1.,0.]),8.)
 results.append(dict(id=start['id'],centre=grid[4],clear=sum(s>3.0 for s in grid),grid=grid,overhead=round(overhead,3)))
report=dict(limit_m=8,starts=results,minimumCentre=min(q['centre']for q in results),minimumAboveEye=min(q['overhead']for q in results))
Path('checks/visibility.json').write_text(json.dumps(report,indent=1),encoding='utf8')
print(len(results),'walk starts, shortest view',report['minimumCentre'],'m, shortest headroom over eye',report['minimumAboveEye'],'m, capped at 8 m')
failures=[k for k in results if k['centre']<3 or k['clear']<6 or k['overhead']<.38]
assert len(starts)>=26 and len({s['id']for s in starts})==len(starts)
assert not failures,failures
