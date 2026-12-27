"""Human construction kit: skeleton, weights, head, face painting, robe / sleeve / hair / accessory builders."""
from core import *
PI=np.pi
# ---------- skeleton (rest rotations identity, metres, facing +Z, character-left = +X)
AD,FD=np.radians(42),np.radians(56); UA,FA=.250,.236
u0=np.array([np.sin(AD),-np.cos(AD),0]); f0=np.array([np.sin(FD),-np.cos(FD),0])
def _mir(p): return (-p[0],p[1],p[2])
def _skel(shx=.170,hy=1.418):
    """only bone OFFSETS may differ between people (shoulder width, stoop): every clip is pure rotation, so all share the clips"""
    SH=np.array([shx,1.262,-.004]); EL=SH+UA*u0; WR=EL+FA*f0
    K=[('hips',None,(0,.86,0)),('spine','hips',(0,.98,0)),('chest','spine',(0,1.12,0)),('neck','chest',(0,1.335,-.005)),('head','neck',(0,hy,0)),
     ('lids','head',(0,hy+.093,.085)),('beard','head',(0,hy-.003,.075)),('hair','head',(0,hy+.155,-.10)),('hair2','hair',(0,hy-.095,-.13)),
     ('upperarm_L','chest',tuple(SH)),('forearm_L','upperarm_L',tuple(EL)),('hand_L','forearm_L',tuple(WR)),('sleeve_L','forearm_L',tuple(EL+f0*.18)),
     ('upperarm_R','chest',_mir(SH)),('forearm_R','upperarm_R',_mir(EL)),('hand_R','forearm_R',_mir(WR)),('sleeve_R','forearm_R',_mir(EL+f0*.18)),
     ('thigh_L','hips',(.082,.82,0)),('shin_L','thigh_L',(.086,.45,.006)),('foot_L','shin_L',(.088,.075,-.012)),
     ('thigh_R','hips',(-.082,.82,0)),('shin_R','thigh_R',(-.086,.45,.006)),('foot_R','shin_R',(-.088,.075,-.012))]
    for d,(x,z) in dict(F=(0,1),B=(0,-1),L=(1,0),R=(-1,0)).items(): K+=[(f'skirt_{d}','hips',(x*.09,.87,z*.07)),(f'skirt2_{d}',f'skirt_{d}',(x*.17,.46,z*.15))]
    return SH,EL,WR,K
SH,EL,WR,SKEL=_skel()
BONES=[b[0] for b in SKEL]; JP={b:np.array(p,float) for b,_,p in SKEL}

def wbody(P,arm=.4,legs=0.):
    """weights of anything draped on the trunk"""
    x,y,z=P[:,0],P[:,1],P[:,2]; W={}
    n=ss(1.30,1.345,y); c=ss(1.02,1.16,y)*(1-n); hp=1-ss(.90,1.03,y); sp=np.clip(1-n-c-hp,0,1)
    a=np.arctan2(x,z); s1=ss(.90,.72,y); s2=ss(.58,.36,y)*s1
    sh=arm*ss(.122,.190,np.abs(x))*ss(1.12,1.22,y)
    W['neck']=n*(1-sh);W['spine']=sp*(1-sh);W['chest']=c*(1-sh)
    W['upperarm_L']=sh*(x>0);W['upperarm_R']=sh*(x<0); W['hips']=hp*(1-s1)*(1-sh)
    for d,w in dict(F=np.maximum(np.cos(a),0)**2,B=np.maximum(-np.cos(a),0)**2,L=np.maximum(np.sin(a),0)**2,R=np.maximum(-np.sin(a),0)**2).items():
        W[f'skirt_{d}']=hp*w*(s1-s2)*(1-sh); W[f'skirt2_{d}']=hp*w*s2*(1-sh)
    return W

