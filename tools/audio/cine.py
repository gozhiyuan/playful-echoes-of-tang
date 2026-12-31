"""Scores for the eight poem-films. usage: cine.py [ids]   The TIMELINE IS FROZEN: animation is drawn to it."""
import sys,json
from lib import *
from env import *
from themes import *
W=lambda t:t
def bedenv(*pts):
    a,b=zip(*pts);return lambda t:np.interp(t,a,b)
def c0_open():
    m=Mix(34,10);r=m.rng
    m.add('env',windbed(34,r,300,.4,.12)*bedenv((0,0),(2,.5),(13,.45),(22,1.0),(23.6,.0),(34,0))(np.arange(34*SR)/SR)[:,None],0,.7)
    # snow-lit room: one lamp, two or three notes of a tune not yet known
    m.pl('soft',"6,^:2 3^:4",1.6,1.05,62,.45,.55,-.2)
    m.cue('peel',4.6)
    m.add('foley',paper(1.3,r,26,.55),4.6,1,-.15);m.add('foley',paper(2.1,r,60,.8,lambda u:u**.5*(1-u)**.3),6.2,1,.1);m.add('foley',paper(.7,r,16,.5),8.7,1,.2)
    m.ch([50,57],3.5,8,'glass',.16,3,3);m.ch([38],8.,5,'warm',.25,3,2)
    m.cue('drop',11.0)
    m.add('foley2',droplet(620,r,.075,.9,.75),11.0,1.);m.add('foley2',droplet(1180,r,.03,.5,.25),11.16,1.,.3);m.add('foley2',droplet(410,r,.11,.5,.35),12.35,1.,-.3)
    m.pl('guqin',"6,^:1.2 3^:1.4 2^:.6",11.35,.62,62,.6,.8)
    m.cue('fall',14.2)
    m.add('rise',riser(9.3,r),14.2,1.5)
    for i,t in enumerate(np.cumsum(np.r_[14.2,np.geomspace(1.15,.24,17)])[:-1]):
        if t<23.3:m.hit('dagu',t,.35+.035*i,.75,0,1)
    m.add('foley',paper(8.,r,260,.55,lambda u:u**1.6),15.2,1.)
    u=[62,64,66,69,71,74,76,78,81,83,86,88]
    for j in range(44):
        t=16+7.4*(j/44)**.62;m.add('zheng',pluck('zheng',u[(j*1)%12],2.,.35+.5*j/44),t,.25+.5*j/44,np.sin(j*.7)*.6)
    m.ch([38,45,50,57],17,6.45,'str',.55,5,.12);m.ch([62,69,74],19.5,3.95,'choir',.5,3.5,.12)
    m.gate=[(0,1),(23.5,1),(23.62,0),(24.36,0),(24.39,1),(34,1)]
    m.cue('land',24.4)
    m.add('foley',splash(r,.9),24.4,.8);m.hit('dagu',24.4,.8,.8)
    m.add('env',stream(10,r,24)*bedenv((0,0),(.8,1),(7.5,1),(9.6,0))(np.arange(10*SR)/SR)[:,None],24.4,1.6)
    m.add('birds',birds(9,r,.75,1.3),25.2)
    m.ch([50,57,62,66],25.,5.8,'str',.42,1.6,3);m.ch([74,78],25.6,5,'glass',.12,2,3)
    m.wd('dizi',"6,/:1 3~:2 5:.5 6~>:3",26.2,.85,74,.42,.42,.25)
    m.pl('guqin',"1^:1 5^:1 3^:2",29.2,.8,62,.55,.6,-.2)
    m.set('env',1,.12,'valley');m.set('foley',.55,.22,'room');m.set('foley2',.8,1.3,'temple');m.set('rise',.8,.25);m.set('zheng',.5,.5);m.set('perc',.9,.3);m.set('soft',.9,.8);m.set('guqin',.9,.7);m.set('dizi',.6,.9,'valley');m.set('birds',1,.8,'valley');m.set('pad',1,.3)
    return m,-19
