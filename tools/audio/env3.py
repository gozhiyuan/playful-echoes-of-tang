"""V2 声景第二批：庐山、长安、辋川、当涂、天姥。用法同 env2.py：env3.py [id…]（不写就全部），完了自动合并清单。
没有现成 CC0 录音的（翅膀、熊咆、远处公路、街鼓的接力）是用录音颗粒或采样鼓拼、建模的，各条说明里写清楚。"""
import env2,sys
from env2 import *
SI='Idiophones/Struck Idiophones/';BD='Membranophones/Struck Membranophones/Bass Drum 1/BDrumNew_hit_v%d_rr%d_Sum.wav'
WS=('4-182613-A','4-182613-B','4-204618-A','5-208810-A','5-208810-B')
def st(x,p=0.):x=np.asarray(x);th=(np.clip(p,-1,1)+1)*np.pi/4;return np.stack([x*np.cos(th),x*np.sin(th)],1)*1.414 if x.ndim<2 else x
def wet(x,name,g=1.,lo=120):return oaconvolve(filt(np.concatenate([st(x),np.zeros((N(3),2))]),lo,None,1),ir(name).astype(float),axes=0)[:len(x)+N(3)]*g
# ================================================================ 庐山
@amb(47,-30,.55,'瀑布，隔着一座山：低，匀，被风推近一点又推远。茶寮、断涧时用',sr=32000,br='48k')
def amb_fall_far(n,rng):
    x=cfilt(texture(n,[S(k) for k in WS],rng,(1.2,2.8),5,(.5,.75),1.),70,1100,1);x=ceq(x,(240,4,.8));y=cconv(x,ir('valley').astype(float))*.8+x*.4
    return y*(.6+.4*pmod(n,7,rng))[:,None]+nz(pnoise(n,lambda f:(f/2600)**2/(1+(f/2600)**4)/(1+(f/5200)**4),rng,.4))*.05*(.4+.8*pmod(n,9,rng))[:,None]
@amb(41,-21,.75,'瀑布底下：水帘是白的，砸进潭里是黑的，两样一起。站在潭边、石台上时用；盯住一滴水时收掉',br='72k')
def amb_fall_near(n,rng):
    src=[S(k) for k in WAVES];x=texture(n,src,rng,(.5,1.4),6,(.62,1.),1.);hi=cfilt(texture(n,src,rng,(.12,.4),6,(1.1,1.7),1.),1600,9500)
    b=ceq(x,(110,5,.7),(2600,-2,.8))*(.85+.2*pmod(n,40,rng))[:,None]+hi*.42*(.6+.5*pmod(n,70,rng))[:,None]+nz(pnoise(n,lambda f:(f/48)/(1+(f/80)**3),rng,.8))*.75*(.6+.6*pmod(n,60,rng))[:,None]
    for _ in range(int(n/SR*5)):       # 一团一团落进潭里
        m=N(rng.uniform(.25,.8));s=src[rng.integers(len(src))];r=rng.uniform(.4,.7);a=rng.integers(0,len(s)-int(m*r)-8);g=nz(filt(sp(s[a:a+int(m*r)+6],r)[:m],60,900));u=np.linspace(0,1,len(g));cadd(b,g*np.where(u<.06,u/.06,np.exp(-(u-.06)*5)),rng.integers(n),rng.uniform(.2,.9),rng.uniform(-.6,.6))
    D_=slaps()
    for _ in range(int(n/SR*9)):cadd(b,filt(sp(D_[rng.integers(len(D_))],rng.uniform(.9,1.6)),700),rng.integers(n),rng.uniform(.05,.3),rng.uniform(-.9,.9))
    return np.tanh((b+cconv(cfilt(b,None,1800),ir('valley').astype(float))*.18)*1.3)/1.3
