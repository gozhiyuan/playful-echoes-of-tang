"""V2 白帝城声景。usage: env2.py [id…] | --fetch | --manifest
amb_* 环形循环；sfx_*_N 随机变体。写 public/assets/audio/v2/，元数据合并成 manifest.json"""
import sys
from grain import *
V2=PUB+'/v2';N=lambda s:int(s*SR)
AMB={};SFX={}
def amb(dur,lu,vol,use,br='80k',sr=44100):
    def d(f):AMB[f.__name__]=(f,dur,lu,vol,use,br,sr);return f
    return d
def sfx(k,vol,use,peak_=.7,br='96k'):
    def d(f):SFX[f.__name__]=(f,k,vol,use,peak_,br);return f
    return d
# ================================================================ 水
WAVES=('5-208810-A','5-208810-B','2-125966-A','2-133863-A','4-204618-A');SPL=('3-164592-A','3-164593-A','3-164594-A','3-164595-A','1-50623-A')
@functools.lru_cache(1)
def drops():
    o=[]
    for k in('3-156907-A','4-212604-B','4-212604-C','5-257349-A','2-124564-A','4-188293-A'):o+=onsets(nr(filt(S(k),260)),.12,10,.004,.22)
    return [pk(x,.5) for x in o]
@functools.lru_cache(1)
def slaps():
    o=[]
    for k in SPL+('5-241846-A',):o+=onsets(nr(filt(S(k),120)),.25,12,.01,.7)
    return [pk(x,.6) for x in o]
@functools.lru_cache(1)
def clicks():
    """卵石相碰：从碎石路脚步里抠出的短瞬态"""
    o=[]
    for k in('4-117627-A','4-218304-A','3-94344-A'):o+=onsets(nr(filt(S(k),900)),.03,7,.002,.05)
    return [pk(x,.5) for x in o ]
def lap(n,rng,every=2.6,size=1.,stones=1.,b=None):
    """一涌一涌拍石：水头撞上来（闷）→ 碎开 → 从石缝里退下去（细、带滴）"""
    b=np.zeros((n,2)) if b is None else b;t=rng.uniform(0,1)*SR
    while t<n-every*.5*SR:
        v=rng.uniform(.35,1)**1.4;p=rng.uniform(-.75,.75);D=rng.uniform(1.4,2.8)*size**.4;m=N(D);u=np.linspace(0,1,m)
        x=S(WAVES[rng.integers(len(WAVES))]);r=rng.uniform(1.15,1.75)/size**.3;w=min(int(m*r)+4,len(x)-1);a=rng.integers(0,len(x)-w);g=nz(sp(x[a:a+w],r));m=min(m,len(g));u=np.linspace(0,1,m)
        en=np.where(u<.22,(u/.22)**2.2,np.exp(-(u-.22)*4.2));body=filt(g[:m],120,1500)*en;fz=filt(g[:m],1300,9000)*np.where(u<.3,(u/.3)**3,np.exp(-(u-.3)*3.))
        cadd(b,body*1.2*v+fz*.62*v,t,1,p)
        for _ in range(rng.integers(1,4)):   # 拍在石头面上的那一下
            s=slaps()[rng.integers(len(slaps()))];cadd(b,filt(sp(s,rng.uniform(.6,1.2)),None,rng.uniform(1800,6000),1),t+(.16+rng.uniform(-.05,.16))*m,rng.uniform(.10,.42)*v,p+rng.uniform(-.25,.25))
        for _ in range(rng.poisson(9*v)):    # 退水时石缝里的滴答
            s=drops()[rng.integers(len(drops()))];cadd(b,sp(s,rng.uniform(.55,1.5)),t+(.35+rng.exponential(.35))*m,rng.uniform(.02,.16)*v,p+rng.uniform(-.5,.5))
        for _ in range(rng.poisson(2.2*v*stones)):
            c=clicks()[rng.integers(len(clicks()))];cadd(b,sp(c,rng.uniform(.5,.9)),t+(.3+rng.uniform(0,.4))*m,rng.uniform(.03,.13)*v,p+rng.uniform(-.2,.2))
        t+=every*rng.gamma(6,1/6)*SR
    return b
@amb(41,-27,.55,'江边：水一下一下拍在石头上，退回石缝里。站在江滩、码头、水边大石时最近的一层')
def amb_river_near(n,rng):
    b=lap(n,rng,2.3);w=ceq(cfilt(texture(n,[S(k) for k in WAVES[:4]],rng,(.8,2.),4,(1.0,1.5)),180,5200),(700,-3,.7))
    return b+w*.20*(.5+.7*pmod(n,14,rng))[:,None]+cconv(cfilt(b,200,3000)*.10,gorge()*1.)*.22
@amb(47,-27,.6,'中流：低频的整条江，暗涌翻起来又沉下去。常开，几乎听不出，关掉才发现少了东西',sr=32000,br='64k')
def amb_river_mid(n,rng):
    x=texture(n,[S('4-182613-A'),S('4-182613-B'),S('5-208810-A')],rng,(1.4,3.2),4,(.42,.62));x=cfilt(x,38,950)
    lo=pnoise(n,lambda f:(f/70)/(1+(f/95)**2.6),rng,.7);b=x*(.55+.6*pmod(n,16,rng))[:,None]+nz(lo)*.55*(.4+.8*pmod(n,9,rng))[:,None]
    for _ in range(int(n/SR/4.2)):     # 泡漩：水从底下顶上来，摊开
        m=N(rng.uniform(1.6,3.4));u=np.linspace(0,1,m);s=S('5-208810-B');r=rng.uniform(.5,.8);a=rng.integers(0,len(s)-int(m*r)-8);g=nz(sp(s[a:a+int(m*r)+6],r)[:m]);f0=rng.uniform(260,620);g=filt(g,f0*.6,f0*2.2)
        cadd(b,g*np.sin(np.pi*u**.7)**2,rng.integers(n),rng.uniform(.25,.7),rng.uniform(-.8,.8))
    return b
@amb(53,-30,.5,'远处的滩：峡口外面持续的低吼，被风推近推远。告诉玩家下游有东西等着',sr=32000,br='64k')
def amb_rapids_far(n,rng):
    x=texture(n,[S(k) for k in('4-182613-A','4-182613-B','4-204618-A','5-208810-A')],rng,(1.,2.4),5,(.6,.9),1.);x=cfilt(x,130,1500,1);x=ceq(x,(420,4,.8))
    y=cconv(x,gorge('far'))*.5+x*.45;return y*(.35+.75*pmod(n,8,rng)**1.3)[:,None]
@amb(37,-20,.8,'船在滩里：白浪砸在船头和礁石上，宽频，压人。顺水一日、避礁时用；音量随船速走')
def amb_rapids_near(n,rng):
    src=[S(k) for k in WAVES];x=texture(n,src,rng,(.35,1.1),6,(.75,1.25),1.);hi=cfilt(texture(n,src,rng,(.15,.5),6,(1.1,1.8),1.),1500,9500)
    b=ceq(x,(140,4,.7),(3200,-2,.7))*(.6+.55*pmod(n,40,rng))[:,None]+hi*.5*(.3+.9*pmod(n,60,rng))[:,None]+nz(pnoise(n,lambda f:(f/60)/(1+(f/90)**3),rng,.8))*.6*(.3+.9*pmod(n,30,rng))[:,None]
    for _ in range(int(n/SR*1.5)):     # 大浪头
        m=N(rng.uniform(.5,1.5));s=src[rng.integers(len(src))];r=rng.uniform(.55,1.);a=rng.integers(0,len(s)-int(m*r)-8);g=nz(sp(s[a:a+int(m*r)+6],r)[:m]);u=np.linspace(0,1,m)
        cadd(b,g*np.where(u<.08,(u/.08)**1.5,np.exp(-(u-.08)*4)),rng.integers(n),rng.uniform(.4,1.6),rng.uniform(-.9,.9))
    return np.tanh((b+cconv(cfilt(b,None,2500),gorge())*.12)*1.6)/1.6
# ================================================================ 船
@functools.lru_cache(1)
def creaks():
    """旧木头吃力：码头与栈桥的真录音，放慢一点就是一条旧船"""
    R=(('2-91912-A',0,.95),('2-91912-A',1.05,1.55),('2-91912-A',2.05,3.35),('2-91912-B',.6,1.45),('2-91912-B',2.2,3.6),('5-191497-A',.1,.85),('5-191497-A',1.7,2.25),('5-191497-A',3.,4.2),('3-103401-A',.45,1.05),('3-103401-A',2.05,2.75),('3-103401-A',3.6,4.4),('3-94355-A',1.4,2.95))
    return [pk(fade(nr(filt(S(k),110),1.,.2)[N(a):N(b)],.03,.12),.6) for k,a,b in R]
def creak(rng,r=None):x=creaks()[rng.integers(len(creaks()))];r=r or rng.uniform(.55,.85);y=sp(x,r);return peak(peak(filt(y,120,4200,1),340,4,1.2),900,2,1.)
@amb(43,-28,.6,'船上：船底兜着水，旧木头一阵一阵地响。坐在船里、夜泊时用')
def amb_boat(n,rng):
    b=lap(n,rng,1.9,1.5,0);b=cfilt(b,70,1700,1);b=ceq(b,(230,5,1.),(520,3,1.2))       # 隔着船板听水
    t=0
    while t<n-SR:
        for j in range(rng.integers(1,4)):cadd(b,creak(rng),t+j*rng.uniform(.25,.7)*SR,rng.uniform(.06,.30),rng.uniform(-.6,.6))
        t+=rng.uniform(2.2,5.2)*SR
    return b
