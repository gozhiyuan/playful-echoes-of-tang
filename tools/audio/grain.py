"""V2 声景底层：真实录音（CC0）颗粒化 + 建模。所有循环都在环形缓冲上做，首尾天然相接。
素材目录 $EOT_CC0：esc/*.wav（ESC-50 里标 CC0 的片段）与 vcsl/（Versilian VCSL，CC0）。清单见 cc0_sources.json，`python env2.py --fetch` 可重新取。"""
from lib import *
import json,functools,glob
CC0=os.environ.get('EOT_CC0','/tmp/claude-0/s/473412459574/scratchpad/v2snd/dl')
VC=os.environ.get('EOT_VCSL','/home/user/sgossner/vcsl')
@functools.lru_cache(200)
def S(id):
    f=glob.glob(f'{CC0}/esc/{id}-*.wav')[0];x,sr=sf.read(f);x=x if x.ndim<2 else x.mean(1);assert sr==SR
    k=np.nonzero(abs(x)>1e-4)[0];x=x[k[0]:k[-1]+1];return filt(x-x.mean(),45)
@functools.lru_cache(400)
def V(rel):
    x,sr=sf.read(f'{VC}/{rel}',always_2d=True)
    if sr!=SR:x=resample_poly(x,147,160) if sr==48000 else resample_poly(x,SR,sr)
    return x.astype(np.float64)
def sp(x,r):
    """变速变调（r>1 变高变短）"""
    n=int((len(x)-2)/r);p=np.arange(n)*r;i=p.astype(int);f=p-i;y=filt(x,None,min(20000,.46*SR/r)) if r>1.05 else x
    return y[i]*(1-f)+y[i+1]*f
def nr(x,amt=1.,q=.15):
    """按最安静的帧估底噪，做软谱减；给鸟、脚步这类要抠出来的声音用"""
    from scipy.signal import stft
    f,t,Z=stft(x,SR,nperseg=1024,noverlap=768);A=abs(Z);N=np.quantile(A,q,1,keepdims=True)*1.9
    G=np.clip(1-amt*(N/np.maximum(A,1e-9))**1.5,.02,1);G=uniform_filter1d(uniform_filter1d(G,3,axis=0),3,axis=1);_,y=istft(Z*G,SR,nperseg=1024,noverlap=768);return y[:len(x)]
def onsets(x,gap=.18,thr=8,pre=.012,ln=.6):
    """切出一个个事件：能量突然高出局部底 thr dB"""
    h=int(.005*SR);e=np.sqrt(uniform_filter1d(x**2,2*h)[::h]+1e-12);d=20*np.log10(e);b=np.array([np.quantile(d[max(0,i-80):i+80],.25) for i in range(len(d))])
    o=[];last=-9
    for i in range(1,len(d)):
        if d[i]-b[i]>thr and d[i]>d[i-1]+1.2 and i-last>gap*SR/h:o.append(i*h);last=i
    R=[]
    for k,a in enumerate(o):
        z=min(len(x),a+int(ln*SR),o[k+1]-int(min(.01,gap*.3)*SR) if k+1<len(o) else len(x));y=x[max(0,a-int(pre*SR)):z]
        if len(y)>=max(200,min(.03,ln*.3)*SR):R.append(fade(y,min(.004,pre,len(y)/SR*.2),min(.08,len(y)/SR*.4)))
    return R
def cadd(b,x,i,g=1.,pan=0.):
    """环形相加"""
    n=len(b);x=np.asarray(x)
    if x.ndim==1:th=(np.clip(pan,-1,1)+1)*np.pi/4;x=np.stack([x*np.cos(th),x*np.sin(th)],1)*1.414
    x=x*g;i=int(i)%n
    while len(x):m=min(len(x),n-i);b[i:i+m]+=x[:m];x=x[m:];i=0
