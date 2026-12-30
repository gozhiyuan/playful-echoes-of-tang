"""大像下摆是撕边的，抠像会把撕边底下那截灰底留下：从最底一行往上，把连着的浅灰抹成透明。python hemgray.py 图…"""
import sys,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
for f in sys.argv[1:]:
    a=np.asarray(Image.open(f).convert('RGBA')).copy().astype(int);h=a.shape[0];r=a[...,:3];mx,mn=r.max(2),r.min(2)
    m=(a[...,3]>8)&(mx-mn<16)&(mn>150);m[:int(h*.8)]=False;m=nd.binary_dilation(nd.binary_opening(m,iterations=2),iterations=3)&(np.arange(h)[:,None]>=h*.8);l,n=nd.label(m);keep=set(l[-1][l[-1]>0]);m=np.isin(l,list(keep)) if keep else m&False
    k=nd.gaussian_filter(m.astype(float),1.2);a[...,3]=(a[...,3]*(1-np.clip(k*1.6,0,1))).astype(int);Image.fromarray(a.astype('uint8')).save(f,quality=86,method=6,alpha_quality=92);print(f.split('/')[-1],int(m.sum()))
