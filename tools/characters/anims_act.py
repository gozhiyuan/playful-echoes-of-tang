"""Acting clips (round 2): gestures, props handling, big actions + seated variants. One-shots are written in seconds, loops in 0..1."""
from anims import *
import anims
from anims import C,ONCE
def one(dur):
    def d(f): C[f.__name__]=(lambda t:f(t*dur),dur); ONCE.add(f.__name__); return f
    return d
def K(s,*ks):
    """clamped keys, eased"""
    T=[k[0] for k in ks]; V_=np.array([np.atleast_1d(k[1]) for k in ks],float)
    if s<=T[0]: r=V_[0]
    elif s>=T[-1]: r=V_[-1]
    else: i=np.searchsorted(T,s,side='right')-1; u=(s-T[i])/(T[i+1]-T[i]); u=u*u*(3-2*u); r=V_[i]+(V_[i+1]-V_[i])*u
    return r if len(r)>1 else float(r[0])
def rest(p,sd,g=None):
    """resting hand (outward x)"""
    m=1 if sd=='L' else -1; (x,y,z),(a,b,c),tw,bd=g or G_; p.h(sd,(m*x,y,z),(m*a,b,c),tw,bd)
G_=((.070,1.02,.225),(.85,-.55,-.15),18,18)      # gathered at the waist
def body(p,h=0,sp=0,ch=0,nk=0,hd=0,yaw=0,roll=0):
    p.r['hips']=E(h,yaw*.3,roll*.3); p.r['spine']=E(sp,yaw*.35,-roll*.5); p.r['chest']=E(ch,yaw*.35,-roll*.3); p.r['neck']=E(nk); p.r['head']=E(hd)
def feet(p,L=(0,0,0),R=(0,0,0),pl=(0,0),pr=(0,0)):
    """foot offsets from rest; (pitch,yaw)"""
    p.foot={'L':(V(.088+L[0],.075+L[1],-.012+L[2]),*pl),'R':(V(-.088+R[0],.075+R[1],-.012+R[2]),*pr)}
def kneel1(p,k):
    """drop on the right knee, left foot planted in front. k 0..1"""
    p.hips=V(0,.86-.43*k,-.02+.02*k); feet(p,(.03*k,0,.24*k),(-.02*k,.03*k,-.30*k),(0,6*k),(58*k,0)); p.knee={'L':V(.30,.1,1),'R':V(-.18,-.4*k,1)}
def seiza(p):
    p.hips=V(0,.255,-.06); feet(p,(-.015,-.012,-.095),(.015,-.012,-.095),(82,0),(82,0)); p.knee={'L':V(.14,0,1),'R':V(-.14,0,1)}; p.lay=('kneel',1.)
def squat(p,k=1.):
    p.hips=V(0,.86-.47*k,-.10*k); feet(p,(.05*k,.0,.05*k),(-.05*k,.03*k,-.10*k),(4*k,14*k),(30*k,-14*k)); p.knee={'L':V(.45,0,1),'R':V(-.40,0,1)}
def solve_chest(p):
    G=p.r['hips']; X=p.hips; par={b:q for b,q,_ in SKEL}
    for b in ('spine','chest'): X=X+G@(JP[b]-JP[par[b]]); G=G@p.r[b]
    return G,X
# ================= one-shots =================
@one(3.4)
def bow_deep(s):   # 稽首: kneel, forehead to the hands
    k=K(s,(0,0),(.7,1),(2.6,1),(3.4,0)); b=K(s,(.6,0),(1.2,1),(2.0,1),(2.6,0)); p=Pose(); p.hips=V(0,.86-.605*k,-.10*k); feet(p,(-.015*k,-.012*k,-.135*k),(.015*k,-.012*k,-.135*k),(82*k,0),(82*k,0)); p.knee={'L':V(.14,0,1),'R':V(-.14,0,1)}; p.lay=('kneel',K(k,(.1,0),(1,1)))
    body(p,8*np.sin(PI*k)+34*b,10*k*(1-b)*.3+22*b,16*b,4*b,6*b); u=K(s,(0,0),(.5,1),(1.0,1),(1.3,2),(2.0,2),(2.5,1),(3.1,1),(3.4,0))
    for sd,m in (('L',1),('R',-1)):
        a=lerp((m*.062,1.03,.225),(m*.035,1.19,.33),min(u,1)); c=(m*.055,.075,.62)
        if u>1: q=u-1; G,X=solve_chest(p); a=lerp(X+G@(a-JP['chest']),c,q); p.h(sd,a,(m*.9,.1,.1),10,lerp(20,4,q),space='world')
        else: p.h(sd,a,(m*.95,-.35,0),12,20)
    p.lid=1. if .9<s<2.4 else 0.; return p
@one(2.4)
def reach(s):      # 跪边俯身捞: contact at 1.3
    k=K(s,(0,0),(.55,1),(1.75,1),(2.4,0)); r=K(s,(.45,0),(.75,-.12),(1.3,1),(1.45,1),(1.85,0)); p=Pose(); kneel1(p,k); p.hips[2]+=.07*max(r,0)
    body(p,14*k*.4+24*max(r,0),12*k*.4+24*r,18*r,-8*max(r,0),-14*max(r,0),yaw=22*r+4*k)
    w=K(s,(.35,(-.10,1.0,.24)),(.75,(-.20,.62,.40)),(1.3,(-.10,-.02,.86)),(1.45,(-.05,-.03,.80)),(1.85,(-.12,.55,.42)),(2.4,(-.08,1.0,.24)))
    p.h('R',w,(-.9,.2,-.5),lerp(20,30,max(r,0)),K(s,(1.2,4),(1.4,34),(2.0,26)),space='world')
    p.h('L',lerp((.09,1.02,.22),(.13,.52,.24),k),(1,.1,-.3),20*(1-k),14,space='world'); return p
@one(2.4)
def reach_sit(s):  # seated: a long lean over the mat, same contact moment
    r=K(s,(0,0),(.45,-.15),(1.3,1),(1.45,1),(2.0,.1),(2.4,0)); p=Pose(); sitpose(p); a=max(r,0); p.hips[2]+=.03*a; p.r['spine']=E(7+26*r,8*r); p.r['chest']=E(3+22*r,12*r); p.r['neck']=E(-6*a); p.r['head']=E(-14*a,-6*a)
    p.h('R',K(s,(0,(-.135,.40,.24)),(.6,(-.19,.42,.36)),(1.3,(-.10,.10,.72)),(1.45,(-.07,.10,.68)),(2.0,(-.10,.40,.36)),(2.4,(-.10,.42,.28))),(-.9,.3,-.4),lerp(6,24,a),K(s,(1.2,2),(1.4,34),(2.4,24)),space='world')
    p.h('L',lerp((.15,.30,.22),(.20,.22,.24),a),(1,.2,-.5),6,14,space='world'); return p
