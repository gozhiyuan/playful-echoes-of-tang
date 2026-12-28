"""V2 配乐第二批：灯市与独酌、空山、春望、天姥之梦、问月。usage: score3.py [dengshi|kongshan|chunwang|tianmu|wenyue]
全部在 D 宫，拍子能互相整除，所以旋律可以串门：
  李白 A_..D_（score2，5,→1 抬脚）；灯市小曲 JIE（八句，热闹）；王维 WEI（从高处落下来，落到一半停住）；杜甫 FU（贴着地走，一步一步往下，末了又站住）；明月 MOON（V1 的《静夜思》动机，6,→3 抬头）。
  春望的 lamp 层就是灯市小曲放慢一倍；问月的 recall 层把前面几个人的动机请回来，一人一段。"""
import sys
from score2 import *
from themes import MOON,MCH
JIE=["5:1 6:.5 5:.5 3:1 5:1 1':2 6:1 5:1","6:1 5:.5 3:.5 2:1 3:1 3:2 2:1 1:1","3:1 5:.5 6:.5 5:1 3:1 5~:3 r:1","2:1 3:.5 5:.5 3:1 2:1 2~:3 r:1",
     "1':1 6:.5 1':.5 2':1 1':1 6:2 5:1 6:1","3':1.5 2':.5 1':1 6:1 1'~:3 r:1","6:1 1':.5 6:.5 5:1 3:1 2:1 3:1 5:1 6:1","5:1 3:.5 2:.5 1:1 2:1 2~:3 r:1"]
WEI=["3'~:3 2':1 6~:4","5/:2 3:2 2:1 3~:3","1':2 6:1.5 5:.5 3~:4","2:1.5 1:.5 6,~:5"]
FU=["6:2 5:1 3:2 2:1 3~:2","2:2 1:1 6,:2 1:1 2~:2","3:1 5:2 3:1 2:2 1:1 6,~:1","6,:2 1:1 2:1.5 1:.5 6,~:2"]
def arpg(s,tr,c,t0,k,lo,pat,w,g,v,kd='zheng',ring=None):
    c=sorted(chord(c,k,lo));c+=[x+12 for x in c]
    for i,z in enumerate(pat):
        if z!='-':s.add(tr,PL[kd](c[int(z)],ring or w,v*(1.12 if i%6==0 else .9)*s.rng.uniform(.9,1.06),'',s.rng),t0+i*w+s.rng.normal(0,.006),g,.32*np.sin(i*.9+t0))
def gong(s,tr,t,g,p=1.,f='gong_p'):
    x=V('Idiophones/Struck Idiophones/Gong 1/'+f+'.wav').mean(1);x=sp(pk(x[np.argmax(abs(x)>.02):],.6),p);s.add(tr,fade(filt(x,40,2600,1)[:int(9*SR)],.002,3.),t,g,0)
class Score(Score):
    def out(s,name,fx,br='56k',extra=None):
        """这批的层多半不会同时全开，所以逐层定响度。fx: 声部 -> (目标 LUFS, 混响, 空间)"""
        H={'hall':ir('hall').astype(float),'gorge':gorge()};os.makedirs(V2,exist_ok=True);T=0;L=[]
        for k in fx:
            lu,rev,spc=fx[k];x=s.tr[k];y=wrap(x+oaconvolve(filt(x,140,None,1),H[spc],axes=0)[:s.n]*rev*(.55 if spc=='hall' else .30),s.dur);g=db(lu-lufs(np.concatenate([y,y[:SR]])));P=abs(y*g).max();y=y*g*min(1,.8/P);T=T+y
            f=f'mus_{name}_{k}';q='40k' if k=='base' else br;mp3(loopfile(np.clip(y,-.98,.98)),f'{V2}/{f}.mp3',q,sr=SR if q=='56k' else 32000);L.append(f);print('%-10s %-7s LUFS %.1f peak %.2f'%(name,k,lufs(y),abs(y).max()),flush=True)
        os.makedirs(OUT+'/v2mix',exist_ok=True);sf.write(f'{OUT}/v2mix/{name}.wav',T.astype(np.float32),SR);print(name,'%.0fs 全开 LUFS %.1f peak %.2f'%(s.dur,lufs(T),abs(T).max()),flush=True)
        M=dict(id='mus_'+name,loop=True,dur=round(s.dur,3),stems={k:f'audio/v2/mus_{name}_{k}.mp3' for k in fx},stems_files=[f'audio/v2/{f}.mp3' for f in L],vol=.8,lufs=round(lufs(T),1),loopStart=PRE,loopEnd=round(PRE+s.dur,4),**(extra or {}));os.makedirs(OUT+'/meta2',exist_ok=True);json.dump(M,open(f'{OUT}/meta2/mus_{name}.json','w'),ensure_ascii=False)