def oar(rng,v=1.,fast=0.):
    """摇橹一下：推，橹脐吱一声低的；扳，吱一声高的；橹叶在水里拧过去，带起漩"""
    L=2.7-.8*fast;x=np.zeros((N(L+1.2),2))
    c1=fade(creak(rng,rng.uniform(.52,.62))[:N(.85)],.09,.3);c2=fade(creak(rng,rng.uniform(.68,.82))[:N(.75)],.11,.3);cadd(x,c1,N(.02),.26*v,-.15);cadd(x,c2,N(L*.5),.19*v,.1)
    for a,p in((.12,-.35),(L*.52+.1,.35)):
        m=N(1.15-.25*fast);s=S(WAVES[rng.integers(3)]);r=rng.uniform(.8,1.15);k=rng.integers(0,len(s)-int(m*r)-8);g=nz(sp(s[k:k+int(m*r)+6],r)[:m]);u=np.linspace(0,1,m)
        fc=350+900*np.sin(np.pi*u);lo=filt(g,140,700);hi=filt(g,600,2600);y=(lo*1.1+hi*.8*np.sin(np.pi*u)**2)*np.sin(np.pi*u**.75)**1.6;cadd(x,y,N(a),.85*v,p)
        for _ in range(rng.integers(5,12)):d=drops()[rng.integers(len(drops()))];cadd(x,sp(d,rng.uniform(.5,1.1)),N(a+.45+rng.exponential(.22)),rng.uniform(.03,.16)*v,p+rng.uniform(-.2,.2))
        s=slaps()[rng.integers(len(slaps()))];cadd(x,filt(sp(s,.6),None,1500,1),N(a+rng.uniform(0,.08)),.16*v,p)
    return x
@amb(32.4,-25,.7,'橹声循环：十二下，每下 2.7 秒，下下不同')
def amb_oar(n,rng):
    b=np.zeros((n,2))
    for i in range(12):cadd(b,oar(rng,rng.uniform(.8,1.1)),i*2.7*SR+rng.normal(0,.03)*SR)
    return b+cconv(b,gorge())*.05
@sfx(4,.7,'摇橹一下（吱—哗，吱—哗），2.7 秒一拍')
def sfx_oar(rng,i):return oar(rng)
@sfx(6,.5,'旧木头吱呀：船身、栈桥、茶棚都能用')
def sfx_creak(rng,i):
    x=creak(rng,(.55,.62,.7,.78,.85,.95)[i]);return np.concatenate([x,np.zeros(N(.3))])
# ================================================================ 拉纤
BR=(('1-30709-A',.0,1),('1-30709-B',.0,1),('4-205526-A',0,1),('4-205526-B',0,1),('3-108160-A',0,.8))
@functools.lru_cache(1)
def breaths():
    o=[]
    for k,_,_ in BR:
        x=nr(filt(S(k),150),1.,.12);h=N(.02);e=np.sqrt(uniform_filter1d(x**2,h*5)[::h]+1e-12);th=np.quantile(e,.55);on=e>th;i=0
        while i<len(on):
            if on[i]:
                j=i
                while j<len(on) and on[j]:j+=1
                if .25<(j-i)*.02<1.4 and i>2:o.append(nz(fade(x[i*h:j*h],.06,.12),.12))
                i=j
            else:i+=1
    return o
def step_pebble(rng,heavy=1.):
    """踩进卵石滩：脚跟陷下去，石头互相挤，再被蹬开"""
    n=N(.75);x=np.zeros(n);C=clicks()
    for a,m,g in((0,34,1.),(.24,22,.75)):
        for _ in range(int(m*heavy)):
            i=N(a+abs(rng.normal(0,.07))+rng.uniform(0,.05));c=sp(C[rng.integers(len(C))],rng.uniform(.38,.95));k=min(len(c),n-i);x[i:i+k]+=c[:k]*rng.uniform(.08,.5)**1.4*g
        m=N(.16);t=np.arange(m)/SR;x[N(a):N(a)+m]+=thud(74,.045,.16,rng)[:m]*.42*g*heavy*np.exp(-t/.09)
    f=S('4-218304-B');k=rng.integers(0,len(f)-n);x+=filt(f[k:k+n],700,6500)*np.exp(-np.arange(n)/SR/.22)*.35;return peak(x,2400,-3,.8)
def rope(rng,D=1.6,ten=1.):
    """篾缆吃住劲：纤维一股一股地错，越绷越密、越高"""
    n=N(D);u=np.linspace(0,1,n);en=np.sin(np.pi*u**1.3)**.8;ph=np.cumsum((9+52*en*ten)*(1+.35*lpnoise(n,14,rng)))/SR;k=np.nonzero(np.diff(np.floor(ph))>0)[0];x=np.zeros(n+4000)
    for i in k:
        m=N(rng.uniform(.004,.018));f=rng.uniform(420,900)*(1+.7*u[i]);t=np.arange(m)/SR;c=(np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*2.37*t+1)+.5*rng.standard_normal(m))*np.exp(-t/(m/SR/4))
        x[i:i+m]+=c*rng.uniform(.15,1)**2*en[i]
    s=S('3-103401-C');a=rng.integers(0,len(s)-int(n*.6)-8);g=sp(s[a:a+int(n*.6)+6],.6)[:n];return filt(x[:n]*.35+nz(g)*en**1.5*1.3,170,5200,1)*fade(np.ones(n),.05,.15)
def crew(rng,men=5):return [(rng.uniform(-.6,.6),rng.uniform(.72,.98),rng.uniform(0,.12),rng.uniform(14,40)) for _ in range(men)]
def haul_one(b,rng,t,beat=2.,who=None):
    Bz=breaths();cadd(b,rope(rng,beat*.95,rng.uniform(.8,1.1)),t+.18*SR,.42,rng.uniform(-.15,.15))
    for p,r,dl,m in who or crew(rng):
        g=(16/m)**.7;cadd(b,air(step_pebble(rng),m*6),t+(max(0,dl+rng.normal(0,.03)))*SR,.55*g,p)
        if rng.random()<.92:cadd(b,air(sp(Bz[rng.integers(len(Bz))],r),m*3),t+(.42+dl+rng.normal(0,.05))*SR,1.15*g*rng.uniform(.6,1),p)       # 发力之后那口气
        if rng.random()<.6:cadd(b,air(sp(Bz[rng.integers(len(Bz))],r*1.12),m*3),t+(1.35+dl+rng.normal(0,.05))*SR,.5*g,p)
def haul(n,rng,beat=2.0):
    b=np.zeros((n,2));who=crew(rng)
    for i in range(int(round(n/SR/beat))):haul_one(b,rng,i*beat*SR,beat,who)
    return b
@amb(32,-24,.75,'拉纤：五个人。两秒一步，脚陷进卵石，缆绳绷紧，喘气。没有号子声，只有号子的拍子')
def amb_haul(n,rng):b=haul(n,rng);return b+cconv(cfilt(b,200,4000),gorge())*.06
@sfx(4,.75,'拉纤一声：绳子吃劲、一群人脚陷进卵石、呼出一口气。约 2 秒，一步一放')
def sfx_haul(rng,i):b=np.zeros((N(2.6),2));haul_one(b,rng,0,2.);return b
@sfx(6,.6,'脚踩卵石（重）')
def sfx_step_pebble(rng,i):return step_pebble(rng)
@sfx(3,.6,'纤绳绷紧，1.6 秒')
def sfx_rope(rng,i):return rope(rng,1.7,(.8,1.,1.25)[i])
@sfx(5,.5,'发力时的一口气，不是喊')
def sfx_breath(rng,i):
    B=breaths();return np.concatenate([sp(B[(i*7+3)%len(B)],(.78,.85,.92,.8,.88)[i]),np.zeros(N(.15))])
# ================================================================ 风
def gusts(n,rng,k):return pmod(n,k,rng)**1.5
@amb(47,-30,.5,'峡风：贴着崖壁灌下来，低，偶尔擦出一点啸')
def amb_wind_gorge(n,rng):
    x=texture(n,[S('5-117773-A'),S('3-117504-A'),S('3-117504-B')],rng,(1.5,3.),4,(.6,.95),1.);g=gusts(n,rng,11);b=cfilt(x,60,1100,1)*(.25+.95*g)[:,None]
    b+=cfilt(texture(n,[S('3-117504-A'),S('1-29532-A')],rng,(1.2,2.4),4,(.5,.72),1.),420,2400)*(.02+.30*g**2.4)[:,None];return b
@amb(29,-28,.5,'风过衣：城头、船头站着时，衣摆和旧旗扑动',sr=44100)
def amb_wind_cloth(n,rng):
    g=gusts(n,rng,9);b=cfilt(texture(n,[S('5-117773-A')],rng,(1.,2.),4,(.8,1.2),1.),120,900,1)*(.1+.5*g)[:,None];t=0
    while t<n:
        e=g[int(t)%n];m=N(rng.uniform(.05,.12)*(1.3-.5*e));u=np.linspace(0,1,m)      # 一次扑动：先闷一声，再一声布的脆边
        c=filt(rng.standard_normal(m+400),90,rng.uniform(500,1100))[400:]*np.sin(np.pi*u**.5)**2+.35*filt(rng.standard_normal(m+400),1400,5200)[400:]*np.exp(-u*7)*(u>.05)
        cadd(b,c,t,(.05+1.1*e**1.6)*rng.uniform(.3,1),rng.uniform(-.35,.35));t+=SR/(3.2+6.5*e)*rng.uniform(.7,1.4)
    return b
