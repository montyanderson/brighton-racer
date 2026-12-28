"""Check all features in the release. Run in brighton-racer after details and terrain."""
from pathlib import Path
import json, math, sys
import numpy as np
import shapely as geo
from scipy.interpolate import RegularGridInterpolator
from scipy.spatial import cKDTree
root=Path('src')
def read(key):return json.loads((root/(key+'.json')).read_text())
def save(key,data):(root/(key+'.json')).write_text(json.dumps(data,separators=(',',':'),ensure_ascii=False,allow_nan=False))
a,b,t,features,finishes=map(read,['brighton','districts','terrain','places','finishes'])
h=RegularGridInterpolator((t['zs'],t['xs']),np.array(t['values']).reshape(len(t['zs']),-1),bounds_error=False,fill_value=None)
def check(points):
 p=np.asarray(points)
 assert np.isfinite(p).all() and np.isfinite(h(p[:,::-1])).all()
buildings=a['buildings']+b['buildings']
roads=a['roads']+b['roads']
sites=a['sites']+b['sites']
shops=a['shops']+b['shops']
polys=[geo.Polygon(v[2]) for v in buildings]
check([p for v in buildings for p in v[2]])
check([p for v in roads for p in v[2]])
check([v[:2] for v in shops])
check([p[1:3] for p in features])
check(b['shore'])
assert all(v[0]>0 and len(v[2])>=3 and (len(v)<5 or 0<=v[4]<len(finishes)) for v in buildings)
assert all(len(r[2])>1 and r[1]>0 for r in roads)
bad=np.where(~geo.is_valid(polys))[0]
print('Footprints',len(polys),'invalid polygons',len(bad),'roads',len(roads),'POIs',len(shops),'sites',len(sites),'shore points',len(b['shore']))
print('Terrain samples',len(t['values']),'features',len(features))
for i in bad:
 q=polys[i].buffer(0)
 if q.is_empty:continue
 if q.geom_type!='Polygon':q=max(q.geoms,key=lambda p:p.area)
 buildings[i][2]=[[float(x),float(z)] for x,z in q.exterior.coords[:-1]]
 polys[i]=q
tree=geo.STRtree(polys)
def clear(x,z,r):
 return len(tree.query(geo.Point(x,z),predicate='dwithin',distance=r))==0
blocked=[]
for site in sites:
 name,x,z=site[:3]
 valid=geo.Polygon(site[7]).buffer(0)
 if clear(x,z,1.8) and valid.contains(geo.Point(x,z)):continue
 blocked.append(name)
 for r in range(2,82,2):
  pts=[(round(x+r*math.cos(a),2),round(z+r*math.sin(a),2)) for a in np.arange(0,6.27,.35)]
  p=next(((X,Z) for X,Z in pts if valid.contains(geo.Point(X,Z)) and clear(X,Z,2.2)),None)
  if p:
   site[1:3]=p
   break
print('Park arrivals adjusted or flagged',len(blocked),'still blocked',sum(not clear(*s[1:3],1.5) for s in sites))
huts=[p for p in features if p[0]=='hut']
coords=np.array([p[1:3] for p in huts])
_,neighbors=cKDTree(coords).query(coords,3)
for hut,ids in zip(huts,neighbors):
 p=coords[ids]
 dx,dz=p[p[:,0].argmax()]-p[p[:,0].argmin()]
 hut[3]=round(math.atan2(dz,dx),3)
removed=set()
for i,q in enumerate(polys):
 if q.area<25 and q.centroid.x< -2100 and min(coords[:,0])-5<q.centroid.x and q.centroid.y> -180 and q.centroid.y<400:
  if np.min(np.linalg.norm(coords-np.array(q.centroid.coords[0]),axis=1))<1.8:removed.add(id(buildings[i]))
for d in (a,b):
 d['buildings']=[q for q in d['buildings'] if id(q) not in removed and geo.Polygon(q[2]).area>.2]
print('Redundant hut blocks removed',len(removed))
if '--fix' in sys.argv:
 for key,d in [('brighton',a),('districts',b),('places',features)]:save(key,d)
