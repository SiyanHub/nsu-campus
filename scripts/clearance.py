"""Supplement footprint collisions with cross-sections of the actual GLB.

The survey is virtual. A wall, window bay, column or upright can project
farther out than its labelled roof footprint. Extract its sections at four
heights measured relative to the walkable surface. This is additional
clearance for the model; it makes no claim about site safety or access.
"""
import json,struct
from pathlib import Path
import numpy as np
import shapely as s
from shapely.ops import split

samples=(.625,1.09,1.52,1.77)
def floor(scene,points):
 x,z=points.T
 raw=x*scene['plane'][1]+z*scene['plane'][2]
 profile=np.array(scene['profile'])
 y=np.where((raw>=profile[0,0])&(raw<=profile[-1,0]),np.interp(raw,*profile.T),raw)
 from groundshape import rises
 y=y+rises(scene,x,z)
 landings=scene.get('lakeTerraces') or ([scene['lakeTerrace']] if scene.get('lakeTerrace') else [])
 for t in landings:
  ids=np.where((np.abs(x-t['x'])<=7)&(np.abs(z-t['z'])<=7))[0]
  if ids.size:
   g=scene['grid']['M']
   c=np.cos(np.deg2rad(g['a']));sn=np.sin(np.deg2rad(g['a']))
   dx=(x[ids]-g['x'])/g['k'];dz=(z[ids]-g['z'])/g['k']
   u=g['u']+dx*c+dz*sn;v=g['v']+dz*c-dx*sn
   join=np.interp(u,*np.asarray(t['join']).T)
   inside=(v>=t['front'])&(v<=join)&(u>=t['left'])&(u<=t['right'])
   inside&=(v>=t['heel'])|((u>=t['west'])&(u<=t['east']))
   rise=np.clip((v-t['heel'])/(t['crest']-t['heel']),0.,1.)
   foot=t['landing']+rise*(t['upper']-t['landing'])
   q=np.clip((v-t['crest'])/(join-t['crest']),0.,1.)
   elevation=foot+q*(y[ids]+.045-foot)
   y[ids[inside]]=elevation[inside]
 steps=scene.get('f12Stairs',[])
 if steps:
  nodes=np.array([s['start']for s in steps]+[steps[-1]['end']])
  margin=max(s['width']for s in steps)*.5+.25
  ids=np.nonzero(np.all((points>=nodes.min(axis=0)-margin)&(points<=nodes.max(axis=0)+margin),axis=1))[0]
  if len(ids):
   best=np.full(len(ids),np.inf)
   for i,f in enumerate(steps):
    a,b=nodes[i],nodes[i+1]
    length=np.linalg.norm(b-a)
    axis=(b-a)/length
    delta=points[ids]-a
    d=delta@axis
    t=np.clip(d,0,length)
    r2=np.sum((delta-t[:,None]*axis)**2,axis=1)
    keep=(r2<best)&(r2<=(f['width']*.5+.085)**2)
    if not i:keep&=d>=-.24
    if i==len(steps)-1:keep&=d<=length+.71
    y[ids[keep]]=f['y0']+(f['y1']-f['y0'])*t[keep]/length
    best[keep]=r2[keep]
 # The two galleries have bowed risers, not straight rectangular flights.
 arc=scene.get('a8')
 if arc:
  ids=np.where((np.abs(x-arc['x'])<40)&(np.abs(z-arc['z'])<25))[0]
  if ids.size:
   dx,dz=x[ids]-arc['x'],z[ids]-arc['z']
   u=dx*arc['ux']+dz*arc['uz'];v=dz*arc['ux']-dx*arc['uz']
   h=np.where(u>0,arc['east'],arc['west'])-v*arc['fall']
   depth=arc['crown']-arc['bend']*v*v-np.abs(u)
   progress=np.clip((depth+.14)/arc['run'],0,1)
   inside=(np.abs(u)>=arc['wall']-.15)&(np.abs(v)<=arc['half']+.05)
   y[ids]+=np.maximum(0,h-y[ids])*progress*inside
 for f in scene['stairs']:
  dx,dz=x-f['x'],z-f['z']
  extent=f['w']+f['l']+1
  if np.min(dx)>extent or np.max(dx)<-extent or np.min(dz)>extent or np.max(dz)<-extent:continue
  u=dx*f['ux']+dz*f['uz'];v=dz*f['ux']-dx*f['uz']
  rise=np.clip(((u if f['side']>0 else f['w']-u)+.14)/f.get('run',1.37),0,1)
  # Camera easing falls off at the outer sides of the staircase. The
  # physical surface of a tread, by contrast, spans its full width.
  k=(v>=-.05)&(v<=f['l']+.05)
  y+=np.where((u>=-.26)&(u<=f['w']+.26),k*rise*np.maximum(0,f['y']-y),0)
 return y

def rows(poly):
 # Never fill an enclosed path or courtyard with a solid polygon.
 for g in s.get_parts(poly):
  if g.geom_type!='Polygon' or g.area<.00015:continue
  if g.interiors:
   at=s.Polygon(g.interiors[0]).representative_point().x
   x,y,u,v=g.bounds
   parts=split(g,s.LineString([(at,y-1),(at,v+1)]))
   assert len(parts.geoms)>1
   yield from rows(parts)
  else:
   yield g