@amb(41,-29,.5,'松风：半山那棵树底下。不是沙沙响，是一片一片涌过来的“涛”')
def amb_pines(n,rng):
    b=np.zeros((n,2))
    for j in range(7):       # 七棵树，风先到一棵再到下一棵
        g=np.roll(gusts(n,np.random.default_rng(33),10),int(j*.55*SR));f0=rng.uniform(900,2300);y=pnoise(n,lambda f:np.exp(-(np.log(f/f0)/.55)**2)+.25*np.exp(-(np.log(f/(f0*2.4))/.5)**2)+.10*(f/300)**.5/(1+(f/500)**2),rng,.6)
        p=rng.uniform(-.9,.9);y=nz(y)*(.05+1.35*g**1.9*(.75+.25*pmod(n,60,rng)))[:,None];b+=y*np.array([1-p,1+p])*.4
    w=cfilt(texture(n,[S('5-117773-A')],rng,(1.5,3.),4,(.8,1.1),1.),90,700,1)*(.06+.6*gusts(n,np.random.default_rng(33),10))[:,None];return b+w*.8
# ================================================================ 火、虫、鸟、雾
@amb(37,-28,.55,'火堆：江滩夜里的篝火，或茶棚的灶')
def amb_fire(n,rng):
    b=cfilt(texture(n,[S('4-181563-A'),S('4-182369-A'),S('5-189212-A')],rng,(1.5,3.),4,(.9,1.1),.6),110,900,1)*.55*(.6+.5*pmod(n,30,rng))[:,None];P=[]
    for k in('1-17808-A','1-17808-B','3-145774-A','3-158476-A','4-182368-A','4-182369-A','5-189212-A'):P+=[pk(x,.6) for x in onsets(nr(filt(S(k),500)),.03,11,.002,.12)]
    d=pmod(n,14,rng);t=0
    while t<n:
        cl=1 if rng.random()<.75 else rng.integers(3,9)
        for _ in range(cl):x=P[rng.integers(len(P))];cadd(b,filt(sp(x,rng.uniform(.75,1.2)),None,rng.uniform(4000,12000),1),t+rng.exponential(.05)*SR*(cl>1),rng.uniform(.08,1)**2.2*.8,rng.uniform(-.45,.45))
        t+=rng.exponential(1/(2.5+11*d[int(t)%n]))*SR
    return b
@amb(53,-34,.45,'夜虫：近处两三只有名有姓，远处一片。夜泊用')
def amb_night(n,rng):
    b=np.zeros((n,2));far=cfilt(texture(n,[S('4-202749-A'),S('3-129678-A')],rng,(1.5,3.5),4,(.8,.95),1.),2200,9000);b+=far*.35*(.5+.5*pmod(n,12,rng))[:,None]
    for k,p,r,g,per in(('3-134802-A',-.7,.82,.22,9),('3-162786-A',.55,.74,.20,7),('3-146033-A',.1,.86,.13,13)):
        x=nz(filt(nr(S(k)),1600));t=rng.uniform(0,4)*SR
        while t<n-3*SR:
            m=min(len(x)-1,N(rng.uniform(1.6,4.2)));a=rng.integers(0,len(x)-m);y=sp(fade(x[a:a+m],.12,.25),r*rng.uniform(.99,1.01));cadd(b,oaconvolve(air(y,60)[:,None],woods()*.6,axes=0),t,g*rng.uniform(.5,1),p);t+=m/r+rng.exponential(per*.45)*SR
    return b+cconv(b,gorge('far'))*.03
@functools.lru_cache(1)
def birds2():
    o=[]
    for k,lo in(('2-122616-A',1400),('4-187769-B',1500),('3-181132-A',1800),('4-182795-A',1800),('4-223127-A',1600)):
        x=filt(nr(filt(S(k),lo,9500),1.4,.35),lo);o+=[pk(fade(y,.01,.08),.5) for y in onsets(x,.35,12,.03,1.3) if len(y)>N(.09)]
    return o
@amb(49,-33,.45,'黎明的鸟：近的在崖上灌木里，远的隔着江，叫声落进峡谷才慢慢散掉')
def amb_birds(n,rng):
    B=birds2();b=np.zeros((n,2));t=.5*SR;w=[(rng.integers(len(B)),rng.uniform(-.9,.9),rng.choice([40,90,180,320])) for _ in range(7)]
    while t<n-2*SR:
        k,p,m=w[rng.integers(len(w))]
        for j in range(rng.integers(1,4)):
            y=sp(B[(k+j)%len(B)],rng.uniform(.93,1.04));cadd(b,place(y,m,p,wood=True,kind='far' if m>150 else 'near'),t,rng.uniform(.35,1)*(m/40)**.35,0);t+=(len(y)/SR+rng.uniform(.1,.6))*SR
        t+=rng.exponential(2.3)*SR
    return b
@amb(43,-31,.7,'雾里：所有声音都退到棉絮后面。只剩低的，和偶尔一声不知道从哪儿来的木头响',sr=32000,br='64k')
def amb_fog(n,rng):
    x=cfilt(texture(n,[S('4-182613-B'),S('5-208810-A')],rng,(1.5,3.5),4,(.5,.7),1.),45,420,1);b=x*(.35+.5*pmod(n,7,rng))[:,None];l=cfilt(lap(n,rng,3.6,1.6,0),80,520,1);b+=l*.7
    for _ in range(5):
        y=np.zeros(N(1.2));t=np.arange(N(.3))/SR;f=rng.uniform(150,260);k=(np.sin(2*np.pi*f*t)*np.exp(-t/.05)+.4*np.sin(2*np.pi*f*2.6*t)*np.exp(-t/.025));y[:len(k)]+=k
        if rng.random()<.6:i=N(rng.uniform(.25,.5));y[i:i+len(k)]+=k*.6
        z=place(y,120,rng.uniform(-.8,.8),.9,'fog',2.);cadd(b,filt(z,None,900),rng.integers(n),.55*rng.uniform(.4,1))
    return b+cconv(b,gorge('fog'))*.25
# ================================================================ 猿
def note(rng,pts,D,amp=1.,rough=.0):
    """一声长臂猿：几乎是纯音（喉腔跟着基频走），二次谐波比基频低二十来分贝，喊到顶才冒出来。
    音高靠几个控制点滑过去，叠上慢漂、细抖和偶尔的破音；气声只贴着基频"""
    n=N(D);u=np.linspace(0,1,n);T,F0=zip(*pts);from_=np.interp(u,T,np.log2(F0));k=max(3,int(.055*SR));lf=uniform_filter1d(uniform_filter1d(from_,k,mode='nearest'),k,mode='nearest')
    lf=lf+.010*lpnoise(n,3.2,rng)+.0035*lpnoise(n,38,rng)-.10*np.exp(-u*D/.045);f=2**lf;ph=2*np.pi*np.cumsum(f)/SR
    e=np.sin(np.pi*np.clip(u,0,1)**.62)**.75;e*=1+.16*lpnoise(n,5,rng)+.07*lpnoise(n,45,rng);hi=np.clip((lf-np.log2(700))/1.,0,1);e=np.maximum(e*(.55+.6*hi),0)
    y=np.sin(ph)*e+np.sin(2*ph+.4)*e**1.8*(.05+.13*hi)+np.sin(3*ph+1)*e**2.4*(.015+.06*hi)+np.sin(4*ph)*e**3*.02*hi
    if rough:q=np.clip((e/e.max()-.8)*5,0,1);y+=rough*np.sin(1.5*ph+.7)*e*q
    y+=np.sin(ph)*filt(rng.standard_normal(n),None,260)*e*.55+filt(rng.standard_normal(n),700,2600,1)*e*.018;return fade(y*amp,.02,.05)
def great(rng,tr=1.,m=8):
    """雌猿的长鸣：开头几声慢，从低处推上去；越来越高、越来越急；到顶，一声长的滑下来。“属引凄异，哀转久绝”"""
    o=[];t=0
    for i in range(m):
        a=i/(m-1);D=(1.75-1.15*a**1.3)*rng.uniform(.92,1.08);lo=(520+260*a)*tr*rng.uniform(.98,1.02);hi=(760+620*a**1.2)*tr*rng.uniform(.98,1.02)
        o.append((t,note(rng,[(0,lo),(.30,lo*1.03),(.72,lo+(hi-lo)*.55),(1,hi)],D,.45+.5*a,.05 if a>.8 else 0)));t+=D+(.62-.48*a)*rng.uniform(.85,1.15)
    D=2.6*rng.uniform(.9,1.1);o.append((t,note(rng,[(0,1000*tr),(.10,1390*tr),(.30,1330*tr),(.70,840*tr),(1,560*tr)],D,1.,.04)));t+=D+.5
    D=1.9;o.append((t,note(rng,[(0,700*tr),(.18,860*tr),(1,520*tr)],D,.5)));t+=D
    return o
def reply(rng,tr=1.):
    """雄猿应答：两三声短的，一声折起来的长的"""
    o=[];t=0
    for _ in range(rng.integers(2,4)):o.append((t,note(rng,[(0,700*tr),(1,880*tr)],.22,.5)));t+=.36
    D=1.5;o.append((t,note(rng,[(0,680*tr),(.3,1080*tr),(.5,930*tr),(.72,1200*tr),(1,740*tr)],D,.8,.04)));return o
