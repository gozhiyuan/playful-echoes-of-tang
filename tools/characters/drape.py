"""Seated cloth. Legs + floor give a height field; the skirt is laid over it at true cloth length, then the 8 skirt bones (turn, shift, stretch) are fitted to that surface.
python drape.py  → drape.json, read by anims.py. One fit serves every robe: pleats, trims and sashes ride on the same weights."""
import json,os,sys
from body import *
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Ro
FN=os.path.join(os.path.dirname(os.path.abspath(__file__)),'drape.json'); DS='FBLR'; SB=[f'skirt_{d}' for d in DS]+[f'skirt2_{d}' for d in DS]
def capsule_top(X,Z,a,b,ra,rb):
    """height of the upper side of a round cone seen from above (-1 where there is none)"""
    a=np.array(a,float);b=np.array(b,float); best=np.full(X.shape,-1.)
    for t in np.linspace(0,1,24):
        c=a+(b-a)*t; r=ra+(rb-ra)*t; q=r*r-(X-c[0])**2-(Z-c[2])**2; best=np.maximum(best,np.where(q>0,c[1]+np.sqrt(np.maximum(q,0)),-1))
    return best
def field(legs,torso,blur=.021,floor=.010):
    n=241; ax=np.linspace(-.8,.8,n); X,Z=np.meshgrid(ax,ax); H=np.full(X.shape,floor)
    for a,b,ra,rb in legs: H=np.maximum(H,capsule_top(X,Z,a,b,ra,rb))
    H=np.maximum(H,torso(X,Z)); px=ax[1]-ax[0]
    from scipy.ndimage import grey_closing; H=H+(grey_closing(H,size=(int(.22/px),)*2)-H)*.42; G=gaussian_filter(np.maximum(H,gaussian_filter(H,2.2*blur/px)),blur/px); f=lambda x,z:map_coordinates(G,[(np.asarray(z)+.8)/px,(np.asarray(x)+.8)/px],order=1,mode='nearest'); f.raw=G; return f
def target(H,hem,waist,R,ph,ys,y0):
    """lay the cloth: every meridian runs from the waist outwards over H to the hem outline, material spread evenly along its length"""
    out=np.zeros((len(ys),len(ph),3)); arc=np.r_[0,np.cumsum(np.abs(np.diff(ys)))]; arc/=arc[-1]
    for j,a in enumerate(ph):
        p0=waist(a); p1=np.array(hem(a)); t=np.linspace(0,1,90); x=p0[0]+(p1[0]-p0[0])*t; z=p0[2]+(p1[1]-p0[2])*t; h=H(x,z); y=np.maximum(h,p0[1]-(t*1.0)*3.) if 0 else h; k=ss(0,.16,t); y=p0[1]*(1-k)+y*k
        s=np.r_[0,np.cumsum(np.hypot(np.hypot(np.diff(x),np.diff(z)),np.diff(y)))]; s/=s[-1]; u=arc**1.0; out[:,j]=np.stack([np.interp(u,s,x),np.interp(u,s,y),np.interp(u,s,z)],-1)
    return out
def mats(q,hipM):
    """params → world 4×4 of the 8 bones. per bone: rotvec(3) shift(3) log-stretch(3)"""
    q=q.reshape(8,9); M={}
    for i,b in enumerate(SB):
        par=hipM if i<4 else M[SB[i-4]]; o=JP[b]-(JP['hips'] if i<4 else JP[SB[i-4]]); T=np.eye(4); T[:3,:3]=Ro.from_rotvec(q[i,:3]).as_matrix()*np.exp(q[i,6:9]); T[:3,3]=o+q[i,3:6]; M[b]=par@T
    return M
def skin(P,W,M,hipM):
    P1=np.c_[P,np.ones(len(P))]; out=(P1@hipM[:3].T)*W[:,BONES.index('hips')][:,None]; I=JP['hips'].copy(); out=((P-I)@hipM[:3,:3].T+hipM[:3,3])*W[:,BONES.index('hips')][:,None]
    for b in SB: out=out+((P-JP[b])@M[b][:3,:3].T+M[b][:3,3])*W[:,BONES.index(b)][:,None]
    return out
def hipmat(pos,R): M=np.eye(4); M[:3,:3]=R; M[:3,3]=pos; return M
def fit(P0,W,Tg,Wt,hipM,guess,sym=None):
    q0=guess.copy()
    def f(q):
        e=(skin(P0,W,mats(q,hipM),hipM)-Tg)*Wt[:,None]; Q=q.reshape(8,9); return np.r_[e.ravel(),.02*Q[:,3:6].ravel()*8,.012*(Q[:,6:9]+.12).ravel()*6,.004*Q[:,:3].ravel()]
    lo=np.tile([-3.2]*3+[-.14]*3+[-.95]*3,8);hi=np.tile([3.2]*3+[.14]*3+[.12]*3,8); r=least_squares(f,np.clip(q0,lo+1e-3,hi-1e-3),bounds=(lo,hi),max_nfev=60); return r.x,np.sqrt((((skin(P0,W,mats(r.x,hipM),hipM)-Tg)**2).sum(1)).mean())