def c1_lushan():
    K='c1_lushan';m=Mix(48,11);r=m.rng;k=62
    L=[8.2,12.7,17.2,24.7]
    e=bedenv((0,0),(3,.22),(8,.25),(17,.42),(20.2,.75),(23.0,1.5),(23.2,1.45),(23.32,0),(28.65,0),(28.72,2.0),(33,1.7),(38,.8),(44,.3),(47.5,0))
    m.add('env',water(48,r,.9,1.)*e(np.arange(48*SR)/SR)[:,None],0,1.)
    m.add('birds',birds(16,r,.35,1.,True),.5)
    m.pl('guqin',"1^:1.5 5^:.5 3'^:2",1.2,.95,k,.6,.9,-.15)
    m.wd('xiao',"5,/:.5 1:.5 2:.5 3:.5 5~:2.6",3.6,.86,k+5,.5,.6,.2)
    m.ch([38,45,50],2.,14.6,'warm',.42,4,4);m.ch([62,66,69],9,8,'glass',.12,3,3)
    for i,t in enumerate(L[:3]):
        m.voice(K,i,t)
    m.pl('zheng',"1:.5 3:.5 5:.5 1':.5 3':1",11.5,.32,k,.42,.5,.3);m.pl('zheng',"6,:.5 1:.5 3:.5 6:.5 1':1",15.9,.32,k,.46,.5,.3)
    m.ch([43,50,55,59],16.8,6.2,'str',.6,4.5,.15);m.ch([67,71,74],19,4.1,'str',.4,3.5,.12);m.ch([62,66,69,74],20.5,2.6,'choir',.5,2.3,.12)
    m.add('rise',riser(3.0,r),20.2,1.1)
    for i in range(12):m.hit('dagu',20.3+2.8*(i/12)**.75,.25+.045*i,.55)
    m.cue('silence',23.2);m.free.add('foley2');m.gate=[(0,1),(23.18,1),(23.34,0),(28.66,0),(28.69,1),(48,1)]
    m.add('foley2',droplet(900,r,.05,.6,.22),23.95,1.)
    end=m.voice(K,3,L[3],1.08)
    m.cue('burst',28.7);B=28.7;s=2.5/4            # bar 2.5s
    for t,v in((0,1.),(.94,.6),(1.25,.8),(2.5,1),(3.44,.6),(3.75,.8),(5,1),(5.94,.6),(6.25,.8),(6.56,.6),(6.88,.7),(7.5,1.1),(10,.9)):m.hit('dagu',B+t,v,1.)
    for t in(0,5,):m.hit('bo',B+t,.8,.7,.2)
    m.hit('luo',B,.8,.7);m.hit('luo',B+7.5,.7,.6)
    for t,n in((0,50),(1.25,57),(2.5,54),(3.75,57),(5,55),(6.25,59),(7.5,62),(8.75,66),(10,62),(12.5,57)):m.hit('bianzhong',B+t,.8,.7,(n%5-2)*.2,hz(n)/196,'bell')
    for i,(c,bs) in enumerate(zip(["1 3 5","6 1 3","4 6 1","5 2 5"],"1645")):
        t=B+i*2.5;lo=48
        m.ch([bass(bs,k,31),bass(bs,k,31)+12],t,2.6,'str',.75,.08 if i==0 else .3,.6);m.ch(chord(c,k,55),t,2.6,'str',.6,.06 if i==0 else .3,.6);m.ch(chord(c,k,67),t,2.6,'choir',.55,.1 if i==0 else .3,.7)
        for j,(b,n) in enumerate(arp(c,k,62,'0 1 2 3 4 5 4 3 2 3 4 5 4 3 2 1',.25)):m.add('zheng',pluck('zheng',n,1.6,.7),t+b*s,.55,np.sin(j)*.5)
    m.ch([38,50,57],B+10,5,'str',.5,.3,4);m.ch([62,66,69,74],B+10,4.5,'choir',.42,.4,4)
    mel="5,:.5 1:.5 2:.5 3:.5 5!~:2 | 6:.5 5:.5 3:1 5~:2 | 1'!:1.5 6:.5 5:1 6:1 | 2'~!:4 | 1'~>:3"
    m.wd('dizi',mel,B,s,k+12,.8,.75,.15);m.wd('erhu',mel,B,s,k,.8,.6,-.25)
    m.pl('guqin',"6,/:1 3~:2 5^:1 1'^:2",40.6,.9,k,.55,.95,-.1)
    m.set('voice',1,.13,'valley');m.set('env',.8,.1,'valley');m.set('birds',1,.8,'valley');m.set('guqin',1,.6);m.set('xiao',.75,.8,'valley');m.set('zheng',.55,.45);m.set('perc',.62,.25);m.set('bell',.7,.4);m.set('rise',.7,.2);m.set('dizi',.8,.5);m.set('erhu',.8,.45,body_='erhu');m.set('foley2',.8,1.4,'temple');m.set('pad',1.25,.3)
    return m,-17
