"""One-shots, ambience loops, and the children on the phone."""
import sys
from lib import *
from env import *
r=np.random.default_rng(77)
def N(s):return int(s*SR)
def mixn(*xs):
    n=max(int(t*SR)+len(x) for x,t,g in xs);o=np.zeros(n)
    for x,t,g in xs:
        x=x.mean(1) if x.ndim>1 else x;i=int(t*SR);o[i:i+len(x)]+=x*g
    return o
def rv(x,sp='room',w=.3,tail=.6):
    x=x.mean(1) if x.ndim>1 else x;return np.concatenate([x,np.zeros(N(tail))])+oaconvolve(np.concatenate([x,np.zeros(N(tail))]),ir(sp).mean(1))[:len(x)+N(tail)]*w
q=lambda m,v=.6,k='guqin',h=False,b=None,d=None:pluck(k,m,d,v,b,h,r)
bd=lambda x,k:oaconvolve(x,body(k))[:len(x)]
def swish(d,f0,f1,g=1,pk=.4):
    x=snoise(d+.1,lambda f,t:np.exp(-(np.log(f/(f0*(f1/f0)**np.clip(t/d,0,1)))/.45)**2),r,False)[:N(d)];u=np.linspace(0,1,N(d));return x*np.where(u<pk,(u/pk)**1.5,np.maximum(0,(1-u)/(1-pk))**1.6)*g
def step(k):
    if k=='grass':
        x=np.zeros(N(.28));
        for _ in range(26):
            c=filt(r.standard_normal(500),r.uniform(1500,3000),r.uniform(5000,9000))*np.exp(-np.arange(500)/r.uniform(40,160))*r.uniform(.1,.6);i=N(np.clip(r.normal(.08,.045),0,.2));x[i:i+500]+=c
        x[:N(.1)]+=filt(r.standard_normal(N(.1)),60,300)*np.exp(-np.arange(N(.1))/SR/.02)*.6;return x
    f={'stone':([185,960,2100],[.7,.25,.12],[.022,.010,.006]),'wood':([128,310,520,840],[1,.7,.4,.2],[.045,.03,.02,.012])}[k];x=modes(*f,.25);n=len(x)
    x+=filt(r.standard_normal(n),700 if k=='stone' else 300,4500 if k=='stone' else 1800)*np.exp(-np.arange(n)/SR/.012)*.5
    j=N(.075);x[j:]+=.45*x[:n-j]*.8;return x
def cat(purr=False):
    if purr:
        n=N(2.6);t=np.arange(n)/SR;ph=np.cumsum(25.5+1.2*lpnoise(n,2,r))/SR;pulse=np.exp(-((ph%1)/.16));br=.55+.45*np.sin(2*np.pi*t/1.35)
        x=filt(r.standard_normal(n),90,520)*pulse+.35*filt(r.standard_normal(n),700,2200)*pulse;return fade(x*br,.25,.4)
    d=.72;n=N(d);u=np.linspace(0,1,n);f=np.interp(u,[0,.18,.5,1],[520,760,700,430])*(1+.012*np.sin(2*np.pi*7*u));ph=2*np.pi*np.cumsum(f)/SR
    s=sum(np.sin(k*ph)/k**.7 for k in range(1,16));o=np.zeros(n)          # mi-a-ow : moving formants
    for a,(F1,F2) in((np.clip(1-u/.25,0,1),(450,2500)),(np.clip(1-abs(u-.42)/.3,0,1),(1050,1900)),(np.clip((u-.45)/.5,0,1),(560,1000))):o+=a*(filt(s,F1*.75,F1*1.3)+.6*filt(s,F2*.85,F2*1.15))
    return fade(o*np.sin(np.pi*u**.75)**.8+.02*filt(r.standard_normal(n),2000,6000)*np.sin(np.pi*u),.02,.1)