def cave(rng,D=1.3):
    """冰壳里头：很近的硬面，亮，散得快"""
    n=N(D);h=np.zeros((n,2));h[0]=1.
    for _ in range(140):i=N(min(D-.02,.003+rng.exponential(.16)));h[i,rng.integers(2)]+=rng.standard_normal()*np.exp(-i/SR/.28)*.30
    return filt(h,220,9000,1)
@amb(53,-41,.7,'冻住的瀑布：几乎没有声音。冰壳后面隔很久滴一滴，冰自己绷一下。756 年冬',sr=44100,br='48k')
def amb_fall_ice(n,rng):
    b=np.zeros((n,2));H=cave(rng);W=drops()
    for p,per,r,g in((-.35,6.7,.62,.9),(.5,10.6,.85,.55),(.1,17.7,.5,.7)):
        k=int(round(n/SR/per))
        for j in range(k):cadd(b,oaconvolve(st(sp(W[(j*3+k)%len(W)],r*rng.uniform(.97,1.03)),p),H,axes=0),(j+rng.uniform(-.18,.18))*n/k,g*rng.uniform(.5,1))
    for j in range(4):    # 冰绷一下：薄板弯曲波，高的先到，低的后到，所以是往下滑的一声
        m=N(.5);t=np.arange(m)/SR;f=rng.uniform(420,700)*(1+5.*np.exp(-t/.022));y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.07)*np.clip(t/.001,0,1);y=filt(y,300,5000);cadd(b,oaconvolve(st(air(y,120),rng.uniform(-.8,.8)),np.concatenate([H,np.zeros((N(.3),2))]),axes=0),(j+rng.random())*n/4,.30*rng.uniform(.4,1))
    return b+nz(pnoise(n,lambda f:(f/90)/(1+(f/140)**2.4),rng,.6))*.05*(.3+.8*pmod(n,8,rng))[:,None]
def bubble(rng,f):d=.004+5/f*rng.uniform(.6,1.5);m=N(min(.09,d*6));t=np.arange(m)/SR;return np.sin(2*np.pi*(f*t+f*.05*t*t/d*.5)+rng.uniform(0,6))*np.exp(-t/d)*np.clip(t/.0012,0,1)
@amb(43,-29,.5,'山涧：细水在石头缝里走，叮叮咚咚，有高有低。溪桥、断涧',sr=44100,br='64k')
def amb_stream(n,rng):
    b=cfilt(texture(n,[S(k) for k in('5-208810-B','2-133863-A','4-204618-A')],rng,(.4,1.2),5,(1.15,1.7),1.),420,6500)*.42*(.8+.3*pmod(n,24,rng))[:,None];V_=[(rng.uniform(-.8,.8),np.exp(rng.uniform(np.log(380),np.log(1500))),rng.uniform(.3,1.)) for _ in range(9)];A_=[pmod(n,20,rng)**1.4 for _ in V_]
    for _ in range(int(n/SR*62)):      # 九处小跌水，各有各的音高
        j=rng.integers(9);i=rng.integers(n)
        if rng.random()<A_[j][i]:p,f,g=V_[j];cadd(b,bubble(rng,f*np.exp(rng.normal(0,.16))),i,.20*g*rng.uniform(.2,1),p+rng.uniform(-.1,.1))
    D_=drops()
    for _ in range(int(n/SR*3)):cadd(b,sp(D_[rng.integers(len(D_))],rng.uniform(.6,1.1)),rng.integers(n),rng.uniform(.03,.14),rng.uniform(-.8,.8))
    return ceq(b,(900,2,1.))+cconv(b,woods())*.12
