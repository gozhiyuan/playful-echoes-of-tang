"""Recitation. Renders every line with several speeds/styles, listens back with an ASR, keeps the best.
usage: voice.py [cine ids...]   -> tools/audio/out/lines/<id>_<i>.wav"""
import sys,os,json,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,soundfile as sf,kokoro as tts,asr
from express import express
from poems_py import P
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));OUT=R+'/tools/audio/out/lines';os.makedirs(OUT,exist_ok=True)
T=json.loads(subprocess.check_output(['node','--input-type=module','-e',f"import p from '{R}/src/books/tang/poems.js';console.log(JSON.stringify(Object.fromEntries(Object.entries(p).map(([k,v])=>[k,v.lines]))))"]))
SR=24000
LIBAI,DUFU,WANG=71,67,83
CFG={ # sid, speed, caesura seconds
'c1_lushan':(LIBAI,.76,.30),'c2_yuexia':(LIBAI,.80,.24),'c3_luzhai':(WANG,.74,.42),'c4_jiangjinjiu':(LIBAI,.88,.20),
'c5_chunwang':(DUFU,.74,.40),'c6_baidi':(LIBAI,.84,.20),'c7_wenyue':(LIBAI,.80,.26),'huixiang':(DUFU,.76,.5),'weicheng':(WANG,.76,.5)}
SPD={('c4_jiangjinjiu',0):.76,('c4_jiangjinjiu',1):.78,('c4_jiangjinjiu',2):.77,('c4_jiangjinjiu',3):.78,('c4_jiangjinjiu',4):.82,('c4_jiangjinjiu',6):.80,('c1_lushan',0):.72,('c1_lushan',1):.72,('c1_lushan',2):.72,('c1_lushan',3):.68,('c4_jiangjinjiu',24):.76,('c4_jiangjinjiu',10):.92,('c4_jiangjinjiu',11):.92,('c7_wenyue',15):.74,('c7_wenyue',13):.75,('c5_chunwang',7):.68}
# 每句的吟法：顿(秒) 末=末字拖长 顿字=顿前字拖长 起伏=音高放大 落=句末下沉 提=句首上扬 力=分贝。没写的按奇偶句默认
BASE={'c1_lushan':dict(gap=.42,rng=1.25),'c2_yuexia':dict(gap=.34,rng=1.18),'c3_luzhai':dict(gap=.60,rng=1.05,last=1.45),'c4_jiangjinjiu':dict(gap=.24,rng=1.32),'c5_chunwang':dict(gap=.55,rng=1.12,last=1.5),'c6_baidi':dict(gap=.28,rng=1.28),'c7_wenyue':dict(gap=.38,rng=1.2),'huixiang':dict(gap=.5,rng=1.1,last=1.4),'weicheng':dict(gap=.5,rng=1.12,last=1.45)}
LINE={('c1_lushan',2):dict(rng=1.45,lead=1.5,db=2.5,last=1.3),('c1_lushan',3):dict(gap=.6,last=1.7,db=-.5),
('c2_yuexia',2):dict(lead=1.,db=1.5),('c2_yuexia',3):dict(gap=.42,db=-.5),('c2_yuexia',4):dict(db=-1.5,rng=1.05),('c2_yuexia',5):dict(db=-1.5,rng=1.05),('c2_yuexia',7):dict(db=1.5,rng=1.35),('c2_yuexia',8):dict(db=2.5,rng=1.45,lead=1.),('c2_yuexia',9):dict(db=2.5,rng=1.4,last=1.5),('c2_yuexia',11):dict(db=-2,last=1.6,fall=-2),('c2_yuexia',12):dict(db=-1,last=1.4),('c2_yuexia',13):dict(db=-.5,last=1.8,gap=.45),
('c3_luzhai',0):dict(db=-1),('c3_luzhai',3):dict(db=-1.5,last=1.7,gap=.7),
('c4_jiangjinjiu',0):dict(lead=2.,rng=1.45,db=2,last=1.5,gap=.34),('c4_jiangjinjiu',1):dict(db=1,last=1.6),('c4_jiangjinjiu',2):dict(gap=.4,db=-.5,last=1.5),('c4_jiangjinjiu',3):dict(gap=.45,db=-1.5,last=1.7,fall=-2),('c4_jiangjinjiu',4):dict(db=1,lead=1.),('c4_jiangjinjiu',6):dict(db=2.5,rng=1.5,lead=1.5),('c4_jiangjinjiu',7):dict(db=2.5,rng=1.45),('c4_jiangjinjiu',10):dict(db=2,rng=1.4,last=1.4),('c4_jiangjinjiu',11):dict(db=3,rng=1.5,last=1.5),('c4_jiangjinjiu',12):dict(db=-1),('c4_jiangjinjiu',13):dict(db=-1.5),('c4_jiangjinjiu',15):dict(db=2,rng=1.4),('c4_jiangjinjiu',16):dict(db=-1.5,rng=1.1,last=1.4),('c4_jiangjinjiu',17):dict(db=1),('c4_jiangjinjiu',22):dict(db=3,rng=1.45,lead=1.5,last=1.4),('c4_jiangjinjiu',23):dict(db=3,rng=1.5),('c4_jiangjinjiu',24):dict(db=2,gap=.45,last=1.9,rng=1.4),
('c5_chunwang',0):dict(db=1,last=1.6),('c5_chunwang',3):dict(db=.5,last=1.5),('c5_chunwang',5):dict(db=-1,last=1.4),('c5_chunwang',6):dict(db=-1.5),('c5_chunwang',7):dict(db=-2.5,last=1.8,gap=.7,fall=-2),
('c6_baidi',0):dict(lead=1.),('c6_baidi',1):dict(db=1,rng=1.35),('c6_baidi',3):dict(db=2.5,rng=1.45,last=1.7,lead=1.),
('c7_wenyue',0):dict(lead=1.,db=1),('c7_wenyue',1):dict(gap=.55,last=1.5,db=-1),('c7_wenyue',4):dict(last=1.25,rng=1.1,first=1.),('c7_wenyue',10):dict(db=-2.5,gap=.55,last=1.5),('c7_wenyue',11):dict(db=-1.5,gap=.5,last=1.6),('c7_wenyue',12):dict(db=0),('c7_wenyue',13):dict(db=1,last=1.6),('c7_wenyue',14):dict(db=1.5,lead=1.),('c7_wenyue',15):dict(db=0,last=1.9,gap=.55)}
def how(k,i):
    d=dict(gap=CFG[k][2],last=1.22 if i%2==0 else 1.45,hold=1.14,rng=1.2,fall=-.5 if i%2==0 else -1.6,lead=0,first=1.06,db=0);b=dict(BASE.get(k,{}));l=b.pop('last',None);d.update(b)
    if l and i%2:d['last']=l
    d.update(LINE.get((k,i),{}));return d
