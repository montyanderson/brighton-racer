"""Refresh mapped street furniture and railway geometry from the archived OSM data."""
from pathlib import Path
import osmium
import json
import math
import collections

seen = set()
records = []
tracks = []
source = {}
def point(node):
    return round((node.lon+.1355)*70400,1),round((50.8262-node.lat)*111240,1)
def city(x,z):
    return -7744 < x < 8832 and -6912 < z < 3712 and z < 1700+.12*x

class Street(osmium.SimpleHandler):
    def node(self,n):
        t=n.tags
        kind=t.get('highway','')
        name=t.get('name','')
        if kind=='crossing':
            crossing=t.get('crossing','')
            if crossing in ('traffic_signals','pelican','toucan','puffin') or t.get('crossing:signals')=='yes':kind='ped'
            elif crossing=='zebra' or t.get('crossing_ref')=='zebra' or t.get('crossing:markings')=='zebra':kind='zebra'
            elif crossing in ('marked','uncontrolled') and t.get('crossing:markings')!='no':kind='dropped'
            else:return
        elif kind=='bus_stop':kind='shelter' if t.get('shelter')=='yes' else 'stop'
        elif kind=='traffic_signals':kind='signal'
        elif t.get('amenity') in ('post_box','telephone','taxi'):kind=t['amenity']
        elif t.get('railway') in ('station','halt'):kind='rail'
        else:return
        if n.id in seen:return
        x,z=point(n)
        if not city(x,z):return
        seen.add(n.id)
        source[n.id]=[kind,x,z,name,t.get('operator',''),t.get('ref','')]
        records.append([kind,x,z])
    def way(self,w):
        if w.id in seen or w.tags.get('railway')!='rail' or w.tags.get('service'):return
        pts=[point(n) for n in w.nodes if n.location.valid()]
        if len(pts)<2 or not any(city(x,z) for x,z in pts):return
        seen.add(w.id)
        tracks.append([int(w.tags.get('tunnel')=='yes'),pts])

for area in ['east','west']:
    Street().apply_file('data/brighton/'+area+'-sussex.osm.pbf',locations=True)
root=Path('references/streets')
root.mkdir(parents=True,exist_ok=True)
(root/'nodes.json').write_text(json.dumps(source,ensure_ascii=False,separators=(',',':')))
transit=[]
for k,x,z,name,*_ in source.values():
    if k not in ('rail','stop','shelter') or not name: continue
    # Keep the A23 naming convention used in the Brighton street index.
    name=name.replace('London Road (Brighton)','A23').replace('London Road','A23')
    if k=='rail' and not name.endswith('Station'): name+=' Station'
    transit.append([k,x,z,name])
Path('src/streetscape.json').write_text(json.dumps([records,tracks,transit],separators=(',',':')))
print(collections.Counter(x[0] for x in records),len(tracks))
print([x[:4] for x in source.values() if x[0]=='rail'])
print([x[:4] for x in source.values() if abs(x[1]-40)<85 and abs(x[2]-580)<30][:14])
