"""四条腿的动作：走（四拍）、小跑（对角两拍）、奔（三拍半，一跃）、站着的零碎、低头吃草喝水、甩头刨蹄。
落蹄的先后写在 GAIT 里：每条腿触地的时刻（一个步子算 1）。踩着的蹄子按该配的地速直着往后退，进了游戏不打滑。
左后 LH、左前 LF、右后 RH、右前 RF。改了数跑一遍 npm test -- motion。"""
from animals import *
from scipy.optimize import least_squares
GAIT=dict(walk=dict(td=dict(LH=0.,LF=.25,RH=.5,RF=.75),duty=.63),trot=dict(td=dict(LF=0.,RH=.0,RF=.5,LH=.5),duty=.40),run=dict(td=dict(LH=0.,RH=.12,LF=.36,RF=.50),duty=.27))
C=lambda t,k=1,ph=0:np.cos(2*PI*(t*k-ph))
def key(t,*kv): x,y=np.array(kv,float).T; u=np.interp(t,x,np.arange(len(x))); i=min(int(u),len(x)-2); f=u-i; f=f*f*(3-2*f); return y[i]+(y[i+1]-y[i])*f
def pulse(t,c,w): d=abs((t-c+.5)%1-.5)/w; return (np.cos(PI*d)+1)/2 if d<1 else 0.
class G4:
    def __init__(s,b,o): 
        s.b=b; s.o=o; s.J=b.J; J=b.J; s.yf=J['fp_L'][1]; s.yh=J['hp_L'][1]; s.toe=o['toe']; s.heel=o['heel']; s.speed={}
        s.M=b.H(1.,-.03); s.muz=s.M-J['head']
    def base(s,x=0,y=0,z=0):
        p={'root':s.J['hips']+V(x,y,z)}
        for q in 'LR': p[f'pos:fu_{q}']=V(0,0,0)
        return p
    def roll(s,h,an): # 蹄子绕尖（跟）翻起 → 系关节要挪到哪儿
        d=s.toe if an>=0 else s.heel; a=np.radians(an); c,q=np.cos(a),np.sin(a); return h*q+d*(1-c),h*c+d*q-h
    def legs(s,p,F,H):
        J=s.J; o=s.o
        for q,m in (('L',1),('R',-1)):
            z,y,an,x=(tuple(F.get(q,(0,0,0,0)))+(0,0,0,0))[:4]; dz,dy=s.roll(s.yf,an) if y<=0 else (0,0); f=J[f'fp_{q}']; gl=z*o.get('glide',.40); p[f'pos:fu_{q}']=V(0,-abs(gl)*.12,gl); p[f'ik:fu_{q}']=(f'fl_{q}',f'fp_{q}',f+V(x,y+dy,z+dz),V(0,.0,1)); p[f'W:fp_{q}']=E(an)
            z,y,an,x=(tuple(H.get(q,(0,0,0,0)))+(0,0,0,0))[:4]; dz,dy=s.roll(s.yh,an) if y<=0 else (0,0); f=J[f'hp_{q}']; k=z/o['ah']; hk=-13*k+o.get('hkup',150)*y+(.45*an if y<=0 else .10*an); p[f'ik:hu_{q}']=(f'hl_{q}',f'hk_{q}',f+V(x,y+dy,z+dz)+E(hk)@(J[f'hk_{q}']-f),V(0,.1,1)); p[f'W:hk_{q}']=E(hk); p[f'W:hp_{q}']=E(an)
    def step(s,t,g,a,lift,cen,brk=34,fold=78,duty=None):
        """一条腿在时刻 t：→ (前后, 高, 蹄子翻的角度)。a 半个步幅"""
        d=duty or g; u=t%1
        if u<d: k=u/d; return (cen+a*(1-2*k),0.,-6*max(0,1-k/.10)+brk*max(0,(k-.80)/.20)**1.5)
        k=(u-d)/(1-d); e=k*k*(3-2*k); e=.35*k+.65*e; y0=s.roll(s.yf,brk); z=cen-a+y0[0]*(1-k)**2+2*a*e; y=y0[1]*(1-k)**3+lift*np.sin(PI*min(1,k**.85))**1.0*(1-.15*k)+1e-5; an=brk*(1-ss(0,.25,k))+fold*np.sin(PI*k**.75)**1.3-6*ss(.8,1,k); return (z,y,an)
    def cyc(s,t,name,a,T,lf,lh,cf=0,ch=0,**kw):
        g=GAIT[name]; F={};H={}; d=kw.pop('duty',g['duty']); td=kw.pop('td',g['td']); s.speed[name]=round(float(2*a/(d*T)*s.b.scale),3)
        for q in 'LR': F[q]=s.step(t-td[q+'F'],d,a,lf,cf,**kw); H[q]=s.step(t-td[q+'H'],d,a,lh,ch,**kw)
        return F,H
    def nose(s,y,z,pitch,chest=0.,y0=0.):
        """嘴伸到 (y,z)，脸朝下转 pitch 度：解出颈、颈二、头三个角"""
        k=(round(y,3),round(z,3),pitch,chest,round(y0,3)); s._n=getattr(s,'_n',{})
        if k not in s._n:
            def f(a): p=s.base(0,y0); p['chest']=E(chest); p['neck']=E(a[0]); p['neck2']=E(a[1]); G,X=s.b.solve(p); hd=X['neck2']+G['neck2']@(s.J['head']-s.J['neck2']); m=hd+E(pitch)@s.muz; return np.r_[(m[1]-y)*6,(m[2]-z)*6,(a[0]-a[1]*.9)*.0016,a[0]*.0002]
            r=least_squares(f,[20,20] if y<1 else [0,0]).x; s._n[k]=(r[0],r[1],pitch-r[0]-r[1]-chest)
        return s._n[k]
    def pose(s,p,k,N,yaw=0.,dn=(0,0,0),roll=0.): a=[k*n+d for n,d in zip(N,dn)]; p['neck']=E(a[0],yaw*.28,roll*.2); p['neck2']=E(a[1],yaw*.34,roll*.3); p['head']=E(a[2],yaw*.38,roll*.5)
    def lids(s,p,t,*at,hold=()): v=max([pulse(t,a,.011) for a in at]+[0]); v=max([v]+list(hold)); p['lids']=E(68*min(1,v*1.3))
    def ears(s,p,l,r): p['ear_L']=E(l[0],l[1],l[2]); p['ear_R']=E(r[0],-r[1],-r[2])
    def tail(s,p,t,up=0.,sw=0.,wag=0.,n=1): p['tail1']=E(up,wag*S(t,n)); p['tail2']=E(up*.5+sw*.4,wag*1.1*S(t,n,-.12)); p['tail3']=E(up*.2+sw,wag*1.2*S(t,n,-.24))