@amb(59,-42,.7,'雪夜：雪落在雪上。声音都被吸掉，只剩极轻的沙沙，远处枝上滑下一团',sr=32000,br='40k')
def amb_snow(n,rng):
    b=nz(pnoise(n,lambda f:np.exp(-(np.log(f/2600)/.75)**2)+.5*(f/110)/(1+(f/170)**2.4),rng,.4))*.10*(.45+.7*pmod(n,10,rng))[:,None]
    for _ in range(int(n/SR*26)):m=rng.integers(20,90);cadd(b,filt(rng.standard_normal(m+60),1800,7000)[60:]*np.exp(-np.linspace(0,5,m)),rng.integers(n),.05*rng.pareto(3.5)+.01,rng.uniform(-1,1))
    for j in range(3):       # 枝上的雪滑下来：先一阵沙，再“扑”
        D=rng.uniform(.6,1.1);m=N(D);u=np.linspace(0,1,m);y=filt(rng.standard_normal(m),500,3800,1)*u**2*np.clip((1-u)/.06,0,1)*(.6+.4*lpnoise(m,30,rng));y=seqm(D+.6,(0,y,.35),(D-.05,filt(rng.standard_normal(N(.3)),60,520)*np.exp(-np.arange(N(.3))/SR/.05),1.));cadd(b,near_air(y,140,.45),(j+rng.uniform(.1,.7))*n/3,.35*rng.uniform(.4,1),0)
    return b
# ================================================================ 长安
def drumhit(rng,v,p=.62):
    x=V(BD%((2,3,5,7)[int(np.clip(v*4,0,3))],rng.integers(1,3))).mean(1);return fade(filt(sp(pk(x,1.),p*rng.uniform(.99,1.01)),30,700+1500*v,1)[:N(3.2)],0,.4)
@amb(48,-27,.6,'暮鼓：城门上的大鼓一下一下敲，隔一条街另一面接上，再隔一条街又一面。2 秒一下',sr=32000,br='40k')
def amb_dusk_drum(n,rng):
    b=np.zeros((n,2));H=ir('valley').astype(float);K=24
    for j in range(K):
        t=j*n/K;v=(.95 if j%4==0 else .72)*rng.uniform(.92,1.04)
        for m,d,p,g in((40,0,-.1,1.),(420,.38,.65,.24),(800,.86,-.75,.13)):cadd(b,st(air(drumhit(rng,v),m),p),t+(d+rng.normal(0,.012))*SR,g*v)
    return b+cconv(cfilt(b,70,1400),H)*.55
BELL=None
def bell(rng,D=9.,p=1.):return fade(perc('zhong',.8,rng,p)[:N(D)].astype(float),.001,2.)
@amb(71,-39,.7,'更点：远处报三更二点。更用鼓，点用钟（唐制），所以没有梆子也没有锣。一圈只报一次',sr=32000,br='32k')
def amb_watch(n,rng):
    b=np.zeros((n,2));H=ir('valley').astype(float)
    for j in range(3):cadd(b,st(air(drumhit(rng,.6,.7),420),.5),(11+j*1.75)*SR,1.)
    for j in range(2):cadd(b,st(air(bell(rng,10.,1.28),520),.5),(19.5+j*3.1)*SR,.34)
    return b*.5+cconv(b,H)*.7+nz(pnoise(n,lambda f:(f/70)/(1+(f/120)**2.6),rng,.6))*.004
@amb(53,-31,.55,'荒街：风从没有门的门洞里穿过去，草长到腰，一块没拆干净的板子自己敲着。757 年的长安',sr=32000,br='56k')
def amb_ruin(n,rng):
    g=gusts(n,rng,12);b=cfilt(texture(n,[S('5-117773-A'),S('5-179496-A')],rng,(1.5,3.),4,(.7,1.),1.),70,900,1)*(.18+.8*g)[:,None]
    gr=nz(pnoise(n,lambda f:np.exp(-(np.log(f/3400)/.5)**2),rng,.35))*(.03+g**1.5*(.3+.9*pmod(n,200,rng)**2))[:,None];b+=gr*.55
    for q0,p in((410,-.6),(560,.55)):     # 门洞：窄带的一声呜，跟着风走
        x=rng.standard_normal(n);y=np.zeros(n);h=N(.05);w=np.roll(g,N(.4) if p>0 else 0);f=q0*(1+.22*w)
        F_=np.fft.rfft(x);fr=np.fft.rfftfreq(n,1/SR)
        for c in(.94,1.02,1.10,1.18):k=np.fft.irfft(F_*np.exp(-((fr-q0*c)/(q0*.018))**2),n);y+=k*np.exp(-((f/q0-c)/.05)**2)
        b+=st(nz(y),p)*(.42*np.clip(w-.25,0,1)**1.4)[:,None]
    K=hits('4-261068-A');k=int(np.argmax(g));T=[i for i in range(0,n,N(.5)) if g[i]>.45]
    for i in T[:14]:
        for q in range(rng.integers(1,4)):cadd(b,near_air(sp(K[rng.integers(len(K))],rng.uniform(.6,.75)),110,.4),i+rng.uniform(0,.4)*SR+q*rng.uniform(.2,.5)*SR,.16*rng.uniform(.3,1),0)
    for _ in range(5):cadd(b,near_air(creak(rng,rng.uniform(.45,.6)),80,.35),rng.integers(n),.14*rng.uniform(.4,1),0)
    return b