def cheer(d,n=24,lo=130,hi=420,g=1,word=False):
    """crowd: many overlapping vowel-ish voices"""
    x=np.zeros((N(d),2))
    for i in range(int(n*d)):
        L=r.uniform(.12,.42);m=N(L);u=np.linspace(0,1,m);f=np.exp(r.uniform(np.log(lo),np.log(hi)))*(1+.18*np.sin(np.pi*u*r.uniform(.5,1.6)+r.random()*3));ph=2*np.pi*np.cumsum(f)/SR
        s=sum(np.sin(k*ph)/k**.9 for k in range(1,18));F1,F2=r.choice([(730,1200),(520,950),(420,2000),(330,2300),(640,1700)]);y=(filt(s,F1*.8,F1*1.25)+.5*filt(s,F2*.88,F2*1.12)+.03*r.standard_normal(m))*np.sin(np.pi*u)**.6*r.uniform(.1,1)**1.5
        j=int(r.uniform(0,len(x)-m));p=r.random();x[j:j+m,0]+=y*(1-p);x[j:j+m,1]+=y*p
    return x*.1*g
def horse():
    d=1.5;n=N(d);u=np.linspace(0,1,n);t=u*d;f=np.interp(u,[0,.12,.35,1],[700,1500,1250,480])*(1+.09*np.sin(2*np.pi*11.5*t)*np.clip(u*4-.6,0,1));ph=2*np.pi*np.cumsum(f)/SR
    y=sum(np.sin(k*ph)/k**.6 for k in range(1,9))*(1+.5*np.sin(2*np.pi*11.5*t+1));y=peak(peak(filt(y,500,6000),1500,7,1.5),3100,5,2)+r.standard_normal(n)*.25*np.clip(u*2-.6,0,1)
    y=fade(y*np.sin(np.pi*u**.6)**.7,.03,.2)*.12;s=.35*filt(r.standard_normal(N(.5)),200,2500)*np.abs(np.sin(2*np.pi*13*np.arange(N(.5))/SR))*np.exp(-np.arange(N(.5))/SR/.18)
    return rv(mixn((y,0,1),(s,1.55,.5)),'valley',.25,.8)
def firework():
    n=N(.9);u=np.linspace(0,1,n);w=np.sin(2*np.pi*np.cumsum(900+1500*u**.6+40*np.sin(2*np.pi*22*u))/SR)*np.sin(np.pi*u)*.10
    b=perc('dagu',1.)*.7;L=N(1.6);c=np.zeros(L)
    for _ in range(170):
        i=N(min(1.45,.06+r.exponential(.38)));k=r.integers(60,400);c[i:i+k]+=(filt(r.standard_normal(k+50),2500,11000)[:k]*np.exp(-np.arange(k)/k*5)*r.uniform(.05,.5))[:max(0,L-i)]
    return rv(mixn((w,0,1),(b,.95,1),(nburst(.8,300,4000,.09,r),.95,.6),(c,1.0,.8)),'valley',.3,1)
def bell_small():return mixn(*[(perc('ling',v,r,p),t,1) for t,v,p in((0,.9,.62),(.31,.7,.70),(.55,.8,.62),(.93,.5,.78),(1.2,.6,.7))])
def chain():return mixn(*[(bd(q(n,.5+.07*i,'pipa',d=.8),'pipa'),i*.055,1) for i,n in enumerate((74,76,79,81,86))],(perc('ling',.6,r,.8),.26,.8))
def seq(ns,dt,k='zheng',v=.6,h=False):return mixn(*[(q(n,v,k,h),i*dt,1) for i,n in enumerate(ns)])
def phone(ns,dt=.13,g=.5):
    o=[]
    for i,f in enumerate(ns):
        t=np.arange(N(.5))/SR;o.append((np.sin(2*np.pi*f*t+.8*np.exp(-t/.05)*np.sin(4*np.pi*f*t))*np.exp(-t/.12)*np.clip(t/.003,0,1),i*dt,g))
    return mixn(*o)
def pour():
    n=N(1.9);u=np.linspace(0,1,n);x=np.zeros(n);g=np.interp(u,[0,.08,.8,1],[0,1,.9,0])
    for _ in range(230):
        t=r.uniform(.02,.86);f=(520+1100*t**1.5)*r.uniform(.75,1.35);d=droplet(f,r,r.uniform(.012,.035),.3,r.uniform(.05,.3));i=int(t*n);d=d[:n-i];x[i:i+len(d)]+=d
    return (x+filt(r.standard_normal(n),700,3500)*.05)*g