def troop(rng,notes,m,p,g=1.):
    L=max(t+len(y)/SR for t,y in notes);x=np.zeros(N(L)+10)
    for t,y in notes:i=N(t);x[i:i+len(y)]+=y[:len(x)-i]
    return place(x,m,p,kind='far',wood=True,tail=5.)*g
@amb(58,-30,.6,'猿声：两岸各有一群。一只起头，对岸应，再有第三只跟上，回声还没散下一声又来。顺水一日的“啼不住”，随船移动声像')
def amb_gibbon(n,rng):
    b=np.zeros((n,2))
    for t,k,m,p,tr,g in((1.,'g',260,-.7,1.,1.),(13.5,'r',180,.65,.86,.9),(17.,'r',420,.2,.93,.9),(22.,'g',340,.75,1.07,1.),(31.5,'r',240,-.6,.84,.8),(37.,'g',480,-.25,.96,1.),(44.,'g',300,.5,1.04,.55),(52.,'r',380,-.8,.9,.8)):
        cadd(b,troop(rng,great(rng,tr,rng.integers(6,9)) if k=='g' else reply(rng,tr),m,p,g*(m/200)**.5),t*SR)
    return b
@sfx(3,.6,'一只猿的长鸣（6–16 秒，带峡谷回声）',br='96k')
def sfx_gibbon(rng,i):return troop(rng,great(rng,(1.,.93,1.08)[i],(8,4,6)[i]),(220,360,160)[i],(-.5,.5,.1)[i])
@sfx(3,.55,'对岸的应答（3–7 秒，带回声）')
def sfx_gibbon_reply(rng,i):return troop(rng,reply(rng,(.86,.95,.8)[i]),(300,180,460)[i],(.6,-.4,.3)[i])
# ================================================================ 纸
@functools.lru_cache(1)
def fib():
    """纤维断开的瞬态：湿落叶、碎冰脚步里最细的那些碴，提一个八度就是纸"""
    o=[]
    for k in('3-94342-A','4-117630-A','5-263491-A','4-218304-A'):o+=[pk(x,.5) for x in onsets(nr(filt(S(k),1200)),.012,6,.001,.03)]
    return o
def fibre(rng,D,dens,en,lo=1.2,hi=2.6,g=1.):
    """dens(u) 每秒断几根，en(u) 响度"""
    n=N(D);x=np.zeros(n+4000);t=0;Fb=fib()
    while t<D:
        u=t/D;c=sp(Fb[rng.integers(len(Fb))],rng.uniform(lo,hi));k=N(rng.uniform(.0015,.012));c=c[:k]*np.exp(-np.linspace(0,4,len(c[:k])));i=N(t);x[i:i+len(c)]+=c*rng.pareto(2.2)*.25*en(u);t+=rng.exponential(1/max(2,dens(u)))
    return np.clip(x[:n],-1.5,1.5)*g
def sheet(x,q=1.):
    """一张纸板的共振：薄，中频有几个扁的峰"""
    for f,g,w in((420,4,1.6),(980,3,1.8),(1900,3,1.4),(5200,2,1.)):x=peak(x,f,g*q,w)
    return x
@sfx(5,.75,'揭：把上面那层纸从浆糊上揭起来。起头黏一下，然后纤维成片地断，最后离开时空了一下。0.7–1.2 秒')
def sfx_peel(rng,i):
    D=(.72,.86,.98,1.1,1.2)[i];n=N(D);u=np.linspace(0,1,n);dens=lambda v:60+900*np.sin(np.pi*min(1,v*1.05))**1.5*(.6+.4*np.sin(v*D*rng.uniform(17,23)));en=lambda v:(.35+.9*v**.8)*np.clip((1.04-v)*9,0,1)
    x=fibre(rng,D,dens,en,g=1.)+fibre(rng,D,lambda v:.35*dens(v),en,.5,1.1,.8)        # 细纤维 + 粗一点的筋
    k=rng.integers(0,len(S('3-103401-B'))-n*2-9);st=nz(filt(sp(S('3-103401-B')[k:k+2*n+6],2.)[:n],700,7000))*np.sin(np.pi*u**.8)**1.4*(.6+.4*lpnoise(n,22,rng)).clip(.1)      # 黏滑：柜门的裂响提高一个八度，成了一片细密的“嘶啦”
    s0=S('4-251645-A');q=int(rng.choice((2.98,3.86))*SR);ps=nz(sp(s0[q-N(.05):q-N(.05)+int(n*.62)+8],.62)[:n]);ps=filt(ps,240,5200)*(np.sin(np.pi*u**.9)**.8)*(1+.5*lpnoise(n,31,rng)).clip(.15)     # 刨木头的一推：身子
    m=N(.12);t=np.arange(m)/SR;ta=np.zeros(n);ta[:m]=filt(rng.standard_normal(m+300),170,1100)[300:]*np.sin(np.pi*t/.12)**1.5*(1+.8*np.sin(2*np.pi*70*t))                # 起头：浆糊拉了一下
    ar=filt(rng.standard_normal(n),260,1100)*np.clip((u-.4)/.5,0,1)**2*np.clip((1.02-u)*8,0,1)*.10                                     # 纸面兜起一点风
    x=sheet(x*.9+st*.7+ps*.9+ta*.40+ar,.6);y=np.concatenate([x,np.zeros(N(.22))]);m=N(.12);j=n-N(.05);t=np.arange(m)/SR;y[j:j+m]+=(filt(rng.standard_normal(m+300),300,2200)[300:]*np.exp(-t/.022)*np.clip(t/.004,0,1))*.35   # 离开：轻轻弹一下
    y=np.tanh(y*1.3)/1.3;p=np.interp(np.arange(len(y))/len(y),[0,1],[-.35,.35]);return np.stack([y*np.sqrt((1-p)/2),y*np.sqrt((1+p)/2)],1)*1.2
@sfx(4,.65,'落回：松手，纸盖回去。先是风，再一片一片贴实，最后掌根压一下。0.6–0.9 秒')
def sfx_peel_back(rng,i):
    D=(.60,.70,.80,.90)[i];n=N(D);u=np.linspace(0,1,n);w=filt(rng.standard_normal(n),180,1300,1)*np.clip(u/.35,0,1)**1.5*np.exp(-np.clip(u-.4,0,1)*7)*.42;x=w+fibre(rng,D,lambda v:40+330*np.exp(-((v-.5)/.22)**2),lambda v:.25+.5*np.exp(-((v-.5)/.2)**2),.9,1.8,.5)
    for a in np.sort(rng.uniform(.34,.72,rng.integers(5,9))):
        j=int(a*n);m=N(rng.uniform(.03,.07));m=min(m,n-j);t=np.arange(m)/SR;x[j:j+m]+=filt(rng.standard_normal(m),150,rng.uniform(900,2600))*np.exp(-t/.012)*rng.uniform(.25,.7)
    j=int(.72*n);m=min(N(.16),n-j);t=np.arange(m)/SR;x[j:j+m]+=filt(rng.standard_normal(m+400),90,620)[400:]*.8*np.exp(-t/.026)*np.clip(t/.006,0,1)
    y=sheet(np.concatenate([x,np.zeros(N(.12))]),.6);p=np.linspace(.3,-.2,len(y));return np.stack([y*np.sqrt((1-p)/2),y*np.sqrt((1+p)/2)],1)*1.2
@sfx(6,.35,'按住揭时，指尖跟着动，纤维轻响一小下（60–180 毫秒）；拖得越快放得越密',.5)
def sfx_peel_tick(rng,i):
    D=(.06,.08,.10,.12,.15,.18)[i];n=N(D);x=np.zeros(n+4000);Fb=fib()
    for j in range((2,3,3,4,5,6)[i]):c=sp(Fb[rng.integers(len(Fb))],rng.uniform(.9,2.));k=N(rng.uniform(0,D*.7));c=c[:N(.012)]*np.exp(-np.linspace(0,4,len(c[:N(.012)])));x[k:k+len(c)]+=c*rng.uniform(.3,1)*(1 if j else 1.3)
    x[:n]+=filt(rng.standard_normal(n+300),900,4200)[300:]*np.exp(-np.arange(n)/SR/(D*.3))*.05;return sheet(x[:n],.7)
@amb(9,-34,.4,'揭着不放：半空那张纸在颤。按住“揭”时循环')
def amb_peel_hold(n,rng):
    g=pmod(n,16,rng);b=np.zeros((n,2));t=0;Fb=fib()
    while t<n:c=sp(Fb[rng.integers(len(Fb))],rng.uniform(1.,2.2));cadd(b,c,t,rng.uniform(.05,1)**3*.5*(.2+g[int(t)%n]),rng.uniform(-.5,.5));t+=rng.exponential(1/(14+60*g[int(t)%n]**2))*SR
    w=pnoise(n,lambda f:(f/300)/(1+(f/420)**2.4),rng,.5);fl=1+.5*np.sin(2*np.pi*np.round(8.5*n/SR)*np.arange(n)/n+2*g);return b+nz(w)*.35*(.15+.8*g*fl)[:,None]
@sfx(4,.6,'拆开旧纸、展开赦书：脆，折痕一道一道地开')
def sfx_paper_unfold(rng,i):
    D=(1.1,1.4,1.7,.9)[i];n=N(D);x=np.zeros(n+N(.4));T=np.sort(rng.uniform(.03,.85,(3,4,5,2)[i]))
    for a in T:
        d=rng.uniform(.16,.34);y=sheet(fibre(rng,d,lambda v:520*np.exp(-v*3)+40,lambda v:np.exp(-v*2.2)+.1,.8,2.2,.6));j=int(a*n);x[j:j+len(y)]+=y*rng.uniform(.5,1);m=N(.02);t=np.arange(m)/SR
        x[j:j+m]+=(np.sin(2*np.pi*rng.uniform(380,620)*t)*.5+rng.standard_normal(m)*.35)*np.exp(-t/.004)*.55
    u=np.linspace(0,1,len(x));x+=filt(rng.standard_normal(len(x)),250,2200,1)*np.sin(np.pi*u)**2*.07*(1+lpnoise(len(x),9,rng)).clip(0);return x