CR=('4-188287-A','4-138344-A','1-75162-A','1-56234-A','1-56233-A')
@functools.lru_cache(1)
def crows():
    o=[]
    for k in CR:o+=[pk(fade(y,.01,.1),.5) for y in onsets(nr(filt(S(k),350,7000)),.3,11,.02,.7) if len(y)>N(.12)]
    return o
@amb(61,-36,.5,'远处的乌鸦：城太空了，三五只，隔着几条街，一声压一声',sr=32000,br='40k')
def amb_crows(n,rng):
    b=np.zeros((n,2));C=crows();t=1.*SR;B_=[(rng.uniform(-.9,.9),rng.choice([90,180,320]),rng.uniform(.84,.98),rng.integers(len(C))) for _ in range(5)];H=ir('valley').astype(float)
    while t<n-4*SR:
        p,m,r,k=B_[rng.integers(5)]
        for j in range(rng.integers(1,4)):y=sp(C[(k+j%2)%len(C)],r*rng.uniform(.97,1.02));cadd(b,st(air(y,m),p),t,rng.uniform(.5,1)*(90/m)**.5);t+=(len(y)/SR+rng.uniform(.15,.45))*SR
        t+=(1.5+rng.exponential(5.5))*SR
    return b*.7+cconv(b,H)*.35
@amb(43,-37,.7,'地窖：土壁把外头闷住了，只剩低的；十来个孩子睡着，呼吸长短不齐；墙角隔一会儿滴一滴',sr=32000,br='48k')
def amb_cellar(n,rng):
    b=nz(pnoise(n,lambda f:(f/60)/(1+(f/110)**2.8),rng,.8))*.10*(.6+.4*pmod(n,6,rng))[:,None];B_=[nz(filt(nr(S(k)),250,5200)) for k in('1-30709-A','1-30709-B','2-54961-A','3-108160-A')]
    for j in range(9):
        per=rng.uniform(2.6,3.9);k=int(round(n/SR/per));x=B_[j%4];r=rng.uniform(1.05,1.35);p=rng.uniform(-.8,.8);m=rng.uniform(40,90);f0=rng.uniform(700,1500);ph=rng.random()
        for q in range(k):     # 吸：细、快；呼：长、暖
            for d,o,g,lo in((.9,0,.55,1.25),(1.35,1.15,1.,1.)):
                M=N(d*rng.uniform(.9,1.1));a=rng.integers(0,len(x)-int(M*r)-9);y=nz(filt(sp(x[a:a+int(M*r)+8],r)[:M],f0*lo*.55,f0*lo*2.2));u=np.linspace(0,1,len(y));cadd(b,air(y*np.sin(np.pi*u**(.7 if o else 1.2))**2,m),((q+ph)*per/(per*k)*n/SR+o+rng.normal(0,.05))*SR,.055*g*(40/m)**.6*rng.uniform(.7,1),p)
    W=drops()
    for j in range(5):cadd(b,sp(W[(j*5)%len(W)],.7),(j+rng.uniform(.1,.8))*n/5,.05,-.75)
    return b*.8+cconv(b,ir('cellar').astype(float))*.35
