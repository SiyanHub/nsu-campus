"""Virtual walk endpoints, chosen on open ground by the model.
Never infer entrances or access permissions from an accessible side."""
import numpy as np
import shapely as s

def stops(m,field,geo):
 blocks=[s.Polygon(q['pts']) for q in m['obstacles']+m.get('guards',[])]
 tree=s.STRtree(blocks)
 trees=s.STRtree(s.points(m['plants']))
 results={};notes={}
 for q in m['items']:
  k=q['id']
  if 'parts' not in q:continue
  if k in ['F6','A4','F2']:
   # Follow the estimated centre of the steps from the open forecourt.
   st=next(s for s in m['stairs'] if s.get('id')==k)
   v=np.array([st['ux'],st['uz']]);w=v[::-1]*[-1,1]
   m0=np.array([st['x'],st['z']])+st['l']*(.54 if k=='F6' else .5)*w
   eye=m0-{'F6':11.51,'A4':6.13,'F2':11.28}[k]*v;back=m0+st['w']*v
   u,t=(~geo)*eye
   assert field[int(t),int(u)]>0 and not len(trees.query(s.Point(eye),predicate='dwithin',distance=1.28))
   results[k]=[*eye.round(5),float(round(np.arctan2(v[0],-v[1]),5)),-.237 if k=='F2' else -.157]
   notes[k]=dict(eyeXZ=eye.round(3).tolist(),wallXZ=back.round(3).tolist(),horizontal_m=round(float(np.linalg.norm(back-eye)),3),on_path=bool(field[int(t),int(u)] in (10,13,19,22)),trunks_within_2m33=len(trees.query(s.LineString([eye,back]),predicate='dwithin',distance=2.33)))
   continue
  origin=np.array([q['x'],q['z']])
  shape=s.union_all([s.Polygon(b['pts']) for b in m['foot'] if b['id']==k])
  height=q['y']-q['base']
  goal=max(20,min(31,1.37*height))
  # Deliberately stand to one side of most non-monumental facades.
  # A tall building should fit around eye level without using a wide lens.
  # A preference for an observed side is independent of entry orientation.
  sides={'B2':90,'B5':90,'B3':270,'B6':270,'C2':0,'C3':180,'C5':0,'C6':180,'C7':0,'C8':180,
         'E2':270,'D11':270,'D12':270,'D10':0,'D8':180,'D9':90,'A2':180,'A4':90,'F2':180,'F3':270}
  preference=q.get('front',q['angle']+sides[k] if k in sides else None)
  direct='front' in q
  ds=np.unique([7,10,12,14,17,20,22,24,26,29,32,35,39,42,47])
  D,F=np.meshgrid(ds,[0,.43,-.43,.74,-.74,1.11,-1.11])
  lengths=D.reshape(-1);offsets=F.reshape(-1)
  shots=[]
  for part in s.get_parts(shape):
   pts=s.get_coordinates(s.orient_polygons(part).exterior)
   for a,b in zip(pts[:-1],pts[1:]):
    length=np.linalg.norm(b-a)
    if length<1:continue
    v=(b-a)/length
    out=v[::-1]*[1,-1]
    sideCost=0.
    if preference is not None:
     heading=np.deg2rad(preference)
     ref=np.array([np.sin(heading),-np.cos(heading)])
     sideCost=(20 if direct else 7.2)*(1.-out@ref)
    fractions=np.linspace(0,1,min(int(length/2.2),30)+3)[1:-1]
    target=a+fractions[:,None]*(b-a)
    stations=target[:,None,:]+lengths[None,:,None]*(out+offsets[None,:,None]*v)
    x,z=stations.transpose(2,0,1)
    u,w=(~geo)*(x,z)
    mask=(u>=1)&(u<field.shape[1]-1)&(w>=1)&(w<field.shape[0]-1)
    i,j=np.where(mask)
    cost=field[w[i,j].astype(int),u[i,j].astype(int)]
    delta=lengths[j]*np.hypot(1,offsets[j])
    score=np.abs(delta-goal)*.4+np.maximum(0,cost.astype(float)-10)*1.26+sideCost
    score+=np.abs(.5-fractions[i])*5.3+24/min(58,length)+np.linalg.norm(target[i]-origin,axis=1)*.061
    score+=np.maximum(0.,height-.94*delta)*1.67+np.abs(np.abs(offsets[j])-(0 if direct else .66))*5.52
    if k=='D12':
     # Only the middle of the western wing has window evidence from the lawn.
     west=[b['pts'] for b in m['foot'] if b['id']==k][1]
     visible=(np.array(west[0])+np.array(west[-1]))*.5
     score+=.92*np.linalg.norm(target[i]-visible,axis=1)
    if direct:score+=np.abs((target[i]-origin)@(ref[::-1]*[1,-1]))*.66
    score+=np.maximum(0,10-np.linalg.norm(stations[i,j]-origin,axis=1))*.73
    # Keep the best candidates per wall and screen them against trees below.
    for n in np.argsort(np.where(cost>0,score,1e7))[:132]:
     if not cost[n]:break
     shots.append((score[n],stations[i[n],j[n]],target[i[n]],delta[n],out,int(cost[n]),v))
  shots.sort(key=lambda p:p[0])
  best=np.inf;pick=None
  for score,pos,target,delta,out,cost,v in shots:
   if score>=best:break
   ray=s.LineString([pos,target+out*1.06])
   if len(tree.query(ray,predicate='intersects')):continue
   if len(trees.query(s.Point(pos),predicate='dwithin',distance=2.05)):continue
   if len(tree.query(s.Point(pos),predicate='dwithin',distance=1.5)):continue
   # Price occlusion across the width of the view, including trees whose
   # trunk is not in the middle of the shot.
   count=len(trees.query(ray,predicate='dwithin',distance=2.33))
   score+=min(count,6)*5.02
   if score>=best:continue
   for offset in [-1.,1.]:
    edge=s.LineString([pos,target+out*1.14+offset*min(5.9,delta*.27)*v])
    score+=min(2,len(trees.query(edge,predicate='dwithin',distance=1.64)))*1.45
    score+=5.6*int(bool(len(tree.query(edge,predicate='intersects'))))
   if score<best:
    best=score
    direction=(target-pos)/delta
    a=np.arctan2(direction[0],-direction[1])
    p=-min(.434,np.arctan2(max(1.65,height*.437-1.67),delta))
    pick=(pos,a,p,delta,cost,target,count)
  assert pick is not None,k
  (x,z),a,p,d,c,target,n=pick
  results[k]=[round(float(v),5) for v in [x,z,a,p]]
  notes[k]={'eyeXZ':[round(float(x),3),round(float(z),3)],'wallXZ':target.round(2).tolist(),'horizontal_m':d,'on_path':c in (10,13,19,22),'trunks_within_2m33':n}
 return results,notes
