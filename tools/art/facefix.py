import sys,numpy as np
from PIL import Image
n,e,o,y0,y1=sys.argv[1:4]+[int(v) for v in sys.argv[4:6]]
N=Image.open(n).convert('RGBA');E=Image.open(e).convert('RGBA');N=N.resize(E.size,Image.LANCZOS)
a=np.asarray(N).astype(float);b=np.asarray(E).astype(float);m=(a[...,3]>240)&(b[...,3]>240);m[430:]=False
for c in range(3):
    x=b[...,c][m];y=a[...,c][m];b[...,c]=(b[...,c]-x.mean())*min(1.08,y.std()/x.std())+y.mean()
k=np.clip((np.arange(b.shape[0])-y0)/(y1-y0),0,1)[:,None,None];k=k*k*(3-2*k);r=b*(1-k)+a*k
Image.fromarray(np.clip(r,0,255).astype('uint8')).save(o,quality=86,method=6,alpha_quality=92)
