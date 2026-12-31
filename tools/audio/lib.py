"""Code-only instrument & mixing library for Echoes of Tang.
Strings are modal physical models (stiff string partials, pluck-point comb, dual polarisation beating,
two-stage decay, body impulse response); winds are phrase-level breath models; pads use PADsynth."""
import numpy as np, os, subprocess, re, json, soundfile as sf
from scipy.signal import oaconvolve, butter, sosfilt, sosfiltfilt, istft, resample_poly, lfilter
from scipy.ndimage import maximum_filter1d, uniform_filter1d
SR=44100
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PUB=ROOT+'/public/assets/audio'; OUT=ROOT+'/tools/audio/out'
TMP='/tmp/claude-0/s/473412459574/scratchpad/audio'
F=np.float32
hz=lambda m:440*2**((m-69)/12)
db=lambda d:10**(d/20)
def filt(x,lo=None,hi=None,o=2,axis=0):
    if lo and hi: s=butter(o,[lo,hi],'band',fs=SR,output='sos')
    elif lo: s=butter(o,lo,'high',fs=SR,output='sos')
    else: s=butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(s,x,axis=axis)
def peak(x,f,g,q=1.,axis=0):
    A=10**(g/40);w=2*np.pi*f/SR;a=np.sin(w)/2/q;c=np.cos(w)
    return lfilter(np.array([1+a*A,-2*c,1-a*A])/(1+a/A),np.array([1+a/A,-2*c,1-a/A])/(1+a/A),x,axis=axis)
def fade(x,a=.005,b=.02):
    x=x.copy();n=int(a*SR);m=int(b*SR);sh=(-1,)+(1,)*(x.ndim-1)
    if n:x[:n]*=np.linspace(0,1,n).reshape(sh)
    if m:x[-m:]*=(.5+.5*np.cos(np.linspace(0,np.pi,m))).reshape(sh)
    return x
def lpnoise(n,fc,rng):
    """smooth unit-variance noise with bandwidth fc"""
    k=max(8,int(n*fc*4/SR)+4);c=rng.standard_normal(k+3);x=np.linspace(1,k,n);i=x.astype(int);f=x-i
    p0,p1,p2,p3=c[i-1],c[i],c[np.minimum(i+1,k+2)],c[np.minimum(i+2,k+2)]
    return (p1+.5*f*(p2-p0+f*(2*p0-5*p1+4*p2-p3+f*(3*(p1-p2)+p3-p0))))*1.2
# ---------------------------------------------------------------- plucked strings
ST={ # pluck point, spectral slope, inharm, T0(s at 110Hz), decay-vs-pitch, damping, noise, brightness
 'guqin':dict(p=.22,a=1.35,B=5e-5,T=5.2,b=.45,c=.055,d=1.35,n=.05,br=.75,K=30),
 'zheng':dict(p=.12,a=.95,B=9e-5,T=3.6,b=.55,c=.05,d=1.15,n=.09,br=1.,K=34),
 'pipa': dict(p=.09,a=.62,B=1.3e-4,T=1.15,b=.45,c=.055,d=1.05,n=.22,br=1.1,K=34),
 'ruan': dict(p=.17,a=1.0,B=6e-5,T=1.7,b=.4,c=.08,d=1.1,n=.10,br=.8,K=26),
 'soft': dict(p=.13,a=1.75,B=2.4e-4,T=3.4,b=.5,c=.10,d=1.2,n=.015,br=.6,K=14)}
_c={}
def pluck(kind,m,dur=None,vel=.7,bend=None,harm=False,rng=None):
    rng=rng or np.random.default_rng(int(m*10));S=ST[kind];f=hz(m)
    key=(kind,round(m,2),round(vel,1),dur and round(dur,1),harm) if bend is None else None
    if key and key in _c:return _c[key]
    T=S['T']*(110/f)**S['b']*(1.15 if harm else 1);L=min(dur or 99,T*2.6,11);n=int(L*SR);t=np.arange(n,dtype=F)/SR
    ph=2*np.pi*f*t if bend is None else (2*np.pi*f/SR)*np.cumsum(2.**(bend(t)/12)).astype(F)
    y=np.zeros(n,F);vb=S['br']*(.35+.75*vel)
    for k in range(1,S['K']+1):
        r=k*np.sqrt(1+S['B']*k*k)
        if f*r>15000:break
        if harm: a={1:.42,2:.13,3:.06,4:.02}.get(k,0)
        else: a=abs(np.sin(np.pi*k*S['p']))/k**S['a']*np.exp(-(k-1)*(1.1-min(vb,1.05))*.42)
        if a<2e-4:continue
        tau=T/(1+S['c']*(k-1)**S['d']*(1+f/900))
        e=.72*np.exp(-t/(tau*.55))+.28*np.exp(-t/(tau*1.9))
        det=1+(.00025+.0002*rng.random())*(1 if k%2 else -1)
        p=rng.random()*.5
        y+=(a*e*(np.sin(r*ph+p)*.75+.32*np.sin(r*det*ph+p+.7))).astype(F)
    at=int((.0012 if kind=='pipa' else .0025 if not harm else .005)*SR);y[:at]*=np.linspace(0,1,at)
    nn=int(.03*SR);z=rng.standard_normal(nn)*np.exp(-np.arange(nn)/SR/(.0022 if kind=='pipa' else .004))
    z=filt(z,900 if kind in('guqin','soft') else 1800,5000 if kind!='pipa' else 9000)
    y[:nn]+=(z*S['n']*vel*(0.3 if harm else 1)*1.6).astype(F)
    if bend is not None and kind=='guqin':   # finger sliding on silk
        b=bend(t);sp=np.abs(np.gradient(b))*SR;sp=np.minimum(uniform_filter1d(sp,400),14)/14
        y+=(filt(rng.standard_normal(n),700,2600)*sp*.018*np.exp(-t/1.5)).astype(F)
    y=fade(y*.42*(.25+.85*vel),0,min(.12,L*.2)).astype(F)
    if key:_c[key]=y
    return y