def dengshi():
    """一小节四秒。灯市走八拍，独酌走六拍，同一副和声，所以热闹能淡成一个人。影子是独酌自己晚一步、高八度的泛音"""
    k=50;s=Score(64,743)
    for i in range(16):
        t=i*4.;c=HM[i%8];ch=chord(c,k,50);b=bass(c[0],k,38);s.pad('base',[b]+sorted(ch)[:2],t,3.6,.17,1.2,1.8);s.pl('base','qin',"1:1",t+.02,3.,b-k+k,.36,.7,-.1) if 0 else s.add('base',qin(b,3.4,.38,'',s.rng),t+.02,.75,-.1)
        q=.5
        for j,v in enumerate((.55,0,.34,.3,.46,0,.36,.26)):      # 三弦的底
            if v:s.add('street',ruan((b+12 if j in(2,6) else sorted(chord(c,k,50))[(j//2)%3]+(12 if j%2 else 0)) if j else b+12,.42,v,'',s.rng),t+j*q+s.rng.normal(0,.006),.62,.22)
        for j,(kd,v) in enumerate((('gu',.44),('',0),('xiao',.26),('xiao',.18),('men',.36),('xiao',.2),('gu',.3),('xiao',.24))):
            if kd:s.drum('street',kd,t+j*q,v,.5,.25*(-1)**j)
        if i%4==3:
            for j in range(4):s.drum('street','gu',t+3+j*.25,.24+.07*j,.45,-.1)
    for r in(0,1):
        for i,n in enumerate(JIE):s.wd('street','ten',n,r*32+i*4.,.5,k+12,.52,.78,-.12,br=.035,lp=5600)
        if r:                                                      # 第二遍筝跟着走，抢半拍
            for i,n in enumerate(JIE):s.pl('street','zheng',n,32+i*4.+.02,.5,k+12,.5,.42,.35,.012)
    e=4/6
    for j,n in enumerate(TH):s.pl('alone','qin',n,j*8.-e,e,k,.56,1.1,-.08,.02)
    for t,n in((32,A_),(48,C_)):s.pl('alone','qin',n,t-e,e,k,.5,1.05,-.08,.03)            # 第二遍只说一半，另一半留给杯子
    s.pl('alone','qin',"2:2 1:1 5,o~:5",41.5,1.,k,.4,.95,-.1,.03);s.pl('alone','qin',"3:1.5 2:1 1~:4",57.5,1.,k,.4,.95,-.1,.03)
    for j,n in enumerate(TH):s.pl('shadow','harm',n.replace('/','').replace('~',''),j*8.+e,e,k+12,.42,.8,.3,.03)
    for t,n in((32,A_),(48,C_)):s.pl('shadow','harm',n.replace('/','').replace('~',''),t+e,e,k+12,.42,.8,.3,.03);s.wd('shadow','bass',n.replace('/',''),t+e,e,k,.26,.7,.3,br=.05,lp=2000)
    s.out('dengshi',dict(base=(-31,.55,'hall'),street=(-25,.28,'hall'),alone=(-26,.6,'hall'),shadow=(-30,.95,'hall')),'48k',extra=dict(use='灯市与独酌（第二章）。base 常开；street 随人群淡；alone 只在李白的院子；shadow 是独酌的影子，跟着“对影”里踩没踩进影子走（mode duiying 的 ink）'))
def kongshan():
    """空山：静是主角。一句王维的话要隔很久才有下一句。light 是返景，只在光贴着地走过来的那一会儿"""
    k=50;s=Score(72,744);CH=["1 5 2","6 3 1","1 5 2","4 1 5","6 3 1","2 6 3","5 2 6","1 5 2"]
    for i,c in enumerate(CH):
        t=i*9.;b=bass(c[0],k,38);s.pad('base',[b+12,b+19],t,7,.10,4,4);s.add('base',pad(sorted(chord(c,k,62))[0],8,'glass',4,4,s.rng),t+.5,.20);s.add('base',pad(sorted(chord(c,k,62))[1],7,'glass',4,4,s.rng),t+2.5,.13)
    for t,m,p in((1.2,74,-.3),(19.4,69,.35),(28.3,81,.1),(46.6,74,-.2),(64.,71,.3)):s.add('base',harm(m,6,.34,'',s.rng),t,.8,p)
    for t,n,q in((3.,WEI[0],.8),(14.5,WEI[1],.85),(39.,WEI[2],.8),(57.,WEI[3],.9)):s.pl('day','qin',n.replace("3'~:3 2':1 6~:4","3'~:3 2':1 6o~:5"),t,q,k,.44,1.,-.1,.03)
    s.wd('day','bass',"6,/:2 1~>:4",27.,1.,k+12,.34,.7,.3,br=.05,lp=2400);s.wd('day','bass',"3\\:1.6 2:1 1~>:4",49.5,1.,k+12,.32,.7,.3,br=.05,lp=2400)
    for t,n,q in((3.,"3'~:4",1.),(15.5,"3:1 2:1 r:4",.95),(39.,"1':2 6~:4",.9),(58.,"6,~:6",1.)):s.wd('gone','oca',n,t,q,k+12,.30,.75,.25,br=.07,lp=2000)   # 同一句话，后半句没有了
    s.pl('gone','qin',"6,o~:6",8.,1.,k,.34,.9,-.15);s.pl('gone','qin',"5,:2 3,o~:6",45.,1.,k,.34,.9,-.15);s.pl('gone','qin',"2:3 1~:6",24.,1.,k,.32,.85,-.15)
    e=.75
    for i in range(16):      # 返景：一层很薄的琶音往高处爬，每四秒半换一口气
        c=CH[i//2];arpg(s,'light',c,i*4.5+.2,k,69,'0-1-2-'if i%2==0 else '-3-1--',e,.34,.22,'harm',2.)
    for t,n in((9.,"5':3 6':1 3'~:4"),(27.,"1'':2 6':2 5'~:4"),(45.,"3':1 5':1 6':2 1''~:4"),(63.,"6':2 5':1 3'~>:4")):s.wd('light','ten',n,t,.9,k,.30,.55,-.15,br=.05,lp=4600)
    s.out('kongshan',dict(base=(-34,.8,'hall'),day=(-30,.7,'hall'),gone=(-31,.9,'gorge'),light=(-32,.95,'hall')),'48k',extra=dict(use='空山（第三章）。base 常开；day=744 王维的琴；gone=758，同几句话只剩前半句；light=返景，静坐时随光走近淡进来，应了声就退'))
def chunwang():
    """春望：一小节八秒。杜甫的调子一步一步往下；lamp 是灯市小曲放慢一倍，用泛音，揭回 743 才亮"""
    k=50;s=Score(64,757);BS=["6 3","6 1","4 1","5 2","4 1","6 3","2 6","5 2"]
    for i,c in enumerate(BS):
        t=i*8.;a=[bass(x,k,38) for x in c.split()];s.pad('base',[a[0],a[1]+(12 if a[1]-a[0]<3 else 0)],t,6.8,.20,2.5,3.5);s.add('base',pad(a[0]+12,7,'warm',3,3,s.rng),t,.28);s.add('base',qin(a[0],5,.40,'~',s.rng),t+.05,.8,-.1)
        s.drum('base','da',t+.1,.26,.75,0,.8)
        if i%2:s.drum('base','da',t+.75,.16,.6,0,.8)
    for i,(t,n) in enumerate(((1.,FU[0]),(9.5,FU[1]),(25.,FU[2]),(33.5,FU[3]))):s.wd('grief','tenv' if i%2==0 else 'ten',n,t,.72,k+12,.46,.85,.12,br=.045,lp=3600)
    s.wd('grief','ten',"3'/~:3 2':1 1':1 6~:3",43.,.8,k+12,.46,.8,.12,br=.045,lp=3800);s.wd('grief','ten',"5:1 3:1.5 2:.5 6,~>:5",52.,.85,k+12,.40,.85,.12,br=.05,lp=3000)
    for i in range(8):       # 家书：同一小句，一遍一遍，每遍差一点；第三个月还没回信
        n=("6,:.5 1:.5 2:.5 3:1.5","6,:.5 1:.5 2:.5 5:1.5","6,:.5 1:.5 3:.5 2:1.5","5,:.5 6,:.5 1:.5 2:1.5")[i%4]
        for j in range(2):s.pl('letter','qin',n,i*8+1.+j*4.,.62,k+12 if j else k,.40-.05*j,.8,.2-.4*j,.02)
        s.pl('letter','ruan',"6,,:1 3,:1 6,:1 3,:1",i*8+.05,1.9,k,.26,.5,.1,.02) if i%2==0 else s.pl('letter','ruan',"5,,:1 2,:1 5,:1 2,:1",i*8+.05,1.9,k,.26,.5,.1,.02)
    for i,n in enumerate(JIE):s.pl('lamp','harm',n.replace('~',''),i*8.,1.,k+12,.44,.85,-.2,.03);s.wd('lamp','oca',n.split()[0].replace('5:','5~:').split(':')[0]+":3",i*8.+4.,1.,k+12,.16,.5,.4,br=.05,lp=1800)
    s.out('chunwang',dict(base=(-30,.5,'hall'),grief=(-27,.75,'hall'),letter=(-30,.55,'hall'),lamp=(-28,.95,'hall')),'48k',extra=dict(use='春望（第五章）。base 常开；grief=757 街上与杜甫；letter=地窖、念信、家书；lamp=743 那盏灯（灯市小曲放慢一倍），揭回去或守着小满时亮'))
def tianmu():
    """天姥：一小节两秒，六拍。fly 一夜飞度；gate 列缺霹雳；wake 醒来只剩枕席，一张琴，把主题倒着走回地上"""
    k=50;s=Score(64,746);e=1/3;UP=["1 5 3","2 6 5","4 1 6","5 2 6","6 3 1","4 1 6","2 6 4","5 2 5"]
    P=lambda i:HM[i%8] if i<16 else UP[(i//2)%8]
    for i in range(32):
        t=i*2.;c=P(i)
        if i%2==0:b=bass(c.split()[0],k,38);s.pad('base',[b,b+7],t,3.6,.16,1.5,2.4);s.add('base',pad(sorted(chord(c,k,62))[1],4,'glass',1.5,3,s.rng),t,.30);s.add('base',pad(sorted(chord(c,k,74))[0],4,'glass',2,3,s.rng),t+1,.14)
        arpg(s,'fly',c,t,k,57 if i%8<4 else 62,'012345'if i%4<2 else '543210' if i%4==3 else '024135',e,.42,.40+.06*np.sin(i*np.pi/16),ring=1.2)
        if i%2:arpg(s,'fly',c,t+e/2,k,74,'0-1-2-',e,.20,.30,ring=1.)
        s.drum('gate','da',t+.02,(.62,.34,.46,.34)[i%4],.8,0,.92)
        for j,v in((2,.26),(3,.4),(5,.3)):s.drum('gate','gu' if j==3 else 'men',t+j*e,v+(.12 if i%8>5 else 0),.55,.2*(-1)**j)
        if i%8==7:
            for j in range(12):s.drum('gate','gu',t+j*e/2,.22+.045*j,.55,-.15+.03*j)
        b=bass(c.split()[0],k,38);s.add('gate',ruan(b,1.,.6,'',s.rng),t,.8,-.15);s.add('gate',ruan(b+7,.5,.42,'',s.rng),t+3*e,.6,-.15)
    for j,n in enumerate(TH):s.wd('fly','ten',n,j*4.-e+(0 if j or True else 0),e,k+12 if j%3 else k+12,.50,.85,.15,br=.035,lp=6500)
    for t,n in((34,"5':3 3':3 2':6"),(42,"6':3 5':3 3':6"),(50,"5':1 6':2 5':1 3':2 5'~:6")):s.wd('fly','ten',n,t,e,k,.40,.7,.15,br=.04,lp=6000)
    for i,n in enumerate(("5,,:3 1,:3 2,:3 3,:3","6,,:3 1,:3 3,:6","4,,:3 6,,:3 1,:6","5,,:3 2,:3 5,:6")*2):s.pad('gate',[m for _,_,m,_ in parse(n,k+12)[0]][:2],i*8,6.5,.26,1.,1.4);s.wd('gate','bass',n.replace(',,',','),i*8.,2*e,k+12,.55,.8,0,br=.05,lp=2600)
    for t,g in((0,.7),(16,.45),(32,.8),(48,.45)):gong(s,'gate',t,g,.72)
    for t,n in((1.,"5'~:3 3':2 2':1 1'~:5"),(13.,"6:2 5:1 3:2 2:1 1~:5"),(25.,"2:1 1:2 6,:1 5,o~:7"),(38.,"3:1.5 2:1 1:1 6,~:5"),(50.,"5,:1.5 1/~:6")):s.pl('wake','qin',n,t,.85,k,.5,1.25,-.08,.03)
    s.wd('wake','bass',"5,</:2 1~>:6",56.,.8,k+12,.30,.7,.3,br=.05,lp=2200)
    s.out('tianmu',dict(base=(-29,.8,'hall'),fly=(-23,.6,'hall'),gate=(-22,.5,'gorge'),wake=(-27,.7,'hall')),'56k',extra=dict(use='天姥之梦（第四章乙）。base 常开；fly=镜湖、上天梯；gate=洞天将开，鼓与锣；wake=746 醒着的那间屋，只有一张琴'))
def wenyue():
    """问月与终章，96 秒。前半问（明月动机），后半答（李白的四句，第三第四遍唱全）。recall 把一路上的人请回来：纤夫的绳、王维、杜甫、灯市的孩子"""
    k=50;s=Score(96,762,9.);C2=MCH+HM+HM
    for i in range(32):
        t=i*3.;c=C2[i];b=bass(c.split()[0],k,38);s.pad('base',[b,b+7 if c.split()[0]!='3' else b+3],t,2.6,.15,1.,1.8)
        if i%2==0:s.add('base',pad(sorted(chord(c,k,62))[0],5,'glass',2,3,s.rng),t,.24)
        s.add('base',qin(b,2.8,.34,'',s.rng),t+.02,.6,-.05);arpg(s,'base',c,t,k,57,'-0-2-1',.5,.22,.24,ring=1.6)
        if i>=8:arpg(s,'full',c,t,k,57 if i<24 else 62,'012321'if i<24 else '013543',.5,.36,.34+.05*(i>=24),ring=1.2)
        if i>=16:s.add('full',ruan(b+12,1.3,.34,'',s.rng),t,.5,.15);s.add('full',ruan(b+19 if c.split()[0]!='3' else b+15,1.,.26,'',s.rng),t+1.5,.45,.15)
        if i>=24:s.drum('full','da',t,.24,.55,0,.95);s.drum('full','men',t+1.5,.2,.4,.2)
    for i,n in enumerate(MOON):s.pl('ask','qin',n,i*3.,.75,k,.52,1.1,-.1,.025)
    for t,n in((49.,"5,/:2 1~:5"),(61.,"5,:1 1:2 2~:4"),(73.,"5,/:2 1~:5"),(85.,"5,:1 1:2 2:1 3~:5")):s.pl('ask','qin',n,t,.75,k,.44,1.,-.12,.03)
    # 一人一段
    s.pl('recall','ruan',"6,,!:.9 6,,:.55 3,:.55 "*6,1.,1.,k,.34,.75,.25);s.wd('recall','ten',"5,</:2.4 1~>:5",3.,1.,k+12,.34,.75,-.25,br=.05,lp=2600)       # 逆水：绳与箫
    s.pl('recall','harm',WEI[0],13.,.8,k+12,.44,.95,.3,.03);s.wd('recall','oca',WEI[3],19.,.62,k+12,.28,.7,.3,br=.06,lp=2200)                                   # 空山
    s.wd('recall','tenv',FU[0],25.,.72,k+12,.42,.8,-.25,br=.045,lp=3400);s.wd('recall','ten',FU[3],33.,.72,k+12,.40,.8,-.25,br=.045,lp=3200)                     # 春望
    for i in(0,1):s.pl('recall','harm',JIE[i],37.5+i*6.,.75,k+12,.42,.85,.25,.02)                                                                               # 灯市
    for t,n,kd in((50.5,"1:1 2:2 3:1 5~:3",'harm'),(56.5,WEI[1],'harm'),(74.,JIE[4],'harm'),(86.,JIE[7],'harm')):s.pl('recall',kd,n,t,.7,k+12,.36,.8,.3,.03)
    s.wd('recall','bass',FU[1],62.,.75,k+12,.30,.75,-.3,br=.05,lp=2400)
    e=.5
    for j,n in enumerate(TH):
        s.wd('full','ten',n,48+j*6.-e,e,k+12,.46,.85,.12,br=.04,lp=4600);s.wd('full','tenv',n,72+j*6.-e,e,k+12,.56,.95,.12,br=.035,lp=5600);s.pl('full','qin',n,72+j*6.-e,e,k,.56,.7,-.2,.015)
    for j,n in((0,A_),(1,D_)):s.wd('full','oca',n,24+j*12.-e,e*1.5,k+12,.26,.6,.2,br=.05,lp=2400)
    s.out('wenyue',dict(base=(-29,.6,'hall'),ask=(-27,.65,'hall'),recall=(-28,.95,'hall'),full=(-23,.6,'hall')),'48k',extra=dict(use='问月与终章（第七章、尾声）。base 常开；ask=李白问（明月动机）；recall=一路上的人（逆水的绳、王维、杜甫、灯市小曲）按旧账给多少；full=四句唱全，盛着月亮走到门口、天亮、片尾才给满'))
if __name__=='__main__':
    import env2
    for a in sys.argv[1:] or ['dengshi','kongshan','chunwang','tianmu','wenyue']:globals()[a]()
    env2.manifest()