def c2_yuexia():
    K='c2_yuexia';m=Mix(75,12);r=m.rng;k=60;b=60/84;bar=3*b;L0=2*bar+.35
    m.add('env',insects(75,r,.55)*bedenv((0,0),(3,1),(68,1),(74.5,0))(np.arange(75*SR)/SR)[:,None],0,1.)
    sw=[0,.0,.07]                                      # tipsy: third beat drags
    ch=["1 3 5","6 1 3","4 1 5","5 2 5","6 1 3","4 6 1","2 6 1","5 1 2"]
    n=int(75/bar)-3
    for i in range(n):
        t=i*bar;c=ch[(i//1)%8] if i>=2 else ["1 3 5","5 2 5"][i];d=(16<=i-2<20)
        lvl=.42 if i<18 else .55
        cc=sorted(chord(c,k,50));bs=bass(c.split()[0],k,38)
        m.add('guqin',pluck('guqin',bs,None,lvl+.1),t+r.normal(0,.012),.8,-.2)
        for j in(1,2):
            for q in range(2):m.add('ruan',pluck('ruan',cc[(j+q)%3],.9,lvl*.9),t+(j+sw[j])*b+.018*q+r.normal(0,.01),.42,.25)
        if i>=18 and i<30:                              # the shadow dances
            m.hit('jiegu',t,.4,.32,.3);m.hit('jiegu',t+2*b+.05,.25,.28,.3);m.hit('ling',t+b*(1+.05),.35,.35,-.4)
            for j in range(6):m.add('zheng',pluck('zheng',(cc+[cc[0]+12,cc[1]+12])[[0,2,3,4,3,2][j]]+12,1.2,.4),t+j*b/2+r.normal(0,.01),.35,np.sin(i*2+j)*.6)
        if i>=2:m.ch([x+12 for x in cc],t,bar*1.05,'warm',.14 if i<18 else .22,.8,1)
    mel=["3/:1 5~:2 | 6:1 5:.5 3:1.5","2:1 3~:2 | 6,:2.8;","3:1 5:1 6:1 | 1'~:3","6:1 5:1 3:1 | 2~:2.8;","3/:1 5~:2 | 6:1.5 1':.5 6:1","5:1 3~:2 | 2:1 1:1.8;","2:1 3:1 5:1 | 6~:3","5:1 3:.5 2:.5 1:1 | 1~:2.8;",
      "5:.5 6:.5 1'~!:2 | 6:.5 5:.5 6t:2","3':.5 2':.5 1':1 6:1 | 5~:2.8;","6:.5 1':.5 2'!:1 1':1 | 6:.5 5:.5 3:2","5:1 3:1 2:1 | 1~:2.8;","6,/:1 3~:2 | 2:1 3:1 5:1","6:1 5:1 3:1 | 5~:3 | 6:1 1'~>:4"]
    m.wd('xiao',"5:1 3:1 2:1 | 1~:2.7",0,b,k+7-7+5,.0,.0) if 0 else None
    m.wd('xiao',"3/:1 5~:1.6 6:.4 | 5:1 3~:1.8",.15,b,k+5-5+12-7+0,.42,.7,.15)
    for i in range(14):
        t=2*bar+i*2*bar
        m.wd('xiao',mel[i],t+.05,b,k+5,.36 if i<8 else .5,.62 if i<8 else .78,.15+(.1 if i%2 else -.1),hum=.03)
        m.voice(K,i,L0+i*2*bar)
    m.cue('dance',round(L0+8*2*bar-.35,2))
    m.pl('guqin',"6,^:1 3^:1 5^:1 | 1'^:3",67.6,b*1.15,k+12,.5,.8,-.1)
    m.set('voice',1,.10,'hall');m.set('xiao',.8,.6);m.set('guqin',.5,.5);m.set('ruan',.6,.3);m.set('zheng',.45,.5);m.set('perc',.7,.4);m.set('env',.45,.1);m.set('pad',.9,.3)
    return m,-18
def murmur(r):
    """people somewhere behind the trees: words lost, only the human contour left"""
    f=OUT+'/lines/murmur.wav'
    if not os.path.exists(f):
        import kokoro as tts
        a=tts.say("na4 bian1!wang3 na4 bian1/pao3 le5!",90,1.);b=tts.say("bu2 dui4,shi4 zhe4 bian1,wo3 ting1 jian4 le5.",76,1.05)
        x=np.zeros(int(6*24000));x[:len(a)]+=a;i=int(1.7*24000);x[i:i+len(b)]+=b;sf.write(f,x,24000)
    x,_=sf.read(f);x=resample_poly(x,147,80);return filt(filt(x,250),None,1150).astype(F)
def c3_luzhai():
    K='c3_luzhai';m=Mix(50,13);r=m.rng
    t=np.arange(50*SR)/SR
    m.add('env',windbed(50,r,360,.4,.05)*bedenv((0,0),(3,.6),(46,.6),(49.6,0))(t)[:,None],0,.55)
    m.add('env',leaves(50,r)*bedenv((0,0),(4,1),(46,1),(49.6,0))(t)[:,None],0,.7)
    m.add('env',stream(50,r,7,.4)*bedenv((0,0),(4,1),(46,1),(49.6,0))(t)[:,None],0,.7)
    m.add('birds',birds(44,r,.16,.9,True,(2300,1700,3300)),2.5)
    m.hit('qing',2.4,.7,.8,-.2,.8,'bell')
    m.voice(K,0,8.4)
    m.pl('guqin',"6,/~:3",12.6,1.,57,.5,.9,-.1)
    m.add('far',murmur(r),13.3,.9,.45)
    m.voice(K,1,16.6);m.add('far',murmur(r)[int(1.6*SR):],20.4,.4,-.6)
    m.cue('light',24.2)
    for i,n in enumerate([57,64,69,73,76,81,85,88,93]):
        m.add('guqin',pluck('guqin' if i<5 else 'zheng',n,None,.5-.02*i,None,True),24.2+.34*i**.86,.85-.04*i,-.4+.1*i)
    m.ch([57,64,69],24.2,14,'glass',.22,4,7);m.ch([45,52],24.6,13,'warm',.38,5,7);m.ch([73,76,83],26,10,'glass',.12,5,6)
    m.voice(K,2,27.6);m.voice(K,3,34.6)
    m.pl('guqin',"3^:1.6 5^:1.1 6^:3",38.6,1.,57,.45,.8,.1)
    m.hit('qing',43.4,.55,.75,.2,.8,'bell')
    m.set('voice',1,.16,'valley');m.set('env',.9,0);m.set('birds',.9,1.2,'valley');m.set('far',.35,1.6,'valley');m.set('bell',.6,.9,'temple');m.set('guqin',1,.9,'temple');m.set('pad',1,.4,'temple')
    return m,-20
def c4_jiangjinjiu():
    K='c4_jiangjinjiu';m=Mix(119,14);r=m.rng;s=.625;bar=2.5;k=62      # D gong / B yu
    T=[5,10,15,20]+[25+3.75*i for i in range(6)]+[47.6,51.0,54.6,57.9]+[61.35+3.75*i for i in range(4)]+[76.35+3.75*i for i in range(4)]+[92.6,96.4,100.6]
    for i,t in enumerate(T):
        a=i<4;z=i>=14;m.voice(K,i,t+.05,1. if a else 1.05 if not z else 1.12,0 if a else .35 if not z else .7,0 if a else .15 if not z else .3)
    tt=np.arange(119*SR)/SR
    m.add('env',water(119,r,.8,.7)*bedenv((0,0),(4,.5),(9,1.1),(13.5,.9),(16,.25),(24,.18),(26,0),(119,0))(tt)[:,None],0,.75)
    # 风：开头有，圣贤那一段有，人散之后只剩它
    m.add('env',windbed(119,r,300,.6,.15)*bedenv((0,0),(3,.7),(24,.4),(30,0),(61.3,0),(63,.75),(74,.7),(77,0),(119,0))(tt)[:,None],0,.7)
    m.add('env',windbed(20,np.random.default_rng(141),260,.35,.0)*bedenv((0,0),(3,.6),(12,.75),(17,.35),(19.6,0))(np.arange(20*SR)/SR)[:,None],99.2,.7)      # 片尾的风不带哨音：乐声一停，那点哨音听着像突然吹了一声笛
    m.cue('river',5.0);m.cue('mirror',15.0)
    # I. river and mirror : low, wide, out of time
    m.pl('guqin',"6,,o:1.5 3,/:1 6,~:2.5",.6,.8,k,.75,1.);m.hit('luo',4.7,.55,.6);m.hit('dagu',4.7,.8,.8);m.hit('dagu',9.6,.75,.7);m.hit('luo',9.6,.4,.5)
    m.ch([35,47,54],3,12,'str',.7,3,2.5);m.ch([43,50,59],10,5,'str',.45,2,2);m.ch([47,54,62],15,9.5,'glass',.3,2,3);m.ch([35,42],15.5,9,'warm',.5,2,1)
    m.wd('erhu',"6:1 3'~:3 2':.5 1':.5 6~:3",8.6,.72,k-12+0,.5,.5,-.2)
    m.pl('guqin',"3^:1 6^:1 1'^:2",18.3,.75,k,.5,.8);m.pl('guqin',"6,/:1 5,:.5 3,~:2.5",22.6,.7,k,.6,.9)
    # II-IV. groove, 32 bars from 25s (layers enter); bar=2.5
    m.cue('drums',25.0);m.cue('toast',47.6);m.cue('horse',92.6)
    pr=["6 1 3","4 6 1","5 2 5","6 3 1","6 1 3","4 6 1","2 6 4","3 7 3"]
    def groove(i,t,lv):
        c=pr[i%8];cc=sorted(chord(c,k,50));bs=bass(c.split()[0],k,35)
        m.pat('dagu',["9..5..7.","9..5..76"][i%2],t,s/2,.7+.1*lv,0,.75+.08*lv)
        if lv>=1:m.pat('tanggu',"..4.6.45",t,s/2,.55,-.35,.7)
        if lv>=2:m.pat('jiegu',"6363 6336 6363 6366",t,s/4,.36,.4,.7);m.pat('clap',"..7...7.",t,s/2,.4,.2)
        if lv>=3:m.pat('bo',["6.......","6...4..."][i%2],t,s/2,.42,.25,.7)
        pt=[0,2,1,2,3,2,1,2] if lv<2 else [0,3,2,3,1,3,2,3]
        for j in range(8):
            n=(cc+[cc[0]+12])[pt[j]];m.add('pipa',pluck('pipa',n+(12 if lv>=3 and j%2 else 0),.5,round(.5+.09*lv+(.2 if j in(0,3,6) else 0),1)),t+j*s/2+r.normal(0,.005),.42,.3)
        m.add('ruan',pluck('ruan',bs+12,1.2,.8),t,.8,-.2);m.add('ruan',pluck('ruan',bs+12,.8,.65),t+3*s/2,.65,-.2)
        m.ch([bs,bs+12],t,bar,'str',.38+.1*lv,.12,.35)
        if lv>=1:m.ch([x+7*0+12 for x in cc],t,bar,'str',.16+.1*lv,.2,.4)
        if lv>=3:m.ch([x+12 for x in cc],t,bar,'choir',.4,.15,.4)
    for i in range(32):
        t=25+i*bar;lv=0 if i<3 else 1 if i<9 else 2 if i<14 else 1 if i<22 else 3
        if i in(9,):lv=1
        if i==14:m.hit('dagu',t,.9);m.pat('tanggu',"45678",t+.2,.2,.5,-.3);continue
        if 14<i<21 or t>99.9:continue
        if i==26:                            # 壶空了：一滴。然后牵马来
            m.hit('dagu',t,.9);m.hit('luo',t,.6,.6);m.pat('tanggu',"456789",t+1.75,.12,.6,-.3);continue
        groove(i,t,lv)
    m.pat('tanggu',"3456789",24.0,.14,.6,-.3)
    # Li Bai's run, now in the yu mode, answering between lines
    A="3:.5 5:.5 6:.5 1':.5 3'~:2";B1="2':.5 1':.5 6:1 1'~:2";C1="5:1 6:.5 5:.5 3~:2";D1="2:.5 3:.5 5:1 6~:2"
    for j,(q,t) in enumerate([(A,32.5),(B1,37.5),(C1,42.5),(D1,45.),(A,57.0),(D1,77.5),(A,82.5),(B1,87.5),(A,94.4)]):
        m.wd('dizi',q,t,s,k+12 if j>3 else k+12,.5+.03*j,.42+.02*j,.3)
        if j>3:m.wd('erhu',q,t,s,k,.6,.5,-.3)
    m.pl('zheng',"6,:.25 1:.25 2:.25 3:.25 5:.25 6:.25 1':.25 2':.25 3':.25 5':.25 6':1",46.1,s*.55,k,.6,.55,.3)
    m.wd('erhu',"6,/:1 3~:3 | 2:1 3:.5 5~:2.5 | 6:1 5:1 3~:2",50,s,k,.62,.55,-.3)
    # 钟鼓不足贵：最后一声钟，乐声退净。心跳、风、一支埙。名字亮一个，泛音响一个
    m.hit('bianzhong',61.35,.9,.8,0,hz(47)/196,'bell');m.hit('luo',61.35,.45,.5)
    m.ch([35,42],61.8,13.6,'warm',.55,3,1.5);m.ch([47,54,59],68.6,6.6,'glass',.26,2.5,1.5)
    for j in range(6):m.hit('dagu',63.4+2.2*j,.34,.6,0,.72);m.hit('dagu',63.75+2.2*j,.2,.45,0,.72)
    m.wd('xun',"6/:1.2 1'~:2.2 7:.8 6~>:2.6",62.2,.8,k-5,.42,.6,.15);m.wd('xun',"3/:1 2:.6 6,~>:3",71.2,.8,k-5+12,.38,.5,.15)
    for j,n in enumerate("6,^:1 1^:1 2^:1 3^:1 5^:1 6^:1".split()):m.pl('guqin',n,72.45+j*.42,1,k,.42,.75,-.4+.16*j)
    # 又热闹起来，热闹得有点用力
    m.pat('tanggu',"2.3.4.56 789",76.35,.104,.6,-.3)
    # 呼儿：喊完，一刀切断。没有人应。往后只有风，和壶里最后几滴
    m.add('drop',droplet(840,r,.05,.8,.32),91.55,1.)
    m.hit('dagu',99.05,1.1,1.1);m.hit('bo',99.05,.7,.5)
    m.cue('peak',103.4);m.cue('final',105.4);m.free|={'env','drop'};m.gate=[(0,1),(99.1,1),(99.34,0),(119,0)]
    for t,f,g,p in((103.9,760,.75,.05),(106.4,720,.7,.05),(109.4,640,1.15,0),(115.4,980,.5,.25)):m.add('drop',droplet(f,r,.055,.8,.36),t,g,p)
    m.set('voice',1,.10,'hall');m.set('env',.8,.1);m.set('guqin',1.15,.55);m.set('perc',.5,.22);m.set('pipa',.6,.22);m.set('ruan',.55,.15);m.set('dizi',.75,.45);m.set('erhu',.75,.4,body_='erhu');m.set('zheng',.6,.4);m.set('xun',.7,.8);m.set('bell',.8,.9,'temple');m.set('drop',.75,1.1,'temple',duck=0);m.set('pad',.75,.25)
    return m,-16.5
def c5_chunwang():
    K='c5_chunwang';m=Mix(62,15);r=m.rng;tt=np.arange(62*SR)/SR;k=57
    T=[8.0,13.6,19.6,25.0,31.8,37.6,44.0,49.6]
    m.add('env',windbed(62,r,240,.5,.10)*bedenv((0,0),(3,.8),(56,.7),(61.5,0))(tt)[:,None],0,.75)
    m.add('fire',fire(62,r)*bedenv((0,0),(4,.35),(29,.4),(32,1.),(36,.6),(50,.4),(61,0))(tt)[:,None],0,.9)
    for t,g,p in((4.6,.5,-.5),(17.6,.35,.6),(28.4,.7,-.2),(29.6,.25,.7),(56.3,.3,.5)):m.add('crow',crow(r,r.integers(1,4)),t,g,p)
    m.ch([33,45],1,22,'str',.42,6,5);m.ch([40],8,14,'str',.2,5,5);m.ch([41,45],23,12,'str',.34,4,4);m.ch([38,45,53],33.5,10,'str',.36,4,4);m.ch([33,45,52],43,11,'str',.36,4,6)
    m.wd('xun',"6,/:2 1~:3 | 7,:.0",2.2,.8,k,.0,.0) if 0 else None
    m.wd('xun',"6/:1.6 1'~:2.6 7:.8",3.,.95,k,.5,.7,.1)
    m.wd('xun',"6/:1 3~:3;",16.4,.9,k,.42,.6,.1);m.wd('xun',"4/:1 3:.7 1~:2.4;",22.1,.9,k,.42,.6,.1)
    m.wd('xun',"1'\\:1 7:.6 6~:2.2;",28.,.9,k,.46,.62,.1)
    for t in(34.7,41.2):m.hit('dagu',t,.35,.55,0,.8)
    m.pl('guqin',"3^:1 6^:2",36.0,.8,k,.4,.7);m.pl('guqin',"6,/:1 3~:2 2:1",40.6,.95,k+3,.42,.75)    # moon motif, barely
    m.wd('cello',"3,:2 2,:1 1,~:3 | 7,,:2 6,,~>:4",42.6,1.,k+0,.42,.45,-.2)
    m.pl('guqin',"6,~:4",53.6,1.,k,.42,.8);m.wd('xun',"6/:1.4 3~>:3.4",54.6,.95,k,.36,.55,.1)
    for i,t in enumerate(T):m.voice(K,i,t,1.,-.4)
    m.cue('letter',m.lines[5]['start']-.4)      # 信跟着“家书抵万金”那一句来
    m.set('voice',1,.10,'cellar');m.set('env',.9,.1);m.set('fire',.7,.1,'cellar');m.set('crow',.10,1.3,'valley');m.set('xun',.85,.8);m.set('guqin',.9,.6);m.set('cello',.5,.5);m.set('perc',.7,.6);m.set('pad',.9,.3)
    return m,-19.5
def c6_baidi():
    K='c6_baidi';m=Mix(42,16);r=m.rng;tt=np.arange(42*SR)/SR;s=60/108;bar=4*s;k=62
    m.add('env',(water(42,r,.45,.6)*.5+stream(42,r,22)*.9)*bedenv((0,0),(2,.6),(4,1),(23,1.1),(25,.8),(35,.6),(41.6,0))(tt)[:,None],0,.7)
    m.cue('launch',3.4);G=3.4
    m.pl('zheng',"1^:1 5^:1 3'^:2",.6,.6,k,.5,.8,-.2);m.ch([50,57,62],.3,5,'str',.35,2.5,1.5)
    for t in np.arange(1.7,30,2*bar):m.add('oar',oar(r),t,.8,-.3)
    nb=int((24.4-G)/bar)
    c6=["1 3 5","6 1 3","4 6 1","5 2 5"]
    OP=G+9.5*bar-.0
    OP=24.6;G=OP-9*bar if OP-9*bar>3.4 else OP-9*bar;
    for i in range(9):
        t=OP-(9-i)*bar;c=c6[i%4];lv=min(3,i/2.5);cc=arp(c,k,55,'0 2 1 2 3 2 1 2 0 2 1 2 3 4 3 2',.25)
        for j,(b,n) in enumerate(cc):m.add('zheng',pluck('zheng',n,.9,.38+.05*lv+(.15 if j%4==0 else 0)),t+b*s+r.normal(0,.005),.42,.35*np.sin(j*.8))
        m.pl('ruan',{'1':"1,:1.5 1,:1.5 5,:1",'6':"6,:1.5 6,:1.5 3,:1",'4':"4,:1.5 4,:1.5 1:1",'5':"5,:1.5 5,:1.5 2:1"}[c[0]],t,s,k-0,.5+.05*lv,.6,-.25)
        m.pat('tanggu',"5..5..4.",t,s/2,.34+.07*lv,-.2,.6);m.pat('jiegu',"6.36.36.36.36.36"if i>3 else "6...6...6...6.6.",t,s/4,.2+.03*lv,.35,.6)
        m.ch(chord(c,k,50),t,bar,'str',.2+.06*lv,.4,.6)
    for i,t in enumerate([5.4,9.9,14.4,20.9]):m.voice(K,i,t,1.05,.25)
    m.wd('dizi',"5:.5 6:.5 1'~:1.4;",OP-7.05*bar+.2,s,k+12,.5,.5,.2);m.wd('dizi',"3':.5 2':.5 1':.5 6:.5 5~:1.2;",13.0-.3,s,k+12,.5,.5,.2)
    m.add('ape',gibbon(r),16.9,.55,-.6);m.add('ape',gibbon(r,False),18.9,.35,.7);m.add('ape',gibbon(r,False),20.1,.18,-.2)
    m.cue('open',OP);S2=s*1.06;br=4*S2
    m.hit('dagu',OP,1,1);m.hit('bo',OP,.8,.7,.2);m.hit('bianzhong',OP,.8,.7,0,hz(50)/196)
    for i,(c,b) in enumerate(zip(["1 3 5","6 1 3","4 6 1","5 2 5"],"1645")):
        t=OP+i*br;m.ch([bass(b,k,31),bass(b,k,31)+12],t,br,'str',.6,.06 if not i else .3,.6);m.ch(chord(c,k,57),t,br,'str',.5,.08 if not i else .3,.6);m.ch(chord(c,k,66),t,br,'choir',.35,.2,.7)
        m.pat('dagu',"8..5..6.",t,S2/2,.7);m.pat('jiegu',"6.36.36.36.36.36",t,S2/4,.22,.35,.7)
        for j,(q,n) in enumerate(arp(c,k,62,'0 1 2 3 4 5 4 3 2 3 4 5 4 3 2 1',.25)):m.add('zheng',pluck('zheng',n,1.4,.6),t+q*S2,.45,np.sin(j)*.5)
    mel="5,:.5 1:.5 2:.5 3:.5 5~!:2 | 6:.5 5:.5 3:1 5~:2 | 1'!:1.5 6:.5 1':1 2':1 | 3'~!:4 | 2':1 1'~>:5"
    m.wd('dizi',mel,OP,S2,k+12,.72,.62,.15);m.wd('erhu',mel,OP,S2,k,.72,.5,-.25)
    t=OP+4*br;m.ch([38,50,57],t,3,'str',.45,.3,4);m.ch([62,66,69],t,3,'choir',.28,.4,4);m.add('birds',birds(6,r,.5,.8,True),t)
    m.pl('guqin',"1^:1 5^:1 3'^:3",t+2.6,.8,k,.5,.8)
    m.set('voice',1,.10,'valley');m.set('env',.8,.05);m.set('oar',.45,.2,'valley');m.set('ape',.30,1.8,'valley');m.set('zheng',.55,.35);m.set('ruan',.6,.15);m.set('perc',.5,.25);m.set('dizi',.8,.5);m.set('erhu',.72,.4,body_='erhu');m.set('birds',.8,1,'valley');m.set('pad',.85,.3)
    return m,-17
def c7_wenyue():
    K='c7_wenyue';m=Mix(112,17);r=m.rng;k=60;q=1.25;T0=8.0
    TL=[T0+5*i for i in range(10)]+[62.6+5*i for i in range(6)]
    B=[T0+5*i-.35 for i in range(10)]+[62.6-.35+5*i for i in range(6)]
    tt=np.arange(112*SR)/SR
    m.pl('guqin',"6,/~:1.4 3~~:2.4 2:1 | 3:.6 5^:2",1.0,.88,k,.6,1.1)
    for i in range(16):
        c=chord(MCH[i],k,50);b=bass(MBS[i],k,33);t=B[i]
        q1=i<4;q2=4<=i<8;q3=8<=i<10;q4=i>=12
        if i<10:
            m.ch(c,t,5.,'warm' if q1 else 'str',.26 if q1 else .30,1.6,1.8);m.ch([b],t,5.,'str',.24 if q1 else .34,1.4,1.6)
        if i==10:pass                                     # 今人不见古时月 : nothing but the voice
        if i==11:m.ch([b+12,b+19],t+1,4.4,'glass',.2,2,2)
        if q4:
            m.ch(c,t,5.,'str',.30+.05*(i-12),1.2,1.8);m.ch([b,b+12],t,5.,'str',.32+.05*(i-12),1.2,1.6);m.ch([x+12 for x in c],t,5.,'choir',.14+.05*(i-12),1.8,2)
        if q1:m.pl('guqin',MOON[i],t,q,k,.55,.95,-.1)
        elif q2 or q3:
            m.wd('xiao',MOON[i]+(';' if i%2 else ''),t,q,k+12-0,.46,.6,.15)
            for j,(a,n) in enumerate(arp(MCH[i],k,50,'0 1 2 3 2 1 2 1',.5)):m.add('guqin',pluck('guqin',n,None,.36+.12*(j==0)),t+a*q+r.normal(0,.012),.6,-.2)
        elif q4:
            m.wd('erhu',MOON[i],t,q,k,.55,.62,-.15);m.wd('xiao',MOON[i],t,q,k+12,.4,.4,.2)
            for j,(a,n) in enumerate(arp(MCH[i],k,55,'0 1 2 3 4 3 2 1 2 3 4 5 4 3 2 1',.25)):m.add('zheng',pluck('zheng',n,2.,.34+.03*(i-12)),t+a*q+r.normal(0,.008),.45,.5*np.sin(j*.8))
            m.hit('dagu',t,.3+.08*(i-12),.55)
        if i in(6,7,8,9):m.hit('qing',t+3.4,.25,.35,.4,1.5,'bell')
        if i==11:m.pl('guqin',"6,^:1 3^:2 2^:1",t+.6,q*.95,k,.45,.9)
        if i==10:m.pl('guqin',"6,,~:4",59.2,1,k,.42,.8);m.hit('qing',60.6,.35,.5,0,.75,'bell')
        m.voice(K,i,TL[i],1.0,0)
    m.add('env',stream(24,r,14)*bedenv((0,0),(4,1),(14,1),(23.6,0))(np.arange(24*SR)/SR)[:,None],71,.65)
    m.cue('ask',m.lines[1]['start']);m.cue('ancient',TL[10]);m.cue('stream',TL[12]);m.cue('end',91.6)
    E=91.6;q=1.0
    for i in range(4):
        ii=12+i;t=E+4*i;ch_=MCH[ii] if i<3 else "1 3 5";b=bass(MBS[ii] if i<3 else '1',k,31)
        if i<3:
            m.ch([b,b+12],t,4,'str',.55,.5 if i else .2,1);m.ch(chord(ch_,k,55),t,4,'str',.5,.5,1);m.ch(chord(ch_,k,67),t,4,'choir',.42,.6,1)
            for j,(a,n) in enumerate(arp(ch_,k,60,'0 1 2 3 4 5 4 3 2 3 4 5 4 3 2 1',.25)):m.add('zheng',pluck('zheng',n,2.,.6),t+a*q,.5,.5*np.sin(j*.8))
            m.hit('dagu',t,.75-.1*i,.8);m.hit('dagu',t+2.5,.4,.6)
        else:
            m.ch([b+12,b+19],t,3.2,'str',.38,.6,4.5);m.ch([60,64,67,74],t,3.2,'warm',.3,1,4.5)
    m.hit('bo',E,.6,.5);m.hit('bianzhong',E,.7,.6,0,hz(45)/196);m.hit('bianzhong',E+4,.5,.5,.2,hz(48)/196)
    for K2,o,g,p in(('erhu',0,.75,-.2),('dizi',12,.36,.25)):m.wd(K2,MOON[12]+" "+MOON[13]+" "+MOON[14]+(" 6,~>:3" if K2=='dizi' else " 1~>:3.4"),E,q,k+o,.72,g,p)
    m.pl('guqin',"6,^:1 3^:1.2 1'^:4",E+13.2,1.,k,.5,1.)
    m.set('voice',1,.12,'hall');m.set('guqin',1,.55);m.set('xiao',.7,.6);m.set('erhu',.5,.5,body_='erhu');m.set('dizi',.5,.5);m.set('zheng',.5,.45);m.set('bell',.45,.8,'temple');m.set('perc',.7,.3);m.set('env',.6,.1);m.set('pad',.95,.3)
    return m,-17.5
def x_huixiang():
    # 徵调，三拍子里带一点桨声；孩子一出现，笛子就抢了拍子
    K='huixiang';m=Mix(45,31);r=m.rng;k=62;L=[7.0,14.2,22.4,29.4];A=np.arange(45*SR)/SR
    m.add('env',stream(45,r,12)*bedenv((0,0),(2,1),(40,.9),(44.6,0))(A)[:,None],0,.8);m.add('birds',birds(20,r,.4,1.),1.);m.add('birds',birds(10,r,.3,.8),33.)
    for t in(3.2,5.6,10.6,13.0):m.add('foley',oar(r),t,.5,.2)
    m.pl('guqin',"5,^:1 1^:1 2^:1 3~:3",1.0,.8,k,.55,.9,-.15)
    m.wd('xiao',"5,/:1 1:.5 2:.5 3~:2 2:.5 1:.5 6,~:2",3.4,.75,k+5,.45,.5,.2)
    m.ch([38,45,50],1.5,18.5,'warm',.38,4,3);m.ch([62,66,69],7,6,'glass',.1,2,3);m.ch([59,62,66],14,6,'glass',.1,2,3)
    for i in(0,1):m.voice(K,i,L[i]);m.pl('guqin',["3^:1 5^:1 6^:2","2^:1 1^:1 6,^:2"][i],L[i]+4.2,.7,k,.4,.8)
    m.cue('meet',19.8)
    jig="5:.5 6:.5 1':.5 6:.5 5:.5 3:.5 | 5:.5 3:.5 2:.5 1:1.5"
    m.wd('dizi',jig,19.6,.36,k+12,.5,.45,.3);m.pl('zheng',"1:.5 5:.5 3:.5 5:.5 1':.5 5:.5 2:.5 5:.5 3:.5 5:.5 1:1",19.6,.36,k,.42,.5,-.2)
    m.voice(K,2,L[2]);m.pl('zheng',"6,:.5 3:.5 1:.5 3:.5 6:.5 3:.5 5,:.5 2:.5 5:.5 2:.5",22.6,.42,k,.34,.4,-.2)
    m.ch([43,50,55],21.,7.6,'warm',.34,1.5,2)
    end=m.voice(K,3,L[3]);m.cue('laugh',end+.35);m.wd('dizi',"1':.5 6:.5 5:.5 6:.5 1'~:1.5",end+.3,.3,k+12,.5,.42,.3)
    # 笑完，安静下来：同一支曲子，慢一倍，换成老人听的
    E=max(end+2.6,33.8);m.cue('still',E);m.ch([38,50,57],E,6.,'str',.42,1.5,3.5);m.ch([62,66,69,74],E+1,5,'choir',.26,2,3.5)
    m.pl('guqin',"5,^:1 1^:1 2^:1 3~:2 1^:3",E,.85,k,.6,1.);m.wd('erhu',"5:1 6:1 5:.5 3:.5 2~:1.5 1~>:2.6",E+1.2,.8,k,.5,.4,-.2)
    m.add('foley2',droplet(760,r,.06,.6,.3),E+.2,.9)
    m.set('voice',1,.12,'valley');m.set('env',.7,.1);m.set('birds',.9,.7,'valley');m.set('foley',.5,.3);m.set('foley2',.7,.9,'valley');m.set('guqin',1,.5);m.set('xiao',.7,.6,'valley');m.set('dizi',.6,.4);m.set('zheng',.6,.35);m.set('erhu',.6,.5,body_='erhu');m.set('pad',1.1,.3)
    return m,-17
def x_weicheng():
    # 羽调。雨是真的，曲子三叠：每叠都是同一句，少一件乐器
    K='weicheng';m=Mix(48,32);r=m.rng;k=57;L=[6.6,14.0,22.6,32.6];A=np.arange(48*SR)/SR
    m.add('env',stream(33,r,60)*bedenv((0,0),(1.5,1),(9,.9),(20,.35),(29.6,.25),(31,0),(33,0))(np.arange(33*SR)/SR)[:,None],0,.55)
    m.add('env',windbed(48,r,420,.5,.35)*bedenv((0,0),(29.6,0),(31.2,1),(40.5,1.),(42,.12),(47.6,0))(A)[:,None],0,.8)
    m.add('birds',birds(12,r,.35,.9),13.)
    for t in(1.6,2.9,4.6,5.2):m.add('foley2',droplet(700+300*r.random(),r,.05,.5,.25),t,.6,r.random()-.5)
    m.pl('guqin',"6,^:1 1^:1 3~:3 2^:1 1^:1 6,~:2",.9,.72,k+3,.55,.95,-.1)
    m.ch([33,45,52],2,20,'warm',.42,4,4);m.ch([57,60,64],6.5,7,'glass',.1,2,3);m.ch([55,60,64],14,7,'glass',.1,2,3)
    for i in(0,1):m.voice(K,i,L[i])
    m.wd('xiao',"3:1 5:.5 6~:2 5:.5 3:1 2~:2",10.4,.62,k+15,.4,.42,.25);m.pl('guqin',"3^:.5 2^:.5 1^:1 6,^:2",18.0,.75,k+3,.5,.9)
    m.cue('pour',20.4);m.add('foley2',water(2.0,r,.12,1.6)*bedenv((0,0),(.2,1),(1.6,.8),(2,0))(np.arange(2*SR)/SR)[:,None],20.4,.8)
    m.voice(K,2,L[2]);m.pl('guqin',"6,^:1 3~:2",26.6,.8,k+3,.5,.9);m.cue('drop',28.2);m.add('foley2',droplet(980,r,.05,.6,.28),28.2,1.1)
    m.cue('west',30.2);m.hit('dagu',30.2,.8,.9);m.ch([33,40,45],30.2,11.5,'str',.6,.6,2);m.ch([57,60,64,69],31,9.5,'choir',.34,2.5,2.2)
    for i in range(18):m.hit('dagu',31.+i*.52,.18+.05*(i%2==0),.5,.2)
    m.voice(K,3,L[3]);m.wd('erhu',"6,/:1 3~:2 2:.5 1:.5 6,~:2 5,:.5 6,~>:3",36.4,.62,k+15,.62,.6,-.2)
    m.cue('back',41.8);m.pl('guqin',"6,^:1 1^:1 3~:4",42.,.85,k+3,.5,1.);m.ch([45,52,57],41.8,3,'warm',.22,.8,3);m.add('foley2',droplet(620,r,.07,.6,.3),44.6,.9)
    m.set('voice',1,.12,'hall');m.set('env',.8,.1);m.set('birds',.8,.6,'valley');m.set('foley2',.7,.6,'room');m.set('guqin',1,.5);m.set('xiao',.7,.6);m.set('erhu',.7,.55,body_='erhu');m.set('perc',.7,.35);m.set('pad',1.1,.3)
    return m,-17
ALL=dict(c0_open=c0_open,c1_lushan=c1_lushan,c2_yuexia=c2_yuexia,c3_luzhai=c3_luzhai,c4_jiangjinjiu=c4_jiangjinjiu,c5_chunwang=c5_chunwang,c6_baidi=c6_baidi,c7_wenyue=c7_wenyue,x_huixiang=x_huixiang,x_weicheng=x_weicheng)
ARC=dict(c1_lushan=[(0,0),(28.6,0),(28.7,3),(48,2)],c4_jiangjinjiu=[(0,0),(24,-1),(25,-4.5),(47,-3),(61,-1.5),(61.3,1),(62,-3),(71.5,-2),(73,-1),(76,0),(76.3,-1),(90,0),(99,2),(99.4,0),(119,0)],c6_baidi=[(0,0),(24.5,0),(24.6,3),(42,2)],c7_wenyue=[(0,-1),(58,-1),(72,0),(91,1),(91.6,4),(112,3)])   # dB on everything but the voice
def build(i):
    m,_=ALL[i]();target=-16.;n=int(m.dur*SR);x=m.render(duckdb=6.5,arc=ARC.get(i));x=master(glue(fade(x[:n],.02,1.6)),target,.70 if i=='c0_open' else .80)
    if '--check' not in sys.argv:
        # 无人声的底，拆成音乐 _m 与环境 _a：母带后的底 = 两者之和
        b=m.bed[:n];B=master(glue(fade(b,.02,1.6)),target);w=int(.08*SR);en=lambda q:np.sqrt(np.maximum(uniform_filter1d((q**2).sum(1),w),0))+1e-6
        a=m.amb[:n]*(en(B)/en(b))[:,None];mp3(B-a,f'{PUB}/cine/{i}_m.mp3','80k');mp3(a,f'{PUB}/cine/{i}_a.mp3','56k')
        if m.lines:mp3(master(m.vox[:n]*3,-19.),f'{PUB}/cine/{i}_v.mp3','56k',True,24000)          # 只有人声（带房间）
    jp=f'{PUB}/cine/{i}.json';J=dict(duration=m.dur,lines=m.lines,cues=sorted(m.cues,key=lambda c:c['t']))
    if os.path.exists(jp):J.update({k:v for k,v in json.load(open(jp)).items() if k=='en'})
    if os.path.exists(jp) and '--retime' not in sys.argv:
        old=json.load(open(jp));bad=[(a,b) for a,b in zip(old['lines'],J['lines']) if abs(a['start']-b['start'])>.02 or abs(a['end']-b['end'])>2.2]+[(a,b) for a,b in zip(old['cues'],J['cues']) if a!=b]
        if bad:raise SystemExit('timeline drift: '+str(bad))
    mp3(x,f'{PUB}/cine/{i}.mp3','128k');json.dump(J,open(jp,'w'),ensure_ascii=False)
    if 'voice' in m.tr:
        v=m.vox[:n];sf.write(f'{OUT}/{i}_voice.wav',resample_poly(v.mean(1),80,147),24000)
        # intelligibility: voice vs. everything else while speaking
        g=m.out[:n]-v;q=np.zeros(n,bool)
        for l in m.lines:q[int(l['start']*SR):int(l['end']*SR)]=1
        print(i,'voice/bed dB %.1f'%(10*np.log10((v[q]**2).mean()/(g[q]**2).mean())),'per line',[round(float(10*np.log10((v[int(l['start']*SR):int(l['end']*SR)]**2).mean()/(g[int(l['start']*SR):int(l['end']*SR)]**2).mean())),0) for l in m.lines])
    gaps=[(round(b['start']-a['end'],2)) for a,b in zip(m.lines,m.lines[1:])]
    print(i,'lufs %.1f peak %.2f'%(lufs(x),abs(x).max()),'min gap',min(gaps) if gaps else '',J['cues'],flush=True)
    meta('cine',i,file=f'audio/cine/{i}.mp3',dur=m.dur)
if __name__=='__main__':
    os.makedirs(PUB+'/cine',exist_ok=True)
    for a in [a for a in sys.argv[1:] if a[0]!='-'] or ALL:build(a)
