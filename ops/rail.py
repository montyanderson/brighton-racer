"""Save the Brighton to Hove railway references from the local OSM extracts."""
import json,osmium
from pathlib import Path
ways={}
class Rail(osmium.SimpleHandler):
 def way(self,w):
  if w.tags.get("railway") not in ("rail","platform","station") or w.id in ways:return
  p=[[round((n.lon+.1355)*70400,1),round((50.8262-n.lat)*111240,1)] for n in w.nodes if n.location.valid()]
  if len(p)>1 and any(-2900<x<-390 and -1250<z<-345 for x,z in p):
   ways[w.id]=[dict(w.tags),p]
for area in ['east','west']:Rail().apply_file('data/brighton/'+area+'-sussex.osm.pbf',locations=True)
Path("references/station").mkdir(parents=True,exist_ok=True)
Path("references/station/hove.json").write_text(json.dumps(ways,separators=(',',':')))
# Centre line of the shuttle. Join the curved train shed to the mapped
# West Coastway and straighten the last few metres to meet the Hove ramp.
import math,bisect
xs,zs,h=json.load(open('src/terrain.json')).values()
def height(x,z):
 i,j=bisect.bisect(xs,x)-1,bisect.bisect(zs,z)-1
 return max(h[(j+b)*len(xs)+i+a] for a in range(2) for b in range(2))
def pt(v):
 u=-23-.00165*(-v-26)**2
 return [-396+.990216*u-.139543*v,-279+.139543*u+.990216*v]
raw=[pt(v) for v in range(-56,-177,-8)]
raw.extend([[-437,-478],[-447,-496]])
for id in [948839830,235973820,1472117626]:
 raw.extend(ways[id][1] if id!=1472117626 else ways[id][1][::-1])
for id in [948839829,235971887,235967344,1510521901]:
 raw.extend([p for p in ways[id][1][::-1] if p[0]>-2380])
raw.extend([[-2426-0.957826*d,-984.6-.287348*d] for d in [0,19,38,57,76,95]])
points=[]
for a,b in zip(raw,raw[1:]):
 n=math.ceil(math.dist(a,b)/10)
 for k in range(n):points.append([round(t+(u-t)*k/n,2) for t,u in zip(a,b)])
points.append(raw[-1])
d=[0]
for a,b in zip(points,points[1:]):d.append(d[-1]+math.dist(a,b))
hh=[]
for i,(x,z) in enumerate(points):
 if x>-436: y=30.65
 elif x<-2350:y=21.46
 elif -1070<x<-795:y=31-(x+795)*-.005
 else: y=height(x,z)+1.3
 hh.append(y)
for i,(x,z) in enumerate(points):
 y=hh[i]
 if x<-436 and x>-2350:
  y=max(a-.072*abs(b-d[i]) for a,b in zip(hh,d))
  y=min(y,30.65+max(0,d[i]-126)*.083,21.46+max(0,x+2350)*.08)
 points[i].append(round(y,2))
Path('src/railpath.json').write_text(json.dumps(points,separators=(',',':')))
print(len(points),points[::18])
