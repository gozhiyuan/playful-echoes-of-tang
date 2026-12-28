"""白帝城一章的配乐，分层输出。usage: score2.py [nishui|shunshui|qing]
乐器是真琴真笛的采样（VCSL，CC0）变形来的：古琴=羊肠弦小竖琴放低、加走手音；筝=越南筝；阮=三弦竖弹琴；箫/笛=次中音、低音竖笛；鼓=真大鼓。
李白主题：八分之六，四句，每句配一句诗（七个音）。头两个音 5,→1（往上一步，像抬脚上船）就是他的记号。
  朝辞白帝彩云间 5,|1·2 3·5|6··5·   千里江陵一日还 3|5·6 1'·6|5··2·
  两岸猿声啼不住 5|1'·2' 3'··|2'1'6 1'·   轻舟已过万重山 5|6·5 3·2|5,··1·"""
import sys
from grain import *
V2=PUB+'/v2';NM=dict(zip('C C# D D# E F F# G G# A A# B'.split(),range(12)))
SET=dict(harp='Chordophones/Composite Chordophones/Folk Harp/*_v{v}_RR1.wav',tranh='Chordophones/Zithers/Dan Tranh/Normal/*_{v}_1.wav',strum='Chordophones/Composite Chordophones/Strumstick/Finger/*vl{v}_rr1.wav',
 ten='Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/Sustain/*Main.wav',tenv='Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/*Main.wav',bass='Aerophones/Edge-blown Aerophones/Baroque Bass Recorder/Sustain/*Main.wav',oca='Aerophones/Edge-blown Aerophones/Ocarina, Typical/Sustains/Sus/*.wav')
@functools.lru_cache(40)
def bank(k,v=''):
    o={}
    for p in glob.glob(f'{VC}/'+SET[k].format(v=v).replace('[','[[]')):
        m=re.search(r'([A-Ga-g]#?)(\d)(?=[_.])',os.path.basename(p));o[12*(int(m[2])+2)+NM[m[1].upper()]]=os.path.relpath(p,VC)      # 库里标的 C3 是中央 C
    return o
@functools.lru_cache(300)
def raw(rel):
    x=V(rel).mean(1);t=np.argmax(abs(x)>.02*abs(x).max());x=x[max(0,t-int(.002*SR)):];return x/ (np.sqrt((x[:int(.6*SR)]**2).mean())+1e-9)*.1
@functools.lru_cache(300)
def tune(rel,q):
    """个别采样本身没调准（越南筝的 C# 高了六十来分）：量一下，按真实音高算"""
    from kokoro import f0
    x=raw(rel)[int(.25*SR):int(1.1*SR)];f=f0(x/abs(x).max()*.5,SR,50,1800);f=f[f>0]
    if len(f)<8:return q
    d=69+12*np.log2(np.median(f)/440)-q;d-=12*round(d/12);return q+d if abs(d)<.9 else q
def near(k,m,v='',lean=0):b=bank(k,v);q=min(b,key=lambda a:abs(a-m-lean));return raw(b[q]),tune(b[q],q)
def rs(x,rate):
    """按逐点速率读采样（用来做吟、猱、绰、注和滑音）"""
    p=np.cumsum(rate)-rate[0];p=p[p<len(x)-2];i=p.astype(int);f=p-i;return x[i]*(1-f)+x[i+1]*f
def qin(m,d,v,o,rng):
    x,q=near('harp',m,3 if v>.62 else 2,1);n=int(min(max(d*1.5,2.6)+1.2,9)*SR);t=np.arange(n)/SR;b=bend_of(o,d,rng);p=(m-q)+(b(t) if b else 0)*np.ones(n)
    y=rs(x,2**(p/12));k=len(y);t=t[:k];y=filt(y,55,700+5200*v**1.6,1);y=peak(peak(y,190,3,1.),1500,-2,.8);at=int(.004*SR);y[:at]*=np.linspace(0,1,at)
    if b is not None:sl=np.minimum(uniform_filter1d(abs(np.gradient(p[:k]))*SR,500),12)/12;y+=filt(rng.standard_normal(k),600,2400)*sl*.012*np.exp(-t/1.4)       # 走手音
    y[:int(.03*SR)]+=(filt(rng.standard_normal(int(.03*SR)),250,1600)*np.exp(-np.arange(int(.03*SR))/SR/.006))*.05*v;return fade(y*np.exp(-np.maximum(t-d*1.4,0)/1.2),0,.3)*(.3+.9*v)