SFX=dict(
 ui_tap=lambda:mixn((perc('muyu',.5,r,1.5),0,.6),(q(86,.25,'soft',True),.0,.4)),
 ui_open=lambda:mixn((swish(.22,900,3200,.5),0,1),(q(74,.4,'zheng',True),.05,.9),(q(81,.4,'zheng',True),.12,.8)),
 ui_close=lambda:mixn((swish(.2,2800,800,.5),0,1),(q(81,.35,'zheng',True),.02,.8),(q(74,.35,'zheng',True),.10,.8)),
 page=lambda:mixn((swish(.34,1100,4800,1.1,.6),0,1),(paper(.38,r,16,.6),.02,1)),
 brush=lambda:mixn((swish(.62,1500,3200,.8,.25),0,1),(paper(.5,r,4,.25),.05,1)),
 paper=lambda:paper(.9,r,34,.9),
 unlock=lambda:rv(mixn((seq((62,69,74,78,81),.09,'zheng',.6),0,1),(perc('qing',.6,r,1.12),.4,.7)),'hall',.35,1.6),
 gaze_in=lambda:rv(mixn((swish(1.0,300,1500,.7,.7),0,1),(pad(62,.8,'glass',.6,.7).mean(1),0,1.6),(q(74,.4,'guqin',True),.35,.8)),'hall',.3,.6),
 gaze_lock=lambda:rv(mixn((q(69,.7,'zheng'),0,.8),(q(76,.7,'zheng'),.07,.8),(q(81,.6,'zheng',True),.14,1.2),(perc('ling',.6,r,.7),.14,.8)),'hall',.35,1.),
 paint=lambda:rv(mixn((swish(1.1,350,2200,.8,.35),0,1),(paper(.9,r,10,.3),0,1),(droplet(700,r,.05,.6,.5),.12,1),(droplet(1100,r,.03,.5,.3),.33,1),(seq((62,66,69,74),.12,'zheng',.35,True),.15,1)),'hall',.3,1.),
 paper_time=lambda:rv(mixn((paper(2.4,r,130,1.,lambda u:u**1.2*(1-u)**.35*1.6),0,1),(swish(2.4,200,3800,1.3,.8),0,1),(perc('dagu',.7,r,.8),2.15,.8),(perc('luo',.5,r,.8),2.15,.7)),'hall',.4,1.8),
 step_grass=lambda:step('grass'),step_stone=lambda:step('stone'),step_wood=lambda:step('wood'),
 drink=lambda:mixn(*[(droplet(f,r,.045,-.5,.6),t,1) for f,t in((420,.0),(360,.24),(330,.47))],(filt(r.standard_normal(N(.4)),500,2500)*np.sin(np.linspace(0,np.pi,N(.4)))*.10,.72,1)),
 clink=lambda:mixn((modes([1850,1863,3900,6100],[.6,.5,.35,.2],[.16,.14,.08,.04],.8),0,.5),(modes([2100,4350],[.5,.3],[.1,.05],.5),.018,.4)),
 drum_curfew=lambda:rv(mixn(*[(perc('dagu',v,r,.92),t,1) for t,v in((0,1.),(.95,.9),(1.7,.85),(2.3,.8),(2.8,.75))]),'valley',.4,1.4),
 drum=lambda:rv(perc('dagu',1.,r),'hall',.25,.5),
 bell=lambda:rv(perc('zhong',.9,r)[:N(6)],'temple',.2,.1),
 bells=lambda:rv(bell_small(),'valley',.3,.8),
 crow=lambda:rv(crow(r,2),'valley',.35,1.),
 cat_purr=lambda:cat(True),cat_meow=lambda:rv(cat(),'room',.15,.2),cat=lambda:rv(cat(),'room',.15,.2),
 splash=lambda:splash(r,.8),oar=lambda:oar(r),gibbon=lambda:rv(gibbon(r)[:N(5)],'valley',.7,1.6),
 caught=lambda:rv(mixn((perc('luo',.9,r,1.5)[:N(1.6)],0,1),(perc('tanggu',.9,r),0,.8),(perc('tanggu',.8,r),.16,.8),(q(50,.9,'pipa'),0,1),(q(56,.9,'pipa'),.02,1)),'room',.2,.2),
 success=lambda:rv(mixn((seq((62,66,69,74,78,81),.085,'zheng',.65),0,1),(perc('bianzhong',.6,r,hz(62)/196),.42,.8),(pad(74,.9,'glass',.2,1.).mean(1),.4,1.4)),'hall',.35,1.4),
 fail=lambda:rv(mixn((q(57,.6,'guqin',b=lambda t:-1.8*np.clip((t-.15)/.6,0,1)),0,1.4),(q(50,.5,'guqin',b=lambda t:-1.*np.clip((t-.2)/.7,0,1)),.32,1.4),(perc('muyu',.5,r,.7),0,.5)),'hall',.3,.4)[:N(3)],
 card_play=lambda:mixn((swish(.16,1600,3800,.7,.5),0,1),(perc('rim',.7,r,.7),.12,.5),(bd(q(74,.6,'pipa',d=.6),'pipa'),.13,.9)),
 card_chain=chain,firework=firework,
 stamp=lambda:mixn((step('wood'),0,1.2),(perc('dagu',.5,r,1.7)[:N(.4)],0,.6),(paper(.2,r,8,.3),.05,1)),
 heart=lambda:rv(mixn((q(74,.4,'soft'),0,1),(q(78,.4,'soft'),.12,1),(perc('ling',.3,r,.6),.12,.5)),'hall',.3,.8),
 phone_low=lambda:phone((880,784,587),.16),phone=lambda:phone((1175,1568),.11),
 water=lambda:mixn((stream(1.3,r,42).mean(1)*fade(np.ones(N(1.3)),.15,.5),0,2),(splash(r,.15),.1,.35)),
 crowd=lambda:rv(fade(cheer(2.8,60),.4,.8),'hall',.3,.3),
 qin=lambda:rv(bd(q(50,.8,b=bend_of('/~',3,r)),'guqin')[:N(4.5)],'hall',.35,.3),
 pour=pour,echo=lambda:rv(mixn((filt(gibbon(r,False),None,1200)*.0,0,1),(np.pad(hail(),(0,10)),0,1)),'valley',1.6,2.2),
 horse=horse,river=lambda:fade((snoise(2.9,lambda f,t:1/(1+(f/170)**1.7)*(1-np.exp(-f/40))*(1+.4*np.sin(t*3.1)),r,False)*.6),.6,1.),
 wind=lambda:fade(windbed(2.6,r,520,.9,.4).mean(1)*np.sin(np.linspace(0,np.pi,N(2.6))),.1,.3),
)
def hail():
    """a wordless call across a valley"""
    n=N(1.25);u=np.linspace(0,1,n);f=np.interp(u,[0,.25,.6,1],[210,262,330,262])*(1+.01*np.sin(2*np.pi*5.5*u*1.25));ph=2*np.pi*np.cumsum(f)/SR
    s=sum(np.sin(k*ph)/k**.85 for k in range(1,16));return fade((filt(s,450,900)+.45*filt(s,950,1350))*np.sin(np.pi*u**.7)**.8*.6,.06,.25)