# ================================================================ 石、土、树、酒
def chip(rng,v=1.):
    n=N(.9);t=np.arange(n)/SR;x=np.zeros(n);a=V(f'Idiophones/Struck Idiophones/Anvil/{["Anvil_Hit1_v1_rr1_Mid.wav","Anvil_Hit2_v1_rr1_Mid.wav","Anvil_Hit3_v1_rr1_Mid.wav"][rng.integers(3)]}').mean(1) if ANV else None
    if a is not None:a=pk(a[np.argmax(abs(a))-60:],1.);a=sp(a,rng.uniform(1.05,1.35))[:n];x[:len(a)]+=a*np.exp(-t[:len(a)]/.045)*.55     # 凿子：短，手攥着，不许它响
    x+=(np.sin(2*np.pi*rng.uniform(190,260)*t)*np.exp(-t/.018)*.5+filt(rng.standard_normal(n),900,5200)*np.exp(-t/.007)*.9+filt(rng.standard_normal(n),250,1300)*np.exp(-t/.02)*.6)*v   # 石头
    C=clicks()
    for _ in range(rng.integers(5,14)):c=sp(C[rng.integers(len(C))],rng.uniform(.8,1.6));j=N(.05+rng.exponential(.16));k=min(len(c),n-j);x[j:j+k]+=c[:max(0,k)]*rng.uniform(.02,.16) if k>0 else 0
    return x
ANV=os.path.exists(f'{VC}/Idiophones/Struck Idiophones/Anvil/Anvil_Hit1_v1_rr1_Mid.wav')
@sfx(6,.65,'凿石一下：铁落在石上，碎屑掉下来，隔着江壁有一点回声')
def sfx_chisel(rng,i):return place(chip(rng,rng.uniform(.8,1.1)),26,rng.uniform(-.1,.1),.09,tail=1.6)
def dirt(rng,D,k,lo=.35,hi=.7):
    n=N(D);x=np.zeros(n+4000);C=clicks()
    for _ in range(k):c=sp(C[rng.integers(len(C))],rng.uniform(lo,hi));j=N(np.clip(rng.gamma(2,.09*D),0,D*.95));x[j:j+len(c)][:]+=filt(c,None,3200,1)*rng.uniform(.1,.7)**1.6
    x=x[:n];s=S('4-117630-A');a=rng.integers(0,len(s)-n);u=np.linspace(0,1,n);return x+filt(s[a:a+n],180,2600,1)*np.sin(np.pi*u**.5)**1.5*.9
def thud(f,tau,D=.4,rng=None):t=np.arange(N(D))/SR;r=rng or np.random.default_rng(1);return .55*np.sin(2*np.pi*(f*t+f*.022*(1-np.exp(-t/.02))+.05*lpnoise(len(t),60,r)))*np.exp(-t/(tau*.45))+filt(r.standard_normal(N(D)+600),55,420)[600:]*np.exp(-t/(tau*.8))*1.1+filt(r.standard_normal(N(D)+600),400,2200)[600:]*np.exp(-t/.009)*.35
def seqm(D,*xs):
    n=N(D);o=np.zeros(n)
    for t,x,g in xs:i=N(t);m=min(len(x),n-i);o[i:i+m]+=x[:m]*g
    return o
@sfx(4,.65,'挖一下土：锹头咬进去，土翻起来落下')
def sfx_dig(rng,i):
    m=N(.18);t=np.arange(m)/SR;bite=filt(rng.standard_normal(m),500,4200)*np.sin(np.pi*t/.18)**1.3*.5;return seqm(1.25,(0,thud(82,.05,.4,rng),.45),(.01,bite,.9),(.03,dirt(rng,.35,30),.8),(.55,dirt(rng,.6,55,.3,.6),.75),(.58,thud(64,.06,.4,rng),.3))
@sfx(2,.65,'埋土：几捧土盖下去，掌根拍实两下')
def sfx_bury(rng,i):return seqm(3.4,(0,dirt(rng,.7,60),.8),(.62,dirt(rng,.7,60),.7),(1.25,dirt(rng,.6,40),.55),(2.05,thud(92,.05,.4,rng),.8),(2.06,dirt(rng,.3,16),.4),(2.6,thud(84,.05,.4,rng),.7),(2.61,dirt(rng,.3,12),.3))
@sfx(1,.65,'种树：放苗、培土、踩实、浇一瓢水，叶子抖一下')
def sfx_plant(rng,i):
    lv=lambda D,g:filt(fibre(rng,D,lambda v:240*np.sin(np.pi*v),lambda v:np.sin(np.pi*v),1.,2.4),2200,None)*g
    w=filt(pour2(rng,'5-214362-A',.6,1.5,.9),180,3400,1);return seqm(6.4,(0,lv(.6,.9),1),(.35,thud(76,.06,.4,rng),.5),(.8,dirt(rng,.7,60),.8),(1.5,dirt(rng,.7,55),.7),(2.3,step_pebble(rng,.4),.5),(2.95,step_pebble(rng,.4),.45),(3.7,w,1.4),(3.9,dirt(rng,1.2,30),.35),(5.35,lv(.8,1.),.8))
def pour2(rng,k,a,D,r=.86,v=1.):
    """倒酒：真的一次倾倒，整体放低一点（陶碗不是玻璃杯），削掉最亮的边"""
    s=nz(sp(filt(nr(S(k),.6),170)[N(a):N(a+D)],r));u=np.linspace(0,1,len(s));return filt(s*np.interp(u,[0,.03,.86,1],[0,1,.9,0]),None,6000,1)*v
@sfx(3,.6,'倒酒进粗陶碗')
def sfx_pour(rng,i):return np.concatenate([pour2(rng,*(('5-214362-A',.42,3.4,.84),('4-180453-A',.02,2.6,.82),('5-205589-A',.55,2.6,.88))[i]),np.zeros(N(.2))])
@sfx(2,.6,'酒坛：坛底落地，酒在里面晃')
def sfx_jar(rng,i):
    n=N(1.6);t=np.arange(n)/SR;f=(168,146)[i];x=sum(a*np.sin(2*np.pi*f*r*t+k)*np.exp(-t/d) for k,(r,a,d) in enumerate(((1,.42,.030),(2.32,.35,.024),(3.9,.25,.015),(5.7,.15,.010))))+filt(rng.standard_normal(n),200,2500)*np.exp(-t/.01)*.6
    s=S('5-241846-A');g=nz(filt(sp(S('5-208810-A')[2000:2000+n],1.)[:n-10],200,1100));m=len(g);u=np.arange(m)/SR;sl=g*np.maximum(0,np.sin(2*np.pi*1.7*u-.6))**2*np.exp(-u/.6);x[:m]+=peak(sl,430,9,3)*.55;return x
@sfx(1,.6,'撬开三十四年的泥封：干泥裂开，布塞子拔出来，“啵”一声')
def sfx_unseal(rng,i):
    t=np.arange(N(.25))/SR;pop=np.sin(2*np.pi*(260+210*t/.05*np.exp(-t/.05))*t)*np.exp(-t/.028)*np.clip(t/.002,0,1);cr=lambda k:dirt(rng,.4,k,.5,1.);return seqm(2.4,(0,thud(120,.03,.3,rng),.35),(0,cr(40),.8),(.5,cr(26),.6),(.55,thud(135,.03,.3,rng),.3),(1.0,filt(rope(rng,.6,.9),300),.55),(1.62,pop,1.1),(1.7,pour2(rng,'4-180453-A',.5,.7),.10))
@sfx(3,.7,'浪头打上船帮')
def sfx_splash(rng,i):
    x=np.zeros((N(2.6),2));S_=slaps()
    for _ in range(9):cadd(x,sp(S_[rng.integers(len(S_))],rng.uniform(.45,1.1)),N(rng.exponential(.10)),rng.uniform(.2,.8),rng.uniform(-.7,.7))
    lap(1,rng) if 0 else None;m=N(1.9);s=S(WAVES[i%3]);g=nz(sp(s[9000:9000+int(m*.8)+9],.8)[:m]);u=np.linspace(0,1,m);cadd(x,filt(g,110,6500)*np.where(u<.06,u/.06,np.exp(-(u-.06)*5)),0,2.2);x[:N(.4),:]+=thud(62,.09,.4,rng)[:,None]*.5
    for _ in range(26):cadd(x,sp(drops()[rng.integers(len(drops()))],rng.uniform(.6,1.5)),N(.3+rng.exponential(.45))%N(2.2),rng.uniform(.03,.2),rng.uniform(-.8,.8))
    return x
