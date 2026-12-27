"""Eleven looping cues. usage: music.py [ids]"""
import sys
from lib import *
from env import *
from themes import *
def fx(m,**k):
    for a,b in k.items():m.set(a,*b[:3],**(b[3] if len(b)>3 else {}))
EB=dict(body_='erhu')
def arps(m,kind,c,t,q,k,lo,pat,sp,v,g,sw=.5,pan=0,ring=None):
    for j,(b,n) in enumerate(arp(c,k,lo,pat,sp)):m.add(kind,pluck(kind,n,ring,round(v+(.12 if j%4==0 else 0),1)),max(0,t+b*q+m.rng.normal(0,.008)),g,pan+sw*np.sin(j*.8+t))
UP16='0 1 2 3 4 5 4 3 2 3 4 5 4 3 2 1'
def title():
    q=1.;m=Mix(96,1,8);k=60
    for i in range(24):
        t=i*4*q
        if i<4:
            m.pl('guqin',MOON[i],t,q,k,.6,1.05,-.1);m.ch(chord(MCH[i],k,60),t,4,'glass',.10,2,3);m.ch([bass(MBS[i],k,33)],t,4,'warm',.22,1.5,2)
        elif i<12:
            j=i;m.wd('xiao',MOON[j]+(';' if i%2 else ''),t,q,k+12,.52,.6,.15);arps(m,'guqin',MCH[j],t,q,k,50,'0 1 2 3 2 1 2 1',.5,.38,.62,.15,-.2)
            m.ch(chord(MCH[j],k,50),t,4,'warm' if i<8 else 'str',.28,1.2,1.6);m.ch([bass(MBS[j],k,33)],t,4,'str',.28+.02*(i-4),1,1.4)
            if i>=8:m.ch(chord(MCH[j],k,62),t,4,'str',.05*(i-7),1.5,1.5)
            if i==11:
                for u in range(9):m.hit('dagu',t+2+2*(u/9)**.8,.2+.04*u,.6)
        elif i<20:
            j=i-4;l=1 if i<18 else .7
            m.wd('erhu',MOON[j],t,q,k,.75*l,.75,-.2);m.wd('dizi',MOON[j],t,q,k+12,.55*l,.28,.25)
            m.ch([bass(MBS[j],k,31),bass(MBS[j],k,31)+12],t,4,'str',.5*l,.4,1.);m.ch(chord(MCH[j],k,55),t,4,'str',.45*l,.5,1.);m.ch(chord(MCH[j],k,67),t,4,'choir',.36*l,.8,1.2)
            arps(m,'zheng',MCH[j],t,q,k,60,UP16,.25,.5*l,.45);m.hit('dagu',t,.75*l,.75);m.hit('dagu',t+2.5*q,.35*l,.6)
            if i in(12,16):m.hit('bo',t,.45,.5,.2);m.hit('bianzhong',t,.6,.55,-.2,hz(45)/196)
        else:
            m.pl('guqin',["6,^:1 3^:3","5^:1 6^:3","6,/:1 3~~:3","2:1.5 1:.5 6,~:2"][i-20],t,q,k,.5,1.,-.1);m.ch(chord(["6 1 3","4 1 6","1 3 5","6 3 1"][i-20],k,55),t,4,'glass',.12,2,3);m.ch([bass("6416"[i-20],k,33)],t,4,'warm',.24,1.5,2)
    m.hit('qing',88,.35,.5,.3,.8,'bell')
    fx(m,guqin=(.8,.6),xiao=(.8,.6),erhu=(.68,.5,'hall',EB),dizi=(.65,.5),zheng=(.7,.45),perc=(.8,.3),bell=(.6,.8,'temple'),pad=(1.15,.3));return m
def studio():
    q=60/54;m=Mix(18*4*q,2,8);k=65-5
    CH=["4 6 1 3","1 3 5 2","6 1 3 5","2 4 6 1","4 6 1 3","1 5 2 3","2 6 1 4","5 1 2 6"]
    ML=["r:2 6^:2","3:3 2:1","r:1 3:.5 5:2.5","r:4","6:1.5 5:.5 3:2","r:1 2:3","r:1 1:.5 2:.5 3:2","r:4","r:2 6^:1 1'^:1","3'^:4","r:1 5:1 6:2","r:4","6:.5 5:.5 3:3","2:1 3:.5 1:2.5","r:4","r:2 6,:1 1:1","3:4","r:4"]
    for i in range(18):
        t=i*4*q;c=sorted(chord(CH[i%8],k,48));l=.8 if i<16 else .5
        m.ch([x for x in c],t,4*q,'warm',.22,2,2.5);m.ch([c[-1]+12],t,4*q,'glass',.08,2.5,3)
        for j,b in enumerate((0,.5,1,2.5)):m.add('soft',pluck('soft',([c[0]-12]+c)[j],None,round(.34*l+(.1 if j==0 else 0),1)),t+b*q+m.rng.uniform(0,.03),.7,-.25+.12*j)
        m.pl('soft',ML[i],t,q,k+12,.5,.95,.15)
    fx(m,soft=(1.1,.55),pad=(1,.35));return m