def bend_of(orn,dur,rng):
    """绰 '/', 注 '\\\\', 吟 '~', 猱 '~~'"""
    v=orn.count('~');up='/' in orn;dn='\\' in orn
    if not(v or up or dn):return None
    rate=4.6+rng.random()*.7;dep={0:0,1:.16,2:.38}[min(v,2)];ts=.11+.05*rng.random();amt=(-2.0 if up else 2.0 if dn else 0)
    def g(t):
        b=dep*np.clip((t-.22)/.5,0,1)*np.exp(-np.maximum(t-.6,0)/1.6)*np.sin(2*np.pi*rate*(t-.22))
        if amt:b=b+amt*(1-np.clip((t-.02)/ts,0,1)**1.6*(3-2*np.clip((t-.02)/ts,0,1)**1.6))
        return b.astype(F)
    return g
def body(kind):
    """short wooden-body impulse response"""
    if ('b',kind) in _c:return _c['b',kind]
    rng=np.random.default_rng(sum(map(ord,kind)));n=int(.28*SR);t=np.arange(n)/SR
    M={'guqin':([98,151,213,287,410,560,820,1200],[.35,.6,.7,.6,.45,.4,.25,.15],.02),
       'zheng':([118,190,270,395,560,840,1250,1900,2700],[.8,1,.8,.6,.55,.4,.35,.25,.2],.028),
       'pipa':([210,330,455,640,910,1350,2100,3100],[.6,1,.9,.8,.7,.6,.5,.35],.012),
       'ruan':([130,215,300,440,620,900,1400],[1,1,.8,.6,.5,.3,.2],.02),
       'soft':([110,170,260,420],[.6,.6,.4,.3],.03),
       'erhu':([290,480,760,1150,1900,2800,3600],[.5,1,.9,.75,.6,.5,.3],.008)}[kind]
    h=np.zeros(n)
    for f,a,d in zip(*M[:2],[M[2]]*20):h+=a*np.exp(-t/(d*(300/f)**.4))*np.sin(2*np.pi*f*t+rng.random()*6)
    h*=1/np.sqrt((h**2).sum());h*=.16;h[0]+=.85
    H=np.fft.rfft(h,2*n);g=np.abs(H)+1e-6;H*=np.minimum(g**.42,1.55)/g;h=fade(np.fft.irfft(H)[:n],0,.05)   # tame the modes: colour, not hot notes
    _c['b',kind]=h.astype(F);return _c['b',kind]
# ---------------------------------------------------------------- winds & bowed (phrase level)
WD={'xiao':dict(h=[1,.30,.20,.055,.035,.012],br=.030,nb=.16,vr=4.7,vd=.20,at=.085,sc=.55,dip=.45,lo=900,hi=5200),
    'dizi':dict(h=[1,.62,.50,.34,.30,.24,.20,.15,.11,.08,.06,.04],br=.022,nb=.10,vr=5.6,vd=.17,at=.035,sc=.5,dip=.6,lo=2500,hi=9000),
    'xun': dict(h=[1,.05,.13,.015,.02],br=.050,nb=.24,vr=4.2,vd=.22,at=.12,sc=.9,dip=.35,lo=500,hi=3000),
    'erhu':dict(h=[1/k**.85 for k in range(1,23)],br=.012,nb=.07,vr=5.5,vd=.26,at=.07,sc=.6,dip=.18,lo=1800,hi=6500),
    'cello':dict(h=[1/k**1.1 for k in range(1,20)],br=.010,nb=.06,vr=5.0,vd=.18,at=.14,sc=.3,dip=.15,lo=900,hi=3500)}
