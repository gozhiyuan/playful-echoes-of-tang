"""Shared human clips: authored as IK targets + body curves, cloth/hair solved with damped pendulums, baked to rotations."""
from body import *
from scipy.spatial.transform import Rotation as Ro
FPS=15
def E(x=0,y=0,z=0): return Ro.from_euler('YXZ',[np.radians(y),np.radians(x),np.radians(z)]).as_matrix()   # x+ = nod forward, y+ = turn to own left, z
def V(*a): return np.array(a,float)
def frame(f,p): f=nrm(f); p=nrm(p-f*(p@f)); return np.stack([f,p,np.cross(f,p)],1)
def arc(a,b):  # shortest rotation taking a to b
    a=nrm(a);b=nrm(b);v=np.cross(a,b);c=a@b
    if c<-.9999: return np.diag([1,-1.,-1.])
    K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
def S(t,k=1,ph=0): return np.sin(2*PI*(t*k+ph))
def lerp(a,b,t): return np.asarray(a,float)+(np.asarray(b,float)-np.asarray(a,float))*t
def keys(t,*ks):
    """smooth looping key interpolation: ks=(time, value)"""
    T=[k[0] for k in ks];Vv=np.array([np.atleast_1d(k[1]) for k in ks],float); t=t%1
    if T[0]>0: T=[T[-1]-1]+T; Vv=np.vstack([Vv[-1:],Vv])
    if T[-1]<1: T=T+[1+T[0] if T[0]>0 else 1.]; Vv=np.vstack([Vv,Vv[:1] if T[0]==0 else Vv[1:2]])
    i=np.clip(np.searchsorted(T,t,side='right')-1,0,len(T)-2); u=(t-T[i])/(T[i+1]-T[i]); u=u*u*u*(u*(6*u-15)+10); r=Vv[i]+(Vv[i+1]-Vv[i])*u; return r if len(r)>1 else float(r[0])
class Pose:
    """model space, metres. hands: wrist target (L = +x). 'space' chest: target moves with chest"""
    def __init__(s):
        s.hips=V(0,.86,0); s.r=dict(hips=E(),spine=E(),chest=E(),neck=E(),head=E()); s.hand={}; s.lid=0.; s.foot={'L':(V(.088,.075,-.012),0,0),'R':(V(-.088,.075,-.012),0,0)}
        s.knee={'L':V(.25,0,1),'R':V(-.25,0,1)}; s.sk=None; s.beard=0; s.legsfk=None; s.grav=1.; s.hairpin=0.; s.lay=None
    def h(s,sd,pos,pole=None,twist=0,bend=0,dev=0,space='chest',fdir=None):
        m=1 if sd=='L' else -1; pole=V(m*.8,-.55,-.55) if pole is None else V(*pole); s.hand[sd]=(V(*pos),nrm(pole),twist,bend,dev,space); return s