def weights(P):
    d=wbody(P,0.); W=np.zeros((len(P),len(BONES)))
    for b,v in d.items(): W[:,BONES.index(b)]+=v
    k=np.argsort(-W,1)[:,4:]; np.put_along_axis(W,k,0,1); return W/W.sum(1,keepdims=True)
def robes(): return [Robe(amp=0,torso=0,sag=0,hem=.06),Robe(FEM,amp=0,torso=0,sag=0,hem=.06),Robe(amp=0,torso=0,sag=0,hem=.08,wide=.9,deep=.9)]
def solve_pose(legs,hips,hipR,hem,torso,guess,blur=.016):
    H=field(legs,torso,blur); hM=hipmat(hips,hipR); ph=np.linspace(-PI,PI,33)[:-1]; A=[];B=[];C_=[];D=[]
    for R in robes():
        ys=np.linspace(.90,R.hem,17); P=np.stack([R.py(ph,np.full(32,y)) for y in ys]); wa=lambda a,R=R:(hipR@(R.py(np.array([a]),np.array([.90]))[0]-JP['hips'])+hips)
        T=target(H,hem,wa,R,ph,ys,.9); T[...,1]+=.012*ss(0,.2,np.linspace(0,1,17))[:,None]; A.append(P.reshape(-1,3));B.append(weights(P.reshape(-1,3)));C_.append(T.reshape(-1,3)); D.append((np.linspace(.8,1.25,17)[:,None]*np.ones(32)).ravel())
    A,B,C_,D=map(np.concatenate,(A,B,C_,D)); q,e=fit(A,B,C_,D,hM,guess); print('rms',round(e*1000,1),'mm'); return q,(A,B,C_,hM,H)
def polar(*pts):
    """outline on the floor: (azimuth°, x, z) for the left half → closed smooth curve"""
    a=np.radians([p[0] for p in pts]); X=np.array([p[1] for p in pts]);Z=np.array([p[2] for p in pts]); aa=np.r_[-a[::-1][:-1] if a[0]==0 else -a[::-1],a]; xx=np.r_[-X[::-1][:-1],X];zz=np.r_[Z[::-1][:-1],Z]
    fx,fz=PchipInterpolator(aa,xx),PchipInterpolator(aa,zz); return lambda t:(float(fx(t)),float(fz(t)))
def pose_legs(P,th=(.086,.072),sh=(.060,.046),foot=.045):
    import anims; G,X=anims.solve(P); L_=[]
    for s in 'LR':
        k,f=X[f'shin_{s}'],X[f'foot_{s}']; t=G[f'foot_{s}']@np.array([0,-.03,.13]); L_+=[(X[f'thigh_{s}'],k,*th),(k,f,*sh),(f,f+t,foot,.03)]
    return L_
def euler_guess(F,B,L,R_,k=-.2):
    E=lambda x,z:Ro.from_euler('YXZ',[0,np.radians(x),np.radians(z)]); q=np.zeros((8,9)); q[:,6:]=k
    for i,(a,b) in enumerate((F,B,L,R_)): A=E(*a);C=E(*b); q[i,:3]=A.as_rotvec();q[i+4,:3]=(A.inv()*C).as_rotvec()
    return q.ravel()
def setups():
    """name → legs, hips, hem outline, torso footprint, first guess"""
    import anims,anims_act; from anims import Pose
    p=Pose(); anims.sitpose(p); S_=dict(legs=pose_legs(p),hips=p.hips,R=p.r['hips'],tor=lambda X,Z:np.where((X/.150)**2+((Z+.055)/.115)**2<1,.20,-1.),
        hem=((0,-.01,.395),(24,.155,.425),(48,.335,.400),(66,.475,.285),(82,.500,.130),(100,.400,-.040),(125,.300,-.215),(155,.150,-.335),(180,0,-.350)),guess=euler_guess(((-70,0),(-40,0)),((50,0),(38,0)),((-16,66),(-8,30)),((-16,-66),(-8,-30))))
    p=Pose(); anims_act.seiza(p); K_=dict(legs=pose_legs(p),hips=p.hips,R=p.r['hips'],tor=lambda X,Z:np.where((X/.145)**2+((Z+.065)/.125)**2<1,.27,-1.),
        hem=((0,0,.375),(20,.130,.400),(45,.265,.330),(75,.300,.130),(105,.285,-.090),(135,.245,-.270),(160,.12,-.350),(180,0,-.355)),guess=euler_guess(((-70,0),(-10,0)),((40,0),(60,0)),((-10,25),(0,30)),((-10,-25),(0,-30))))
    return dict(sit=S_,kneel=K_)
