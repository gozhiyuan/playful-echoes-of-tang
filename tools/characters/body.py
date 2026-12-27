"""Human construction kit: skeleton, weights, head, face painting, robe / sleeve / hair / accessory builders."""
from core import *
PI=np.pi
# ---------- skeleton (rest rotations identity, metres, facing +Z, character-left = +X)
AD,FD=np.radians(42),np.radians(56); UA,FA=.232,.222
SH=np.array([.150,1.258,-.004]); u0=np.array([np.sin(AD),-np.cos(AD),0]); f0=np.array([np.sin(FD),-np.cos(FD),0]); EL=SH+UA*u0; WR=EL+FA*f0
def _mir(p): return (-p[0],p[1],p[2])
SKEL=[('hips',None,(0,.86,0)),('spine','hips',(0,.98,0)),('chest','spine',(0,1.12,0)),('neck','chest',(0,1.325,-.005)),('head','neck',(0,1.395,0)),
 ('lids','head',(0,1.488,.085)),('beard','head',(0,1.405,.075)),('hair','head',(0,1.55,-.10)),('hair2','hair',(0,1.30,-.13)),
 ('upperarm_L','chest',tuple(SH)),('forearm_L','upperarm_L',tuple(EL)),('hand_L','forearm_L',tuple(WR)),('sleeve_L','forearm_L',tuple(EL+f0*.17)),
 ('upperarm_R','chest',_mir(SH)),('forearm_R','upperarm_R',_mir(EL)),('hand_R','forearm_R',_mir(WR)),('sleeve_R','forearm_R',_mir(EL+f0*.17)),
 ('thigh_L','hips',(.082,.82,0)),('shin_L','thigh_L',(.086,.45,.006)),('foot_L','shin_L',(.088,.075,-.012)),
 ('thigh_R','hips',(-.082,.82,0)),('shin_R','thigh_R',(-.086,.45,.006)),('foot_R','shin_R',(-.088,.075,-.012))]
for d,(x,z) in dict(F=(0,1),B=(0,-1),L=(1,0),R=(-1,0)).items(): SKEL+=[(f'skirt_{d}','hips',(x*.09,.87,z*.07)),(f'skirt2_{d}',f'skirt_{d}',(x*.17,.46,z*.15))]
BONES=[b[0] for b in SKEL]; JP={b:np.array(p,float) for b,_,p in SKEL}

def wbody(P,arm=.4,legs=0.):
    """weights of anything draped on the trunk"""
    x,y,z=P[:,0],P[:,1],P[:,2]; W={}
    n=ss(1.30,1.345,y); c=ss(1.02,1.16,y)*(1-n); hp=1-ss(.90,1.03,y); sp=np.clip(1-n-c-hp,0,1)
    a=np.arctan2(x,z); s1=ss(.90,.72,y); s2=ss(.58,.36,y)*s1
    sh=arm*ss(.115,.175,np.abs(x))*ss(1.12,1.22,y)
    W['neck']=n*(1-sh);W['spine']=sp*(1-sh);W['chest']=c*(1-sh)
    W['upperarm_L']=sh*(x>0);W['upperarm_R']=sh*(x<0); W['hips']=hp*(1-s1)*(1-sh)
    for d,w in dict(F=np.maximum(np.cos(a),0)**2,B=np.maximum(-np.cos(a),0)**2,L=np.maximum(np.sin(a),0)**2,R=np.maximum(-np.sin(a),0)**2).items():
        W[f'skirt_{d}']=hp*w*(s1-s2)*(1-sh); W[f'skirt2_{d}']=hp*w*s2*(1-sh)
    return W

# ---------- atlas
RECT=dict(face=(0,0,256,256),white=(260,4,60,60),skin=(260,68,60,60),hair=(324,4,60,124),lids=(388,4,120,52),extra=(388,60,120,68),sleeve=(260,132,120,120),legs=(388,132,56,120),trim=(448,132,60,56),cloth2=(448,192,60,60),robe=(0,260,512,252))
def uv(name,u,v,pad=1.5):
    x,y,w,h=RECT[name]; u=np.clip(u,0,1);v=np.clip(v,0,1)
    if name in('hair','white','trim','cloth2','extra'): u=.08+.84*u;v=.06+.88*v
    return np.stack([(x+pad+u*(w-2*pad))/512,(y+pad+v*(h-2*pad))/512],-1)
def faceuv(x,y): return np.stack([np.clip((x+.128)*1000,1,255)/512,np.clip((1.631-y)*1000,1,255)/512],-1)

# ---------- head
HC=np.array([0,1.515,0.])
def head_pt(az,th,p,inflate=0.):
    """az 0=front, th 0=crown"""
    sx,cx,sz=np.sin(th)*np.sin(az),np.cos(th),np.sin(th)*np.cos(az)
    s=np.clip(-cx,0,1); jw=p.get('jaw',.26); full=p.get('cheek',1.)
    w=.101*(1-jw*s**1.7)*p.get('fw',1.); x=w*np.sign(sx)*np.abs(sx)**.94; y=HC[1]+.133*cx*p.get('fh',1.)
    fr=ss(-.2,.6,sz); z=(.106-.012*fr)*np.sign(sz)*np.abs(sz)**(.93)+.016*s**1.5*fr -.03*s**2*(1-fr)
    g=lambda cx_,cy,rx,ry:np.exp(-((np.abs(x)-cx_)/rx)**2-((y-cy)/ry)**2)
    f=ss(.15,.7,sz)
    ck=g(.05,1.452,.028,.024)*f*full; z=z+.006*ck; x=x+np.sign(x)*.004*ck
    ns=p.get('nose',1.); wn=.0072+.0045*ss(1.485,1.455,y)
    z=z+f*ns*(.0185*np.exp(-(x/wn)**2)*ss(1.515,1.457,y)**1.25*ss(1.4405,1.4525,y) + .0045*g(.0105,1.4515,.0055,.006))
    z=z-f*.0065*g(.037,1.490,.020,.013)+f*.0035*g(.041,1.486,.013,.009)+f*.003*g(.04,1.513,.028,.008)
    z=z+f*(.0050*g(0,1.4265,.017,.0045)+.0045*g(0,1.4185,.014,.0045)-.0032*g(0,1.4095,.02,.005)+.0065*g(0,1.396,.022,.010)) -f*.0025*g(.022,1.4225,.006,.006)
    P=np.stack([x,y,z],-1)
    if np.ndim(inflate) or inflate: P=P+nrm(np.stack([sx/.101,cx/.133,sz/.1],-1))*np.asarray(inflate)[...,None]
    return P
def fgrid(fn,a,b,e=2e-3):
    """evaluate fn(a,b) on the grid + analytic-ish normals (a along columns, b along rows)"""
    A,B=np.meshgrid(a,b); P=fn(A,B); da=fn(A+e,B)-fn(A-e,B); db=fn(A,B+e)-fn(A,B-e); N=nrm(np.cross(db,da)); G=gridnormals(P,False); d=(N*G).sum(-1); G=G*np.sign(np.median(d)); bad=((N*G).sum(-1)<.35)&(L(G)>.5); N[bad]=G[bad]; return P,N,A,B

