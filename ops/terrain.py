"""Resample the local EA DTM along the coast. Preserve the existing street grades."""
from pathlib import Path
import numpy as np, rasterio, pyproj, json, zipfile
from scipy.ndimage import gaussian_filter, distance_transform_edt
from scipy.interpolate import RegularGridInterpolator
root=Path('data/brighton/elevation')
prev=json.loads((root/'terrain.json').read_text())
xs,zs=map(np.array,(prev['xs'],prev['zs']))
def refine(edges,axis):
 out=[]
 for a,b in zip(edges,edges[1:]):
  step=16 if axis==0 else 48 if a< -976 else 16 if a<320 else 8 if a<1728 else 12
  out.extend(np.linspace(a,b,max(1,(b-a)//step),endpoint=False))
 return np.array(out+[edges[-1]],dtype=int)
X,Z=refine(xs,0),refine(zs,1)
x,z=np.meshgrid(X,Z)
old=np.array(prev['values']).reshape(len(zs),len(xs))
baseline=RegularGridInterpolator((zs,xs),old)((z,x))
shore=np.array(sorted(json.load(open('src/districts.json'))['shore']))
distance=np.interp(x,shore[:,0],shore[:,1])-z
mask=(distance<204)&(distance>-96)
e,n=pyproj.Transformer.from_crs(4326,27700,always_xy=True).transform(x[mask]/70400-.1355,50.8262-z[mask]/111240)
values=np.full(len(e),np.nan)
for path in root.glob('TQ*.zip'):
 name=next(a for a in zipfile.ZipFile(path).namelist() if a.lower().endswith('.tif'))
 with rasterio.open('zip://'+str(path)+'!'+name) as f:
  U,V=(e-f.bounds.left).astype(int),(f.bounds.top-n).astype(int)
  valid=(U>=0)&(U<f.width)&(V>=0)&(V<f.height)
  if np.any(valid): values[valid]=f.read(1)[V[valid],U[valid]]
h=np.full(x.shape,np.nan)
h[mask]=values
h[(h< -8)|(h>150)]=np.nan
valid=~np.isnan(h)
h=h[tuple(distance_transform_edt(~valid,return_distances=False,return_indices=True))]
def fade(t):
 t=np.clip(t,0,1)
 return t*t*(3-2*t)
clean=gaussian_filter(h,(.65,.5))-10.06
clean=-10.2+(clean+10.2)*fade((distance+4)/47)
# The marina has an enclosed basin with a second shoreline along the harbour arms.
marina=(x>1980)&(x<2995)&(z>1545)
clean=np.where(marina,gaussian_filter(h,(.44,.42))-10.06,clean)
blend=fade((160-distance)/86)*fade((distance+90)/42)*fade((np.abs(x+68)-31)/25)
blend*=np.where((x> -2100)&(x<1800),fade((67-distance)/36),1)
result=baseline*(1-blend)+clean*blend
result=np.where((distance< -60)&~marina,-10.2,result)
assert np.isfinite(result).all()
Path('src/terrain.json').write_text(json.dumps(dict(xs=X.tolist(),zs=Z.tolist(),values=np.round(result,2).ravel().tolist()),separators=(',',':')))
print(result.shape,'coastal sample points',len(values))
