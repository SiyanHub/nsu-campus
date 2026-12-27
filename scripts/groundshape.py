"""Smooth reconstruction of the two grass rises. All parameters in campus.json."""
import numpy as np

def rises(data,x,z):
 ans=0.
 for name in ('knoll','westRise'):
  k=data.get(name)
  if not k: continue
  a=x-k['x'];b=z-k['z']
  if k.get('lobes'):
   u=k['u']+2*(a*k['cos']+b*k['sin'])
   v=k['v']+2*(b*k['cos']-a*k['sin'])
   if np.ndim(u)==0 and np.ndim(v)==0:
    if not (439.<u<777. and 530.<v<861.):continue
   elif np.all((u<439.)|(u>777.)|(v<530.)|(v>861.)):continue
   mound=0.
   for cu,cv,ru,rv,shape,height in k['lobes']:
    d=np.maximum(0.,1-((u-cu)/ru)**2-((v-cv)/rv)**2)
    mound=mound+height*d**2*(1+(1-d)*shape)
   if k.get('channel') and np.any((u>=439)&(u<=477)&(v>=641)&(v<=746)):
    def ramp(a,b,z):
     t=np.clip((z-a)/(b-a),0,1)
     return t*t*(3.-2.*t)
    axis=435.+11.1*ramp(638.,670.,v)+18.1*ramp(677.,717.,v)-3.*ramp(717.,756.,v)
    rr=abs(axis-u)
    w=ramp(439.,445.,u)*ramp(641.,659.,v)*(1.-ramp(731.,746.,v))
    t=np.minimum(1.,rr/11.5)
    ease=np.minimum(1.,16.*t)
    shoulder=ramp(0.,1.,t)+1.7*t*ease*(2.-ease)*(1.-t)**2
    mound=mound*(1.-w*(1.-shoulder))-.102*w*(1.-ramp(0.,3.75,rr))
   if k.get('bank') and np.any((v>750)&(v<861)&(u>490)&(u<720)):
    rows=np.asarray(k['bank']).T
    edge,reach,drop=(np.interp(u,rows[0],r) for r in rows[1:])
    offset=edge-v
    t=np.clip(np.where(offset>0,1.-offset/reach,1.+offset/6.),0.,1.)
    mound=mound-drop*t*t*(3.-2.*t)
   ans=ans+mound
   continue
  t=np.maximum(0.,1-((a*k['cos']+b*k['sin'])/k['rx'])**2-((b*k['cos']-a*k['sin'])/k['rz'])**2)
  ans=ans+k['rise']*t**2*(1+(1-t)*k.get('shape',0))
 return ans


def local_grade(site,area,u,v):
 g=site['grid'][area]
 angle=np.deg2rad(g['a']);xs=(u-g['u'])*.5;zs=(v-g['v'])*.5
 x=xs*np.cos(angle)-zs*np.sin(angle)+g['x'];z=zs*np.cos(angle)+xs*np.sin(angle)+g['z']
 raw=x*site['plane'][1]+z*site['plane'][2]
 prof=np.asarray(site["profile"]).T
 base=np.where((raw>=prof[0][0])&(raw<=prof[0][-1]),np.interp(raw,*prof),raw)
 base=base+rises(site,x,z)
 return base