def pmod(n,k,rng,lo=0.,hi=1.):
    """首尾相接的慢起伏：最多每圈 k 次"""
    c=np.zeros(k+1,complex);c[1:]=(rng.standard_normal(k)+1j*rng.standard_normal(k))/np.sqrt(np.arange(1,k+1))**.6
    m=2048;y=np.fft.irfft(np.r_[c,np.zeros(m//2-k)],m);y=(y-y.min())/(y.max()-y.min());y=np.interp(np.arange(n)*m/n,np.arange(m+1),np.r_[y,y[0]]);return lo+(hi-lo)*y
def pnoise(n,fn,rng,corr=.3):
    """整圈周期噪声；fn(f)->幅度"""
    f=np.fft.rfftfreq(n,1/SR);A=fn(np.maximum(f,1));z=lambda:rng.standard_normal(len(f))+1j*rng.standard_normal(len(f));c=z()
    return np.stack([np.fft.irfft(A*(c*np.sqrt(corr)+z()*np.sqrt(1-corr)),n) for _ in(0,1)],1)*np.sqrt(n)*.5
def cconv(x,h):
    """环形卷积（混响尾巴绕回开头）"""
    n=len(x);H=np.zeros((n,2));k=len(h)
    for a in range(0,k,n):m=min(n,k-a);H[:m]+=h[a:a+m]
    x=x if x.ndim>1 else np.stack([x,x],1);return np.fft.irfft(np.fft.rfft(x,axis=0)*np.fft.rfft(H,axis=0),n,axis=0)
def cfilt(x,lo=None,hi=None,o=2):n=len(x);return filt(np.concatenate([x,x]),lo,hi,o)[n:]
def ceq(x,*ps):
    n=len(x);y=np.concatenate([x,x])
    for p in ps:y=peak(y,*p)
    return y[n:]
def texture(n,src,rng,gr=(.5,1.3),ov=4,rate=(.95,1.05),norm=.8,share=.35):
    """把几段短录音揉成任意长的连续纹理：随机起点的加窗颗粒，左右声道大半独立"""
    b=np.zeros((n,2));L=np.mean(gr);hop=L/ov;k=int(n/SR/hop)
    for j in range(k):
        both=rng.random()<share
        for ch in((2,) if both else (0,1)):
            x=src[rng.integers(len(src))];r=np.exp(rng.uniform(*np.log(rate)));m=int(rng.uniform(*gr)*SR);w=int(m*r)+4
            if w>=len(x):w=len(x)-1;m=int((w-4)/r)
            a=rng.integers(0,len(x)-w);g=sp(x[a:a+w],r)[:m];q=np.sqrt((g**2).mean())+1e-6;g=g*(.1/q)**norm*np.hanning(len(g));i=int((j+rng.random())*hop*SR)
            st=np.zeros((len(g),2))
            if ch==2:st[:]=g[:,None]
            else:st[:,ch]=g
            cadd(b,st,i)
    return b/np.sqrt(ov*.375)
def rms(x):return float(np.sqrt((x**2).mean())+1e-12)
def nz(x,t=.1):return x*(t/rms(x))
def pk(x,t=.7):return x*(t/max(1e-9,abs(x).max()))
def air(x,m):
    """空气吸收 + 距离：越远越闷"""
    fc=np.clip(16000*(30/max(m,30))**.62,700,18000);return filt(x,None,fc,1) if m>30 else x
# ------------------------------------------------------------- 空间
@functools.lru_cache(8)
def gorge(kind='near'):
    """峡谷脉冲响应：两面近乎平行的崖壁（一面 34 米，一面 96 米）来回弹，每弹一次更散更闷；
    再加几十块不规则崖面与石台的散射、水面近反射。kind: near 江边 / far 声源在对岸高处 / fog 雾里（高频几乎没有，回声糊掉）"""
    rng=np.random.default_rng(725);D=5.2 if kind!='fog' else 2.2;n=int(D*SR);h=np.zeros((n,2));c=343.
    A,B=34.,96.;W=A+B
    def refl(d,g,pan,spread,fc):
        m=max(16,int(spread*SR));t=np.arange(m)/m;e=(t**.5)*np.exp(-4.2*t);b=rng.standard_normal((m,2))*e[:,None];b=b/np.sqrt((b**2).sum(0))   # 粗糙崖面：一次反射是一小团
        b[0]+=.8*np.exp(-spread*14);b=filt(np.concatenate([b,np.zeros((200,2))]),90,fc,1);th=(pan+1)*np.pi/4;i=int(d/c*SR)
        if i<n:m=min(len(b),n-i);h[i:i+m]+=b[:m]*g*np.array([np.cos(th),np.sin(th)])*1.414
    for k in range(1,26):       # 平行壁：两串像源
        for s,p0 in((A,-1),(B,1)):
            d=2*(s if k%2 else 0)+2*W*(k//2);p=p0*(1 if k%2 else -1)
            if d<=0:continue
            refl(d,(.50**k)*30/(30+d)*2.2,p*.75*np.exp(-k*.08),.012+.016*k,max(900,8200*.80**k))
    for _ in range(90):         # 上下游的崖角、石台
        d=np.exp(rng.uniform(np.log(60),np.log(1500)));refl(d,.55*(45/d)**1.12*rng.uniform(.3,1.1),rng.uniform(-1,1),rng.uniform(.03,.14),np.clip(7500*(60/d)**.55,700,7500))
    t=np.arange(n)/SR;w=rng.standard_normal((n,2))   # 弥散尾
    for lo,hi,rt,g in((90,300,4.4,.8),(300,900,3.9,1.),(900,2500,2.7,.75),(2500,7000,1.4,.35)):h+=filt(w,lo,hi)*(10**(-3*t/rt)*(1-np.exp(-t/.16)))[:,None]*g*.0042
    if kind=='far':h=filt(h,140,3800,1);h[:int(.09*SR)]*=.5
    if kind=='fog':h=filt(h,60,900,1)*np.exp(-t/.55)[:,None]
    h=fade(h,0,.4);return h/np.sqrt((h**2).sum(0).mean())
@functools.lru_cache(4)
def woods():
    """林冠：几十毫秒内许多枝叶散射，声音从树里出来就不再是一条干净的线"""
    rng=np.random.default_rng(9);n=int(.5*SR);t=np.arange(n)/SR;h=np.zeros((n,2));h[0]=.55
    for _ in range(260):i=int(rng.exponential(.085)*SR);h[min(i,n-1),rng.integers(2)]+=rng.standard_normal()*np.exp(-i/SR/.11)*.16
    return filt(h,200,5200,1)
def place(x,m,pan=0.,wet=None,kind='near',tail=4.5,wood=False):
    """把一个干声放到 m 米外：直达 1/r、空气吸收，峡谷回声几乎不随距离衰减 → 越远越湿"""
    x=np.asarray(x);x=x if x.ndim<2 else x.mean(1);x=air(x,m)
    if wood:x2=oaconvolve(x[:,None],woods(),axes=0);
    else:x2=np.stack([x,x],1)
    y=np.concatenate([x2,np.zeros((int(tail*SR),2))]);th=(pan+1)*np.pi/4;d=y*np.array([np.cos(th),np.sin(th)])*1.414*(25/max(m,25))**.8
    w=(.10+.55*(1-np.exp(-m/160))) if wet is None else wet;r=oaconvolve(filt(y,110),gorge(kind),axes=0)[:len(y)]*w;return d+r