def env(x,w=.012):
    n=int(w*SR);return np.sqrt(np.convolve(x**2,np.hanning(n)/np.hanning(n).sum(),'same'))
def runs(m):
    d=np.flatnonzero(np.diff(np.r_[0,m.astype(int),0]));return list(zip(d[::2],d[1::2]))
def clean(x):
    e=env(x);pk=np.percentile(e,97);r=runs(e>pk*.03)
    m=[]                              # merge close islands
    for a,b in r:
        if m and a-m[-1][1]<.05*SR:m[-1][1]=b
        else:m.append([a,b])
    tot=max(e[a:b].max() for a,b in m)
    ok=lambda s:(s[1]-s[0])>.13*SR and e[s[0]:s[1]].max()>.16*tot
    while len(m)>1 and not ok(m[0]):m.pop(0)
    while len(m)>1 and not ok(m[-1]):m.pop()
    a,b=max(0,m[0][0]-int(.03*SR)),min(len(x),m[-1][1]+int(.10*SR));y=x[a:b].copy()
    f=int(.02*SR);y[:f]*=np.linspace(0,1,f);f=int(.09*SR);y[-f:]*=np.linspace(1,0,f)**1.5
    return y
def caesura(y,frac,gap,n):
    """set the pause(s) at the marked caesura(s) to `gap` seconds"""
    e=env(y);thr=np.percentile(e,95)*.10;cuts=[]
    for f in frac:
        c=[(s,b) for s,b in runs(e<thr) if abs((s+b)/2/len(y)-f)<.17 and b-s>.012*SR]
        if c:cuts.append(max(c,key=lambda s:(s[1]-s[0])/SR-abs((s[0]+s[1])/2/len(y)-f)*.6))
    o=[];p=0;pos=[];lo=0
    for s,b in sorted(set(cuts)):
        cur=(b-s)/SR;mid=(s+b)//2;h=int(.008*SR)
        w=np.linspace(1,0,h)
        if cur>gap:   # shorten
            k=int((cur-gap)*SR/2);A=y[p:mid-k].copy();A[-h:]*=w;p=mid+k;o+=[A];lo+=len(A);pos.append((max(0,lo-int(gap*SR/2)),lo+int(gap*SR/2)))
        else:
            A=y[p:mid].copy();A[-h:]*=w;z=int((gap-cur)*SR);o+=[A,np.zeros(z)];p=mid;lo+=len(A);pos.append((lo-(mid-s),lo+z+(b-mid)));lo+=z
        y=y.copy();y[p:p+h]*=w[::-1]
    o.append(y[p:]);return np.concatenate(o),len(cuts),pos