def solve(P):
    """→ world rotations / positions of all driven bones except cloth"""
    G={};X={}; par={b:p for b,p,_ in SKEL}
    X['hips']=P.hips; G['hips']=P.r['hips']
    for b in ('spine','chest','neck','head'):
        q=par[b]; G[b]=G[q]@P.r[b]; X[b]=X[q]+G[q]@(JP[b]-JP[q])
    for sd,m in (('L',1),('R',-1)):
        M=V(m,1,1); Gc,Xc=G['chest'],X['chest']; sh=Xc+Gc@(JP[f'upperarm_{sd}']-JP['chest'])
        pos,pole,tw,bend,dev,space=P.hand.get(sd) or (V(m*.21,.80,.05),V(m*.6,-.2,-.8),0,0,0,'chest')
        pos=pos+V(0,.027*float(ss(1.20,1.40,pos[1])),0)   # gestures near the face were authored for a lower head
        if space=='chest': tg=Xc+Gc@(pos-JP['chest']); pl=Gc@pole
        elif space=='hips': tg=X['hips']+G['hips']@(pos-JP['hips']); pl=G['hips']@pole
        else: tg=pos;pl=pole
        d=tg-sh; D=np.linalg.norm(d); D2=min(D,(UA+FA)*.996); d=d/D; a=(UA*UA+D2*D2-FA*FA)/(2*UA*D2); a=np.arccos(np.clip(a,-1,1)); n=nrm(pl-d*(pl@d)); el=sh+UA*(np.cos(a)*d+np.sin(a)*n); wr=sh+d*D2
        ud=nrm(el-sh);fd=nrm(wr-el); u_=u0*M; f_=f0*M
        # forearm frame: palm/hang plane contains gravity
        dn=V(0,-1,0); back=-(Gc@V(0,0,1)); ref=dn*(1-.85*max(0,-fd[1])**6)+ (back*.75-Gc@V(m,0,0)*.35)*max(0,-fd[1])**6 + (Gc@V(0,0,1))*max(0,fd[1])**4*1.2
        rp=nrm(V(0,-1,0)-f_*(-f_[1])); Rf=frame(fd,ref)@frame(f_,rp).T
        Ru0=arc(Gc@u_,ud)@Gc   # swing only
        # share the forearm twist with the upper arm
        Rc=arc(Rf@f_,ud)@Rf@arc(u_,f_); q=Ro.from_matrix(Ru0.T@Rc).as_rotvec(); ang=np.linalg.norm(q); q=q*min(1,.45*1.0) ; Ru=Ru0@Ro.from_rotvec(q).as_matrix(); Ru=arc(Ru@u_,ud)@Ru
        G[f'upperarm_{sd}']=Ru;X[f'upperarm_{sd}']=sh; X[f'forearm_{sd}']=el; Rf2=Ro.from_rotvec(fd*np.radians(tw*.45*m)).as_matrix()@Rf if abs(tw)>1 else Rf
        G[f'forearm_{sd}']=Rf; X[f'hand_{sd}']=wr
        # hand: twist about forearm (+ = palm toward body / up), bend (+ = toward palm), dev
        ax=f_; pn=rp; th=np.cross(ax,pn); Rl=Ro.from_rotvec(ax*np.radians(tw*m)).as_matrix()@Ro.from_rotvec(th*np.radians(bend)).as_matrix()@Ro.from_rotvec(pn*np.radians(dev*m)).as_matrix()
        G[f'hand_{sd}']=Rf@Rl
        # legs
        hp=X['hips']+G['hips']@(JP[f'thigh_{sd}']-JP['hips']); X[f'thigh_{sd}']=hp; l1=np.linalg.norm(JP[f'shin_{sd}']-JP[f'thigh_{sd}']);l2=np.linalg.norm(JP[f'foot_{sd}']-JP[f'shin_{sd}'])
        ft,pitch,yaw=P.foot[sd]; d=ft-hp;D=np.linalg.norm(d);D2=min(D,(l1+l2)*.999);d=d/D; a=np.arccos(np.clip((l1*l1+D2*D2-l2*l2)/(2*l1*D2),-1,1)); kp=P.knee[sd]; n=nrm(kp-d*(kp@d)); k=hp+l1*(np.cos(a)*d+np.sin(a)*n); f=hp+d*D2
        t0=nrm(JP[f'shin_{sd}']-JP[f'thigh_{sd}']);t1=nrm(JP[f'foot_{sd}']-JP[f'shin_{sd}']); hz=V(0,0,1)
        G[f'thigh_{sd}']=frame(nrm(k-hp),n)@frame(t0,hz).T; G[f'shin_{sd}']=frame(nrm(f-k),n if abs(n@nrm(f-k))<.98 else d)@frame(t1,hz).T; X[f'shin_{sd}']=k;X[f'foot_{sd}']=f; G[f'foot_{sd}']=E(pitch,yaw) if P.legsfk is None else P.legsfk[sd]
    return G,X