@one(1.6)
def pickup(s):
    k=K(s,(0,0),(.12,-.05),(.62,1),(.80,1),(1.35,0)); p=Pose(); p.hips=V(-.01*k,.86-.30*k,-.10*k); feet(p,(.02*k,0,.10*k),(-.02*k,.035*k,-.14*k),(0,8*k),(34*k,0)); body(p,30*k,22*k,16*k,-6*k,-8*k,yaw=8*k)
    w=K(s,(0,(-.10,1.0,.24)),(.62,(-.10,.10,.46)),(.80,(-.09,.11,.44)),(1.3,(-.06,1.10,.30)),(1.6,(-.07,1.06,.28))); p.h('R',w,(-.9,.1,-.5),lerp(20,10,k),K(s,(.55,2),(.75,32),(1.6,24)),space='world')
    p.h('L',lerp((.075,1.02,.22),(.14,.60,.24),max(k,0)),(1,.1,-.5),14,14,space='world'); return p
@one(1.6)
def pickup_sit(s):
    k=K(s,(0,0),(.12,-.06),(.62,1),(.80,1),(1.35,0)); a=max(k,0); p=Pose(); sitpose(p); p.r['spine']=E(7+17*k,-6*k); p.r['chest']=E(3+13*k,-8*k); p.r['head']=E(10*a,-8*a)
    p.h('R',K(s,(0,(-.135,.40,.24)),(.62,(-.20,.09,.50)),(.80,(-.19,.10,.48)),(1.3,(-.07,.48,.27)),(1.6,(-.08,.46,.26))),(-.9,.3,-.5),lerp(6,16,a),K(s,(.55,0),(.75,32),(1.6,24)),space='world')
    p.h('L',(.15,.30,.22),(1,.2,-.5),6,14,space='world'); return p
@one(1.4)
def give(s):       # both hands, .5 handed over
    k=K(s,(0,0),(.16,-.12),(.5,1),(.95,1),(1.4,0)); p=Pose(); p.hips=V(0,.858,.035*k); feet(p,(0,0,.05*k),(0,.012*max(k,0),-.03*k),(0,0),(10*max(k,0),0)); body(p,5*k,5*k,3*k,2*k,5*k)
    for sd,m in (('L',1),('R',-1)): p.h(sd,lerp((m*.070,1.04,.22),(m*.072,1.17,.455),k),(m*.8,-.8,-.1),lerp(25,86,max(k,0)),lerp(16,-2,k))
    return p
@one(1.3)
def take(s):
    k=K(s,(0,0),(.45,1),(.62,1),(1.0,.12),(1.3,0)); p=Pose(); p.hips=V(0,.858,.02*k); body(p,4*k,4*k,2*k,1*k,K(s,(0,0),(.45,3),(.95,12),(1.3,4)))
    for sd,m in (('L',1),('R',-1)): p.h(sd,lerp((m*.066,1.08,.215),(m*.075,1.15,.44),k),(m*.85,-.7,-.1),lerp(60,84,k),K(s,(.40,-6),(.62,24),(1.3,20)))
    return p
@one(1.3)
def throw(s):      # release at .6
    w=K(s,(0,0),(.36,1),(.60,-1),(.85,-.8),(1.3,0)); f=max(-w,0); p=Pose(); p.hips=V(.02*w,.85-.02*abs(w),-.05*w); feet(p,(.02,0,.13*K(s,(.25,0),(.5,1),(1.0,1),(1.3,0))),(0,.03*f,-.04),(0,0),(26*f,0)); body(p,-3*w,-6*w,-6*w,0,3*w,yaw=-34*w,roll=5*w)
    p.h('R',K(s,(0,(-.10,1.02,.23)),(.36,(-.33,1.42,-.12)),(.50,(-.26,1.50,.16)),(.60,(-.14,1.34,.42)),(.85,(.03,.98,.36)),(1.3,(-.08,1.02,.23))),(-1,-.3,-.4),K(s,(0,20),(.36,60),(.6,20),(1.3,18)),K(s,(.36,-28),(.62,26),(1.0,16)))
    p.h('L',K(s,(0,(.07,1.02,.22)),(.36,(.20,1.20,.40)),(.62,(.24,1.0,.10)),(1.3,(.07,1.02,.22))),(1,-.5,-.3),20,8); return p
@one(2.6)
def hug(s):
    o=K(s,(0,0),(.5,1),(.95,.0),(2.6,0)); k=K(s,(.5,0),(.98,1),(2.0,1),(2.6,0)); pt=max(0,np.sin((s-1.15)*2*PI*2.6))*(1.1<s<1.95); p=Pose(); p.hips=V(.012*k*np.sin(s*3),.855,.05*k); feet(p,(.01,0,.06*k),(0,.015*k,-.02),(0,0),(10*k,0)); body(p,5*k-3*o,5*k-3*o,4*k-3*o,4*k,6*k,roll=5*k,yaw=-6*k); p.r['head']=E(6*k-4*o,14*k,-10*k)
    for sd,m,dy in (('L',1,.09),('R',-1,-.03)):
        a=lerp((m*.075,1.02,.22),(m*.40,1.20,.26),o); c=V(-m*.03,1.17+dy,.400-.022*pt*(sd=='R')); p.h(sd,lerp(a,c,k),(m*1,-.25+.2*k,-.1),lerp(lerp(18,40,o),-6,k),lerp(10,26,k)+10*pt*(sd=='R'))
    p.lid=1. if 1.0<s<2.0 else 0.; return p
@one(1.8)
def pat(s):
    k=K(s,(0,0),(.42,1),(1.38,1),(1.8,0)); b=np.maximum(0,np.sin((s-.42)*2*PI*2.1))*(.42<s<1.38); p=Pose(); p.hips=V(-.01*k,.858,.02*k); body(p,3*k,3*k,2*k,2*k,6*k,yaw=-10*k,roll=-3*k); p.r['head']=E(7*k,8*k,-5*k)
    p.h('R',lerp((-.09,1.02,.23),(-.075,1.24+.055*b,.450),k),(-.9,-.75,-.1),lerp(18,-14,k),lerp(14,-6,k)-16*b); rest(p,'L'); return p