def peaknorm(x,p=.7,L=None):
    x=filt(x-0,35);return x*(p/abs(x).max())
def do_sfx(ids):
    lv=dict(step_grass=.35,step_stone=.4,step_wood=.45,ui_tap=.4,ui_open=.45,ui_close=.42,page=.5,brush=.45,cat_purr=.5,wind=.6,river=.6,crowd=.6,water=.6,paper=.5,heart=.5,phone=.4,phone_low=.4)
    for i in ids:
        MX=dict(ui_tap=.35,ui_open=1.1,ui_close=1.,unlock=3.6,gaze_in=2.6,gaze_lock=2.2,paint=2.8,paper_time=4.6,card_chain=1.4,heart=2.,success=3.2,caught=1.8,fail=2.4,drum_curfew=5.,firework=3.6,gibbon=5.6,qin=4.2,stamp=.4)
        x=SFX[i]();x=np.asarray(x,float);x=np.nan_to_num(x);e=abs(x)>abs(x).max()*.008;x=x[:np.flatnonzero(e)[-1]+1];x=x[:N(MX.get(i,9))];x=fade(peaknorm(x,lv.get(i,.75)),.001,min(.6,len(x)/SR*.3))
        mp3(x,f'{PUB}/sfx/{i}.mp3','64k' if len(x)>3*SR else '80k',True);meta('sfx',i,file=f'audio/sfx/{i}.mp3',dur=round(len(x)/SR,2));print(i,'%.2fs rms %.1f'%(len(x)/SR,20*np.log10(np.sqrt((x**2).mean()))),flush=True)