def wind(kind,notes,rng):
    """notes: [(t,dur,midi,vel,orn)] relative seconds, contiguous phrase -> mono"""
    W=WD[kind];end=max(a+d for a,d,*_ in notes);R=.22;n=int((end+R)*SR);cr=441;nc=n//100+2;tc=np.arange(nc)/cr
    pi=np.zeros(nc);am=np.zeros(nc);vb=np.zeros(nc);bf=np.zeros(nc)
    for j,(t0,d,m,v,o) in enumerate(notes):
        a=int(t0*cr);b=nc if j==len(notes)-1 else int(notes[j+1][0]*cr);tt=tc[a:b]-t0
        pi[a:b]=m
        s=W['sc']*(1.8 if '/' in o else 1 if j==0 else .25)
        pi[a:b]-=s*np.exp(-tt/.045)
        if '\\' in o:pi[a:b]+=1.6*np.exp(-tt/.05)
        if 't' in o:pi[a:b]+=2*(np.sin(2*np.pi*8.5*tt)>0)*(tt<d*.8)*(tt>.05)
        vb[a:b]=W['vd']*np.clip((tt-.28)/.55,0,1)*(1.6 if '~' in o else 1)*(d>.5)
        u=np.clip(tt/max(d,.05),0,1);long=min(1,d/1.6)
        sh=(1-.22*long)+.30*long*np.sin(np.pi*u**.8)
        if '<' in o:sh=.45+.75*u
        if '>' in o:sh=1.05-.7*u
        x=v*sh;k=min(len(tt),int(.03*cr))
        if j and '-' not in o and k>1:x[:k]*=1-W['dip']*(1-np.linspace(0,1,k))**1
        am[a:b]=x
    am[int(end*cr):]=0
    at=int(W['at']*cr);am[:at]*=np.linspace(0,1,at)**1.2
    am=uniform_filter1d(am,int(.025*cr));r=int(R*cr);e=int(end*cr);am[e-3:]=am[max(e-8,0)]*np.exp(-np.arange(nc-e+3)/cr/.06)
    pi=uniform_filter1d(pi,int(.028*cr))
    xx=np.arange(n)/100
    rate=W['vr']*(1+.06*np.interp(xx,np.arange(nc),lpnoise(nc,.6*100,rng)) if nc>50 else 1)
    P=np.interp(xx,np.arange(nc),pi);V=np.interp(xx,np.arange(nc),vb);A=np.interp(xx,np.arange(nc),am)
    vp=np.sin(2*np.pi*np.cumsum(rate*np.ones(n))/SR)
    P=P+V*vp+.035*lpnoise(n,3,rng);A=A*(1+.10*V/W['vd']*np.roll(vp,900))*(1+.05*lpnoise(n,5,rng))
    ph=2*np.pi*np.cumsum(hz(P))/SR;fm=hz(P).mean();y=np.zeros(n)
    nb=lpnoise(n,70,rng)
    for k,h in enumerate(W['h'],1):
        if fm*k>15000:break
        g=h*np.maximum(A,1e-5)**(1+.32*(k-1)**.7)
        y+=g*np.sin(k*ph+.3*k)*(1+W['nb']*nb*(1 if k==1 else 1.6))
    if kind=='dizi': # membrane shimmer
        z=np.tanh(2.2*y);y=y*.85+.22*filt(z,3200,7500)
    N=rng.standard_normal(n);br=filt(N,W['lo'],W['hi'])+1.5*filt(N,fm*.9,fm*2.2,1)*(kind in('xiao','xun'))
    on=np.zeros(n)
    for t0,d,m,v,o in notes:
        a=int(t0*SR);w=min(n-a,int(.12*SR));on[a:a+w]+=np.exp(-np.arange(w)/SR/.028)*v
    y+=br*W['br']*(A+.9*on*(kind not in('erhu','cello')))*2
    return (y*.5).astype(F)