def common(b,o):
    g=G4(b,o); J=b.J; A,T=o['walk']; At,Tt=o['trot']; Ar,Tr=o['run']; bob=o.get('bob',1.); sc=o.get('small',1.)
    def walk(t):
        p=g.base(.010*sc*C(t,1,.31),(-.014+.008*C(t,2,.06*2+.0))*sc); p['hips']=E(.9*C(t,2,.62)*1.,1.8*C(t,1,.0),2.0*C(t,1,.31)); p['spine']=E(-.5*C(t,2,.62),-1.8*C(t,1,.0),-1.4*C(t,1,.31)); p['chest']=E(0,-1.4*C(t,1,.05),-.6*C(t,1,.31)); n=C(t,2,.22)
        p['neck']=E((3+3.4*n)*bob,.8*C(t,1,.05)); p['neck2']=E((1+1.8*n)*bob); p['head']=E((-3-3.2*C(t,2,.17))*bob); g.ears(p,(6*n,4*S(t),2*n),(6*n,-4*S(t),-2*n)); g.tail(p,t,2,3*n,7); g.lids(p,t,.4); g.legs(p,*g.cyc(t,'walk',A,T,o['lift'][0],o['lift'][0]*.72,cf=.02*sc)); return p
    def trot(t):
        y=C(t,2,-.10); p=g.base(0,(-.022+.026*y)*sc); p['hips']=E(1.2*C(t,2,.15),1.4*S(t),1.6*S(t)); p['spine']=E(-1.0*C(t,2,.15),-1.4*S(t),-1.6*S(t)); p['chest']=E(0); k=o.get('collect',1.); p['neck']=E((-4+2.0*C(t,2,.18))*k); p['neck2']=E((2+1.2*C(t,2,.2))*k); p['head']=E((4-2.0*C(t,2,.14))*k); g.ears(p,(8,8,0),(8,8,0)); g.tail(p,t,16,5*C(t,2,.3),6); g.lids(p,t); g.legs(p,*g.cyc(t,'trot',At,Tt,o['lift'][1],o['lift'][1]*.8,cf=.03*sc,ch=.03*sc,brk=40,fold=88)); return p
    def run(t):
        pt=C(t,1,.08); p=g.base(0,(-.045+o.get('leap',.050)*C(t,1,.88))*sc); fx=o.get('flex',5.); p['hips']=E(-4.5*pt+fx*C(t,1,.92)); p['spine']=E(-fx*1.1*C(t,1,.92)); p['chest']=E(-fx*.5*C(t,1,.92)+1.5*pt); n=C(t,1,.55); q=o.get('stretch',(17,7,-13)); p['neck']=E(q[0]+8*n); p['neck2']=E(q[1]+4*n); p['head']=E(q[2]-6*C(t,1,.50)); g.ears(p,(-30+4*n,-4,6),(-30-4*n,-4,6)); g.tail(p,t,o.get('tailrun',48)+8*C(t,1,.2),12*C(t,1,.35),4); g.lids(p,t)
        g.legs(p,*g.cyc(t,'run',Ar,Tr,o['lift'][2],o['lift'][2]*.72,cf=.10*sc,ch=.12*sc,brk=42,fold=100,**o.get('runkw',{}))); return p
    b.clip('walk',T,walk,fps=24); b.clip('trot',Tt,trot,fps=32); b.clip('run',Tr,run,fps=40); return g