@one(1.2)
def nod(s):
    n=K(s,(0,0),(.22,1),(.44,.1),(.66,.75),(.95,0)); p=Pose(); body(p,0,1.5*n,2*n,5*n,14*n-1); breathe(p,s/1.2,1,.4); rest(p,'L'); rest(p,'R'); p.lid=1. if .16<s<.30 else 0.; return p
@one(1.5)
def shake(s):
    n=np.sin(s/1.5*2*PI*2.)*K(s,(0,0),(.2,1),(1.1,.8),(1.5,0)); w=K(s,(0,0),(.35,1),(1.1,1),(1.5,0)); p=Pose(); body(p,0,-1.5*w,-1*w,0,0); p.r['neck']=E(0,8*n); p.r['head']=E(4*w,17*n,2*n); rest(p,'L')
    p.h('R',lerp((-.07,1.02,.235),(-.19,1.12,.31),w)+V(.045*n,0,0),(-.9,-.7,-.1),lerp(18,-50,w),lerp(18,-22,w)); p.lid=1. if .5<s<.62 else 0.; return p
@one(1.8)
def wave(s):
    k=K(s,(0,0),(.35,1),(1.45,1),(1.8,0)); w=np.sin((s-.35)*2*PI*2.2)*k; p=Pose(); p.hips=V(.018*k,.856,0); body(p,0,-2*k,-3*k,0,-3*k,yaw=-5*k,roll=-5*k); p.r['head']=E(-4*k,0,-6*k)
    p.h('R',lerp((-.09,1.02,.23),(-.27,1.50,.16),k)+V(-.055*w,-.012*abs(w),0),(-1,-.8,-.15),lerp(18,-75,k),lerp(12,-10,k),dev=22*w); rest(p,'L'); return p
@one(1.8)
def toast(s):
    k=K(s,(0,0),(.12,-.08),(.5,1),(1.0,1),(1.35,.55),(1.8,0)); p=Pose(); p.hips=V(0,.858,.03*k); body(p,2*k,3*k,2*k,0,K(s,(0,0),(.5,-6),(.8,6),(1.05,6),(1.5,0))); p.r['chest']=p.r['chest']@E(0,-8*k)
    p.h('R',lerp((-.09,1.04,.235),(-.055,1.315,.40),k),(-1,-.6,-.05),lerp(66,82,k),8); p.h('L',lerp((.075,1.02,.215),(.035,1.265,.385),k),(1,-.6,-.05),lerp(25,74,k),8); return level(p)
@one(1.6)
def stumble(s):
    a=K(s,(0,0),(.25,1),(.55,.5),(.85,-.55),(1.6,0)); st=K(s,(.12,0),(.42,1),(1.0,1),(1.6,0)); p=Pose(); p.hips=V(.03*a,.86-.10*st*K(s,(.3,0),(.5,1),(.9,.5),(1.6,0)),.10*st); lf=np.sin(PI*np.clip((s-.12)/.3,0,1)); feet(p,(.05*st,.0,-.02),(-.03*st,.10*lf,.32*st),(18*max(a,0),0),(-14*lf,0)); body(p,10*a,18*a,12*a,-6*a,-14*a,yaw=12*a,roll=16*a)
    fl=K(s,(0,0),(.28,1),(.9,.55),(1.6,0))
    for sd,m,h in (('L',1,1.36),('R',-1,1.16)): p.h(sd,lerp((m*.10,1.0,.20),(m*.44,h,.16),fl),(m*.8,-.9,-.3),lerp(16,-40,fl),lerp(14,-24,fl))
    return p
@one(1.3)
def startle(s):
    k=K(s,(0,0),(.13,1.),(.55,.85),(1.3,0)); p=Pose(); p.hips=V(0,.86+.012*k-.04*K(s,(.1,0),(.3,1),(1.2,0)),-.07*k); feet(p,(.02*k,.0,-.01),(-.02*k,.02*k*(s<.3),-.17*k),(0,0),(12*k,0)); body(p,-5*k,-7*k,-6*k,3*k,-5*k,yaw=6*k)
    for sd,m in (('L',1),('R',-1)): p.h(sd,lerp((m*.08,1.02,.22),(m*.20,1.27+.03*(m<0),.25),k),(m*1,-.5,-.35),lerp(18,-58,k),lerp(14,-30,k))
    return p
@one(2.0)
def cough(s):
    k=K(s,(0,0),(.3,1),(1.6,1),(2.0,0)); c=sum(np.exp(-((s-a)/.075)**2)*b for a,b in ((.45,.8),(.72,1.),(1.15,.9),(1.38,.6))); p=Pose(); p.hips=V(0,.856-.012*c,-.02*k); body(p,4*k+3*c,9*k+7*c,8*k+7*c,6*k,7*k+7*c,yaw=8*k)
    p.h('R',lerp((-.08,1.03,.23),(-.018,1.345,.170),k),(-1,-.7,-.1),lerp(18,38,k),lerp(16,40,k)); p.h('L',lerp((.075,1.02,.22),(.03,1.13,.165),k),(1,-.5,-.2),16,22); p.lid=1. if (.38<s<.85 or 1.08<s<1.5) else 0.; return p
@one(2.4)
def wipe(s):       # sleeve to the eyes
    k=K(s,(0,0),(.5,1),(1.75,1),(2.4,0)); w=np.sin((s-.5)*2*PI*1.25)*(.5<s<1.75); p=Pose(); p.hips=V(0,.853,-.01*k); body(p,3*k,6*k,7*k,8*k,14*k); p.r['head']=E(13*k,8*k,-5*k); breathe(p,s/2.4,5,1.1*k)
    p.h('R',lerp((-.08,1.02,.23),(-.050+.030*w,1.440-.012*abs(w),.185),k),(-1,-.35,.1),lerp(18,62,k),lerp(16,26,k)); rest(p,'L'); p.lid=1. if .45<s<2.0 else 0.; return p
