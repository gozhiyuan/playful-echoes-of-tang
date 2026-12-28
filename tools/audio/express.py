"""诵读的抑扬：TD-PSOLA 变时变调。把合成的平读改成“吟”——句中顿、句末曳、起落有轻重。
express(y, cuts, n, ...) 只处理一句；不碰辅音（清音段不拉伸），所以字头仍然清楚。"""
import numpy as np, kokoro as tts
from scipy.ndimage import uniform_filter1d, median_filter
from scipy.interpolate import PchipInterpolator
SR=24000
def track(y):
    f=tts.f0(y,SR,60,420);v=f>0;h=int(.01*SR)
    if v.sum()<5:return None
    med=np.median(f[v]);f=np.where(v&(f>med*1.9),f/2,f);f=np.where(v&(f<med*.52),f*2,f)
    g=median_filter(np.where(v,f,0),5);v=g>0
    t=np.arange(len(g))*h+int(.02*SR);x=np.arange(len(y));vv=np.interp(x,t,v.astype(float),0,0)>.5
    lf=np.interp(x,t[v],np.log2(g[v]));return lf,vv,np.log2(med)
def marks(y,lf,vv):
    """glottal marks in voiced parts, 6 ms grid elsewhere"""
    o=[];i=0;n=len(y);pol=1 if y.max()>-y.min() else -1;z=y*pol;un=int(.006*SR)
    while i<n:
        if not vv[i]:o.append((i,un,0));i+=un;continue
        T=SR/2**lf[i];a=i;b=min(n,i+int(T*1.1));p=a+int(np.argmax(z[a:b])) if b>a else i;last=p;o.append((p,int(T),1))
        while True:
            T=SR/2**lf[min(n-1,last)];a=int(last+T*.82);b=int(last+T*1.2)
            if b>=n or not vv[min(n-1,int(last+T))]:i=int(last+T);break
            q=z[a:b]*np.hanning(b-a+2)[1:-1]**.35;p=a+int(np.argmax(q));o.append((p,int(T),1));last=p
    return o
def psola(y,tk,rk,pit):
    """tk: output-time knots (s) ; rk: matching input-time knots (s); pit(t_in)->factor in semitones"""
    r=track(y)
    if r is None:return y
    lf,vv,med=r;M=marks(y,lf,vv);P=np.array([m[0] for m in M]);N=int(tk[-1]*SR);inv=PchipInterpolator(np.array(tk)*SR,np.array(rk)*SR)
    o=np.zeros(N+SR);w=np.zeros(N+SR);p=0.;k=0
    while p<N:
        s=float(np.clip(inv(p),0,len(y)-1));j=int(np.argmin(abs(P-s)));c,T,v=M[j]
        st=0.
        if v:st=pit(c/SR,(lf[c]-med)*12)
        T2=T/2**(st/12) if v else T
        L=int(min(T,T2)*1.0) if v else T;a=max(0,c-L);b=min(len(y),c+L);g=y[a:b]*np.hanning(2*L+1)[L-(c-a):L+(b-c)]
        if not v and k%2 and abs(inv.derivative()(p))<.8:g=g[::-1]
        q=int(p)-(c-a)
        if q<0:g=g[-q:];q=0
        o[q:q+len(g)]+=g;w[q:q+len(g)]+=np.hanning(2*L+1)[L-(c-a):L+(b-c)][-len(g):];p+=max(20,T2);k+=1
    return (o/np.maximum(w,.6))[:N]
def syllables(y,a,b,n):
    """rough syllable onsets inside samples a..b by energy valleys near the even grid"""
    e=np.sqrt(np.maximum(uniform_filter1d(y**2,int(.03*SR)),0))+1e-6;o=[a]
    for i in range(1,n):
        c=a+(b-a)*i/n;r=(b-a)/n*.42;s=np.arange(int(c-r),int(c+r));q=np.log(e[s])+((s-c)/r)**2*.5;o.append(int(s[np.argmin(q)]))
    return o+[b]
def express(y,groups,cutpos,last=1.35,first=1.08,rng=1.22,fall=-1.2,lead=.0,hold=1.12):
    """groups:每段字数 cutpos:[(停顿起,停顿止)…]样点。last=末字拖长 hold=顿前一字拖长 rng=音高起伏放大 fall=句末下沉(半音) lead=句首提(半音)"""
    n=len(y);seg=[];a=0
    for s,e in cutpos:seg.append((a,s));a=e
    seg.append((a,n));kn=[0.];tk=[0.];tot=n/SR
    if len(seg)!=len(groups):groups=[sum(groups)] if len(seg)==1 else groups[:len(seg)]
    out=0.
    for gi,((a,b),g) in enumerate(zip(seg,groups)):
        on=syllables(y,a,b,g)
        for i in range(g):
            d=(on[i+1]-on[i])/SR;f=1.
            if i==g-1:f=last if gi==len(seg)-1 else hold
            elif i==0 and gi==0:f=first
            elif gi==len(seg)-1 and i==g-2:f=1.05
            out+=d*f;tk.append(out);kn.append(on[i+1]/SR)
        if gi<len(seg)-1:out+=(seg[gi+1][0]-b)/SR;tk.append(out);kn.append(seg[gi+1][0]/SR)
    la=kn[-2]
    def pit(t,st):
        u=t/tot;d=np.clip(st,-9,9)*(rng-1)
        d+=lead*max(0,1-u*3)
        if t>la:d+=fall*((t-la)/max(.05,tot-la))**1.3
        return d
    z=psola(y,tk,kn,pit);m=len(z);env=np.ones(m)
    # 力度：一句一个弧，末字渐弱
    x=np.arange(m)/m;env*=.90+.16*np.sin(np.pi*np.clip(x*1.15,0,1))**.8
    i=int(tk[-2]*SR);q=np.linspace(0,1,m-i);env[i:]*=1-.45*q**1.7;z*=env;k=int(.06*SR);z[-k:]*=np.linspace(1,0,k)**1.3
    return z
