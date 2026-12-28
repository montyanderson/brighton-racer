"""Filter hedges, planted areas and barriers to mapped parks only."""
import json,osmium
from pathlib import Path
import shapely as geo
from collections import Counter
parks=[s for name in ['brighton','districts'] for s in json.load(open('src/'+name+'.json'))['sites']]
areas=geo.STRtree([geo.Polygon(p[7]).buffer(1) for p in parks])
seen=set()
out=[]
def point(n):
 return [round((n.lon+.1355)*70400,1),round((50.8262-n.lat)*111240,1)]
class Extract(osmium.SimpleHandler):
 def way(self,w):
  if w.id in seen or len(w.nodes)<2:return
  t=w.tags
  k=t.get('barrier')
  if t.get('landuse')=='flowerbed': k='flowers'
  elif t.get('natural')=='tree_row':k='row'
  elif t.get('highway') in ('footway','path') and t.get('access') not in ('private','no'): k='walk'
  elif k not in ('hedge','fence','wall','railing'):return
  if not w.nodes[0].location.valid():return
  x,z=point(w.nodes[0])
  if not(-7800<x<8900 and -6900<z<3700):return
  seen.add(w.id)
  pts=[point(n) for n in w.nodes if n.location.valid()]
  if len(pts)<2:return
  line=geo.LineString(pts)
  if not len(areas.query(line,predicate='intersects')):return
  pts=list(line.simplify(.4).coords)
  for (x,z),(X,Z) in zip(pts,pts[1:]):
   if k=='walk' and not (-2250<x<2670 and -897<z<1590):continue
   if (x-X)**2+(z-Z)**2<.16:continue
   if not len(areas.query(geo.Point((x+X)/2,(z+Z)/2),predicate='intersects')):continue
   out.append([k,x,z,X,Z])
for area in ['east','west']:Extract().apply_file('data/brighton/'+area+'-sussex.osm.pbf',locations=True)
Path('src/gardens.json').write_text(json.dumps(out,separators=(',',':')))
print(Counter(r[0] for r in out))