@sfx(5,.7,'擦过礁石（没撞上）：水从石头上翻过去，呼地一声从前到后')
def sfx_swish(rng,i):
    D=(.8,1.,1.15,.9,1.3)[i];n=N(D);u=np.linspace(0,1,n);d=1 if i%2 else -1;s=S(WAVES[i%len(WAVES)]);r=1.05;a=rng.integers(0,len(s)-int(n*r)-9);g=nz(sp(s[a:a+int(n*r)+8],r)[:n]);e=np.exp(-((u-.42)/.17)**2)      # 靠近最快、离开稍慢；经过那一刻最亮
    lo=filt(g,160,1400);y=lo*e**.7+(filt(g,160,9000)-lo)*e**1.6*1.4;p=np.clip((u-.42)*3.2,-.9,.9)*d;o=np.zeros((n+N(.5),2));o[:n]=np.stack([y*np.sqrt((1-p)/2),y*np.sqrt((1+p)/2)],1)*1.4
    for _ in range(12):cadd(o,sp(drops()[rng.integers(len(drops()))],rng.uniform(.6,1.4)),N(D*.5+rng.exponential(.12))%N(D),rng.uniform(.03,.1),.6*d)
    cadd(o,sp(slaps()[rng.integers(len(slaps()))],.6),N(D*.38),.22,0);return o
@sfx(3,.8,'撞上、刮过礁石：木头闷响，一路刮过去')
def sfx_rock_scrape(rng,i):
    D=(1.1,1.5,.8)[i];n=N(D);u=np.linspace(0,1,n);s=S('3-103401-D');r=.42;a=rng.integers(0,len(s)//3);g=nz(sp(s[a:a+int(n*r)+8],r)[:n]);x=filt(g,90,1700,1)*np.sin(np.pi*u**.6)**1.2*1.4;return seqm(D+.7,(0,thud(58,.10,.5,rng),1.3),(.02,x,1.),(D*.55,thud(70,.07,.4,rng),.7),(0,creak(rng,.5),.7),(D*.5,creak(rng,.6),.5))
# ================================================================ 村、市、屋里（第一至四、七章也用得上）
def hits(k,gap=.12,ln=.5):return [pk(x,.6) for x in onsets(filt(S(k),60),gap,10,.004,ln)]
def near_air(x,m,wet,D=.7):
    """平地上的远近：空气吸收 + 一点树和墙的散射，不带峡谷回声"""
    x=air(np.asarray(x),m);y=np.concatenate([x,np.zeros(N(D))]);return np.stack([y,y],1)*(1-wet)+oaconvolve(y[:,None],woods(),axes=0)[:len(y)]*wet
@sfx(3,.5,'鸡叫：村口、茶棚的早晨，隔着几户人家')
def sfx_rooster(rng,i):
    k,a,d=(('5-200339-A',1.25,1.95),('5-200334-A',0.,1.95),('5-233160-A',.0,1.85))[i];x=nr(filt(S(k),300));e=np.nonzero(abs(x)>.08*abs(x).max())[0][0];return near_air(fade(x[max(0,e-N(.03)):e+N(d)],.01,.15),(70,110,160)[i],(.3,.4,.5)[i])
@sfx(3,.65,'敲木门三下')
def sfx_knock(rng,i):
    H=hits(('2-118624-A','4-261068-A','5-251426-A')[i])[:3+i];H=[H[j%len(H)] for j in rng.permutation(max(3,len(H)))[:3]];T=((0,.40,.76),(0,.36,.74),(0,.55,.93))[i]
    x=seqm(1.9,*[(t,peak(sp(h,rng.uniform(.80,.86)),210,5,1.2),g) for t,h,g in zip(T,H,(.8,.9,1.))]);return near_air(x,28,.14,.3)
@sfx(3,.6,'远雷：先闷一下，再从天这边滚到那边。6–9 秒',br='80k')
def sfx_thunder(rng,i):
    k,a,r=(('3-144891-A',.6,.8),('4-156993-A',.55,.7),('4-161519-A',1.4,.75))[i];x=filt(sp(S(k)[N(a):],r),None,(420,300,340)[i],1);D=(6.5,8.,7.);n=N(D[i]+1.5);t=np.arange(N(5))/SR;h=rng.standard_normal((len(t),2))*(np.exp(-t/1.1)*(.25+.75*np.clip(lpnoise(len(t),3,rng)*.5+.5,0,1)))[:,None];h[0]=9      # 滚：一声散成一片忽强忽弱的尾
    y=oaconvolve(x[:,None],filt(h,None,260,1),axes=0)[:n];y=filt(y,26);u=np.arange(len(y))/SR;p=np.clip(-.7+u/D[i]*1.3,-.8,.8)*(1 if i%2 else -1);y=y*np.stack([np.sqrt((1-p)/2),np.sqrt((1+p)/2)],1);return fade(y*np.clip(u/.25,0,1)[:,None],0,2.2)
@sfx(2,.65,'重木门推开：门闩一响，门轴慢慢磨，停住时轻轻一顿')
def sfx_creak_gate(rng,i):
    k,a,d,r=(('1-51805-G',.35,2.3,.62),('4-107120-A',.02,1.9,.58))[i];g=fade(sp(filt(S(k),70)[N(a):N(a+d)],r),.12,.35);g=peak(peak(g,190,5,1.),3200,-7,.8);L=len(g)/SR
    return near_air(seqm(L+1.6,(0,sp(hits('4-261068-A')[1],.7),.55),(.16,sp(hits('5-251426-A')[2],.8),.3),(.5,nz(g,.12),1.),(.6+L,thud(74,.07,.5,rng),.6),(.62+L,creak(rng,.5),.12)),30,.18,.5)
@sfx(3,.5,'乌鸦：枯枝上，三两声')
def sfx_crow(rng,i):
    k,a,d=(('4-188287-A',.0,1.75),('4-138344-A',.0,2.3),('1-75162-A',1.0,1.55))[i];x=fade(nr(filt(S(k),350))[N(a):N(a+d)],.01,.12);return near_air(sp(x,(.92,.96,.9)[i]),(60,120,90)[i],(.35,.5,.45)[i])
def cut(rng,v=1.):
    """一刀：先是菜梗断开的脆，紧跟刀落在砧板上"""
    b=sp(hits('4-186518-A')[rng.integers(5)],rng.uniform(1.05,1.25));b=b[:N(.11)]*np.exp(-np.arange(len(b[:N(.11)]))/SR/.028);c=fibre(rng,.05,lambda u:900,lambda u:1-u*.6,.9,1.8);return seqm(.2,(0,filt(c,900),.8*v),(.022,b,.8*v),(.022,thud(170,.018,.12,rng),.25*v))
@sfx(3,.5,'切菜：一小把韭菜在砧板上，五六刀，不匀')
def sfx_chop(rng,i):
    t=0;L=[]
    for j in range((6,5,7)[i]):L.append((t,cut(rng,rng.uniform(.75,1.)),1.));t+=rng.uniform(.15,.21)+(.12 if j==2 else 0)
    return seqm(t+.3,*L)
@sfx(3,.45,'剪韭：雨里弯腰割一把，刀贴着根过去，叶子湿的')
def sfx_cut_chives(rng,i):
    D=.34;x=fibre(rng,D,lambda u:120+1500*np.exp(-((u-.45)/.2)**2),lambda u:.3+np.exp(-((u-.5)/.22)**2),.8,1.7);w=filt(fibre(rng,.5,lambda u:160,lambda u:(1-u)**1.5,.5,1.1),700,None);return seqm(1.3,(0,sheet(filt(x,500),.4),1.),(.30,w,.7),(.36,sp(drops()[rng.integers(len(drops()))],.8),.10),(.52,sp(drops()[rng.integers(len(drops()))],1.1),.07))
def boil(n,rng):
    """药罐：气泡破开的声音是有音高的（越大越低，破时往上一滑），再过一层陶罐的肚子；盖子偶尔被顶一下"""
    b=np.zeros((n,2));act=.45+.55*pmod(n,9,rng)
    for _ in range(int(n/SR*46)):
        i=rng.integers(n);a=act[i]
        if rng.random()>a:continue
        f=np.exp(rng.normal(np.log(520),.42));d=.004+5/f*rng.uniform(.5,1.4);m=N(min(.09,d*6));t=np.arange(m)/SR;cadd(b,np.sin(2*np.pi*(f*t+f*.05*t*t/d*.5)+rng.uniform(0,6))*np.exp(-t/d)*np.clip(t/.0015,0,1),i,.09*(520/f)**.5*rng.pareto(3)*a+.01,rng.uniform(-.3,.3))
    G_=onsets(nr(filt(S('2-122763-A'),150)),.1,9,.005,.25)+onsets(nr(filt(S('2-122763-B'),150)),.1,9,.005,.25)+drops()      # 真的咕嘟与水滴，压低，填在气泡之间
    for _ in range(int(n/SR*7)):
        i=rng.integers(n);cadd(b,filt(pk(sp(G_[rng.integers(len(G_))],rng.uniform(.5,.9)),.5),120,2600),i,.16*act[i]*rng.uniform(.2,1),rng.uniform(-.3,.3))
    b=ceq(b,(330,6,2.),(760,4,2.5),(1500,2,2.));st=pnoise(n,lambda f:np.exp(-(np.log(f/4200)/.6)**2)+.25*np.exp(-(np.log(f/500)/.7)**2),rng,.8);b+=nz(st,.006)*(.5+.8*act)[:,None];t=0
    while t<n:
        for q in range(rng.integers(1,5)):cadd(b,clay(rng,rng.uniform(.8,.95),.4)[:N(.12)],t+q*rng.uniform(.05,.09)*SR,.05*rng.uniform(.4,1),.1)
        t+=rng.exponential(3.)*SR+.5*SR
    return b
def clay(rng,r=1.,soft=1.):
    """粗瓷/陶：几个不成倍数的振动模式，几十毫秒就没了"""
    n=N(.35);t=np.arange(n)/SR;x=sum(a*np.sin(2*np.pi*f*r*rng.uniform(.99,1.01)*t+rng.uniform(0,6))*np.exp(-t/d/soft) for f,a,d in((1310,.5,.050),(2240,1.,.075),(2275,.6,.070),(3690,.7,.045),(5480,.45,.028),(7900,.3,.016),(10400,.15,.010)));return x*.3+filt(rng.standard_normal(n),2500,12000)*np.exp(-t/.0016)*.35
@sfx(4,.5,'碰杯：两只粗瓷杯，口沿一碰，酒晃一下')
def sfx_clink(rng,i):
    a,b=((1.,.88),(.93,1.06),(.82,.95),(1.1,.97))[i];w=filt(sp(S('5-208810-A')[3000:3000+N(.5)],1.),250,1400)*np.exp(-np.arange(N(.5)-10 if 0 else len(sp(S('5-208810-A')[3000:3000+N(.5)],1.)))/SR/.14);x=seqm(1.,(0,clay(rng,a),1.),(.001,clay(rng,b),.8),(rng.uniform(.018,.034),clay(rng,a),.28),(.06,w,.18));return near_air(x,20,.12,.25)
@amb(23,-31,.5,'药罐在小炉上滚：咕嘟，盖子被顶得轻轻一跳。病榻、茶炉旁')
def amb_kettle(n,rng):return boil(n,rng)
@sfx(2,.5,'药罐滚了一会儿（4 秒，单发用）')
def sfx_kettle(rng,i):return fade(boil(N(4.2),rng),.5,.9)
@sfx(4,.45,'毛笔写字：湿毫在纸上走，按下去闷，提起来轻，一个字几笔')
def sfx_brush_write(rng,i):
    t=.02;L=[]
    for j in range((3,4,5,4)[i]):
        D=rng.choice([.14,.22,.36,.5],p=[.3,.3,.25,.15])*rng.uniform(.85,1.15);n=N(D);u=np.linspace(0,1,n);v=np.sin(np.pi*u**.75)**.7*(1+.25*lpnoise(n,14,rng))
        y=filt(rng.standard_normal(n+400),700,3000)[400:]*v*.5+filt(rng.standard_normal(n+400),2600,5600,1)[400:]*v**2*.22;y=sheet(y,.5);y+=filt(fibre(rng,D,lambda q:320,lambda q:np.sin(np.pi*q),1.,2.),1200)[:n]*.35;L+=[(t,y*np.clip(u*n/N(.012),0,1)*np.clip((1-u)*n/N(.03),0,1),rng.uniform(.7,1.)),(t,thud(140,.012,.08,rng),.05)];t+=D+rng.uniform(.10,.26)
    return seqm(t+.3,*L)
@amb(47,-30,.5,'竹林风：叶子细碎地响，竿子互相蹭着“吱——”，偶尔空空一碰')
def amb_bamboo(n,rng):
    b=np.zeros((n,2));gs=np.random.default_rng(71);G=gusts(n,gs,11)
    for j in range(6):
        g=np.roll(G,int(j*.7*SR));f0=rng.uniform(3000,6200);y=nz(pnoise(n,lambda f:np.exp(-(np.log(f/f0)/.42)**2)+.12*np.exp(-(np.log(f/900)/.6)**2),rng,.5));p=rng.uniform(-.9,.9);b+=y*(.03+g**1.6*(.35+1.1*pmod(n,420,rng)**2))[:,None]*np.array([1-p,1+p])*.4      # 比松风亮，也比松风碎
    lf=cfilt(texture(n,[S('5-117773-A')],rng,(.3,.9),4,(1.2,1.7),1.),1500,9000)*(.04+.8*G)[:,None];b+=lf*.35;C=hits('5-251426-A')
    for _ in range(9):
        i=rng.integers(n)
        if G[i]>.12:cadd(b,air(creak(rng,rng.uniform(.8,1.2)),70),i,.10*G[i]**.5,rng.uniform(-.8,.8))
    for _ in range(12):
        i=rng.integers(n)
        if G[i]>.1:
            f=rng.uniform(300,520);t=np.arange(N(.16))/SR;k=(np.sin(2*np.pi*f*t)*np.exp(-t/.022)+.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-t/.010))
            for q in range(rng.integers(1,4)):cadd(b,air(k,60),i+q*rng.uniform(.09,.2)*SR,.09*rng.uniform(.4,1),rng.uniform(-.7,.7))
    return b+cconv(b,woods())*.12
