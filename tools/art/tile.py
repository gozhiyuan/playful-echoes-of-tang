"""把画变成可拼接、均值中灰的质地：python tile.py 出图目录 → public/assets/art/tex/*.webp"""
import sys,os,glob
import numpy as np,cv2
from PIL import Image
CROP={'rock':(300,310,690,700),'earth':(400,250,790,640),'grass':(70,730,330,960)}   # 画成了整块东西的，只取里头一片：x0,y0,x1,y1
O=os.path.dirname(os.path.abspath(__file__))+'/../../public/assets/art/tex/';os.makedirs(O,exist_ok=True)
for f in sorted(glob.glob(sys.argv[1]+'/tx_*.png')):
    a=np.array(Image.open(f).convert('RGB')).astype('float32')/255;
    k0=os.path.basename(f)[3:-4]
    if k0 in CROP:x0,y0,x1,y1=CROP[k0];a=cv2.resize(a[y0:y1,x0:x1],(780,780),interpolation=cv2.INTER_CUBIC)
    # 常带一圈纸边，裁掉
    d=np.abs(a-np.median(a[:12].reshape(-1,3),0)).sum(-1)>.12;r=np.where(d.mean(1)>.55)[0];c=np.where(d.mean(0)>.55)[0];q=14 if a.shape[0]-len(r)>30 else 0;a=a[r[0]+q:r[-1]+1-q,c[0]+q:c[-1]+1-q] if len(r)>300 and len(c)>300 else a[24:-24,24:-24];n=min(a.shape[:2]);a=a[:n,:n];m=n//5;print('留',n)
    # 去掉大块明暗（不然一铺开就看出格子）
    lo=cv2.GaussianBlur(np.tile(a,(3,3,1)),(0,0),n*.14)[n:2*n,n:2*n];a=a/np.maximum(lo,.05)*lo.mean((0,1))
    # 接缝：两边各让出一条，用最小误差的弯缝叠起来
    def seam(q):   # 左右方向
        L,R=q[:,:m],q[:,-m:];e=((L-R)**2).sum(-1);c=e.copy()
        for y in range(1,len(c)):p=np.pad(c[y-1],1,constant_values=9e9);c[y]+=np.minimum(np.minimum(p[:-2],p[1:-1]),p[2:])
        x=np.zeros(len(c),int);x[-1]=c[-1].argmin()
        for y in range(len(c)-2,-1,-1):s=max(0,x[y+1]-1);x[y]=s+c[y,s:x[y+1]+2].argmin()
        w=(np.arange(m)[None]>x[:,None]).astype('float32');w=cv2.GaussianBlur(w,(0,0),2.2)[...,None];return np.concatenate([R*(1-w)+L*w,q[:,m:-m]],1)
    a=seam(a);a=seam(a.transpose(1,0,2)).transpose(1,0,2);a=cv2.resize(a,(768,768),interpolation=cv2.INTER_AREA);g=a.mean((0,1));a=a/g*.5;a=.5+(a-.5)*np.array([1,1,1]);im=Image.fromarray((a.clip(0,1)*255).astype('uint8'));k=os.path.basename(f)[3:-4];im.save(O+k+'.webp',quality=82,method=6);print(k,os.path.getsize(O+k+'.webp')//1024,'KB 反差 %.3f'%a.std())
