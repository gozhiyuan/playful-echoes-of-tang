"""environment beds: water, wind, fire, fauna -> stereo arrays"""
from lib import *
def water(dur,rng,size=1.,bright=1.,mod=None):
    """broadband falling water. size 0..1 distant->near"""
    lo=lpnoise(400,8,rng)
    def fn(f,t):
        w=1+.14*np.interp(t[0],np.linspace(0,dur+1,400),lpnoise(400,4000,rng))[None]
        s=(f/250)**.5/(1+(f/250)**1.15)/(1+(f/(1500+5500*bright*size))**2.2)*(1+2.2*size*np.exp(-(f/110)**2))
        return s*w
    x=snoise(dur,fn,rng)*.16
    if mod is not None:x=x*mod(np.arange(len(x))/SR)[:,None]
    return x
def stream(dur,rng,dens=26,g=1.):
    x=snoise(dur,lambda f,t:(f/500)/(1+(f/500)**1.9)/(1+(f/5000)**2),rng)*.05
    for _ in range(int(dur*dens)):
        f=np.exp(rng.uniform(np.log(380),np.log(2100)));d=droplet(f,rng,rng.uniform(.012,.05),rng.uniform(.1,.6),rng.uniform(.1,1)**2*.12)
        i=int(rng.uniform(0,dur-.4)*SR);p=rng.uniform(.15,.85);x[i:i+len(d),0]+=d*(1-p)*1.4;x[i:i+len(d),1]+=d*p*1.4
    return x*g
def windbed(dur,rng,f0=420,depth=.5,whistle=.25,gust=.09):
    k=int(dur*2)+8;tk=np.linspace(0,dur+1,k)
    a=lpnoise(k*50,SR*gust*.02,rng)[::50];b=lpnoise(k*50,SR*gust*.02,rng)[::50]
    def fn(f,t):
        c=f0*2**(depth*np.interp(t[0],tk,a))[None];g=np.clip(.55+.45*np.interp(t[0],tk,.6*a+.6*b),.08,2)[None]
        return g**1.5*(1/(1+(f/c)**2.4)*(1-np.exp(-f/60))+whistle*np.exp(-(np.log(f/(c*2.6))/.10)**2)*g)
    return snoise(dur,fn,rng,corr=.55)*.13
def leaves(dur,rng,g=1.):
    k=int(dur*3)+8;tk=np.linspace(0,dur+1,k);a=lpnoise(k*50,18,rng)[::50]
    return snoise(dur,lambda f,t:np.clip(np.interp(t[0],tk,a)*.6+.35,.03,2)[None]**1.6*np.exp(-(np.log(f/4200)/.62)**2),rng,corr=.1)*.055*g
def fire(dur,rng,g=1.):
    x=snoise(dur,lambda f,t:1/(1+(f/160)**1.6)*(1-np.exp(-f/50))*(1+.3*np.sin(t*5.1)*np.sin(t*1.7)),rng,corr=.8)*.07
    for _ in range(int(dur*11)):
        n=int(rng.uniform(.002,.02)*SR);v=rng.uniform(0,1)**4*.7+.02
        c=filt(rng.standard_normal(n+200),rng.uniform(700,2500),rng.uniform(4000,11000))[:n]*np.exp(-np.arange(n)/n*5)*v
        if rng.random()<.25:c=np.concatenate([c*.7]+[np.r_[np.zeros(rng.integers(200,1500)),c*rng.uniform(.2,.9)] for _ in range(rng.integers(1,5))])
        i=int(rng.uniform(0,dur-.6)*SR);p=rng.uniform(.3,.7);x[i:i+len(c),0]+=c*(1-p);x[i:i+len(c),1]+=c*p
    return x*g
def insects(dur,rng,g=1.):
    x=np.zeros((int(dur*SR),2),F)
    for j in range(6):
        f=rng.uniform(2900,5600);r=rng.uniform(17,34);p=rng.uniform(.1,.9);t=np.arange(len(x))/SR
        per=rng.uniform(1.1,3.4);du=rng.uniform(.3,.7);gate=np.clip(np.sin(2*np.pi*(t/per+rng.random()))*4+(du-.5)*6,0,1)
        y=np.sin(2*np.pi*f*t+.3*np.sin(2*np.pi*r*t))*np.clip(np.sin(2*np.pi*r*t),0,1)**1.5*gate*rng.uniform(.015,.05)*(1+.3*lpnoise(len(x),.7,rng)).clip(0)
        x[:,0]+=(y*(1-p)).astype(F);x[:,1]+=(y*p).astype(F)
    return x*g
def birds(dur,rng,rate=.5,g=1.,far=False,kinds=(3200,2500,4100,1900)):
    x=np.zeros((int(dur*SR),2),F);t=rng.uniform(.3,1)
    sp=[(b*rng.uniform(.9,1.1),rng.uniform(.1,.9),k%2) for k,b in enumerate(kinds)]
    while t<dur-2:
        b,p,k=sp[rng.integers(0,len(sp))];y=bird(rng,b,rng.integers(2,6),k)*rng.uniform(.10,.4)
        if far:y=filt(y,None,3500)
        i=int(t*SR);m=min(len(y),len(x)-i);x[i:i+m,0]+=y[:m]*(1-p);x[i:i+m,1]+=y[:m]*p;t+=rng.exponential(1/rate)+.2
    return x*g