def bake(fn,dur,loop=True):
    n=int(round(dur*FPS)); ts=np.arange(n+1)/n; GX=[(P:=fn(t),)+solve(P) for t in (ts[:-1] if loop else np.r_[np.zeros(24),ts])]; pre=0 if loop else 24; out={b:[] for b in BONES}; pos={'hips':[],'lids':[]}
    st={}; dt=dur/n; scl={}; lay={}
    def spring(key,target,k=70.,c=9.):
        """second-order follow of a unit direction"""
        x,v=st.get(key,(target,np.zeros(3))); sub=4;h=dt/sub
        for _ in range(sub): v=v+(k*(target-x)-c*v)*h; x=x+v*h
        x=nrm(x); st[key]=(x,v); return x
    for rep in range(4):
        if not loop and rep<3: continue
        for i,(P,G,X) in enumerate(GX):
            W=dict(G); im=1/dt
            pv=GX[i-1] if (loop or i) else GX[0]
            up=V(0,1,0)
            # sleeves hang
            for sd,m in (('L',1),('R',-1)):
                F=G[f'forearm_{sd}']; vel=(X[f'hand_{sd}']-pv[2][f'hand_{sd}'])*im; fd=F@(f0*V(m,1,1)); g=-up-vel*.42; 
                g=g+fd*.10; tgt=nrm(g); s_=spring('s'+sd,tgt,60,7.5); cur=F@-up; W[f'sleeve_{sd}']=Ro.from_rotvec(Ro.from_matrix(arc(cur,s_)).as_rotvec()*.92).as_matrix()@F
            # hair & beard
            Hh=G['head']; v=(X['head']-pv[2]['head'])*im; g=nrm(lerp(-up,nrm(G['chest']@-up),.8-.42*float(ss(.85,.35,(G['chest']@up)[1])) if P.grav else 1)-v*.30-(G['chest']@V(0,0,1))*.05); 
            a=spring('h1',g,55,6.5); W['hair']=arc(Hh@-up,a)@Hh if not P.hairpin else Hh; b=spring('h2',nrm(g-v*.2),32,4.6); W['hair2']=arc(W['hair']@-up,b)@W['hair'] if not P.hairpin else W['hair']
            bd=spring('b',nrm(lerp(-up,Hh@-up,.45)+(Hh@V(0,0,1))*.10-v*.22),60,7); W['beard']=arc(Hh@-up,bd)@Hh if P.grav else Hh; W['lids']=Hh
            # skirt
            Hp=G['hips']
            if P.lay:   # seated cloth: (pose, amount) – bones fitted by drape.py, the shape key fades in through lids x (sit) / y (kneel)
                a=LAY(*P.lay); Bs=E(0,np.degrees(np.arctan2(Hp[0,2],Hp[2,2])))@E({'sit':-6,'kneel':0}[P.lay[0]]*P.lay[1]); rel=Hp.T@Bs
                for d in 'FBLR':
                    A=a['skirt_'+d];B=a['skirt2_'+d]; W['skirt_'+d]=Bs@A[0]; W['skirt2_'+d]=Bs@A[0]@B[0]
                if rep==3 and i>=pre:
                    for b,(r_,p_,s_) in a.items(): lay.setdefault(b,[]).append((i-pre,p_,s_,rel))
            elif P.sk is not None:
                for d,(A,B) in P.sk.items(): W[f'skirt_{d}']=Hp@A; W[f'skirt2_{d}']=Hp@B
            else:
                v=(X['hips']-pv[2]['hips'])*im+P.__dict__.get('vel',V(0,0,0)); o={}
                for sd in 'LR':
                    k=X[f'shin_{sd}']-X[f'thigh_{sd}']; ft=X[f'foot_{sd}']-X[f'thigh_{sd}']; q=Hp.T@k; q2=Hp.T@ft; o[sd]=(np.degrees(np.arctan2(q[2],-q[1])),np.degrees(np.arctan2(q2[2],-q2[1])),X[f'foot_{sd}'][1]-.075)
                f1=max(o['L'][0],o['R'][0],0);f2=max(o['L'][1],o['R'][1],0);b1=max(-o['L'][1],-o['R'][1],0)
                tg={'F':(-f1*.86,-f2*.95),'B':(b1*.55,b1*1.0),'L':(-o['L'][0]*.55,-o['L'][1]*.60),'R':(-o['R'][0]*.55,-o['R'][1]*.60)}
                hy=P.hips[1]+.01; lift={}; sq=1-.30*float(ss(.78,.32,P.hips[1])); P.sks=sq; l1_,l2_=.41*sq,.40*sq
                for d,(a1,a2) in tg.items():   # hem never sinks into the floor: spread the panels until they clear it
                    s1=1 if a1>=0 else -1; q1,q2=abs(a1),abs(a2)
                    if d in 'FB':
                        s1={'F':-1,'B':1}[d]
                        for _ in range(60):
                            if hy-l1_*np.cos(np.radians(q1))-l2_*np.cos(np.radians(q2))>-.05: break
                            if q2<84: q2+=3
                            else: q1+=3
                        tg[d]=(s1*q1,s1*q2)
                    e1=e2=0.
                    if d in 'LR':
                        for _ in range(60):
                            if hy-l1_*np.cos(np.radians(e1))*np.cos(np.radians(a1))-l2_*np.cos(np.radians(e2))*np.cos(np.radians(a2))>-.05: break
                            if e2<80: e2+=3
                            else: e1+=3
                    lift[d]=(e1,e2)
                fl=getattr(P,'flare',0.)
                for d,(a1,a2) in tg.items():
                    m_={'L':1,'R':-1}.get(d,0); e1,e2=lift[d]; e1+=fl;e2+=fl*1.15
                    if d in 'FB': a1+=fl*(-1 if d=='F' else 1);a2+=fl*1.15*(-1 if d=='F' else 1); e1=e2=0
                    a1=spring('k1'+d,V(np.sin(np.radians(a1)),np.cos(np.radians(a1)),0),150,20);a2=spring('k2'+d,V(np.sin(np.radians(a2)),np.cos(np.radians(a2)),0),70,10); x1=np.degrees(np.arctan2(a1[0],a1[1]));x2=np.degrees(np.arctan2(a2[0],a2[1]))
                    br=.9*S(i/n,1,{'F':0,'L':.2,'B':.45,'R':.7}[d]); z={'L':2,'R':-2}.get(d,0); zz=np.clip(-(Hp.T@v)[0]*10,-9,9); base=E() if P.grav else Hp
                    Y=E(0,np.degrees(np.arctan2(Hp[0,2],Hp[2,2]))); W[f'skirt_{d}']=Y@E(x1,0,z+zz*.3+m_*e1); W[f'skirt2_{d}']=Y@E(x2+br,0,z*1.2+zz+br*.5+m_*e2)
            if rep==3 and i>=pre:
                for b,par,_ in SKEL: out[b].append(W[par].T@W[b] if par else W[b])
                pos['hips'].append(P.hips); pos['lids'].append(JP['lids']-JP['head']+V(0,0,.035)*P.lid+(V(*{'sit':(.1,0,0),'kneel':(0,.1,0)}[P.lay[0]])*P.lay[1] if P.lay else 0))
    if loop:
        for M in list(out.values())+list(pos.values()): M.append(M[0])
    rot={b:np.array([Ro.from_matrix(m).as_quat() for m in M]) for b,M in out.items()}
    if lay:
        N_=len(GX)-pre
        for b,L_ in lay.items():
            par=dict((x,y) for x,y,_ in SKEL)[b]; o=JP[b]-JP[par]; pp=np.tile(o,(N_,1)); sc=np.ones((N_,3))
            for i,p_,s_,rel in L_: pp[i]=rel@(o+p_) if par=='hips' else o+p_; sc[i]=s_
            if loop: pp=np.vstack([pp,pp[:1]]); sc=np.vstack([sc,sc[:1]])
            pos[b]=pp; scl[b]=sc
    elif any(getattr(g[0],'sks',1.)<.999 for g in GX):
        k=[getattr(g[0],'sks',1.) for g in GX][pre:]; k=k+k[:1] if loop else k
        for d in 'FBLR': scl['skirt_'+d]=np.array(k)[:,None]*np.ones(3)
    return dict(t=ts*dur,rot=rot,scl=scl,pos={k:np.array(v) for k,v in pos.items()})
