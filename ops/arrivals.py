"""Choose a clear camera approach inside each garden and near its mapped features."""
import json,math
from pathlib import Path
import shapely as g
def load(n):return json.loads(Path('src/'+n+'.json').read_text())
a,b,places,gardens=map(load,['brighton','districts','places','gardens'])
obstacles=[g.Polygon(h[2]) for d in (a,b) for h in d['buildings']]
obstacles.extend(g.Point(q[:2]) for d in (a,b) for q in d['trees'])
obstacles.extend(g.Polygon(p) for d in (a,b) for k,p,*_ in d['land'] if k=='water' and len(p)>2)
obstacles.extend(g.LineString([(x,z),(X,Z)]) for k,x,z,X,Z in gardens if k!='walk')
obstacles.extend(g.LineString(p).buffer(w*.47) for d in (a,b) for _,w,p in d['roads'])
for k,x,z,*_ in places:
 if k in ('path','cycle','court'):continue
 obstacles.append(g.box(x-2.3,z-1.6,x+4.8,z+3.3) if k in ('playground','swing','slide') else g.Point(x,z))
tree=g.STRtree(obstacles)
moved=0
for name in ('brighton','districts'):
 d=a if name=='brighton' else b
 for s in d['sites']:
  _,x,z,*_=s
  p=g.Polygon(s[7]).buffer(0)
  def choose():
   for radius in (1.5,.72,.36):
    for dist in [0,7,9,11,5,3,14,18,25,32]:
     for a in range(16 if dist else 1):
      angle=a*math.pi/8
      u,v=round(x-dist*math.sin(angle),2),round(z+dist*math.cos(angle),2)
      if not p.contains(g.Point(u,v)):continue
      line=g.LineString([(u+math.sin(angle),v-math.cos(angle)),(u-5*math.sin(angle),v+5*math.cos(angle))])
      if len(tree.query(line,predicate='dwithin',distance=radius))==0:return [u,v,round(angle,4)]
  point=choose()
  if point and point[:2]!=[x,z]:
   s[1:4]=point
   moved+=1
 Path('src/'+name+'.json').write_text(json.dumps(d,separators=(',',':'),ensure_ascii=False))
print(moved,'repositioned')