def stand(g,p,t,rest=0.,side='L',shift=0.,F=None):
    """rest：歇一条后腿，蹄尖点地，胯往那边塌"""
    m=1 if side=='L' else -1; sc=g.o.get('small',1.); p['root']=p['root']+V(-m*.030*rest*sc+shift,-.012*rest*sc,0); p['hips']=p.get('hips',np.eye(3))@E(0,0,-m*3.4*rest); p['spine']=p.get('spine',np.eye(3))@E(0,0,m*2.6*rest); p['chest']=p.get('chest',np.eye(3))@E(0,0,m*.8*rest); H={side:(.055*rest*sc,.0,38*rest)}; g.legs(p,F or {},H)
def horse_like(b,o):
    g=common(b,o); y=o['noses']; J=b.J; q=o.get('earsz',1.); D=o.get('dur',{})
    def idle(t): # 十二秒：歇左后腿、换过来歇右后；抖一下皮；看看左边、右边；喷一口气
        p=g.base(0,-.004+.003*S(t,4)); r1=key(t,(0,0),(.06,0),(.11,1),(.40,1),(.45,0),(1,0)); r2=key(t,(0,0),(.55,0),(.60,1),(.90,1),(.95,0),(1,0)); lk=key(t,(0,0),(.16,0),(.20,26),(.30,24),(.36,0),(.62,0),(.67,-30),(.78,-26),(.84,0),(1,0)); dn=key(t,(0,0),(.05,.10),(.18,.0),(.38,.30),(.52,.34),(.60,.0),(.80,-.04),(1,0)); hs=pulse(t,.555,.020)*S(t,60)*9
        p['spine']=E(.5*S(t,4)); g.pose(p,dn,g.nose(*y['low']),lk,(.8*S(t,4),.6*S(t,4,.1),-.8*S(t,4,.1)),hs); f1=pulse(t,.13,.012)+pulse(t,.155,.012)+pulse(t,.71,.014); f2=pulse(t,.47,.012)+pulse(t,.495,.012)+pulse(t,.88,.014); e=lk/30; g.ears(p,(6*S(t,2)+4*r1*3,10*e-34*f1,-8*f1),(6*S(t,2,.3)+4*r2*3,-10*e-34*f2,-8*f2)); sw=pulse(t,.24,.05)*S(t,30)+pulse(t,.66,.05)*S(t,30,.2)+.6*pulse(t,.93,.04)*S(t,28); p['tail1']=E(3*S(t,3)+10*abs(sw),20*sw); p['tail2']=E(6*abs(sw),26*sw); p['tail3']=E(0,30*sw); g.lids(p,t,.04,.17,.29,.44,.555,.69,.81,.95,hold=(.45*r1*pulse(t,.33,.05),)); p['jaw']=E(1.5*max(0,S(t,24))*pulse(t,.47,.05)); stand(g,p,t,r1,'L') if r1>=r2 else stand(g,p,t,r2,'R'); return p
    def chew(p,t,n,a=7): p['jaw']=E(a*(.5+.5*S(t,n)),3*S(t,n,.25)); p['ear_L']=p['ear_L']@E(3*S(t,n)); p['ear_R']=p['ear_R']@E(3*S(t,n))
    def graze(t): # 八秒：头在地上，扯两把，抬起来嚼，再低下去
        up=key(t,(0,0),(.56,0),(.66,1),(.84,1),(.94,0),(1,0)); a=g.nose(*y['ground']); c=g.nose(*y['low']); p=g.base(0,-.03*(1-up)*g.o.get('small',1.)); ch=y['ground'][3]; p['chest']=E(ch*(1-up)); tg=(pulse(t,.12,.03)+pulse(t,.30,.03)+pulse(t,.46,.03))*(1-up); N=[m+(n-m)*up for m,n in zip(a,c)]; g.pose(p,1,N,key(t,(0,-6),(.2,-6),(.4,9),(.56,9),(.7,14),(.85,8),(1,-6)),(-3*tg,-3*tg,4*tg)); g.ears(p,(8*S(t,2),12*S(t,3),0),(8*S(t,2,.2),12*S(t,2),0)); g.tail(p,t,2,0,9*pulse(t,.7,.2)+3,6); chew(p,t,14); g.lids(p,t,.18,.52,.77); F={'L':(.13*(1-up)*g.o.get('spread',1.),0,0),'R':(-.06*(1-up),0,0)}; stand(g,p,t,0,'L',F=F); return p
    def drink(t):
        a=g.nose(*y['water']); p=g.base(0,-.03*g.o.get('small',1.)); p['chest']=E(y['water'][3]); gu=S(t,5); g.pose(p,1,a,0,(.8*gu,0,-.8*gu)); g.ears(p,(10*S(t,5),0,0),(10*S(t,5),0,0)); g.tail(p,t,0,0,8,2); p['jaw']=E(3+2.5*gu); g.lids(p,t,.35,.8); stand(g,p,t,0,F={'L':(.10,0,0),'R':(.02,0,0)}); return p
    def eat(t): # 从手里、槽里、墙头上吃：嘴在胸口高，一下一下地扯
        a=g.nose(*y['hand']); p=g.base(0,-.004); tg=key(t,(0,0),(.08,1),(.16,-.6),(.24,0),(1,0)); g.pose(p,1,a,5*S(t),(-4*tg,-3*tg,-6*tg)); g.ears(p,(14,8+6*S(t,2),0),(14,8,0)); g.tail(p,t,0,0,8,2); chew(p,t,7,9); g.lids(p,t,.3,.7); stand(g,p,t); return p
    def toss(t): # 昂起头甩两下，鬃一抖
        k=key(t,(0,0),(.12,.5),(.24,-1),(.36,.55),(.50,-.85),(.64,.35),(.80,-.10),(1,0)); p=g.base(0,-.006*abs(k)); p['chest']=E(-1.5*max(0,-k)); p['neck']=E(16*k); p['neck2']=E(12*k); p['head']=E(16*key((t-.05)%1,(0,0),(.12,.5),(.24,-1),(.36,.55),(.50,-.85),(.64,.35),(.80,-.10),(1,0)),4*S(t,2),5*S(t,3)*(1-t)); g.ears(p,(-24*abs(k),0,0),(-24*abs(k),0,0)); g.tail(p,t,14*abs(k),0,16,2); g.lids(p,t,.5); p['jaw']=E(5*max(0,-k)); stand(g,p,t); return p
    def shake(t): # 抖雪、抖水：从耳朵一路抖到肩
        k=key(t,(0,0),(.10,1),(.70,1),(.95,0),(1,0)); w=S(t,9); p=g.base(0,-.008*k); g.pose(p,.45*k,g.nose(*y['low']),0,(0,0,0),26*k*w); p['chest']=E(0,0,2.2*k*S(t,9,-.10)); p['spine']=E(0,0,1.4*k*S(t,9,-.18)); g.ears(p,(-16*k,0,26*k*S(t,9,-.05)),(-16*k,0,-26*k*S(t,9,-.05))); g.tail(p,t,4*k,0,12*k,5); g.lids(p,t,hold=(k,)); stand(g,p,t); return p
    def nod(t): # 点头，喷气
        k=pulse(t,.30,.24)+.7*pulse(t,.66,.22); p=g.base(); g.pose(p,.42*k,g.nose(*y['low'])); g.ears(p,(8*k,0,0),(8*k,0,0)); g.tail(p,t); p['jaw']=E(4*k); g.lids(p,t,.3); stand(g,p,t); return p
    def paw(t): # 刨蹄子
        F={'R':(0,0,0)}; k=(t*3)%1; on=key(t,(0,0),(.05,1),(.90,1),(1,0)); z=key(k,(0,0),(.35,.24),(.50,.26),(.95,-.05),(1,0))*on; h=max(0,key(k,(0,0),(.15,.16),(.35,.12),(.52,.0),(1,0)))*on; sc=g.o.get('small',1.); F['R']=(z*sc,h*sc+1e-5*(h>0),45*pulse(k,.18,.2)*on); p=g.base(.018*on); g.pose(p,.35*on,g.nose(*y['low']),0,(2*S(t,3),0,0)); g.ears(p,(6,6,0),(6,6,0)); g.tail(p,t,6,0,12,3); g.lids(p,t,.5); stand(g,p,t,0,F=F); return p
    def alert(t): # 听见了：头高、耳朝前、鼻子张着
        p=g.base(0,.004); g.pose(p,1,g.nose(*y['high']),5*S(t),(.4*S(t,3),0,0)); g.ears(p,(20,20+3*S(t,2),0),(20,20-3*S(t,2),0)); p['tail1']=E(12); p['tail2']=E(6); p['tail3']=E(2*S(t,2)); g.lids(p,t,.6); stand(g,p,t); return p
    b.clip('idle',D.get('idle',12),idle); b.clip('graze',8,graze); b.clip('eat',2.4,eat,fps=20); b.clip('alert',3,alert); b.clip('toss',1.7,toss,fps=20); b.clip('shake',1.5,shake,fps=40); b.clip('nod',1.6,nod); b.clip('paw',2.4,paw,fps=24)
    if 'water' in y: b.clip('drink',3,drink)
    b.speed=g.speed; return g