def harm(m,d,v,o,rng):
    y=pluck('guqin',m,None,v,None,True).astype(float);x,q=near('harp',m,2);z=rs(x,np.full(int(.12*SR),2**((m-q)/12)));y[:len(z)]+=filt(z,900,None,1)*np.linspace(1,0,len(z))*.35;return y*.75
def zheng(m,d,v,o,rng):
    x,q=near('tranh',m,'ff' if v>.8 else 'f' if v>.5 else 'mf');n=int(min(max(d*2,1.2)+1,5)*SR);t=np.arange(n)/SR;b=bend_of(o,d,rng);y=rs(x,2**(((m-q)+(b(t) if b else 0)*np.ones(n))/12));t=t[:len(y)]
    return fade(filt(y,110,2600+9000*v,1)*np.exp(-np.maximum(t-d*2,0)/.5),0,.15)*(.25+.9*v)
def ruan(m,d,v,o,rng):
    x,q=near('strum',m,3 if v>.7 else 2 if v>.4 else 1);n=int(min(d*1.2+.5,4)*SR);t=np.arange(n)/SR;y=rs(x,np.full(n,2**((m-q)/12)));t=t[:len(y)];y=peak(filt(y,70,1500+4000*v,1),260,3,1.);return fade(y*np.exp(-np.maximum(t-d,0)/.18),0,.1)*(.3+.85*v)