@one(1.8)
def scold(s):
    k=K(s,(0,0),(.28,1),(1.45,1),(1.8,0)); j=np.sin((s-.28)*2*PI*2.6)*(.28<s<1.45); p=Pose(); p.hips=V(.01,.857,.04*k); feet(p,(0,0,.05*k),(0,.01,-.03*k)); body(p,4*k,6*k+1.2*j,4*k,2*k,-2*k+3*j,yaw=8*k)
    p.h('R',lerp((-.09,1.02,.23),(-.115,1.29,.43),k)+V(0,.035*j,.012*j),(-1,-.6,-.1),lerp(18,26,k),lerp(14,-6,k)+12*j); p.h('L',lerp((.075,1.02,.22),(.175,.985,.02),k),(1,.0,-.45),lerp(18,-20,k),lerp(16,30,k)); return p
@one(1.8)
def beckon(s):     # palm down, fingers drawing in
    k=K(s,(0,0),(.4,1),(1.4,1),(1.8,0)); w=.5-.5*np.cos((s-.4)*2*PI*2.) if .4<s<1.4 else 0
    p=Pose(); p.hips=V(-.01*k,.857,.015*k); body(p,2*k,1*k,0,0,-2*k-5*w*k,yaw=8*k); p.h('R',lerp((-.09,1.02,.23),(-.20,1.33,.40),k)+V(.0,-.02*w,-.075*w),(-1,-.6,-.2),lerp(18,-6,k),lerp(14,-24,k)+64*w); rest(p,'L'); return p
@one(1.8)
def draw(s):       # left hand steadies the scabbard; the right draws across and levels the blade
    k=K(s,(0,0),(.42,1),(.55,1)); d=K(s,(.50,0),(.95,1)); e=K(s,(.95,0),(1.3,1)); p=Pose(); lg=K(s,(.45,0),(.95,1)); p.hips=V(0,.86-.075*lg,-.03*lg); feet(p,(.05*lg,0,-.12*lg),(-.05*lg,0,.17*lg),(0,30*lg),(0,-6*lg)); body(p,2*k,5*k-6*d,2*k-5*d,0,3*k-4*d,yaw=20*k-46*d+16*e,roll=-3*d)
    a=lerp((-.08,1.02,.23),(.135,.985,.175),k); a=lerp(a,(-.40,1.30,.14),d)+V(-.02,.10,.16)*np.sin(PI*d); a=lerp(a,(-.27,1.28,.36),e); p.h('R',a,(-1,-.3+.2*d,-.25),lerp(lerp(18,10,k),36,d),lerp(18,-4,d)); p.h('L',lerp((.10,1.0,.2),(.185,.93,.08),k),(1,-.1,-.6),10,22); return p
@one(2.0)
def knock(s):
    k=K(s,(0,0),(.35,1),(1.55,1),(2.0,0)); b=sum(np.exp(-((s-a)/.055)**2) for a in (.55,.84,1.13)); p=Pose(); p.hips=V(0,.857,.02*k); body(p,2*k,3*k,2*k,0,2*k,yaw=8*k); p.r['head']=E(1*k,K(s,(1.2,0),(1.45,-14),(2.,0)),-6*K(s,(1.2,0),(1.45,1),(2.,0)))
    p.h('R',lerp((-.09,1.02,.23),(-.125,1.30,.315),k)+V(0,.012,.075)*b,(-1,-.8,-.05),lerp(18,-30,k),lerp(16,26,k)-14*b); rest(p,'L'); return p
@one(2.0)
def push(s):       # both palms on the door, step through
    k=K(s,(0,0),(.45,1),(1.55,1),(2.0,0)); d=K(s,(.5,0),(1.3,1),(1.55,1),(2.0,0)); p=Pose(); p.hips=V(0,.86-.07*k,.02*k+.13*d); feet(p,(.02,0,.20*k),(-.01,.03*d,-.20*k),(0,8*k),(26*d,0)); body(p,6*k+4*d,8*k,4*k,-4*k,-8*k)
    for sd,m in (('L',1),('R',-1)): p.h(sd,lerp((m*.08,1.02,.22),(m*(.13+.05*d),1.23,.30+.13*d),k),(m*.9,-.9,-.2),lerp(18,-86,k),lerp(14,-58,k))
    return p
@one(1.8)
def dust(s):       # brush the sleeve, then the skirt
    p=Pose(); a=K(s,(0,0),(.3,1),(.9,1),(1.15,0)); b=K(s,(.9,0),(1.2,1),(1.5,1),(1.8,0)); w=np.sin(s*2*PI*3.); p.hips=V(0,.856,-.02*b); body(p,2*a+14*b,3*a+12*b,8*b,5*a,12*a+6*b,yaw=14*a-10*b)
    r=lerp((-.09,1.02,.23),(.10+.05*w,1.09+.05*w,.265),a); r=lerp(r,(-.15,.80+.05*w,.21),b); p.h('R',r,(-1,-.3,-.2),lerp(18,-10,a),14); p.h('L',lerp(lerp((.075,1.02,.22),(.15,1.10,.30),a),(.15,.78-.05*w,.20),b),(1,-.4,-.3),20,14); return p
def _seatmix(k):
    """k=1 seated … 0 standing"""
    p=Pose(); q=Pose(); sitpose(q); e=np.sin(PI*k); p.hips=V(0,lerp(.86,SIT_HIP,k),lerp(0,-.05,k)-.10*e); body(p,30*e-6*k,20*e+7*k,10*e+3*k,-8*e,-6*e); rv=lambda M,u:Ro.from_rotvec(Ro.from_matrix(M).as_rotvec()*u).as_matrix()
    for sd,m in (('L',1),('R',-1)):
        f=K(k,(0,0),(.35,.15),(1,1)); p.foot[sd]=(lerp(V(m*.088,.075,-.012),q.foot[sd][0],f)+V(0,.02*np.sin(PI*f),0),0,0); p.knee[sd]=nrm(lerp((m*.25,0,1),(m*1,.10,.35),K(k,(.2,0),(.9,1))))
    p.legsfk={sd:rv(q.legsfk[sd],K(k,(.45,0),(1,1))) for sd in 'LR'}
    p.lay=('sit',K(k,(.12,0),(1,1)))
    for sd,m in (('L',1),('R',-1)): p.h(sd,lerp(lerp((m*.075,1.02,.225),(m*.145,.985,.28),K(k,(.3,0),(1,1))),(m*.17,.93,.30),e),(m*.9,-.4,-.5),10,14)
    return p
