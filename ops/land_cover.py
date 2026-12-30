"""Bake distant ground colours for the flying camera.

Uses the saved OpenStreetMap extracts and the same EA LiDAR-derived roofs
and canopies as the playable world. No third-party imagery is distributed.
Requires numpy, scipy, shapely, rasterio and osmium. Run from the repo root.
The game fetches only tiles in sight. See src/landCover.js for the grid.
"""
import argparse
import base64
import json
from collections import defaultdict
from pathlib import Path

import numpy as np
import osmium
import subprocess
import shapely
from affine import Affine
from rasterio.features import rasterize
from scipy import ndimage

X0, Z0, TILE = -8600, -7840, 3072
MARGIN = 136
SIZE = TILE + MARGIN * 2
DEST = Path('src/cover')
DATA = Path('data/brighton')

def read(key):
    return json.loads(Path(f'src/{key}.json').read_text())

palette = {
    'down': '898e57', 'farmland': 'aaa273', 'meadow': '8a965c',
    'grass': '7d9052', 'grassland': '8b964f', 'recreation_ground': '74884f',
    'park': '748847', 'flowerbed': '736339', 'cemetery': '788455',
    'allotments': '897653', 'industrial': '988f83', 'retail': 'afa597',
    'commercial': 'aca395', 'construction': 'ad927a', 'education': '95946d',
    'religious': '97926c', 'railway': '766860', 'garden': '84914f',
    'residential': '959557', 'wood': '4d683d', 'scrub': '667a3c',
    'water': '45747e', 'beach': 'b49c78', 'pitch': '698545',
    'playground': 'b97758', 'tennis': '4a7963', 'swimming_pool': '4c9ea7',
    'rear': 'aaa183', 'hedge': '556731', 'fence': '7f705c',
    'footway': 'b4a997', 'path': 'a79979', 'track': '96856d',
    'paving': 'bcb2a4', 'road': '575359', 'service': '857e75',
    'parking': '888281', 'rail': '675b52', 'ballast': '9e8b7f',
    'roof': '806e63', 'crown': '4c622c', 'ground': 'ac9e90',
}
colors = np.array([tuple(bytes.fromhex(s)) for s in palette.values()], np.float32)
code = {k:i for i,k in enumerate(palette)}