# ---------- helpers
def breathe(p,t,k=1,a=1.):
    b=S(t,k); p.r['chest']=p.r['chest']@E(-1.1*a*b); p.r['spine']=p.r['spine']@E(.5*a*b); p.r['neck']=p.r['neck']@E(.5*a*b); p.hips=p.hips+V(0,-.0022*a*(1+b),0); return b
def blink(p,t,*at,w=.022):
    for a in at:
        d=abs((t-a+.5)%1-.5); p.lid=max(p.lid,1. if d<w else 0.)
SIT_HIP=.155
import drape as _dr
_J=_dr.load() if os.path.exists(_dr.FN) else None; _AUTO={}
def LAY(name,k,base=None):
    """skirt bones part-way (k) from hanging to laid"""
    out={}
    for b,q in _J[name].items():
        r=np.array(q['r'])
        if k<1:
            e=np.sin(PI*k)*.55; d=b[-1]; x,z=dict(F=(-1,0),B=(1,0),L=(0,1),R=(0,-1))[d]; g=dict(sit=(24,16),kneel=(16,10))[name][b[5]=='2']*(1-k)*e; r=(Ro.from_euler('YXZ',[0,np.radians(x*g),np.radians(z*g)])*Ro.from_rotvec(r*k)).as_rotvec()
        out[b]=(Ro.from_rotvec(r).as_matrix(),np.array(q['p'])*k,1+(np.array(q['s'])-1)*k)
    return out
def sitpose(p,lean=4):
    """cross-legged; robe settles into a round mound"""
    p.hips=V(0,SIT_HIP,-.05); p.r['hips']=E(-6); p.r['spine']=E(lean+3); p.r['chest']=E(3)
    p.foot={'L':(V(-.060,.052,.215),0,0),'R':(V(.050,.058,.270),0,0)}; p.knee={'L':V(1,.06,.35),'R':V(-1,.06,.35)}; p.legsfk={'L':E(10,-70,-70),'R':E(10,70,70)}
    p.lay=('sit',1.)
C={}; ONCE=set()
def clip(dur):
    def d(f): C[f.__name__]=(f,dur); return f
    return d