@one(1.4)
def standup(s): return _seatmix(K(s,(0,1),(.12,1.),(1.25,0)))
@one(1.4)
def sitdown(s): return _seatmix(K(s,(.05,0),(1.2,1)))
@one(1.6)
def fall(s):       # legs go, lands sitting, thrown back on the hands
    a=K(s,(0,0),(.35,1),(.8,0)); k=np.clip((s-.22)/.55,0,1)**1.7; r=K(s,(.76,0),(.92,1),(1.15,.4),(1.6,.7)); b=.05*np.sin(PI*np.clip((s-.77)/.22,0,1)); p=Pose(); p.hips=V(.02*a,lerp(.86,.125,k)+b,lerp(0,-.24,k)); body(p,-16*k,-4*k-6*a,-4*k+7*r,8*k,12*r-10*a,yaw=8*a,roll=10*a*(1-k))
    p.foot={'L':(V(lerp(.088,.13,k),.075+.08*np.sin(PI*k),lerp(-.012,.30,k)),-26*k,8),'R':(V(lerp(-.088,-.15,k),.075+.16*np.sin(PI*k),lerp(-.012,.40,k)),-34*k,-12)}; p.knee={'L':V(.35,1*k,1-.6*k),'R':V(-.35,1*k,1-.6*k)}; G,X=solve_chest(p)
    for sd,m in (('L',1),('R',-1)):
        fly=X+G@(V(m*lerp(.10,.46,a),lerp(1.02,1.34,a),lerp(.22,.10,a))-JP['chest']); p.h(sd,lerp(fly,V(m*.27,.045,-.40),K(s,(.45,0),(.78,1))),(m*.7,.2,-.9),lerp(16,-20,k),lerp(10,-62,k),space='world')
    p.lid=1. if .76<s<.98 else 0.; return p
# ================= loops =================
@clip(5.)
def talk2(t):      # open, generous: both palms turned up, sweeping apart
    p=Pose(); w=S(t); o=keys(t,(0,0),(.12,1),(.26,.8),(.38,.05),(.50,.0),(.60,1),(.74,.9),(.88,0)); p.hips=V(.016*w,.856,.01*o); p.r['hips']=E(0,3*S(t,1,.3),1.2*w); p.r['spine']=E(-2*o,3*S(t,1,.2),-1.6*w); p.r['chest']=E(-3*o); p.r['head']=E(keys(t,(0,2),(.12,-5),(.30,3),(.60,-6),(.80,4)),keys(t,(0,-4),(.2,7),(.5,-2),(.65,-8),(.85,3)),keys(t,(0,0),(.2,5),(.6,-5))); breathe(p,t,2,.7)
    b=.02*S(t,6)*o; p.h('R',lerp((-.085,1.03,.225),(-.315,1.145,.285),o)+V(0,b,0),(-.75,-.95,-.25),lerp(24,138,o),lerp(16,2,o)); o2=keys(t,(0,0),(.16,1),(.28,.7),(.40,0),(.52,0),(.63,1),(.76,.85),(.90,0)); p.h('L',lerp((.080,1.02,.22),(.305,1.165,.275),o2)+V(0,b,0),(.75,-.95,-.25),lerp(24,138,o2),lerp(16,2,o2)); blink(p,t,.09,.42,.8,w=.018); return p
@clip(5.)
def talk3(t):      # one hand behind the back, a finger marking each point in the air
    p=Pose(); w=S(t,1,.1); p.hips=V(-.020+.006*w,.855,.0); feet(p,(.02,0,.05),(0,0,-.03),(0,14),(0,-8)); p.r['hips']=E(0,-3,-1.8); p.r['spine']=E(3,3*w,1.4); p.r['chest']=E(2,3*S(t,1,.2)); beat=sum(np.exp(-((t-a)/.035)**2) for a in (.16,.30,.44,.70,.84)); up=keys(t,(0,.2),(.10,1),(.48,1),(.58,.15),(.65,1),(.88,1)); p.r['head']=E(-2+7*beat,keys(t,(0,4),(.2,-5),(.5,6),(.75,-4)),keys(t,(0,-3),(.35,4),(.7,-3))); breathe(p,t,2,.5)
    p.h('R',lerp((-.12,1.05,.24),(-.175,1.33,.315),up)+V(.0,-.075,.055)*beat,(-.9,-.9,-.1),lerp(20,-28,up),lerp(14,-6,up)+20*beat); p.h('L',(.085,.965,-.165),(1,-.05,-.55),-40,24); blink(p,t,.06,.52,.62,.93,w=.018); return p
@clip(2.4)
def laugh(t):      # head back, belly shaking
    p=Pose(); e=.72+.28*S(t,1,-.2); h=abs(S(t,4)); p.hips=V(0,.852-.010*h,-.02); feet(p,(.03,0,.02),(-.03,0,-.01),(0,10),(0,-10)); p.r['hips']=E(-4*e); p.r['spine']=E(-7*e+3*h); p.r['chest']=E(-8*e+4*h,3*S(t)); p.r['neck']=E(-6*e); p.r['head']=E(-13*e+4*h,5*S(t),6*S(t))
    p.h('L',(.055,1.045-.010*h,.185),(1,-.35,-.2),10,24); p.h('R',lerp((-.09,1.10,.24),(-.29,1.13,.22),e)+V(0,.03*h,0),(-1,-.8,-.25),70,-6); p.lid=1. if .12<t<.80 else 0.; return p
@clip(4.)
def kneel(t):
    p=Pose(); seiza(p); w=S(t); p.r['spine']=E(3,0,-.6*w); p.r['head']=E(6+1.2*w,3*S(t,1,.2)); breathe(p,t)
    for sd,m in (('L',1),('R',-1)): p.h(sd,(m*.085,.900,.215),(m*1,-.1,-.5),4,16)
    blink(p,t,.3,.74); return p
@clip(4.)
def pointup(t):    # 指天, weight on the back leg
    p=Pose(); w=S(t); p.hips=V(-.015,.856,-.02); feet(p,(.02,0,.07),(-.01,0,-.05),(0,12),(0,-10)); p.r['hips']=E(-2,-5); p.r['spine']=E(-6,-6,.6*w); p.r['chest']=E(-8,-6); p.r['neck']=E(-8); p.r['head']=E(-15+1.5*w,-4+3*S(t,1,.2)); breathe(p,t); p.h('R',(-.235+.02*S(t,1,.1),1.645,.235),(-1,-.5,-.35),22,-6); p.h('L',(.105,1.00,-.150),(1,-.05,-.55),-40,24); blink(p,t,.5); return p