def horse(b): return horse_like(b,dict(toe=.105,heel=.020,ah=.36,walk=(.36,1.0),trot=(.34,.60),run=(.38,.47),lift=(.15,.22,.30),noses=dict(low=(1.12,.98,8),ground=(.045,.92,34,9.,-.03),water=(.17,.96,24,8.,-.03),hand=(1.02,1.10,-14),high=(1.60,.95,-12))))
def donkey(b): return horse_like(b,dict(toe=.095,heel=.020,ah=.36,walk=(.32,.92),trot=(.30,.54),run=(.34,.46),lift=(.13,.19,.26),bob=1.25,stretch=(6,4,-6),leap=.04,tailrun=20,noses=dict(low=(.86,1.05,6),ground=(.045,.99,30,6.,-.03),water=(.17,1.02,20,5.,-.03),hand=(.98,1.18,-16),high=(1.36,1.02,-14))))
def deer(b): return horse_like(b,dict(toe=.088,heel=.020,ah=.36,walk=(.34,1.05),trot=(.34,.58),run=(.40,.52),lift=(.17,.24,.34),bob=1.35,collect=.5,stretch=(-2,1,0),leap=.13,flex=9.,tailrun=95,runkw=dict(duty=.21,td=dict(LH=0.,RH=.07,LF=.42,RF=.50)),noses=dict(low=(1.34,1.17,14),ground=(.045,.98,52,10.,-.03),water=(.17,1.02,44,9.,-.03),hand=(1.05,1.18,18),high=(1.80,.93,-6))))