def lushan():
    q=60/88;m=Mix(32*4*q,3,7);k=62
    X=["3':1.5 2':.5 1':2","6:1 1':1 5~:2","6:1.5 5:.5 3:1 5:1","2~:4;","3:1 5:1 6~:2","1':1 6:.5 5:.5 6~:2","5:1.5 3:.5 2:1 3:1","5~:4;"];XC=["1 3 5","4 6 1","6 1 3","5 2 5","6 1 3","4 6 1","2 6 4","5 2 5"];XB="14656425"
    for i in range(32):
        t=i*4*q;s,j=divmod(i,8);c,b=(LCH[j],LBS[j]) if s!=1 else (XC[j],XB[j])
        if s==0:arps(m,'zheng',c,t,q,k,55,'0 1 2 3 4 3 2 1',.5,.45,.6);m.wd('dizi',LIBAI[j]+(';' if j%4==3 else ''),t,q,k+12,.5,.5,.2);m.ch([bass(b,k,38)],t,4*q,'warm',.3,.6,1.2);m.ch(chord(c,k,50),t,4*q,'warm',.16,1,1.5)
        if s==1:m.wd('xiao',X[j],t,q,k+5-5+0,.55,.7,.1);arps(m,'guqin',c,t,q,k,50,'0 2 1 2 3 2 1 2',.5,.4,.6,.1,-.25);m.ch(chord(c,k,57),t,4*q,'str',.24,1,1.5);m.ch([bass(b,k,38)],t,4*q,'str',.28,.6,1.2)
        if s==2:
            arps(m,'zheng',c,t,q,k,62,UP16,.25,.45,.5);m.wd('dizi',LIBAI[j],t,q,k+12,.65,.5,.2);m.wd('erhu',LIBAI[j],t,q,k,.6,.5,-.2)
            m.ch([bass(b,k,33),bass(b,k,33)+12],t,4*q,'str',.4,.3,1);m.ch(chord(c,k,57),t,4*q,'str',.36,.5,1.2);m.pat('tanggu',"6..3..4.",t,q/2,.35,-.2,.6);m.pat('jiegu',"4.33 4.33 4.33 4.33",t,q/4,.16,.35,.6);m.pl('ruan',f"{b},:1.5 {b},:1.5 {b},:1",t,q,k,.55,.6,-.2)
        if s==3:
            m.pl('guqin',["5^:1 1'^:3","6^:1 3'^:3","6^:2 5^:2","2'^:4","5,:.5 1:.5 2:.5 3:.5 5~:2","6:1 1'~:3","5/:1 3:1 2:2","1o~:4"][j],t,q,k,.55,1.,-.1);m.ch(chord(c,k,62),t,4*q,'glass',.12,1.5,2);m.ch([bass(b,k,38)],t,4*q,'warm',.3,1,1.5)
            if j>=4:arps(m,'zheng',c,t,q,k,62,'0 - 2 - 3 - 2 -',.5,.3,.45)
    m.add('birds',birds(m.dur-2,m.rng,.12,.4,True),1)
    fx(m,zheng=(.6,.4),dizi=(.55,.5,'valley'),guqin=(.9,.5),xiao=(.7,.6),erhu=(.45,.45,'hall',EB),ruan=(.6,.2),perc=(.7,.3),birds=(.5,.5,'valley'),pad=(1,.25));return m