# ---------- atlas
AS=2; AH=688   # atlas layout is written in 512-wide units, painted at AS× that; AH = height in units
RECT=dict(face=(0,0,256,256),white=(260,4,60,60),skin=(260,68,60,60),hair=(324,4,60,124),extra=(388,4,120,124),sleeve=(260,132,120,120),legs=(388,132,56,120),trim=(448,132,60,56),cloth2=(448,192,60,60),robe=(0,260,512,252))
# expression cells: the brow/eye band and the mouth of the face grid map to cell 0; the engine shifts those uvs to another cell (see actors.js FACE)
UPS=('neutral','closed','smile','laugh','sad','surprise','serious','drunk'); MOS=('neutral','smile','laugh','sad','surprise','serious','talk1','talk2')
UPX,UPY=(-.078,.078),(1.460,1.540); MOX,MOY=(-.031,.031),(1.4025,1.4425)
for i_ in range(8): RECT[f'mo{i_}']=(i_*64,512,64,40); RECT[f'up{i_}']=((i_%4)*128,552+(i_//4)*68,128,68)
def celluv(k,x,y):
    X,Y,(a,b,w,h)=(UPX,UPY,RECT['up0']) if k=='up' else (MOX,MOY,RECT['mo0']); return np.stack([(a+w*(x-X[0])/(X[1]-X[0]))/512,(b+h*(Y[1]-y)/(Y[1]-Y[0]))/AH],-1)
def uv(name,u,v,pad=1.5):
    x,y,w,h=RECT[name]; u=np.clip(u,0,1);v=np.clip(v,0,1)
    if name in('hair','white','cloth2','extra'): u=.08+.84*u;v=.06+.88*v
    return np.stack([(x+pad+u*(w-2*pad))/512,(y+pad+v*(h-2*pad))/AH],-1)
def faceuv(x,y): return np.stack([np.clip((x+.128)*1000,1,255)/512,np.clip((1.631-y)*1000,1,255)/AH],-1)

# ---------- head
HC=np.array([0,1.515,0.])
def head_pt(az,th,p,inflate=0.):
    """az 0=front, th 0=crown"""
    sx,cx,sz=np.sin(th)*np.sin(az),np.cos(th),np.sin(th)*np.cos(az)
    s=np.clip(-cx,0,1); jw=p.get('jaw',.26); full=p.get('cheek',1.)
    sq=p.get('sq',0.); gt=p.get('gaunt',.35)
    w=.100*(1-jw*s**1.55)*p.get('fw',1.); w=w*(1+(sq*.08+p.get('lowface',.060))*np.exp(-((cx+.66)/.20)**2)-p.get('temple',.040)*np.exp(-((cx-.30)/.20)**2)); x=w*np.sign(sx)*np.abs(sx)**.92; y=HC[1]+.133*cx*p.get('fh',1.)
    fr=ss(-.2,.6,sz); z=(.106-.010*fr)*np.sign(sz)*np.abs(sz)**(.90)+.016*s**1.5*fr +.004*s**2*(1-fr)
    # underside of the jaw: a plane that climbs from the chin to the angle below the ear
    yj=1.3865+p.get('jawrise',.36)*np.clip(.098-z,0,.10); kb=ss(-.045,.02,z); y=y+(smax(y,yj,.007)-y)*kb
    g=lambda cx_,cy,rx,ry:np.exp(-((np.abs(x)-cx_)/rx)**2-((y-cy)/ry)**2)
    f=ss(.15,.7,sz)
    ck=g(.050,1.450,.028,.022)*f*full; z=z+.0045*ck; x=x+np.sign(x)*.0035*ck
    cb=g(.063,1.4710,.021,.012)*ss(-.15,.4,sz); z=z+.0042*cb*(1-.4*min(full,1.5)/1.5); x=x+np.sign(x)*(.0030+.0025*min(gt,1.2))*cb; x=x-np.sign(x)*(.0020+.0022*min(gt,1.2))*g(.092,1.528,.03,.020)          # cheekbone
    gt_=1.05*np.tanh(gt/1.05); ho=g(.056,1.437,.018,.019)*f; z=z-.0085*gt_*ho; x=x-np.sign(x)*.0055*gt_*ho                                         # hollow below it
    rl=p.get('rel',1.); ns=p.get('nose',1.); wn=.0060+.0050*ss(1.482,1.455,y)
    z=z+f*ns*((.0030+.0190*ss(1.512,1.457,y)**1.05)*np.exp(-(x/wn)**2)*ss(1.530,1.505,y)*ss(1.4405,1.4515,y) + .0034*np.exp(-(x/.0085)**2-((y-1.4530)/.0060)**2) + .0062*g(.0112,1.4508,.0048,.0052) - .0022*g(.0165,1.4530,.0040,.0080))
    z=z-f*rl*.0088*g(.036,1.4970,.020,.0070)-f*rl*.0052*g(.0185,1.490,.007,.010)+f*.0056*g(.0410,1.4860,.0165,.0090)-f*.0016*g(.041,1.4765,.018,.0022)+f*rl*(.0046+.002*sq)*g(.037,1.5130,.030,.0065)   # socket, inner corner, eyeball, brow ridge
    z=z-f*rl*.0020*g(.040,1.4735,.016,.0035)*(1+p.get('bag',0))
    z=z+f*(.0030*np.exp(-(x/.024)**2-((y-1.4240)/.0150)**2)+.0056*np.exp(-(x/.0150)**2-((y-1.4268)/.0034)**2)+.0060*np.exp(-(x/.0125)**2-((y-1.4178)/.0038)**2)-.0030*np.exp(-(x/.017)**2-((y-1.4224)/.0014)**2)-.0046*np.exp(-(x/.020)**2-((y-1.4098)/.0042)**2)+(.0118+.002*sq)*np.exp(-(x/.023)**2-((y-1.3955)/.0105)**2)) -f*.0030*g(.0215,1.4225,.006,.006)-f*.0016*np.exp(-(x/.0022)**2)*ss(1.430,1.434,y)*ss(1.446,1.440,y)
    P=np.stack([x,y,z],-1)
    if np.ndim(inflate) or inflate: P=P+nrm(np.stack([sx/.101,cx/.133,sz/.1],-1))*np.asarray(inflate)[...,None]
    return P
def fgrid(fn,a,b,e=2e-3):
    """evaluate fn(a,b) on the grid + analytic-ish normals (a along columns, b along rows)"""
    A,B=np.meshgrid(a,b); P=fn(A,B); da=fn(A+e,B)-fn(A-e,B); db=fn(A,B+e)-fn(A,B-e); N=nrm(np.cross(db,da)); G=gridnormals(P,False); d=(N*G).sum(-1); G=G*np.sign(np.median(d)); bad=((N*G).sum(-1)<.35)&(L(G)>.5); N[bad]=G[bad]; return P,N,A,B

class Ctx:
    def __init__(s,spec):
        s.p=spec; s.m=Mesh(BONES); s.atlas=np.ones((AH*AS,512*AS,3))*hexc(spec.get('robe','#cccccc')); s.kid=spec.get('kid',0); s.p.setdefault('skin','#f4d2b4'); hd=s.p.setdefault('head',{});
        if spec.get('fem') or s.kid: hd.setdefault('gaunt',0.); hd.setdefault('rel',.55); hd['nose']=hd.get('nose',1.)*.86
        s.p['skin']=mix(s.p['skin'],'#fff3e8',.42 if spec.get('fem') else .30); s.hk=spec.get('headk',1.13)*(.92 if s.kid else .90)
        global SH,EL,WR,JP; SH,EL,WR,s.skel=_skel(spec.get('shx',.148 if s.kid else .152 if spec.get('fem') else .170),spec.get('hy',1.390 if s.kid else 1.410 if spec.get('fem') else 1.418)); JP={b:np.array(p,float) for b,_,p in s.skel}; s.hj=JP['head'].copy()
        s.face_paint=[]
    def put(s,name,a):
        x,y,w,h=(v*AS for v in RECT[name])
        if a.shape[:2]!=(h,w): a=np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('u1')).resize((w,h),Image.BOX if a.shape[1]>w else Image.BICUBIC))/255.
        s.atlas[y:y+h,x:x+w]=a
    def htf(s,P):
        """head group: the head is modelled around the old joint (y 1.395) with a low, wide face; stretch it to adult proportions, scale, lift onto the neck"""
        P=np.array(P,float); y=P[...,1]
        if s.kid: q=y
        else:
            q=np.interp(y,[1.385,1.409,1.4222,1.435,1.4475,1.474,1.5145,1.59,1.66],[1.370,1.4015,1.4190,1.4340,1.4495,1.4840,1.5245,1.5935,1.656]); q=np.where(y<1.385,y-.015,np.where(y>1.66,y-.004,q)); lk=s.p.get('long',.42 if s.p.get('fem') else 1.); q=y+(q-y)*lk; P[...,0]*=.965
        P[...,1]=q; return s.hj+(P-np.array([0,1.395,0]))*s.hk
    # ---- generic adders
    def sdf(s,f,lo,hi,vox,tris,col,W,sw='white',head=False,ne=.0015):
        V,F,N=sculpt(f,lo,hi,vox,tris,ne=ne); lo=V.min(0);hi=V.max(0); ctr=(lo+hi)/2; q=(V-lo)/np.maximum(hi-lo,1e-6)
        a=np.arctan2(*(N[:,[0,2]].T if sw!='hair' else (V-ctr)[:,[0,2]].T))/PI; U=uv(sw,.5+.5*np.sin(a*PI)*.95 if sw!='hair' else np.abs(np.modf(a*1.5+10)[0]*2-1),1-q[:,1])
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
    p=c.p.get('head',{}); U=np.linspace(-1,1,45); az=PI*(.20*U+.80*U**3)
    ys=np.array(([1.6455,1.638] if c.p.get('hair_style')=='bald' else [])+[1.625,1.59,1.565,1.5385,1.526,1.517,1.511,1.505,1.499,1.4935,1.488,1.482,1.4765,1.4715,1.466,1.461,1.4565,1.4525,1.449,1.445,1.4415,1.436,1.431,1.4275,1.424,1.420,1.416,1.4115,1.407,1.403,1.397,1.391,1.386]); th=np.arccos(np.clip((ys-HC[1])/.133/p.get('fh',1.),-.999,.999)); th=np.concatenate([[1e-3],th,[PI-.12,PI-1e-3]])
    fn=lambda a,t:head_pt(a,t,p); P,N,A,T=fgrid(fn,az,th)
    if c.p.get('hair_style')!='bald': P=P-N*(.010*ss(.010,.030,P[...,1]-hairline(A,c.p)))[...,None]
    Ae=np.clip(A,-PI/2,PI/2); x=fn(Ae,T)[...,0]; y=P[...,1]; ao=1-.38*ss(1.40,1.375,y)-.10*ss(1.2,2.6,np.abs(A)); col=ao[...,None]*np.array([1,.97,.95])
    if c.p.get('hair_style')!='bald': K_=(np.abs(A)>1.95)&(y>1.43)|(y>1.612); keep=~(K_[:-1,:-1]&K_[1:,1:]&K_[1:,:-1])
    else: keep=np.ones((len(th)-1,len(az)-1),bool)
    fr=np.abs(A)<1.35; q4=lambda M:M[:-1,:-1]&M[1:,1:]&M[1:,:-1]&M[:-1,1:]
    up=q4(fr&(x>UPX[0]+.001)&(x<UPX[1]-.001)&(y>UPY[0])&(y<UPY[1])); mo=q4(fr&(x>MOX[0])&(x<MOX[1])&(y>MOY[0])&(y<MOY[1]))
    H=c.htf(P); c.m.grid(H,faceuv(x,y),col,'head',N=N,keep=keep&~up&~mo); c.m.grid(H,celluv('up',x,y),col,'head',N=N,keep=up); c.m.grid(H,celluv('mo',x,y),col,'head',N=N,keep=mo)
    # neck
    skin=lin(hexc(c.p['skin']))
    nk=c.p.get('neckw',1.02 if c.kid else .92 if c.p.get('fem') else 1.); male=0. if (c.kid or c.p.get('fem')) else 1.
    def neck(a,y):
        Y=[1.27,1.335,1.375,1.415,1.445,1.470]; rx=np.interp(y,Y,[.056,.0495,.0470,.0485,.0530,.0560])*nk; rz=np.interp(y,Y,[.052,.0490,.0465,.0490,.0560,.0600])*nk; zc=np.interp(y,Y,[-.012,-.012,-.011,-.014,-.020,-.024])
        v=np.clip((y-1.325)/.115,0,1); aa=np.abs(np.arctan2(np.sin(a),np.cos(a))); scm=np.exp(-((aa-(.30+1.45*v**.85))/.20)**2)*ss(1.31,1.335,y)*ss(1.450,1.425,y); pit=np.exp(-(aa/.24)**2)*ss(1.365,1.335,y)
        d=(.0034*scm-.0030*np.exp(-((aa-(.30+1.45*v**.85)-.36)/.22)**2)*ss(1.31,1.34,y)-.0050*pit+.0036*male*np.exp(-(aa/.20)**2-((y-1.387)/.010)**2))*(1 if male else .6)
        return np.stack([(rx+d)*np.sin(a),y,(rz+d)*np.cos(a)+zc],-1),scm,pit
    P,N,A,Yn=fgrid(lambda a,y:neck(a,y)[0],np.linspace(-PI,PI,25),np.array([1.470,1.440,1.418,1.400,1.385,1.368,1.350,1.334,1.31,1.27])); _,scm,pit=neck(A,Yn); N=N*np.sign((N*(P-np.array([0,0,-.012]))*np.array([1,0,1])).sum())
    sh=.66+.30*ss(1.418,1.372,Yn)*ss(-.4,.5,np.cos(A))+.10*ss(1.418,1.372,Yn)*ss(.4,-.4,np.cos(A))+.045*scm-.10*pit-.06*np.exp(-((np.abs(A)-(.02+1.45*np.clip((Yn-1.325)/.115,0,1)**.85))/.16)**2); fl=(gridnormals(P,True)*N).sum()<0
    c.m.grid(c.htf(P),uv('skin' if 0 else 'white',np.full(A.shape,.5),np.full(A.shape,.5)),sh[...,None]*skin*np.array([1,.945,.92]),c.m.w(P.size//3,dict(neck=1-ss(1.36,1.43,Yn.ravel()),head=ss(1.36,1.43,Yn.ravel()))),wrap=True,N=N,flip=False)
    if fl: c.m.F[-1]=c.m.F[-1][:,::-1]
    # ears
    if c.p.get('ears',True):
        for s in (1,-1):
            o=head_pt(np.array([s*1.63]),np.arccos(np.array([(1.4775-HC[1])/.133/p.get('fh',1.)])),p)[0]+np.array([-s*.0022,0,-.002]); t=np.radians(27); n_=np.array([s*np.cos(t),0,np.sin(t)]); u_=np.array([s*np.sin(t),0,-np.cos(t)]); q_=rot('x',0); B_=np.stack([u_,np.array([0,1.,0]),n_],1); cr,sr=np.cos(np.radians(-10)),np.sin(np.radians(-10)); B_=B_@np.array([[cr,-sr,0],[sr,cr,0],[0,0,1.]]); ek=1.04+.10*min(c.p.get('age',0),1.2)
            def f(P):
                q=(P-o)@B_/ek; h=chain(q,[(.000,.0035,.0015,.0020),(-.0085,.0100,.0035,.0029),(-.0085,.0205,.0050,.0032),(.0000,.0285,.0068,.0034),(.0110,.0265,.0082,.0034),(.0175,.0160,.0088,.0032),(.0170,.0020,.0080,.0030),(.0112,-.0115,.0058,.0028),(.0045,-.0200,.0038,.0034),(-.0020,-.0235,.0026,.0056),(-.0065,-.0180,.0020,.0040)])
                d=ell(q,(.0045,.0035,.0005),(.0150,.0260,.0042),rot('y',-16)); d=smin(d,h,.0024); d=smin(d,chain(q,[(.0060,.0200,.0055,.0016),(.0095,.0110,.0068,.0026),(.0092,.0000,.0062,.0026),(.0030,-.0110,.0044,.0024)]),.0022)
                d=smax(d,-ell(q,(.0010,-.0020,.0060),(.0068,.0082,.0062)),.0025); return smin(d,ell(q,(-.0078,-.0050,.0030),(.0036,.0052,.0036)),.002)*ek
            c.sdf(f,o-.040,o+.040,.0024,330,lambda V,N:skin*np.array([1.,.92,.885])*np.clip(.70+.30*ss(-.2,.9,N@n_)-.32*np.exp(-(((V-o)@B_[:,0]/ek-.001)/.0075)**2-(((V-o)@B_[:,1]/ek+.002)/.010)**2)-.16*np.exp(-(((V-o)@B_[:,0]/ek-.0135)/.0022)**2)*ss(-.012,.0,(V-o)@B_[:,1]),.3,1)[:,None],'head',head=True,ne=.0009)

# expression states. up: eo upper-lid opening, lo lower-lid raise, br brow (inner,mid,outer) offsets in mm, shut 1 closed 2 laughing arcs; mouth: s corner lift mm, w width×, o opening mm, t teeth, th lip thickness×
UPST=dict(neutral={},closed=dict(shut=1),smile=dict(eo=.84,lo=.9,br=(.6,1.2,.6)),laugh=dict(shut=2,br=(1.2,2.6,1.2)),sad=dict(eo=.80,br=(3.4,.6,-2.0),gy=-.7),surprise=dict(eo=1.30,br=(3.6,5.0,3.4),ir=.92),serious=dict(eo=.90,lo=.4,br=(-2.6,-1.0,1.6),furrow=1),drunk=dict(eo=.52,lo=.6,br=(2.2,1.8,-.8),flush=1,gy=-.4))
MOST=dict(neutral=dict(),smile=dict(s=2.6,w=1.14),laugh=dict(s=3.4,w=1.26,o=9.5,t=1),sad=dict(s=-2.8,w=.94),surprise=dict(s=-.4,w=.74,o=7.5),serious=dict(s=-1.0,w=.98,th=.8),talk1=dict(s=.3,w=1.0,o=3.2),talk2=dict(s=.3,w=.92,o=6.2,t=.6))
def paint_face(c):
    """1024px supersampled face in the manner of a Tang figure scroll: warm flat skin, one ink line each for lid, brow, nose and lips. +x is image right"""
    p=c.p; skin=hexc(p['skin']); K=4000.; kid=p.get('kid',0); fem=p.get('fem',0); age=p.get('age',0); gt=p.get('head',{}).get('gaunt',.35)
    mp=lambda v:((v[0]+.128)*K,(1.631-v[1])*K); C=Canvas(1024,1024,skin,mp); X=C.X/K-.128; Y=1.631-C.Y/K; AX=np.abs(X)
    dark=hexc(p.get('hair','#1d1a1e')); warm=mix(skin,'#c06a4a',.5); ink=hexc(p.get('lash','#1b1315')); inks=mix(ink,'#7c3f30',.45)
    g=lambda cx,cy,rx,ry:np.exp(-((X-cx)/rx)**2-((Y-cy)/ry)**2); g2=lambda cx,cy,rx,ry:np.exp(-((AX-cx)/rx)**2-((Y-cy)/ry)**2); st=C.stroke
    # ---- flat washes
    C.comp(.13*ss(.062,.098,AX),mix(skin,'#d0785c',.5)); C.comp(.34*ss(1.412,1.384,Y),warm); C.comp(.22*ss(1.52,1.60,Y)*ss(.07,.03,AX),mix(skin,'#fff6e6',.6)); C.comp(.20*g(0,1.485,.006,.03),mix(skin,'#fff6e6',.7))
    C.comp((.05+.14*min(gt,.75))*g2(.062,1.436,.015,.020),mix(skin,'#b06a4c',.7)); bl=p.get('blush',.34)*(.95 if kid else .62)
    C.comp(bl*np.exp(-(((AX-.053)/.024)**2+((Y-1.459)/.015)**2)),p.get('blushc','#dd7560')); C.comp(.14*g(0,1.456,.010,.010),'#d97a60'); C.comp(.20*g(0,1.4462,.012,.0035),'#8f4a38')
    C.comp(.30*g2(.032,1.5005,.017,.0070),mix(skin,'#b0644a',.62)); C.comp(.20*g2(.020,1.493,.006,.010),mix(skin,'#9c5640',.7)); C.comp((.10+.12*min(age,1))*g2(.040,1.4735,.017,.0040),mix(skin,'#a5583f',.8))
    # nose: a long line down one side of the bridge, tip and wings
    C.comp((.30 if fem or kid else .50)*st([(.0100,1.5065),(.0068,1.494),(.0062,1.478),(.0078,1.462),(.0098,1.4565)],2,3,6,blur=1.8),'#9a5440'); C.comp(.20*st([(-.0085,1.504),(-.0062,1.490),(-.0062,1.476)],1.5,1,5,blur=2.4),'#a3604a')
    C.comp(.62*st([(-.0062,1.4478),(-.003,1.4462),(0,1.4456),(.003,1.4462),(.0062,1.4478)],2,2,5,blur=1.),'#7c3f30')
    for s in (1,-1): C.comp(.80*st([(s*.0040,1.4482),(s*.0068,1.4492),(s*.0092,1.4478)],3,2.5,7,blur=1.2),'#5c2a22'); C.comp(.58*st([(s*.0125,1.4572),(s*.0150,1.4530),(s*.0142,1.4488),(s*.0112,1.4476)],1.5,2,5,blur=1.),'#8a4736')
    C.comp(.18*g2(.0045,1.4375,.0022,.005),'#a3604a')
    eh=p.get('eyeh',.0078)*(1.0 if kid else 1.12 if fem else 1.03); ew=p.get('eyew',1.)*(1.02 if kid else 1.05 if fem else 1.03); tl=p.get('tilt',.0035); ic=p.get('iris','#3a2216'); r0=p.get('irisr',.0096)*(1.02 if kid else 1.03 if fem else .96); ec=.0415 if kid else .0405; ey=1.4865
    def eye(s,eo=1.,lo=0.,ir=1.,gy=0.):
        E=lambda pts:[(s*(ec+(x-.0415)*ew),ey+y) for x,y in pts]; e=eh*eo; l=lo*.001
        up=[(.0190,-.0032),(.0232,e*.22+.0002),(.0315,e*.90),(.0405,e*1.07),(.0505,e*.86+tl*.35),(.0590,e*.36+tl*.8),(.0650,tl*1.0)]
        dn=[(.0190,-.0032),(.0265,-eh*.36-.0012+l),(.036,-eh*.62+l),(.046,-eh*.64+l),(.0555,-eh*.34+tl*.35+l*.6),(.0635,tl*.85)]
        t=np.linspace(0,1,50); a=catmull(E(up),t); b=catmull(E(dn),t); b=np.c_[b[:,0],np.minimum(b[:,1],a[:,1]+.02)]; M=C.poly(np.vstack([a,b[::-1]]),1.); 
        C.comp(M,'#fbf5ea'); C.comp(M*.50*ss(ey+e*.1,ey+e*1.1,Y),'#8d7f86'); C.comp(M*.55*g(s*(ec-.0205*ew),ey-.003,.0035,.003),'#d98a78')
        r=r0*ir; cx,cy=s*(ec+.0002*ew)+p.get('gaze',0),ey+eh*.24+gy*.001; D=np.hypot(X-cx,Y-cy); I=M*np.clip((r-D)*K/1.6+.5,0,1)
        C.comp(I,mix(ic,'#120b0a',.40)); C.comp(I*.70*np.clip(1-D/(r*.92),0,1)**.4*ss(cy+r*.3,cy-r*.8,Y),mix(ic,'#b06a35',.45)); C.comp(I*np.clip((r*.46-D)*K/2+.5,0,1),'#0c0808'); C.comp(I*.6*np.exp(-((D-r)/.0008)**2),'#0c0808')
        for dx,dy,rr,al in ((-.0026,.0030,.0019,1.),(.0026,-.0028,.0009,.5)): C.comp(M*al*np.clip((rr-np.hypot(X-cx-dx,Y-cy-dy))*K/2+.5,0,1),'#ffffff')
        C.comp(.62*st(E(dn[1:]),1,3.5,2.4,blur=.9),mix(ink,skin,.30)); wing=.0030 if fem else .0012
        C.comp(st(E(up+[(.0650+.0035,tl*1.0+wing)]),3,1.5,13 if fem or kid else 9.5,blur=.8),ink)
        if fem or kid:
            for k,(x0,y0) in enumerate(((.0560,e*.55+tl*.65),(.0600,e*.34+tl*.8),(.0635,tl*.95+.0006))): C.comp(.85*st(E([(x0,y0),(x0+.0032,y0+.0026-.0003*k),(x0+.0052,y0+.0058-.0008*k)]),3.4,.8,blur=.8),ink)
        fo=.0034+.0008*(eo<.95); C.comp(.62*st(E([(.0225,e*.35+fo*.7)]+[(x,y+fo+.0006*np.sin(i)) for i,(x,y) in enumerate(up[2:6])]+[(.066,tl+fo*.6)]),1.2,1.2,4.2,blur=1.),inks)
    def shut(s,k):
        z=[(.0200,-.0026),(.030,-.0058),(.0405,-.0070),(.052,-.0052),(.0625,-.0004+tl*.5),(.0680,.0022+tl*.6)] if k==1 else [(.0205,-.0040),(.028,.0012),(.0385,.0044),(.050,.0032),(.0600,-.0018+tl*.3),(.0650,-.0040+tl*.3)]
        E=[(s*(ec+(x-.0415)*ew),ey+y) for x,y in z]; C.comp(st(E,2.5,1.5,10,blur=.8),ink); C.comp(.45*st([(x,y+(.0085 if k==1 else .0050)-.0012*abs(i-1.5)) for i,(x,y) in enumerate(E[1:5])],1,1,4,blur=1.),inks)
        if k==2: C.comp(.35*st([(x,y-.0085+.0008*abs(i-1.5)) for i,(x,y) in enumerate(E[1:5])],1,1,4,blur=1.3),inks)
        if fem or kid:
            for i in (3,4): x,y=E[i]; C.comp(.8*st([(x,y),(x+s*.0034,y+(-.0036 if k==1 else .0008))],3,.8,blur=.8),ink)
    bc=p.get('brow',mix(dark,skin,.12)); by=p.get('browy',1.5145)-.0008; bw=p.get('broww',11)*(1.05 if fem else 1.52); ba=p.get('browarch',.004); bt=p.get('browtilt',.003)
    def brows(br=(0,0,0),furrow=0):
        b0,b1,b2=(v*.001 for v in br); rs=np.random.default_rng(3)
        for s in (1,-1):
            pts=[(s*.0180,by+p.get('browin',0)+b0),(s*.030,by+ba*.55+bt*.35+(b0+b1)*.5),(s*.046,by+ba+bt*.8+b1),(s*.0655,by-.0012+bt+b2)]
            C.comp((.88 if fem else .80)*st(pts,bw*.55,1.,bw*.95,blur=1.4),bc)
            for i in range(9 if fem else 34):
                t=rs.uniform(.0,.93); a=catmull(pts,[t])[0]; d=.0062*rs.uniform(.6,1.15)*(1-.45*t); off=rs.uniform(-.42,.42)*bw/K*(1-.5*t); C.comp(.80*st([(a[0],a[1]+off-.0006),(a[0]+s*d*.95,a[1]+off+d*(.42-.75*t))],2.4,.5,blur=.6),bc)
            if furrow: C.comp(.55*st([(s*.0055,1.507),(s*.0068,1.514),(s*.0058,1.521)],1,1,4,blur=1.),inks)
    lip=hexc(p.get('lip','#b9503f')); mw=p.get('mouthw',.0175)*(1. if kid else 1.06); sm0=min(p.get('smile',.0022),.0040); my=1.4222
    def mouth(s=0.,w=1.,o=0.,t=0.,th=1.):
        W=mw*w; sm=sm0*.8+s*.001; op=o*.001; tt=np.linspace(0,1,40); th=th*(1.12 if fem else .92); U0,D0=my+op*.18,my-op*.82; cy=my+sm
        cv=lambda q:catmull(q,tt); top=cv([(-W,cy),(-W*.5,U0+.0034*th),(-W*.17,U0+.0053*th),(0,U0+.0040*th),(W*.17,U0+.0053*th),(W*.5,U0+.0034*th),(W,cy)])
        ui=cv([(-W,cy),(-W*.5,U0+.0002+sm*.25),(-W*.17,U0-.0002),(0,U0-.0008),(W*.17,U0-.0002),(W*.5,U0+.0002+sm*.25),(W,cy)]); li=cv([(-W,cy),(-W*.6,D0+op*.22+sm*.2),(0,D0),(W*.6,D0+op*.22+sm*.2),(W,cy)]) if op else ui
        bot=cv([(-W,cy),(-W*.52,D0-.0038*th+op*.10),(0,D0-.0064*th),(W*.52,D0-.0038*th+op*.10),(W,cy)]); al=.95 if fem else .66
        C.comp(al*C.poly(np.vstack([top,ui[::-1]]),1.6),mix(lip,'#7a2a22',.16)); C.comp(al*C.poly(np.vstack([li,bot[::-1]]),1.6),lip); C.comp(.34*g(-.002,D0-.0036,.0055,.0012),'#ffe0d0')
        if op:
            M=C.poly(np.vstack([ui,li[::-1]]),.9); C.comp(M,'#4a1614'); C.comp(M*.8*g(0,D0-.0004,W*.5,op*.34),'#b5574c')
            if t: C.comp(M*t*ss(U0-op*.42,U0-op*.30,Y)*ss(W*.86,W*.72,AX),'#f6efe2')
            C.comp(.8*st(list(ui[::5])+[ui[-1]],2.5,2.5,4.5,blur=.8),mix(lip,'#3a100c',.75)); C.comp(.5*st(list(li[::5])+[li[-1]],2,2,3,blur=.8),mix(lip,'#45160f',.6))
        else: C.comp(.92*st([(-W*1.05,cy+.0003),(-W*.55,my+sm*.22-.0002),(-W*.17,my+.0004),(0,my-.0006),(W*.17,my+.0004),(W*.55,my+sm*.22-.0002),(W*1.05,cy+.0003)],3,3,5,blur=.8),mix(lip,'#3f120d',.74))
        for q in (1,-1):
            C.comp(.30*g(q*W*1.06,cy,.0028,.0028),'#8a4736')
            if s>1.5: C.comp(.42*st([(q*(W+.0062),cy+.0066),(q*(W+.0082),cy+.0005),(q*(W+.0066),cy-.0050)],1,1,4,blur=1.),inks)
        C.comp(.34*st([(-.0072,D0-.0122),(0,D0-.0132),(.0072,D0-.0122)],1.5,1.5,6,blur=2.),'#9b4f3b')
    def ages():
        a=min(age,1.15)
        if a<=0: return
        w=mix(skin,'#74402f',.8)
        for s in (1,-1):
            C.comp(.70*a*st([(s*.0162,1.4560),(s*.0240,1.4455),(s*.0282,1.4335),(s*.0282,1.4255)],1.5,1,5,blur=1.2),w); C.comp(.62*a*st([(s*.0230,1.4770),(s*.034,1.4712),(s*.047,1.4725),(s*.055,1.4765)],1.2,.8,4,blur=1.1),w)
            for i in range(3): C.comp(.62*a*st([(s*.0680,1.4880+(i-1)*.0022),(s*.0765,1.4895+(i-1)*.0066)],2.6,.8,blur=.9),w)
            if a>.8: C.comp(.5*a*st([(s*.060,1.4655),(s*.0555,1.450),(s*.046,1.4365)],1,1,5,blur=1.6),w); C.comp(.45*a*st([(s*.0070,1.507),(s*.0082,1.515),(s*.0065,1.523)],1,1,3.4,blur=1.),w)
        for i in range(3): C.comp(.55*a*st([(-.038+.004*i,1.5405+i*.0100),(-.014,1.5435+i*.0100),(.012,1.5422+i*.0100),(.038-.004*i,1.5408+i*.0100)],1.2,1.2,4,blur=1.1),w)
    def low():   # anything painted over mouth and jaw
        if p.get('stub'): m=np.clip(ss(1.440,1.415,Y)*ss(.080,.055,AX)+ss(1.445,1.437,Y)*ss(1.427,1.431,Y)*ss(.03,.018,AX),0,1)*(1-.85*g(0,1.421,.018,.007)); C.comp(m*p['stub'],dark)
        if p.get('stache'):
            for s in (1,-1):
                for i in range(12): C.comp(.75*st([(s*(.0012+.0014*i),1.4412-.0003*i),(s*(.009+.0016*i),1.4362-.0004*i),(s*(.018+.0012*i),1.4312-.0008*i)],2.4,.7,3.4,blur=.7),bc)
        hd=p.get('huadian')
        if hd: 
            for s in (1,-1): C.comp(np.clip((.0012-np.hypot(X-s*.0275,Y-1.4222))*K/2+.5,0,1)*.85,hd)
    def high():
        hd=p.get('huadian')
        if hd:
            for ang in (-42,0,42): d=np.array([np.sin(np.radians(ang)),np.cos(np.radians(ang))]); C.comp(st([np.array([0,1.541])+d*.0012,np.array([0,1.541])+d*.0088],2,1.5,9,blur=.8),hd)
            C.comp(np.clip((.0016-np.hypot(X,Y-1.5395))*K/2+.5,0,1),hd)
        if p.get('hairpaint',True) and p.get('hair_style')!='bald':
            rs=np.random.default_rng(5); yb=hairline(np.arcsin(np.clip(X/.1,-1,1)),p); C.comp(.62*ss(-.003,.005,Y-yb)*ss(.086,.078,AX),dark)
            for i in range(170): x0=rs.uniform(-.080,.080); y0=hairline(np.arcsin(x0/.1),p); C.comp(.60*st([(x0*.96,y0+.007),(x0*1.03,y0-rs.uniform(.001,.0095))],2.6,.5,blur=.6),dark)
    ages();high(); base=C.a.copy(); gr=(1+.010*noise2(1024,1024,(9,9),3,3)[...,None]*ss(.088,.066,AX)[...,None])
    crop=lambda a,XX,YY:a[int(round((1.631-YY[1])*K)):int(round((1.631-YY[0])*K)),int(round((XX[0]+.128)*K)):int(round((XX[1]+.128)*K))]
    def upper(fl=0,shut_=0,br=(0,0,0),furrow=0,**e):
        if fl: C.comp(.42*np.exp(-(((AX-.046)/.026)**2+((Y-1.4715)/.0065)**2))*ss(UPY[0],UPY[0]+.008,Y),'#d9604c'); C.comp(.20*g2(.040,1.4985,.018,.006),'#d6503f')
        for s in (1,-1): shut(s,shut_) if shut_ else eye(s,**e)
        brows(br,furrow)
    for i,n in enumerate(UPS):
        C.a=base.copy(); q=dict(UPST[n]); upper(q.pop('flush',0),q.pop('shut',0),**q); c.put(f'up{i}',crop(C.a*gr,UPX,UPY)); full=C.a if i==0 else full
    for i,n in enumerate(MOS):
        C.a=(full if i==0 else base).copy(); mouth(**MOST[n]); low(); c.put(f'mo{i}',crop(C.a*gr,MOX,MOY)); face=C.a if i==0 else face
    c.put('face',face*gr)
    # hair: long fine strands with a sheen band; swatches
    hh=np.ones((248,120,3))*dark; n1=noise2(248,120,(90,.8),11,2)[...,None]; n2_=noise2(248,120,(120,3.),12,2)[...,None]; v=np.linspace(0,1,248)[:,None,None]; lum=np.mean(dark)
    hh=hh*(1+(.30-.20*lum)*n1+(.16-.10*lum)*n2_)+(.030+.05*lum)*np.clip(n1,0,3)+(.055+.05*lum)*(np.exp(-((v-.40)/.10)**2)+.5*np.exp(-((v-.78)/.07)**2))*hexc('#b4bcd4')*np.clip(.6+n1,0,2); c.put('hair',np.clip(hh,0,1))
    c.put('white',np.clip(.955+.03*noise2(120,120,(8,8),4)[...,None],0,1)*np.ones(3)); c.put('skin',np.ones((60,60,3))*skin)
    u=np.linspace(0,1,120)[None,:,None]; tr=np.ones((112,120,3))*.97; tr=tr*(1-.45*np.exp(-((np.abs(u-.5)-.33)/.018)**2)); c.put('trim',np.clip(tr*(1+.02*noise2(112,120,(3,3),6)[...,None]),0,1))

def hairline(az,p):
    """hair boundary height y as a function of azimuth"""
    a=np.abs(az); hl=p.get('hairline',0.)-(0 if p.get('kid') or p.get('age',0)>.9 else .007); wp=p.get('widow',.0)
    y=np.interp(a,[0,.35,.72,.96,1.10,1.22,1.33,1.45,1.60,1.80,1.95,2.3,3.2],np.array([1.588+hl-wp,1.590+hl,1.579+hl*.8,1.546+hl*.4,1.512,1.479,1.473,1.488,1.5005,1.493,1.445,1.400,1.392]))
    return y
# ================= HAIR =================
def add_haircap(c,flare=0.,edge=.0030,hat=None,thick=.016,fringe=None,volume=(1,1,1),low=None,groove=.0022,pole=None):
    p=c.p; q=p.get('head',{}); n=41 if hat is not None else 61; az=np.linspace(-PI,PI,n); thick=thick*(1. if c.kid or hat else .78); rg=np.random.default_rng(int(p.get('hairseed',5))); h0,h1,h2=rg.uniform(0,6.28,3)
    # combed clumps: rounded strands with narrow partings, gathering towards the crown
    lob=lambda a:np.abs(np.sin(a*5.5+.55*np.sin(2*a+h0)+.4*np.sin(5*a+h1)))**.60; lob2=lambda a:np.abs(np.sin(a*11.5+.7*np.sin(3*a+h2)))**.7
    yb=hairline(az,p) if low is None else low(az); yb=yb-(.0045*(lob(az)-.6) if low is None and hat is None else 0)*(np.abs(az)<1.05)
    thb=np.arccos(np.clip((yb-HC[1])/.133/q.get('fh',1.),-.985,.985)); t=(1-(1-np.linspace(0,1,10))**1.35) if hat is not None else np.array([0,.16,.32,.48,.63,.76,.86,.935,.98,1.])
    def fn(a,s):
        tb=np.interp(a,az,thb,period=2*PI); th=np.maximum(tb*s,1e-3); sc=np.clip(s,0,1)
        infl=thick*(1-sc**6)+edge*ss(1.0,.93,sc)-.0016*ss(.94,1.,sc)+flare*sc**2*ss(.5,1.1,np.abs(a))
        gr=(groove*1.9*(lob(a)-.62)+groove*.8*(lob2(a+.25*s)-.62))*ss(.10,.45,s)*ss(1.04,.82,s) if hat is None else groove*np.sin(a*19+2*np.sin(3*a))*ss(.15,.5,s)*ss(1.02,.7,s)
        P=head_pt(a,th,q,infl+gr); d=P-HC; k=ss(1,.6,s)[...,None]; return HC+d*(1+(np.asarray(volume)-1)*k)
    P,N,A,T=fgrid(fn,az,t); sh=(1-.25*T**6)*(1 if hat is not None else (.60+.40*ss(.15,.75,lob(A)))*ss(-.6,.35,T)+.0)
    c.m.grid(c.htf(P),uv('hair',np.abs(np.modf(A/PI*3+10)[0]*2-1),T),sh[...,None]*np.ones(3),'head',wrap=True,N=N,keep=(None if hat is None else (P[1:,1:,1]<hat)))
def add_fringe(c,ybot,az=(-.8,.8),n=9,ytop=1.628,off=.021,jag=.012,sweep=0.,seed=1,edge=.0045,relief=.0042,rows=7,taper=.55):
    """one sheet of overlapping locks that ends in separate tips. ybot(az) → height of the tips"""
    r=np.random.default_rng(seed); w=r.uniform(.75,1.3,n); b=np.r_[0,np.cumsum(w)]/w.sum(); L_=r.uniform(-.9,1.1,n); hi=r.uniform(-.25,.45,n); u=np.concatenate([[b[i]+(b[i+1]-b[i])*k for k in (0,.22,.5,.78)] for i in range(n)]+[[1.]]); pr=np.array([0,.72,1.,.72]*n+[0]); I=np.minimum(np.arange(len(u))//4,n-1); a0=az[0]+(az[1]-az[0])*u; t=np.array([0,.2,.42,.62,.80,.93,1.])
    mid=az[0]+(az[1]-az[0])*(b[I]+b[I+1])/2; T,A0=np.meshgrid(t,a0,indexing='ij'); Pr=np.broadcast_to(pr,T.shape); Hi=hi[I]; tip=np.array([ybot(m) for m in mid])-jag*L_[I]+jag*1.0*(1-pr)*1.
    a=A0+(mid-A0)*taper*ss(.55,1.05,T)*1.+(sweep*(1+.35*Hi))*T**1.6; y=ytop+(tip-ytop)*T; o=off*(np.sin(PI*(.16+.70*T))**.8)*(1-.35*T**3)+edge*(1-T)+relief*(Pr-.55+Hi)*ss(0,.35,T)*ss(1.15,.7,T); o=np.maximum(o,.0025)
    P=hp_y(c,a,y,o); N=gridnormals(P,False); N=N*np.sign((N*(P-HC)).sum()); sd=nrm(np.gradient(P,axis=1)); N=nrm(N+sd*(np.gradient(Pr,axis=1)*-1.1*ss(.1,.4,T))[...,None]); sh=(.55+.45*Pr**.8)*(1-.12*(Hi<0))
    c.m.grid(c.htf(P),uv('hair',np.abs(np.modf(A0*2.1+10)[0]*2-1),.15+.8*T),sh[...,None]*np.ones(3),'head',N=N,flip=(gridnormals(P,False)*N).sum()<0)
    c.m.N[-1]=np.abs(1.)*c.m.N[-1]
def hw(P): # long hair weights
    y=P[:,1]; a=ss(1.56,1.40,y); b=ss(1.36,1.16,y); return dict(head=1-a,hair=a*(1-b),hair2=a*b)
def add_longhair(c,length=.42,width=.085,top=1.56,z=-.100,spread=1.10,thick=.022,tip=.25,x=0):
    L_=length; f=[(x,top+.055,z+.052,width*.45,thick*.5),(x,top-.03,z+.006,width*.92,thick*1.25),(x,top-.18,z+.002,width*.85,thick),(x,top-.18-L_*.35,z-.022,width*spread,thick*.9),(x,top-.18-L_*.7,z-.034,width*spread*.8,thick*.7),(x,top-.18-L_,z-.03,width*tip,thick*.2)]
    c.tube(f,'#ffffff',hw,nr=14,ns=12,sw='hair',groove=.09,head=True)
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
        P=tx(P); d=ell(P,(0,1.570,-.004),(.1105,.082,.1175)); d=smax(d,-(P[:,1]-1.556-.05*np.clip(-P[:,2]*0,0,1)+.012*ss(.0,-.1,P[:,2])),.010)
        cr=smin(ell(P,(.020,1.684,-.056),(.042,.060*lift,.045)),ell(P,(-.020,1.684,-.056),(.042,.060*lift,.045)),.010)
        cr=smin(cr,ell(P,(0,1.636,-.034),(.070,.045,.068)),.022); d=smin(d,cr,.022)
        d=smin(d,torus(P*np.array([1,1,.955]),(0,1.566,-.004),.1080,.0056),.006)
        d=smin(d,ell(P,(0,1.575,-.128),(.020,.014,.014)),.008)
        return smax(d,-ell(P,(0,1.545,-.002),(.108,.085,.114)),.004)
    def col_(V,N):
        a=.75+.6*ss(-.2,1,N[:,1]); V=tx(V); a*=1-.45*np.exp(-((V[:,1]-1.632)/.012)**2)*ss(-.02,.05,V[:,2]); return np.outer(a,lin(hexc(col)))*np.array([1,1,1.05])
    c.sdf(f,(-.15,1.51,-.17),(.15,1.76,.14),.0055,960,col_,'head',head=True)
    if tails:
        for s in (1,-1): c.ribbon([(s*.012,1.572,-.136),(s*.034,1.545,-.150),(s*.046,1.47,-.150),(s*.052,1.38,-.146),(s*.058,1.30,-.150)],(1,0,.15*s),[.014,.024,.028,.032],mix(col,'#3a3946',.35),hw,ns=12,head=True)
def add_brows3d(*a): pass
def add_beard(c,length=.12,width=.034,col=None,wave=.004,full=0.,curl=0.,z0=.082,depth=.019,top=1.402,n=None):
    """chin tuft of separate brush-like locks"""
    cc=(lambda P,v:np.outer(.74+.26*ss(0,.25,v),lin(hexc(col)))) if col else '#ffffff'; r=np.random.default_rng(7); n=n or (7 if length<.05 else 9)
    W=lambda P:dict(head=1-ss(1.40,1.40-.05-length*.4,P[:,1]),beard=ss(1.40,1.40-.05-length*.4,P[:,1])); y0=top+.004
    for i in range(n):
        u=(i/(n-1)*2-1) if n>1 else 0; bk=i%2; x0=u*width*.72; L_=length*(1-.30*abs(u)-.10*bk)*r.uniform(.94,1.06); z=z0+.004-.010*bk-.012*u*u; w=width*(.34 if n>7 else .40); sw=wave*np.sin(i*2.1)
        c.tube([(x0*.95,y0+.004,z-.012,w*.5,.004),(x0*1.05,y0-.012,z+.001,w,depth*.42),(x0*1.0+sw,y0-.012-L_*.40,z+.009,w*.80,depth*.36),(x0*.62-sw,y0-.012-L_*.76,z+.012+curl*.5,w*.42,depth*.2),(x0*.40+sw,y0-.012-L_,z+.013+curl,.0007,.0007)],cc,W,nr=5,ns=8,sw='white' if col else 'hair',head=True)
def add_fullbeard(c,length=.08,col=None,rise=1.478,taper=.55,thick=.013,nu=19,nv=10,strands=9):
    """sculpted full beard: a shell that grows out of the cheeks and falls from the jaw"""
    q=c.p.get('head',{}); az=np.linspace(-1.49,1.49,nu); rise=rise+.008   # the whiskers run up into the sideburn 
    def fn(a,t):
        k=np.abs(a)/1.49; ys=1.4055+.004*np.cos(a*3)*0+(rise-1.4055)*ss(.22,1.,k)**1.15; yj=1.394+.030*k**2; u=np.clip(t/.38,0,1); w=np.clip((t-.38)/.62,0,1)
        y=ys+(yj-ys)*u; th=np.arccos(np.clip((y-HC[1])/.133/q.get('fh',1.),-.999,.999)); g=.0028*np.sin(a*strands*2.2+2.5*np.sin(a*3)+w*1.5)*ss(0,.3,t); off=-.002+thick*np.sin(PI*np.clip(u*.5+.12,0,.62))*(1-.55*k**2)+g
        P=head_pt(a,th,q,off); ln=length*np.clip(np.cos(a*1.0),0,1)**1.1*(1+.05*np.sin(a*strands*2.2)); P[...,0]*=1-taper*w**1.4; P[...,1]-=ln*w; P[...,2]=P[...,2]*(1-.10*w)+ .012*np.sin(PI*w)*np.cos(a)+(.082-P[...,2])*.45*w**1.5; return P
    P,N,A,T=fgrid(fn,az,np.linspace(0,1,nv)); s_=np.sign((N*(P-HC))[2:6].sum()); N=N*s_; N[...,0]+=.18*np.sin(A*strands*2.2+2.5*np.sin(A*3)); N=nrm(N)
    sh=(.62+.38*(.5+.5*np.sin(A*strands*2.2+2.5*np.sin(A*3)+T*1.5)))*(1-.25*ss(.3,.42,T)*ss(.6,.42,T)); C=(lin(hexc(col)) if col else np.ones(3))*sh[...,None]; W=lambda P:dict(head=1-ss(1.385,1.385-.04-length*.6,P[:,1]),beard=ss(1.385,1.385-.04-length*.6,P[:,1]))
    U=uv('white' if col else 'hair',np.abs(np.modf(A*1.6+10)[0]*2-1),T); PP=P.reshape(-1,3); c.m.grid(c.htf(P),U,C,c.m.w(len(PP),W(PP)),N=N,flip=False)
    if (gridnormals(P,False)*N).sum()<0: c.m.F[-1]=c.m.F[-1][:,::-1]
def face_z(c):
    """(x,y) -> z of the front of the face, so that whiskers sit on the lip and not in front of it"""
    from scipy.interpolate import griddata
    A,T=np.meshgrid(np.linspace(-.9,.9,61),np.linspace(1.2,2.75,110)); P=head_pt(A,T,c.p.get('head',{})).reshape(-1,3); return lambda x,y:float(griddata(P[:,:2],P[:,2],[(x,max(y,1.400))],method='nearest')[0])
def add_stache(c,col=None,length=.045,droop=.5,w=.0062,z=None):
    r=np.random.default_rng(9); fz=face_z(c); up=.014 if c.p.get('fullb') else 0.   # over a full beard the tips lie on top of it
    for s in (1,-1):
        for i,(dy,l,o) in enumerate(((.0014,.80,.6),(0,1.,1.),(-.0014,.88,1.25))):
            ln=length*l*r.uniform(.95,1.05); ww=w*.62; dz=(1-i)*.0008
            q=[(.0016,1.4398+dy,.0004,.0012,.0016),(.009,1.4392+dy,.0012,ww*.7,.0026),(.0195,1.4350+dy-.0006*i,.0014,ww*.8,.0027),(.0275,1.4275+dy-ln*droop*.35*o,.0022+up*.45,ww*.6,.0022),(.029+ln*.35/o,1.4225-ln*droop*o,.0042+up,.0005,.0006)]
            c.tube([(s*x,y,fz(x,y)+a+dz,b,d) for x,y,a,b,d in q],col or '#ffffff','head',nr=5,ns=8,sw='white' if col else 'hair',head=True,flat=(0,1,.3))
# ================= ROBE =================
MALE=np.array([[1.350,.054,.052,-.006],[1.336,.060,.056,-.006],[1.318,.088,.066,-.007],[1.298,.134,.077,-.007],[1.268,.172,.088,-.005],[1.21,.181,.101,0],[1.12,.168,.107,.004],[1.03,.152,.104,.006],[.965,.141,.100,.006],[.93,.141,.101,.005],[.88,.152,.110,.003],[.78,.168,.126,.001],[.60,.184,.146,0],[.40,.201,.164,-.002],[.22,.221,.184,-.006],[.10,.240,.203,-.010],[.052,.248,.211,-.012]])
FEM=np.array([[1.344,.049,.048,-.006],[1.330,.055,.052,-.006],[1.313,.080,.061,-.007],[1.292,.120,.072,-.007],[1.262,.151,.084,-.003],[1.215,.152,.100,.006],[1.17,.143,.104,.008],[1.10,.129,.096,.006],[1.03,.120,.092,.004],[.96,.126,.098,.002],[.88,.146,.116,0],[.78,.164,.134,0],[.60,.190,.162,0],[.40,.220,.192,-.004],[.22,.254,.226,-.010],[.10,.284,.258,-.018],[.045,.296,.272,-.022]])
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
def add_robe(c,R,nu=41,rows=20,ao=None,vc=None,lining='#777',W=wbody,hemthick=.03):
    ph=np.linspace(-PI,PI,nu); c.R=min(getattr(c,'R',R),R,key=lambda r:r.hem)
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
    ns=int(ns*.54)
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
        for s in (-1,1): band(c,R,[(s*PI*.995,yt+.011),(s*PI*.55,yt+.0105),X(s*(spread*.60),1.320),X(s*spread*.35,1.27),X(s*.0,yx+.040),X(-s*.02,yx-.005)],w2,.0036,inner,ns=26,sw='trim',off=.0008)
    band(c,R,[(-PI*.995,yt),(-PI*.55,yt-.002),X(-spread*.98,1.303),X(-spread*.62,1.25),X(-.002,yx+.004),X(.018,yx-.022)],w,th*.5+.0012,col,ns=34,sw='trim',off=.0030)
    band(c,R,[(PI*.995,yt),(PI*.55,yt-.002),X(spread*.98,1.303),X(spread*.62,1.25),X(0,yx),X(end[0]*.55,(yx+end[1])/2),X(end[0],end[1])],w,th+.0008,col,ns=44,sw='trim',off=.0030)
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
def add_sleeves(c,hang=.30,rt=.056,cuff=.0,reach=.035,puff=None,thick=1.,lining='#d8d2c6',ns=14,nr=17,seed=2,rcuff=None,hangpow=2.2,folds=1.,inner=None,cut=1.0,trimrow=True):
    """classic wide sleeve: tight at the shoulder, falling open below the wrist"""
    hang=hang*1.14 if hang>.14 else hang; S0=np.array([.074,1.240,-.004]); S1=SH+np.array([.010,-.034,0]); path=np.array([S0,S1,(S1+EL)/2+[.004,.0,0],EL+[.0,.0,.0],(EL+WR)/2,WR+f0*reach])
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
    up=np.array([-f0[1],f0[0],0]); B=np.stack([f0,up,np.array([0,0,1.])],1); fem=c.p.get('fem') or c.kid; k=c.p.get('handk',.95 if fem else 1.04); sl=.86 if fem else 1.; skin=lin(hexc(c.p['skin']))
    def f(P):
        # a relaxed, half-closed hand: each finger curls a little more than the last and the thumb comes across to meet them – it holds a cup or a brush, and rests well empty
        q=(P-WR)@B/k; d=ell(q,(.040,.0005,-.001),(.041,.0140,.0290)); d=smin(d,cone(q,(-.045,0,0),(.010,0,0),.0200,.0172),.016); d=smin(d,ell(q,(.030,-.0085,.018),(.026,.0105,.0115)),.010)
        for z,l,r,an,zz in ((.0225,.071,.0074,(14,48,82),.0015),(.0075,.079,.0077,(20,58,94),.0005),(-.0075,.073,.0073,(26,65,100),-.0005),(-.0210,.057,.0063,(31,70,104),-.0020)):
            r=r*sl; p=np.array([.064,.0015-abs(z)*.10,z]); pts=[(*p,r*1.12)]
            for le,a,rr in zip((.46,.30,.25),an,(1.0,.90,.62)): a=np.radians(a); p=p+np.array([np.cos(a)*l*le,-np.sin(a)*l*le,zz]); pts.append((*p,r*rr))
            d=smin(d,chain(q,pts),.0016)
        return smin(d,chain(q,[(.012,-.004,.019,.0118),(.034,-.016,.036,.0100*sl),(.054,-.033,.0405,.0084*sl),(.0715,-.0475,.0350,.0060*sl)]),.006)*k
    lo=WR+np.array([-.10,-.17,-.06]);hi=WR+np.array([.16,.06,.075]); V,F,N=sculpt(f,lo,hi,.0026,c.p.get('handtris',700),ne=.0014)
    q=(V-WR)@B/k; tip=ss(-.034,-.058,q[:,1]); gap=np.min(np.stack([np.abs(q[:,2]-z) for z in (.0157,.0001,-.0151)]),0); C=skin*(1-.12*ss(0,-1,(N@up)))[:,None]*(1-tip[:,None]*np.array([0,.13,.14]))*(1-.42*np.exp(-(gap/.0024)**2)*ss(.062,.072,q[:,0]))[:,None]*np.array([1,.97,.95])
    for sd,sn in ((1,'L'),(-1,'R')):
        M=np.array([sd,1,1]); w=ss(-.03,.012,q[:,0]); c.m.add(V*M,N*M,F if sd>0 else F[:,::-1],uv('white',np.full(len(V),.5),np.full(len(V),.5)),C,{f'forearm_{sn}':1-w,f'hand_{sn}':w})
# ================= LEGS & SHOES =================
def wleg(sn):
    def f(P):
        y=P[:,1]; h=ss(.80,.90,y); s=ss(.52,.38,y); ft=ss(.10,.06,y); return {'hips':h,f'thigh_{sn}':(1-h)*(1-s),f'shin_{sn}':(1-h)*s*(1-ft),f'foot_{sn}':(1-h)*s*ft}
    return f
def add_legs(c,r=(.088,.070,.056,.058),wr=.004,sw='legs',col='#ffffff',bottom=.085,puff=0,z=0):
    hem=getattr(getattr(c,'R',None),'hem',9.); hid=lambda y:1-.30*ss(hem+.03,hem+.13,y)   # trousers under a short robe slim down where the skirt hides them
    for sd,sn in ((1,'L'),(-1,'R')):
        ys=np.array([.93,.80,.66,.50,.44,max(.30,bottom+.07),max(.16,bottom+.035),bottom]); xs=np.array([.062,.080,.084,.086,.086,.087,.088,.088])*sd; zs=np.array([0,0,.004,.010,.008,-.004,-.010,-.012]); 
        rr=np.interp(ys,[bottom,.3,.45,.8,.93],[r[3],r[2],r[1],r[0],r[0]*.9]); n=30; t=np.linspace(0,1,n); yy=np.interp(t,np.linspace(0,1,8),ys)
        fx,fz,fr=[PchipInterpolator(ys[::-1],a[::-1]) for a in (xs,zs,rr)]
        def fn(a,b,sd=sd):
            y=np.interp(b,[0,1],[.93,bottom]); R_=fr(y)+wr*np.sin(y*60+1.5*np.sin(a+sd)+sd)*np.exp(-((y-.45)/.09)**2)*1.2+wr*np.sin(y*75+2*np.cos(a))*np.exp(-((y-bottom-.03)/.06)**2)*1.3 +puff*np.exp(-((y-.17)/.09)**2); R_=R_*hid(y)
            return np.stack([fx(y)+R_*np.sin(a),y,fz(y)+R_*1.06*np.cos(a)],-1)
        P,N,A,B=fgrid(fn,np.linspace(-PI,PI,14),np.linspace(0,1,17)); C=lin(hexc(col))*(1-.35*ss(.55,.93,P[...,1])*ss(.3,-.6,np.sin(A)*sd))[...,None]
        c.m.grid(P,uv(sw,A/(2*PI)+.5,B),C,c.m.w(P.size//3,wleg(sn)(P.reshape(-1,3))),wrap=True,N=N)
def add_shoes(c,col='#1c1a20',toe=.02,sole='#e9e2d2',boot=0,sneaker=False,band_=None,tris=170):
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
        cs=.036; wv=np.maximum(np.exp(-(np.sin(PI*(s.arc+s.y)/cs)/.16)**2),np.exp(-(np.sin(PI*(s.arc-s.y)/cs)/.16)**2)); dot=ss(.0058,.0040,np.hypot((np.modf((s.arc+s.y)/cs+40)[0]-.5),(np.modf((s.arc-s.y)/cs+40)[0]-.5))*cs*.7); s.mul(s.c.p.get('weave',.075)*(wv*.8+dot),shade)   # woven lozenge ground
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
def ball(c,p,r,col,W,nu=5,nv=4,sq=(1,1,1),head=False):
    a=np.linspace(0,2*PI,nu+1);b=np.linspace(0,PI,nv+1); N=np.stack([np.outer(np.sin(b),np.sin(a)),np.outer(np.cos(b),np.ones(nu+1)),np.outer(np.sin(b),np.cos(a))],-1); P=np.asarray(p)+N*r*np.array(sq)
    if head:P=c.htf(P)
    sh=(.78+.22*N[...,1])[...,None]; c.m.grid(P,uv('white',np.full(P.shape[:2],.5),np.full(P.shape[:2],.5)),lin(hexc(col))*sh,c.m.w(P.size//3,W(P.reshape(-1,3)) if callable(W) else W),N=N)
def strap(c,R,pts,w,th,col,ns=30,off=.004,sw='white'):
    """strap across the trunk; pts = (phi,y)"""
    band(c,R,pts,w,th,col,ns=ns,off=off,sw=sw)
def sword(c,o,ang=-62,yaw=0,L_=.80,hilt='#2b2a30',sheath='#20303c',metal='#c79a4b',W='hips',tassel='#c8432b'):
    """scabbarded 剑 hung at the left hip, hilt forward"""
    o=np.array(o,float); Rm=rot('y',yaw)@rot('x',-ang); d=Rm@np.array([0,-1,0]); T=lambda s:o+d*s
    c.tube([(*T(0),.017,.010),(*T(.1),.017,.010),(*T(L_*.95),.014,.008),(*T(L_),.006,.004)],sheath,W,nr=8,ns=5,flat=(1,0,0) if abs(d[0])<.7 else (0,0,1))
    for s in (.01,.22,.42,L_-.035): c.tube([(*T(s),.0195,.0125),(*T(s+.03),.0195,.0125)],metal,W,nr=8,ns=2,flat=(1,0,0))
    c.tube([(*T(-.022),.030,.012),(*T(-.004),.026,.012)],metal,W,nr=8,ns=2,flat=Rm@np.array([0,0,1])); c.tube([(*T(-.022),.0115),(*T(-.15),.0115)],hilt,W,nr=7,ns=3); c.tube([(*T(-.15),.012),(*T(-.165),.019),(*T(-.18),.013)],metal,W,nr=8,ns=4)
    if tassel: q=T(-.178); c.tube([(*q,.003),(q[0]+.006,q[1]-.05,q[2]+.012,.004),(q[0]+.008,q[1]-.13,q[2]+.014,.012),(q[0]+.008,q[1]-.18,q[2]+.012,.008)],tassel,W,nr=6,ns=8)
def add_robed(c,R,paint,hang=.2,rt=.056,slv=None,trim=None,trimw=.055,shade='#8a86a8',lining='#cfc6b4',hemcol=None,hemw=0,line=None,base=None,wash=.5,ink=.55,pat=None,stain=None,sseed=3,seed=2,rows=20,nu=41,**k):
    base=base or c.p['robe']; t=Cloth(c,R,base,seed=seed,ink=ink)
    if paint: paint(t)
    t.finish(hemcol,hemw,shade=shade,wash=wash); add_robe(c,R,rows=rows,nu=nu); paint_sleeve(c,slv or base,trim=trim,trimw=trimw,shade=shade,line=line,pat=pat,stain=stain); add_sleeves(c,hang=hang,rt=rt,lining=lining,seed=sseed,**k); return t
def medallions(t,col,r=.034,gap=.115,a=.55,ymin=.12,ymax=1.25,ring=True):
    """Tang 团花 roundels, painted in arc-length space"""
    s,y=t.arc,t.y; row=np.round((y-.1)/gap); ox=(row%2)*.5; cx=(np.round(s/gap-ox)+ox)*gap; d=np.hypot(s-cx,y-.1-row*gap); an=np.arctan2(y-.1-row*gap,s-cx); m=ss(r*(.78+.20*np.cos(6*an))+.002,r*(.78+.20*np.cos(6*an))-.002,d); m=m*(1-.8*ss(.0035,.002,np.abs(d-r*.42)))
    t.comp(a*m*ss(ymin,ymin+.02,y)*ss(ymax+.02,ymax,y),col)

def stoop(c,deg,head=.12):
    """bake a bent back into the rest pose: geometry and joint offsets move, rest rotations stay identity, so every shared clip still works"""
    G={}; r=lambda k:rot('x',deg*k); par={b:p for b,p,_ in c.skel}; J={b:np.array(p,float) for b,_,p in c.skel}; K={}
    for b,_,_ in c.skel: G[b]=r({'spine':.45,'chest':1.,'neck':.85,'head':head,'lids':head,'beard':head*.5,'hair':.9,'hair2':1.05}.get(b,0.))
    for b,p,_ in c.skel: K[b]=J[b] if p is None else K[p]+G[p]@(J[b]-J[p])
    for i in range(len(c.m.P)):
        P,N,W=c.m.P[i],c.m.N[i],c.m.W[i]; Q=np.zeros_like(P); M=np.zeros_like(N)
        for k,b in enumerate(BONES):
            w=W[:,k:k+1]
            if w.max()>0: Q+=w*((P-J[b])@G[b].T+K[b]); M+=w*(N@G[b].T)
        c.m.P[i]=Q; c.m.N[i]=nrm(M)
    c.skel=[(b,p,tuple(K[b])) for b,p,_ in c.skel]
def wisps(c,k=1.,seed=4,front=True):
    """a few loose hairs at temple and nape"""
    r=np.random.default_rng(seed); a=[(s*r.uniform(1.02,1.16),s*r.uniform(1.10,1.30),r.uniform(1.42,1.47)) for s in (1,-1,1,-1)] if front else []
    for a0,a1,y1 in a: lock(c,[a0,(a0+a1)/2,a1],[1.560,1.515,y1],w=.0032*k,off=.007,ns=6,nr=4,tip=.1)