@amb(43,-34,.45,'秋虫：天凉了，叫得慢，稀，隔一阵才接上。秋夜屋外、问月')
def amb_cricket(n,rng):
    b=cfilt(texture(n,[S('4-202749-A')],rng,(1.5,3.5),4,(.62,.7),1.),1800,6000)*.12*(.4+.6*pmod(n,8,rng))[:,None]
    for k,p,r,g,per in(('3-146033-A',-.5,.72,.30,6),('3-134802-A',.6,.66,.20,12),('4-163697-A',.15,.7,.10,15)):
        x=nz(filt(filt(nr(S(k)),2400),2400));t=rng.uniform(0,3)*SR
        while t<n-2*SR:m=min(len(x)-1,N(rng.uniform(1.,2.6)));a=rng.integers(0,len(x)-m);cadd(b,oaconvolve(air(sp(fade(x[a:a+m],.1,.3),r*rng.uniform(.99,1.01)),45)[:,None],woods()*.6,axes=0),t,g*rng.uniform(.4,1),p);t+=m/r+rng.exponential(per*.5)*SR
    return b
@sfx(2,.4,'一只秋虫叫两三声')
def sfx_cricket(rng,i):x=nz(filt(nr(S(('3-146033-A','3-134802-A')[i])),2400));x=filt(x,2400);m=N((2.6,2.2)[i]);return near_air(sp(fade(x[N(.3):N(.3)+m],.08,.4),(.76,.7)[i]),40,.3)
def cicada(rng,D,f=4300.,r=125.):
    """蝉（建模，没有找到可用的 CC0 录音）：鼓膜一秒一百多次地弹，每次激一下腹腔；起音爬上去，末了一截一截掉下来"""
    n=N(D);t=np.arange(n)/SR;u=t/D;rr=r*(1-.35*np.clip((u-.82)/.18,0,1));ph=np.cumsum(rr)/SR;fr=ph%1;pu=np.exp(-fr/rr/.0022)*(.75+.25*(ph.astype(int)%2));z=rng.standard_normal(n);c=filt(z*.5,f*.86,f*1.16)*2+filt(z,f*1.5,f*2.1)*.35;e=np.clip(u/.22,0,1)**1.5*np.clip((1-u)/.12,0,1)*(.8+.2*np.sin(2*np.pi*(2.1*t+1.2*u)));return c*pu*e
@amb(37,-32,.4,'蝉：日头底下，近的一只起头，远处的跟上，一阵一阵')
def amb_cicada(n,rng):
    b=np.zeros((n,2))
    for m,p,f,r,g,k in((35,-.5,4350,128,.6,3),(60,.6,4050,117,.5,3),(120,.1,4600,135,.5,4),(180,-.8,3900,122,.5,4),(200,.8,4450,131,.45,4)):
        for q in range(k):D=rng.uniform(5,8.5);x=nz(cicada(rng,D,f*rng.uniform(.985,1.015),r*rng.uniform(.97,1.03)));cadd(b,oaconvolve(air(x,m)[:,None],woods(),axes=0),(q+rng.uniform(-.2,.2))*n/k+rng.uniform(0,2)*SR,g*(35/m)**.5,p)
    return b
@sfx(1,.4,'一声蝉，起落 5 秒')
def sfx_cicada(rng,i):return near_air(cicada(rng,5.),45,.4)
@amb(41,-29,.55,'檐雨：雨不大，落在瓦上；檐口一滴接一滴，各有各的节拍，打在石阶和小水洼里')
def amb_rain_eave(n,rng):
    b=cfilt(texture(n,[S('3-157149-A'),S('5-202898-A')],rng,(1.5,3.),4,(.85,1.),1.),350,9000)*.30*(.7+.35*pmod(n,8,rng))[:,None];b+=cfilt(texture(n,[S('2-117625-A')],rng,(1.5,3.),4,(.7,.85),1.),120,1200)*.16
    E_=[pk(x,.5) for x in onsets(nr(filt(S('2-81731-A'),500)),.1,9,.004,.18)];W=drops()
    for p,per,g,wet in((-.8,.61,.34,0),(-.45,.93,.5,1),(-.1,.74,.3,0),(.25,1.27,.55,1),(.55,.52,.26,0),(.85,1.05,.38,1)):
        k=int(round(n/SR/per));J=(W if wet else E_);J=[J[j] for j in rng.permutation(len(J))[:4]]
        for j in range(k):
            if rng.random()<.1:continue
            cadd(b,sp(J[rng.integers(4)],(.72 if wet else .85)*rng.uniform(.95,1.05)),(j+rng.normal(0,.05))*n/k,g*rng.uniform(.4,1)*.55,p)
            if wet:cadd(b,thud(230,.008,.06,rng),(j+rng.normal(0,.05))*n/k,.05*g,p)
    return b
@functools.lru_cache(1)
def voices():
    """灯市里的人：拿本项目自己合成的配音当素材（三女三男的参考音，加旧讲解稿），变调变速切成半句，叠几十层就听不出在说什么"""
    import subprocess;o=[];R=os.path.dirname(os.path.abspath(__file__));P=os.path.dirname(os.path.dirname(R))+'/public/assets/audio/'
    for f in sorted(glob.glob(R+'/voices/*.flac'))+sorted(glob.glob(P+'studio/*_zh.mp3'))[:5]:
        x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-t','40','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(np.float64);o.append((filt(x/rms(x)*.1,120),4 if 'flac' in f else 1))
    return o