@clip(4.)
def idle(t):
    p=Pose(); w=S(t); p.hips=V(.006*w,.858,0); p.r['hips']=E(0,0,.8*w); p.r['spine']=E(0,1.0*S(t,1,.2),-1.0*w); p.r['head']=E(1.0*S(t,1,.3)-1,2.5*S(t,1,.1),.8*w); b=breathe(p,t)
    p.h('L',(.205,.835+.003*b,.085),(.6,-.2,-.8),8,12,0); p.h('R',(-.205,.835+.003*b,.085),(-.6,-.2,-.8),8,12,0); blink(p,t,.31,.78); return p
@clip(4.)
def idle_robe(t):   # 拱袖而立 : hands gathered at the waist, sleeves falling
    p=Pose(); w=S(t); p.hips=V(.005*w,.858,0); p.r['hips']=E(0,0,.7*w); p.r['spine']=E(0,.8*S(t,1,.2),-.9*w); p.r['head']=E(1.0*S(t,1,.3)+1,2.5*S(t,1,.1),.7*w); b=breathe(p,t)
    p.h('L',(.062,1.035+.004*b,.215),(.85,-.55,-.15),18,18,0); p.h('R',(-.058,1.020+.004*b,.235),(-.85,-.55,-.15),18,18,0); blink(p,t,.31,.78); return p
def gait(t,step,lift,bob,lean,hip,pit=1.,run=0):
    p=Pose(); p.hips=V(.012*S(t,1,.25)*(1-run),hip+bob*S(t,2,.12),0); p.r['hips']=E(lean*.4,5*S(t,1,.25)*-1,1.6*S(t,1,.0)); p.r['spine']=E(lean*.5,4*S(t,1,.25)); p.r['chest']=E(lean*.4,5*S(t,1,.25)); p.r['neck']=E(-lean*.5,-2*S(t,1,.25)); p.r['head']=E(-lean*.55,-2*S(t,1,.25))
    for sd,m,o in (('L',1,0),('R',-1,.5)):
        u=(t+o)%1; st=.60-.20*run
        if u<st: k=u/st; z=step*(1-2*k); y=0; pi=lerp(-14,0,min(1,k*5))*pit+max(0,(k-.62)/.38)**1.5*38*pit; yy=.05*max(0,(k-.62)/.38)**1.5
        else: k=(u-st)/(1-st); e=k*k*(3-2*k); z=step*(-1+2*e); yy=lift*np.sin(PI*k)**.9+.05*(1-k)**2; pi=lerp(42,-14,e)*pit
        p.foot[sd]=(V(m*(.075-.02*run),.075+yy,-.012+z),pi,0); p.knee[sd]=V(m*.10,0,1)
    return p
@clip(1.0)
def walk(t):
    p=gait(t,.270,.060,.012,3,.838); 
    for sd,m,o in (('L',1,.0),('R',-1,.5)): a=-np.cos(2*PI*(t+o)); p.h(sd,(m*(.205-.02*max(a,0)),.850+.030*abs(a)+.02*max(a,0),.055+.135*a),(m*.38,-.1,-1),8,14)
    blink(p,t,.4,w=.03) if 0 else None; return p
@clip(1.0)
def walk_robe(t):
    p=gait(t,.255,.052,.010,2,.841); b=S(t,2)
    p.h('L',(.062,1.030+.005*b,.215+.008*S(t)),(.85,-.55,-.15),18,18); p.h('R',(-.225,.86+.02*S(t,1,.25),.06-.13*np.cos(2*PI*(t+.5))),(-.6,-.1,-1),8,14); return p
@clip(.7334)
def run(t):
    p=gait(t,.36,.20,.026,15,.825,1.2,1)
    for sd,m,o in (('L',1,.0),('R',-1,.5)): a=-np.cos(2*PI*(t+o)); p.h(sd,(m*(.185-.07*max(a,0)),1.035+.10*a,.125+.165*a),(m*.28,-.45,-1),25,18)
    return p
@clip(4.)
def sit(t):
    p=Pose(); sitpose(p); w=S(t); p.r['spine']=p.r['spine']@E(0,1.5*S(t,1,.2),-1.0*w); p.r['head']=E(1.5*S(t,1,.3),3*S(t,1,.1),.8*w); b=breathe(p,t)
    p.h('L',(.185,.958+.003*b,.272),(.9,-.5,-.5),10,10); p.h('R',(-.168,.955+.003*b,.285),(-.9,-.5,-.5),14,12); blink(p,t,.31,.78); return p