def market(d):
    x=cheer(d,42,120,460,1.1)+cheer(d,5,180,600,2.);x=x+oaconvolve(x,ir('hall'),axes=0)[:len(x)]*.25;x=filt(x,150,5500)
    for _ in range(int(d*.9)):
        y=[lambda:perc('ling',.5,r,r.uniform(.5,.9)),lambda:step('wood'),lambda:perc('rim',.4,r,.8),lambda:SFX['clink'](),lambda:perc('tanggu',.2,r)][r.integers(0,5)]();i=int(r.uniform(0,d-2.3)*SR);p=r.random();g=r.uniform(.05,.2);m=min(len(y),len(x)-i);x[i:i+m,0]+=y[:m]*g*(1-p);x[i:i+m,1]+=y[:m]*g*p
    return x
def xloop(x,L,X=2.):
    """equal-power crossfade into a seamless loop"""
    n=N(L);k=N(X);y=x[:n].copy();u=np.linspace(0,1,k)[:,None];y[:k]=y[:k]*np.sin(u*np.pi/2)+x[n:n+k]*np.cos(u*np.pi/2);return y
AMB=dict(waterfall=(18,-20,lambda d:water(d,r,1.,1.)+.3*stream(d,r,20)),stream=(20,-25,lambda d:stream(d,r,30)),night_insects=(22,-31,lambda d:insects(d,r)+.12*windbed(d,r,260)),
 wind=(22,-26,lambda d:windbed(d,r)),market=(24,-25,market),river=(20,-23,lambda d:water(d,r,.7,.3)+.35*stream(d,r,12)),fire=(18,-27,lambda d:fire(d,r)),
 snow_room=(20,-36,lambda d:windbed(d,r,200,.3,.05)*.6+snoise(d,lambda f,t:1/(1+(f/110)**2.5)*(f>35),r)*.03),birds=(26,-28,lambda d:birds(d,r,.55,1.)+oaconvolve(birds(d,r,.3,.6,True),ir('valley'),axes=0)[:N(d)]*.8+.10*leaves(d,r)),
 bamboo=(22,-28,lambda d:leaves(d,r)+.3*windbed(d,r,350)+knocks(d)))
def knocks(d):
    x=np.zeros((N(d),2))
    for _ in range(int(d*.5)):
        y=perc('muyu',r.uniform(.1,.35),r,r.uniform(.55,.95));i=int(r.uniform(0,d-1)*SR);p=r.random();x[i:i+len(y),0]+=y*(1-p)*.5;x[i:i+len(y),1]+=y*p*.5
    return x
def do_amb(ids):
    for i in ids:
        L,t,f=AMB[i];x=f(L+4.);y=xloop(filt(np.asarray(x),40),L);y=y*db(t-lufs(y));y=limit(np.concatenate([y,y,y]),.8)[len(y):2*len(y)]
        mp3(loopfile(y),f'{PUB}/amb/{i}.mp3','72k' if i not in('waterfall','river') else '80k',False,32000 if i in('wind','river','snow_room') else SR)
        meta('amb',i,file=f'audio/amb/{i}.mp3',dur=L,loop=True,loopStart=PRE,loopEnd=round(PRE+L,3));print('amb',i,'%.1f LUFS pk %.2f'%(lufs(y),abs(y).max()),flush=True)
if __name__=='__main__':
    a=sys.argv[1:]
    do_sfx([i for i in a if i in SFX] if a else SFX);do_amb([i[4:] for i in a if i[:4]=='amb:'] if a else AMB)