# ---------------------------------------------------------------- pads (PADsynth)
def pad(m,dur,tim='str',a=1.2,r=2.,rng=None,bw=28):
    rng=rng or np.random.default_rng(int(m));f=hz(m);N=2**18;key=('pad',m,tim)
    if key not in _c:
        A=np.zeros(N//2+1);fr=np.arange(N//2+1)*SR/N
        for k in range(1,60):
            fk=f*k
            if fk>12000:break
            if tim=='str':h=1/k**1.25*np.exp(-fk/3800)
            elif tim=='warm':h=1/k**1.9*np.exp(-fk/1500)
            elif tim=='glass':h={1:1,2:.3,3:.05,4:.22,6:.08,8:.05}.get(k,0)
            elif tim=='choir':h=1/k**.9*(np.exp(-((fk-520)/190)**2)+.5*np.exp(-((fk-980)/200)**2)+.12*np.exp(-((fk-2700)/300)**2)+.03)
            elif tim=='sheng':h=(1/k**.55 if k%2 else .6/k**.6)*np.exp(-fk/3000)
            s=max(1.2,(2**(bw*(.35 if tim=='sheng' else 1)/1200)-1)*fk*.5)/ (SR/N)
            c=fk/(SR/N);i0,i1=int(max(1,c-4*s)),int(min(N//2,c+4*s+2));x=np.arange(i0,i1)
            A[i0:i1]+=h/np.sqrt(s)*np.exp(-.5*((x-c)/s)**2)
        o=[]
        for ch in(0,1):
            y=np.fft.irfft(A*np.exp(2j*np.pi*rng.random(len(A))));o.append(y/np.sqrt((y**2).mean())*.1)
        _c[key]=np.stack(o,1).astype(F)
    T=_c[key];n=int((dur+r)*SR);s=int(rng.integers(0,N));x=np.take(T,np.arange(s,s+n)%N,axis=0)
    t=np.arange(n)/SR;e=np.minimum(np.clip(t/a,0,1)**1.3,1);u=np.clip((t-dur)/r,0,1);e*=np.cos(u*np.pi/2)**2
    return x*e[:,None].astype(F)
# ---------------------------------------------------------------- percussion
def modes(fs,amps,taus,dur,rng=None,drop=0):
    t=np.arange(int(dur*SR))/SR;y=np.zeros(len(t))
    w=t if not drop else t+drop*.03*(1-np.exp(-t/.03))
    for i,(f,a,d) in enumerate(zip(fs,amps,taus)):y+=a*np.exp(-t/d)*np.sin(2*np.pi*f*w+i*1.3)
    return y
def nburst(dur,lo,hi,tau,rng):
    n=int(dur*SR);return filt(rng.standard_normal(n),lo,hi)*np.exp(-np.arange(n)/SR/tau)
def perc(kind,vel=.8,rng=None,p=1.):
    rng=rng or np.random.default_rng(1);B=np.array([1,1.59,2.14,2.30,2.65,2.92,3.5])
    if kind=='dagu':   # great drum
        f=58*p;y=modes(f*B,[.8,.62,.45,.32,.25,.16,.1],np.array([.33,.30,.25,.2,.17,.13,.1]),2.4,drop=.9)+.0
        k=nburst(2.4,120,1400,.016,rng);y=y+.7*k*vel;y+=.12*nburst(2.4,1500,5000,.006,rng)*vel;y=np.tanh(1.5*y*vel)*.8
    elif kind=='tanggu':
        f=124*p;y=modes(f*B,[1,.7,.5,.35,.25,.15,.1],np.array([.19,.14,.12,.1,.08,.06,.05]),1.,drop=.7)+.8*nburst(1.,250,2600,.010,rng);y=np.tanh(1.3*y*vel)*.75
    elif kind=='jiegu':  # bright Kuchean stick drum
        f=265*p;y=modes(f*B,[1,.6,.6,.3,.3,.2,.1],np.array([.09,.07,.05,.05,.04,.03,.03]),.4,drop=.4)+1.1*nburst(.4,900,6000,.007,rng);y=np.tanh(y*vel)*.6
    elif kind=='rim':
        y=modes([820*p,1730*p,2900*p],[.7,.6,.3],[.018,.012,.008],.15)+.6*nburst(.15,1500,8000,.004,rng);y*=vel*.6
    elif kind=='muyu':
        y=modes([610*p,1010*p,1580*p],[1,.35,.12],[.055,.03,.02],.35)+.15*nburst(.35,800,3000,.004,rng);y*=vel*.6
    elif kind=='clap':
        y=modes([1150*p,2350*p,3300*p],[.6,.5,.3],[.02,.014,.01],.2)+.8*nburst(.2,1200,7000,.006,rng);y*=vel*.5
    elif kind=='qing':  # sounding bowl/stone chime
        f=520*p;y=modes([f,f*1.003,f*2.71,f*2.72,f*5.1,f*8.0],[.7,.5,.4,.3,.16,.05],[4.2,3.6,2.4,2.,1.1,.5],9.);n=int(.004*SR);y[:n]*=np.linspace(0,1,n);y*=vel*.45
    elif kind=='bianzhong':
        f=196*p;y=modes(f*np.array([1,1.003,1.51,2.0,2.68,3.42,4.15,5.4]),[.9,.5,.5,.45,.35,.22,.15,.1],[2.4,2.1,1.4,1.6,.9,.6,.45,.3],5.)+.10*nburst(5.,900,5000,.01,rng);y*=vel*.42
    elif kind=='zhong':  # temple bell
        f=98*p;y=modes(f*np.array([.5,1,1.004,1.19,1.56,2.0,2.51,2.67,3.0,4.1,5.4]),[.4,.9,.7,.5,.25,.5,.3,.2,.2,.13,.08],[8,6.5,6,4.5,3,3.6,2.4,2,1.7,1.1,.7],13.)+.2*nburst(13.,300,2500,.02,rng);y*=vel*.4
    elif kind=='ling':
        f=2350*p;y=modes([f,f*1.002,f*2.4,f*3.9],[.6,.5,.3,.12],[.9,.8,.4,.2],2.2)*vel*.22
    elif kind=='bo':   # cymbals
        n=int(2.2*SR);t=np.arange(n)/SR;y=filt(rng.standard_normal(n),3200,14000)*(np.exp(-t/.45)*.7+.5*np.exp(-t/.05))
        for _ in range(16):y+=.05*np.exp(-t/(.25+.5*rng.random()))*np.sin(2*np.pi*rng.uniform(2200,9500)*t)
        y*=vel*.4
    elif kind=='luo':  # gong with upward bloom
        f=150*p;R=np.array([1,1.47,2.05,2.74,3.4,4.3,5.6,7.1,9.0]);n=int(6*SR);t=np.arange(n)/SR;y=np.zeros(n)
        for i,r in enumerate(R):y+=(.9/(1+i*.35))*(1-np.exp(-t/(.004+.03*i)))*np.exp(-t/(2.6/(1+i*.28)))*np.sin(2*np.pi*f*r*(t+.004*np.exp(-t/.4))+i)
        y+=.15*filt(rng.standard_normal(n),1500,7000)*(1-np.exp(-t/.09))*np.exp(-t/.8);y*=vel*.3
    return fade(y,0,.02).astype(F)
# ---------------------------------------------------------------- texture noise
def snoise(dur,fn,rng,stereo=True,corr=.35):
    """noise whose spectrum follows magnitude fn(freqs[:,None],times[None])"""
    nf=2048;h=512;nt=int(dur*SR/h)+4;fr=np.fft.rfftfreq(nf,1/SR)[:,None];tt=(np.arange(nt)*h/SR)[None]
    M=np.broadcast_to(fn(np.maximum(fr,1),tt),(nf//2+1,nt));o=[]
    c=rng.standard_normal(M.shape)+1j*rng.standard_normal(M.shape)
    for ch in range(2 if stereo else 1):
        z=c*np.sqrt(corr)+np.sqrt(1-corr)*(rng.standard_normal(M.shape)+1j*rng.standard_normal(M.shape))
        _,y=istft(M*z,SR,nperseg=nf,noverlap=nf-h);o.append(y[:int(dur*SR)])
    y=np.stack(o,1) if stereo else o[0]
    return (y*.17).astype(F)
def sfade(tt,a,b):return np.clip((tt-a)/(b-a),0,1)
def droplet(f,rng,tau=.03,rise=.35,vel=1.):
    n=int(min(.35,tau*9)*SR);t=np.arange(n)/SR;fr=f*(1+rise*(t/tau)*.25);y=np.exp(-t/tau)*np.sin(2*np.pi*np.cumsum(fr)/SR)
    k=int(.0015*SR);y[:k]*=np.linspace(0,1,k);return (y*vel).astype(F)
def bird(rng,base=3200,n=4,kind=0):
    """a short song of FM chirps"""
    o=[];
    for i in range(n):
        d=rng.uniform(.05,.16) if kind==0 else rng.uniform(.18,.4);t=np.arange(int(d*SR))/SR/d
        f=base*(1+rng.uniform(-.18,.18))*(1+rng.uniform(-.3,.35)*(t-.5)+(.05*np.sin(2*np.pi*t*d*rng.uniform(18,34)) if kind==0 else .015*np.sin(2*np.pi*28*t*d)))
        y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t)**1.4;o+=[y*rng.uniform(.5,1),np.zeros(int(rng.uniform(.03,.12)*SR))]
    return np.concatenate(o).astype(F)
# ---------------------------------------------------------------- space
def ir(name):
    if ('ir',name) in _c:return _c['ir',name]
    rng=np.random.default_rng(sum(map(ord,name))*7)
    rt,pre,lo,hi,er,ec={'hall':(2.6,.022,1.15,.42,.5,()),'room':(.7,.004,1.,.6,.9,()),'valley':(3.8,.05,1.05,.30,.12,((.42,.30,.3),(.83,.20,-.4),(1.31,.12,.2),(1.9,.07,-.2))),
      'temple':(4.6,.03,1.3,.30,.35,()),'cellar':(1.3,.006,1.2,.35,.9,()),'plate':(1.7,.008,.9,.7,.25,())}[name]
    n=int((rt*1.25+pre)*SR);t=np.arange(n)/SR;o=np.zeros((n,2))
    bands=[(60,250,lo),(250,900,1.),(900,2800,.8),(2800,7500,hi+.1),(7500,14000,hi*.6)]
    for ch in(0,1):
        w=rng.standard_normal(n)
        for a,b,k in bands:o[:,ch]+=filt(w,a,b)*10**(-3*t/(rt*k))*(1-np.exp(-t/.012))
    o=np.roll(o,int(pre*SR),0);o[:int(pre*SR)]=0
    o/=np.sqrt((o**2).sum(0))
    for i in range(9):
        d=int((pre*.6+.004+.045*rng.random()*(1 if name!='room' else .3))*SR);o[d,rng.integers(0,2)]+=er*.35*(1-i*.08)*rng.choice([-1,1])
    base=o.copy()
    for tt,g,pn in ec:
        d=int(tt*SR);L=min(n-d,int(.6*SR));
        burst=filt(base[int(pre*SR):int(pre*SR)+int(.05*SR)],None,2600);m=min(len(burst),n-d)
        o[d:d+m]+=burst[:m]*g*6*np.array([1-pn,1+pn])
    _c['ir',name]=o.astype(F);return _c['ir',name]
# ---------------------------------------------------------------- score
SC=dict(zip('1234567',(0,2,4,5,7,9,11)))
def parse(s,key):
    """numbered notation: [b#]degree[',]*[ornaments][:beats]; r = rest; | ignored; default 1 beat"""
    b=0;o=[]
    for w in s.split():
        if w=='|':continue
        br=';' if w.endswith(';') else '';w=w.rstrip(';');w,_,d=w.partition(':');d=float(d) if d else 1.
        if w[0]=='r':b+=d;continue
        m=re.match(r"([b#]?)([1-7])([',]*)(.*)$",w);k=key+SC[m[2]]+{'b':-1,'#':1,'':0}[m[1]]+12*(m[3].count("'")-m[3].count(','))
        o.append((b,d,k,m[4]+br));b+=d
    return o,b
FLOW=None
AMBT={'env','birds','crow','drop','ape','fire','foley','foley2','oar','far'}  # 环境声与动作声，其余算音乐
class Mix:
    def __init__(s,dur,seed=1,tail=6.):
        s.dur=dur;s.n=int((dur+tail)*SR);s.tr={};s.rng=np.random.default_rng(seed);s.fx={};s.lines=[];s.cues=[];s.gate=None;s.free=set()
    def add(s,tr,x,t,g=1.,pan=0.):
        if tr not in s.tr:s.tr[tr]=np.zeros((s.n,2),F)
        i=int(round(t*SR));
        if i<0:x=x[-i:];i=0
        m=min(len(x),s.n-i)
        if m<=0:return
        if x.ndim==1:
            th=(pan+1)*np.pi/4;s.tr[tr][i:i+m,0]+=x[:m]*g*np.cos(th)*1.414;s.tr[tr][i:i+m,1]+=x[:m]*g*np.sin(th)*1.414
        else:s.tr[tr][i:i+m]+=x[:m]*g
    def pl(s,kind,notes,t0,spb,key=62,vel=.7,g=1.,pan=0.,hum=.008,ring=None,tr=None,dyn=None,strum=0):
        """plucked line. ornaments: / \\ ~ ^(harmonic) *(tremolo) !(accent) o(add lower octave) c(add fifth+octave strum)"""
        ev,B=parse(notes,key);tr=tr or kind;rng=s.rng
        for b,d,m,o in ev:
            t=t0+b*spb+rng.normal(0,hum);v=vel*(1.22 if '!' in o else 1)*rng.uniform(.93,1.05)*(dyn(b/B) if dyn else 1);v=min(v,1.1)
            if '*' in o:
                L=d*spb;k=max(3,int(L*rng.uniform(11,12.5)))
                for j in range(k):
                    u=j/k;s.add(tr,pluck(kind,m,.45,round(v*(.42+.4*np.sin(np.pi*min(u*1.1,1))+.1*(j%5==0)),1)),t+u*L+rng.normal(0,.003),g*.62,pan+rng.uniform(-.04,.04))
                continue
            bd=bend_of(o,d*spb,rng);R=ring if ring else (None if kind in('guqin','zheng','soft') else max(.35,d*spb+.25))
            if '^' in o:x=pluck(kind,m,None,v,None,True)
            else:x=pluck(kind,m,R,v,bd,rng=rng if bd else None)
            if 'o' in o:s.add(tr,pluck(kind,m-12,R,v*.85),t-.012,g*.85,pan)
            if 'c' in o:
                for j,q in enumerate((-12,-5)):s.add(tr,pluck(kind,m+q,R,v*.7),t-.05+.022*j,g*.75,pan)
            s.add(tr,x,t,g,pan)
        return t0+B*spb
    def wd(s,kind,notes,t0,spb,key=62,vel=.7,g=1.,pan=0.,tr=None,hum=.012):
        ev,B=parse(notes,key);tr=tr or kind;ph=[]
        def fl():
            if ph:
                a=ph[0][0];s.add(tr,wind(kind,[(x[0]-a,)+x[1:] for x in ph],s.rng),a,g,pan);ph.clear()
        for b,d,m,o in ev:
            t=t0+b*spb+s.rng.normal(0,hum)
            if ph and t-(ph[-1][0]+ph[-1][1])>.08:fl()
            elif ph:ph[-1]=(ph[-1][0],t-ph[-1][0])+ph[-1][2:]
            L=d*spb*(.96 if ',,' not in o else .8)
            ph.append((t,L,m,vel*(1.18 if '!' in o else 1)*s.rng.uniform(.95,1.04),o))
            if ';' in o:ph[-1]=(t,L*.86)+ph[-1][2:];fl()      # breath after this note
        fl();return t0+B*spb
    def ch(s,ms,t,dur,tim='str',g=.3,a=1.2,r=2.,tr='pad'):
        for m in ms:s.add(tr,pad(m,dur,tim,a,r),t,g*(1 if m>48 else .9)/max(1,len(ms))**.5)
    def hit(s,kind,t,v=.8,g=1.,pan=0.,p=1.,tr='perc'):
        s.add(tr,perc(kind,v,s.rng,p),t+s.rng.normal(0,.003),g,pan)
    def pat(s,kind,pt,t0,step,g=1.,pan=0.,v=.8,p=1.,tr='perc'):
        """drum pattern: 0-9 velocities, . rest"""
        q=pt.replace(' ','').replace('|','')
        for i,c in enumerate(q):
            if c!='.':s.hit(kind,t0+i*step,v*int(c)/9,g,pan,p*s.rng.uniform(.992,1.008),tr)
        return t0+len(q)*step
    def voice(s,k,i,t,g=1.,semis=0,drive=0,pan=0.,tr='voice'):
        global FLOW
        if FLOW is None:p=os.path.dirname(os.path.abspath(__file__))+'/flow.json';FLOW=json.load(open(p)) if os.path.exists(p) else {}
        t0=t
        if k in FLOW:t+=FLOW[k]['move'][i]      # 一联两句靠拢，见 recite_cut.py
        x,sr=sf.read(f'{OUT}/lines/{k}_{i}.wav');new=sr==48000;x=resample_poly(x,147,160 if new else 80)   # 48k 的是新声音：真人样的全频带，不变调、不加失真、不补高频
        if new:semis=drive=0;s.near=.5     # 新声音频带全，同样的混响听着更空：房间与厅堂都减半
        if semis:
            r=2**(semis/12);x=np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
        x=filt(x,75);x=peak(x,220,-2.,1.);x=peak(x,3000,3.5,.8);x=peak(x,6500,3.,.8)
        ex=filt(np.tanh(6*filt(x,2500)),5000,12000);x=x if new else x+.10*ex            # air above the 12k model bandwidth
        e=np.sqrt(np.maximum(uniform_filter1d(x**2,int(.06*SR)),0))+1e-4;x=x*(np.maximum(e,.02)/.1)**(-.25)   # levelling
        if drive:x=np.tanh(x*(1+drive*4))/(1+drive*2.2)
        s.add(tr,x.astype(F),t,g*3.0,pan);s.lines.append(dict(i=i,start=round(t,3),end=round(t+len(x)/SR,3),**(dict(cut=round(t0,3)) if t0<t-.01 else {})));      # cut：这一句的镜头在原来的地方就切进来，声音晚一拍再到
        return t+len(x)/SR
    def cue(s,name,t):s.cues.append(dict(t=round(t,3),name=name))
    def set(s,tr,g=1.,rev=0.,space='hall',eq=None,body_=None,wid=None,duck=1.):s.fx[tr]=(g,rev,space,eq,body_,wid,duck)
    def render(s,duckdb=6.,auto=None,arc=None):
        amb=np.zeros((s.n,2));asend={};out=np.zeros((s.n,2));sends={};plain=np.zeros((s.n,2));psend={};vox=np.zeros((s.n,2));gt=np.interp(np.arange(s.n)/SR,*zip(*s.gate))[:,None] if s.gate else None
        duck=np.ones(s.n)
        if 'voice' in s.tr:
            e=np.zeros(s.n)
            for l in s.lines:e[int((l['start']-.18)*SR):int((l['end']+.02)*SR)]=1
            # 先让后还：开口前 .3s 退下，收声后约 1s 慢慢回来
            e=uniform_filter1d(maximum_filter1d(e,int(.30*SR)),int(.35*SR));r=np.exp(-1/(.55*SR/64));q=e[::64].copy()
            for i in range(1,len(q)):q[i]=max(q[i],q[i-1]*r)
            duck=uniform_filter1d(np.interp(np.arange(s.n),np.arange(len(q))*64,q),int(.05*SR))
        for k,x in s.tr.items():
            g,rev,sp,eq,bd,wid,dk=s.fx.get(k,(1.,.25,'hall',None,None,None,1.))
            if bd or (bd is None and k in ST):h=body(bd or k);x=oaconvolve(x,h[:,None],axes=0)[:s.n]
            if eq:x=eq(x)
            x=x*g
            if auto and k in auto:x=x*np.interp(np.arange(s.n)/SR,*zip(*auto[k]))[:,None]
            if k=='voice':
                nr=getattr(s,'near',1.);vox+=x+oaconvolve(filt(x,180,None,1),ir('room'),axes=0)[:s.n]*.13*nr+oaconvolve(filt(x,130,None,1),ir(sp),axes=0)[:s.n]*.55*rev*nr;continue
            fr=k in s.free
            if arc:x=x*db(np.interp(np.arange(s.n)/SR,*zip(*arc)))[:,None]
            if gt is not None and not fr:x=x*gt
            y=x*(10**(-duckdb*dk*duck/20))[:,None] if dk else x
            out+=y;plain+=x;am=k in AMBT
            if am:amb+=x
            if rev:sends[sp,fr]=sends.get((sp,fr),0)+y*rev;psend[sp,fr]=psend.get((sp,fr),0)+x*rev
            if rev and am:asend[sp,fr]=asend.get((sp,fr),0)+x*rev
        for S_,O in((sends,out),(psend,plain),(asend,amb)):
            for (sp,fr),x in S_.items():
                y=oaconvolve(filt(x,130,None,1),ir(sp),axes=0)[:s.n]*.55
                if gt is not None and not fr:y=y*gt
                O+=y
        out=out+vox;s.out=out;s.bed=plain;s.amb=amb;s.vox=vox;return out
# ---------------------------------------------------------------- mastering / export
def lufs(x):
    y=lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585],x,axis=0)
    y=lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],y,axis=0)
    p=(y**2);p=p.sum(1) if p.ndim>1 else p*1;h=int(.1*SR);w=4*h
    c=np.r_[0,np.cumsum(p)];z=(c[w::h]-c[:-w:h])/w;z=z[z>0];l=-.691+10*np.log10(z+1e-12);z=z[l>-70]
    if not len(z):return -70
    r=-.691+10*np.log10(z.mean())-10;l=-.691+10*np.log10(z);return -.691+10*np.log10(z[l>r].mean())