def main():
    out={}; dbg={}
    for k,s in setups().items(): out[k],dbg[k]=solve_pose(s['legs'],s['hips'],s['R'],polar(*s['hem']),s['tor'],s['guess'],blur=.021)
    J={}
    for k,q in out.items(): J[k]={b:dict(r=[round(float(x),4) for x in q.reshape(8,9)[i,:3]],p=[round(float(x),4) for x in q.reshape(8,9)[i,3:6]],s=[round(float(np.exp(x)),4) for x in q.reshape(8,9)[i,6:9]]) for i,b in enumerate(SB)}
    json.dump(J,open(FN,'w'),separators=(',',':')); return out,dbg
def load(): return json.load(open(FN))
def params(J): return np.array([np.r_[J[b]['r'],J[b]['p'],np.log(J[b]['s'])] for b in SB]).ravel()
def laid(R,s,H,seed,nph=73,ny=34):
    """this robe's own cloth laid over the legs: → grid of positions over (azimuth, rest height)"""
    r=np.random.default_rng(seed); a0,a1=r.uniform(0,6.28,2); L_=np.interp(.9-R.hem,[.25,.74],[.42,1.]); out=polar(*s['hem']); ph=np.linspace(-PI,PI,nph); ys=np.linspace(.90,R.hem,ny); T=np.zeros((ny,nph,3)); u0=np.linspace(0,1,ny)
    for j,a in enumerate(ph):
        w=s['R']@(R.py(np.array([a]),np.array([.90]))[0]-JP['hips'])+s['hips']; w=w-s['R']@np.array([np.sin(a),0,np.cos(a)])*R.fold(np.array([a]),np.array([.9]))[0]; hx,hz=out(a); wob=1+(.030*np.sin(5*a+a0)+.022*np.sin(9*a+a1))*(L_>.9); hx,hz=w[0]+(hx*wob-w[0])*L_,w[2]+(hz*wob-w[2])*L_
        t=np.linspace(0,1,160); x=w[0]+(hx-w[0])*t; z=w[2]+(hz-w[2])*t; k=ss(0,.22,t); y=w[1]*(1-k)+(H(x,z)+.013*ss(0,.15,t))*k
        ds=np.hypot(np.hypot(np.diff(x),np.diff(z)),np.diff(y)); g=np.gradient(gaussian_filter(y,3),t); cv=np.abs(np.gradient(np.arctan(g/np.hypot(hx-w[0],hz-w[2])),t)); q=ds*(1+.55*np.minimum(cv[:-1]/6,2.5)); q=np.r_[0,np.cumsum(q)]; q/=q[-1]; T[:,j]=np.stack([np.interp(u0,q,x),np.interp(u0,q,y),np.interp(u0,q,z)],-1)
    T[:,1:-1]=(T[:,:-2]+2*T[:,1:-1]+T[:,2:])/4; T[:,0]=T[:,-1]=(T[:,1]+T[:,-2])/2; T[0]=T[0]; return ph,ys,T
