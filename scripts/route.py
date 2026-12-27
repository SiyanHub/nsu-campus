"""Check the model's approximate unobstructed outdoor network at 50 cm resolution.
This is a virtual walkability test and says nothing about real access or gate operation."""
import sys
import numpy as np, json
from pathlib import Path
import shapely as s
from scipy.ndimage import label
from rasterio import Affine
from rasterio.features import rasterize
public='--open' in sys.argv or not Path('sources/field/high1.jpg').exists()
m=json.loads((Path('web' if public else 'dist')/'campus.json').read_text(encoding='utf8'))
if bool(m.get('public'))!=public:raise ValueError('Build the matching GLB before calculating routes.')
build=[s.Polygon(q['pts']) for q in m['obstacles']+m.get('guards',[])]+[s.Polygon(q) for q in m.get('perimeterSolids',[])]
wet=[s.Polygon(q) for q in m['water']]
exterior=[s.Polygon(q) for q in m['exterior']]
trunks=[s.Point(a).buffer(.52,quad_segs=4) for a in m['plants']]
trunks.extend(s.Point(x,z).buffer(r+.14,quad_segs=6) for x,z,r in m.get('bambooDiscs',[]))
solids=[p.buffer(.5) for p in build+wet+exterior]+trunks
geo=Affine.translation(-560,-545)*Affine.scale(.5,.5)
# Permit crossings between the campus and the linking roads only in the mapped area.
roads=[s.LineString(pts).buffer(w/2+.4) for w,pts in m['paths']]
regions=[s.Polygon(p) for p in m['boundaries']]+roads
def paint(shapes):return rasterize(shapes,out_shape=(2930,2000),transform=geo,dtype='uint8')
free=paint(regions)&(1-paint(solids))
co,count=label(free)
sites={q['id']:q for q in m['items']}
def near(name,r=5):
 q=sites[name]
 i,j=(~geo)*(q['x'],q['z'])
 return co[round(j)-r:round(j)+r+1,round(i)-r:round(i)+r+1]
src=near('N')
root=np.bincount(src[src>0]).argmax()
check={k:bool((near(k,22 if k=='T' else 8)==root).any()) for k in ('N','T','W','S','L','FN')}
access={}
for k,q in sites.items():
 if 'parts' not in q:continue
 geom=s.union_all([s.Polygon(g['pts']) for g in m['foot'] if g['id']==k])
 path=s.get_coordinates(geom.buffer(3.).segmentize(1.3))
 i,j=(~geo)*(path[:,0],path[:,1]);access[k]=bool((co[j.astype(int),i.astype(int)]==root).any())
report=dict(cell_m=.5,access_from_north_gate=check,reachable_bld_perimeters=sum(access.values()),unreached=[k for k,v in access.items() if not v],exterior_route_crossings=int(sum(s.STRtree(exterior).query(l,predicate='intersects').size for l in [s.LineString(p) for _,p in m['paths']])))
Path('checks/access.json').write_text(json.dumps(report,indent=2))
print(report)


# Compact cell cost field for the browser. Only the component connected to
# the north entrance is navigable. This is a virtual route, not field guidance.
import gzip
from scipy.ndimage import binary_erosion
within=co==root
paved=paint(roads).astype(bool)
core=paint([s.LineString(pts).buffer(max(.49,w*.36))for w,pts in m['paths']]).astype(bool)
fee=np.where(core,10,np.where(paved,13,24)).astype(np.uint8)
fee[~binary_erosion(within,iterations=2)]+=9
fee[~within]=0
# Stands have steep backs: route along the field/walks rather than off a raised edge.
r=m.get('rake')
if r:
 g=m['grid']['M'];t=np.deg2rad(g['a'])
 def xy(a,b):return ((a-g['u'])*.5*np.cos(t)-(b-g['v'])*.5*np.sin(t)+g['x'],(b-g['v'])*.5*np.cos(t)+(a-g['u'])*.5*np.sin(t)+g['z'])
 # Foot height blends from the first row out to east + 1.9. Do not let a
 # diagonal clip the vertical side of this transition at the corner.
 x0,x1=r['back']-7.4,r['east']+1.9
 y0,y1=r['left'],r['right']
 q=[xy(a,b)for a,b in [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]]
 fee[paint([s.Polygon(q).buffer(.6)]).astype(bool)]=0
# Erode just the outer map edge as a sentinel, including six cells below the
# southern road. Unsafe corners also receive manual collision checks in JS.
fee[:,[0,-1]]=0;fee[[0,-1]]=0
packed=gzip.compress(fee.tobytes(),compresslevel=7,mtime=0)
Path('sources/walk.bin.gz').write_bytes(packed)
spec=dict(x0=geo.c,z0=geo.f,w=fee.shape[1],h=fee.shape[0],step=geo.a,bytes=len(packed))
from stops import stops
destinations,details=stops(m,fee,geo)
print('Nav field:',spec,'sites',len(destinations),'on paths',sum(b['on_path']for b in details.values()))
spec['stops']=destinations
Path('sources/public-walk.json' if public else 'sources/walk.json').write_text(json.dumps(spec),encoding='utf8')
Path('checks/stops.json').write_text(json.dumps(dict(virtual=True,entrances=False,sites=details),indent=1))