CA=["5:.5 5:.5 6:.5 5:.5 1':1 5:1","6:.5 b7:.5 6:.5 5:.5 3:1 5:1","1':.5 2':.5 1':.5 b7:.5 6:.5 5:.5 6:1","5~:3 r:1","3:.5 3:.5 5:.5 3:.5 2:1 1:1","2:.5 3:.5 5:.5 6:.5 5:1 3:1","2:.5 3:.5 2:.5 1:.5 6,:.5 1:.5 2:1","1~:3 r:1"]
CB=["1'!:1.5 2':.5 3':1 2':1","1':.5 2':.5 1':.5 6:.5 5~:2","6:1.5 1':.5 6:.5 5:.5 3:1","5~:4","4:.5 5:.5 6:.5 1':.5 2':1 1':1","6:.5 1':.5 6:.5 5:.5 4:1 5:1","3:.5 5:.5 3:.5 2:.5 1:.5 2:.5 3:1","2:1 5:3"]
CAC=["1 3 5","4 6 1","4 1 6","5 2 5","1 3 5","5 2 5","2 6 4","1 5 3"];CBC=["1 5 3","6 1 3","4 6 1","5 2 5","4 6 1","2 4 6","6 1 3","5 2 5"]
def changan():
    q=60/116;m=Mix(48*4*q,4,5);k=62
    sec=[('V',4),('A1',8),('A2',8),('B',8),('P',4),('A3',8),('B2',8)];i=0
    for nm,L in sec:
        for j in range(L):
            t=i*4*q;T=4*q;c=(CBC if nm[0]=='B' else CAC)[j] if nm not in'VP' else ["1 5 3","4 1 6"][j%2];b=c[0];lv=dict(V=0,A1=1,A2=2,B=2,P=1,A3=3,B2=3)[nm]
            m.pat('tanggu',["8..56.5.","8..56.67"][j%2],t,q/2,.55,-.15,.8);m.pat('jiegu',"7.45 7.45 7.45 7545" if lv else "7.4. 7.4. 7.4. 7.45",t,q/4,.36,.35,.75)
            m.pat('clap',"..6...6." ,t,q/2,.34,.15)
            if lv>=1:m.pat('ling',"4.4.4.4.",t,q/2,.28,-.5)
            if lv>=2:m.pat('dagu',"7..4....",t,q/2,.55)
            if lv>=3 and j%4==0:m.hit('bo',t,.5,.5,.3)
            if j==L-1:m.pat('tanggu',"........5566 7789",t,q/4,.5,-.3)
            m.pl('ruan',f"{b},:.75 {b},:.75 {b}:.5 5,:1 {b},:.5 {b}:.5",t,q,k,.65,.7,-.25,tr='ruan')
            cc=sorted(chord(c,k,57))
            for h in(1,3,5,7):
                for z in(0,1,2):m.add('ruan',pluck('ruan',cc[z],.3,.5),t+h*q/2+.009*z,.3,-.35)
            if nm=='V':m.pl('pipa',["1:.5 1:.25 1:.25 5:.5 1:.5 6:.5 5:.5 3:.5 5:.5","1:.5 1:.25 1:.25 5:.5 1:.5 b7:.5 6:.5 5*:1"][j%2],t,q,k,.7,.7,.2)
            if nm=='A1':m.pl('pipa',CA[j],t,q,k+12-0,.8,.85,.15);m.pl('pipa',CA[j],t,q,k,.55,.45,.15)
            if nm=='A2':m.wd('dizi',CA[j],t,q,k+12,.7,.6,.2);m.pl('pipa',["1'*:4","6*:4","1'*:4","5*:2 2':.5 1':.5 6:.5 5:.5"][j%4],t,q,k,.55,.6,-.1);m.ch([x for x in cc],t,T,'str',.2,.2,.4)
            if nm in('B','B2'):
                m.wd('erhu',CB[j],t,q,k,.75,.7,-.2);m.ch(cc,t,T,'str',.24+.06*(lv==3),.2,.4);arps(m,'zheng',c,t,q,k,62,UP16,.25,.45,.4)
                if lv==3:m.wd('dizi',CB[j],t,q,k+12,.7,.45,.25)
            if nm=='P':m.pat('jiegu',"9696 9669 9696 9999",t,q/4,.4,.3);m.pl('pipa',["1'!:.25 1':.25 b7:.25 6:.25 5:.25 5:.25 6:.25 b7:.25 1'!:.25 1':.25 2':.25 1':.25 b7:.25 6:.25 5:.25 6:.25","5!:.25 5:.25 6:.25 5:.25 4:.25 3:.25 2:.25 3:.25 5!:.25 5:.25 6:.25 b7:.25 1'*:1"][j%2],t,q,k,.8,.8,.1)
            if nm=='A3':
                m.wd('dizi',CA[j],t,q,k+12,.8,.55,.2);m.wd('erhu',CA[j],t,q,k,.7,.5,-.2);m.pl('pipa',CA[j],t,q,k+12,.8,.6,.1);m.ch(cc,t,T,'str',.32,.12,.3);m.ch([bass(b,k,33),bass(b,k,33)+12],t,T,'str',.35,.1,.3)
            i+=1
    fx(m,pipa=(1.0,.22),dizi=(.72,.3),erhu=(.72,.3,'hall',EB),zheng=(.6,.3),ruan=(.55,.12),perc=(.40,.16),pad=(.9,.2));return m