def walla(n,rng,dens=52):
    b=np.zeros((n,2));X=voices();w=np.array([k for _,k in X],float);w/=w.sum()
    for _ in range(int(n/SR*dens)):
        x=X[rng.choice(len(X),p=w)][0];r=np.exp(rng.uniform(np.log(.8),np.log(1.32)));m=N(rng.uniform(.3,.8));a=rng.integers(0,len(x)-int(m*r)-9);d=np.exp(rng.uniform(np.log(24),np.log(110)));y=sp(x[a:a+int(m*r)+8],r)[:m];cadd(b,air(y*np.hanning(len(y))**.5,d*3),rng.integers(n),(14/d)**.75,rng.uniform(-1,1))
    return b+cconv(b,woods())*.35
@amb(53,-28,.5,'灯市人声：几十个人各说各的，听不清一个字；有人笑，远处有鼓，脚步拖着地过去')
def amb_crowd_lantern(n,rng):
    b=walla(n,rng)*.8;st=[y for k in('3-94342-A','4-117630-A') for y in onsets(nr(filt(S(k),150)),.2,9,.01,.4)]
    for _ in range(int(n/SR*3.2)):cadd(b,air(pk(st[rng.integers(len(st))],.5),120),rng.integers(n),.05*rng.uniform(.3,1),rng.uniform(-1,1))
    for k,p,m in(('1-36164-A',-.6,120),('4-164243-A',.7,200),('1-33658-A',.2,170),('4-181599-A',-.2,220)):
        x=nr(filt(S(k),200));x=nz(x[:N(2.2)]);cadd(b,oaconvolve(air(fade(x,.1,.6),m)[:,None],woods(),axes=0),rng.integers(n),.42*(120/m)**.8,p)
    beat=n/round(n/SR/1.06)
    for j in range(int(round(n/beat))):       # 隔着两条街的鼓：咚、咚咚
        for q,g in((0,1.),(.5,.45),(.75,.6)) if j%2 else ((0,1.),):cadd(b,air(thud(78,.12,.6,rng),260),(j+q)*beat,.10*g,.45)
    return b
@sfx(2,.5,'灯市人声一阵（6 秒，单发用）')
def sfx_crowd_lantern(rng,i):return fade(walla(N(6.),rng),1.2,1.8)
# ================================================================ 输出
def save(x,id,br,sr=44100):
    os.makedirs(V2,exist_ok=True);mp3(x,f'{V2}/{id}.mp3',br,x.ndim<2,sr)
def seed(id,i=0):import zlib;return np.random.default_rng(zlib.crc32(f'{id}/{i}'.encode()))
def build(id):
    M=[]
    if id in AMB:
        f,D,lu,vol,use,br,sr=AMB[id];n=N(D);b=f(n,seed(id));b=cfilt(b,28);b=b*db(lu-lufs(np.concatenate([b,b[:N(1)]])));p=abs(b).max()
        if p>.75:
            y=limit(np.concatenate([b,b,b]),.75)[n:2*n];b=y
        j=abs(b[0]-b[-1]).max()/(abs(np.diff(b,axis=0)).max()+1e-9);save(loopfile(b),id,br,sr);M.append(dict(id=id,file=f'audio/v2/{id}.mp3',use=use,loop=True,loopStart=PRE,loopEnd=round(PRE+n/SR,4),dur=round(n/SR,3),vol=vol,lufs=round(lufs(b),1)));print(id,'%.0fs LUFS %.1f peak %.2f seam %.2f'%(n/SR,lufs(b),abs(b).max(),j),flush=True)
    else:
        f,k,vol,use,p,br=SFX[id];fs=[]
        for i in range(k):
            x=np.asarray(f(seed(id,i),i));x=x*(p/abs(x).max());e=np.nonzero((abs(x) if x.ndim<2 else abs(x).max(1))>.0012)[0];x=fade(x[max(0,e[0]-200):e[-1]+1],.001,min(.06,len(x)/SR*.2));nm=f'{id}_{i+1}' if k>1 else id;save(x,nm,br);fs.append((nm,round(len(x)/SR,2)))
        M.append(dict(id=id,files=[f'audio/v2/{a}.mp3' for a,_ in fs],dur=[d for _,d in fs],use=use,loop=False,vol=vol));print(id,fs,flush=True)
    os.makedirs(OUT+'/meta2',exist_ok=True);json.dump(M[0],open(f'{OUT}/meta2/{id}.json','w'),ensure_ascii=False)
def irs():
    for k,use in(('near','江边、码头、船上：人声、凿石、橹声都过一点（wet 0.06–0.15）'),('far','声源在对岸高处或城头：猿、喊话、鸟（wet 0.3–0.6）'),('fog','雾里：把直达声低通到 1.2k 再过这个（wet 0.4–0.7）')):
        h=gorge(k);h=h/abs(h).max()*.8;h=h[:N({'near':3.6,'far':4.2,'fog':1.6}[k])];h=fade(h,0,.3);save(h,f'ir_{k}','112k');json.dump(dict(id=f'ir_{k}',file=f'audio/v2/ir_{k}.mp3',use=use,loop=False,ir=True,dur=round(len(h)/SR,2),vol=1),open(f'{OUT}/meta2/ir_{k}.json','w'),ensure_ascii=False)
# 各处的底噪配方（id: 音量）。层与层长短互质，叠起来几分钟内不重样；两处之间 1.2 秒等功率过渡
MIX=dict(beach=dict(amb_river_near=.6,amb_river_mid=.6,amb_rapids_far=.4,amb_wind_gorge=.25,amb_birds=.35),pier=dict(amb_river_near=.45,amb_river_mid=.6,amb_boat=.4,amb_rapids_far=.35,amb_birds=.25),rock=dict(amb_river_near=.75,amb_river_mid=.6,amb_rapids_far=.4),
 steps=dict(amb_river_near=.15,amb_river_mid=.45,amb_wind_gorge=.4,amb_pines=.25,amb_birds=.4),tree=dict(amb_pines=.6,amb_wind_gorge=.25,amb_river_mid=.3,amb_birds=.45),tree_none=dict(amb_wind_gorge=.5,amb_river_mid=.3,amb_birds=.3),tea=dict(amb_fire=.35,amb_wind_cloth=.25,amb_river_mid=.3,amb_birds=.3),
 gate=dict(amb_wind_gorge=.6,amb_wind_cloth=.5,amb_river_mid=.2,amb_rapids_far=.25,amb_birds=.2),fog=dict(amb_fog=1.),haul=dict(amb_haul=.75,amb_river_near=.4,amb_river_mid=.6,amb_rapids_near=.25,amb_wind_gorge=.3),
 boat_calm=dict(amb_boat=.6,amb_oar=.6,amb_river_mid=.5,amb_gibbon=.4),boat_rapids=dict(amb_rapids_near=.85,amb_river_mid=.6,amb_boat=.4,amb_gibbon=.55),night=dict(amb_boat=.55,amb_river_mid=.4,amb_night=.7))
def engine_block(L):
    """与 public/assets/audio/manifest.json 同形的三块，可直接 Object.assign 进 audio.man；files 有多条时随机取一条"""
    f=lambda x:dict(file=x['file'],loopStart=x['loopStart'],loopEnd=x['loopEnd'],vol=x['vol']);return dict(sfx={x['id'][4:]:dict(file=x['files'][0],files=x['files'],vol=x['vol']) for x in L if 'files' in x},amb={x['id']:f(x) for x in L if x['id'].startswith('amb_')},ir={x['id']:x['file'] for x in L if x.get('ir')},stems={x['id']:{k:v for k,v in x.items() if k in('stems','loop','loopStart','loopEnd','sections','loops','vol','dur')} for x in L if 'stems' in x})
def manifest():
    L=[json.load(open(f)) for f in sorted(glob.glob(f'{OUT}/meta2/*.json'))];L=[x for x in L if all(os.path.exists(f'{PUB[:-5]}{y}') for y in x.get('files') or x.get('stems_files') or [x['file']])]
    for x in L:x.pop('stems_files',None);o=dict(note='由 tools/audio/env2.py 与 score2.py 生成，不要手改。循环文件用 loopStart/loopEnd（避开 mp3 首尾填充）；files 是随机变体；vol 是建议音量；mix 是各处底噪配方',mix=MIX,engine=engine_block(L),items=L)
    json.dump(o,open(f'{V2}/manifest.json','w'),ensure_ascii=False,indent=1);print('manifest',len(L),'项')
def fetch():
    J=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/cc0_sources.json'));os.makedirs(f'{CC0}/esc',exist_ok=True)
    for k,v in J['esc50'].items():
        p=f'{CC0}/esc/{v["file"]}'
        if not os.path.exists(p):subprocess.run(['curl','-sSf','-o',p,J['esc50_base']+v['file']],check=True)
    print('VCSL 需另外 git clone',J['vcsl'],'到',VC)
if __name__=='__main__':
    A=[a for a in sys.argv[1:] if a[0]!='-']
    if '--fetch' in sys.argv:fetch()
    elif '--manifest' not in sys.argv:
        for a in A or [*AMB,*SFX,'ir']:irs() if a=='ir' else build(a)
    if '--fetch' not in sys.argv:manifest()