PL=dict(qin=qin,harm=harm,zheng=zheng,ruan=ruan)
def blow(kind,ph,rng,br=.02,lp=4200,vd=.16):
    """一口气吹一串音：后一个音从采样中段接上，音高滑过去"""
    end=max(t+d for t,d,*_ in ph);n=int((end+.5)*SR);y=np.zeros(n);am=np.zeros(n)
    for j,(t0,d,m,v,o) in enumerate(ph):
        x,q=near(kind,m);last=j==len(ph)-1;L=int((d+(.35 if last else .09))*SR);t=np.arange(L)/SR;pr=ph[j-1][2] if j else m-.6*(1 if '/' not in o else 3)
        p=(m-q)+(pr-m)*np.exp(-t/(.035 if '/' not in o else .11))*(1 if j or '/' in o else .6)+vd*np.clip((t-.35)/.6,0,1)*(1.7 if '~' in o else 1)*(d>.5)*np.sin(2*np.pi*(4.7+.25*lpnoise(L,1.5,rng))*t)+.03*lpnoise(L,4,rng)
        s=x if j==0 else x[int(.30*SR):];need=int(L*2**((m-q+1)/12))+8
        while len(s)<need:k=int(.4*SR);w=np.linspace(0,1,k);a=s[-int(1.6*SR):];s=np.concatenate([s[:-k],s[-k:]*(1-w)+a[:k]*w,a[k:]])       # 不够长就把尾段叠一遍
        z=rs(s,2**(p/12))[:L];L=len(z);u=np.linspace(0,1,L);e=(1-.2*min(1,d/1.6))+.26*np.sin(np.pi*u**.8)
        if '<' in o:e=.4+.8*u
        if '>' in o:e=1.1-.75*u
        c=int((.05 if j else .07)*SR);w=np.ones(L);w[:c]=np.sin(np.linspace(0,np.pi/2,c));r=int((.32 if last else .08)*SR);r=min(r,L//2);w[-r:]*=np.cos(np.linspace(0,np.pi/2,r))**(1.6 if last else 1);i=int(t0*SR);z=z*e*w*v;y[i:i+L]+=z[:n-i];am[i:i+L]+=(e*w*v)[:n-i]
    N_=rng.standard_normal(n);return filt(y,150,lp,1)+(filt(N_,900,4200)*br+filt(N_,2500,7500)*br*.4)*am*(1+.3*lpnoise(n,9,rng))
class Score:
    def __init__(s,dur,seed,tail=7.,loop=True):s.dur=dur;s.n=int((dur+tail)*SR);s.tr={};s.rng=np.random.default_rng(seed);s.loop=loop
    def add(s,tr,x,t,g=1.,pan=0.):
        b=s.tr.setdefault(tr,np.zeros((s.n,2)));i=int(t*SR)
        if i<0:x=x[-i:];i=0
        m=min(len(x),s.n-i)
        if m<=0:return
        if x.ndim<2:th=(pan+1)*np.pi/4;x=np.stack([x*np.cos(th),x*np.sin(th)],1)*1.414
        b[i:i+m]+=x[:m]*g
    def pl(s,tr,kind,notes,t0,q,key,v=.6,g=1.,pan=0.,hum=.010,dyn=None):
        ev,B=parse(notes,key)
        for b,d,m,o in ev:
            vv=np.clip(v*(1.2 if '!' in o else 1)*s.rng.uniform(.92,1.06)*(dyn(b/B) if dyn else 1),.05,1);k='harm' if '^' in o else kind;t=t0+b*q+s.rng.normal(0,hum)
            if 'o' in o:s.add(tr,PL[kind](m-12,d*q,vv*.8,'',s.rng),t-.02,g*.8,pan)
            s.add(tr,PL[k](m,d*q,vv,o,s.rng),t,g,pan)
        return t0+B*q
    def wd(s,tr,kind,notes,t0,q,key,v=.6,g=1.,pan=0.,**kw):
        ev,B=parse(notes,key);ph=[]
        def fl():
            if ph:a=ph[0][0];s.add(tr,blow(kind,[(x[0]-a,)+x[1:] for x in ph],s.rng,**kw),a,g,pan);ph.clear()
        for b,d,m,o in ev:
            t=t0+b*q
            if ph and t-(ph[-1][0]+ph[-1][1])>.06:fl()
            ph.append((t,d*q,m,v*(1.15 if '!' in o else 1)*s.rng.uniform(.95,1.04),o))
            if ';' in o:ph[-1]=(t,d*q*.86)+ph[-1][2:];fl()
        fl();return t0+B*q
    def drum(s,tr,k,t,v=.5,g=1.,pan=0.,p=1.):
        f,lp={'da':('Bass Drum 1/BDrumNew_hit_v%d_rr%d_Sum.wav'%((2,3,5,7)[int(np.clip(v*4,0,3))],s.rng.integers(1,3)),900+3500*v),'gu':('Frame Drum/HDrumL_Hit_v%d_rr%d_Sum.wav'%((2,3)[v>.5],s.rng.integers(1,3)),1200+5000*v),'men':('Frame Drum/HDrumL_HitMuted_v%d_rr%d_Sum.wav'%((2,3)[v>.5],s.rng.integers(1,3)),1000+4000*v),'xiao':('Frame Drum/HDrumS_HitMuted_v%d_rr%d_Sum.wav'%((2,3)[v>.5],s.rng.integers(1,3)),1500+6000*v)}[k]
        x=V('Membranophones/Struck Membranophones/'+f);x=x.mean(1);x=pk(x,1.);x=sp(x,p*s.rng.uniform(.985,1.015));x=x[:int(3*SR)];s.add(tr,fade(filt(x,32,lp,1),0,.2)*(.12+.88*v**1.3)*.5,t+s.rng.normal(0,.004),g,pan)
    def pad(s,tr,ms,t,d,g=.2,a=2.,r=3.,kind='bass'):
        """几支低音竖笛轮流换气，凑成一片会呼吸的底"""
        for m in ms:
            for j in range(3):
                x,q=near(kind,m);n=int((d+r)*SR);p=np.full(n,2**((m-q+(j-1)*.07)/12))*(1+.0016*lpnoise(n,.5,s.rng));st=x[int(.4*SR):]
                while len(st)<n*1.2*max(1,p.max()):k=int(.6*SR);w=np.linspace(0,1,k);z=x[int((.5+.3*s.rng.random())*SR):-int(.5*SR)];st=np.concatenate([st[:-k],st[-k:]*(1-w)+z[:k]*w,z[k:]])
                y=rs(st,p)[:n];tt=np.arange(len(y))/SR;e=np.sin(np.pi/2*np.clip(tt/a,0,1))**2*np.where(tt>d,np.cos(np.pi/2*np.clip((tt-d)/r,0,1))**2,1)*(1+.18*lpnoise(len(y),.35,s.rng));s.add(tr,filt(y,45,1500,1)*e,t,g/len(ms)**.5/1.7,(j-1)*.6)
    def out(s,name,fx,lu,br='72k',extra=None):
        """fx: 声部 -> (音量, 混响, 空间)。各层分开导出，加起来就是全曲；总响度统一定标"""
        H={'hall':ir('hall').astype(float),'gorge':gorge()};S_={};n=int(s.dur*SR)
        for k,x in s.tr.items():
            g,rev,spc=fx[k];y=x*g+oaconvolve(filt(x*g,140,None,1),H[spc],axes=0)[:s.n]*rev*(.55 if spc=='hall' else .30);S_[k]=wrap(y,s.dur) if s.loop else y
        T=sum(S_.values());g=db(lu-lufs(T));P=abs(T*g).max();print(name,'%.1fs LUFS %.1f 总峰值 %.2f'%(s.dur,lu,P),flush=True);L=[]
        if P>.95:g*=.95/P
        os.makedirs(V2,exist_ok=True)
        for k,y in S_.items():
            y=np.clip(y*g,-.98,.98);f=f'mus_{name}_{k}';y=loopfile(y) if s.loop else fade(y,0,.5);mp3(y,f'{V2}/{f}.mp3',br);L.append(f);print('  ',k,'LUFS %.1f peak %.2f'%(lufs(y),abs(y).max()),flush=True)
        os.makedirs(OUT+'/v2mix',exist_ok=True);sf.write(f'{OUT}/v2mix/{name}.wav',(T*g).astype(np.float32),SR)
        M=dict(id='mus_'+name,loop=s.loop,dur=round(s.dur,3),stems={k:f'audio/v2/mus_{name}_{k}.mp3' for k in S_},stems_files=[f'audio/v2/{f}.mp3' for f in L],vol=.8,lufs=lu,**(dict(loopStart=PRE,loopEnd=round(PRE+s.dur,4)) if s.loop else {}),**(extra or {}))
        os.makedirs(OUT+'/meta2',exist_ok=True);json.dump(M,open(f'{OUT}/meta2/mus_{name}.json','w'),ensure_ascii=False)
A_="5,:1 1:2 2:1 3:2 5:1 6:3 5~:2";B_="3:1 5:2 6:1 1':2 6:1 5:3 2~:2";C_="5:1 1':2 2':1 3'/~:3 2':1 1':1 6:1 1'~:2";D_="5:1 6:2 5:1 3:2 2:1 5,:3 1~:2"
TH=[A_,B_,C_,D_];HM=["1 3 5","6 1 3","1 3 5","5 2 5","4 6 1","6 1 3","4 6 1","5 2 5"]
from themes import chord,bass
def nishui():
    """逆水：一步两秒。主题只起得了头，每次多走一个音，又退回来。底下压的是 6,（羽），所以同样的音听着是苦的"""
    k=50;s=Score(64,725)
    for t,ms in((0,[35,42,47]),(16,[35,42,50]),(32,[31,43,50]),(48,[35,42,49])):s.pad('base',[m+12 if m<36 else m for m in ms],t,15,.34,4,5);s.add('base',pad(ms[0],15,'warm',4,4,s.rng),t,.55)
    for i in range(32):
        t=i*2.;h=(.40,.30,.36,.27)[i%4]*(1 if i%16 else 1.35);s.drum('drum','da',t+.05,h,.9,0,.86)
        if i%2:s.drum('drum','men',t+1.36,.22,.5,.2,.8)
        if i%16==15:s.drum('drum','da',t+1.5,.22,.7,0,.86)
    for t,n in((0,"5,/:3.4 1~:5"),(9.8,"5,:2.6 1:1.6 2~:3.6"),(18.2,"1\\:2.2 5,o~:5.5"),(28,"5,:2 1:1.4 2:1 3~~:4.2"),(37,"2:1.6 1:1.8 6,o~:5"),(46,"5,/:3 1~:3.6"),(53,"1:1.3 6,:1.5 5,o~:6")):s.pl('qin','qin',n,t,1.,k,.58,1.,-.08,.03)
    s.pl('qin','qin',"6,,:4",44.2,1.,k,.4,.9,-.1)
    for t,n in((14,"5,</:2.4 1~>:6"),(33,"3/~:4.4 2:1.6 1~>:4.4"),(48.5,"5,:2 1:1.4 2:1.4 1~>:6")):s.wd('xiao','ten',n,t,1.,k+12,.42,.8,.25,br=.05,lp=2600)
    for i in range(32):    # 缆绳：同一个低音，隔步加重
        t=i*2.;c=i%8;v=.22+.05*c;s.pl('rope','ruan',"6,,!:.9 6,,:.55 3,:.55",t+.06,1.,k,v,.8,.12)
        if c>4:s.pl('rope','ruan',"6,,:.33 6,,:.33 6,,:.34",t+1.,1.,k,v*.6,.6,-.12)
    s.out('nishui',dict(base=(1.2,.5,'hall'),drum=(4.2,.35,'gorge'),qin=(1.2,.55,'hall'),xiao=(1.9,1.1,'gorge'),rope=(.75,.25,'hall')),-23,extra=dict(use='逆水三天。base 常开；drum 与 amb_haul 同拍（一步 2 秒）；玩家按住拉纤时淡入 rope，松手淡出；qin 从第二天起；xiao 只在第三天',beat=2.0))
def shunshui():
    """顺水：四句唱全了。一段比一段快，层层加，然后一层层撤，剩一根弦"""
    k=62;t=0.;sec=[];P=[('推开',4,56),('一',8,66),('二',8,76),('三',8,88),('三又',8,92),('四',8,102),('四又',8,108),('撤',8,112)];s=Score(140,759,6.,False);rng=s.rng
    for nm,bars,bpm in P:
        e=60/bpm/3;bar=6*e;sec.append(dict(name=nm,start=round(t,3),bpm=bpm,bars=bars));ln=bars*bar
        for j in range(bars//2):
            tb=t+j*2*bar;p=tb-e;th=TH[j%4];c1,c2=HM[(j%4)*2:(j%4)*2+2]
            def ar(c,t0,g,v,lo,pat,w,tr='zheng',kd='zheng'):
                c=sorted(chord(c,k,lo));c=c+[x+12 for x in c]
                for i,z in enumerate(pat):
                    if z!='-':s.add(tr,PL[kd](c[int(z)],w,v*(1.15 if i%(len(pat)//2)==0 else .85)*rng.uniform(.9,1.05),'',rng),t0+i*w+rng.normal(0,.005),g,.35*np.sin(i*.9+t0))
            if nm=='推开':
                if j==0:
                    s.pl('qin','qin',"5,,:6 1,~:6",tb,e,k,.6,1.,-.1)
                    for i,m in enumerate((50,57,62,64,66,69,74,76)):s.add('zheng',zheng(m,.8,.30+.03*i,'',rng),tb+7*e+i*e*.62,.5,-.4+.1*i)
                else:s.pl('qin','qin',"5,,:3 1,:2 5,/:3 1~:3",tb,e,k,.62,1.,-.1)
                s.pad('pad',[50,57],tb,2*bar,.13,1.,1.5);continue
            if nm=='一':
                s.pl('qin','qin',th,p,e,k-12,.66,1.15,-.1)
                for c,q0 in((c1,tb),(c2,tb+bar)):b=bass(c[0],k,38);s.add('ruan',ruan(b,3*e,.42,'',rng),q0,.7,.15);s.add('ruan',ruan(b+12,2*e,.3,'',rng),q0+3*e,.55,.15);ar(c,q0,.34,.32,62,'0-12-1',e)
                if j>1:s.drum('drum','men',tb,.3,.6);s.drum('drum','men',tb+bar,.25,.6)
            if nm=='二':
                s.wd('lead','ten',th,p,e,k,.62,1.,.12,br=.035,lp=4500);s.pad('pad',[x for x in chord(c1,k,50)][:2],tb,bar,.10,.4,.8);s.pad('pad',[x for x in chord(c2,k,50)][:2],tb+bar,bar,.10,.4,.8)
                for c,q0 in((c1,tb),(c2,tb+bar)):
                    ar(c,q0,.40,.42,57,'012321',e);b=bass(c[0],k,38)
                    for i,v in((0,.55),(3,.42),(5,.3)):s.add('ruan',ruan(b+(12 if i==5 else 0),1.6*e,v,'',rng),q0+i*e,.75,.15)
                    s.drum('drum','gu',q0,.42,.6);s.drum('drum','xiao',q0+3*e,.3,.5,.25);s.drum('drum','xiao',q0+5*e,.22,.5,.25)
            if nm[0] in'三四撤':
                hot=nm[0]=='四';off=nm=='撤'
                if not(off and j>=1):
                    s.wd('lead','tenv' if not hot else 'ten',th,p,e,k+(12 if hot and j%4!=2 else 0),.70+.08*hot,1. if not hot else .72,.12,br=.03,lp=6500)
                    if hot:s.wd('lead','ten',th,p,e,k,.55,.6,-.15,br=.03,lp=4200)
                if nm=='三又' or nm=='四又':     # 后一岸接前一岸的话：晚一小节
                    s.pl('qin','qin',th,p+bar,e,k-12,.72,.8,-.3)
                elif nm=='三':s.pl('qin','qin',th,p,e,k-12,.7,.85,-.2)
                for c,q0,h in((c1,tb,0),(c2,tb+bar,1)):
                    pt='0123'*0+('012343210123' if not hot else '024543420243');g=.36+.06*hot
                    if not(off and j>=3):ar(c,q0,g,.45+.08*hot,57,pt,e/2)
                    b=bass(c[0],k,38)
                    if not(off and j>=2):
                        for i,v in((0,.72),(2,.4),(3,.6),(5,.42)):s.add('ruan',ruan(b+(12 if i in(2,5) else 0),1.1*e,v,'',rng),q0+i*e,.85,.15)
                    if not off:
                        s.pad('pad',[x for x in chord(c,k,50)][:3],q0,bar,.12+.04*hot,.25,.5)
                        s.drum('drum','da',q0,.40+.10*hot,.5,0,1.06);s.drum('drum','gu',q0+3*e,.45+.1*hot,.55,.1)
                        for i in(1,2,4,5):s.drum('drum','xiao',q0+i*e,(.2,.34)[i in(2,5)]+.06*hot,.5,.3 if i%2 else -.25)
                        if h and j%4==3:
                            for i in range(6):s.drum('drum','gu',q0+3*e+i*e/2,.3+.08*i,.5,-.1)
                    elif j==0:s.drum('drum','gu',q0,.45,.55);s.drum('drum','xiao',q0+3*e,.25,.45,.25)
        t+=ln
    # 一根弦：先还跟着船速，后来自己慢下来，最后两个音是“抬脚”那一步，落在泛音上
    sec.append(dict(name='一根弦',start=round(t,3),bpm=112,bars=0));e=60/112/3
    c=sorted(chord("1 3 5",k,57));c+= [x+12 for x in c]
    tt=t-2*bar;sec[-1]['start']=round(tt,3);seq='012343210123';w=e/2;i=0;      # 接住“撤”的最后两小节，别断
    while w<.42:
        s.add('solo',zheng(c[int(seq[i%12])] if i<20 else 74 if i%2==0 else 69,max(w*1.4,.5),max(.18,.46-.011*i),'',rng),tt,.55,0);tt+=w;w*=1.035 if i<20 else 1.085;i+=1
    ev,B=parse("5:1 6:2 5:1 3:2 2~:3",k);q=.46
    for b,d,m,o in ev:s.add('solo',zheng(m,d*q*1.3,.42,o,rng),tt+.5+b*q*(1+.035*b),.85,0)
    te=tt+.5+B*q*1.33;s.add('solo',qin(57,3,.42,'',rng),te,1.0,0);s.add('solo',harm(74,6,.5,'',rng),te+2.1,1.1,0);end=te+2.1+7;s.n=int(end*SR);s.dur=end
    for a in s.tr:s.tr[a]=s.tr[a][:s.n] if len(s.tr[a])>=s.n else np.pad(s.tr[a],((0,s.n-len(s.tr[a])),(0,0)))
    s.out('shunshui',dict(qin=(.72,.4,'hall'),zheng=(1.75,.35,'hall'),ruan=(.72,.18,'hall'),lead=(1.25,.55,'hall'),drum=(3.4,.22,'hall'),pad=(3.2,.4,'hall'),solo=(1.5,.8,'hall')),-18,extra=dict(use='顺水一日。同一条时间线，各层同时起播；撞礁时把 lead、drum 压 0.6 秒；最后 solo 单独留下。玩得慢就在 loops 里的段落上回绕（小节线处 0.12 秒交叉）',sections=sec,loops=['二','三','三又','四','四又']))
def qing():
    """探索层：同一副和声两张皮。now=759（低琴、远处一支埙样的陶笛），then=725（筝、竖笛，亮）。揭的时候两层互相淡"""
    k=50;s=Score(72,34);CH=["1 5 3","6 3 1","4 1 6","5 2 5","1 5 3","6 1 3","2 6 4","5 2 5"]
    for i,c in enumerate(CH):
        t=i*9.;b=bass(c[0],k,38);s.pad('base',[b,b+7 if c[0] not in'36' else b+7],t,8,.20,3,4);s.add('base',pad(b+24,8,'glass',3,4,s.rng),t,.30)
        s.pl('base','qin',{0:"5,^:1 1'^:4",2:"1^:5",4:"5^:1 1'^:4",6:"6,^:1 4^:4"}.get(i,"r:1"),t+1.2,1.,k+12,.36,.8,-.15,.03)
    for t,n in((2.6,"5,/:2 1~:4.5"),(13,"3\\:1.4 2:1 1~:4"),(22,"6,o~:5"),(38.5,"5,:1.6 1:1.2 2:1 3~~:4"),(49,"1:1.2 6,o~:5"),(60,"2:1.4 1:1 5,o~:6")):s.pl('now','qin',n,t,1.,k,.46,1.,-.12,.03)
    for t,n in((29,"3/:1.4 2:.9 1~>:4"),(66,"5,:1.2 1~>:3.6")):s.wd('now','oca',n,t,1.,k+12,.34,.7,.35,br=.06,lp=2200)
    e=.36
    for t,n in((2.6,A_),(20.5,B_),(38.5,A_),(47.4,D_)):s.pl('then','zheng',n,t-e,e,k+12,.42,.8,.1,.015)
    for t,n in((11.8,"5:1 1':2 2':1 3'/~:5"),(30,C_),(57,"5:1 6:2 5:1 3:2 5~:5")):s.wd('then','ten',n,t-e,e,k+12,.40,.55,-.2,br=.04,lp=4200)
    for i,c in enumerate(CH):
        cc=sorted(chord(c,k,57));cc+=[x+12 for x in cc]
        for j,z in enumerate('0-2-3-4---'):
            if z!='-' and i not in(3,7):s.add('then',zheng(cc[int(z)],1.2,.24,'',s.rng),i*9+4.6+j*.36,.4,.3)
    s.out('qing',dict(base=(1.,.6,'hall'),now=(1.1,.8,'gorge'),then=(1.45,.5,'hall')),-26,extra=dict(use='自由探索。base 常开；now 与 then 随“揭”的开合互相淡（等功率）；进雾只留 base'))
if __name__=='__main__':
    import env2
    for a in sys.argv[1:] or ['nishui','shunshui','qing']:globals()[a]()
    env2.manifest()
