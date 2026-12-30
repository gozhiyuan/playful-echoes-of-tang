"""Animals: one smooth-union SDF per creature, vertex colours only, bone weights from the primitives; own clips."""
from core import *
from scipy.spatial.transform import Rotation as Ro
PI=np.pi; FPS=16
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/assets/models')
def E(x=0,y=0,z=0): return Ro.from_euler('YXZ',[np.radians(y),np.radians(x),np.radians(z)]).as_matrix()
def V(*a): return np.array(a,float)
def S(t,k=1,ph=0): return np.sin(2*PI*(t*k+ph))
def frame(f,p): f=nrm(f);p=nrm(p-f*(p@f)); return np.stack([f,p,np.cross(f,p)],1)
def turn(a,b,hint): return frame(b,hint)@frame(a,V(0,.0,1) if abs(nrm(a)[2])<.9 else V(0,1,0)).T
class Beast:
    def __init__(s,name,skel,k=.02,scale=1.): s.name=name;s.skel=skel;s.m=Mesh([b for b,_,_ in skel]);s.J={b:np.array(p,float) for b,_,p in skel};s.par={b:p for b,p,_ in skel};s.parts=[];s.k=k;s.scale=scale;s.clips={}
    def add(s,bone,f,k=None): s.parts.append((bone,f,k or s.k)); return s
    def field(s,P):
        d=None
        for b,f,k in s.parts: e=f(P); d=e if d is None else smin(d,e,k)
        return d
    def weights(s,P,sharp=.012):
        D={}
        for b,f,k in s.parts: e=f(P); D[b]=np.minimum(D[b],e) if b in D else e
        n=list(D);A=np.stack([D[b] for b in n],1);A=np.exp(-(A-A.min(1,keepdims=True))/sharp); W=np.zeros((len(P),len(s.skel)));
        for i,b in enumerate(n): W[:,s.m.bi[b]]=A[:,i]
        return W/W.sum(1,keepdims=True)
    def sculpt(s,lo,hi,vox,tris,col,sharp=.012,ne=.002):
        Vv,F,N=sculpt(s.field,lo,hi,vox,tris,ne=ne); s.V0=Vv; s.m.add(Vv,N,F,(0,0),lin(np.clip(col(Vv,N),0,1)),s.weights(Vv,sharp))
    def decal(s,c,ux,uy,poly,col,bone,off=.0012,rings=2,dome=0.):
        """flat shape projected on the skin. poly: Nx2 outline in units of ux/uy"""
        c=np.array(c,float); poly=np.asarray(poly,float); n=len(poly); R=np.linspace(0,1,rings+1); Q=np.concatenate([c+r*(poly[:,:1]*ux+poly[:,1:]*uy) for r in R]); r=np.repeat(R,n)
        for _ in range(12): Q=Q-grad(s.field,Q,.002)*s.field(Q)[:,None]
        N=grad(s.field,Q,.004); Q=Q+N*(off+dome*(1-r**2))[:,None]; Nn=nrm(N+ (dome>0)*.5*(poly[np.tile(np.arange(n),rings+1),0:1]*nrm(ux)+poly[np.tile(np.arange(n),rings+1),1:]*nrm(uy))*r[:,None])
        i=np.arange((rings+1)*n).reshape(rings+1,n); j=np.roll(i,-1,1); F=np.concatenate([np.stack([i[k],i[k+1],j[k+1]],1) for k in range(rings)]+[np.stack([i[k],j[k+1],j[k]],1) for k in range(1,rings)])
        if (np.cross(Q[F[:,1]]-Q[F[:,0]],Q[F[:,2]]-Q[F[:,0]])*N[F[:,0]]).sum()<0:F=F[:,::-1]
        C=col(r,np.tile(poly,(rings+1,1))) if callable(col) else hexc(col); s.m.add(Q,Nn,F,(0,0),lin(np.broadcast_to(C,Q.shape)),bone)
    def tube(s,pts,col,bone,nr=6,ns=None,flat=(1,0,0)):
        pts=np.asarray(pts,float); ns=ns or len(pts)*2; Q=catmull(pts,np.linspace(0,1,ns)) if len(pts)>2 else pts[0]+(pts[1]-pts[0])*np.linspace(0,1,ns)[:,None]; c=Q[:,:3];ra=np.maximum(Q[:,3],2e-4);rb=np.maximum(Q[:,4],2e-4) if Q.shape[1]>4 else ra
        T=nrm(np.gradient(c,axis=0));A=nrm(np.array(flat,float)-T*(T@np.array(flat,float))[:,None]);B=np.cross(T,A);an=np.linspace(0,2*PI,nr+1)
        P=c[:,None]+A[:,None]*(ra[:,None]*np.cos(an))[...,None]+B[:,None]*(rb[:,None]*np.sin(an))[...,None]; P=np.concatenate([np.repeat(c[:1,None],nr+1,1),P,np.repeat(c[-1:,None],nr+1,1)]); N=gridnormals(P,True); N[0]=-T[0];N[-1]=T[-1]; k=len(P)//2; fl=((P[k]-c[min(k-1,ns-1)])*N[k]).sum()<0
        v=np.linspace(0,1,len(P)); C=np.stack([np.broadcast_to(lin(col(x) if callable(col) else hexc(col)),(nr+1,3)) for x in v]); s.m.grid(P,(0,0),C,bone,flip=fl,N=N)
    def solve(s,pose):
        G={};X={}
        for b,p,_ in s.skel:
            if p is None: X[b]=pose.get('root',s.J[b]); G[b]=pose.get(b,np.eye(3))
            else:
                X[b]=X[p]+G[p]@(s.J[b]-s.J[p]+pose.get('pos:'+b,0)); w=pose.get('W:'+b); G[b]=w if w is not None else G[p]@pose.get(b,np.eye(3))
            if 'ik:'+b in pose: # (mid,end,target,pole)
                mid,end,tg,pole=pose['ik:'+b]; l1=L(s.J[mid]-s.J[b]);l2=L(s.J[end]-s.J[mid]); d=tg-X[b];D=L(d);D2=min(D,(l1+l2)*.998);d=d/D; a=np.arccos(np.clip((l1*l1+D2*D2-l2*l2)/(2*l1*D2),-1,1)); n=nrm(pole-d*(pole@d)); k=X[b]+l1*(np.cos(a)*d+np.sin(a)*n); e=X[b]+d*D2
                h=pose.get('hint:'+b,V(1,0,0)); fr=lambda a1,b1: np.stack([nrm(b1),nrm(np.cross(nrm(b1),h)),np.cross(nrm(b1),nrm(np.cross(nrm(b1),h)))],1)@np.stack([nrm(a1),nrm(np.cross(nrm(a1),V(1,0,0))),np.cross(nrm(a1),nrm(np.cross(nrm(a1),V(1,0,0))))],1).T
                G[b]=fr(s.J[mid]-s.J[b],k-X[b]); pose['W:'+mid]=fr(s.J[end]-s.J[mid],e-k)
        return G,X
    def clip(s,name,dur,fn,fps=FPS):
        n=int(round(dur*fps));ts=np.arange(n+1)/n; rot={b:[] for b,_,_ in s.skel};root=[];scl={};pos={}
        for t in list(ts[:-1])+[0.]: # 首尾相接，一次性的动作也从站姿起、回到站姿
            p=fn(t); G,X=s.solve(p)
            for b,q,_ in s.skel: rot[b].append(Ro.from_matrix(G[q].T@G[b] if q else G[b]).as_quat())
            root.append(p.get('root',s.J[s.skel[0][0]]))
            for k,v in p.items():
                if k.startswith('scl:'): scl.setdefault(k[4:],[]).append([v]*3)
                if k.startswith('pos:'): b=k[4:]; pos.setdefault(b,[]).append(s.J[b]-s.J[s.par[b]]+v)
        pos[s.skel[0][0]]=root; s.clips[name]=dict(t=ts*dur,rot={b:np.array(v) for b,v in rot.items()},pos={k:np.array(v) for k,v in pos.items()},scl={k:np.array(v) for k,v in scl.items()})
    def save(s,rough=.9):
        P=s.m.merged()[0]; n=export(f'{OUT}/{s.name}.glb',s.m,s.skel,None,s.clips,scale=s.scale,name=s.name,rough=rough); print(s.name,[len(f) for f in s.m.F if len(f)>150],sum(len(f) for f in s.m.F),'tris',n//1024,'KB h=%.2f'%(P[:,1].max()*s.scale)); return dict(height=round(float(P[:,1].max()*s.scale),3),scale=s.scale,clips=list(s.clips),speed=getattr(s,'speed',{}))
def blinkv(t,*at,w=.018): return any(abs((t-a+.5)%1-.5)<w for a in at)
def almond(n=14,up=.75,lo=.55,tilt=.12): # eye outline, x from inner(-1) to outer(1)
    a=np.linspace(0,2*PI,n,endpoint=False);x=np.cos(a);y=np.where(np.sin(a)>0,up,lo)*np.sin(a)*np.abs(np.sin(a))**.15; return np.stack([x,y+tilt*x],-1)
def disc(n=12,sx=1,sy=1,ox=0,oy=0): a=np.linspace(0,2*PI,n,endpoint=False); return np.stack([ox+sx*np.cos(a),oy+sy*np.sin(a)],-1)

# ------------------------------------------------ 墨团 the ink cat
def cat():
    K=[('hips',None,(0,.205,-.115)),('spine','hips',(0,.215,-.02)),('chest','spine',(0,.212,.075)),('neck','chest',(0,.232,.125)),('head','neck',(0,.275,.158)),('ear_L','head',(.030,.318,.150)),('ear_R','head',(-.030,.318,.150)),('lids','head',(0,.285,.20))]
    tp=[(0,.222,-.165),(0,.235,-.225),(0,.262,-.285),(0,.305,-.335),(0,.360,-.365),(0,.425,-.375)]
    for i in range(5): K.append((f'tail{i+1}',f'tail{i}' if i else 'hips',tp[i]))
    for s,m in (('L',1),('R',-1)): K+=[(f'fu_{s}','chest',(m*.036,.185,.090)),(f'fl_{s}',f'fu_{s}',(m*.037,.105,.078)),(f'fp_{s}',f'fl_{s}',(m*.036,.026,.088)),(f'hu_{s}','hips',(m*.042,.190,-.110)),(f'hl_{s}',f'hu_{s}',(m*.046,.112,-.080)),(f'hk_{s}',f'hl_{s}',(m*.045,.066,-.142)),(f'hp_{s}',f'hk_{s}',(m*.045,.020,-.126))]
    b=Beast('cat',K,k=.024,scale=1.12)
    b.add('hips',lambda P:ell(P,(0,.198,-.108),(.053,.058,.072))).add('spine',lambda P:ell(P,(0,.197,-.020),(.051,.053,.092))).add('chest',lambda P:ell(P,(0,.196,.070),(.047,.057,.066))).add('neck',lambda P:cone(P,(0,.215,.100),(0,.262,.150),.040,.033))
    b.add('head',lambda P:smin(ell(P,(0,.283,.166),(.0595,.0490,.0500)),smin(ell(P,(.025,.268,.186),(.029,.023,.023)),ell(P,(-.025,.268,.186),(.029,.023,.023)),.012),.014),.016).add('head',lambda P:ell(P,(0,.266,.206),(.0165,.0125,.012)),.012)
    for s,m in (('L',1),('R',-1)):
        R=rot('z',-m*17)@rot('x',-6)
        ear=lambda P,m=m,R=R:(lambda q:smax(np.maximum(np.abs(q[:,0])*.90+q[:,1]*.52-.0265,np.abs(q[:,2]+.10*q[:,1])-.0085+.06*q[:,1]),-q[:,1]-.030,.006)*.8)((P-V(m*.032,.319,.152))@R)
        b.add(f'ear_{s}',ear,.007)
        b.add(f'fu_{s}',lambda P,m=m:cone(P,(m*.034,.180,.082),(m*.037,.105,.078),.028,.0165),.018).add(f'fl_{s}',lambda P,m=m:cone(P,(m*.037,.105,.078),(m*.036,.028,.088),.0158,.0118),.012).add(f'fp_{s}',lambda P,m=m:ell(P,(m*.036,.0145,.099),(.0165,.0145,.0225)),.010)
        b.add(f'hu_{s}',lambda P,m=m:smin(ell(P,(m*.036,.165,-.100),(.027,.052,.043),rot('x',-16)),cone(P,(m*.042,.160,-.10),(m*.046,.112,-.080),.034,.022),.02),.018).add(f'hl_{s}',lambda P,m=m:cone(P,(m*.046,.112,-.080),(m*.045,.066,-.142),.0205,.0125),.012).add(f'hk_{s}',lambda P,m=m:cone(P,(m*.045,.066,-.142),(m*.045,.024,-.128),.0118,.0112),.010).add(f'hp_{s}',lambda P,m=m:ell(P,(m*.045,.0145,-.112),(.0165,.0145,.0245)),.010)
    rr=[.0160,.0145,.0145,.0160,.0165,.0030]
    for i in range(5): b.add(f'tail{i+1}',lambda P,i=i:cone(P,tp[i],tp[i+1],rr[i],rr[i+1]),.014)
    def col(P,N):
        r=np.sin(P[:,2]*190+P[:,0]*60+2*np.sin(P[:,1]*55))*.5+.5; c=mix('#121318','#1f2129',.5+.5*N[:,1]); c=c+(hexc('#4a5060')-c)*(.42*ss(.35,1,N[:,1])*(.55+.45*r))[:,None]
        tip=ss(.33,.45,P[:,1])*(P[:,2]<-.25); c=c+(hexc('#5d6474')-c)*(tip*(.35+.45*r))[:,None]; und=ss(-.2,-1,N[:,1])*ss(.1,.17,P[:,1]); return c+(hexc('#2b2d37')-c)*(.6*und)[:,None]
    b.sculpt((-.10,-.005,-.42),(.10,.455,.24),.0058,3800,col,sharp=.009)
    b.sculpt if 0 else None
    for m in (1,-1):
        c0=V(m*.0245,.2865,.206); ux=V(m*.0158,0,-.0052);uy=V(0,.0162,.0)
        b.decal(c0,ux*1.20,uy*1.16,almond(14,.86,.66,.16),'#08080b','head',.0007,1)
        b.decal(c0,ux,uy,almond(14,.82,.60,.16),lambda r,p:mix('#f4c54a','#d98a1e',ss(-.1,.8,p[:,1]*r))*(1-.25*(r>.9))[:,None],'head',.0016,2)
        b.decal(c0,ux*.27,uy*.66,disc(10),'#0b0a0c','head',.0024,1); b.decal(c0+V(-.0042,.0052,0),ux*.17,uy*.17,disc(7),'#fffdf2','head',.0030,1)
        b.decal(c0,ux*1.16,uy*1.12,almond(12,.88,.70,.16)*1.10,'#1d1f28','lids',.0044,2); L_=np.linspace(-1,1,7); b.decal(c0,ux*1.12,uy,np.concatenate([np.stack([L_,-.34+.30*L_**2+.14*L_],-1),np.stack([L_[::-1],-.34+.30*L_[::-1]**2+.14*L_[::-1]+.10+.10*(1-L_[::-1]**2)],-1)]),'#6d7284','lids',.0056,1)
        # inner ear
        b.decal(V(m*.0335,.326,.163),V(m*.0120,-.0035,0),V(m*.0050,.0165,0),np.array([[-1,-.75],[1,-.75],[.35,.2],[.02,.95],[-.35,.2]]),lambda r,p:mix('#7a5a60','#2a2026',r),'ear_L' if m>0 else 'ear_R',.0012,2)
        for k in range(3): p0=V(m*.013,.2645-.003*k,.212); p1=p0+V(m*.050,.010-.010*k,.004); b.tube([(*p0,.0007),(*(p0+(p1-p0)*.5+V(0,.003,0)),.0006),(*p1,.0002)],'#b9bcc6','head',nr=3,ns=4,flat=(0,1,0))
    b.decal(V(0,.2705,.219),V(.0058,0,0),V(0,.0042,0),np.array([[-1,.7],[0,.9],[1,.7],[.45,-.3],[0,-1],[-.45,-.3]]),'#5a3f45','head',.0012,1)
    # lids are parked behind the eye socket and slide out to blink
    HID=V(0,-.002,-.022); J=b.J
    def base(t,**k): p={'root':J['hips'].copy(),'pos:lids':HID}; p.update(k); return p
    def tail(p,curl,sway,t,sp=1,amp=9): 
        for i in range(5): p[f'tail{i+1}']=E(curl[i],sway[i]+amp*(.5+.28*i)*S(t,sp,-.09*i),0)
    def legs(p,F,H):  # paw targets
        for s,m in (('L',1),('R',-1)):
            z,y,an=F[s]; p[f'ik:fu_{s}']=(f'fl_{s}',f'fp_{s}',V(m*.034,.026+y,z),V(0,0,-1)); p[f'W:fp_{s}']=E(an)
            z,y,an,hk=H[s]; paw=V(m*.043,.020+y,z); hd=E(hk)@(J[f'hk_{s}']-J[f'hp_{s}']); p[f'ik:hu_{s}']=(f'hl_{s}',f'hk_{s}',paw+hd,V(0,.15,1)); p[f'W:hk_{s}']=E(hk); p[f'W:hp_{s}']=E(an)
    ST=dict(F={'L':(.088,0,0),'R':(.088,0,0)},H={'L':(-.126,0,0,0),'R':(-.126,0,0,0)})
    def look(p,t):
        a=np.interp(t,[0,.18,.26,.46,.56,.80,.88,1],[0,0,24,26,-14,-16,0,0]); p['head']=E(2*S(t,2),a*.7,3*S(t)); p['neck']=E(1.5*S(t),a*.4); p['ear_L']=E(0,0,-14 if .30<t<.33 else 0); p['ear_R']=E(0,0,14 if .62<t<.65 else 0); p['pos:lids']=V(0,0,0) if blinkv(t,.12,.50,.78) else HID
    def idle(t): p=base(t); p['root']=J['hips']+V(0,-.001-.0015*S(t,2),0); p['chest']=E(.8*S(t,2)); look(p,t); tail(p,(6,4,2,0,-6),(0,)*5,t,1,13); legs(p,**ST); return p
    def gait(t,sf,sh,lf,bob,ph,duty):
        F={};H={}
        for s,o in (('L',0),('R',.5)):
            for D,po,z0,st in ((F,ph,.088,sf),(H,0,-.120,sh)):
                u=(t+o+po)%1
                if u<duty: k=u/duty; z=z0+st*(1-2*k);y=0;an=max(0,(k-.7)/.3)*30
                else: k=(u-duty)/(1-duty); e=k*k*(3-2*k); z=z0+st*(-1+2*e); y=lf*np.sin(PI*k); an=38*(1-k)-14*k
                D[s]=(z,y,an) if D is F else (z,y,an,12-22*((z-z0)/st)+(18*np.sin(PI*k) if u>=duty else 0))
        return F,H
    def walk(t):
        p=base(t); F,H=gait(t,.066,.068,.026,0,.75,.62); p['root']=J['hips']+V(.003*S(t),-.006+.003*S(t,2),0); p['hips']=E(0,3*S(t,1,.1),2.5*S(t)); p['spine']=E(0,-3*S(t,1,.1),-2*S(t)); p['chest']=E(1.5*S(t,2),-3*S(t,1,.1),-2*S(t)); p['neck']=E(-3+2*S(t,2,.2),2*S(t)); p['head']=E(3-1.5*S(t,2,.2),2*S(t,1,.1)); tail(p,(10,6,2,-6,-14),(0,)*5,t,1,8); legs(p,F,H); return p
    def run(t):
        p=base(t); sw=S(t,1,.0); F={};H={}
        for s,o in (('L',0),('R',.10)):
            for D,po,z0,st in ((F,.52,.100,.135),(H,0,-.100,.140)):
                u=(t-o-po+1)%1; du=.30
                if u<du: k=u/du; z=z0+st*(1-2*k);y=0;an=max(0,(k-.5)/.5)*45
                else: k=(u-du)/(1-du); e=k*k*(3-2*k); z=z0+st*(-1+2*e); y=.066*np.sin(PI*k); an=60*(1-k)-20*k
                D[s]=(z,y,an) if D is F else (z,y,an,15-40*((z-z0)/st)+(20*np.sin(PI*k) if u>=du else 0))
        b2=S(t,1,.12); p['root']=J['hips']+V(0,-.012+.026*S(t,1,.62),0); p['hips']=E(17*b2); p['spine']=E(-19*b2); p['chest']=E(-9*b2); p['neck']=E(9+5*b2); p['head']=E(-7+4*b2); p['ear_L']=E(-22);p['ear_R']=E(-22); tail(p,(24,16,8,0,-8),(0,)*5,t,1,4); 
        for i in range(5): p[f'tail{i+1}']=p[f'tail{i+1}']@E(9*S(t,1,-.1*i))
        legs(p,F,H); return p
    def sit(t):
        p=base(t); br=S(t,2); p['root']=V(0,.074,-.075); p['hips']=E(-40); p['spine']=E(-15+.6*br); p['chest']=E(12+.6*br); p['neck']=E(16); look(p,t); p['neck']=E(26); p['head']=E(17+2*S(t,2))@E(0,np.interp(t,[0,.18,.26,.46,.56,.80,.88,1],[0,0,22,24,-12,-14,0,0]),3*S(t))
        for s,m in (('L',1),('R',-1)):
            p[f'ik:fu_{s}']=(f'fl_{s}',f'fp_{s}',V(m*.022,.026,.076),V(0,0,-1)); p[f'W:fp_{s}']=np.eye(3)
            p[f'ik:hu_{s}']=(f'hl_{s}',f'hk_{s}',V(m*.050,.024,-.085),V(m*.35,.8,1)); p[f'W:hk_{s}']=E(-70,m*8); p[f'W:hp_{s}']=E(0,m*10)
        # tail sweeps round to the front paws
        w=S(t); q=E(-66,20); sp=[(-62,38,0),(-3,46,0),(-4,48,0),(-6,40,0),(-14-10*max(0,S(t,2)),26,0)]; W=E(0,0,0); yaw=0
        dirs=[]; ang=[52,104,146,172,196+10*w]
        for i in range(5):
            d=V(np.sin(np.radians(ang[i])),-.52 if i==0 else (.0 if i<4 else .10+.16*max(0,w)),-np.cos(np.radians(ang[i]))); r=nrm(J[f'tail{i+2}']-J[f'tail{i+1}']) if i<4 else nrm(V(*tp[5])-V(*tp[4])); p[f'W:tail{i+1}']=frame(d,V(0,1,0))@frame(r,V(0,1,0) if abs(r[1])<.9 else V(0,0,1)).T
        return p
    def sleep(t):
        br=S(t); p=base(t); p['pos:lids']=V(0,0,0); p['root']=V(.02,.066+.0018*br,-.055); p['hips']=E(4,-38,8); p['spine']=E(4,44,0)@np.eye(3); p['chest']=E(8+.8*br,46,-4); p['neck']=E(38,20,0); p['head']=E(-22,22,-6); p['ear_R']=E(0,0,10 if .4<t<.44 else 0)
        G,X=b.solve(dict(p)); 
        for s,m in (('L',1),('R',-1)):
            c=X['chest'];f=G['chest']@V(0,0,1);sd=G['chest']@V(m,0,0); tg=X['head']*[1,0,1]+(X['head']-X['neck'])*[1,0,1]*.35+sd*.022; tg[1]=.020; p[f'ik:fu_{s}']=(f'fl_{s}',f'fp_{s}',tg,-f); p[f'hint:fu_{s}']=G['chest']@V(1,0,0); p[f'W:fp_{s}']=E(0,60 if m>0 else 40)
            hf=G['hips']@V(0,0,1);hs=G['hips']@V(m,0,0); hk=X['hips']+hs*.052-hf*.02; hk[1]=.024; p[f'ik:hu_{s}']=(f'hl_{s}',f'hk_{s}',hk,hf+V(0,.6,0)+hs*.4); p[f'hint:hu_{s}']=G['hips']@V(1,0,0); p[f'W:hk_{s}']=E(0,-38)@E(-72); p[f'W:hp_{s}']=E(0,-30)
        ang=[10,62,108,146,178]; 
        for i in range(5):
            a=np.radians(ang[i]+2*br); d=V(np.sin(a),(-.95,-.45,-.05,0,.05)[i],-np.cos(a)); r=nrm(V(*tp[i+1])-V(*tp[i])); p[f'W:tail{i+1}']=frame(d,V(0,1,0))@frame(r,V(0,1,0) if abs(r[1])<.9 else V(0,0,1)).T
        return p
    def trot(t): # 小跑：对角两条腿一起，背放平，尾巴翘着
        p=base(t); F,H=gait(t,.088,.092,.036,0,.5,.42); p['root']=J['hips']+V(0,-.010+.007*S(t,2,.1),0); p['hips']=E(0,2.4*S(t),1.6*S(t)); p['spine']=E(0,-2.4*S(t),-1.4*S(t)); p['chest']=E(1.2*S(t,2),-2*S(t)); p['neck']=E(4+1.2*S(t,2,.2)); p['head']=E(-3-S(t,2,.2)); tail(p,(-6,-14,-10,-4,6),(0,)*5,t,1,7); legs(p,F,H); return p
    ks=lambda t,*kv:(lambda x,y:(lambda u:(lambda i,f:y[i]+(y[i+1]-y[i])*f*f*(3-2*f))(min(int(u),len(x)-2),u-min(int(u),len(x)-2)))(np.interp(t,x,np.arange(len(x)))))(*np.array(kv,float).T)
    def wash(t): # 坐着舔爪子，再从耳后往前抹两把脸
        p=sit(t); on=ks(t,(0,0),(.10,1),(.90,1),(1,0)); wp=ks(t,(0,0),(.44,0),(.52,1),(.84,1),(.92,0),(1,0)); lk=S(t,14)*(1-wp)*on; st=.5-.5*np.cos(2*PI*3*max(0,min(1,(t-.52)/.32))); p['neck']=E(26+10*on,-4*on); p['head']=E(17+24*on*(1-wp)+(10+10*st)*wp*on+3*lk,-10*on,(-6-14*wp)*on); p['pos:lids']=V(0,0,0) if (.12<t<.42 or .54<t<.82) else HID
        G,X=b.solve(dict(p)); mo=X['head']+G['head']@V(-.006,-.026,.052); er=X['head']+G['head']@V(-.040,.030-.052*st,.012+.044*st); tg=mo*(1-wp)+er*wp+V(0,.004*lk,0); a=V(-.022,.026,.076); p['ik:fu_R']=('fl_R','fp_R',a+(tg-a)*on,V(-.9,-.6,.1)); p['W:fp_R']=E(-70*on,20*on); return p
    def stretch(t): # 伸懒腰：前爪推出去，胸贴地，臀翘着；再往前一送，蹬直后腿
        k=ks(t,(0,0),(.22,1),(.52,1),(.68,0),(1,0)); q=ks(t,(0,0),(.60,0),(.76,1),(.86,1),(1,0)); p=base(t); p['root']=J['hips']+V(0,.012*k-.010*q,-.030*k+.034*q); p['hips']=E(22*k-7*q); p['spine']=E(10*k-4*q); p['chest']=E(-8*k); p['neck']=E(-20*k-8*q); p['head']=E(-10*k-6*q); p['pos:lids']=V(0,0,0) if .2<t<.56 else HID; tail(p,(-22*k,-20*k,-14*k,-6*k,6),(0,)*5,t,1,8); p['ear_L']=E(-14*k);p['ear_R']=E(-14*k); w=.004*S(t,9)*k
        legs(p,{'L':(.088+.078*k+w,0,0),'R':(.088+.078*k-w,0,0)},{'L':(-.126-.004*q,0,18*q,14*q),'R':(-.126,0,0,0)}); return p
    def rub(t): # 蹭人：侧着身子挨过去，脸从人腿上抹过，尾巴竖直了抖
        k=ks(t,(0,0),(.16,1),(.84,1),(1,0)); g=ks(t,(0,-1),(.18,-1),(.46,1),(.56,-.6),(.80,1),(1,-1)); p=base(t); p['root']=J['hips']+V(-.022*k,.004*k,.006*g*k); p['hips']=E(-3*k,6*k,-7*k); p['spine']=E(4*k,-9*k,-3*k); p['chest']=E(-2*k,-8*k,2*k); p['neck']=E((-10+4*g)*k,-14*k,-8*k); p['head']=E((-8+12*g)*k,-10*k,(-26-6*g)*k); p['pos:lids']=V(0,0,0) if .14<t<.86 else HID; tail(p,(26*k+6,8*k+4,-4*k+2,-12*k,-14*k-6),(-6*k,)*5,t,1,8); p['tail4']=p['tail4']@E(0,3*k*S(t,26)); p['tail5']=p['tail5']@E(0,5*k*S(t,26)); legs(p,**ST); return p
    def shake(t):
        k=ks(t,(0,0),(.12,1),(.70,1),(.95,0),(1,0)); w=S(t,9); p=base(t); p['neck']=E(8*k); p['head']=E(8*k,0,30*k*w); p['chest']=E(0,0,5*k*S(t,9,-.12)); p['spine']=E(0,0,4*k*S(t,9,-.2)); p['ear_L']=E(-14*k,0,22*k*S(t,9,-.06)); p['ear_R']=E(-14*k,0,22*k*S(t,9,-.06)); p['pos:lids']=V(0,0,0) if .08<t<.8 else HID; tail(p,(6,4,2,0,-6),(0,)*5,t,4,10*k); legs(p,**ST); return p
    def eat(t): # 低头吃，嚼几下
        p=base(t); p['root']=J['hips']+V(0,-.004,0); p['chest']=E(14); c=S(t,6); p['neck']=E(46+1.5*c); p['head']=E(14+4*c,0,8*S(t)); p['ear_L']=E(-10+4*c);p['ear_R']=E(-10+4*c); p['pos:lids']=V(0,0,0) if blinkv(t,.3,.7,w=.05) else HID; tail(p,(14,14,8,2,-6),(0,)*5,t,1,8); legs(p,{'L':(.092,0,0),'R':(.074,0,0)},ST['H']); return p
    def alert(t): # 听见了：身子拔高，耳朝前，尾巴尖一抽一抽
        p=base(t); p['root']=J['hips']+V(0,.004,0); p['chest']=E(-4); p['neck']=E(-14); p['head']=E(12+S(t,2),6*S(t)); p['ear_L']=E(8,8);p['ear_R']=E(8,-8); tail(p,(10,6,2,0,-4),(0,)*5,t,1,3); p['tail5']=p['tail5']@E(0,22*max(0,S(t,3))**3); legs(p,**ST); return p
    b.clip('idle',6,idle);b.clip('walk',.72,walk);b.clip('trot',.42,lambda t:trot(t+.5),fps=32);b.clip('run',.36,run,fps=40);b.clip('sit',6,sit);b.clip('sleep',4.5,sleep);b.clip('wash',5.2,wash);b.clip('stretch',3.4,stretch);b.clip('rub',3,rub);b.clip('shake',1.1,shake,fps=40);b.clip('eat',2.4,eat);b.clip('alert',3,alert)
    b.speed={k:round(2*a/(d*T)*b.scale,3) for k,a,d,T in (('walk',.067,.62,.72),('trot',.090,.42,.42),('run',.1375,.30,.36))}; return b
# ------------------------------------------------ monkey
def monkey():
    K=[('hips',None,(0,.10,-.03)),('spine','hips',(0,.17,-.03)),('chest','spine',(0,.26,-.015)),('neck','chest',(0,.335,.005)),('head','neck',(0,.37,.015)),('lids','head',(0,.40,.08)),('tail1','hips',(0,.07,-.10)),('tail2','tail1',(0,.05,-.20)),('tail3','tail2',(.05,.05,-.29))]
    for s,m in (('L',1),('R',-1)): K+=[(f'au_{s}','chest',(m*.075,.30,-.01)),(f'al_{s}',f'au_{s}',(m*.125,.20,.03)),(f'ha_{s}',f'al_{s}',(m*.085,.115,.115)),(f'lu_{s}','hips',(m*.05,.09,.0)),(f'll_{s}',f'lu_{s}',(m*.115,.165,.105)),(f'ft_{s}',f'll_{s}',(m*.085,.022,.10))]
    b=Beast('monkey',K,k=.025,scale=1.25)
    b.add('hips',lambda P:ell(P,(0,.095,-.03),(.085,.085,.085))).add('spine',lambda P:ell(P,(0,.18,-.03),(.080,.09,.072))).add('chest',lambda P:ell(P,(0,.275,-.015),(.082,.075,.066))).add('neck',lambda P:cone(P,(0,.31,0),(0,.36,.01),.05,.045))
    b.add('head',lambda P:smin(ell(P,(0,.405,.012),(.076,.070,.070)),ell(P,(0,.383,.062),(.040,.032,.034)),.02),.015)
    for s,m in (('L',1),('R',-1)):
        b.add('head',lambda P,m=m:ell(P,(m*.080,.405,.010),(.013,.024,.020)),.006); f=lambda bone,a,bb,r1,r2,k=.02:b.add(bone,lambda P:cone(P,a,bb,r1,r2),k)
        f(f'au_{s}',(m*.072,.30,-.01),(m*.125,.20,.03),.034,.025);f(f'al_{s}',(m*.125,.20,.03),(m*.085,.115,.115),.025,.018);b.add(f'ha_{s}',lambda P,m=m:ell(P,(m*.078,.105,.128),(.018,.022,.022)),.01);f(f'lu_{s}',(m*.055,.09,.0),(m*.115,.165,.105),.045,.028);f(f'll_{s}',(m*.115,.165,.105),(m*.085,.035,.095),.027,.018);b.add(f'ft_{s}',lambda P,m=m:ell(P,(m*.088,.016,.125),(.022,.016,.045)),.01)
    tp=[(0,.07,-.10),(0,.05,-.20),(.05,.05,-.29),(.13,.075,-.33)]
    for i in range(3): b.add(f'tail{i+1}',lambda P,i=i:cone(P,tp[i],tp[i+1],.018-.003*i,.016-.003*i),.015)
    def col(P,N):
        r=np.sin(P[:,1]*160+5*np.sin(P[:,0]*50))*.5+.5; c=mix('#6b4a30','#a87a48',ss(-.5,.8,N[:,1]))*(.88+.14*r)[:,None]; bl=ss(.2,.8,N[:,2])*ss(.32,.28,P[:,1])*ss(.06,.03,np.abs(P[:,0])); c=c+(hexc('#d9bd8f')-c)*(.7*bl)[:,None]
        d=np.minimum(np.hypot((np.abs(P[:,0])-.024)/.034,(P[:,1]-.415)/.030),np.hypot(P[:,0]/.043,(P[:,1]-.385)/.034)); fc=ss(1.05,.9,d)*(P[:,2]>.045); c=c+(hexc('#e3a98c')-c)*fc[:,None]; h=ss(.12,.10,P[:,1])*(P[:,2]>.10); return c+(hexc('#c48a6c')-c)*h[:,None]
    b.sculpt((-.18,-.005,-.37),(.18,.50,.19),.0085,2600,col,sharp=.012,ne=.003)
    for m in (1,-1):
        c0=V(m*.0255,.413,.078); ux=V(m*.0125,0,-.002);uy=V(0,.0125,0); b.decal(c0,ux*1.15,uy*1.1,almond(10,.8,.6,.1),'#5a382a','head',.0008,1);b.decal(c0,ux*.95,uy*.95,almond(10,.85,.7,.1),'#1a100c','head',.0018,2,.0015); b.decal(c0+V(-.003,.004,0),ux*.25,uy*.25,disc(6),'#fff','head',.0045,1) if 0 else b.decal(c0+V(-.003,.004,0),ux*.25,uy*.25,disc(6),'#ffffff','head',.0045,1)
        b.decal(c0,ux*1.2,uy*1.2,disc(10),'#c98c70','lids',.0050,2); b.decal(V(m*.005,.391,.098),V(.003,0,0),V(0,.002,0),disc(6),'#6b3a2c','head',.001,1)
    b.decal(V(0,.373,.094),V(.018,0,-.002),V(0,.0014,0),disc(10),'#6b3a2c','head',.001,1)
    HID=V(0,0,-.012)
    def idle(t):
        p={'root':b.J['hips'].copy(),'pos:lids':V(0,0,0) if blinkv(t,.2,.55,.9) else HID}; br=S(t,3); p['chest']=E(1.2*br); a=np.interp(t,[0,.1,.18,.40,.48,.75,.83,1],[0,0,35,35,-30,-30,0,0]); p['head']=E(4*S(t,2),a,6*S(t,1)); sc=np.interp(t,[0,.42,.50,.72,.80,1],[0,0,1,1,0,0]); sc=sc*sc*(3-2*sc)
        p['ik:au_R']=('al_R','ha_R',V(-.085,.115,.115)*(1-sc)+(V(-.095,.36+.018*S(t,16),.055))*sc,V(-1,-.2,-.3)); p['tail1']=E(0,10*S(t));p['tail2']=E(0,14*S(t,1,-.12));p['tail3']=E(-8*max(0,S(t,2)),20*S(t,1,-.24)); return p
    b.clip('idle',6,idle); return b
# ------------------------------------------------ birds
def panel(b,bone,root,tip,chord0,chord1,n,col,sweep=0.,feath=.35,thick=.006,rows=5,side=1,droop=0.):
    """feathered wing panel from root→tip (leading edge), feathers trail to -Z; scalloped tips"""
    u=np.linspace(0,1,n*2+1); v=np.linspace(0,1,rows); Uu,Vv=np.meshgrid(u,v); ch=chord0+(chord1-chord0)*Uu; sc=1-feath*.45*(np.abs(np.modf(Uu*n)[0]-.5)*2)**2; lead=np.asarray(root)+(np.asarray(tip)-np.asarray(root))*Uu[...,None]
    P=lead+np.stack([side*sweep*ch*Vv*sc,-droop*Vv**2*ch+.02*np.sin(PI*Vv)*ch,-ch*Vv*sc],-1)
    for sg in (1,-1):
        Q=P+np.stack([0*Uu,sg*thick*(1-Vv)**.7*np.ones_like(Uu),0*Uu],-1); C=lin(np.clip(col(Uu,Vv),0,1))*(1 if sg>0 else .72); G=gridnormals(Q,False); fl=(G[...,1].mean()*sg<0); b.m.grid(Q,(0,0),C,bone,flip=fl)
def bird(name,o):
    K=[('hips',None,o['body']),('neck','hips',o['n0']),('neck2','neck',o['n1']),('head','neck2',o['head']),('tail','hips',o['tail'])]
    for s,m in (('L',1),('R',-1)): x,y,z=o['wing']; K+=[(f'fold_{s}','hips',(m*x,y,z)),(f'wing_{s}','hips',(m*x*.6,y+.01,z+.02)),(f'wing2_{s}',f'wing_{s}',(m*(x*.6+o['span'][0]),y+.01,z+.02)),(f'lu_{s}','hips',(m*o['lx'],o['leg'][0],o['lz'])),(f'll_{s}',f'lu_{s}',(m*o['lx'],o['leg'][1],o['lz']+o['kz'])),(f'ft_{s}',f'll_{s}',(m*o['lx'],.012,o['lz']))]
    return Beast(name,K,k=o['k'],scale=o.get('scale',1.))
def birdclips(b,o,fdur,flap,glide=False):
    J=b.J
    def fold(p,f): 
        for s in 'LR': p[f'scl:fold_{s}']=1. if f else .001; p[f'scl:wing_{s}']=.001 if f else 1.
    def idle(t): p={'root':J['hips'].copy()}; fold(p,True); o['idle'](p,t,J); return p
    def fly(t):
        p={'root':J['hips']+V(0,-flap[2]*S(t,1,-.02),0)}; fold(p,False); p['hips']=E(o['flypitch']); a=flap[0]*S(t,1,.25)+flap[1]
        for s,m in (('L',1),('R',-1)): p[f'wing_{s}']=E(6*S(t),0,m*a); p[f'wing2_{s}']=E(0,-m*8*max(0,-S(t)),m*(flap[0]*.75*S(t,1,.25-.13)-6)); p[f'lu_{s}']=E(o['flyleg'][0]);p[f'll_{s}']=E(o['flyleg'][1]);p[f'ft_{s}']=E(o['flyleg'][2])
        n=o['flyneck']; p['neck']=E(n[0]+2*S(t));p['neck2']=E(n[1]);p['head']=E(n[2]-2*S(t)); p['tail']=E(4*S(t,1,.1)); return p
    b.clip('idle',6,idle);b.clip('fly',fdur,fly); return b
def crow():
    o=dict(body=(0,.135,0),n0=(0,.165,.05),n1=(0,.185,.07),head=(0,.205,.085),tail=(0,.125,-.085),wing=(.050,.155,.02),span=(.17,.2),lx=.024,leg=(.09,.05),lz=.005,kz=-.012,k=.018,scale=1.25,flypitch=6,flyleg=(70,30,-20),flyneck=(6,4,-8))
    b=bird('crow',o); b.add('hips',lambda P:ell(P,(0,.133,-.012),(.048,.046,.088),rot('x',-14))).add('hips',lambda P:ell(P,(0,.145,.030),(.045,.044,.048))).add('neck',lambda P:cone(P,(0,.160,.045),(0,.190,.072),.037,.032)).add('head',lambda P:ell(P,(0,.208,.088),(.031,.030,.036)),.014).add('head',lambda P:cone(P*V(1,1,1),(0,.206,.108),(0,.193,.160),.0125,.0022),.006)
    for s,m in (('L',1),('R',-1)): b.add(f'lu_{s}',lambda P,m=m:cone(P,(m*.024,.095,.0),(m*.024,.055,-.006),.017,.0065),.012)
    cc=lambda P,N:(lambda c:np.where((P[:,2]>.118)[:,None],hexc('#26262c'),c))(mix('#0f1015','#2c3040',ss(-.2,1,N[:,1]))+(np.sin(P[:,2]*260+P[:,1]*90)*.5+.5)[:,None]*hexc('#0c1020')*.5)
    b.sculpt((-.07,.03,-.12),(.07,.26,.18),.0052,1300,cc,sharp=.008,ne=.0025)
    dk=lambda u,v:mix('#1b1d26','#0b0c10',v)+(.10*np.abs(np.sin(u*28))*(v))[...,None]*hexc('#5a6484')
    panel(b,'tail',(-.030,.128,-.075),(.030,.128,-.075),.135,.135,5,dk,feath=.3,thick=.005,rows=4)
    for s,m in (('L',1),('R',-1)):
        w=V(m*.030,.165,.04); panel(b,f'wing_{s}',w,w+V(m*.17,.0,.02),.115,.125,4,dk,side=m); panel(b,f'wing2_{s}',w+V(m*.165,0,.02),w+V(m*.40,0,-.05),.130,.150,5,dk,side=m,sweep=.45,feath=.75)
        f=lambda P,m=m:smax(ell(P,(m*.040,.142,-.030),(.016,.036,.092),rot('x',-16)),-(P[:,2]+.125),.005); Vv,F,N=sculpt(f,(-.08,.06,-.16),(.08,.21,.09),.0055,260,ne=.003); b.m.add(Vv,N,F,(0,0),lin(np.clip(mix('#1d202b','#0b0c10',np.abs(np.sin(Vv[:,1]*150+Vv[:,2]*35))),0,1)),f'fold_{s}')
        b.tube([(m*.024,.060,-.006,.0042),(m*.024,.012,.004,.0036)],'#2a2a30',f'll_{s}',5,2)
        for a in (-28,0,28,180): d=V(np.sin(np.radians(a)),0,np.cos(np.radians(a)))*.030; b.tube([(m*.024,.008,.004,.0036),(m*.024+d[0],.004,.004+d[2],.0018)],'#2a2a30',f'ft_{s}',4,2,flat=(0,1,0))
        b.decal(V(m*.028,.214,.100),V(0,0,.0062),V(0,.0062,0),disc(8),'#6b6f7c','head',.0008,1);b.decal(V(m*.028,.214,.100),V(0,0,.0045),V(0,.0045,0),disc(8),'#050507','head',.0016,1);b.decal(V(m*.028,.216,.1015),V(0,0,.0014),V(0,.0014,0),disc(5),'#ffffff','head',.0024,1)
    def idle(p,t,J):
        a=[0,0,38,38,-30,-30,10,0][min(7,int(t*8))]; k=max(0,S(t,1))**8; pk=np.interp(t,[0,.55,.60,.64,.68,.72,.76,1],[0,0,1,.4,1,.4,0,0]); p['head']=E(10*S(t,3)*0+18*pk,a); p['neck']=E(30*pk,a*.3); p['hips']=E(24*pk+1.2*S(t,3)); p['tail']=E(-6*pk+3*S(t,4)*(t<.2)); 
        for s in 'LR': p[f'W:lu_{s}']=np.eye(3)
    o['idle']=idle; return birdclips(b,o,.5,(42,8,.018))
def crane():
    o=dict(body=(0,.74,0),n0=(0,.86,.13),n1=(0,1.05,.19),head=(0,1.30,.17),tail=(0,.73,-.20),wing=(.085,.82,.05),span=(.42,.5),lx=.045,leg=(.62,.36),lz=-.01,kz=-.03,k=.04,flypitch=8,flyleg=(80,4,30),flyneck=(48,18,-62))
    b=bird('crane',o); b.add('hips',lambda P:ell(P,(0,.745,-.02),(.098,.105,.185),rot('x',-20))).add('neck',lambda P:chain(P,[(0,.80,.10,.062),(0,.91,.165,.036),(0,1.05,.192,.024)],.02)).add('neck2',lambda P:chain(P,[(0,1.05,.192,.024),(0,1.18,.168,.020),(0,1.30,.170,.021)],.01),.02).add('head',lambda P:ell(P,(0,1.322,.192),(.026,.027,.040)),.014).add('head',lambda P:cone(P,(0,1.318,.215),(0,1.288,.375),.0125,.0030),.008)
    for s,m in (('L',1),('R',-1)): b.add(f'lu_{s}',lambda P,m=m:cone(P,(m*.042,.70,-.01),(m*.045,.58,-.015),.045,.014),.04)
    def cc(P,N):
        c=mix('#d3d6dd','#fbfaf6',ss(-.7,.5,N[:,1])); bk=(P[:,1]>.93)&(P[:,1]<1.335)&(N[:,2]*.6+ss(1.12,1.28,P[:,1])*1.1-.30>0)&(P[:,2]<.225); c=np.where(bk[:,None],hexc('#23242b'),c); red=(P[:,1]>1.333)&(P[:,2]>.165)&(P[:,2]<.225); c=np.where(red[:,None],hexc('#c8332a'),c); return np.where((P[:,2]>.232)[:,None],hexc('#8d8a68'),c)
    b.sculpt((-.13,.55,-.25),(.13,1.38,.41),.0095,2000,cc,sharp=.02,ne=.004)
    wh=lambda u,v:mix('#f3f3f0','#dcdfe6',v)-(.10*np.abs(np.sin(u*26))*v)[...,None]; tip=lambda u,v:mix('#f3f3f0','#1f2028',ss(.45,.60,v+.25*u))
    bl=lambda u,v:mix('#f3f3f0','#1f2028',ss(.50,.62,v))
    panel(b,'tail',(-.045,.742,-.165),(.045,.742,-.165),.14,.14,5,lambda u,v:mix('#f3f3f0','#d3d6dd',v),feath=.3,rows=4)
    for s,m in (('L',1),('R',-1)):
        w=V(m*.060,.83,.09); panel(b,f'wing_{s}',w,w+V(m*.42,0,.05),.27,.29,6,bl,side=m,thick=.012); panel(b,f'wing2_{s}',w+V(m*.41,0,.05),w+V(m*.92,0,-.06),.30,.30,7,tip,side=m,sweep=.40,feath=.8,thick=.010)
        f=lambda P,m=m:ell(P,(m*.080,.745,-.045),(.028,.085,.205),rot('x',-24)); Vv,F,N=sculpt(f,(-.14,.50,-.30),(.14,.95,.18),.011,420,ne=.005); c=mix('#fbfaf6','#d6d9e0',np.abs(np.sin(Vv[:,1]*60+Vv[:,2]*18))**4); bk=ss(-.115,-.15,Vv[:,2]-.25*(Vv[:,1]-.74)); b.m.add(Vv,N,F,(0,0),lin(c+(hexc('#1f2028')-c)*bk[:,None]),f'fold_{s}')
        # drooping black plumes over the tail
        for q in range(3): b.tube([(m*(.030+.022*q),.72-.012*q,-.17,.010,.004),(m*(.034+.024*q),.665-.02*q,-.255,.020,.006),(m*(.034+.022*q),.575-.02*q,-.285,.003,.002)],'#1f2028',f'fold_{s}',5,6)
        b.tube([(m*.045,.60,-.015,.0105),(m*.045,.38,-.036,.0085),(m*.045,.36,-.040,.0125)],'#3a3a40',f'lu_{s}',6,5); b.tube([(m*.045,.365,-.040,.0115),(m*.045,.33,-.036,.0080),(m*.045,.014,-.010,.0075)],'#3a3a40',f'll_{s}',6,5)
        for a in (-32,0,32,180): d=V(np.sin(np.radians(a)),0,np.cos(np.radians(a)))*(.085 if a!=180 else .035); b.tube([(m*.045,.012,-.010,.0075),(m*.045+d[0],.005,-.010+d[2],.0030)],'#3a3a40',f'ft_{s}',4,2,flat=(0,1,0))
        c0=V(m*.024,1.327,.205); b.decal(c0,V(0,0,.0068),V(0,.0060,0),disc(8),'#e0a83a','head',.001,1); b.decal(c0,V(0,0,.0042),V(0,.0042,0),disc(7),'#0c0b0d','head',.002,1)
    def idle(p,t,J):
        g=np.interp(t,[0,.12,.30,.55,.70,1],[0,0,1,1,0,0]);g=g*g*(3-2*g); lk=np.interp(t,[0,.7,.78,.92,1],[0,0,28,28,0]); p['root']=J['hips']+V(.012,-.004*S(t,2),0); p['hips']=E(3*g+.8*S(t,2)); p['neck']=E(22*g+2*S(t),lk*.2); p['neck2']=E(-62*g+3*S(t,1,.2),lk*.3); p['head']=E(74*g-3*S(t),lk*.6+ (10*S(t,10) if .33<t<.52 else 0))
        p['W:lu_L']=np.eye(3); p['W:lu_R']=E(-62); p['ll_R']=E(118); p['ft_R']=E(38)
    o['idle']=idle; birdclips(b,o,1.5,(30,4,.06))
    def walk(t): # 踱步：爪子高高收起来再伸出去，落一步头往前送一下
        p={'root':b.J['hips']+V(.010*S(t,1,.2),-.022+.012*S(t,2,.05),0)}; J=b.J
        for q in 'LR': p[f'scl:fold_{q}']=1.; p[f'scl:wing_{q}']=.001
        h=S(t,2,.12); p['hips']=E(3+1.2*h,2*S(t),1.6*S(t)); p['neck']=E(5+7*h); p['neck2']=E(-4-9*h); p['head']=E(-2+3*h); p['tail']=E(2*S(t,2))
        for q,m,o_ in (('L',1,0.),('R',-1,.5)):
            u=(t+o_)%1
            if u<.60: k=u/.60; z=.20*(1-2*k); y=0.; an=34*max(0,(k-.75)/.25)**1.5
            else: k=(u-.60)/.40; e=k*k*(3-2*k); z=-.20+.40*e; y=.17*np.sin(PI*k**.8); an=34*(1-k)+58*np.sin(PI*k**.7)
            p[f'ik:lu_{q}']=(f'll_{q}',f'ft_{q}',V(m*.040,.012+y+(.055*np.sin(np.radians(an)) if u<.6 else .02*(1-k)),J[f'ft_{q}'][2]+z+(.03*(1-np.cos(np.radians(an))) if u<.6 else 0)),V(0,.05,-1)); p[f'W:ft_{q}']=E(an)
        return p
    b.clip('walk',1.1,walk); b.speed={'walk':round(.40/(.60*1.1),3)}; return b
ALL=dict(cat=cat,monkey=monkey,crow=crow,crane=crane)
def build(ids=None): return {i:ALL[i]().save() for i in (ids or ALL)}
if __name__=='__main__':
    import sys; build(sys.argv[1:])
