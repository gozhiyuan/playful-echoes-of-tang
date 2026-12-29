"""大像下摆褪成了纸：把留在里头的灰底换成衣服的颜色，一直补到底。
python hem.py granny_normal granny_smile …   （改 public/assets/art/face 里的成品；同一组写在一起，衣服颜色顺手对齐到第一张）"""
import sys,os,cv2,numpy as np
from PIL import Image
F=os.path.dirname(os.path.abspath(__file__))+'/../../public/assets/art/face/%s.webp'
def lab(a):return cv2.cvtColor(a[...,:3],cv2.COLOR_RGB2LAB).astype('float32')
def fill(a,top=.62):
    h,w=a.shape[:2];l=lab(a);al=a[...,3];low=np.zeros((h,w),bool);low[int(h*top):]=1
    gray=(np.hypot(l[...,1]-128,l[...,2]-128)<7)&(l[...,0]>168)&(l[...,0]<222)&low&(al>8)
    if gray.sum()<h*w*.004:return a,l,None
    n,L,st,_=cv2.connectedComponentsWithStats(gray.astype('uint8'));gray=np.isin(L,[i for i in range(1,n) if st[i,4]>h*w*.0004 and st[i,1]+st[i,3]>h*.97])  # 纸总是连到最底下的；衬衫上的白格子、拉链不连
    mid=np.zeros((h,w),bool);mid[int(h*(top-.12)):int(h*(top+.04))]=1;mid&=(al>200)&(l[...,0]>50);C0=np.median(l[mid],0);d=l[gray].mean(0)-C0
    t=((cv2.GaussianBlur(l,(0,0),6)-C0)*np.array([1,2,2]))@(d*np.array([1,2,2]))/max(1,((d*np.array([1,2,2]))**2).sum())  # 0 是布、1 是纸：褪到两成以上就算褪了
    fade=np.zeros((h,w),bool);fade[int(h*(top+.1)):]=1;near=cv2.distanceTransform((~gray).astype('uint8'),cv2.DIST_L2,5)<h*.075;gray|=fade&(t>.13)&(al>8)&near  # 只管挨着纸的那一带，格子衬衫、拉链别抹掉
    p=cv2.dilate(gray.astype('uint8'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))>0;p&=low
    c=(al>200)&~p&(l[...,0]>50);c[:int(h*(top-.14))]=0;c&=np.abs(l-np.median(l[c],0)).sum(2)<40  # 只拿布的颜色，不拿皮肤和墨线
    num=0;den=0
    for s,k in((9,1),(32,.02),(95,.0005)):num=num+cv2.GaussianBlur(l*c[...,None],(0,0),s)*k;den=den+cv2.GaussianBlur(c.astype('float32'),(0,0),s)*k
    f=num/np.maximum(den,1e-9)[...,None];r=np.random.default_rng(3);f[...,0]+=cv2.GaussianBlur(r.normal(size=(h,w)).astype('float32'),(0,0),7)*40+cv2.GaussianBlur(r.normal(size=(h,w)).astype('float32'),(0,0),1)*3
    m=cv2.GaussianBlur(p.astype('float32'),(0,0),5)[...,None];return a,l*(1-m)+f*m,p
def cloth(l,al):
    h=len(l);m=al>200;m[:int(h*.62)]=0;return m
if __name__=='__main__':
    ref=None
    for n in sys.argv[1:]:
        a=np.array(Image.open(F%n).convert('RGBA'));a,l,p=fill(a);m=cloth(l,a[...,3]);mean=np.median(l[m],0)
        if ref is None:ref=mean
        elif np.abs(ref-mean).sum()<45:
            w=(np.abs(l-mean).sum(2)<55)&(a[...,3]>30);w[:int(len(l)*.42)]=0;l=l+cv2.GaussianBlur(w.astype('float32'),(0,0),3)[...,None]*(ref-mean)
        o=a.copy();o[...,:3]=cv2.cvtColor(l.clip(0,255).astype('uint8'),cv2.COLOR_LAB2RGB);Image.fromarray(o).save(F%n,quality=88);print(n,'补了' if p is not None else '不用补',(ref-mean).round(1))
