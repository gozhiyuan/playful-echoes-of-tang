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
                X[b]=X[p]+G[p]@(s.J[b]-s.J[p]); w=pose.get('W:'+b); G[b]=w if w is not None else G[p]@pose.get(b,np.eye(3))
            if 'ik:'+b in pose: # (mid,end,target,pole)
                mid,end,tg,pole=pose['ik:'+b]; l1=L(s.J[mid]-s.J[b]);l2=L(s.J[end]-s.J[mid]); d=tg-X[b];D=L(d);D2=min(D,(l1+l2)*.998);d=d/D; a=np.arccos(np.clip((l1*l1+D2*D2-l2*l2)/(2*l1*D2),-1,1)); n=nrm(pole-d*(pole@d)); k=X[b]+l1*(np.cos(a)*d+np.sin(a)*n); e=X[b]+d*D2
                h=pose.get('hint:'+b,V(1,0,0)); fr=lambda a1,b1: np.stack([nrm(b1),nrm(np.cross(nrm(b1),h)),np.cross(nrm(b1),nrm(np.cross(nrm(b1),h)))],1)@np.stack([nrm(a1),nrm(np.cross(nrm(a1),V(1,0,0))),np.cross(nrm(a1),nrm(np.cross(nrm(a1),V(1,0,0))))],1).T
                G[b]=fr(s.J[mid]-s.J[b],k-X[b]); pose['W:'+mid]=fr(s.J[end]-s.J[mid],e-k)
        return G,X
    def clip(s,name,dur,fn,lag=None):
        n=int(round(dur*FPS));ts=np.arange(n+1)/n; rot={b:[] for b,_,_ in s.skel};root=[];scl={};pos={}
        for t in list(ts[:-1])+[0.]:
            p=fn(t); G,X=s.solve(p)
            for b,q,_ in s.skel: rot[b].append(Ro.from_matrix(G[q].T@G[b] if q else G[b]).as_quat())
            root.append(p.get('root',s.J[s.skel[0][0]]))
            for k,v in p.items():
                if k.startswith('scl:'): scl.setdefault(k[4:],[]).append([v]*3)
                if k.startswith('pos:'): b=k[4:]; pos.setdefault(b,[]).append(s.J[b]-s.J[s.par[b]]+v)
        pos[s.skel[0][0]]=root; s.clips[name]=dict(t=ts*dur,rot={b:np.array(v) for b,v in rot.items()},pos={k:np.array(v) for k,v in pos.items()},scl={k:np.array(v) for k,v in scl.items()})
    def save(s,rough=.9):
        P=s.m.merged()[0]; n=export(f'{OUT}/{s.name}.glb',s.m,s.skel,None,s.clips,scale=s.scale,name=s.name,rough=rough); print(s.name,sum(len(f) for f in s.m.F),'tris',n//1024,'KB h=%.2f'%(P[:,1].max()*s.scale)); return dict(height=round(float(P[:,1].max()*s.scale),3),scale=s.scale,clips=list(s.clips))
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
        p=base(t); F,H=gait(t,.052,.055,.026,0,.25,.62); p['root']=J['hips']+V(.003*S(t),-.006+.003*S(t,2),0); p['hips']=E(0,3*S(t,1,.1),2.5*S(t)); p['spine']=E(0,-3*S(t,1,.1),-2*S(t)); p['chest']=E(1.5*S(t,2),-3*S(t,1,.1),-2*S(t)); p['neck']=E(-3+2*S(t,2,.2),2*S(t)); p['head']=E(3-1.5*S(t,2,.2),2*S(t,1,.1)); tail(p,(10,6,2,-6,-14),(0,)*5,t,1,8); legs(p,F,H); return p
    def run(t):
        p=base(t); sw=S(t,1,.0); F={};H={}
        for s,o in (('L',0),('R',.10)):
            for D,po,z0,st in ((F,.50,.095,.105),(H,0,-.105,.110)):
                u=(t+o+po)%1; du=.38
                if u<du: k=u/du; z=z0+st*(1-2*k);y=0;an=max(0,(k-.5)/.5)*45
                else: k=(u-du)/(1-du); e=k*k*(3-2*k); z=z0+st*(-1+2*e); y=.060*np.sin(PI*k); an=60*(1-k)-20*k
                D[s]=(z,y,an) if D is F else (z,y,an,15-40*((z-z0)/st)+(20*np.sin(PI*k) if u>=du else 0))
        b2=S(t,1,.12); p['root']=J['hips']+V(0,-.012+.018*S(t,1,.30),0); p['hips']=E(14*b2); p['spine']=E(-15*b2); p['chest']=E(-9*b2); p['neck']=E(9+5*b2); p['head']=E(-7+4*b2); p['ear_L']=E(-22);p['ear_R']=E(-22); tail(p,(24,16,8,0,-8),(0,)*5,t,1,4); 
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
    b.clip('idle',6,idle);b.clip('walk',.875,walk);b.clip('run',.5,run);b.clip('sit',6,sit);b.clip('sleep',4.5,sleep); return b
# ------------------------------------------------ hoofed animals
def ungulate(name,sc,o):
    K=[('hips',None,(0,.98,-.42)),('spine','hips',(0,1.0,-.05)),('chest','spine',(0,.98,.30)),('neck','chest',o['neck0']),('neck2','neck',o['neck1']),('head','neck2',o['head']),('ear_L','head',o['ear']),('ear_R','head',(-o['ear'][0],)+tuple(o['ear'][1:])),('tail1','hips',o['tail'][0]),('tail2','tail1',o['tail'][1])]
    for s,m in (('L',1),('R',-1)): w=o['w']; K+=[(f'fu_{s}','chest',(m*w,.86,.36)),(f'fl_{s}',f'fu_{s}',(m*w,.50,.37)),(f'fp_{s}',f'fl_{s}',(m*w,.10,.36)),(f'hu_{s}','hips',(m*w,.90,-.42)),(f'hl_{s}',f'hu_{s}',(m*w,.66,-.34)),(f'hk_{s}',f'hl_{s}',(m*w,.44,-.50)),(f'hp_{s}',f'hk_{s}',(m*w,.10,-.45))]
    b=Beast(name,K,k=.07,scale=sc); J=b.J
    def gait(t,st,lf,duty,ph,off=.5):
        F={};H={}
        for s,q in (('L',0),('R',off)):
            for D,po,z0,a in ((F,ph,.36,st),(H,0,-.45,st)):
                u=(t+q+po)%1
                if u<duty: k=u/duty;z=z0+a*(1-2*k);y=0;an=max(0,(k-.75)/.25)*25
                else: k=(u-duty)/(1-duty);e=k*k*(3-2*k);z=z0+a*(-1+2*e);y=lf*np.sin(PI*k);an=60*np.sin(PI*k*.8)
                D[s]=(z,y,an) if D is F else (z,y,an,-14*((z-z0)/a)+(22*np.sin(PI*k) if u>=duty else 0))
        return F,H
    def legs(p,F,H):
        w=o['w']
        for s,m in (('L',1),('R',-1)):
            z,y,an=F[s]; p[f'ik:fu_{s}']=(f'fl_{s}',f'fp_{s}',V(m*w,.10+y,z),V(0,0,1)); p[f'W:fp_{s}']=E(an)
            z,y,an,hk=H[s]; paw=V(m*w,.10+y,z); p[f'ik:hu_{s}']=(f'hl_{s}',f'hk_{s}',paw+E(hk)@(J[f'hk_{s}']-J[f'hp_{s}']),V(0,.1,1)); p[f'W:hk_{s}']=E(hk); p[f'W:hp_{s}']=E(an)
    ST=({s:(.36,0,0) for s in 'LR'},{s:(-.45,0,0,0) for s in 'LR'})
    def idle(t):
        g=np.interp(t,[0,.10,.22,.50,.62,1],[0,0,1,1,0,0]) if o.get('graze') else 0; g=g*g*(3-2*g); p={'root':J['hips']+V(.008*S(t),-.006,0)}; p['spine']=E(.6*S(t,3)); p['chest']=E(5*g); lk=np.interp(t,[0,.62,.70,.86,.94,1],[0,0,22,22,0,0]); G=o.get('grazeang',(62,34,-8)); p['neck']=E(G[0]*g+1.2*S(t,2),lk*.3); p['neck2']=E(G[1]*g,lk*.4); p['head']=E(G[2]*g+2*S(t,2,.2)+(3*S(t,12) if .28<t<.45 else 0),lk*.5); p['ear_L']=E(0,-25 if .33<t<.36 or .72<t<.75 else 0,6*S(t,2)); p['ear_R']=E(0,25 if .55<t<.58 else 0,-6*S(t,2)); p['tail1']=E(3*S(t,2),14*S(t,3)*(.4+.6*(S(t,1,.3)>0)));p['tail2']=E(0,16*S(t,3,-.12)); legs(p,*ST); return p
    def walk(t):
        p={'root':J['hips']+V(.01*S(t),-.012+.010*S(t,2),0)}; p['hips']=E(1.2*S(t,2),2*S(t,1,.1),2*S(t)); p['spine']=E(-1*S(t,2),-2*S(t,1,.1),-1.5*S(t)); p['neck']=E(3+4*S(t,2,.15)); p['neck2']=E(1+2*S(t,2,.1)); p['head']=E(-3-3*S(t,2,.1)); p['tail1']=E(-4,7*S(t));p['tail2']=E(0,10*S(t,1,-.15)); legs(p,*gait(t,o.get('st',.24),.12,.62,.25)); return p
    def run(t):
        q=S(t,1,.12); p={'root':J['hips']+V(0,-.03+.085*S(t,1,.30),0)}; p['hips']=E(9*q);p['spine']=E(-7*q);p['chest']=E(-6*q);p['neck']=E(12+6*q);p['neck2']=E(6+3*q);p['head']=E(-12-5*q);p['tail1']=E(30);p['tail2']=E(6*q); F,_=gait(t,.44,.24,.36,.5,.10); _,H=gait(t,.44,.22,.36,0,.10); legs(p,F,H); return p
    b.clip('idle',8,idle);b.clip('walk',1.125,walk)
    if o.get('run'): b.clip('run',.625,run)
    return b
def legset(b,o,r):
    for s,m in (('L',1),('R',-1)):
        w=m*o['w']; b.add(f'fu_{s}',lambda P,w=w:smin(cone(P,(w*.92,.92,.33),(w,.62,.365),r[0],r[1]),cone(P,(w,.62,.365),(w,.50,.37),r[1],r[2]),.02),.06).add(f'fl_{s}',lambda P,w=w:smin(cone(P,(w,.50,.372),(w,.30,.365),r[2],r[3]),cone(P,(w,.30,.365),(w,.12,.36),r[3],r[3]*1.12),.02),.03)
        b.add(f'hu_{s}',lambda P,w=w:smin(ell(P,(w*.85,.90,-.40),(r[0]*1.05,.20,.17),rot('x',-12)),cone(P,(w,.80,-.38),(w,.66,-.345),r[0]*1.05,r[1]*1.05),.06),.07).add(f'hl_{s}',lambda P,w=w:cone(P,(w,.66,-.345),(w,.45,-.495),r[1]*1.02,r[2]*.95),.04).add(f'hk_{s}',lambda P,w=w:smin(cone(P,(w,.45,-.495),(w,.28,-.475),r[2]*.92,r[3]),cone(P,(w,.28,-.475),(w,.12,-.45),r[3],r[3]*1.15),.02),.025)
        for q,z in (('fp',.36),('hp',-.45)): b.add(f'{q}_{s}',lambda P,w=w,z=z:smax(cone(P,(w,.115,z),(w,.0,z+.045),r[3]*1.05,r[4]),-P[:,1],.008),.018)
def deer():
    o=dict(w=.095,neck0=(0,1.10,.42),neck1=(0,1.32,.56),head=(0,1.53,.66),ear=(.055,1.60,.625),tail=((0,1.06,-.60),(0,1.02,-.67)),run=1,graze=1,grazeang=(74,40,-20),st=.25)
    b=ungulate('deer',.92,o)
    b.add('hips',lambda P:ell(P,(0,.98,-.40),(.150,.165,.215))).add('spine',lambda P:ell(P,(0,.955,-.05),(.150,.155,.32))).add('chest',lambda P:ell(P,(0,.955,.28),(.145,.185,.20)))
    b.add('neck',lambda P:cone(P,(0,1.02,.36),(0,1.32,.555),.120,.072)).add('neck2',lambda P:cone(P,(0,1.32,.555),(0,1.53,.645),.072,.056)).add('head',lambda P:smin(ell(P,(0,1.565,.675),(.066,.064,.085)),cone(P,(0,1.55,.70),(0,1.505,.845),.048,.028),.03),.03)
    legset(b,o,(.078,.045,.034,.0235,.034))
    for s,m in (('L',1),('R',-1)): R=rot('z',-m*62)@rot('y',m*20); b.add(f'ear_{s}',lambda P,m=m,R=R:ell(P,V(m*.115,1.625,.610),(.030,.078,.012),R),.012)
    b.add('tail1',lambda P:ell(P,(0,1.03,-.625),(.034,.060,.040),rot('x',30)),.03)
    def col(P,N):
        c=mix('#ddd9d6','#fbf9f4',ss(-.6,.6,N[:,1])); c=c+(hexc('#c9c3cf')-c)*(.6*ss(-.2,-1,N[:,1]))[:,None]
        sp=np.zeros(len(P)); r=np.random.default_rng(5); 
        for i in range(34):
            q=V(0,r.uniform(.98,1.12),r.uniform(-.55,.36)); s_=r.choice([-1,1]); d=np.hypot(P[:,1]-q[1],P[:,2]-q[2]); sp=np.maximum(sp,ss(.036,.018,d)*(P[:,0]*s_>.03))
        c=c+(hexc('#e8c98e')-c)*(.55*sp)[:,None]; hf=ss(.075,.06,P[:,1]); c=c+(hexc('#5b5260')-c)*hf[:,None]; lg=ss(.55,.2,P[:,1]); c=c+(hexc('#cfc6c6')-c)*(.5*lg*(1-hf))[:,None]
        nz=ss(.835,.858,P[:,2]); c=c+(hexc('#4c424c')-c)*nz[:,None]; e=(np.abs(P[:,0])>.075)&(P[:,1]>1.58)&(N[:,2]>.2); return np.where(e[:,None],hexc('#e6b9a8'),c)
    b.sculpt((-.26,-.01,-.72),(.26,1.75,.92),.0150,3300,col,sharp=.03,ne=.006)
    for m in (1,-1):
        c0=V(m*.066,1.577,.715); ux=V(m*.004,0,.021); uy=V(0,.0155,0); b.decal(c0,ux*1.25,uy*1.3,almond(10,.8,.6,-.2),'#8b7784','head',.0015,1);b.decal(c0,ux,uy,almond(10,.85,.65,-.2),'#1d1418','head',.003,2,.002); b.decal(c0+V(0,.005,.005),ux*.26,uy*.3,disc(6),'#ffffff','head',.0066,1)
        # antlers – pale gold, curved like brush strokes
        an=lambda x:mix('#b99b6b','#f3e6c4',x)
        b.tube([(m*.030,1.61,.655,.0145),(m*.075,1.70,.60,.0130),(m*.150,1.80,.545,.0115),(m*.190,1.93,.545,.0095),(m*.170,2.06,.60,.003)],an,'head',6,11); b.tube([(m*.045,1.645,.635,.011),(m*.065,1.71,.70,.009),(m*.060,1.775,.755,.002)],an,'head',5,5); b.tube([(m*.150,1.80,.546,.010),(m*.215,1.86,.49,.008),(m*.250,1.94,.465,.002)],an,'head',5,5); b.tube([(m*.187,1.92,.545,.008),(m*.140,1.98,.50,.006),(m*.115,2.05,.485,.002)],an,'head',5,5)
    return b
def horse():
    o=dict(w=.135,neck0=(0,1.12,.42),neck1=(0,1.40,.62),head=(0,1.64,.70),ear=(.045,1.78,.665),tail=((0,1.14,-.68),(0,.90,-.80)),st=.27)
    b=ungulate('horse',1.0,o)
    b.add('hips',lambda P:ell(P,(0,1.02,-.42),(.255,.250,.31))).add('spine',lambda P:ell(P,(0,.965,-.05),(.250,.240,.38))).add('chest',lambda P:ell(P,(0,.985,.31),(.230,.265,.25)))
    b.add('neck',lambda P:ell(P,(0,1.20,.46),(.130,.29,.235),rot('x',34)),.09).add('neck2',lambda P:ell(P,(0,1.45,.62),(.095,.23,.175),rot('x',22)),.08).add('head',lambda P:smin(ell(P,(0,1.665,.735),(.082,.095,.115)),cone(P,(0,1.63,.79),(0,1.475,.985),.072,.052),.05),.05)
    b.add('neck2',lambda P:box(P,(0,1.60,.555),(.018,.18,.040),.014,rot('x',24)),.02).add('neck',lambda P:box(P,(0,1.36,.420),(.020,.15,.045),.014,rot('x',40)),.02).add('head',lambda P:ell(P,(0,1.765,.735),(.028,.045,.045)),.02)
    legset(b,o,(.115,.072,.050,.035,.058))
    for s,m in (('L',1),('R',-1)): b.add(f'ear_{s}',lambda P,m=m:ell(P,(m*.045,1.805,.665),(.022,.060,.014),rot('z',-m*12)),.015)
    b.add('tail1',lambda P:cone(P,(0,1.14,-.67),(0,.98,-.775),.045,.070),.03).add('tail2',lambda P:cone(P,(0,.98,-.775),(0,.62,-.80),.070,.018),.03)
    def col(P,N):
        c=mix('#8f4f28','#c47b3f',ss(-.7,.7,N[:,1])); belly=ss(-.3,-.9,N[:,1]); c=c+(hexc('#e7cfa3')-c)*(.7*belly)[:,None]; run=np.sin(P[:,2]*22+3*np.sin(P[:,0]*14))*.5+.5; c=c+(hexc('#d9a052')-c)*(.35*run*ss(1.25,.7,P[:,1]))[:,None]
        d=lambda m,h:c+(hexc(h)-c)*m[:,None]; c=d(ss(.42,.30,P[:,1]),'#f0e4cc'); c=d(ss(.085,.07,P[:,1]),'#3b2c2a'); crest=(np.abs(P[:,0])<.030)&(((P[:,1]-1.36)*.75-(P[:,2]-.43)*.65>.012)&(P[:,1]>1.22)&(P[:,1]<1.76))|((P[:,1]>1.755)&(np.abs(P[:,0])<.034)&(P[:,2]>.69)); c=np.where(crest[:,None],hexc('#f0e4cc'),c); c=d(((P[:,2]<-.70)&(P[:,1]<1.15)).astype(float),'#f0e4cc'); bl=ss(.030,.020,np.abs(P[:,0]))*(P[:,2]>.80)*(N[:,2]>.0); c=d(bl,'#f3ead6'); return d(ss(.985,1.02,P[:,2]),'#6b4a42')
    b.sculpt((-.30,-.01,-.92),(.30,1.92,1.09),.0185,3600,col,sharp=.045,ne=.008)
    body=lambda P:b.field(P)
    # saddle blanket (石绿) + saddle, bridle
    def cloth(u,v,off,z0,z1,drop):
        a=u*drop; z=z0+(z1-z0)*v; P=np.stack([np.sin(a)*.5,1.0+np.cos(a)*.5,z],-1).reshape(-1,3); O=np.stack([0*z.ravel(),np.full(z.size,1.0),z.ravel()],-1)
        lo=np.zeros(len(P));hi=np.ones(len(P))
        for _ in range(16): m_=(lo+hi)/2; Q=O+(P-O)*m_[:,None]; ins=body(Q)<0; lo=np.where(ins,m_,lo);hi=np.where(ins,hi,m_)
        Q=O+(P-O)*hi[:,None]; return (Q+nrm(P-O)*off).reshape(z.shape+(3,))
    for (n1,n2,off,z0,z1,dr,cc,rim) in ((17,9,.020,-.30,.20,1.75,'#4f8f74','#e0a83a'),(11,7,.045,-.20,.12,.95,'#7a3a2a','#c79a4b')):
        U,Vv=np.meshgrid(np.linspace(-1,1,n1),np.linspace(0,1,n2)); P=cloth(U,Vv,off,z0,z1,dr); e=np.maximum(np.abs(U),np.abs(Vv*2-1)); P[...,1]+=(.045*np.abs(Vv*2-1)**2 if n1==11 else 0); C=lin(np.where((e>.80)[...,None],hexc(rim),hexc(cc))); W=b.m.w(P.shape[0]*P.shape[1],'spine'); b.m.grid(P,(0,0),C,W,flip=False)
        if (gridnormals(P,False)[n2//2,n1//2]@V(0,1,0))<0: b.m.F[-1]=b.m.F[-1][:,::-1]; b.m.N[-1]=-b.m.N[-1]
    for m in (1,-1):
        c0=V(m*.080,1.700,.790); ux=V(m*.002,0,.024);uy=V(0,.018,0); b.decal(c0,ux*1.3,uy*1.35,almond(10,.8,.6,-.15),'#5b3320','head',.002,1); b.decal(c0,ux,uy,almond(10,.85,.65,-.15),'#17100f','head',.004,2,.003); b.decal(c0+V(0,.006,.006),ux*.25,uy*.3,disc(6),'#ffffff','head',.009,1)
    ring=lambda c,n_,r1,r2,w,colr,bone:None
    for (cy,cz,tiltx,r1,r2) in ((1.545,.905,48,.070,.082),(1.66,.72,-8,.090,.118)):
        a=np.linspace(0,2*PI,17); Rm=rot('x',tiltx); 
        P=np.stack([np.stack([np.sin(a)*(r1+.012),np.full(17,h),np.cos(a)*(r2+.012)],-1)@Rm.T+V(0,cy,cz) for h in (-.011,.011)])
        for _ in range(8): q=P.reshape(-1,3); P=(q-grad(body,q,.004)*(body(q)-.007)[:,None]).reshape(P.shape)
        b.m.grid(P,(0,0),lin(hexc('#8e2f2a')),'head'); 
    b.tube([(.0,1.47,.52,.0),(0,1.30,.66,.030),(0,1.245,.665,.042),(0,1.18,.66,.020)][1:],'#c8432b','neck',7,7); return b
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
    o['idle']=idle; return birdclips(b,o,1.5,(30,4,.06))
def donkey():
    """贾岛's donkey: short, big-headed, long ears, pale muzzle and belly, dark cross on the shoulders"""
    o=dict(w=.125,neck0=(0,1.10,.42),neck1=(0,1.33,.60),head=(0,1.50,.68),ear=(.045,1.63,.64),tail=((0,1.12,-.66),(0,.90,-.75)),st=.24,graze=1,grazeang=(18,12,-4))
    b=ungulate('donkey',.74,o)
    b.add('hips',lambda P:ell(P,(0,1.0,-.42),(.225,.225,.28))).add('spine',lambda P:ell(P,(0,.950,-.05),(.245,.245,.38))).add('chest',lambda P:ell(P,(0,.965,.30),(.205,.235,.24)))
    b.add('neck',lambda P:ell(P,(0,1.16,.45),(.105,.25,.185),rot('x',38)),.09).add('neck2',lambda P:ell(P,(0,1.36,.60),(.085,.19,.150),rot('x',26)),.08).add('head',lambda P:smin(ell(P,(0,1.535,.715),(.092,.110,.125)),cone(P,(0,1.50,.78),(0,1.345,.990),.080,.064),.05),.05)
    b.add('neck2',lambda P:box(P,(0,1.51,.535),(.014,.13,.034),.012,rot('x',28)),.02).add('neck',lambda P:box(P,(0,1.30,.415),(.014,.13,.036),.012,rot('x',42)),.02)
    legset(b,o,(.100,.062,.046,.034,.052))
    for s,m in (('L',1),('R',-1)): b.add(f'ear_{s}',lambda P,m=m:smax(ell(P,(m*.082,1.755,.630),(.034,.150,.022),rot('z',-m*17)),-ell(P,(m*.086,1.770,.655),(.020,.120,.016),rot('z',-m*17)),.006),.016)
    b.add('tail1',lambda P:cone(P,(0,1.12,-.63),(0,.94,-.745),.030,.018),.03).add('tail2',lambda P:smin(cone(P,(0,.94,-.745),(0,.74,-.77),.018,.015),ell(P,(0,.66,-.775),(.034,.10,.034)),.03),.02)
    def col(P,N):
        c=mix('#77706c','#a39a90',ss(-.7,.7,N[:,1])); d=lambda m,h:c+(hexc(h)-c)*np.clip(m,0,1)[:,None]; gr=np.sin(P[:,2]*60+9*np.sin(P[:,1]*23))*np.sin(P[:,1]*71); c=c*(1+.05*gr)[:,None]
        c=d(.85*ss(-.25,-.85,N[:,1])*(P[:,1]>.6),'#e6ddcc'); c=d(ss(.90,.95,P[:,2]),'#eee6d8'); c=d(.8*ss(.45,.25,P[:,1]),'#8d8781'); c=d(ss(.075,.06,P[:,1]),'#332c2b')
        c=d(.85*ss(.030,.018,np.abs(P[:,0]))*(N[:,1]>.2)*(P[:,2]<.4)*(P[:,1]>1.0),'#3f3836'); c=d(.8*ss(.030,.016,np.abs(P[:,2]-.26))*(P[:,1]>.93)*(P[:,2]<.34),'#3f3836')
        cr=(np.abs(P[:,0])<.022)&(((P[:,1]-1.30)*.75-(P[:,2]-.43)*.65>.012)&(P[:,1]>1.18)&(P[:,1]<1.66)); c=np.where(cr[:,None],hexc('#332d2d'),c); c=d((P[:,2]<-.70)*(P[:,1]<.78),'#332d2d'); c=d(ss(1.83,1.88,P[:,1]),'#332d2d'); ie=(P[:,1]>1.64)&(N[:,2]>.55)&(np.abs(P[:,0])>.06); c=np.where(ie[:,None],hexc('#d9c4b4')*.95,c)
        e=np.hypot(P[:,1]-1.545,P[:,2]-.775); c=d(.8*ss(.050,.030,e)*(np.abs(P[:,0])>.05),'#ece4d6'); nl=np.hypot(np.abs(P[:,0])-.036,P[:,1]-1.355); return d(ss(.016,.009,nl)*(P[:,2]>1.0),'#3a3030')
    b.sculpt((-.28,-.01,-.88),(.28,1.95,1.10),.0180,3600,col,sharp=.04,ne=.008)
    body=lambda P:b.field(P)
    def cloth(u,v,off,z0,z1,drop):
        a=u*drop; z=z0+(z1-z0)*v; P=np.stack([np.sin(a)*.5,1.0+np.cos(a)*.5,z],-1).reshape(-1,3); O=np.stack([0*z.ravel(),np.full(z.size,1.0),z.ravel()],-1); lo=np.zeros(len(P));hi=np.ones(len(P))
        for _ in range(16): m_=(lo+hi)/2; Q=O+(P-O)*m_[:,None]; ins=body(Q)<0; lo=np.where(ins,m_,lo);hi=np.where(ins,hi,m_)
        return ((O+(P-O)*hi[:,None])+nrm(P-O)*off).reshape(z.shape+(3,))
    for (n1,n2,off,z0,z1,dr,cc,rim) in ((17,9,.022,-.27,.16,1.45,'#8d7a5c','#5a4a38'),(11,7,.046,-.18,.09,.85,'#6a5a48','#4a3a2c')):
        U,Vv=np.meshgrid(np.linspace(-1,1,n1),np.linspace(0,1,n2),indexing='ij'); P=cloth(U,Vv,off,z0,z1,dr); G=gridnormals(P,False); ed=np.maximum(ss(.80,.9,np.abs(U)),ss(.36,.46,np.abs(Vv-.5))); b.m.grid(P,(0,0),lin(mix(cc,rim,ed)),'spine',flip=((G*(P-V(0,1.,0))).sum()<0))
    for m in (1,-1):
        c0=V(m*.0905,1.545,.775); b.decal(c0,V(m*.002,0,.023),V(0,.017,0),almond(10,.8,.6,-.2),'#2a2322','head',.002,2,.002); b.decal(c0+V(0,.006,.006),V(0,0,.006),V(0,.005,0),disc(6),'#ffffff','head',.006,1)
    b.tube([(.078,1.42,.90,.007),(0,1.475,.935,.007),(-.078,1.42,.90,.007)],'#7a4a2a','head',5,8); b.tube([(.080,1.42,.90,.006),(.105,1.50,.79,.006),(.095,1.60,.70,.006)],'#7a4a2a','head',5,6); b.tube([(-.080,1.42,.90,.006),(-.105,1.50,.79,.006),(-.095,1.60,.70,.006)],'#7a4a2a','head',5,6)
    # carry the head low, donkey-fashion: slide neck + head down/forward as one, and enlarge the head
    def warp(P): P=np.array(P,float); k=(ss(1.02,1.42,P[...,1]+.25*(P[...,2]-.5))*ss(.25,.50,P[...,2]))[...,None]; c=V(0,1.50,.68); return P+k*(V(0,-.17,.07)+(P-c)*.10)
    b.m.P=[warp(P) for P in b.m.P]; b.skel=[(n,p,tuple(warp(q)) if n in ('neck2','head','ear_L','ear_R') else q) for n,p,q in b.skel]
    for n,_,q in b.skel: b.J[n]=np.array(q,float)
    return b
ALL=dict(donkey=donkey,cat=cat,deer=deer,horse=horse,monkey=monkey,crow=crow,crane=crane)
def build(ids=None): return {i:ALL[i]().save() for i in (ids or ALL)}
if __name__=='__main__':
    import sys; build(sys.argv[1:])
