"""转身图拆成正、背两张透明底：python split.py 图.png 输出前缀 → 前缀_f.png 前缀_b.png（两倍大，供覆色）"""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../art');A=sys.argv[:];sys.argv=A[:1]
import numpy as np,cv2
from PIL import Image
import post
im=np.array(Image.open(A[1]).convert('RGB'));h,w=im.shape[:2];bg=np.median(np.r_[im[:20].reshape(-1,3),im[:,:12].reshape(-1,3)],0);d=np.abs(im.astype(int)-bg).sum(-1)>60;c=d.sum(0).astype(float);c=np.convolve(c,np.ones(9)/9,'same');m=slice(int(w*.35),int(w*.65));x=m.start+int(np.median(np.where(c[m]<=c[m].min()+1)[0]))
for k,q in(('f',im[:,:x]),('b',im[:,x:])):
    r=post.refine(q,post.flat(q,post.matte(q)));a=(r[1] if isinstance(r,tuple) else r).copy();a=a if a.ndim==2 else a[...,-1].astype('float32')/255;n,L,st,_=cv2.connectedComponentsWithStats((a>.5).astype('uint8'));a[(L!=1+st[1:,4].argmax())&(a<=1)&(L>0)]=0
    u=post.upscale(q);u=cv2.resize(u,(q.shape[1]*2,h*2),interpolation=cv2.INTER_AREA);e=cv2.resize(a,(q.shape[1]*2,h*2),interpolation=cv2.INTER_CUBIC).clip(0,1);Image.fromarray(np.dstack([u,(e*255).astype('uint8')])).save(f'{A[2]}_{k}.png');print(k,q.shape,'%.2f'%(a>.5).mean())