@clip(1.5)
def wade(t):       # high slow steps, skirts gathered in both hands
    p=gait(t,.20,.17,.020,7,.80); p.r['chest']=p.r['chest']@E(0,0,5*S(t,1,.25)); p.r['head']=E(12,3*S(t,1,.25))
    for sd,m,o in (('L',1,0),('R',-1,.5)): p.h(sd,(m*(.225+.03*S(t,1,o)),1.02+.05*S(t,1,o+.1),.17),(m*1,-.2,-.35),10,26)
    return p
@clip(2.6)
def row(t):        # 摇橹: two hands on the oar, whole body in it
    a=S(t); b=S(t,1,.25); p=Pose(); p.hips=V(0,.815-.02*b,.085*a); feet(p,(.02,0,.19),(-.02,.012*max(a,0),-.20),(0,18),(12*max(a,0),-22)); p.knee={'L':V(.2,0,1),'R':V(-.2,0,1)}; p.r['hips']=E(4+4*a,-6); p.r['spine']=E(8+9*a,-5+4*b); p.r['chest']=E(5+5*a); p.r['head']=E(-10-9*a,8)
    p.h('L',(.03,1.13+.075*b,.335+.10*a),(.9,-.5,-.1),4,26); p.h('R',(-.105,1.06+.070*b,.300+.10*a),(-.9,-.5,-.1),4,26); blink(p,t,.4,w=.04); return p
@clip(1.2)
def clap(t):
    c=.5+.5*np.cos(2*PI*t*2); p=Pose(); p.hips=V(.008*S(t),.855-.008*c,0); p.r['chest']=E(-3); p.r['head']=E(-3+3*c,4*S(t),5*S(t))
    for sd,m in (('L',1),('R',-1)): p.h(sd,(m*(.012+.105*(1-c)),1.235+.012*m,.30),(m*1,-.8,-.1),52,10-14*(1-c))
    blink(p,t,.5,w=.06); return p
@clip(5.)
def think(t):      # chin on hand, elbow propped on the other arm
    p=Pose(); w=S(t); p.hips=V(.022,.855,-.01); feet(p,(0,0,-.01),(-.01,0,.07),(0,8),(0,-18)); p.r['hips']=E(0,4,1.6); p.r['spine']=E(4,3+1.2*w,-1.5); p.r['chest']=E(4,2); p.r['neck']=E(4); tap=max(0,S(t,3))**6*(t>.5); p.r['head']=E(9+2*w-4*tap,keys(t,(0,-6),(.35,-6),(.5,7),(.85,7)),-4); breathe(p,t,1,.8)
    p.h('R',(-.022,1.335+.004*w-.010*tap,.205),(-.35,-1,.25),42,30); p.h('L',(-.075,1.050,.185),(1,-.45,.1),12,18); blink(p,t,.33,.47,.86); return p
@clip(4.)
def dance(t):      # 胡旋: two turns, one arm up one arm out, skirts flying
    p=Pose(); y=720*t; b=abs(S(t,4)); p.hips=V(.02*S(t,2),.852+.020*b,.02*S(t,2,.25)); Y=E(0,y); p.r['hips']=Y@E(0,0,3*S(t,2)); p.r['spine']=E(-3,6*S(t,2),-4*S(t,2)); p.r['chest']=E(-4,6*S(t,2)); p.r['head']=E(-6,-10*S(t,2,.1),8*S(t,1)); p.flare=24+3*S(t,4); sw=.5+.5*S(t,1,.0)
    r=.5+.5*np.cos(2*PI*t*4); p.foot={'L':(p.hips*V(1,0,1)+Y@V(.045,.095+.02*b,0),24,y),'R':(p.hips*V(1,0,1)+Y@V(-.075-.04*r,.085+.09*r,.05-.04*r),34,y)}; p.knee={'L':Y@V(.15,0,1),'R':Y@V(-.5,0,1)}; p.legsfk={'L':Y@E(26),'R':Y@E(36,-15)}
    p.h('R',lerp((-.14,1.66,.06),(-.43,1.27,.05),sw),(-1,-.3,-.45),lerp(30,80,sw),lerp(-34,-20,sw)); p.h('L',lerp((.43,1.27,.05),(.14,1.66,.06),sw),(1,-.3,-.45),lerp(80,30,sw),lerp(-20,-34,sw)); return p
@clip(6.)
def swordform(t):  # 舞剑: guard → lunge thrust → sweep overhead → low cut → guard
    p=Pose(); q=lambda *k:keys(t,*k)
    p.hips=np.array(q((0,(0,.80,0)),(.14,(-.02,.80,-.10)),(.24,(0,.70,.16)),(.34,(0,.71,.16)),(.50,(0,.85,0)),(.64,(.02,.68,-.06)),(.74,(.04,.67,-.05)),(.90,(0,.80,0))))
    L=q((0,(.13,.075,.02)),(.14,(.12,.075,-.02)),(.24,(.09,.075,-.32)),(.34,(.09,.075,-.32)),(.50,(.09,.075,0)),(.64,(.33,.075,.02)),(.74,(.33,.075,.02)),(.90,(.13,.075,.02)))
    R=q((0,(-.12,.075,.02)),(.14,(-.08,.24,.10)),(.24,(-.09,.075,.42)),(.34,(-.09,.075,.42)),(.42,(-.09,.22,.18)),(.50,(-.10,.30,.10)),(.64,(-.20,.075,-.05)),(.74,(-.20,.075,-.05)),(.90,(-.12,.075,.02))); p.foot={'L':(np.array(L),0,34),'R':(np.array(R),0,-8)}; p.knee={'L':V(.45,0,1),'R':V(-.30,.1,1)}
    b=q((0,(0,0,0)),(.14,(-4,24,0)),(.24,(12,-20,0)),(.34,(12,-20,0)),(.50,(-10,6,0)),(.64,(10,-16,12)),(.74,(12,-20,14)),(.90,(0,0,0))); p.r['hips']=E(b[0]*.4,b[1]*.5,-b[2]*.3); p.r['spine']=E(b[0]*.6,b[1]*.5,b[2]*.6); p.r['chest']=E(b[0]*.3,b[1]*.5,b[2]*.5); hd=q((0,(0,0)),(.24,(-10,24)),(.34,(-10,24)),(.50,(-14,-4)),(.64,(6,-24)),(.74,(6,-26)),(.90,(0,0))); p.r['head']=E(hd[0],hd[1])
    r=q((0,(-.24,1.10,.26)),(.14,(-.26,1.22,.02)),(.24,(-.12,1.27,.46)),(.34,(-.12,1.27,.46)),(.43,(-.40,1.40,.12)),(.50,(-.12,1.69,.05)),(.57,(-.30,1.45,.24)),(.64,(-.36,.96,.26)),(.74,(-.38,.94,.24)),(.90,(-.24,1.10,.26))); p.h('R',r,(-1,-.35,-.3),q((0,20),(.24,24),(.34,24),(.50,-20),(.64,10),(.74,10),(.9,20)),q((0,6),(.14,20),(.24,-4),(.5,-10),(.64,10),(.74,10)))
    l=q((0,(.10,1.10,.27)),(.14,(.12,1.20,.32)),(.24,(.42,1.34,-.08)),(.34,(.42,1.34,-.08)),(.50,(.12,1.12,.28)),(.64,(.30,1.60,.02)),(.74,(.28,1.61,.02)),(.90,(.10,1.10,.27))); p.h('L',l,(1,-.4,-.3),10,-10); return p
