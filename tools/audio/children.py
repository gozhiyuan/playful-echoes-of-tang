"""A class of children reciting 静夜思, recorded on a phone at the back of a classroom."""
import sys
from lib import *
import kokoro as tts,asr
LN=["jing4 ye4/si1","li3 bai2","chuang2 qian2,ming2 yue4/guang1","yi2 shi4,di4 shang4/shuang1","ju3 tou2,wang4 ming2/yue4","di1 tou2,si1 gu4/xiang1"]
SP=[.9,.95,.86,.86,.86,.82]
V=[0,1,3,6,10,15,22,30,38,47]           # female timbres; pushed up into child range below
r=np.random.default_rng(5)
from voice import clean
def child(x,semi):
    """resample up = shorter vocal tract AND higher pitch, then undo the time change with a light OLA stretch"""
    k=2**(semi/12);y=np.interp(np.arange(0,len(x)-1,k),np.arange(len(x)),x)
    n=1024;hs=256;ha=hs/k;T=int(len(y)*k);o=np.zeros(T+n);w=np.zeros(T+n);W=np.hanning(n);p=0;prev=None
    for i in range(0,T-n,hs):                 # WSOLA
        a=int(i/k)
        if prev is not None:
            tgt=y[prev+hs:prev+hs+n]
            if len(tgt)==n:
                lo=max(0,a-200);seg=y[lo:lo+n+400]
                if len(seg)>n:
                    c=np.correlate(seg,tgt,'valid');a=lo+int(c.argmax())
        s=y[a:a+n]
        if len(s)<n:break
        o[i:i+n]+=s*W;w[i:i+n]+=W;prev=a
    return o/np.maximum(w,.2)
def giggles(d):
    x=np.zeros((int(d*SR),2))
    for _ in range(9):
        t=r.uniform(.1,d-1.);f0=r.uniform(380,620);p=r.random()
        for j in range(r.integers(3,7)):
            L=int(r.uniform(.06,.11)*SR);u=np.linspace(0,1,L);f=f0*(1.12-.25*u)*(1-.03*j);ph=2*np.pi*np.cumsum(f)/SR
            s=sum(np.sin(k*ph)/k for k in range(1,9));y=(filt(s,900,2600)+.12*filt(r.standard_normal(L),1500,6000))*np.sin(np.pi*u)**.7*.35*np.exp(-j*.15)
            i=int(t*SR);
            if i+L<len(x):x[i:i+L,0]+=y*(1-p);x[i:i+L,1]+=y*p
            t+=r.uniform(.12,.17)
    for _ in range(4):                        # chairs, a book closing
        L=int(.08*SR);i=int(r.uniform(.2,d-.3)*SR);x[i:i+L]+=(filt(r.standard_normal(L),150,1800)*np.exp(-np.arange(L)/SR/.015)*.35)[:,None]
    return x
kids=[(v,r.uniform(3.2,5.6) if i%2 else r.uniform(4.2,6.6),r.uniform(-.03,.045),r.uniform(-.7,.7),r.uniform(.5,1)) for i,v in enumerate(V)]
sy=[]
for i,l in enumerate(LN):
    vs=[clean(tts.say(l+'.',v,SP[i])) for v,*_ in kids];D=np.median([len(x) for x in vs]);row=[]
    for x,(v,st,off,pan,g) in zip(vs,kids):
        x=np.interp(np.arange(D*r.uniform(.98,1.03))*len(x)/D,np.arange(len(x)),x) if abs(len(x)/D-1)>.03 else x   # stay together
        row.append((child(x,st-2)*g/np.sqrt((x**2).mean())*.06,off,pan))
    sy.append((row,D/24000));print(l,D/24000,flush=True)
gap=[.45,.7,.42,.55,.42,.0];t=.55;m=np.zeros((int(20*SR),2));mark=[]
for (row,D),gp in zip(sy,gap):
    mark.append(t)
    for x,off,pan in row:
        y=resample_poly(x,147,80);i=int((t+off+r.normal(0,.012))*SR);m[i:i+len(y),0]+=y*(1-pan)*.7;m[i:i+len(y),1]+=y*(1+pan)*.7
    t+=D+gp
E=t+2.2
g=giggles(2.5);i=int((t+.05)*SR);m[i:i+len(g)]+=g*.16
m=m[:int(E*SR)];m=m+oaconvolve(m,ir('room'),axes=0)[:len(m)]*.32+filt(r.standard_normal(m.shape),120,900,axis=0)*.004
x=m.mean(1);x=filt(filt(x,420),None,4300);x=peak(x,1700,5,1.2);x=np.tanh(x/np.sqrt((x**2).mean())*.35)/1.4      # phone speaker
x=x+.0025*filt(r.standard_normal(len(x)),400,4000);x=np.round(x*900)/900;x=fade(x,.03,.8);x=x*db(-17-lufs(x));x=limit(x,.85)
# cut points: inside line 5, after "举头"; b resumes at "望明月"
row,D=sy[4];y0=mark[4];seg=x[int((y0+.35*D-.25)*SR):int((y0+.35*D+.3)*SR)];e=uniform_filter1d(np.abs(seg),int(.03*SR));cut=y0+.35*D-.25+int(e[int(.05*SR):].argmin()+.05*SR)/SR
print('marks',mark,'cut',cut,'dur',E,asr.hear(resample_poly(x,80,147)))
a=x[:int(cut*SR)].copy();a[-int(.004*SR):]*=np.linspace(1,0,int(.004*SR));z=np.zeros(int(.35*SR));z[:80]=np.linspace(.12,0,80)*(-1)**np.arange(80);a=np.concatenate([a,z])   # speaker pop as the battery dies
b=x[int((cut-.015)*SR):].copy();b[:int(.01*SR)]*=np.linspace(0,1,int(.01*SR))
print('a:',asr.hear(resample_poly(a,80,147)),'| b:',asr.hear(resample_poly(b,80,147)))
for n,q in(('children_jingyesi',x),('kids_a',a),('kids_b',b)):
    mp3(q,f'{PUB}/voice/{n}.mp3','80k',True);meta('voice',n,file=f'audio/voice/{n}.mp3',dur=round(len(q)/SR,2))