class Ctx:
    def __init__(s,spec):
        s.p=spec; s.m=Mesh(BONES); s.atlas=np.ones((512,512,3))*hexc(spec.get('robe','#cccccc')); s.hk=spec.get('headk',1.13)
        s.face_paint=[]
    def put(s,name,a):
        x,y,w,h=RECT[name]
        if a.shape[:2]!=(h,w): a=np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('u1')).resize((w,h),Image.BOX if a.shape[1]>w else Image.BICUBIC))/255.
        s.atlas[y:y+h,x:x+w]=a
    def htf(s,P):  # head-group transform (big heads for children)
        P=np.array(P,float); return JP['head']+np.array([0,-.004,0])+(P-JP['head']-np.array([0,-.004,0]))*s.hk if s.hk!=1 else P
    # ---- generic adders
    def sdf(s,f,lo,hi,vox,tris,col,W,sw='white',head=False,ne=.0015):
        V,F,N=sculpt(f,lo,hi,vox,tris,ne=ne); lo=V.min(0);hi=V.max(0); q=(V-lo)/np.maximum(hi-lo,1e-6)
        a=np.arctan2(N[:,0],N[:,2])/PI; U=uv(sw,.5+.5*np.sin(a*PI)*.95 if sw!='hair' else np.abs(np.modf(a*1.5+10)[0]*2-1),1-q[:,1])
        C=col(V,N) if callable(col) else np.broadcast_to(lin(hexc(col)),V.shape)
        w=W(V) if callable(W) else W
        s.m.add(s.htf(V) if head else V,N,F,U,C,w)
    def tube(s,pts,col,W,nr=8,ns=None,sw='white',head=False,flat=None,caps=True,groove=0.,ao=None):
        """pts rows (x,y,z,ra[,rb]) ; ra= across (side axis), rb = other. flat = side axis vector"""
        pts=np.asarray(pts,float); ns=ns or (len(pts)-1)*3+1; Q=catmull(pts,np.linspace(0,1,ns)) if len(pts)>2 else pts[0]+(pts[1]-pts[0])*np.linspace(0,1,ns)[:,None]
        c=Q[:,:3];ra=np.maximum(Q[:,3],1e-4);rb=np.maximum(Q[:,4],1e-4) if Q.shape[1]>4 else ra
        T=nrm(np.gradient(c,axis=0)); sd=np.asarray(flat if flat is not None else [1,0,0],float); A=nrm(sd-T*(T@sd)[:,None]); B=np.cross(T,A)
        an=np.linspace(0,2*PI,nr+1); g=1+groove*np.cos(an*max(3,nr//3))
        P=c[:,None]+A[:,None]*(ra[:,None]*np.cos(an)*g)[...,None]+B[:,None]*(rb[:,None]*np.sin(an)*g)[...,None]
        if caps: P=np.concatenate([np.repeat(c[:1,None],nr+1,1),P,np.repeat(c[-1:,None],nr+1,1)])
        N=gridnormals(P,True)
        if caps: N[0]=-T[0];N[-1]=T[-1]; N[1]=nrm(N[1]);
        v=np.linspace(0,1,len(P))[:,None]*np.ones(nr+1); u=np.abs(np.linspace(-1,1,nr+1))[None]*np.ones((len(P),1))
        # orientation check
        ctr=np.concatenate([c[:1],c,c[-1:]]) if caps else c
        k=len(P)//2; fl=((P[k]-ctr[k])*N[k]).sum()<0
        C=lin(hexc(col)) if not callable(col) else col(P.reshape(-1,3),v.reshape(-1)).reshape(P.shape)
        PP=P.reshape(-1,3); w=W(PP) if callable(W) else W; w=s.m.w(len(PP),w)
        s.m.grid(s.htf(P) if head else P,uv(sw,u,v),C,w,flip=fl,N=N)
    def ribbon(s,pts,side,width,col,W,ns=16,sw='white',head=False,wave=0,thick=0):
        pts=np.asarray(pts,float); t=np.linspace(0,1,ns); Q=catmull(pts,t); T=nrm(np.gradient(Q,axis=0)); sd=np.asarray(side,float)
        sd=np.broadcast_to(sd,Q.shape); A=nrm(sd-T*(T*sd).sum(1,keepdims=True)); wd=np.interp(t,np.linspace(0,1,len(np.atleast_1d(width))),np.atleast_1d(width)) if np.ndim(width) else np.full(ns,width)
        B=np.cross(T,A); e=np.array([-1,-.33,.33,1])
        P=Q[:,None]+A[:,None]*(wd[:,None]*e/2)[...,None]+B[:,None]*((np.sin(t*9)[:,None]*wave*np.array([1,-.5,.5,-1])))[...,None]
        C=lin(hexc(col)) if not callable(col) else col(P.reshape(-1,3),np.repeat(t,4)).reshape(P.shape)
        PP=P.reshape(-1,3); w=s.m.w(len(PP),W(PP) if callable(W) else W)
        u=np.broadcast_to((e+1)/2,P.shape[:2]); s.m.grid(s.htf(P) if head else P,uv(sw,u,np.repeat(t[:,None],4,1)),C,w)

# ================= HEAD =================
def add_head(c):
    p=c.p.get('head',{}); U=np.linspace(-1,1,37); az=PI*(.21*U+.79*U**3)
    ys=np.concatenate([[1.625,1.59,1.555,1.525,1.506,1.496,1.486,1.476,1.467,1.460,1.4545,1.449,1.4435,1.437,1.431,1.4265,1.422,1.417,1.411,1.404,1.396,1.388]]); th=np.arccos(np.clip((ys-HC[1])/.133/p.get('fh',1.),-.999,.999)); th=np.concatenate([[1e-3],th,[PI-.12,PI-1e-3]])
    fn=lambda a,t:head_pt(a,t,p); P,N,A,T=fgrid(fn,az,th)
    if c.p.get('hair_style')!='bald': P=P-N*(.010*ss(.002,.018,P[...,1]-hairline(A,c.p)))[...,None]
    Ae=np.clip(A,-PI/2,PI/2); x=fn(Ae,T)[...,0]; uvv=faceuv(x,P[...,1])
    y=P[...,1]; ao=1-.38*ss(1.40,1.375,y)*1-.10*ss(1.2,2.6,np.abs(A))
    if c.p.get('hair_style')!='bald':
        K_=(np.abs(A)>1.95)&(y>1.43)|(y>1.612); keep=~(K_[:-1,:-1]&K_[1:,1:]&K_[1:,:-1])
    else: keep=None
    c.m.grid(c.htf(P),uvv,ao[...,None]*np.array([1,.97,.95])**(1),'head',N=N,keep=keep)
    # neck
    skin=lin(hexc(c.p['skin']))
    c.tube([(0,1.27,-.012,.05,.048),(0,1.33,-.008,.044,.043),(0,1.375,-.006,.043,.043),(0,1.43,-.012,.047,.05)],lambda P,v:np.outer(.52+.3*ss(1.38,1.31,P[:,1]),skin)*np.array([1,.93,.9]),lambda P:dict(neck=1-ss(1.35,1.40,P[:,1]),head=ss(1.35,1.40,P[:,1])),nr=14,ns=6,caps=False)
    # ears
    if c.p.get('ears',True):
        for s in (1,-1):
            f=lambda P,s=s:smax(smin(ell(P,(s*.1005,1.478,-.008),(.0095,.0255,.0165),rot('y',s*-14)),ell(P,(s*.100,1.455,-.002),(.008,.010,.009)),.008),-ell(P,(s*.117,1.482,.002),(.010,.018,.010)),.006)
            c.sdf(f,(-.13 if s<0 else .07,1.43,-.05),(-.07 if s<0 else .13,1.52,.03),.0035,150,lambda V,N:skin*np.array([1.,.88,.84])*(0.75+.25*ss(-.3,.6,N[:,2]))[:,None],'head',head=True)
    # lids
    for s in (1,-1):
        n=9; xs=np.linspace(.013,.069,n); ys2=np.linspace(1.5045,1.469,6); X,Y=np.meshgrid(xs,ys2)
        th_=np.arccos((Y-HC[1])/.133/p.get('fh',1.)); 
        lo=np.zeros_like(X);hi=np.full_like(X,1.5)
        for _ in range(26):
            mid=(lo+hi)/2; xx=head_pt(mid,th_,p)[...,0]; lo=np.where(xx<X,mid,lo);hi=np.where(xx<X,hi,mid)
        q=lambda a,b:head_pt(a,b,p); a=(lo+hi)/2; e=2e-3
        N=nrm(np.cross(q(a,th_+e)-q(a,th_-e),q(a+e,th_)-q(a-e,th_))); P=q(a,th_)
        edge=(np.abs(np.linspace(-1,1,n))[None]**6+np.abs(np.linspace(-1,1,6))[:,None]**6)
        P=P+N*(.0022-.0030*np.clip(edge,0,1))[...,None]; P[...,0]*=s;N[...,0]*=s
        U=uv('lids',(P[...,0]+.075)/.15,(1.512-P[...,1])/.052,0)
        P=c.htf(P); P[...,2]-=.035*1.0   # hidden inside the skull at rest; clips move the 'lids' bone +z .035 to close the eyes
        c.m.grid(P,U,np.array([1,1,1.]),'lids',N=N*s,flip=s<0)

def paint_face(c):
    """1024px supersampled mural-style face; +x is image right"""
    p=c.p; q=p.get('head',{}); skin=hexc(p['skin']); K=4000.
    mp=lambda v:((v[0]+.128)*K,(1.631-v[1])*K); C=Canvas(1024,1024,skin,mp); X=C.X/K-.128; Y=1.631-C.Y/K
    dark=hexc(p.get('hair','#1d1a1e')); warm=mix(skin,'#c8674a',.5); age=p.get('age',0); fem=p.get('fem',0); kid=p.get('kid',0)
    g=lambda cx,cy,rx,ry:np.exp(-((X-cx)/rx)**2-((Y-cy)/ry)**2)
    # broad tones
    C.comp(.30*ss(.055,.098,np.abs(X)),warm); C.comp(.35*ss(1.415,1.385,Y),warm); C.comp(.18*ss(1.55,1.62,Y),mix(skin,'#fff3df',.6))
    bl=p.get('blush',.34); 
    for s in (1,-1): C.comp(bl*np.exp(-(((X-s*.056)/.022)**2+((Y-1.455)/.016)**2)**1.3),p.get('blushc','#e0705a'))
    C.comp(.20*g(0,1.458,.010,.010),'#dc7258'); C.comp(.22*g(0,1.4475,.013,.0035),'#8f4a38')
    for s in (1,-1):
        C.comp(.26*np.exp(-(((X-s*.030)/.013)**2+((Y-1.503)/.011)**2)),mix(skin,'#a5583f',.6)) # socket
        C.comp(.13*g(s*.044,1.4995,.024,.006),mix(skin,'#a5503f',.8)) # lid tone
        C.comp(.16*g(s*.041,1.474,.020,.0045),mix(skin,'#a5583f',.8))
    # nose : one confident line on one side + nostrils
    C.comp(.42*C.stroke([(.0105,1.499),(.0068,1.480),(.0075,1.464),(.0105,1.457)],2,3,7,blur=2.5),'#a3563f')
    for s in (1,-1): C.comp(.75*C.stroke([(s*.0030,1.4475),(s*.0065,1.4492),(s*.0095,1.4475)],3,3,8,blur=1.5),'#6e3327'); C.comp(.4*C.stroke([(s*.0125,1.4555),(s*.0148,1.4515),(s*.012,1.4475)],2,2,6,blur=1.4),'#9b4f3b')
    # eyes
    eh=p.get('eyeh',.0078)*1.0; ew=p.get('eyew',1.); tl=p.get('tilt',.0035); ic=p.get('iris','#3a2216'); lids_only=C.a.copy(); ln=hexc(p.get('lash','#1a1214'))
    def eye(s):
        E=lambda pts:[(s*(.0415+(x-.0415)*ew),1.4865+y) for x,y in pts]
        up=[(.0195,-.0030),(.0245,.0022+eh*.28),(.0325,eh*.92),(.0415,eh*1.06),(.0515,eh*.86+tl*.35),(.0595,eh*.38+tl*.8),(.0650,tl*.95)]
        lo=[(.0195,-.0030),(.0265,-eh*.42-.001),(.036,-eh*.70),(.046,-eh*.72),(.0555,-eh*.40+tl*.35),(.0635,tl*.8)]
        t=np.linspace(0,1,50); poly=np.vstack([catmull(E(up),t),catmull(E(lo),t)[::-1]]); M=C.poly(poly,1.2)
        C.comp(M,'#f7f0e4'); C.comp(M*.45*ss(1.4865+eh*.2,1.4865+eh*1.1,Y),'#8d7f86')
        r=p.get('irisr',.0096); cx,cy=s*(.0415+(.0417-.0415)*ew)+p.get('gaze',0),1.4865+eh*.26; R=np.hypot(X-cx,Y-cy); I=M*np.clip((r-R)*K/1.6+.5,0,1)
        C.comp(I,mix(ic,'#120b0a',.45)); C.comp(I*.75*np.clip(1-R/(r*.92),0,1)**.4*ss(cy+r*.3,cy-r*.8,Y),mix(ic,'#b06a35',.45)); C.comp(I*np.clip((r*.46-R)*K/2+.5,0,1),'#0c0808')
        for dx,dy,rr,a in ((-.0028,.0030,.0021,1.),(.0028,-.0030,.0011,.6)): C.comp(M*a*np.clip((rr-np.hypot(X-cx-dx,Y-cy-dy))*K/2+.5,0,1),'#ffffff')
        C.comp(.55*C.stroke(E(lo[1:]),1.5,4,3,blur=1.3),mix(ln,skin,.35))
        C.comp(C.stroke(E(up+[(.0675,.0012+tl*1.15)]),5,2.5,13 if fem or kid else 11,blur=1.),ln)
        if fem or kid: C.comp(.9*C.stroke(E([(.0600,eh*.40+tl*.8),(.0665,.0046+tl*1.3),(.0705,.0080+tl*1.5)]),5,1,6,blur=1.),ln)
        C.comp(.50*C.stroke(E([(x,y+.0036+.0010*np.sin(i)) for i,(x,y) in enumerate(up[1:6])]),1.5,1.5,4,blur=1.4),mix(ln,'#8d4a36',.5))
    base_noeye=C.a.copy()
    for s in (1,-1): eye(s)
    # brows
    bc=p.get('brow',mix(dark,skin,.12)); by=p.get('browy',1.5145); bw=p.get('broww',11); ba=p.get('browarch',.004); bt=p.get('browtilt',.003)
    def brows():
        for s in (1,-1):
            pts=[(s*.0190,by+p.get('browin',0)),(s*.032,by+ba*.55+bt*.35),(s*.047,by+ba+bt*.8),(s*.0665,by-.001+bt)] 
            C.comp(.92*C.stroke(pts,bw*.75,1.5,bw,blur=1.6),bc)
            rs=np.random.default_rng(3)
            if not fem:
                for i in range(12):
                    t=rs.uniform(.02,.8); a=catmull(pts,[t])[0]; d=.0035*rs.uniform(.6,1.2); C.comp(.7*C.stroke([(a[0],a[1]-.0012),(a[0]+s*d*.9,a[1]+d*.55)],3,.6,blur=.8),bc)
    # mouth
    lip=hexc(p.get('lip','#b9503f')); mw=p.get('mouthw',.0175); sm=p.get('smile',.0022); my=1.4222
    def mouth():
        t=np.linspace(0,1,30); up=catmull([(-mw,my+sm),(-mw*.5,my+.0030),(-mw*.16,my+.0052),(0,my+.0042),(mw*.16,my+.0052),(mw*.5,my+.0030),(mw,my+sm)],t); dn=catmull([(-mw,my+sm),(-mw*.45,my-.0042),(0,my-.0062),(mw*.45,my-.0042),(mw,my+sm)],t)
        C.comp((.95 if fem else .62)*C.poly(np.vstack([up,dn[::-1]]),2.2),lip); C.comp(.35*g(0,my-.0032,.006,.0013),'#ffd9c8')
        C.comp(.88*C.stroke([(-mw*1.06,my+sm*1.25),(-mw*.5,my-.0004),(0,my+.0006),(mw*.5,my-.0004),(mw*1.06,my+sm*1.25)],4,4,6,blur=1.),mix(lip,'#45160f',.72))
        C.comp(.28*C.stroke([(-.007,1.4105),(0,1.4094),(.007,1.4105)],2,2,7,blur=2.5),'#9b4f3b')
    # age
    def ages():
        a=age
        if a<=0: return
        w=mix(skin,'#7c4030',.75)
        for s in (1,-1):
            C.comp(.62*a*C.stroke([(s*.0165,1.4545),(s*.0245,1.443),(s*.0285,1.430)],2,1,6,blur=1.8),w)
            C.comp(.6*a*C.stroke([(s*.024,1.4765),(s*.035,1.4715),(s*.047,1.4728)],1.5,1,5,blur=1.6),w)
            for i in range(3): C.comp(.6*a*C.stroke([(s*.0685,1.4890+i*.0025-.003),(s*.0775,1.4925+(i-1)*.0062-.002)],3,1,blur=1.2),w)
        for i in range(3): C.comp(.5*a*C.stroke([(-.034+.004*i,1.541+i*.0105),(-.012,1.5435+i*.0105),(.012,1.5425+i*.0105),(.034-.004*i,1.5415+i*.0105)],1.5,1.5,5,blur=1.6),w)
    def overlay():
        if p.get('stub'): 
            m=np.clip(ss(1.440,1.415,Y)*ss(.080,.055,np.abs(X))+ss(1.445,1.437,Y)*ss(1.427,1.431,Y)*ss(.03,.018,np.abs(X)),0,1)*(1-.85*g(0,1.421,.018,.007)); C.comp(m*p['stub'],dark)
        if p.get('stache'):   # painted moustache
            for s in (1,-1):
                for i in range(9): C.comp(.75*C.stroke([(s*(.0012+.0016*i),1.4415-.0004*i),(s*(.010+.0018*i),1.4365-.0004*i),(s*(.019+.0013*i),1.4315-.0008*i)],3,1,5,blur=.9),bc)
        if p.get('huadian'):
            hc=p['huadian']; 
            for ang in (-40,0,40): 
                d=np.array([np.sin(np.radians(ang)),np.cos(np.radians(ang))]); C.comp(C.stroke([np.array([0,1.532])+d*.0015,np.array([0,1.532])+d*.0095],3,2,12,blur=.8),hc)
            C.comp(np.clip((.0018-np.hypot(X,Y-1.5305))*K/2+.5,0,1),hc)
            for s in (1,-1): C.comp(np.clip((.0013-np.hypot(X-s*.029,Y-1.4215))*K/2+.5,0,1)*.85,hc)
        if p.get('hairpaint',True) and p.get('hair_style')!='bald':
            hb=1.590+p.get('hairline',0); m=np.zeros_like(X)
            rs=np.random.default_rng(5)
            yb=hairline(np.arcsin(np.clip(X/.1,-1,1)),p); C.comp(.6*ss(-.004,.004,Y-yb),dark)
            for i in range(70):
                x0=rs.uniform(-.095,.095); y0=hairline(np.arcsin(x0/.1),p); C.comp(.55*C.stroke([(x0,y0+.004),(x0*1.03,y0-rs.uniform(.002,.008))],5,.8,blur=1.),dark)
    brows();mouth();ages();overlay(); full=C.a
    # closed eyes
    C.a=base_noeye.copy()
    for s in (1,-1):
        E=[(s*x,1.4865+y) for x,y in ((.0205,-.0028),(.030,-.0060),(.0415,-.0072),(.053,-.0052),(.0635,-.0002+tl*.4),(.0685,.0018+tl*.5))]
        C.comp(C.stroke(E,4,2.5,12,blur=1.),ln)
        C.comp(.4*C.stroke([(x,y+.0085-.002*abs(i-2)) for i,(x,y) in enumerate(E[1:5])],1,1,4,blur=1.5),mix(ln,'#8d4a36',.5))
        if fem or kid:
            for x in (.047,.055,.062): C.comp(.8*C.stroke([(s*x,1.4865-.0062+.15*(x-.0415)),(s*(x+.0035),1.4865-.0098+.25*(x-.0415))],4,1,blur=1.),ln)
    ages(); closed=C.a
    gr=noise2(1024,1024,(9,9),3,3)[...,None]; full=full*(1+.012*gr)
    c.put('face',full); x0,x1=int((-.075+.128)*K),int((.075+.128)*K); y0,y1=int((1.631-1.512)*K),int((1.631-1.460)*K)
    c.put('lids',closed[y0:y1,x0:x1])
    # hair + swatches
    hh=np.ones((124,60,3))*dark; n=noise2(124,60,(40,1.1),11,3)[...,None]; hh=hh*(1+.22*n)+.035*np.clip(n,0,3)+.03*np.exp(-((np.linspace(0,1,124)-.35)/.09)**2)[:,None,None]*hexc('#aab4d8')*(1+n)
    c.put('hair',hh); c.put('white',np.clip(.955+.03*noise2(60,60,(5,5),4)[...,None],0,1)*np.ones(3)); c.put('skin',np.ones((60,60,3))*skin)

def hairline(az,p):
    """hair boundary height y as a function of azimuth"""
    a=np.abs(az); hl=p.get('hairline',0.); wp=p.get('widow',.0)
    y=np.interp(a,[0,.35,.75,1.02,1.16,1.30,1.62,1.85,2.3,3.2],np.array([1.588+hl-wp,1.590+hl,1.580+hl*.8,1.545+hl*.4,1.512,1.503,1.510,1.462,1.415,1.405]))
    return y
# ================= HAIR =================
def add_haircap(c,flare=0.,edge=.0030,hat=None,thick=.016,fringe=None,volume=(1,1,1),low=None,groove=.0022,pole=None):
    p=c.p; q=p.get('head',{}); n=41; az=np.linspace(-PI,PI,n); m=10
    yb=hairline(az,p) if low is None else low(az)
    thb=np.arccos(np.clip((yb-HC[1])/.133/q.get('fh',1.),-.985,.985)); t=1-(1-np.linspace(0,1,m))**1.35
    def fn(a,s):
        tb=np.interp(a,az,thb,period=2*PI); th=np.maximum(tb*s,1e-3); th_=th
        infl=thick*(1-np.clip(s,0,1)**7)+edge+flare*np.clip(s,0,1)**2*ss(.5,1.1,np.abs(a))
        gr=groove*np.sin(a*19+2*np.sin(3*a))*ss(.15,.5,s)*ss(1.02,.7,s)
        P=head_pt(a,th,q,infl+gr); d=P-HC; k=ss(1,.6,s)[...,None]; return HC+d*(1+(np.asarray(volume)-1)*k)
    P,N,A,T=fgrid(fn,az,t); P=np.where(True,P,P)
    c.m.grid(c.htf(P),uv('hair',np.abs(np.modf(A/PI*3+10)[0]*2-1),T),(1-.25*T**6)[...,None]*np.ones(3),'head',wrap=True,N=N,keep=(None if hat is None else (P[1:,1:,1]<hat)))
def hw(P): # long hair weights
    y=P[:,1]; a=ss(1.56,1.40,y); b=ss(1.36,1.16,y); return dict(head=1-a,hair=a*(1-b),hair2=a*b)
def add_longhair(c,length=.42,width=.085,top=1.56,z=-.115,spread=1.15,thick=.022,tip=.25,x=0):
    L_=length; f=[(x,top+.03,z+.05,width*.55,thick*.6),(x,top-.04,z-.005,width*.95,thick*1.2),(x,top-.18,z+.002,width*.85,thick),(x,top-.18-L_*.35,z-.022,width*spread,thick*.9),(x,top-.18-L_*.7,z-.034,width*spread*.8,thick*.7),(x,top-.18-L_,z-.03,width*tip,thick*.2)]
    c.tube(f,'#ffffff',hw,nr=14,ns=12,sw='hair',groove=.09,head=c.hk!=1)
def add_topknot(c,r=.040,y=1.672,z=-.022,tie='#8fb0c8',pin=None,twist=True,ry=1.0):
    def f(P):
        q=P-np.array([0,y,z]); a=np.arctan2(q[:,0],q[:,2]); g=.0022*np.sin(5*a+q[:,1]*130) if twist else 0
        return smin(ell(P,(0,y,z),(r,r*.92*ry,r))+g*.8,cone(P,(0,y-r*1.15,z*.7),(0,y-r*.5,z),r*.95,r*.62),.012)
    c.sdf(f,(-.07,y-.08,z-.075),(.07,y+.075,z+.075),.005,360,'#ffffff','head',sw='hair',head=True)
    if tie: c.sdf(lambda P:torus(P,(0,y-r*.72,z*.9),r*.80,.0085),(-.07,y-.06,z-.07),(.07,y+.01,z+.07),.0045,130,tie,'head',head=True)
    if pin: c.tube([(-.075,y-r*.62,z,.0028),(0,y-r*.60,z,.0034),(.066,y-r*.58,z,.0042),(.074,y-r*.58,z,.008),(.084,y-r*.58,z,.003)],pin,'head',nr=6,ns=9,head=True)
def add_futou(c,col='#16151b',askew=0,tails=True,lift=1.):
    """唐 幞头: soft forehead wrap, stepped double-lobed crown, knotted tails behind"""
    R=rot('z',askew)@rot('x',-4); Ri=R.T; O=np.array([0,1.57,-.01])
    tx=lambda P:(P-O)@R+O
    def f(P):
        P=tx(P); d=ell(P,(0,1.572,-.004),(.117,.078,.124)); d=smax(d,-(P[:,1]-1.556-.05*np.clip(-P[:,2]*0,0,1)+.012*ss(.0,-.1,P[:,2])),.010)
        cr=smin(ell(P,(.029,1.676,-.040),(.046,.052*lift,.050)),ell(P,(-.029,1.676,-.040),(.046,.052*lift,.050)),.013)
        cr=smin(cr,ell(P,(0,1.640,-.025),(.072,.045,.070)),.03); d=smin(d,cr,.022)
        d=smin(d,torus(P*np.array([1,1,.955]),(0,1.566,-.004),.1135,.0058),.006)
        d=smin(d,ell(P,(0,1.575,-.128),(.020,.014,.014)),.008)
        return smax(d,-ell(P,(0,1.545,-.002),(.108,.085,.114)),.004)
    def col_(V,N):
        a=.75+.6*ss(-.2,1,N[:,1]); V=tx(V); a*=1-.45*np.exp(-((V[:,1]-1.632)/.012)**2)*ss(-.02,.05,V[:,2]); return np.outer(a,lin(hexc(col)))*np.array([1,1,1.05])
    c.sdf(f,(-.15,1.51,-.17),(.15,1.76,.14),.0058,1500,col_,'head',head=True)
    if tails:
        for s in (1,-1): c.ribbon([(s*.012,1.572,-.136),(s*.034,1.545,-.150),(s*.046,1.47,-.150),(s*.052,1.38,-.146),(s*.058,1.30,-.150)],(1,0,.15*s),[.014,.024,.028,.032],mix(col,'#3a3946',.35),hw,ns=12,head=True)
def add_brows3d(*a): pass
def add_beard(c,length=.12,width=.034,col=None,wave=.004,full=0.,curl=0.,z0=.082,depth=.019,top=1.402):
    y0=top; T=[(0,y0+.004,z0-.022,width*.55+full*.02,.010),(0,y0-.010,z0-.008,width*.95+full*.034,depth+.004),(0,y0-.035-length*.10,z0+.004,width*(1+full*.7),depth),(wave,y0-.03-length*.45,z0+.010,width*(.80+full*.55),depth*.85),(-wave,y0-.03-length*.78,z0+.010+curl*.4,width*.42*(1+full*.8),depth*.55),(wave*.5,y0-.03-length,z0+.014+curl,.0025,.002)]
    cc=(lambda P,v:np.outer(.72+.28*ss(0,.25,v),lin(hexc(col)))) if col else '#ffffff'
    W=lambda P:dict(head=1-ss(1.40,1.40-.06-length*.4,P[:,1]),beard=ss(1.40,1.40-.06-length*.4,P[:,1]))
    c.tube(T,cc,W,nr=12,ns=10,sw='white' if col else 'hair',head=True,groove=.10)
    if full>0: # side whiskers climbing the jaw
        for s in (1,-1): c.tube([(s*.093,1.475,.018,.007,.012),(s*.090,1.445,.034,.013,.014),(s*.070,1.412,.056,.020,.016),(s*.040,1.385-.02*full,.074,.022,.016),(s*.018,1.36-.05*full,.086,.010,.010)],cc,W,nr=6,ns=8,sw='white' if col else 'hair',head=True,flat=(0,1,0),groove=.08)
def add_fullbeard(c,length=.08,col=None,rise=1.478,taper=.55,thick=.013,nu=19,nv=10,strands=9):
    """sculpted full beard: a shell that grows out of the cheeks and falls from the jaw"""
    q=c.p.get('head',{}); az=np.linspace(-1.42,1.42,nu)*(1+.0); 
    def fn(a,t):
        k=np.abs(a)/1.42; ys=1.4055+.004*np.cos(a*3)*0+(rise-1.4055)*ss(.22,1.,k)**1.15; yj=1.394+.030*k**2; u=np.clip(t/.38,0,1); w=np.clip((t-.38)/.62,0,1)
        y=ys+(yj-ys)*u; th=np.arccos(np.clip((y-HC[1])/.133/q.get('fh',1.),-.999,.999)); g=.0028*np.sin(a*strands*2.2+2.5*np.sin(a*3)+w*1.5)*ss(0,.3,t); off=-.002+thick*np.sin(PI*np.clip(u*.5+.12,0,.62))*(1-.55*k**2)+g
        P=head_pt(a,th,q,off); ln=length*np.clip(np.cos(a*1.0),0,1)**1.1*(1+.05*np.sin(a*strands*2.2)); P[...,0]*=1-taper*w**1.4; P[...,1]-=ln*w; P[...,2]=P[...,2]*(1-.10*w)+ .012*np.sin(PI*w)*np.cos(a)+(.082-P[...,2])*.45*w**1.5; return P
    P,N,A,T=fgrid(fn,az,np.linspace(0,1,nv)); s_=np.sign((N*(P-HC))[2:6].sum()); N=N*s_; N[...,0]+=.18*np.sin(A*strands*2.2+2.5*np.sin(A*3)); N=nrm(N)
    sh=(.62+.38*(.5+.5*np.sin(A*strands*2.2+2.5*np.sin(A*3)+T*1.5)))*(1-.25*ss(.3,.42,T)*ss(.6,.42,T)); C=(lin(hexc(col)) if col else np.ones(3))*sh[...,None]; W=lambda P:dict(head=1-ss(1.385,1.385-.04-length*.6,P[:,1]),beard=ss(1.385,1.385-.04-length*.6,P[:,1]))
    U=uv('white' if col else 'hair',np.abs(np.modf(A*1.6+10)[0]*2-1),T); PP=P.reshape(-1,3); c.m.grid(c.htf(P),U,C,c.m.w(len(PP),W(PP)),N=N,flip=False)
    if (gridnormals(P,False)*N).sum()<0: c.m.F[-1]=c.m.F[-1][:,::-1]
def add_stache(c,col=None,length=.045,droop=.5,w=.0062,z=.103):
    for s in (1,-1):
        c.tube([(s*.0015,1.4400,z-.002,.0018,.002),(s*.010,1.4393,z,w*.62,.0036),(s*.0205,1.4350,z-.005,w*.75,.0040),(s*.0285,1.4270-length*droop*.35,z-.012,w*.62,.0036),(s*(.030+length*.35),1.422-length*droop,z-.014,.0008,.001)],col or '#ffffff','head',nr=6,ns=8,sw='white' if col else 'hair',head=True,flat=(0,1,.3))
# ================= ROBE =================
MALE=np.array([[1.348,.054,.052,-.006],[1.332,.060,.056,-.006],[1.312,.090,.069,-.006],[1.290,.128,.084,-.005],[1.258,.160,.099,-.002],[1.20,.172,.114,.002],[1.10,.165,.120,.006],[1.02,.158,.118,.008],[.965,.150,.114,.008],[.93,.150,.114,.006],[.88,.164,.126,.004],[.78,.180,.143,.002],[.60,.198,.163,0],[.40,.216,.182,-.002],[.22,.238,.202,-.006],[.10,.258,.222,-.010],[.052,.266,.230,-.012]])
FEM=np.array([[1.340,.050,.049,-.006],[1.328,.056,.053,-.006],[1.310,.086,.064,-.006],[1.288,.122,.078,-.005],[1.258,.146,.090,-.002],[1.215,.148,.105,.006],[1.17,.142,.108,.008],[1.10,.132,.104,.006],[1.03,.128,.104,.004],[.96,.134,.110,.002],[.88,.152,.126,0],[.78,.170,.144,0],[.60,.198,.172,0],[.40,.228,.200,-.004],[.22,.262,.232,-.010],[.10,.290,.262,-.018],[.045,.302,.276,-.022]])
class Robe:
    def __init__(s,prof=MALE,hem=.055,wide=1.,deep=1.,belly=0.,flare=1.,folds=13,amp=.020,seed=1,torso=.0035,belt=.945,puff=None,smoothfront=0.,sag=.012):
        a=prof[::-1].copy(); s.y=a[:,0]; fl=1+(flare-1)*ss(.9,.1,s.y); s.fw=PchipInterpolator(s.y,a[:,1]*np.where(s.y>1.30,1,wide)*fl);s.fd=PchipInterpolator(s.y,a[:,2]*np.where(s.y>1.30,1,deep)*fl);s.fz=PchipInterpolator(s.y,a[:,3])
        s.top=a[-1,0]; s.hem=hem; s.k=folds;s.amp=amp;s.seed=seed;s.torso=torso;s.belt=belt;s.belly=belly;s.puff=puff;s.sm=smoothfront;s.sag=sag
        r=np.random.default_rng(seed); s.ph=r.uniform(0,6.28,8); yy=np.linspace(s.top,hem,300); ds=np.hypot(np.gradient(yy),np.gradient(s.fw(yy)))+1e-6; s.arc=np.cumsum(ds)/ds.sum(); s.arc-=s.arc[0]; s.arc/=s.arc[-1]; s.yy=yy
    def yv(s,v): return np.interp(v,s.arc,s.yy)
    def vy(s,y): return np.interp(-np.asarray(y),-s.yy,s.arc)
    def fold(s,ph,y):
        """outward cloth displacement: rounded pleats with sharp valleys"""
        p=s.ph; k=s.k; dn=ss(s.belt+.0,.25,y); w=ph*k/2+.55*np.sin(2*ph+p[0])+.45*np.sin(3*ph+p[1])+.35*np.sin(ph+p[2]+3*y)*dn
        b=np.abs(np.sin(w))**.75; mod=.62+.38*np.sin(ph*2+p[3])*np.sin(ph*3+p[4]); fr=1-s.sm*np.exp(-(ph/.75)**2)
        h=s.amp*(b-.62)*mod*fr*(.10*ss(s.belt+.01,s.belt-.05,y)+.90*ss(s.belt,.12,y)**.85)
        # blousing + radiating folds over the belt
        up=ss(1.26,1.05,y)*(1-ss(s.belt+.012,s.belt-.02,y)); t=np.abs(np.sin(ph*4.5+1.2*np.sin(ph*2+p[5])+6*(y-1.)))**.8-.6
        h=h+s.torso*2*t*up*(1-.55*np.exp(-(ph/.5)**2)); h=h+.012*np.exp(-((y-(s.belt+.045))/.035)**2)*(.6+.4*np.abs(np.cos(ph)))*(s.torso>0)
        if s.puff: h=h+s.puff(ph,y)
        return h
    def pt(s,ph,v,off=0.):
        y=s.yv(v) if np.ndim(v) else np.full(np.shape(ph),float(s.yv(v))); return s.py(ph,y,off)
    def py(s,ph,y,off=0.):
        e=.90; S,C=np.sin(ph),np.cos(ph); w,d=s.fw(y),s.fd(y); h=s.fold(ph,y)+off
        x=(w+h)*np.sign(S)*np.abs(S)**e; z=(d+h)*np.sign(C)*np.abs(C)**e+s.fz(y)+s.belly*np.exp(-((y-1.0)/.11)**2)*np.maximum(C,0)
        yy=y+s.sag*ss(.45,s.hem,y)*(np.sin(ph*s.k/2+s.ph[6])*.45-.8*np.maximum(-C,0)*0)
        return np.stack([x,yy,z],-1)
    def nor(s,ph,y,e=3e-3):
        return nrm(np.cross(s.py(ph,y-e)-s.py(ph,y+e),s.py(ph+e*2,y)-s.py(ph-e*2,y)))
    def phx(s,x,y):  # azimuth on the front for a given x
        a=np.clip(np.abs(x)/s.fw(y),0,1)**(1/.90); return np.sign(x)*np.arcsin(a)
def add_robe(c,R,nu=49,rows=21,ao=None,vc=None,lining='#777',W=wbody,hemthick=.03):
    ph=np.linspace(-PI,PI,nu)
    if rows<30:
        yl=np.array([R.top,1.336,1.322,1.308,1.290,1.265,1.225,1.17,1.10,1.03,.985,.955,.925,.87]); nl=max(4,rows-13); yl=np.concatenate([yl[yl<=R.top],R.hem+(.87-R.hem)*(1-np.linspace(0,1,nl)[1:])]); v=np.unique(np.clip(R.vy(yl),0,1)); v[-1]=1.
    else: v=np.linspace(0,1,rows)
    P,N,A,V=fgrid(lambda a,b:R.pt(a,np.clip(b,0,1)),ph,v); y=P[...,1]
    C=np.ones(P.shape)*1.0; g=1-.32*np.exp(-((y-1.17)/.07)**2)*ss(.75,1.,np.abs(np.sin(A)))*ss(1.27,1.2,y)-.20*ss(1.325,1.345,y); C*=g[...,None]
    if vc: C=C*vc(P,A)
    c.m.grid(P,uv('robe',A/(2*PI)+.5,V),C,W(P.reshape(-1,3)) if not isinstance(W(P.reshape(-1,3)),dict) else c.m.w(P.size//3,W(P.reshape(-1,3))),wrap=True,N=N)
    # turned hem, dark inside
    e=P[-1]; n=N[-1]*np.array([1,0,1]); q=np.stack([e,e-n*.012+np.array([0,.001,0]),e*np.array([.80,1,.80])+np.array([0,hemthick,0])]); u=uv('robe',np.stack([A[-1]/(2*PI)+.5]*3),np.ones((3,nu))*.985)
    c.m.grid(q,u,np.array([.75,.45,.16])[:,None,None]*np.ones((3,nu,3)),c.m.w(3*nu,W(np.concatenate([e]*3))),wrap=True)
def band(c,R,path,width,thick,col,ns=40,sw='white',W=wbody,taper=None,coord='xy',off=0.,dark=.0):
    ns=int(ns*.62)
    """raised strip following the garment surface. path: list of (phi,y)"""
    Q=catmull(np.asarray(path,float),np.linspace(0,1,ns)); ph,y=Q[:,0],Q[:,1]; P=R.py(ph,y,off); N=R.nor(ph,y); T=nrm(np.gradient(P,axis=0)); B=nrm(np.cross(N,T)); w=np.full(ns,width) if np.ndim(width)==0 else np.interp(np.linspace(0,1,ns),np.linspace(0,1,len(width)),width)
    e=np.array([-.5,-.42,.42,.5]);h=np.array([-.004,thick,thick,-.004])
    G=P[:,None]+B[:,None]*(w[:,None]*e)[...,None]+N[:,None]*h[None,:,None]; 
    C=lin(hexc(col)); PP=G.reshape(-1,3); u=np.broadcast_to(np.linspace(0,1,4),(ns,4)); 
    shade=np.array([.55,1,1,.55])[None,:,None]
    c.m.grid(G,uv(sw,u,np.linspace(0,1,ns)[:,None]*np.ones(4)),C*shade*np.ones((ns,4,3)),c.m.w(len(PP),W(np.repeat(P,4,0))),flip=True)
def cross_collar(c,R,col,w=.030,inner='#f3efe6',yx=1.19,end=(-.118,.975),spread=.056,th=.006,w2=.018):
    X=lambda x,y:(R.phx(x,y),y); yt=1.338
    if inner: 
        for s in (-1,1): band(c,R,[(s*PI*.995,yt+.010),(s*PI*.55,yt+.009),X(s*(spread*.62),1.318),X(s*spread*.38,1.27),X(s*.0,yx+.040),X(-s*.02,yx-.005)],w2,.004,inner,ns=26)
    band(c,R,[(-PI*.995,yt),(-PI*.55,yt-.002),X(-spread*.98,1.303),X(-spread*.62,1.25),X(-.002,yx+.004),X(.018,yx-.022)],w,th*.5,col,ns=34)
    band(c,R,[(PI*.995,yt),(PI*.55,yt-.002),X(spread*.98,1.303),X(spread*.62,1.25),X(0,yx),X(end[0]*.55,(yx+end[1])/2),X(end[0],end[1])],w,th,col,ns=44)
def round_collar(c,R,col,r=.0068,inner='#f3efe6',y=1.330):
    ph=np.linspace(-PI,PI,33); drop=.012*np.exp(-(ph/.9)**2)
    for cc,yy,rr,o in ((col,y,r,.002),(inner,y+.014,.006,-.004)):
        if cc is None: continue
        P=R.py(ph,yy-drop,o); P[-1]=P[0]; k=8; an=np.linspace(0,2*PI,k+1); N=nrm(P-np.array([0,yy,-.006])); up=np.array([0,1.,0])
        G=P[:,None]+N[:,None]*(rr*np.cos(an))[None,:,None]+up*(rr*1.25*np.sin(an))[None,:,None]
        c.m.grid(G,uv('white',np.ones((33,k+1))*.5,np.linspace(0,1,k+1)[None]*np.ones((33,1))),lin(hexc(cc))*np.ones(G.shape),c.m.w(G.size//3,wbody(G.reshape(-1,3),0)),N=nrm(G-P[:,None]))
def belt(c,R,y,h,col,th=.008,plaques=None,knot=None,sw='white',nu=33):
    ph=np.linspace(-PI,PI,nu); ys=np.array([h/2,h/2*.88,-h/2*.88,-h/2])+y; of=np.array([-.006,th,th,-.006])
    P=np.stack([R.py(ph,np.full(nu,a),o) for a,o in zip(ys,of)])
    # follow a smooth ellipse: remove pleats
    c.m.grid(P,uv(sw,np.linspace(0,1,nu)[None]*np.ones((4,1)),np.linspace(0,1,4)[:,None]*np.ones(nu)),lin(hexc(col))*np.array([.5,1,.95,.45])[:,None,None]*np.ones(P.shape),c.m.w(P.size//3,wbody(P.reshape(-1,3),0)),wrap=True)
    if plaques:
        pc,n=plaques
        for a in np.linspace(-PI,PI,n,endpoint=False)+PI/n:
            o=R.py(np.array([a]),np.array([y]),th*1.15)[0]; nn=np.array([np.sin(a),0,np.cos(a)]); t=np.array([np.cos(a),0,-np.sin(a)]); u=np.array([0,1,0])
            w_,h_=.0125,h*.33; pr=[(-1,-1,0),(1,-1,0),(1,1,0),(-1,1,0)]
            G=np.array([[o+t*x*w_+u*yy*h_-nn*.004 for x,yy,_ in pr+pr[:1]],[o+t*x*w_*.9+u*yy*h_*.9+nn*.005 for x,yy,_ in pr+pr[:1]],[o+nn*.0065]*5])
            N=np.array([[nrm(t*x+u*yy) for x,yy,_ in pr+pr[:1]],[nrm(nn*1.6+t*x*.5+u*yy*.5) for x,yy,_ in pr+pr[:1]],[nn]*5])
            c.m.grid(G,uv('white',np.full((3,5),.5),np.full((3,5),.5)),lin(hexc(pc))*np.ones(G.shape),c.m.w(15,wbody(G.reshape(-1,3),0)),N=N,flip=False)
def sash_tails(c,R,col,x=.0,y=.94,length=.42,w=.032,n=2,sw='white',z=.0):
    f=R.py(np.array([R.phx(x,y)]),np.array([y]),.014)[0]
    c.sdf(lambda P:smin(ell(P,f,(.020,.017,.013)),smin(ell(P,f+[.026,.006,-.001],(.020,.013,.009),rot('z',20)),ell(P,f+[-.026,.006,-.001],(.020,.013,.009),rot('z',-20)),.006),.006),f-.06,f+.06,.005,170,col,wbody)
    for i in range(n):
        s=(-1,1)[i]; L_=length*(1,.82)[i]; ys=np.linspace(y-.005,y-L_,5); pp=[]
        for j,yy in enumerate(ys): xx=x+s*(.008+.022*j/4*1.2); q=R.py(np.array([R.phx(xx,yy)]),np.array([yy]),.010+R.amp*.55)[0]; pp.append(q)
        c.ribbon(pp,(1,0,0),[w*.55,w,w*1.05,w*1.1],lambda P,t:np.outer(.72+.28*ss(0,.12,t),lin(hexc(col))),wbody,ns=12,wave=.003,sw=sw)
# ================= SLEEVES =================
def add_sleeves(c,hang=.30,rt=.056,cuff=.0,reach=.035,puff=None,thick=1.,lining='#d8d2c6',ns=16,nr=20,seed=2,rcuff=None,hangpow=2.2,folds=1.,inner=None,cut=1.0,trimrow=True):
    """classic wide sleeve: tight at the shoulder, falling open below the wrist"""
    S0=np.array([.070,1.236,-.004]); S1=SH+np.array([.010,-.034,0]); path=np.array([S0,S1,(S1+EL)/2+[.004,.0,0],EL+[.0,.0,.0],(EL+WR)/2,WR+f0*reach])
    path[5]=WR+f0*reach; rc=rcuff or rt*.86; rg=np.random.default_rng(seed); ph=rg.uniform(0,6,4)
    def cen(s): return np.stack([PchipInterpolator([0,.12,.32,.54,.77,1],path[:,i])(np.clip(s,0,1)) for i in range(3)],-1)
    def fn(a,s):
        s=np.clip(s,0,cut); C=cen(s); e=1e-3; T=nrm(cen(np.minimum(s+e,1))-cen(np.maximum(s-e,0))); pu=np.stack([-T[...,1],T[...,0],np.zeros_like(s)],-1)
        rtop=np.interp(s,[0,.12,.3,.55,.85,1],[rt*.80,rt*.93,rt*1.0,rt*.92,rc*1.0,rc]); hg=rtop*1.0+hang*ss(.10,1.0,s)**hangpow+hang*.10*ss(.1,.4,s)
        b=ss(.03,.16,hang)*ss(.15,.6,s); dn=nrm(-pu*(1-b)[...,None]+np.array([0,-1,0])*b[...,None])
        ca,sa=np.cos(a),np.sin(a); dpt=np.clip(-ca,0,1); up=np.where(ca>0,ca,0)*rtop; lo=dpt**.8*hg
        zt=rtop*np.interp(s,[0,.12,.5,1],[1.0,1.08,.98,.92])*thick; big=ss(.05,.25,hang)
        z=np.sign(sa)*np.abs(sa)**(.80)*(zt*(1-.45*big*ss(.3,1,s)*dpt)+.010*big*s)
        # falling folds on the hanging panel & squeezed folds at the elbow
        fo=folds*(.011*big*ss(.35,1,s)*np.sin(sa*0+lo/np.maximum(hg,.01)*1.5+s*17+ph[0]+np.sign(sa)*1.3)*np.clip(dpt*1.6,0,1) +.0042*np.sin(s*46+ph[1]+1.2*np.sign(sa)*np.abs(sa)+ca*1.7)*np.exp(-((s-.54)/.16)**2)+.0028*np.sin(s*30+2*a+ph[2])*ss(.1,.3,s))
        if puff is not None: fo=fo+puff(s)
        nz=np.sign(sa)*np.abs(sa)**.8
        P=C+pu*(up+fo*np.clip(ca,0,1))[...,None]+dn*lo[...,None]; P=P+np.stack([0*z,0*z,z+fo*nz],-1); return P,C,rtop,hg,lo
    aa=np.linspace(0,2*PI,nr+1); sv=np.linspace(0,1,ns)*cut
    for sd in (1,-1):
        P,N,A,Sg=fgrid(lambda a,b:fn(a,b)[0],aa,sv,e=4e-3); _,C,rtop,hg,lo=fn(A,Sg)
        N=-N if (N[ns//2]*(P[ns//2]-C[ns//2])).sum()<0 else N; N[-1]=N[-2]*.6+N[-1]*.4;N=nrm(N)
        def wts(A,Sg,lo):
            s=Sg.ravel(); l=lo.ravel(); ch=1-ss(.02,.20,s); fa=ss(.40,.68,s); sl=fa*ss(.045,.17,l)*ss(.45,.8,s); hd=.0*s
            return {'chest':ch,f'upperarm_{sn}':(1-ch)*(1-fa),f'forearm_{sn}':(1-ch)*fa*(1-sl)*(1-hd),f'sleeve_{sn}':(1-ch)*sl}
        sn='L' if sd>0 else 'R'; W=c.m.w(P.size//3,wts(A,Sg,lo))
        M=np.array([sd,1,1]); col=(1-.38*ss(.16,.02,Sg)*ss(.2,-.6,np.cos(A))-.16*ss(.0,1,np.clip(-np.cos(A),0,1))*ss(.5,.1,Sg))[...,None]*np.ones(3)
        U=uv('sleeve',np.abs(A/PI-1),Sg/cut); fl=np.cross(P[1,0]-P[0,0],P[0,1]-P[0,0])@N[0,0]<0
        gn=gridnormals(P,True); flip=(gn*N).sum()<0
        def put(P,N,U,C,W,flip):
            i=P*M; k=N*M
            m_,n_=P.shape[:2]; idx=np.arange(m_*n_).reshape(m_,n_); a,b,d,e=idx[:-1,:-1],idx[:-1,1:],idx[1:,:-1],idx[1:,1:]; F=np.stack([a,d,b,b,d,e],-1).reshape(-1,3)
            if flip!=(sd<0): F=F[:,::-1]
            c.m.add(i.reshape(-1,3),k.reshape(-1,3),F,U.reshape(-1,2),np.broadcast_to(C,P.shape).reshape(-1,3),W)
        put(P,N,U,col,W,flip)
        # lining: turned cuff + interior
        ctr=C[-1]-np.array([0,1,0])*(hg[-1]*.0)[:,None]; E=P[-1]; mid=E.mean(0); inn=lambda k,back:mid+(E-mid)*k-T0*back
        T0=nrm(cen(np.array(1.))-cen(np.array(.97))); Q=np.stack([E,mid+(E-mid)*np.array([.97,.985,.80])+T0*.001,mid+(E-mid)*np.array([.72,.80,.50])-T0*.035]); 
        w4=np.concatenate([W.reshape(ns,nr+1,-1)[-1]]*3); lc=lin(hexc(lining)); sh=np.array([.85,.7,.15])[:,None,None]
        put(Q,-np.stack([N[-1]]*3)*.6+T0*.5,uv('white',np.full((3,nr+1),.5),np.full((3,nr+1),.5)),sh*lc*np.ones(Q.shape),w4,flip)
        if inner: # inner narrow sleeve
            c.tube([tuple((EL+f0*.09)*M)+(.034,.034),tuple((EL+f0*.17)*M)+(.034,.032),tuple((WR+f0*.012)*M)+(.031,.028)],inner,f'forearm_{sn}',nr=12,ns=5,flat=(0,0,1),caps=False)
def add_hands(c):
    p0=np.array([-f0[1]*-1,0,0]); up=np.array([-f0[1],f0[0],0]); B=np.stack([f0,up,np.array([0,0,1.])],1); k=c.p.get('handk',1.); skin=lin(hexc(c.p['skin']))
    def f(P):
        q=(P-WR)@B/k; d=ell(q,(.040,.0,.0),(.044,.0145,.031)); d=smin(d,cone(q,(-.045,0,0),(.012,0,0),.021,.018),.016)
        for z,l,r in ((.0215,.052,.0082),(.0075,.060,.0085),(-.0068,.055,.0082),(-.0205,.042,.0072)):
            d=smin(d,chain(q,[(.068,.001,z,r*1.08),(.068+l*.5,-.006,z*1.02,r),(.068+l*.88,-.022,z*.95,r*.78)]),.0042)
        return smin(d,chain(q,[(.012,-.004,.022,.0115),(.042,-.012,.041,.0098),(.070,-.021,.040,.0075)]),.009)*k
    lo=WR+np.array([-.06,-.14,-.05]);hi=WR+np.array([.15,.06,.065]); V,F,N=sculpt(f,lo,hi,.0034,c.p.get('handtris',320),ne=.002)
    q=(V-WR)@B; tip=ss(.09,.13,q[:,0]); C=skin*(1-.12*ss(0,-1,(N@up)))[:,None]*(1-tip[:,None]*np.array([0,.14,.16]))
    for sd,sn in ((1,'L'),(-1,'R')):
        M=np.array([sd,1,1]); w=ss(-.03,.012,q[:,0]); c.m.add(V*M,N*M,F if sd>0 else F[:,::-1],uv('white',np.full(len(V),.5),np.full(len(V),.5)),C,{f'forearm_{sn}':1-w,f'hand_{sn}':w})
# ================= LEGS & SHOES =================
def wleg(sn):
    def f(P):
        y=P[:,1]; h=ss(.80,.90,y); s=ss(.52,.38,y); ft=ss(.10,.06,y); return {'hips':h,f'thigh_{sn}':(1-h)*(1-s),f'shin_{sn}':(1-h)*s*(1-ft),f'foot_{sn}':(1-h)*s*ft}
    return f
def add_legs(c,r=(.088,.070,.056,.058),wr=.004,sw='legs',col='#ffffff',bottom=.085,puff=0,z=0):
    for sd,sn in ((1,'L'),(-1,'R')):
        ys=np.array([.93,.80,.66,.50,.44,max(.30,bottom+.07),max(.16,bottom+.035),bottom]); xs=np.array([.062,.080,.084,.086,.086,.087,.088,.088])*sd; zs=np.array([0,0,.004,.010,.008,-.004,-.010,-.012]); 
        rr=np.interp(ys,[bottom,.3,.45,.8,.93],[r[3],r[2],r[1],r[0],r[0]*.9]); n=30; t=np.linspace(0,1,n); yy=np.interp(t,np.linspace(0,1,8),ys)
        fx,fz,fr=[PchipInterpolator(ys[::-1],a[::-1]) for a in (xs,zs,rr)]
        def fn(a,b,sd=sd):
            y=np.interp(b,[0,1],[.93,bottom]); R_=fr(y)+wr*np.sin(y*60+1.5*np.sin(a+sd)+sd)*np.exp(-((y-.45)/.09)**2)*1.2+wr*np.sin(y*75+2*np.cos(a))*np.exp(-((y-bottom-.03)/.06)**2)*1.3 +puff*np.exp(-((y-.17)/.09)**2)
            return np.stack([fx(y)+R_*np.sin(a),y,fz(y)+R_*1.06*np.cos(a)],-1)
        P,N,A,B=fgrid(fn,np.linspace(-PI,PI,17),np.linspace(0,1,20)); C=lin(hexc(col))*(1-.35*ss(.55,.93,P[...,1])*ss(.3,-.6,np.sin(A)*sd))[...,None]
        c.m.grid(P,uv(sw,A/(2*PI)+.5,B),C,c.m.w(P.size//3,wleg(sn)(P.reshape(-1,3))),wrap=True,N=N)
def add_shoes(c,col='#1c1a20',toe=.02,sole='#e9e2d2',boot=0,sneaker=False,band_=None,tris=210):
    def f(P):
        x=P-np.array([.088,0,0]); d=smin(ell(x,(0,.030,.055),(.040,.030,.082)),ell(x,(0,.040,-.022),(.037,.040,.046)),.03)
        d=smin(d,cone(x,(0,.05,-.014),(0,.085+boot,-.012),.036,.038 if not boot else .050),.02)
        if toe: d=smin(d,cone(x,(0,.024,.125),(0,.034+toe,.140),.020,.011),.022)
        d=smin(d,smax(ell(x,(0,.012,.035),(.045,.05,.108)),np.abs(x[:,1]-.010)-.010,.004),.004); return smax(d,-x[:,1]+.001,.004)
    V,F,N=sculpt(f,(.02,-.01,-.10),(.16,.15+boot,.20),.0062,tris)
    C=mix(lin(hexc(col)),lin(hexc(sole)),ss(.021,.018,V[:,1])); 
    if sneaker: C=np.where(((np.abs(V[:,2]-.02)<.022)&(V[:,1]>.03)&(V[:,1]<.065))[:,None],lin(hexc('#d5563c')),C)
    C=C*(.72+.28*ss(0,.03,V[:,1]))[:,None]
    for sd,sn in ((1,'L'),(-1,'R')):
        w=ss(.07,.13,V[:,1]); c.m.add(V*np.array([sd,1,1]),N*np.array([sd,1,1]),F if sd>0 else F[:,::-1],uv('white',np.full(len(V),.4),np.full(len(V),.4)),C,{f'foot_{sn}':1-w,f'shin_{sn}':w})
# ================= PAINTED CLOTH =================
class Cloth:
    """robe texture painter with 3-D position lookup"""
    def __init__(s,c,R,base,hem=None,ink=.55,grain=.05,seed=5):
        x,y,w,h=RECT['robe']; W,H=w*2,h*2; s.c=c;s.R=R; s.v=(np.arange(H)+.5)/H; s.ph=((np.arange(W)+.5)/W-.5)*2*PI; PH,V=np.meshgrid(s.ph,s.v); s.PH=PH; s.y=R.yv(V); P=R.py(PH,s.y); s.x=P[...,0];s.z=P[...,2]
        s.arc=PH*(R.fw(s.y)+R.fd(s.y))/2; s.h=R.fold(PH,s.y); s.a=np.ones((H,W,3))*hexc(base); s.base=hexc(base); s.V=V; s.ink=ink;s.grain=grain;s.seed=seed; s.front=np.abs(PH)<PI/2
    def comp(s,m,col): m=np.clip(m,0,1)[...,None]; s.a=s.a*(1-m)+hexc(col)*m
    def mul(s,m,col): m=np.clip(m,0,1)[...,None]; s.a=s.a*(1-m+hexc(col)*m)
    def finish(s,hemcol=None,hemw=0,shade='#8a86a8',topl=.0,wash=.5):
        if hemcol: s.comp(ss(s.R.hem+hemw,s.R.hem+hemw-.004,s.y),hemcol); s.mul(.6*np.exp(-((s.y-s.R.hem-hemw)/.004)**2),shade)
        # watercolour wash pooling towards the hem
        n=noise2(*s.y.shape,(28,34),s.seed); s.mul(wash*(.55*ss(.55,.05,s.y)+.10*n*ss(1.1,.2,s.y)),mix(shade,'#ffffff',.25)); 
        hp=gaussian_filter(s.h,(3,9),mode='wrap'); lo=s.h-gaussian_filter(s.h,(6,26),mode='wrap'); lo=lo/(np.abs(s.R.amp)*.45+1e-3)
        s.mul(np.clip(-lo,0,1)*.80*s.ink*1.2,shade); s.comp(np.clip(lo,0,1)*.16,'#fffdf4')
        gx=np.gradient(gaussian_filter(s.h,(2,3)),axis=1); 
        # dry-brush ink lines in the valleys
        val=np.clip(gaussian_filter(np.maximum(np.roll(s.h,2,1)+np.roll(s.h,-2,1)-2*s.h,0),(3,1)),0,None); val=val/(np.percentile(val,99.3)+1e-9); s.mul(np.clip(val,0,1)*.55*s.ink*ss(1.3,.7,s.y),mix(shade,'#2a2433',.45))
        s.mul(np.clip(s.grain*(1+noise2(*s.y.shape,(3,2),s.seed+1,3)),0,1),'#b9b0b8')
        s.c.put('robe',s.a)
def paint_sleeve(c,base,trim=None,trimw=.07,shade='#8a86a8',ink=.5,pat=None,seed=9,stain=None,line=None):
    H=W=240; v,u=np.mgrid[0:H,0:W]/H; a=np.ones((H,W,3))*hexc(base)
    def comp(m,col):
        nonlocal a; m=np.clip(m,0,1)[...,None]; a=a*(1-m)+hexc(col)*m
    def mul(m,col):
        nonlocal a; m=np.clip(m,0,1)[...,None]; a=a*(1-m+hexc(col)*m)
    if pat is not None: a=pat(u,v,a)
    n=noise2(H,W,(16,26),seed,wrap=False); mul(.35*ss(.4,1,v)*ss(1,.2,u)+.10*n,mix(shade,'#ffffff',.2))
    w=np.sin(v*17+1.5+u*2)*.5+np.sin(v*31+u*4)*.35; mul(ink*.5*np.clip(w,0,1)**2*ss(.95,.3,u),shade)
    if stain: comp(np.clip(ss(.62,1.,v)*1.0+.28*n-.18,0,1)*.9,stain)
    if trim: comp(ss(1-trimw-.006,1-trimw+.006,v),trim); mul(.7*np.exp(-((v-1+trimw)/.008)**2),shade)
    if line: comp(np.exp(-((v-1+trimw+.03)/.008)**2)*.9,line)
    mul(np.clip(.05*(1+noise2(H,W,(3,2),seed+1,3)),0,1),'#b9b0b8'); c.put('sleeve',a)
def paint_legs(c,base,shade='#6d6a88',seams=True,jeans=False):
    H,W=240,112; v,u=np.mgrid[0:H,0:W].astype(float); v/=H;u/=W; a=np.ones((H,W,3))*hexc(base); n=noise2(H,W,(12,10),3)
    f=np.clip(np.abs(np.sin(v*28+2*np.cos(u*6.28)))**.5*-1+1,0,1); m=(.35*f*np.exp(-((v-.56)/.18)**2)+.4*f*ss(.8,1,v)+.08*n); a=a*(1-np.clip(m,0,1)[...,None]*(1-hexc(shade)))
    if jeans: k=np.exp(-((u-.5)/.16)**2)*(np.exp(-((v-.25)/.2)**2)+np.exp(-((v-.55)/.07)**2)); a=a+(hexc('#a9bccf')-a)*(.45*k)[...,None]; a*=(1+.04*noise2(H,W,(1.,1.),2,1))[...,None]
    c.put('legs',a)

# ================= more parts =================
def hp_y(c,az,y,off=0.):
    q=c.p.get('head',{}); th=np.arccos(np.clip((np.asarray(y,float)-HC[1])/.133/q.get('fh',1.),-.999,.999)); return head_pt(np.asarray(az,float),th,q,np.asarray(off,float)*np.ones_like(th))
def lock(c,az,ys,w=.012,off=.012,W='head',tip=.2,ns=8,nr=6):
    """hair clump hugging the skull: az list, y list"""
    n=len(ys); o=np.interp(np.linspace(0,1,n),[0,.5,1],[off*.6,off,off*.55]); P=hp_y(c,az,ys,o); wd=np.interp(np.linspace(0,1,n),[0,.35,1],[w*.6,w,w*tip])
    c.tube(np.c_[P,wd,wd*.42],'#ffffff',W,nr=nr,ns=ns,sw='hair',head=True,flat=nrm(np.array([np.cos(np.mean(az)),0,-np.sin(np.mean(az))])))
def add_bun(c,p,r,tie=None,tier=.7,n=240,sq=1.,twist=.002):
    p=np.array(p,float)
    def f(P): q=P-p; a=np.arctan2(q[:,0],q[:,2]); return ell(P,p,(r,r*sq,r))+twist*np.sin(4*a+q[:,1]*110)
    c.sdf(f,p-r*1.35,p+r*1.35,max(.0045,r/8),n,'#ffffff','head',sw='hair',head=True)
def bow_ribbon(c,p,col,k=1.,tails=.22,W=hw,dirz=-1,side=1.):
    p=np.array(p,float)
    f=lambda P:smin(ell(P,p,(.010*k,.010*k,.010*k)),smin(ell(P,p+[.026*k,.010*k,0],(.024*k,.013*k,.009*k),rot('z',22)),ell(P,p+[-.026*k,.010*k,0],(.024*k,.013*k,.009*k),rot('z',-22)),.004),.006*k)
    c.sdf(f,p-.058*k,p+.058*k,.0045*k,170,col,'head',head=True)
    for s in (1,-1): c.ribbon([p+[s*.004,-.004,0],p+[s*.022,-tails*.3,dirz*.012],p+[s*.026,-tails*.65,dirz*.020],p+[s*.034,-tails,dirz*.014]],(1,0,0),[.012*k,.018*k,.021*k,.022*k],lambda P,t:np.outer(.8+.2*t,lin(hexc(col))),W,ns=8,head=True,wave=.002)
def beads(c,R,col,y0=1.30,yb=1.02,n=16,r=.0095,accent=None,x=.085):
    t=np.linspace(-1,1,n*2+1); V=[];pts=[]
    for i in t: xx=np.sin(i*PI/2)*x; yy=yb+(y0-yb)*(1-np.cos(i*PI/2))**.8; q=R.py(np.array([R.phx(xx,yy)]),np.array([yy]),r*.8)[0]; pts.append(q)
    pts=np.array(pts); seg=np.r_[0,np.cumsum(L(np.diff(pts,axis=0)))]; u=np.arange(0,seg[-1],r*1.95); q=np.stack([np.interp(u,seg,pts[:,i]) for i in range(3)],-1); mid=len(q)//2
    for i,p in enumerate(q): ball(c,p,r*(1.35 if i==mid else 1),accent if (accent and i in(mid,mid-6,mid+6)) else col,wbody)
def ball(c,p,r,col,W,nu=6,nv=4,sq=(1,1,1),head=False):
    a=np.linspace(0,2*PI,nu+1);b=np.linspace(0,PI,nv+1); N=np.stack([np.outer(np.sin(b),np.sin(a)),np.outer(np.cos(b),np.ones(nu+1)),np.outer(np.sin(b),np.cos(a))],-1); P=np.asarray(p)+N*r*np.array(sq)
    if head:P=c.htf(P)
    sh=(.78+.22*N[...,1])[...,None]; c.m.grid(P,uv('white',np.full(P.shape[:2],.5),np.full(P.shape[:2],.5)),lin(hexc(col))*sh,c.m.w(P.size//3,W(P.reshape(-1,3)) if callable(W) else W),N=N)
def strap(c,R,pts,w,th,col,ns=30,off=.004,sw='white'):
    """strap across the trunk; pts = (phi,y)"""
    band(c,R,pts,w,th,col,ns=ns,off=off,sw=sw)
def sword(c,o,ang=-62,yaw=0,L_=.80,hilt='#2b2a30',sheath='#20303c',metal='#c79a4b',W='hips',tassel='#c8432b'):
    """scabbarded 剑 hung at the left hip, hilt forward"""
    o=np.array(o,float); Rm=rot('y',yaw)@rot('x',ang); d=Rm@np.array([0,-1,0]); T=lambda s:o+d*s
    c.tube([(*T(0),.017,.010),(*T(.1),.017,.010),(*T(L_*.95),.014,.008),(*T(L_),.006,.004)],sheath,W,nr=8,ns=5,flat=(1,0,0) if abs(d[0])<.7 else (0,0,1))
    for s in (.01,.22,.42,L_-.035): c.tube([(*T(s),.0195,.0125),(*T(s+.03),.0195,.0125)],metal,W,nr=8,ns=2,flat=(1,0,0))
    c.tube([(*T(-.022),.030,.012),(*T(-.004),.026,.012)],metal,W,nr=8,ns=2,flat=Rm@np.array([0,0,1])); c.tube([(*T(-.022),.0115),(*T(-.15),.0115)],hilt,W,nr=7,ns=3); c.tube([(*T(-.15),.012),(*T(-.165),.019),(*T(-.18),.013)],metal,W,nr=8,ns=4)
    if tassel: q=T(-.178); c.tube([(*q,.003),(q[0]+.006,q[1]-.05,q[2]+.012,.004),(q[0]+.008,q[1]-.13,q[2]+.014,.012),(q[0]+.008,q[1]-.18,q[2]+.012,.008)],tassel,W,nr=6,ns=8)
def add_robed(c,R,paint,hang=.2,rt=.056,slv=None,trim=None,trimw=.055,shade='#8a86a8',lining='#cfc6b4',hemcol=None,hemw=0,line=None,base=None,wash=.5,ink=.55,pat=None,stain=None,sseed=3,seed=2,rows=21,nu=49,**k):
    base=base or c.p['robe']; t=Cloth(c,R,base,seed=seed,ink=ink)
    if paint: paint(t)
    t.finish(hemcol,hemw,shade=shade,wash=wash); add_robe(c,R,rows=rows,nu=nu); paint_sleeve(c,slv or base,trim=trim,trimw=trimw,shade=shade,line=line,pat=pat,stain=stain); add_sleeves(c,hang=hang,rt=rt,lining=lining,seed=sseed,**k); return t
def medallions(t,col,r=.034,gap=.115,a=.55,ymin=.12,ymax=1.25,ring=True):
    """Tang 团花 roundels, painted in arc-length space"""
    s,y=t.arc,t.y; row=np.round((y-.1)/gap); ox=(row%2)*.5; cx=(np.round(s/gap-ox)+ox)*gap; d=np.hypot(s-cx,y-.1-row*gap); an=np.arctan2(y-.1-row*gap,s-cx); m=ss(r*(.78+.20*np.cos(6*an))+.002,r*(.78+.20*np.cos(6*an))-.002,d); m=m*(1-.8*ss(.0035,.002,np.abs(d-r*.42)))
    t.comp(a*m*ss(ymin,ymin+.02,y)*ss(ymax+.02,ymax,y),col)