@clip(4.)
def crouch(t):
    p=Pose(); squat(p); w=S(t); p.r['hips']=E(24); p.r['spine']=E(16,2*w); p.r['chest']=E(8); p.r['neck']=E(-10); p.r['head']=E(-20,keys(t,(0,-14),(.35,-16),(.5,16),(.85,14))); breathe(p,t,1,.8)
    p.h('L',(.15,.50,.24),(1,0,-.2),6,20,space='world'); p.h('R',(-.10,.20,.33),(-1,.1,-.2),4,10,space='world'); blink(p,t,.42,.9); return p
@clip(1.7)
def climb(t):      # face to the wall, hand over hand
    p=Pose(); a=S(t); p.hips=V(.03*a,.86+.025*S(t,2),.03); p.r['hips']=E(6,0,5*a); p.r['spine']=E(2,6*a,-7*a); p.r['chest']=E(-4,5*a,-5*a); p.r['neck']=E(-10); p.r['head']=E(-14,-4*a)
    for sd,m,o in (('L',1,0),('R',-1,.5)): h=.5+.5*S(t,1,o); f=.5+.5*S(t,1,o+.5); u=max(0,S(t,1,o+.25)); p.h(sd,(m*.17,lerp(1.36,1.66,h),.29-.05*u),(m*1,-.7,-.3),-60,-6+26*(1-h)); p.foot[sd]=(V(m*.12,lerp(.10,.36,f),.20-.05*u),14,m*14); p.knee[sd]=V(m*.9,0,1)
    return p
def _carry(p,b=0.):
    for sd,m in (('L',1),('R',-1)): p.h(sd,(m*.105,1.02+b,.325),(m*.85,-.6,-.35),92,8)
@clip(4.)
def carry(t):
    p=Pose(); w=S(t); p.hips=V(.012*w,.852,-.015); p.r['hips']=E(-2,0,1.2*w); p.r['spine']=E(-4,0,-1.4*w); p.r['chest']=E(-3); p.r['head']=E(5,4*S(t,1,.2)); b=breathe(p,t); _carry(p,.004*b); blink(p,t,.31,.78); return p
@clip(1.1)
def carry_walk(t):
    p=gait(t,.235,.050,.012,-1,.838); p.r['spine']=E(-4,0,2*S(t,1,.25)); _carry(p,.008*S(t,2)); return p
@clip(3.)
def angry(t):      # fists on hips, chest out, foot stamping
    p=Pose(); st=max(0,S(t,2,.0))*(t<.5); p.hips=V(.02,.855,0); feet(p,(.05,0,-.02),(-.04,.07*st,.05),(0,16),(-16*st,-10)); hv=S(t,3); p.r['hips']=E(3,0,1.5); p.r['spine']=E(3+1.0*hv,0,-1); p.r['chest']=E(-3-1.8*hv); p.r['neck']=E(8); p.r['head']=E(3+2*hv,keys(t,(0,0),(.55,0),(.65,13),(.75,-12),(.85,9),(.95,0)))
    for sd,m in (('L',1),('R',-1)): p.h(sd,(m*.178,.990+.006*hv,.025),(m*1,.05,-.35),-30,34)
    blink(p,t,.5); return p
@clip(1.6)
def shiver(t):     # hugging himself
    p=Pose(); q=S(t,8)*.5+S(t,5,.2)*.5; p.hips=V(.004*q,.838,0); feet(p,(-.03,0,0),(.03,0,.01),(0,-8),(0,8)); p.r['spine']=E(9,1.2*q); p.r['chest']=E(10,-1.2*q); p.r['neck']=E(8); p.r['head']=E(9+1.5*q,2.0*q,2*S(t))
    p.h('R',(.115,1.155+.02*S(t,2),.150),(-.7,-.75,.35),0,24); p.h('L',(-.115,1.115-.02*S(t,2),.170),(.7,-.75,.35),0,24); blink(p,t,.3,w=.06); return p
def _warm(p,t):
    rub=keys(t,(0,0),(.55,0),(.64,1),(.90,1),(.97,0)); w=S(t,9)*rub
    for sd,m in (('L',1),('R',-1)): p.h(sd,lerp((m*.125,1.03+.008*S(t,1),.375),(m*.018,1.06,.300+m*.028*w),rub),(m*.85,-.75,-.2),lerp(-10,55,rub),lerp(-12,8,rub))
    p.r['head']=E(12+2*S(t),6*S(t,1,.2)); blink(p,t,.22,.5,.93)
@clip(5.)
def warm(t): p=Pose(); squat(p,1.); p.r['hips']=E(16); p.r['spine']=E(9); p.r['chest']=E(4); breathe(p,t,1,.7); _warm(p,t); return p
@clip(5.)
def warm_sit(t): p=Pose(); sitpose(p,7); breathe(p,t,1,.7); _warm(p,t); return p
@clip(6.)
def fish(t):       # 垂钓: patient, one little lift of the rod
    p=Pose(); sitpose(p,5); l=keys(t,(0,0),(.60,0),(.66,1),(.74,.2),(.80,.0)); breathe(p,t,2,.7); p.r['head']=E(9-3*l,4*S(t),2*S(t,1,.2)); p.h('R',(-.080,1.02+.07*l,.310-.02*l),(-1,-.35,-.35),6,20); p.h('L',(.055,.985+.05*l,.255-.02*l),(1,-.35,-.35),10,22); blink(p,t,.2,.45,.9); return p