def pick(k,i,verbose=True):
    sid,sp,gap=CFG[k];gap=how(k,i)['gap'];sp=SPD.get((k,i),sp);txt=P[k][i];L=len(P[k])
    end='.' if (i%2 or i==L-1) else ','
    c=[len([1 for ch in part if ch.isdigit()]) for part in txt.split(',')];n=sum(c)
    frac=np.cumsum(c)[:-1]/n
    best=None
    for ds in(0,.03,-.03):
        for sl in(None,60,100):
            x=tts.say(txt+end,sid,sp+ds,sl);y=clean(x);y,nc,cu=caesura(y,frac,gap,n)
            h=asr.hear(y);er=asr.perr(T[k][i],txt,h)
            f=tts.f0(y);d=abs(np.diff(np.log2(f+1e-9)))*12;j=np.mean(d[d<100]>4) if (d<100).any() else 1
            v=f[f>0];rng=12*np.log2(np.percentile(v,95)/np.percentile(v,8))
            s=er*3+j*20+abs(ds)*4+(nc<len(frac))*1.5+max(0,rng-15)*.15
            if best is None or s<best[0]:best=(s,y,er,h,j,rng,np.median(v),sp+ds,sl,cu)
            if best[0]<1.3:break
        if best[0]<2.2:break
    s,y,er,h,j,rng,md,sp,sl,cu=best;H=how(k,i);db=H.pop('db');H.pop('gap')
    # 吟：听一遍，听错就收敛一点再来
    for q in(1.,.6,.3,0):
        z=express(y,c,cu,**{a:(1+(b-1)*q if a in('last','hold','rng','first') else b*q) for a,b in H.items()}) if q else y
        h2=asr.hear(z);e2=asr.perr(T[k][i],txt,h2)
        if e2<=er:break
    y,h,er=z,h2,e2
    y=y/np.sqrt((y[env(y)>.02]**2).mean())*.1*10**(db/20)
    sf.write(f'{OUT}/{k}_{i}.wav',y,SR,subtype='FLOAT')
    print(f'{k}_{i} s{s:.2f} err{er} {h} f0 {md:.0f} rng {rng:.0f} jump {j*100:.0f}% sp{sp:.2f}/{sl} dur {len(y)/SR:.2f} x{q}',flush=True)
if __name__=='__main__':
    for a in sys.argv[1:] or CFG:
        if ':' in a:k,i=a.split(':');pick(k,int(i))
        else:
            for i in range(len(P[a])):pick(a,i)
