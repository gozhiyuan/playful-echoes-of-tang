"""把同一处景的两个年代叠成“揭开一角”的一张画：python peel.py 上层.webp 下层.webp 出.png
上层做旧（黄、裂、绢纹），左下角卷起来，露出底下那层。只算像素，不用模型。"""
import sys,numpy as np,cv2
from PIL import Image
W,H=1920,1067;rng=np.random.default_rng(5)
def load(p):
    i=Image.open(p).convert('RGB');h=round(i.height*W/i.width);return np.asarray(i.resize((W,h),Image.LANCZOS)).astype('float32')[-H:]
def fbm(sc,o=5):
    a=np.zeros((H,W),'float32');k=1.
    for j in range(o):
        n=max(2,int(W/sc*2**j));g=rng.random((max(2,n*H//W),n)).astype('float32');a+=k*cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC);k*=.5
    return (a-a.min())/(a.max()-a.min())
up,lo=load(sys.argv[1]),load(sys.argv[2]);yy,xx=np.mgrid[0:H,0:W].astype('float32')
silk=np.array([176,146,102],'float32');weave=1+.035*np.sin(xx*1.9)+.035*np.sin(yy*2.1)
# 做旧：退色、发黄、水渍、裂
g=up.mean(2,keepdims=True);old=(up*.42+g*.58);old=old*(silk/150.)*.98;st=fbm(500);old=old*(1-.34*np.clip((st-.5)*3,0,1))[...,None]
wear=np.clip((fbm(240)-.60)*5,0,1)[...,None]*.6;old=old*(1-wear)+silk*.98*wear
cr=np.zeros((H,W),'float32')
for _ in range(26):
    p=np.array([rng.uniform(0,W),rng.uniform(0,H)]);a=rng.choice([0,np.pi/2])+rng.normal(0,.25)
    for _ in range(rng.integers(10,60)):
        a+=rng.normal(0,.22);q=p+14*np.array([np.cos(a),np.sin(a)]);cv2.line(cr,tuple(int(v*8) for v in p),tuple(int(v*8) for v in q),1.,int(rng.integers(1,3)),cv2.LINE_AA,3);p=q
old=old*(1-.62*cr[...,None])*weave[...,None]
lo=np.clip((lo-lo.mean(2,keepdims=True))*1.38+lo.mean(2,keepdims=True),0,255);lo=np.clip(128+(lo-128)*1.10+4,0,255)*(1+.4*(weave[...,None]-1))
# 卷角：沿 d 从左下往右上揭，s 是离左下角多远；折痕略弯
d=np.array([.80,-.60]);s=xx*d[0]+(yy-H)*d[1];t=xx*-d[1]+(yy-H)*d[0];S=960+22*np.sin(t/210.)+30*(t/900.)**2;f=.36
u=(s-S)/f                       # 翻过来那片：离折痕的原长
ox,oy=xx-(s-S)*d[0]-u*d[0],yy-(s-S)*d[1]-u*d[1]     # 它原来在哪
lac=cv2.resize(rng.random((1,240)).astype('float32'),(4000,1),interpolation=cv2.INTER_CUBIC)[0]
edge=lambda v:9*lac[np.clip(v+800,0,3999).astype(int)]
flap=(s>=S)&(ox>edge(oy))&(oy<H-edge(ox))&(oy>0);flapf=cv2.GaussianBlur(flap.astype('float32'),(3,3),0)
back=cv2.remap(old.astype('float32'),ox.astype('float32'),oy.astype('float32'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
back=(back*.16+silk*1.12*.84)*(weave*(1-.16*np.clip((st-.45)*3,0,1)))[...,None]
c=np.clip((s-S)/150,0,1);sh=.50+.62*np.sin(np.clip(c*1.25+.12,0,1)*np.pi*.62);back*=sh[...,None]
out=np.where((s<S)[...,None],lo,old)
under=np.clip((S-s)/210,0,1);out=np.where((s<S)[...,None],out*(.46+.54*under**.7)[...,None],out)      # 折痕投在下层上的影子
sd=cv2.GaussianBlur(np.roll(flapf,(16,20),(0,1)),(0,0),17);out=np.where((s>=S)[...,None],out*(1-.55*sd)[...,None],out)
out=out*(1-flapf[...,None])+back*flapf[...,None]
rim=(cv2.dilate(flap.astype('uint8'),np.ones((3,3)))-flap.astype('uint8'))*(s>=S);out*=(1-.55*cv2.GaussianBlur(rim.astype('float32'),(3,3),0))[...,None]
# 镊子：夹着卷起的角尖
v=np.where(flap,u,-1);k=np.unravel_index(np.argmax(v),v.shape);tip=np.array([k[1],k[0]],'float32')-np.array(d)*34
def arm(off,bend,col):
    m=np.zeros((H*2,W*2),'uint8');n=60;D=np.array([.74,-.672]);N=np.array([.672,.74]);L=[];Rr=[]
    for i in range(n+1):
        q=i/n;c0=tip+D*q*900+N*(bend*np.sin(min(1,q*1.05)*np.pi)*1.+off*q);w=2.2+11*min(1,q*2.2);L.append(c0-N*w);Rr.append(c0+N*w)
    cv2.fillPoly(m,[np.round(np.array(L+Rr[::-1])*2).astype(int)],255,cv2.LINE_AA);m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype('float32')/255
    ds=(xx-tip[0])*N[0]+(yy-tip[1])*N[1];return m,np.array(col,'float32')*(1+.22*np.sin(ds/7.))[...,None]
for o,b,c in((-6,-34,(112,116,118)),(8,34,(172,176,174))):
    m,cl=arm(o,b,c);s2=cv2.GaussianBlur(np.roll(m,(26,22),(0,1)),(0,0),11);out*=(1-.42*s2)[...,None];e=np.clip(cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3)))-m,(3,3),0)*1.4,0,1)
    out=out*(1-m[...,None])+cl*m[...,None];out*=(1-.8*e)[...,None]
# 灯：左下来的暖光，四角沉下去
r=np.hypot((xx-W*.40)/W,(yy-H*.62)/H*.8);l=np.clip(1.10-1.02*np.clip(r-.12,0,1)**1.1*1.15,.42,1.1)[...,None];out=out*l*np.array([1.045,1.,.90])
Image.fromarray(np.clip(out,0,255).astype('uint8')).save(sys.argv[3])