def ruin():
    """changan, half the notes gone"""
    q=1.25;m=Mix(18*4*q,5,8);k=62-5
    F1=["5:1 r:.5 5:.5 1'~:1.6 r:.4","r:1 6:.5 5:.5 3~:2","r:4","r:4","3:.5 r:.5 5:.5 r:.5 2:1 1~:1","r:4","2:.5 3:.5 r:1 6,~:2","r:4"]
    for i in range(18):
        t=i*4*q
        if i%6==0:m.ch([33,40] if i%12==0 else [29,41],t,5.6*4*q,'str',.40,6,6);m.ch([57,64] if i%12==0 else [57,60],t+6,4*4*q,'glass',.10,6,7)
    for i in(0,1,4,6):m.wd('xun',F1[i],i*4*q+.2,q,k,.5,.75,.1)
    for i,s in((2,"5\\:1 r:2 5^:1"),(3,"r:2 6,o:2"),(5,"r:1 3^:1 r:2"),(7,"r:1 1,o:3")):m.pl('guqin',s,i*4*q,q,k,.45,.85,-.2)
    # where there was a crowd, one pipa string is left
    for i,s in((8,"5:.5 5:.5 6:.5 5:.5 r:2"),(9,"r:4"),(10,"6:.5 r:.5 6:.5 r:.5 3:1 r:1"),(11,"r:3 5^:1"),(12,"1':.5 2':.5 r:.5 b7:.5 r:2")):m.pl('pipa',s,i*4*q,q,k+12,.42,.8,.25,ring=1.6)
    for i in(9,11):m.pat('tanggu',"3.......2...",i*4*q,q/2,.5,-.4,.5,.8)
    m.wd('cello',"3,:3 5,:1 | 2,:2 1,:2 | 6,,~>:4",13*4*q,q,k,.45,.6,-.2);m.wd('xun',"5/:1 1':.7 5~:1.7 r:.6",13.5*4*q,q,k,.4,.6,.2);m.wd('xun',"3:.5 2:.5 1~>:2.4",16*4*q,q,k,.4,.65,.1)
    m.hit('zhong',8*4*q-1,.22,.6,0,1,'bell');m.add('env',windbed(m.dur,m.rng,230,.5,.1)*(np.sin(np.linspace(0,np.pi,int(m.dur*SR)))**.5)[:,None],0,.3)
    fx(m,xun=(.85,.8),guqin=(1,.7),pipa=(.7,.9),cello=(.55,.6),perc=(.6,.8),bell=(.5,.8,'temple'),env=(1,0),pad=(1,.35));return m
def wangchuan():
    m=Mix(100,6,9);k=53
    P=[(1.5,"6,/~:3 3^:2"),(9.5,"5:.7 6~~:4"),(18,"3\\:1.2 2:.8 3~:4"),(29,"6^:1 3'^:1 6'^:3"),(40,"6,o:2 1/:1 2:.6 3~~:4"),(53,"5^:1.4 3^:4"),(63,"6/:.8 5:.6 3:.6 2~:3"),(71.5,"1:.7 2:.7 6,~:4"),(83,"3^:.9 6^:.9 1'^:.9 3'^:4")]
    for t,s in P:m.pl('guqin',s,t,1.05,k,.5,1.1,-.08,hum=.03)
    m.hit('qing',0.2,.5,.8,-.3,.8,'bell');m.hit('qing',50,.35,.7,.3,.8,'bell')
    m.wd('xiao',"6/:1 3'~:3.4 2':.5 1':.6 6~>:3.4",74,1.05,k+0,.26,.6,.4)
    for t,a,d in((5,[41,53],22),(38,[38,50],20),(68,[41,48],18)):m.ch(a,t,d,'warm',.22,7,8)
    m.ch([72,77],30,10,'glass',.07,5,7);m.ch([69,72],84,7,'glass',.06,4,6)
    for t,f in((14.6,900),(15.05,1240),(36.7,760),(59.5,1050),(60.3,840),(80.9,980)):m.add('drop',droplet(f,m.rng,.045,.5,.16),t,1,.4)
    fx(m,guqin=(1.1,.8,'temple'),bell=(.55,.9,'temple'),xiao=(.5,1.1,'valley'),drop=(.7,1.4,'temple'),pad=(1,.4,'temple'));return m