# Keep original order within a layer for stable overlaps at tile joins.
cells = defaultdict(list)
def add(layer, shape, shade, height=0):
    if shape.is_empty:
        return
    x,z,u,v = shape.bounds
    item = (layer, shape, code[shade], height)
    for i in range(int((x-X0-MARGIN)//TILE), int((u-X0+MARGIN)//TILE)+1):
        for j in range(int((z-Z0-MARGIN)//TILE), int((v-Z0+MARGIN)//TILE)+1):
            if 0 <= i < 6 and 0 <= j < 4:
                cells[i,j].append(item)

def stripe(order, pts, width, name):
    add(order, shapely.LineString(pts).buffer(width*.5,quad_segs=2),name)

def point(node):
    return round((node.lon+.1355)*70400,2),round((50.8262-node.lat)*111240,2)

class Cover(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.seen=set()

    def way(self,w):
        if w.id in self.seen or len(w.nodes)<2 or not w.nodes[0].location.valid():
            return
        x,z=point(w.nodes[0])
        if not(-8600<x<9740 and -7840<z<4440):
            return
        self.seen.add(w.id)
        tags=w.tags
        land,feature,nature=tags.get('landuse'),tags.get('leisure'),tags.get('natural')
        road,barrier=tags.get('highway'),tags.get('barrier')
        shape=None
        if len(w.nodes)>3 and w.is_closed():
            if tags.get('amenity')=='parking':shape='parking'
            elif feature=='pitch' and tags.get('sport')=='tennis':shape='tennis'
            elif feature in palette:shape=feature
            elif land in palette:shape=land
            elif nature in palette:shape=nature
        if shape:
            pts=[point(n) for n in w.nodes if n.location.valid()]
            if len(pts)<3:return
            order=3
            if shape in ('residential','farmland','commercial','industrial','retail','education'):order=1
            if shape in ('pitch','tennis','swimming_pool','playground','parking'):order=6
            if shape in ('wood','scrub','beach','water'):order=5
            add(order,shapely.Polygon(pts),shape)
        if tags.get('tunnel')=='yes':
            return
        rule = {
            'footway':(9,1.8,'footway'), 'path':(9,1.6,'path'), 'steps':(9,2,'path'),
            'cycleway':(10,2.4,'service'), 'track':(9,2.45,'track'),
            'service':(12,3.3,'service'), 'pedestrian':(10,4.7,'paving'),
        }.get(road)
        if tags.get('railway')=='rail':rule=(15,2.3,'rail')
        if barrier in ('hedge','fence','wall','railing') or nature=='tree_row':
            rule=(8,1.7,'hedge') if barrier=='hedge' or nature=='tree_row' else (8,.93,'fence')
        if rule:
            pts=[point(n) for n in w.nodes if n.location.valid()]
            if len(pts)<2:return
            order,width,name=rule
            if name=='rail':stripe(14,pts,4.9,'ballast')
            stripe(order,pts,width,name)


def prepare():
    # Anchor to the game's 2D and 3D datasets so a block boundary or a
    # shadow can't stray from the measured roof or the collision surface.
    cover=Cover()
    for region in ('east','west'):
        cover.apply_file(str(DATA/f'{region}-sussex.osm.pbf'),locations=True)
    roofs=iter(read('rooflines'))
    for region in ('brighton','districts'):
        survey=read(region)
        for kind,pts,*_ in survey['land']:
            if kind!='sea' and len(pts)>2:
                add(2,shapely.Polygon(pts),kind)
        for _,w,pts,*rest in survey['roads']:
            if len(pts)<2:continue
            stripe(17,pts,w+3.48,'paving')
            stripe(18,pts,w,'road')
        for levels,_,pts,*rest in survey['buildings']:
            peak=(next(roofs)&2047)*.1
            if len(pts)<3:continue
            if not peak:peak=(levels or 2)*3.2
            add(19,shapely.Polygon(pts),'roof',min(122,round(peak)))
    assert next(roofs,None) is None
    for i,j,data in read('canopy'):
        b=base64.b64decode(data)
        for t in range(0,len(b),5):
            q=int.from_bytes(b[t:t+3],'little')
            x=i*192+(q&1023)*.2
            z=j*192+((q>>10)&1023)*.2
            height=b[t+3]*.125
            radius=min(8.6,height*(.32+(q>>20)*.05)*.5)
            if radius<.48:continue
            tree=shapely.Point(x,z).buffer(radius,quad_segs=3)
            add(20,tree,'crown',max(2,round(height*.83)))
    print('Prepared',sum(map(len,cells.values())),'features including overlaps',flush=True)

def shadow(height):
    # Sun vector in daylight.js is (-69, 53, 39). Carry the highest
    # occluding point eastwards along each ray, accounting for both height
    # and northward drift. Keep height in metres at the sensor resolution.
    occluder=height.astype(np.float32,order='F')
    previous=0
    for x in range(1,SIZE):
        a=occluder[:,x-1]
        b=occluder[:,x]
        dz=round(x*39/69)
        if dz!=previous:
            b=b[:-1]
            a=a[1:]
        np.maximum(b,a-53/69,out=b)
        previous=dz
    return ndimage.gaussian_filter(np.clip((occluder-height)*.97,0,1),1.15)

def bake(i,j):
    x,z=X0+TILE*i-MARGIN,Z0+TILE*j-MARGIN
    rows=sorted(cells[i,j],key=lambda r:r[0])
    transform=Affine.translation(x,z)
    def burn(items):
        return rasterize(items, (SIZE,SIZE), transform=transform, dtype='uint8') if items else np.zeros((SIZE,SIZE),np.uint8)
    tone=burn([(poly,c) for _,poly,c,h in rows])
    heights=burn([(poly,h) for _,poly,c,h in rows if h>0])
    # In the dense centre the small unmapped plots between the buildings
    # are hard standing. Away from the centre they are largely gardens.
    walls=(tone==code['roof'])
    mask=ndimage.maximum_filter(walls,17)
    density=ndimage.uniform_filter(walls.astype(np.float32),64)
    tone[(tone==0)&(density>.007)]=code['residential']
    tone[(tone==0)&mask]=code['ground']
    tone[(tone==code['residential'])&(density>.32)]=code['rear']
    tone[(tone==code['residential'])&ndimage.maximum_filter(walls,5)]=code['rear']
    shade=shadow(heights)
    near=ndimage.gaussian_filter(walls.astype(np.float32),3.1)
    crown=tone==code['crown']
    near+=ndimage.gaussian_filter(crown.astype(np.float32),2.5)*.43
    # Per-metre detail vanishes at grazing angles. Keep two lower-frequency
    # bands for variation in grass, fields, canopies and rear gardens.
    random=np.random.default_rng(i*1000+j)
    grain=random.standard_normal(tone.shape,dtype=np.float32)
    veg=np.isin(tone,[code[k] for k in ('wood','grass','residential','scrub','allotments','grassland','meadow','farmland','crown','down')])
    mix=ndimage.uniform_filter(grain,7)*.38+ndimage.uniform_filter(grain,43)*2.743
    light=(1.003-.293*shade-.392*near+(.024+.032*veg)*grain+mix*(.21+.39*veg))
    light+=crown*.021
    rgb=np.empty((TILE//2,TILE//2,3),np.uint8)
    for k in range(3):
        data=colors[tone,k]*light
        data-=shade*(5-k*4)
        mid=data[MARGIN:-MARGIN,MARGIN:-MARGIN].reshape(TILE//2,2,TILE//2,2)
        rgb[:,:,k]=np.clip(mid.mean(axis=(1,3)),0,255)
    # Use the same JPEG encoder as the other texture scripts, with a
    # dedicated smaller asset for phones. Don't generate world files.
    subprocess.run(['node','ops/cover-tiles.mjs',f'{i}-{j}'],input=rgb.tobytes(),check=True)
    print(i,j,len(rows),'features',(DEST/f'{i}-{j}.jpg').stat().st_size,'bytes',flush=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('tiles',nargs='*',help='optional tile i-j')
    args=parser.parse_args()
    prepare()
    DEST.mkdir(exist_ok=True)
    for i,j in sorted(cells,key=lambda ij: -len(cells[ij])):
        if not args.tiles or f'{i}-{j}' in args.tiles:
            bake(i,j)
