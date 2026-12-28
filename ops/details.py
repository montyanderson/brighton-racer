"""Map features from the local East/West Sussex OSM extracts. Run from the project root."""
import json,math,osmium,re
from pathlib import Path
from shapely import Polygon, LineString, STRtree, Point
from collections import Counter
root=Path('src')
def load(n):return json.loads((root/(n+'.json')).read_text())
centre,outer=load('brighton'),load('districts')
houses=centre['buildings']+outer['buildings']
garden=[Polygon(s[7]).buffer(4) for s in centre['sites']+outer['sites']]
tree=STRtree(garden)
seen=set()
features=[]
tags={}
def xy(loc):return (round((loc.lon+.1355)*70400,1),round((50.8262-loc.lat)*111240,1))
def ok(x,z):return -7744<x<8832 and -6912<z<3712
def shore(x,z):return abs(z-(890+x*.238))<260
def park(x,z):return bool(len(tree.query(Point(x,z),predicate='intersects')))
def take(p):return [[round(x,1),round(y,1)] for x,y in p]
class Extract(osmium.SimpleHandler):
 def node(self,n):
  t=n.tags
  k=t.get('amenity') or t.get('leisure') or t.get('playground') or t.get('highway') or t.get('man_made')
  if k not in ['bench','drinking_water','waste_basket','picnic_table','playground','swing','slide','street_lamp','lifeguard_tower','shelter','bicycle_parking']:return
  x,z=xy(n.location)
  if not ok(x,z) or -n.id in seen:return
  seen.add(-n.id)
  if k=='street_lamp' and not shore(x,z) and not park(x,z):return
  if k=='bicycle_parking' and not shore(x,z):return
  direction=t.get('direction','')
  a=round(-float(direction)*math.pi/180+math.pi,3) if direction.isdigit() else (-.23 if shore(x,z) else round(math.sin(n.id)*3,3))
  features.append([k,x,z,a])
 def way(self,w):
  if w.id in seen or len(w.nodes)<2 or not w.nodes[0].location.valid():return
  seen.add(w.id)
  x,z=xy(w.nodes[0].location)
  if not ok(x,z):return
  t=w.tags
  if 'building' in t and len(w.nodes)>3:
   shape=t.get('roof:shape','')
   kind=t['building']
   if kind in ['beach_hut','hut'] and shore(x,z):
    pts=[xy(p.location) for p in w.nodes if p.location.valid()]
    if len(pts)>=4:
     poly=Polygon(pts)
     if poly.area<18: features.append(['hut',round(poly.centroid.x,1),round(poly.centroid.y,1),-.23])
   level=t.get('building:levels','')
   info=[shape,t.get('roof:colour',''),kind,t.get('building:material',''),t.get('building:colour',''),level,t.get('height','')]
   if kind!='yes' or any(info[:2]+info[3:]):
    for p in w.nodes:
     if p.location.valid():tags.setdefault(xy(p.location),[]).append(tuple(info))
   return
  hw=t.get('highway')
  k=t.get('leisure','')
  if hw in ('footway','cycleway','path','steps','bridleway') and t.get('footway')!='crossing' and t.get('access')!='private':
   if not (shore(x,z) or (not (-2250<x<2670 and -897<z<1590) and park(x,z))):return
   pts=[xy(p.location) for p in w.nodes if p.location.valid()]
   if len(pts)<2:return
   pts=take(LineString(pts).simplify(.24).coords)
   for a,b in zip(pts,pts[1:]):
    if .4<math.dist(a,b)<200 and not (-160<a[0]<-45 and a[1]>782):
     features.append(['cycle' if hw=='cycleway' else 'path',*a,*b])
  elif k in ('pitch','playground','skate_park') or t.get('natural') in ('wood','scrub') or t.get('landuse')=='forest':
   pts=[xy(p.location) for p in w.nodes if p.location.valid()]
   if len(pts)<4 or pts[-1]!=pts[0]:return
   poly=Polygon(pts).buffer(0)
   if poly.area<16:return
   if k=='pitch':
    corners=list(poly.minimum_rotated_rectangle.exterior.coords)
    a,b,c=corners[:3]
    if math.dist(a,b)<math.dist(b,c):a,b,c=b,c,corners[3]
    if math.dist(a,b)>140 or poly.area<.84*poly.minimum_rotated_rectangle.area:return
    sport=t.get('sport','')
    if sport not in ('soccer','tennis','basketball','rugby_union','netball','hockey'):return
    features.append(['court',round(poly.centroid.x,1),round(poly.centroid.y,1),round(math.atan2(b[1]-a[1],b[0]-a[0]),4),round(math.dist(a,b),1),round(math.dist(b,c),1),sport])
   elif k=='playground':
    p=poly.representative_point()
    features.append(['playground',round(p.x,1),round(p.y,1),0])
   elif poly.area>100:
    import random
    rng=random.Random(w.id)
    X,Z,U,V=poly.bounds
    for i in range(min(1500,int((U-X)*(V-Z)/115))):
     a,b=round(rng.uniform(X,U),1),round(rng.uniform(Z,V),1)
     if ok(a,b) and poly.contains(Point(a,b)):features.append(['copse',a,b])
for region in ['east','west']:
 Extract().apply_file('data/brighton/'+region+'-sussex.osm.pbf',locations=True)
print(Counter(f[0] for f in features))
palette=[];index={}
for i,b in enumerate(houses):
 votes=Counter(v for x,z in b[2] for v in tags.get((round(x,1),round(z,1)),[]))
 if not votes:continue
 item,count=votes.most_common(1)[0]
 if count<max(2,len(b[2])*.48):continue
 if item not in palette:palette.append(item)
 b.extend([None]*(4-len(b)))
 b[4:]=[palette.index(item)]
 index[i]=item
print('matched',len(index),'combinations',len(palette))
print([Counter(v[k] for v in index.values()).most_common(8) for k in (0,2,3,4)])
for n,obj in [('places',features),('finishes',palette),('districts',outer),('brighton',centre)]:
 (root/(n+'.json')).write_text(json.dumps(obj,separators=(',',':'),ensure_ascii=False))