def wing(rng,D,f,v=1.,far=30):
    """翅膀：每扇一下是一团兜住的风加一点羽毛边的“扑”；起飞时最急最重，越远越匀"""
    n=N(D);y=np.zeros(n+N(.2));t=0
    while t<D-.02:
        u=t/D;m=N(rng.uniform(.045,.065));w=np.linspace(0,1,m);a=(1.1-.7*u)*rng.uniform(.8,1.1);k=filt(rng.standard_normal(m+300),180,1500)[300:]*np.sin(np.pi*w**.6)**1.5+.45*filt(rng.standard_normal(m+300),1900,6500)[300:]*np.exp(-((w-.35)/.13)**2);i=int(t*SR);y[i:i+m]+=k*a;t+=1/(f*(1-.22*u)*rng.uniform(.95,1.05))
    return air(y,far)*v
@sfx(3,.75,'草里一群鸟惊起：先近处一只扑棱，跟着全起来，从头顶过去，散掉。约 3.5 秒（翅膀是建模的，叫声是录音）',br='96k')
def sfx_flock(rng,i):
    n=N(4.4);b=np.zeros((n+N(3),2));C=crows()
    for j in range((13,17,9)[i]):
        t=0 if j==0 else .12+rng.exponential(.28);D=rng.uniform(1.3,2.6);m=rng.uniform(25,60)+j*3;y=wing(rng,D,rng.uniform(7.5,11),1.,m);p0=rng.uniform(-.4,.4);p1=p0+rng.uniform(.3,1.1)*rng.choice([-1,1]);u=np.linspace(0,1,len(y));P=np.clip(p0+(p1-p0)*u,-1,1);th=(P+1)*np.pi/4;e=np.where(u<.03,u/.03,1)*(1-u)**.8;z=np.stack([y*np.cos(th),y*np.sin(th)],1)*(e*(30/m)**.7)[:,None];k=int(t*SR);L=min(len(z),len(b)-k);b[k:k+L]+=z[:L]
    for j in range((3,4,2)[i]):y=st(air(sp(C[rng.integers(len(C))],rng.uniform(.9,1.04)),70),rng.uniform(-.8,.8));k=N(.25+j*.35+rng.uniform(0,.3));b[k:k+len(y)]+=y*.30*rng.uniform(.6,1)
    b+=wet(b[:-N(3)],'valley',.10);return fade(b[:N(4.4)],.001,1.)
@amb(37,-37,.7,'草里的鸟：低头啄食，干草叶轻轻一响，翅膀抖一下，喉咙里咕一声。惊鸟时近处用',sr=44100,br='56k')
def amb_grass_birds(n,rng):
    b=np.zeros((n,2));C=crows()
    for _ in range(int(n/SR*6)):    # 啄：两三下一组
        i=rng.integers(n);p=rng.uniform(-.9,.9)
        for q in range(rng.integers(1,5)):m=N(.03);cadd(b,filt(rng.standard_normal(m+80),900,5200)[80:]*np.exp(-np.linspace(0,7,m)),i+q*rng.uniform(.07,.16)*SR,.10*rng.uniform(.2,1),p)
    for _ in range(int(n/SR*1.6)):y=fibre(rng,rng.uniform(.12,.4),lambda u:500,lambda u:np.sin(np.pi*u),.8,1.7);cadd(b,filt(y,700,6500),rng.integers(n),.11*rng.uniform(.3,1),rng.uniform(-.9,.9))
    for _ in range(8):cadd(b,wing(rng,.28,13,1.,45),rng.integers(n),.05*rng.uniform(.4,1),rng.uniform(-.8,.8))
    for _ in range(9):y=sp(C[rng.integers(len(C))],.52);cadd(b,filt(fade(y[:N(.22)],.03,.1),120,900),rng.integers(n),.16*rng.uniform(.3,1),rng.uniform(-.8,.8))
    return b+cconv(b,woods())*.2