def seatedtalk(p,t): pass
@clip(5.)
def talk(t):
    p=Pose(); w=S(t); p.hips=V(.008*w,.857,0); p.r['hips']=E(0,2*S(t,1,.3),.8*w); p.r['spine']=E(2,2*S(t,1,.2),-1.0*w); p.r['head']=E(keys(t,(0,-1),(.12,4),(.22,-3),(.4,2),(.55,-3),(.68,5),(.82,0)),keys(t,(0,0),(.25,6),(.55,-6),(.8,2)),keys(t,(0,0),(.3,3),(.6,-3))); b=breathe(p,t,2,.7)
    r=keys(t,(0,(-.10,1.03,.23)),(.14,(-.17,1.12,.26)),(.24,(-.21,1.09,.27)),(.40,(-.11,1.05,.25)),(.56,(-.19,1.14,.25)),(.68,(-.20,1.09,.28)),(.88,(-.10,1.03,.23)))
    p.h('R',r,(-.8,-.75,-.2),keys(t,(0,25),(.16,118),(.40,40),(.58,122),(.9,25)),keys(t,(0,18),(.16,2),(.26,14),(.40,16),(.56,-4),(.68,12)))
    l=keys(t,(0,(.075,1.02,.22)),(.45,(.085,1.03,.22)),(.60,(.16,1.07,.25)),(.8,(.09,1.03,.225))); p.h('L',l,(.85,-.6,-.2),keys(t,(0,20),(.6,60),(.85,20)),14); blink(p,t,.13,.5,.83,w=.018); return p
@clip(5.)
def talk_sit(t):
    p=talk(t); q=Pose(); sitpose(q,3); q.r['head']=p.r['head']; q.r['chest']=q.r['chest']@p.r['chest']; q.hand=p.hand; q.lid=p.lid; q.h('L',(.185,.958,.272),(.9,-.5,-.5),10,10); return q
CUP_UP=nrm(V(.10,.36,.93))   # which way a held cup's rim faces, in the right hand
def level(p,lean=0.,yaw=0.,free=(1.,.6,.9)):
    """turn the right wrist so that the cup in it stays upright (lean° = tipped towards the drinker)"""
    from scipy.optimize import minimize
    h=p.hand['R']; up=E(-lean)@V(0,1,0); x0=np.array(h[2:5],float)
    def f(d): q=x0+d*30; p.hand['R']=(h[0],h[1],*q,h[5]); return ((solve(p)[0]['hand_R']@CUP_UP-up)**2).sum()+.012*(d*d/np.array(free)).sum()
    r=minimize(f,np.zeros(3),method='Powell',bounds=[(-3,3),(-1.2,1.6),(-1.3,1.3)],options=dict(maxfev=60,xtol=.02,ftol=1e-3)); p.hand['R']=(h[0],h[1],*(x0+r.x*30),h[5]); return p
CUP_AT={s_:V(-f0[0],f0[1],0)*.085+nrm(V(0,-1,0)-V(-f0[0],f0[1],0)*(-f0[1]))*.045+V(0,0,.030) for s_ in 'R'}['R']   # where the cup's foot sits, from the right wrist
def sip(p,lean):
    """move the wrist until the rim of the levelled cup meets the lips"""
    h=p.hand['R']
    for i in range(3):
        level(p,lean); G,X=solve(p); H=G['head']; lips=X['head']+H@V(0,.030,.112); up=G['hand_R']@CUP_UP; rim=X['hand_R']+G['hand_R']@CUP_AT+up*.036; d=lips+H@V(0,-.006,.036)-rim; q=p.hand['R']; p.hand['R']=(q[0]+G['chest'].T@d,)+h[1:]
    return p.hand['R'][0]
def _drink(t,p):
    # raise → tip back → lower → content sigh
    k=keys(t,(0,0),(.10,0),(.34,1),(.58,1),(.80,0)); tip=keys(t,(0,0),(.32,0),(.46,1),(.56,1),(.68,0)); sg=keys(t,(0,0),(.72,0),(.84,1),(.97,0))
    p.r['head']=E(-20*tip+4*sg,-3*k); p.r['neck']=E(-7*tip); p.r['chest']=p.r['chest']@E(-5*tip+2.5*sg); 
    hi=V(-.098,1.345,.225)
    if k>.02: p.h('R',hi,(-1,-.75,-.02),80,10,-8); hi=sip(p,26*tip)
    a=lerp((-.150,1.045,.255),hi,k)+V(-.02,.0,.045)*np.sin(PI*k); p.h('R',a,(-1,lerp(-.62,-.75,k),-.02),lerp(66,80,k),lerp(4,10,k),lerp(0,-8,k))
    b=lerp((.120,1.00,.235),(.050,1.215,.245),k); p.h('L',b,(1,-.6,-.05),lerp(20,66,k),lerp(10,6,k)); p.lid=1. if tip>.45 or abs(t-.10)<.018 else 0.; return level(p,26*tip)