@clip(6.)
def idle(t):       # weight sinks into one hip, drifts to the other; the free knee gives, shoulders answer the hips, a slow look round
    p=Pose(); c=keys(t,(0,1),(.38,1),(.54,-1),(.88,-1)); tr=4*max(0,.25-(c/2)**2); p.hips=V(.031*c,.851-.005*abs(c)-.004*tr,.004*S(t,1,.4)); feet(p,(.006,0,-.012-.0*c),(-.010,0,.030),(0,11),(0,-13)); p.knee={'L':V(.16,0,1),'R':V(-.20,0,1)}
    p.r['hips']=E(-1.5,3*c+1.2*S(t,1,.3),3.4*c); p.r['spine']=E(2.2,-2.2*c,-4.0*c); p.r['chest']=E(.6,-1.4*c+.8*S(t,2,.1),-1.0*c); p.r['neck']=E(1.5,keys(t,(0,-1),(.20,3),(.42,2),(.60,-4),(.82,-2)),.6*c); p.r['head']=E(keys(t,(0,-1),(.16,1.5),(.34,-1.5),(.58,2.5),(.78,-1)),keys(t,(0,-3),(.19,8),(.41,5),(.60,-9),(.82,-5)),2.0*c+1.2*S(t,1,.6)); b=breathe(p,t,2,1.7)
    p.h('L',(.198+.010*c,.838+.005*b,.062+.008*S(t,1,.2)),(.45,-.2,-.9),14+3*S(t,1,.1),14+3*b); p.h('R',(-.198+.010*c,.834+.005*b,.078-.008*S(t,1,.2)),(-.45,-.2,-.9),12-3*S(t,1,.1),18+3*b); blink(p,t,.12,.40,.57,.83,w=.012); return p
_idle=idle
def _ride(p,t):
    """astride: hips stay at y .86, so put the rider at saddle height − .86"""
    b=S(t,2); p.hips=V(.006*S(t),.86+.006*b,0); p.r['hips']=E(-4); p.r['spine']=E(7,0,1.4*S(t)); p.r['chest']=E(4,0,-1.*S(t)); p.r['neck']=E(4+b); p.foot={'L':(V(.27,.36,.10),12,14),'R':(V(-.27,.36,.10),12,-14)}; p.knee={'L':V(.5,.3,1),'R':V(-.5,.3,1)}; p.sk=dict(F=(E(-52),E(-20)),B=(E(26),E(22)),L=(E(-34,0,46),E(-4,0,10)),R=(E(-34,0,-46),E(-4,0,-10)))
@clip(2.0)
def ride(t):
    p=Pose(); _ride(p,t); p.r['head']=E(4+1.5*S(t,2,.2),5*S(t)); p.h('L',(.070,1.00,.29),(.9,-.4,-.4),8,20); p.h('R',(-.055,.985,.30),(-.9,-.4,-.4),8,20); blink(p,t,.4,w=.04); return p
@clip(6.0)
def ride_think(t): # 推敲: push … push … knock-knock, lost in it
    p=Pose(); _ride(p,t); a=keys(t,(0,0),(.08,.2),(.17,1),(.25,.25),(.33,1),(.42,.2),(.5,0)); k=keys(t,(0,0),(.52,0),(.60,1),(.90,1),(.98,0)); r=sum(np.exp(-((t-x)/.012)**2) for x in (.65,.70,.80,.85)); u=keys(t,(0,0),(.07,1),(.44,1),(.54,.6),(.60,1),(.90,1),(.99,0))
    p.r['head']=E(9-5*k,keys(t,(0,-4),(.3,5),(.55,-9),(.9,-7)),keys(t,(0,0),(.3,6),(.7,-6))); p.h('R',lerp((-.055,.985,.30),lerp((-.12,1.22,.27+.15*a),(-.12,1.29,.32),k),u)+V(0,.01,.06)*r,(-.95,-.8,-.1),lerp(8,lerp(-84,-30,k),u),lerp(20,lerp(-52,24,k),u)); p.h('L',(.070,1.00,.29),(.9,-.4,-.4),8,20); blink(p,t,.12,.38,.56,w=.012); return p
@clip(6.)
def idle_robe(t):
    p=_idle(t); b=S(t,2); m=keys(t,(0,0),(.44,0),(.56,1),(.66,.3),(.90,0)); p.h('L',(.066,1.028+.007*b+.010*m,.205+.004*m),(.62,-.75,-.22),22,20+4*m); p.h('R',(-.054-.012*m,1.012+.007*b-.006*m,.226),(-.62,-.75,-.22),26,22-5*m); return p
C['bow']=(C['bow'][0],2.8); ONCE.add('bow')
# ================= seated variants =================
def seat(name,lean=3,keep=.8):
    f,d=C[name]
    def g(t):
        p=f(t); q=Pose(); sitpose(q,lean); q.r['spine']=q.r['spine']@Ro.from_rotvec(Ro.from_matrix(p.r['spine']).as_rotvec()*keep).as_matrix(); q.r['chest']=q.r['chest']@p.r['chest']; q.r['neck']=p.r['neck']; q.r['head']=p.r['head']; q.lid=p.lid
        for sd,h in p.hand.items():
            m=1 if sd=='L' else -1; low=np.clip((1.07-h[0][1])/.05,0,1)*(h[0][2]>0); q.hand[sd]=(lerp(h[0],V(m*max(m*h[0][0],.15),max(h[0][1]-.05,.956),max(h[0][2],.26)),low),*h[1:])   # resting hands go to the knees
        return q
    C[name+'_sit']=(g,d)
    if name in ONCE: ONCE.add(name+'_sit')
for n in 'talk2 talk3 laugh nod shake toast cough sad wipe think clap point pointup give take wave scold beckon startle recite pat bow angry shiver cheer throw'.split(): seat(n)
anims.SPEED=dict(walk=.90,walk_robe=.85,run=2.45,wade=.53,carry_walk=.71)