def crow(rng,n=2):
    o=[]
    for i in range(n):
        d=rng.uniform(.26,.36);L=int(d*SR);t=np.arange(L)/SR;f=520*(1-.25*t/d)*(1+.03*lpnoise(L,60,rng));ph=2*np.pi*np.cumsum(f)/SR
        y=sum(np.sin(k*ph)/k**.35 for k in range(1,14))*(.6+.4*np.sin(2*np.pi*72*t))+rng.standard_normal(L)*.7
        y=peak(peak(filt(y,600,4200),1250,9,2),2100,6,2)*np.sin(np.pi*(t/d)**.6)**.8;o+=[y/abs(y).max(),np.zeros(int(rng.uniform(.18,.35)*SR))]
    return np.concatenate(o).astype(F)
def gibbon(rng,up=True):
    """rising whoop series, long and lonely"""
    o=[]
    for d,f0,f1 in ([(1.5,640,980),(1.1,760,1250),(.45,900,1300),(.35,980,1350),(1.7,1250,560)] if up else [(1.9,1150,520)]):
        L=int(d*SR);u=np.linspace(0,1,L);f=f0*(f1/f0)**(u**1.5)*(1+.012*np.sin(2*np.pi*6*u*d));ph=2*np.pi*np.cumsum(f)/SR
        y=(np.sin(ph)+.22*np.sin(2*ph)+.07*np.sin(3*ph))*np.sin(np.pi*u**.8)**.7+.02*filt(rng.standard_normal(L),900,3000)
        o+=[y*.8,np.zeros(int(.09*SR))]
    return np.concatenate(o).astype(F)
def paper(dur,rng,n=30,g=1.,env=None):
    """fibrous crackle + rub"""
    N=int(dur*SR);x=np.zeros(N)
    for _ in range(n):
        L=int(rng.uniform(.004,.05)*SR);c=filt(rng.standard_normal(L+300),rng.uniform(900,2500),rng.uniform(5000,12000))[:L]*np.exp(-np.linspace(0,4,L))*rng.uniform(.1,.7)**1.5
        i=int(rng.uniform(0,max(.01,dur-.06))*SR);m=min(L,N-i);x[i:i+m]+=c[:m]
    r=filt(rng.standard_normal(N),1500,8000)*np.clip(lpnoise(N,14,rng)*.5+.4,0,2)*.12;x=x+r
    u=np.linspace(0,1,N);return (x*(np.sin(np.pi*u)**.5 if env is None else env(u))*g).astype(F)
def oar(rng):
    """wood creak + blade in water"""
    L=int(1.9*SR);t=np.arange(L)/SR;x=np.zeros(L)
    k=int(.42*SR);tt=t[:k];ph=np.cumsum(np.interp(tt,[0,.42],[34,58])*(1+.15*lpnoise(k,20,rng)))/SR;c=np.diff(np.floor(ph),prepend=0);y=np.zeros(k);y+=c
    y=sum(peak(filt(y,200,3500),f,14,8)*.25 for f in(430,760,1240));x[:k]+=y*np.sin(np.pi*tt/.42)*.8
    w=filt(rng.standard_normal(L),250,2600)*np.exp(-((t-.75)/.22)**2)*.22;x+=w
    for _ in range(26):
        d=droplet(np.exp(rng.uniform(5.9,7.5)),rng,rng.uniform(.015,.04),.4,rng.uniform(.03,.16));i=int(np.clip(rng.normal(.95,.28),.3,1.5)*SR);x[i:i+len(d)][:]+=d[:max(0,L-i)]
    return x.astype(F)
def splash(rng,size=1.):
    L=int((1.2+size)*SR);t=np.arange(L)/SR;x=filt(rng.standard_normal(L),180,6500)*(np.exp(-t/(.10+.16*size))*.5+.15*np.exp(-t/.5))*np.clip(t/.006,0,1)
    x+=modes([70,118],[.5,.3],[.1,.07],L/SR+.0001)[:L]*size
    for _ in range(int(40*size)+10):
        d=droplet(np.exp(rng.uniform(5.8,7.7)),rng,rng.uniform(.01,.04),.5,rng.uniform(.04,.2));i=int(min(rng.exponential(.3)+.05,L/SR-.4)*SR);x[i:i+len(d)]+=d
    return fade(x,0,.1).astype(F)
def riser(dur,rng):
    k=16;t=np.arange(int(dur*SR))/SR;u=t/dur;o=np.zeros((len(t),2))
    for j in range(k):
        f=hz(38+3.5*j+rng.uniform(-.3,.3)+14*u**2.2);ph=2*np.pi*np.cumsum(f)/SR+rng.random()*6
        y=sum(np.sin(n*ph)/n**1.3 for n in(1,2,3,4))*u**1.8*.05;p=rng.uniform(.1,.9);o[:,0]+=y*(1-p);o[:,1]+=y*p
    return o+snoise(dur,lambda f,tt:(tt/dur)**2.5*np.exp(-(np.log(f/(300*2**(4.5*(tt/dur)**1.5)))/.8)**2),rng)[:len(t)]*.16