@amb(23,-26,.6,'巡街的一队：靴子踩土，甲叶子碰着，火把呼呼地响。火把转过来时淡入',sr=44100,br='72k')
def amb_patrol(n,rng):
    b=cfilt(texture(n,[S('4-181563-A'),S('5-189212-A')],rng,(.4,1.2),5,(.75,1.),1.),120,1400,1)*.45*(.4+.9*pmod(n,60,rng))[:,None];ST=[pk(y,.5) for k in('4-117630-A','3-94342-A','4-117627-A') for y in onsets(nr(filt(S(k),80)),.2,9,.01,.4)]
    K=round(n/SR/.58);
    for q in range(6):
        p=rng.uniform(-.7,.7);o=rng.uniform(-.09,.09);r=rng.uniform(.6,.8);m=rng.uniform(40,80)
        for j in range(K):cadd(b,air(sp(ST[rng.integers(len(ST))],r),m),(j+o+rng.normal(0,.03))*n/K,.40*rng.uniform(.5,1),p);cadd(b,thud(75,.03,.15,rng),(j+o)*n/K,.12,p)
        for j in range(K):
            for _ in range(rng.integers(1,4)):f=rng.uniform(2300,5200);t=np.arange(N(.12))/SR;cadd(b,air((np.sin(2*np.pi*f*t)*np.exp(-t/.014)+.6*np.sin(2*np.pi*f*1.47*t)*np.exp(-t/.009))*.5+filt(rng.standard_normal(len(t)),2500,9000)*np.exp(-t/.004)*.3,m),(j+o+.06+rng.exponential(.05))*n/K,.05*rng.uniform(.2,1),p)
    return b
# ================================================================ 辋川
@amb(71,-43,1.,'静到听见落花：一圈九瓣，落在苔上、石上、枯叶上，各是一声。别的什么都没有',sr=32000,br='32k')
def amb_petal(n,rng):
    b=np.zeros((n,2))
    for j in range(9):
        k=j%3;m=N((.07,.05,.11)[k]);t=np.arange(m)/SR;y=filt(rng.standard_normal(m+200),(180,500,900)[k],(1100,2600,4800)[k],1)[200:]*np.exp(-t/(.012,.006,.018)[k])*np.clip(t/.0012,0,1);y+=(.5,.25,.1)[k]*np.sin(2*np.pi*(210,330,280)[k]*t)*np.exp(-t/.012)
        if k==2:y[N(.03):N(.03)+N(.05)]+=.5*filt(rng.standard_normal(N(.05)+100),1500,6000)[100:]*np.sin(np.linspace(0,np.pi,N(.05)))     # 枯叶上还滑了一下
        cadd(b,oaconvolve(np.concatenate([st(y,rng.uniform(-.8,.8)),np.zeros((N(.6),2))]),woods()*.5,axes=0)+0*0,(j+rng.uniform(-.3,.3)+.5)*n/9,rng.uniform(.6,1))
    return b
# ================================================================ 当涂
@amb(67,-37,.6,'墓园外的公路，2026：一公里外，一辆一辆过去，轮胎声多，喇叭很远。风过来就近一点（建模）',sr=32000,br='48k')
def amb_cars_far(n,rng):
    b=nz(pnoise(n,lambda f:(f/75)/(1+(f/130)**2.2)+.05*np.exp(-(np.log(f/700)/.6)**2),rng,.6))*.30*(.6+.5*pmod(n,8,rng))[:,None]
    for j in range(13):
        D=rng.uniform(7,13);m=N(D);u=np.linspace(-1,1,m);big=rng.random()<.25;e=1/(1+(u*3.4)**2)-1/(1+3.4**2);f=rng.uniform(560,860)*(.6 if big else 1);y=nz(filt(rng.standard_normal(m),f*.5,f*2.,1))+(.9 if big else .4)*nz(filt(rng.standard_normal(m),45,150));s=rng.choice([-1,1]);P=np.clip(u*s*.8,-1,1);th=(P+1)*np.pi/4;y=y*e*rng.uniform(.4,1)*(1.4 if big else 1);cadd(b,np.stack([y*np.cos(th),y*np.sin(th)],1)*1.4,(j+rng.uniform(-.4,.4))*n/13)
    for T,f in((.31,415),(.315,523)):      # 一声喇叭，隔着田
        m=N(.55);t=np.arange(m)/SR;y=np.tanh(np.sin(2*np.pi*f*t)*2)*np.clip(t/.03,0,1)*np.clip((.55-t)/.08,0,1);cadd(b,filt(y,250,900,1),T*n,.045,.5)
    return b*.8+cconv(cfilt(b,120,1200),ir('valley').astype(float))*.2