SS=["3:.5 5:.5 6:.5 1':.5 3'~:2","2':.5 1':.5 6:1 1'~:2","5:1 6:.5 5:.5 3~:2","2:.5 3:.5 5:1 6~:2","6:.5 1':.5 2':.5 3':.5 5'~:2","3':1 2':.5 1':.5 2'~:2","1':1 6:.5 5:.5 6:1 1':1","6~:4"]
SCH=["6 1 3","4 6 1","5 2 5","6 3 1","1 3 5","2 4 6","4 6 1","6 3 1"]
def songshan():
    q=60/72;m=Mix(28*4*q,7,7);k=60
    for i in range(28):
        t=i*4*q;T=4*q
        if i<4:
            m.pl('guqin',["6,,o:1 3,/:1 6,~:2","r:1 1:.5 2:.5 3~~:2","6,,o:1 4,/:1 1~:2","2:.5 3:.5 5:1 3~:2"][i],t,q,k,.62,1.1,-.1);m.ch([[33,45],[33,45],[29,41],[31,43]][i],t,T,'warm',.4,1.2,1.5);m.hit('dagu',t,.4,.6)
            continue
        j=(i-4)%8;s=(i-4)//8;c=SCH[j];b=bass(c[0],k,33)
        if s==0:
            m.wd('erhu',SS[j]+(';' if j%4==3 else ''),t,q,k,.65,.75,-.1);arps(m,'ruan',c,t,q,k,48,'0 2 1 2 3 2 1 2',.5,.5,.55,.1,-.3,.9);m.ch([b,b+12],t,T,'str',.34,.5,1);m.ch(chord(c,k,55),t,T,'str',.2,.8,1.2);m.pat('dagu',"7..4..5.",t,q/2,.55)
        if s==1:
            m.wd('xiao',["6:1.5 5:.5 3~:2","5:1 3:.5 2:.5 3~:2","1':1.5 6:.5 5:1 3:1","5~:4;","6:1.5 1':.5 2'~:2","1':1 6:.5 5:.5 6~:2","5:.5 6:.5 5:.5 3:.5 2:1 1:1","3~:4;"][j],t,q,k+12-0,.48,.6,.15)
            m.pl('guqin',{'6':"6,o:1 3^:1 6^:2",'4':"4,o:1 1^:1 6^:2",'5':"5,o:1 2^:1 5^:2",'1':"1o:1 5^:1 3'^:2",'2':"2o:1 6^:1 4^:2"}[c[0]],t,q,k,.5,.9,-.2);m.ch(chord(c,k,50),t,T,'warm',.26,1,1.5)
            if j==7:m.pat('tanggu',".... ..34 5566 7789",t,q/4,.45,-.2)
        if s==2:
            m.wd('erhu',SS[j],t,q,k,.85,.7,-.2);m.wd('dizi',SS[j],t,q,k+12-0,.7,.36,.25);arps(m,'zheng',c,t,q,k,57,UP16,.25,.5,.5)
            m.ch([b,b+12],t,T,'str',.5,.15,.6);m.ch(chord(c,k,55),t,T,'str',.42,.2,.6);m.ch(chord(c,k,67),t,T,'choir',.32,.4,.8);m.pat('dagu',"9..5..74",t,q/2,.75);m.pat('tanggu',"..4.5.45",t,q/2,.4,-.3)
            if j%4==0:m.hit('bo',t,.6,.5,.2)
    fx(m,guqin=(1.1,.5),erhu=(.72,.4,'hall',EB),ruan=(.65,.2),zheng=(.6,.35),xiao=(.8,.6),dizi=(.65,.4),perc=(.48,.22),pad=(1,.25));return m