def limit(x,c=.84):
    a=np.abs(x).max(1) if x.ndim>1 else np.abs(x);w=int(.005*SR);g=np.minimum(1,c/np.maximum(maximum_filter1d(a,2*w+1),1e-9))
    g=-maximum_filter1d(-g,1);g=np.minimum(g,1);rl=int(.08*SR)
    g=-maximum_filter1d(-g,rl) if 0 else g
    from scipy.ndimage import minimum_filter1d
    g=uniform_filter1d(minimum_filter1d(g,rl),rl);y=x*(g[:,None] if x.ndim>1 else g)
    return np.clip(y,-c-.02,c+.02)
def glue(x,thr=-13,ratio=1.4):
    e=np.sqrt(np.maximum(uniform_filter1d((x**2).mean(1),int(.25*SR)),0)+1e-12);l=20*np.log10(e);g=-np.maximum(0,l-thr)*(1-1/ratio);return x*(10**(g/20))[:,None]
def master(x,target,lim=.80):
    x=filt(x,28)
    for _ in range(3):
        x=x*db(target-lufs(x));x=limit(x,lim)
    return x
def wrap(x,L):
    """fold everything past L back to the head -> sample exact loop"""
    n=int(round(L*SR));y=x[:n].copy();r=x[n:]
    while len(r):y[:min(n,len(r))]+=r[:n];r=r[n:]
    return y
PRE,POST=.25,.55
def loopfile(y):
    """[tail | loop | head] so that loopStart/loopEnd survive any codec delay"""
    return np.concatenate([y[-int(PRE*SR):],y,y[:int(POST*SR)]])
def mp3(x,path,br='96k',mono=False,sr=SR):
    os.makedirs(os.path.dirname(path),exist_ok=True);w=f'{TMP}/{os.getpid()}.wav'
    if mono and x.ndim>1:x=x.mean(1)
    sf.write(w,np.asarray(x),SR,subtype='FLOAT')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-ar',str(sr),'-codec:a','libmp3lame','-b:a',br,'-ac','1' if mono else '2']+(['-joint_stereo','1'] if not mono else [])+[path],check=True);os.remove(w)
def meta(kind,i,**k):
    """fragment files merged by manifest.py"""
    import json;os.makedirs(OUT+'/meta',exist_ok=True);json.dump(dict(kind=kind,id=i,**k),open(f'{OUT}/meta/{kind}_{i}.json','w'))