@amb(53,-33,.5,'景区里的人，2026：说话声稀稀拉拉，鞋底蹭石阶，远处导游的小喇叭；听得见腔调，没有成句的话',sr=32000,br='48k')
def amb_visitors(n,rng):
    b=np.zeros((n,2));X=voices();ST=[pk(y,.5) for k in('3-94343-A','3-249913-A') for y in onsets(nr(filt(S(k),120)),.2,9,.01,.35)]
    for q in range(15):        # 十五个人，各说各的几句：只取音节那么短的碎片，正放倒放掺着，留得住腔调，留不住字
        x=X[q%6][0];r=np.exp(rng.uniform(np.log(.85),np.log(1.3)));d=np.exp(rng.uniform(np.log(20),np.log(90)));p=rng.uniform(-1,1);t=rng.uniform(0,n);e=t+rng.uniform(5,13)*SR
        while t<e:m=N(rng.uniform(.10,.20));a=rng.integers(0,len(x)-int(m*r)-9);y=sp(x[a:a+int(m*r)+8],r)[:m];y=(y[::-1] if rng.random()<.5 else y)*np.hanning(len(y))**.6;cadd(b,air(y,d*3),t,(14/d)**.75*.8,p);t+=m*rng.uniform(.6,1.)+(rng.exponential(1.2)*SR if rng.random()<.07 else 0)
    b=b+cconv(b,woods())*.35
    for _ in range(int(n/SR*2.6)):cadd(b,air(ST[rng.integers(len(ST))],70),rng.integers(n),.09*rng.uniform(.2,1),rng.uniform(-1,1))
    z=np.zeros(n)
    for a0,L in((.12,5.),(.52,6.5),(.80,3.5)):      # 小喇叭：窄带、削顶、过一遍山壁
        t=a0*n
        while t<a0*n+L*SR:x=X[1][0];m=N(rng.uniform(.10,.20));a=rng.integers(0,len(x)-m-9);k=int(t);y=x[a:a+m][::rng.choice([-1,1])]*np.hanning(m)**.5;z[k:k+m]+=y[:max(0,n-k)];t+=m*rng.uniform(.8,1.25)
    z=filt(np.tanh(filt(z,600,2600)*14)*.05,700,2400);b+=cconv(st(z,.7),ir('valley').astype(float))*.35
    x=nr(filt(S('4-164243-A'),250));cadd(b,oaconvolve(air(fade(nz(x[:N(1.4)]),.1,.5),220)[:,None],woods(),axes=0),.66*n,.18,-.7);return b
@amb(47,-34,.55,'梦里的席：许多人在一间没有墙的屋子里喝酒，笑声隔着水，杯子碰了，余音比声音长',sr=32000,br='48k')
def amb_banquet(n,rng):
    b=cfilt(walla(n,rng,20),180,1700,1)*.7
    for k,p in(('1-36164-A',-.5),('1-33658-A',.4),('4-181599-A',.1),('5-263775-A',-.2)):x=nz(nr(filt(S(k),180,2600))[:N(2.4)]);cadd(b,st(air(fade(sp(x,.92),.2,.8),160),p),rng.integers(n),.22)
    C=np.zeros((n,2))
    for j in range(9):cadd(C,seqm(.6,(0,clay(rng,rng.uniform(.8,1.1),1.6),1.),(.002,clay(rng,rng.uniform(.8,1.1),1.6),.7)),(j+rng.random())*n/9,.16*rng.uniform(.4,1),rng.uniform(-.7,.7))
    return b*.5+C*.5+cconv(b+C*1.4,ir('temple').astype(float))*.75