def gorge():
    q=60/138;m=Mix(52*4*q,8,5);k=62;i=0
    OST={'1':"1 5 1' 5 3' 5 1' 5",'6':"6, 3 6 3 1' 3 6 3",'4':"4 1' 4 6 1' 6 4 6",'5':"5, 2 5 2 2' 5 2 5",'2':"2 6 2 6 4 6 2 6"}
    for nm,L in(('I',4),('A',8),('B',8),('P',4),('A2',8),('B2',8),('C',8),('O',4)):
        for j in range(L):
            t=i*4*q;T=4*q;lv=dict(I=0,A=1,B=1,P=1,A2=2,B2=2,C=3,O=0)[nm]
            c=LCH[j%8] if nm[0]=='A' else SCH[j%8] if nm[0] in'BC' else ["6 1 3","4 6 1"][j//2%2]
            b=c[0];nt=OST[b].split();s=' '.join(n+('!' if h%8 in(0,3,6) else '')+':.25' for h,n in enumerate(nt+nt))
            m.pl('pipa' if nm not in'O' else 'zheng',s,t,q,k,.5+.05*lv,.5,.25,ring=.4,hum=.004)
            m.pat('dagu',["9..6..7.","9..6..76"][j%2],t,q/2,.45+.09*lv);m.pat('tanggu',["..5.5..5 ..5.5.55","..5.5..5 5.5.5678"][j%4==3],t,q/4,.40,-.3,.75)
            if lv>=1:m.pat('jiegu',"7336733673367336"[:16],t,q/4,.22+.03*lv,.35,.7)
            if lv>=2:m.pat('clap',"....7...",t,q/2,.4,.1)
            bb=bass(b,k,33);
            for h in(0,1.5,3):m.ch([bb,bb+12],t+h*q,(1.5 if h<3 else 1)*q*.8,'str',.42+.05*lv,.02,.12)
            if nm in('A','A2'):m.wd('dizi',LIBAI[j],t,q,k+12,.75,.55,.2)
            if nm=='A2':m.wd('erhu',LIBAI[j],t,q,k,.75,.55,-.2);m.ch(chord(c,k,55),t,T,'str',.3,.1,.3)
            if nm in('B','B2'):m.wd('erhu',SS[j],t,q,k,.8,.7,-.15);m.ch(chord(c,k,55),t,T,'str',.24+.1*(lv==2),.1,.3)
            if nm=='B2':m.wd('dizi',SS[j],t,q,k+12,.7,.35,.25)
            if nm=='P':m.pat('dagu',"9.6.9669",t,q/2,.7);m.pat('jiegu',"9669966996699999",t,q/4,.3,.3)
            if nm=='C':
                m.wd('dizi',SS[j],t,q,k+12,.9,.5,.2);m.wd('erhu',LIBAI[j] if j in(1,3) else SS[j],t,q,k,.85,.6,-.2);m.ch(chord(c,k,55),t,T,'str',.42,.08,.3);m.ch(chord(c,k,67),t,T,'choir',.4,.1,.4)
                if j%2==0:m.hit('bo',t,.65,.5,.2)
            if nm=='O' and j==3:m.pat('dagu',"....5678",t,q/2,.6)
            i+=1
    fx(m,pipa=(.8,.18),zheng=(.8,.2),dizi=(.8,.35,'valley'),erhu=(.85,.35,'hall',EB),perc=(.38,.18),pad=(.75,.18));return m
def caishi():
    q=1.2;m=Mix(20*4*q,9,9);k=60
    for i in range(20):
        t=i*4*q;T=4*q
        if i<2:m.pl('guqin',["6,^:1 3^:3","r:1 5^:3"][i],t,q,k,.42,1.,-.1);continue
        if i<10:
            j=i-2;m.wd('xiao',MOON[j]+(';' if j%2 else ''),t,q,k+12,.42,.75,.1,hum=.03);m.ch(chord(MCH[j],k,50)[:2],t,T,'warm',.20,2,2.5);m.ch([bass(MBS[j],k,38)],t,T,'warm',.24,2,2.5)
            m.pl('guqin',{'6':"6,,:1.5 3^:2.5",'1':"1,:1.5 5^:2.5",'4':"4,:1.5 1^:2.5",'2':"2,:1.5 6^:2.5",'5':"5,:1.5 2^:2.5"}[MBS[j]],t,q,k,.36,.8,-.25)
        elif i==10:m.pl('guqin',"6,~:4",t,q,k,.36,.9);m.hit('qing',t+2,.3,.6,.2,.75,'bell')
        elif i==11:m.ch([45,52],t,7*q,'glass',.10,3,4)
        elif i<16:
            j=i;m.pl('guqin',MOON[j],t,q,k,.5,1.1,-.1);m.wd('erhu',MOON[j]+(';' if i%2 else ''),t+.03,q,k,.36,.42,.2)
            m.ch(chord(MCH[j],k,50),t,T,'str',.24,1.6,2);m.ch([bass(MBS[j],k,33)],t,T,'str',.26,1.4,2);m.ch(chord(MCH[j],k,67),t,T,'glass',.06,2,2.5)
        else:
            m.pl('guqin',["3^:1 6^:3","r:4","1'^:1 5^:1 3^:2","r:4"][i-16],t,q,k,.36,.9,-.1)
            if i==16:m.ch([45,57,64],t,3.2*4*q,'warm',.20,4,6)
    m.add('env',windbed(m.dur,m.rng,300,.4,.06)*(.4+.6*np.sin(np.linspace(0,np.pi,int(m.dur*SR))))[:,None]*np.minimum(1,np.minimum(np.arange(int(m.dur*SR))/SR/3,(m.dur-np.arange(int(m.dur*SR))/SR)/3))[:,None],0,.22)
    fx(m,xiao=(.8,.75),guqin=(1.05,.65),erhu=(.5,.8,'hall',EB),bell=(.45,.9,'temple'),env=(1,0),pad=(1,.35));return m
def duel():
    q=60/104;m=Mix(40*4*q,10,4);k=57+5
    R1="6,!:.5 6,:.25 1:.25 3!:.5 2:.5 1:.5 2:.5 3!:.5 5:.5";R2="6!:.5 5:.25 3:.25 5:.5 3!:.5 2:.5 3:.25 2:.25 1:.5 6,:.5"
    Q=[("6:.5 1':.5 6:.5 5:.5 3~:2","r:2 3:.25 5:.25 6:.25 1':.25 6!:1"),("5:.5 6:.5 5:.5 3:.5 2~:2","r:2 2:.25 3:.25 5:.25 6:.25 5!:1"),("1':.5 2':.5 1':.5 6:.5 5:1 6:1","r:2 6:.25 5:.25 3:.25 2:.25 3!:1"),("3':1 2':.5 1':.5 6~:2","r:1 6:.5 5:.5 3:.5 5:.5 6!:1")]
    C=["6 1 3","4 6 1","5 2 5","6 3 1"]
    for i in range(40):
        t=i*4*q;T=4*q;s=0 if i<4 else 1 if i<12 else 2 if i<20 else 3 if i<24 else 4 if i<36 else 5;c=C[(i//1)%4] if s not in(0,3,5) else "6 1 3";b=c[0]
        m.pat('muyu',["7.45 .47. 7.45 .474","7.45 .47. 7.4. 5577"][i%4==3],t,q/4,.42,.3,.8,1.25);m.pat('muyu',"..4...4.",t,q/2,.32,-.3,.7,.8)
        if s!=3:
            m.pat('dagu',["8..5.6..","8..5.67."][i%2],t,q/2,.6);m.pat('clap',"..7...7.",t,q/2,.38,-.1);m.pl('pipa',R1 if i%2==0 else R2,t,q,k,.62,.62,.25,ring=.45,hum=.005)
            m.pl('ruan',f"{b},:.75 {b},:.75 {b},:.5 5,:.5 {b}:.5 {b},:1",t,q,k-0,.65,.75,-.25)
        if s in(2,4):m.pat('jiegu',"6.35 6.35 6.35 6.55",t,q/4,.24,.4,.7);m.ch(chord(c,k,50),t,T,'str',.24+.1*(s==4),.1,.3)
        a,z=Q[i%4]
        if s==1:m.pl('zheng',a,t,q,k+0,.75,.8,-.2) if (i//2)%2==0 else m.wd('dizi',a,t,q,k+12,.6,.5,.2);m.pl('pipa',z,t,q,k+12,.75,.6,.25)
        if s==2:m.wd('dizi',a,t,q,k+12,.7,.55,.2);m.pl('zheng',z,t,q,k+12,.7,.7,-.2)
        if s==3:m.pl('guqin',["6,o:1 3^:1 6^:2","r:2 5^:2","6,o:1 1'^:1 3^:2","r:2 6,*:2"][i-20],t,q,k,.6,1.1,-.1);m.hit('dagu',t,.6,.6)
        if s==4:
            m.wd('erhu',a,t,q,k,.75,.6,-.2);m.wd('dizi',a,t,q,k+12,.7,.36,.2);m.pl('zheng',z,t,q,k+12,.8,.65,.1)
            if i%4==0:m.hit('bo',t,.5,.45,.2)
            m.pat('tanggu',"..4.5.46",t,q/2,.4,-.3)
        if s==5 and i==39:m.pat('tanggu',".... 4455 6677 8899",t,q/4,.45,-.2)
    fx(m,pipa=(.95,.16),ruan=(.6,.1),zheng=(1.05,.28),dizi=(.75,.32),erhu=(.7,.3,'hall',EB),guqin=(.8,.4),perc=(.40,.14),pad=(.9,.2));return m
def ending():
    q=60/63;m=Mix(28*4*q,11,9);k=60
    for i in range(28):
        t=i*4*q;T=4*q
        if i<4:m.pl('soft',MOON[i],t,q,k+12,.5,1.,.1);m.pl('soft',["6,,:1 3,:1 1:2","1,:1 5,:1 3:2","4,:1 1:1 5:2","6,,:1 3,:3"][i],t,q,k,.38,.8,-.2);m.ch(chord(MCH[i],k,55),t,T,'warm',.16,1.5,2)
        elif i<12:
            m.wd('xiao',MOON[i]+(';' if i%2 else ''),t,q,k+12,.52,.6,.15);arps(m,'guqin',MCH[i],t,q,k,50,'0 1 2 3 2 1 2 1',.5,.4,.6,.15,-.2);m.ch(chord(MCH[i],k,55),t,T,'str',.18+.02*(i-4),1,1.5);m.ch([bass(MBS[i],k,33)],t,T,'str',.30,.8,1.4)
            if i>=8:arps(m,'zheng',MCH[i],t,q,k,67,'0 1 2 3 4 3 2 1',.5,.3,.4)
        elif i<16:                                    # a young man's tune, remembered from far away
            j=i-12;m.wd('dizi',LIBAI[j],t,q,k+12,.42,.42,.3);m.pl('soft',["1,:1 5,:1 3:2","6,,:1 3,:1 1:2","4,:1 1:1 6:2","5,:1 2:1 5:2"][j],t,q,k,.42,.9,-.2);m.ch(chord(LCH[j],k,55),t,T,'str',.2+.05*j,1.2,1.5);m.ch([bass(LBS[j],k,33)],t,T,'str',.28,1,1.3)
            if j==3:
                for u in range(10):m.hit('dagu',t+T*.5+T*.5*(u/10)**.8,.2+.045*u,.6)
        elif i<24:
            j=i-8;L=1 if i<22 else .8;c=MCH[j] if i<23 else "1 5 3";n=MOON[j] if i<23 else "1~:4"
            m.wd('erhu',n,t,q,k,.85*L,.78,-.2);m.wd('dizi',n,t,q,k+12,.65*L,.34,.25);b=bass(MBS[j] if i<23 else '1',k,31)
            m.ch([b,b+12],t,T,'str',.55*L,.3,1);m.ch(chord(c,k,55),t,T,'str',.5*L,.4,1);m.ch(chord(c,k,67),t,T,'choir',.44*L,.6,1.2);arps(m,'zheng',c,t,q,k,60,UP16,.25,.55*L,.5);m.hit('dagu',t,.8*L,.8);m.hit('dagu',t+2.5*q,.4*L,.6)
            if i in(16,20):m.hit('bo',t,.55,.5,.2);m.hit('bianzhong',t,.65,.6,-.2,hz(48)/196)
        else:
            m.pl('soft',["6,:1 3:3","r:1 5:1 6:2","3:1 2:1 1:2","r:4"][i-24],t,q,k+12,.42,1.,.1);m.ch(chord(["6 1 3","4 6 1","1 5 3","1 5 2"][i-24],k,50),t,T,'warm',.24,1.5,2.2)
            if i==26:m.pl('guqin',"r:2 1'^:2",t,q,k,.45,.9)
    fx(m,soft=(.9,.5),xiao=(.78,.6),guqin=(.75,.5),erhu=(.66,.5,'hall',EB),dizi=(.62,.55),zheng=(.65,.45),perc=(.8,.3),pad=(1.1,.3));return m
ALL=dict(title=title,studio=studio,lushan=lushan,changan=changan,wangchuan=wangchuan,songshan=songshan,ruin=ruin,gorge=gorge,caishi=caishi,duel=duel,ending=ending)
TG=dict(studio=-21,wangchuan=-23,caishi=-20.5,ruin=-21)
def build(i):
    m=ALL[i]();x=m.render(0);y=wrap(x,m.dur);n=len(y)
    y=np.concatenate([y,y,y]);y=glue(y,-16,1.4);y=master(y,TG.get(i,-18),.8)[n:2*n]
    mp3(loopfile(y),f'{PUB}/music/{i}.mp3','80k' if i in TG else '96k')
    j=np.abs(np.diff(np.r_[y[-3:,0],y[:3,0]])).max()/ (np.abs(np.diff(y[:,0])).max())
    print(i,'%.1fs LUFS %.1f peak %.2f seam/maxstep %.2f'%(m.dur,lufs(y),abs(y).max(),j),flush=True)
    meta('music',i,file=f'audio/music/{i}.mp3',dur=round(m.dur,3),loop=True,loopStart=PRE,loopEnd=round(PRE+m.dur,4))
if __name__=='__main__':
    for a in sys.argv[1:] or ALL:build(a)