@clip(4.5)
def drink(t): p=Pose(); p.r['spine']=E(1,0,.5*S(t)); breathe(p,t,1,.6); return _drink(t,p)
@clip(4.5)
def drink_sit(t):
    p=Pose(); sitpose(p); breathe(p,t,1,.6); return _drink(t,p)
@clip(4.)
def bow(t):   # 叉手/作揖
    k=keys(t,(0,0),(.05,0),(.36,1),(.56,1),(.90,0)); u=keys(t,(0,0),(.20,1),(.76,1),(.95,0)); p=Pose(); p.hips=V(0,.86,-.10*k); p.r['hips']=E(20*k);p.r['spine']=E(16*k);p.r['chest']=E(12*k);p.r['neck']=E(6*k);p.r['head']=E(10*k)
    p.foot={s:(V(m*.088,.075,-.012),0,0) for s,m in (('L',1),('R',-1))}; b=breathe(p,t,1,.5*(1-k))
    p.h('L',lerp((.060,1.035,.215),(.040,1.185,.315),u),(.95,-.35,0),lerp(18,8,u),20,-6*0); p.h('R',lerp((-.058,1.022,.235),(-.034,1.172,.330),u),(-.95,-.35,0),lerp(18,8,u),20); p.lid=1. if k>.7 else 0.; return p
@clip(4.)
def point(t):
    k=1.; p=Pose(); w=S(t); p.r['hips']=E(0,-6,.6*w); p.r['spine']=E(-2,-7,-.8*w); p.r['chest']=E(-3,-8); p.r['head']=E(-7+1.2*S(t,1,.2),-6+2*w); b=breathe(p,t)
    p.h('R',(-.200,1.350+.010*b,.420+.004*w),(-.6,-1,-.1),35+3*w,-8); p.h('L',(.070,1.03+.004*b,.215),(.85,-.55,-.15),18,18); blink(p,t,.45); return p
@clip(8.)
def recite(t):   # slow, swelling gestures
    p=Pose(); a=keys(t,(0,0),(.22,1),(.36,.85),(.50,.15),(.60,.1),(.80,1),(.90,.7)); l=keys(t,(0,0),(.45,0),(.72,1),(.85,.9)); sw=S(t,1,.05)
    p.hips=V(.018*sw,.856,.012*S(t,1,.3)); p.r['hips']=E(0,5*sw,1.6*sw); p.r['spine']=E(-3*a,5*sw,-1.8*sw); p.r['chest']=E(-6*a,4*sw); p.r['head']=E(-11*a+5*(1-a),7*S(t,1,.15),3*sw); breathe(p,t,3,.6)
    p.h('R',lerp((-.10,1.03,.225),(-.375,1.36,.20),a)+V(-.03,.05,.09)*np.sin(PI*a),(-.8,-.8,-.25),lerp(20,75,a),lerp(18,-12,a)); p.h('L',lerp((.075,1.02,.215),(.345,1.22,.21),l)+V(.0,.03,.08)*np.sin(PI*l),(.8,-.8,-.25),lerp(20,70,l),lerp(18,-6,l)); p.lid=1. if .23<t<.33 or abs(t-.55)<.012 or .80<t<.87 else 0.; return p
@clip(4.)
def write(t):
    p=Pose(); sitpose(p,13); p.r['head']=E(17+1.5*S(t),-4+3*S(t,1,.2)); p.r['neck']=E(6); breathe(p,t,1,.5)
    y=keys(t,(0,0),(.08,-1),(.24,-1),(.30,0),(.36,-1),(.52,-1),(.58,0),(.64,-1),(.80,-1),(.88,0)); x=.022*S(t,3)+.012*S(t,5,.2)-.0; z=lerp(.04,-.055,keys(t,(0,0),(.82,1)))
    p.h('R',(-.050+x,1.055+.018*(1+y),.300+z),(-1,-.20,-.2),42,6); p.h('L',(.150,1.0,.285),(1,-.35,-.4),4,12); blink(p,t,.30,.60); return p