def inspect(data,write=True,folder='dist'):
 glb=(Path(folder)/'NSU.glb').read_bytes()
 head=struct.unpack_from('<I',glb,12)[0]
 doc=json.loads(glb[20:20+head])
 def access(k):
  a=doc['accessors'][k];v=doc['bufferViews'][a['bufferView']]
  assert 'byteStride'not in v
  step=3 if a['type']=='VEC3' else 1
  array=np.frombuffer(glb,{5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']],step*a['count'],
          28+head+a.get('byteOffset',0)+v.get('byteOffset',0))
  return array.reshape((-1,3))
 fixed=[s.Polygon(o['pts']) for o in data['obstacles']]+[s.Polygon(o) for o in data.get('perimeterSolids',[])]+[s.Polygon(o) for o in data['water']]
 fixed+= [s.Point(x,z).buffer(.143,quad_segs=3) for x,z in data['plants']]
 fixed+= [s.Point(x,z).buffer(r-.21,quad_segs=6) for x,z,r in data.get('bambooDiscs',[])]
 index=s.STRtree(fixed)
 # Raked stands already have a stair profile and their own mask. Exclude
 # foliage, decoration below shin height, context outside the grounds and water.
 buildings={t['id'] for t in data['items'] if t.get('size')}
 targets=buildings|{'Stadium','N','W','T','SIDE','Neusoft_roundabout','North_gate_lettering','Tower_furniture',
  'Court_details','Park_courtyard_E2','Lawn_metal_tree','Health_railings','South_road_parked_cars',
  'F16_F17_shared_court','Courts_main','Courts_new','Lakeside_benches','Park_courtyard','Pool'}
 guards=[];stats={};rows_seen=0
 for mesh in doc['meshes']:
  name=mesh['name']
  if name not in targets and not name.startswith('Walkway_'):continue
  packet=[];cache={}
  for prim in mesh['primitives']:
   key=prim['attributes']['POSITION']
   if key not in cache:
    xyz=access(key).astype(np.float64);q=xyz[:,[0,2]]
    heights=xyz[:,1]-floor(data,q)
    cache[key]=q,heights,xyz[:,1]
   q,heights,alt=cache[key];t=access(prim['indices'])
   rows_seen+=len(t)
   tri=heights[t];lo=tri.min(axis=1);hi=tri.max(axis=1)
   for height in samples:
    r=t[(lo<height)&(hi>=height)]
    if not len(r):continue
    # Interpolate the two edges cut by a horizontal height band. Following
    # triangle order preserves their pairing even with a vertex on the plane.
    d=heights[r]-height
    cut=(d<0)!=np.roll(d<0,shift=-1,axis=1)
    a=r[cut];b=np.roll(r,shift=-1,axis=1)[cut]
    at=(height-heights[a])/(heights[b]-heights[a])
    line=(q[a]+(q[b]-q[a])*at[:,None]).reshape((-1,2,2))
    keep=np.linalg.norm(line[:,1]-line[:,0],axis=1)>.015
    if name in ('A1','A2','A3','A4','F2','F6','F12'):
     # Long faces can bridge multiple grade changes. Verify the midpoint
     # over the local landing, rather than just interpolating the ends.
     mid=(alt[a]+(alt[b]-alt[a])*at).reshape((-1,2)).mean(axis=1)
     clearance=mid-floor(data,line.mean(axis=1))
     keep&=(clearance>=samples[0]-.08)&(clearance<=samples[-1]+.09)
    packet.append(line[keep])
  if not packet:continue
  lines=np.concatenate(packet,axis=0)
  if len(lines)==0:continue
  outline=s.box(*lines.min(axis=(0,1)),*lines.max(axis=(0,1))).buffer(.25)
  others=s.union_all([fixed[k]for k in index.query(outline)]).buffer(.091,quad_segs=2)
  s.prepare(others)
  lines=s.linestrings(lines)
  clipped=lines[~s.covers(others,lines)]
  if not len(clipped):continue
  # Group coplanar strips and remove the space already protected by closed
  # building footprints. Tolerance is smaller than the pedestrian radius.
  shapes=s.union_all(s.buffer(clipped,.043,quad_segs=1))
  outside=shapes.difference(others)
  cleaned=s.set_precision(s.simplify(outside,.019),.002)
  new=0;pts=0
  for poly in rows(cleaned):
   ring=s.get_coordinates(poly.exterior)[:-1].round(3)
   if len(ring)<3:continue
   assert s.Polygon(ring).is_valid
   guards.append(dict(id=name,pts=ring.tolist()));new+=1;pts+=len(ring)
  if new:stats[name]=dict(patches=new,vertices=pts,segments=len(clipped))
 if data.get('f12Stairs'):
  path=data['f12Stairs']
  axis=s.LineString([seg['start']for seg in path]+[path[-1]['end']])
  for q in guards:
   if q['id']=='F12'and s.Polygon(q['pts']).distance(axis)<.45:
    raise ValueError('Surveyed stair centre obstructed by facade, check landing cutouts')
 data['guards']=guards
 report=dict(heights=samples,triangles=rows_seen,objects=len(stats),patches=len(guards),vertices=sum(len(x['pts'])for x in guards),byMesh=stats)
 print('Geometry clearance',report['objects'],report['patches'],report['vertices'],'vertices',flush=True)
 if write:
  Path('checks/clearance.json').write_text(json.dumps(report,indent=1),encoding='utf8')
  (Path(folder)/'campus.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf8')
 return guards

if __name__=='__main__':
 import sys
 folder='web' if '--open' in sys.argv else 'dist'
 guards=inspect(json.loads((Path(folder)/'campus.json').read_text(encoding='utf8')),folder=folder)
 if folder=='web':
  Path('sources/public-guards.json').write_text(json.dumps(guards,separators=(',',':')),encoding='utf8')