# ================================================================ 天姥
@amb(59,-36,.55,'梦里的镜湖：脚底下是水，也是天。水声倒着走，亮的东西慢慢浮上来又沉下去（音都落在 D 宫五声里，不和配乐打架）',sr=32000,br='48k')
def amb_dream_lake(n,rng):
    b=cfilt(texture(n,[S('5-208810-A')[::-1],S('4-182613-A')[::-1]],rng,(2.,4.),4,(.55,.8),1.),120,1500)*.35*(.4+.7*pmod(n,8,rng))[:,None];D_=drops()
    for j in range(16):
        m=int(rng.choice([62,64,66,69,71,74,76,78]))+12*int(rng.random()<.4);D=rng.uniform(5,9);k=N(D);t=np.arange(k)/SR;f=440*2**((m-69)/12);y=sum(a*np.sin(2*np.pi*f*q*(1+d)*t+rng.uniform(0,6)) for q,a,d in((1,1.,0),(1,.7,.0013),(2.76,.12,0),(2.0,.2,.0008)))*np.sin(np.pi*(t/D)**.8)**2;cadd(b,y,(j+rng.random())*n/16,.035*(300/f)**.4,rng.uniform(-.8,.8))
    for _ in range(16):y=sp(D_[rng.integers(len(D_))],rng.uniform(.5,.8));cadd(b,np.concatenate([y[::-1]*.6,y]),rng.integers(n),.06*rng.uniform(.3,1),rng.uniform(-.9,.9))
    return b*.6+cconv(b,ir('temple').astype(float))*.5
@amb(53,-28,.6,'熊咆龙吟殷岩泉：听不出是兽是水是雷，从石头底下上来，胸口先知道。洞天将开时用（建模）',sr=32000,br='48k')
def amb_dream_roar(n,rng):
    b=nz(pnoise(n,lambda f:(f/42)/(1+(f/66)**3),rng,.8))*.35*(.4+.8*pmod(n,14,rng))[:,None]
    for j in range(8):
        D=rng.uniform(3.2,6.);m=N(D);t=np.arange(m)/SR;u=t/D;f=rng.uniform(46,70)*(1+.22*np.sin(np.pi*u)+.02*lpnoise(m,6,rng));ph=np.cumsum(f)/SR;pu=np.exp(-(ph%1)*5)*(1+.35*lpnoise(m,30,rng));y=pu-pu.mean()+.35*rng.standard_normal(m)*pu      # 喉咙：低频脉冲激几个共鸣
        y=filt(y,40,1600);y=peak(peak(peak(y,190+rng.uniform(-30,40),12,3),420,9,3),820,5,3);e=np.sin(np.pi*u**.8)**1.6;p=rng.uniform(-.8,.8);cadd(b,st(air(nz(y)*e,rng.choice([90,200])),p),(j+rng.uniform(-.2,.4))*n/8,rng.uniform(.3,1)*.8)
    x=cfilt(texture(n,[S('4-182613-B')],rng,(1.2,2.6),4,(.4,.55),1.),40,600);b+=x*.3*(.3+.8*pmod(n,9,rng))[:,None];return b*.6+cconv(cfilt(b,60,1500),ir('valley').astype(float))*.7
if __name__=='__main__':
    A=[a for a in sys.argv[1:] if a[0]!='-'];NEW=[k for k in(*AMB,*SFX) if (AMB.get(k) or SFX[k])[0].__module__=='__main__']
    if '--manifest' not in sys.argv:
        for a in A or NEW:build(a)
    env2.manifest()