@clip(6.)
def play(t):   # 抚琴
    p=Pose(); sitpose(p,8); w=S(t); p.r['spine']=p.r['spine']@E(0,3*w,-1.8*w); p.r['head']=E(10+3*S(t,1,.2),-6*S(t,1,.1),2*w); breathe(p,t,2,.5)
    pl=np.clip(S(t,6),0,1)**2; p.h('R',(-.155+.030*S(t,2),1.010+.022*pl,.300+.018*S(t,6,.2)),(-1,-.25,-.2),2,12+18*np.clip(S(t,6,.12),0,1)); p.h('L',(.165+.070*S(t,1,.1)+.012*S(t,4),1.005+.016*np.clip(S(t,2,.3),0,1),.295),(1,-.25,-.2),2,14+5*S(t,4)); p.lid=1. if .40<t<.56 or abs(t-.08)<.012 else 0.; return p
def liebase(p):
    p.hips=V(0,.115,0); p.r['hips']=E(-90); p.r['spine']=E(4);p.r['chest']=E(4); p.grav=0.
@clip(6.)
def lie(t):   # on the back, one hand behind the head, one knee up, watching the sky
    p=Pose(); liebase(p); w=S(t); p.r['spine']=E(5);p.r['chest']=E(6-1.2*w); p.r['neck']=E(12);p.r['head']=E(8+.8*w,6*S(t,1,.2)); p.hairpin=1
    X=V(0,0,0); p.foot={'L':(V(.10,.07,.50),0,0),'R':(V(-.10,.06,.77),-80,0)}; p.knee={'L':V(.25,1,0),'R':V(-.1,1,.0)}; p.legsfk={'L':E(-4),'R':E(-72,-14)}
    p.h('R',(-.075,1.50,-.115),(-1,.5,-.55),80,-25); p.h('L',(.055,1.03,.155+.006*w),(1,-.35,.05),20,18); p.sk=dict(F=(E(-10),E(40+1*w)),B=(E(4),E(2)),L=(E(-6,0,9),E(16,0,14)),R=(E(4,0,-7),E(14,0,-12))); blink(p,t,.25,.55,.86,w=.018); return p
@clip(5.)
def sleep(t):  # on the right side, knees drawn, cheek on hand
    p=Pose(); w=S(t); p.hips=V(0,.155,0); p.grav=0.; p.hairpin=1; p.r['hips']=E(0,0,0); 
    Rb=E(-90)@E(0,-78); p.r['hips']=Rb; p.r['spine']=E(12);p.r['chest']=E(10-1.6*w); p.r['neck']=E(10,0,-9); p.r['head']=E(10+.6*w,0,-7); p.lid=1.
    # feet in world: body axis = +(-Z) for head ; forward of body → -x or +x
    fwd=Rb@V(0,0,1); dn=Rb@V(0,-1,0); hp=p.hips; p.foot={'L':(hp+dn*.50+fwd*.10+V(0,.03,0),0,0),'R':(hp+dn*.52+fwd*.04+V(0,-.085,0),0,0)}; p.knee={'L':fwd,'R':fwd}; p.legsfk={'L':Rb@E(20),'R':Rb@E(20)}
    p.h('R',(-.050,1.375,.165),(-.3,-1,.5),70,0); p.h('L',(-.03,1.09,.20),(1,-.6,.2),20,20); p.sk=dict(F=(E(-46),E(18)),B=(E(-20),E(24)),L=(E(-30,0,-3),E(22,0,-30)),R=(E(-30),E(22,0,-8))); return p
@clip(1.5)
def cheer(t):
    p=Pose(); j=max(0,S(t)); c=max(0,-S(t)); p.hips=V(0,.855-.05*c+.055*j,0); p.r['chest']=E(-7+4*c);p.r['spine']=E(-3+5*c);p.r['head']=E(-9+5*c,0,5*S(t,1,.25))
    p.foot={s:(V(m*.10,.075+.050*j,-.012),16*j,0) for s,m in (('L',1),('R',-1))}
    for sd,m in (('L',1),('R',-1)): p.h(sd,(m*(.27+.02*S(t,2)),1.56+.05*S(t,1,.02),.10),(m*1,-.2,-.35),80,-10+12*S(t,2))
    p.lid=1. if .05<t<.45 else 0; return p
@clip(6.)
def sad(t):
    p=Pose(); w=S(t); p.hips=V(.004*w,.853,-.01); p.r['hips']=E(3,0,.8*w);p.r['spine']=E(7);p.r['chest']=E(8);p.r['neck']=E(10);p.r['head']=E(15+2*w,4*S(t,1,.2),-3); breathe(p,t,2,1.2)
    p.h('L',(.150,.850,.13),(.7,-.3,-.7),8,16); p.h('R',(-.160,.835,.12),(-.7,-.3,-.7),8,16); p.lid=1. if .28<t<.46 or .8<t<.83 else 0.; return p
import anims_act
import anims_pipa