def morphs(c,seed=1):
    """per-character shape keys (rest-space offsets) that turn the fitted bones into properly laid cloth. → {name:(idx, dP, dN)}"""
    P,N,U,C,W,F=c.m.merged(); R=getattr(c,'R',None)
    if R is None: return {}
    sk=[BONES.index(b) for b in SB]; hi=BONES.index('hips'); foot=W[:,[BONES.index(b) for b in BONES if b[:4] in('thig','shin','foot')]].sum(1)
    ix=np.where((W[:,sk].sum(1)>.004)&(foot<.01)&(P[:,1]<.90))[0]; k=np.argsort(-W,1)[:,4:]; W=W.copy(); np.put_along_axis(W,k,0,1); W/=W.sum(1,keepdims=True); J=load(); out={}
    p=P[ix];n=nrm(N[ix]);w=W[ix]; y=np.clip(p[:,1],R.hem,.90); fw,fd,fz=R.fw(y),R.fd(y),R.fz(y); q=lambda v:np.sign(v)*np.abs(v)**(1/.9); az=np.arctan2(q(p[:,0]/fw),q((p[:,2]-fz)/fd))
    S0=np.stack([fw*np.sign(np.sin(az))*np.abs(np.sin(az))**.9,y,fd*np.sign(np.cos(az))*np.abs(np.cos(az))**.9+fz],-1); e_n=nrm(np.stack([np.sin(az)/1.,0*az,np.cos(az)],-1)); e_t=np.stack([np.cos(az),0*az,-np.sin(az)],-1); d=p-S0
    long_=(.9-R.hem)>.25
    for name,s in setups().items():
        hM=hipmat(s['hips'],s['R']); M=mats(params(J[name]),hM); A=np.zeros((len(ix),3,3)); B=np.zeros((len(ix),3))
        for b,m,o in [('hips',hM,JP['hips'])]+[(b,M[b],JP[b]) for b in SB]: ww=w[:,BONES.index(b)]; A+=ww[:,None,None]*m[:3,:3]; B+=ww[:,None]*(m[:3,3]-m[:3,:3]@o)
        if long_:
            g_=.026*ss(.24,.34,R.hem); H=field([(a,b,ra+g_,rb+g_) for a,b,ra,rb in s['legs']],s['tor']); ph,ys,T=laid(R,s,H,seed); du=np.gradient(T,axis=1); du[:,0]=du[:,-1]=(T[:,1]-T[:,-2])/2; dv=np.gradient(T,axis=0); Nn=nrm(np.cross(dv,du)); 
            if Nn[8:,:,1].mean()<0: Nn=-Nn
            for _ in range(2): Nn[1:-1]=nrm(Nn[:-2]+2*Nn[1:-1]+Nn[2:])
            Tt=nrm(du-Nn*(du*Nn).sum(-1,keepdims=True)); cr=[(.90-y)/(.90-R.hem)*(len(ys)-1),(az+PI)/(2*PI)*(len(ph)-1)]; sm=lambda G:np.stack([map_coordinates(G[...,i],cr,order=1,mode='nearest') for i in range(3)],-1)
            t,tn,tt=sm(T),nrm(sm(Nn)),nrm(sm(Tt)); tm=np.cross(tn,tt); tm*=np.sign((tm*sm(dv)).sum(1,keepdims=True)); dn=(d*e_n).sum(1);tg=(d*e_t).sum(1); dy=p[:,1]-y
            tar=t+tn*(np.maximum(dn,-.012)*.85)[:,None]+tt*tg[:,None]-tm*dy[:,None]*.5; nt=tn*(n*e_n).sum(1)[:,None]+tt*(n*e_t).sum(1)[:,None]-tm*n[:,1:2]
        else: tar=(p-JP['hips'])@s['R'].T+s['hips']; nt=n@s['R'].T
        tar[:,1]=np.maximum(tar[:,1],.004+.004*(d*e_n).sum(1).clip(0,1)); f=ss(.90,.86,p[:,1])[:,None]; cur=np.einsum('nij,nj->ni',A,p)+B; tar=cur+(tar-cur)*f
        q_=np.linalg.solve(A,(tar-B)[...,None])[...,0]; m=nrm(np.einsum('nji,nj->ni',A,nt)); m=n+(m-n)*f   # normals go through the same blend matrix
        dN=m-n; l=np.maximum(1,np.abs(dN).max(1)/.98)[:,None]
        for _ in range(12): dN=m/l-n; l=np.where(np.abs(dN).max(1,keepdims=True)>.99,l*1.15,l)
        out[name]=(ix,q_-p,np.clip(m/l-n,-1,1))
    return out
def view(dbg,out,fn):
    """quick shaded sheet: target cloth (left three) against the fitted bones (right three)"""
    from PIL import ImageDraw
    im=Image.new('RGB',(330*6,260*len(dbg)),'#e9e2d3'); d=ImageDraw.Draw(im); lt=nrm(np.array([.5,1.,.7]))
    for r_,(k,(A,B,T,hM,H)) in enumerate(dbg.items()):
        S_=skin(A,B,mats(out[k],hM),hM); n=17*32
        for c_,(Q,(el,az)) in enumerate([(Q,v) for Q in (T,S_) for v in ((14,0),(16,50),(75,0))]):
            g=Q[:n].reshape(17,32,3); g=np.concatenate([g,g[:,:1]],1); V=rot('x',el)@rot('y',-az); p=g@V.T; f=np.stack([g[:-1,:-1],g[:-1,1:],g[1:,1:],g[1:,:-1]],2).reshape(-1,4,3); q=f@V.T; N=nrm(np.cross(f[:,2]-f[:,0],f[:,3]-f[:,1])); N*=np.sign(N[:,1:2]+1e-9)
            for t in np.argsort(q[...,2].mean(1)): s=.45+.55*max(0,N[t]@lt); d.polygon([(330*c_+165+x*330,260*r_+190-y*330) for x,y,_ in q[t]],fill=tuple(int(v*s) for v in (225,220,240)),outline=(90,85,120))
    im.save(fn)
if __name__=='__main__':
    o,d=main()
    if len(sys.argv)>1: view(d,o,sys.argv[1])
