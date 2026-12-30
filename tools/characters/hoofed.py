"""蹄子动物：马（四匹）、驴、鹿。侧影和截面写成表，雕成一整块；肌肉、环境遮蔽、鞍辔、鬃尾都在这里。
骨名沿用旧马的二十四根，另加 jaw lids tail3 和几个记号骨：seat 鞍面、stir_L/R 马镫、rein 缰绳末端。
唐马的样子照昭陵六骏、三彩马、韩干《照夜白》：身圆颈弓、头小腿细、剪鬃留花、缚尾、障泥、杏叶。
/home/user/venv/bin/python tools/characters/build.py horse horse_wuhua horse_pingan horse_qiang donkey deer"""
from animals import *
import gait4
from scipy.spatial import cKDTree

# ---------- 截面沿一条线走：pts 每行 (x,y,z, 前后半径, 左右半径)
def curve(pts,n):
    p=np.asarray(pts,float); d=np.r_[0,np.cumsum(L(np.diff(p[:,:3],axis=0)))]; t=np.linspace(0,d[-1],n); return PchipInterpolator(d,p)(t)
def sweep(pts,n=20,cap=1.):
    Q=curve(pts,n) if n else np.asarray(pts,float); T=nrm(np.gradient(Q[:,:3],axis=0)); Nn=nrm(np.stack([0*T[:,0],-T[:,2],T[:,1]],1))
    def f(P):
        d=None
        for i in range(len(Q)-1):
            a,b=Q[i,:3],Q[i+1,:3]; ba=b-a; t=np.clip(((P-a)@ba)/(ba@ba),0,1); c=a+t[:,None]*ba; n_=Nn[i]+(Nn[i+1]-Nn[i])*t[:,None]; v=P-c; rd=Q[i,3]+(Q[i+1,3]-Q[i,3])*t; rw=Q[i,4]+(Q[i+1,4]-Q[i,4])*t
            u=(v*n_).sum(1); w=v@T[i]*((t<=0)|(t>=1)); x=v[:,0]; rc=np.minimum(rd,rw)*cap; k0=np.sqrt((x/rw)**2+(u/rd)**2+(w/rc)**2); k1=np.sqrt((x/rw**2)**2+(u/rd**2)**2+(w/rc**2)**2); e=np.where(k0<1e-4,-np.minimum(rd,rw),k0*(k0-1)/np.maximum(k1,1e-6)); d=e if d is None else np.minimum(d,e)
        return d
    f.Q=Q; f.N=Nn; return f
def sparse(f,lo,hi,vox,tris,ne=.004):
    """先粗后细：只在表面附近细算，省九成"""
    lo=np.asarray(lo,float);hi=np.asarray(hi,float); m=4; n=(np.ceil((hi-lo)/(vox*m)).astype(int)+1)*m; ax=[lo[i]+np.arange(n[i])*vox for i in range(3)]; c=[a[::m]+vox*1.5 for a in ax]
    G=np.stack(np.meshgrid(*c,indexing='ij'),-1).reshape(-1,3); D=f(G).reshape([len(a) for a in c]); D=np.repeat(np.repeat(np.repeat(D,m,0),m,1),m,2); near=np.abs(D)<vox*m*2.6; ix=np.argwhere(near); Q=np.stack([ax[k][ix[:,k]] for k in range(3)],1)
    D[near]=np.concatenate([f(q) for q in np.array_split(Q,max(1,len(Q)//150000))])
    key=hashlib.md5(D.astype('f4').tobytes()+str((tris,vox,'s1')).encode()).hexdigest(); p=f'{CACHE}/{key}.pkl'
    if os.path.exists(p): V_,F=pickle.load(open(p,'rb'))
    else:
        V_,F,_,_=marching_cubes(D,0,spacing=(vox,)*3); V_=V_+lo; a,b,c_=V_[F[:,0]],V_[F[:,1]],V_[F[:,2]]
        if np.einsum('ij,ij->i',np.cross(b-a,c_-a),grad(f,(a+b+c_)/3)).mean()<0:F=F[:,::-1]
        V_,F=decimate(V_,F,tris); pickle.dump((V_,F),open(p,'wb'))
    for _ in range(3): V_=V_-grad(f,V_)*np.clip(f(V_),-vox,vox)[:,None]
    return V_,F,grad(f,V_,ne)

class Quad(Beast):
    """o: 见 HORSE；j: 关节"""
    def __init__(s,name,o,scale=1.):
        s.o=o; j=o['j']; K=[('hips',None,j['hips']),('spine','hips',j['spine']),('chest','spine',j['chest']),('neck','chest',j['neck']),('neck2','neck',j['neck2']),('head','neck2',j['head'])]
        for q,m in (('L',1),('R',-1)): x,y,z=j['ear']; K.append((f'ear_{q}','head',(m*x,y,z)))
        K+=[('tail1','hips',j['tail'][0]),('tail2','tail1',j['tail'][1])]
        for q,m in (('L',1),('R',-1)):
            for n,p in (('fu','chest'),('fl','fu'),('fp','fl'),('hu','hips'),('hl','hu'),('hk','hl'),('hp','hk')): x,y,z=j[n]; K.append((f'{n}_{q}',p if p in ('chest','hips') else f'{p}_{q}',(m*x,y,z)))
        K+=[('jaw','head',j['jaw']),('lids','head',j['lids']),('tail3','tail2',j['tail'][2])]
        for q in ('seat','rein','stir_L','stir_R'):
            if q in j: K.append((q,'chest' if q=='rein' else 'spine',j[q]))
        super().__init__(name,K,k=.05,scale=scale); s.fs=[]
    # 头的局部坐标：s 从顶门 0 到嘴 1，u 朝额面，x 向左
    def H(s,q,u=0.,x=0.):
        a,b=[np.array(v,float) for v in s.o['headax']]; d=b-a; n=nrm(np.array([0,-d[2],d[1]])); n=n if n[2]>0 else -n; return a+d*q+n*u+V(x,0,0)
    def headax(s): a,b=[np.array(v,float) for v in s.o['headax']]; d=nrm(b-a); n=np.array([0,-d[2],d[1]]); n=n if n[2]>0 else -n; return d,n
    def shape(s):
        o=s.o; L_=[]
        tr=np.array(o['trunk'],float); z,top,bot,w=tr.T; zs=np.linspace(z[0],z[-1],26); g=lambda a:PchipInterpolator(z,a)(zs); T,B_,W=g(top),g(bot),g(w); L_.append((sweep(np.stack([0*zs,(T+B_)/2,zs,(T-B_)/2,W],1),0),.0))
        def eb(c,r,R): f=lambda P:ell(P,c,r,R); f.ball=(np.array(c),max(r)); return f
        L_+=[(eb(c,r,R),k) for c,r,R,k in s.sym(o['muscle'])]
        L_.append((sweep(o['neckc'],18),o.get('kneck',.10)))
        hd=np.array(o['headc'],float); pts=[]
        for q,fu,bu,rw in hd: c=s.H(q,(fu+bu)/2); pts.append([*c,(fu-bu)/2,rw])
        L_.append((sweep(pts,16),.06)); L_+=[(eb(s.H(*c),r,s.Rh),k) for c,r,k in o['headm']]
        for m in (1,-1):
            for leg in ('front','hind'):
                q=np.array(o[leg],float); q[:,0]*=m; L_.append((sweep(q,26),.055)); hf=o['hoof'][leg]; a,b,ra,rb=hf; a=V(m*a[0],a[1],a[2]); b=V(m*b[0],b[1],b[2]); hh=lambda P,a=a,b=b,ra=ra,rb=rb:smax(cone(P,a,b,ra,rb),-P[:,1]+.001,.006); hh.ball=((a+b)/2,.1); L_.append((hh,.010))
        def near(g,k): # 离得远的部件不算，快十倍
            if hasattr(g,'Q'): Q=g.Q; c=(Q[:,:3].min(0)+Q[:,:3].max(0))/2; R=(L(Q[:,:3]-c)+Q[:,3:].max(1)).max()
            else: c,R=g.ball
            def h(P):
                d=L(P-c)-R; m=d<.30; e=np.maximum(d,.30)
                if m.any(): e[m]=g(P[m])
                return e
            return h,k
        L_=[near(g,k) for g,k in L_]; s.fs=L_; car=o.get('carve',lambda b,P,d:d)
        def f(P):
            d=L_[0][0](P)
            for g_,k in L_[1:]:
                e=g_(P); d=smin(d,e,k) if k else np.minimum(d,e)
            return car(s,P,d)
        return f
    @property
    def Rh(s): d,n=s.headax(); return np.stack([V(1,0,0),n,d],1)  # 椭球轴：横、额面、长
    def sym(s,M):
        out=[]
        for c,r,a,k in M:
            for m in ((1,-1) if c[0] else (1,)): out.append((V(m*c[0],c[1],c[2]),r,Ro.from_euler('XYZ',[np.radians(a[0]),m*np.radians(a[1]),m*np.radians(a[2])]).as_matrix() if any(a) else None,k))
        return out
    def W(s,P):
        """权重按部位解析地给：不会有皮粘错腿"""
        J=s.J; W=np.zeros((len(P),len(s.skel))); bi=s.m.bi; x,y,z=P.T; o=s.o
        a_h=ss(o['wz'][1],o['wz'][0],z); a_c=ss(o['wz'][2],o['wz'][3],z)
        def past(b,d,r): d=nrm(V(*d)); return ss(-r,r,(P-J[b])@d)
        n1=past('neck',o['nd'][0],o['nr'][0])*ss(o['wz'][2]-.05,o['wz'][3]+.05,z); n2=past('neck2',o['nd'][1],o['nr'][1]); d,n=s.headax(); h=past('head',o['nd'][2],o['nr'][2])
        # 头：按头轴的盒子认，免得下巴挨着脖子时认错
        q=(P-s.H(0))@d/L(s.H(1)-s.H(0)); u=(P-s.H(0))@n; lim=np.interp(q,*np.array(o['jawline']).T); inhead=ss(-.05,.06,q)*ss(lim-.022,lim+.012,u)*ss(o['headz']-.05,o['headz']+.03,z); h=np.maximum(h*ss(*o['throat'],y),inhead)
        ch=(1-a_h)*a_c; W[:,bi['hips']]=a_h; W[:,bi['spine']]=(1-a_h)*(1-a_c); W[:,bi['chest']]=ch*(1-n1); W[:,bi['neck']]=ch*n1*(1-n2)*(1-h); W[:,bi['neck2']]=ch*n1*n2*(1-h); W[:,bi['head']]=ch*n1*h
        for q_,m in (('L',1),('R',-1)):
            sd=ss(-.012,.045,m*x)
            for A,par,zc,zr,yt,yb,js in (('f','chest',J['fu_L'][2],o['lw'][0],*o['ly'][0],('fu','fl','fp')),('h','hips',J['hk_L'][2]*.5+J['hu_L'][2]*.5,o['lw'][1],*o['ly'][1],('hu','hl','hk','hp'))):
                g=sd*ss(yt,yb,y+(o.get('hslope',.35)*(z-J['hu_L'][2]) if A=='h' else 0))*np.where(y<o['belly'],1,ss(zr*1.25,zr*.75,np.abs(z-zc-(o.get('hzs',.0)*(yb-y) if A=='h' else 0))))*(z>0 if A=='f' else z<0); c=np.ones(len(P)); w=[]
                for i,b in enumerate(js[1:]):
                    r=o['jr'][b]; p=J[f'{b}_L']; k=ss(p[1]+r,p[1]-r,y+(o.get('gask',.25)*(z-p[2]) if b=='hl' else 0)); w.append(c*(1-k)); c=c*k
                w.append(c); W*=(1-g)[:,None]
                for b,v in zip(js,w): W[:,bi[f'{b}_{q_}']]+=g*v
        jw=ss(.004,-.010,u-o['mouth'][1]+.35*np.clip(o['mouth'][0]-q,0,1))*ss(o['mouth'][0]-.34,o['mouth'][0]-.04,q)*W[:,bi['head']]*(q>.3); W[:,bi['jaw']]+=jw; W[:,bi['head']]-=jw
        k=np.argsort(-W,1)[:,:4]; M=np.zeros_like(W); np.put_along_axis(M,k,np.take_along_axis(W,k,1),1); return M/np.maximum(M.sum(1,keepdims=True),1e-9)
    def ao(s,P,N,f=None): f=f or s.f; k=np.ones(len(P)); [k.__imul__(1-a*np.clip(1-f(P+N*h)/h,0,1)) for h,a in ((.03,.18),(.09,.30),(.20,.30))]; return k
    def body(s,vox,tris,col,lo,hi):
        s.f=s.shape(); s.field=s.f; Vv,F,N=sparse(s.f,lo,hi,vox,tris); C=np.clip(col(s,Vv,N),0,1)*(.52+.48*s.ao(Vv,N))[:,None]; s.V0=Vv; s.N0=N; s.C0=C; s.m.add(Vv,N,F,(0,0),lin(C),s.W(Vv))
    def lump(s,f,lo,hi,vox,tris,col,W): # 另雕一件
        Vv,F,N=sparse(f,lo,hi,vox,tris,ne=vox*.5); C=col(Vv,N) if callable(col) else np.broadcast_to(hexc(col),Vv.shape); s.m.add(Vv,N,F,(0,0),lin(np.clip(C,0,1)),W(Vv) if callable(W) else W)
    def skin(s,P,off=0.,it=14):
        P=np.array(P,float)
        for _ in range(it): P=P-grad(s.f,P,.003)*np.clip(s.f(P)-off,-.05,.05)[:,None]
        return P
    # 皮带：沿 pts 贴着皮走
    def strap(s,pts,w,col,off=.006,n=None,loop=False,thick=.006,W=None,body=0):
        pts=np.asarray(pts,float); pts=np.concatenate([pts,pts[:1]]) if loop else pts; d=np.r_[0,np.cumsum(L(np.diff(pts,axis=0)))]; n=n or max(6,int(d[-1]/.058)); C=PchipInterpolator(d,pts)(np.linspace(0,d[-1],n)); C=s.skin(C,off); N=grad(s.f,C,.012); T=nrm(np.gradient(C,axis=0)); T=T if not loop else nrm(np.concatenate([(C[1]-C[-2])[None],C[2:]-C[:-2],(C[1]-C[-2])[None]])); B=nrm(np.cross(T,N)); N=nrm(np.cross(B,T))
        A=np.stack([C-B*w*.5-N*thick,C-B*w*.38+N*thick,C+B*w*.38+N*thick,C+B*w*.5-N*thick]); Nn=np.stack([nrm(N*.2-B),nrm(N-B*.3),nrm(N+B*.3),nrm(N*.2+B)]); cc=np.stack([hexc(col)]*4)[:,None]*np.ones((1,n,1))
        s.sheet(A,Nn,cc,W if W is not None else s.W(np.stack([C[:,0]*.2,0*C[:,1]+1.2,C[:,2]],1) if body else C)); return C
    def sheet(s,A,Nn,C,W):
        m_,n_=A.shape[:2]; G=gridnormals(A,False); fl=(G*Nn).sum()<0; 
        if not isinstance(W,str): W=np.asarray(W); W=W if W.ndim==3 else np.broadcast_to(W,(m_,)+W.shape)
        s.m.grid(A,(0,0),lin(np.clip(C,0,1)),W,flip=fl,N=Nn)
    def spot(s,c,a,b,col,k=8):
        """贴着皮的一点花斑：顶点色画不出这么齐的边，另剪一小片贴上"""
        c=s.skin(np.array([c],float),.0)[0]; n=grad(s.f,c[None],.02)[0]; u=nrm(V(0,1,0)-n*n[1]); r=np.cross(u,n); q=np.linspace(0,2*PI,k,endpoint=False); P=s.skin(np.concatenate([c[None],c+a*np.cos(q)[:,None]*r+b*np.sin(q)[:,None]*u]),.0022); N=grad(s.f,P,.02); i=np.arange(k); F=np.stack([0*i,1+i,1+(i+1)%k],1); e=P[F]; F=F if (np.cross(e[:,1]-e[:,0],e[:,2]-e[:,0])@n).sum()>0 else F[:,::-1]
        s.m.add(P,N,F,(0,0),lin(np.broadcast_to(hexc(col),P.shape)*(.62+.38*s.ao(P,N))[:,None]),s.W(P))
    def plate(s,c,up,poly,col,W,dome=.006,off=.008,size=.05):
        """贴在身上的小牌（杏叶、当卢）：poly 单位外形，up 往下垂的反方向"""
        c=s.skin(np.array([c],float),off)[0]; n=grad(s.f,c[None],.02)[0]; u=nrm(np.array(up,float)-n*(np.array(up,float)@n)); r=np.cross(u,n); poly=np.asarray(poly,float); k=len(poly); R=[0,.55,.8,1.,1.02]; hh=[1,.75,.35,.15,-1.2]
        P=np.stack([c+size*q*(poly[:,:1]*r+poly[:,1:]*u)+n*dome*h for q,h in zip(R,hh)]); P=np.concatenate([P,P[:,:1]],1); N=np.broadcast_to(n,P.shape)+.5*np.array([0,.3,.7,1.2,2.])[:,None,None]*np.concatenate([poly[:,:1]*r+poly[:,1:]*u]*1+[(poly[:1,:1]*r+poly[:1,1:]*u)])[None]; C=np.stack([np.broadcast_to(hexc(q),(k+1,3)) for q in col]); s.sheet(P,nrm(N),C,np.broadcast_to(s.W(c[None])[0],(k+1,len(s.skel))) if W is None else W)
    # 盖在背上的布：从脊往两边铺，过了最宽处就直着垂下来
    def drape(s,z0,z1,off,yb,n1,n2,col,hang=.02,corner=.10,thick=.010,W=None,bands=((),())):
        def cut(a,B): # 在这些地方各插一对挨着的点，边就是齐的
            for q in B: a=np.r_[a[(np.abs(a-q)>.012)|(np.abs(a)==1)],q-.002,q+.002]
            return np.sort(a)
        zs=z0+(z1-z0)*(cut(np.linspace(-1,1,n2),[-bz for bz in bands[0]]+list(bands[0]))+1)/2; us=np.linspace(-1,1,n1); n2=len(zs); nb=bands[1]; n1=n1+4*len(nb); P=np.zeros((n2,n1,3)); lo_=np.zeros((n2,n1)); Us=np.zeros((n2,n1))
        for i,z in enumerate(zs):
            v=abs(2*(z-z0)/(z1-z0)-1); yl=yb+corner*max(0,(v-.55)/.45)**2; th=np.linspace(0,PI*.62,60); O=V(0,1.0,z); D=np.stack([np.sin(th),np.cos(th),0*th],1); lo=np.zeros(60);hi=np.ones(60)*.7
            for _ in range(18): m=(lo+hi)/2; ins=s.f(O+D*m[:,None])<off; lo=np.where(ins,m,lo); hi=np.where(ins,hi,m)
            C=O+D*hi[:,None]; k=np.argmax(C[:,0]); xm=C[k,0]; C=C[:k+1]; C=np.concatenate([C,[[xm+hang*q,C[k,1]-(C[k,1]-yl)*q,z] for q in np.linspace(.08,1,14)]]) if C[k,1]>yl else C[C[:,1]>=yl]; d=np.r_[0,np.cumsum(L(np.diff(C,axis=0)))]; h=np.linspace(0,d[-1],(n1-4*len(nb)+1)//2); q_=np.sort(np.r_[h[np.all([np.abs(h-(d[-1]-q))>.004 for q in nb],0)] if len(nb) else h,[d[-1]-q+e for q in nb for e in (-.0006,.0006)]]); q_=np.interp(np.linspace(0,1,(n1+1)//2),np.linspace(0,1,len(q_)),q_) if len(q_)!=(n1+1)//2 else q_; Q=np.stack([np.interp(np.r_[q_[:0:-1],q_],d,C[:,a]) for a in range(3)],1); Q[:,0]*=np.r_[-np.ones((n1-1)//2),0,np.ones((n1-1)//2)]; P[i]=Q; lo_[i]=d[-1]-np.r_[q_[:0:-1],q_]; Us[i]=np.r_[-q_[:0:-1],q_]/d[-1]
        N=gridnormals(P,False); N=N if (N[n2//2,n1//2]@V(0,1,0))>0 else -N; Vv=np.broadcast_to((2*(zs-z0)/(z1-z0)-1)[:,None],(n2,n1)); C=col(Us,Vv,P,lo_); Wt=(W if W is not None else s.W(np.stack([P[...,0]*.6,np.full(P[...,0].shape,1.25),P[...,2]],-1).reshape(-1,3))).reshape(n2,n1,-1); s.sheet(P,N,C,Wt)
        for e,ne in ((P[0],V(0,0,-1)),(P[-1],V(0,0,1)),(P[:,0],V(-.3,-1,0)),(P[:,-1],V(.3,-1,0))):
            i={id(P[0]):0}.get(id(e)); src=[(P[0],N[0],C[0],Wt[0]),(P[-1],N[-1],C[-1],Wt[-1]),(P[:,0],N[:,0],C[:,0],Wt[:,0]),(P[:,-1],N[:,-1],C[:,-1],Wt[:,-1])]
        for (p,n,c,w),ne in zip(src,(V(0,0,-1),V(0,0,1),V(-.3,-1,0),V(.3,-1,0))): s.sheet(np.stack([p,p-n*thick]),np.broadcast_to(nrm(ne),(2,)+p.shape),np.stack([c,c*.7]),w)
        return P,N
    def ears(s,o,col,inner):
        for q,m in (('L',1),('R',-1)):
            b=s.J[f'ear_{q}']; R=Ro.from_euler('ZYX',np.radians([-m*o['splay'],-m*o['turn'],o['tip']])).as_matrix(); h,w=o['h'],o['w']
            def f(P): p=(P-b)@R; y=p[:,1]/h; r=w*np.where(y<.35,.62+.38*ss(-.15,.35,y),np.sqrt(np.clip(1-((y-.35)/.65)**1.7,0,1))+.02); d=L(np.stack([p[:,0],p[:,2]*1.35],1))-r; d=np.maximum(d*.75,np.maximum(p[:,1]-h,-p[:,1]-.03)); c=L(np.stack([p[:,0],(p[:,2]-w*.50)*1.05],1))-r*.86; return smax(d,-np.maximum(c*.8,-(p[:,1]-.10*h)),.003)
            def cc(P,N): p=(P-b)@R; k=ss(0.,.012,p[:,2]+.0)*ss(.2,-.4,(N@R)[:,0]*np.sign(p[:,0]))*ss(.08*h,.2*h,p[:,1]); c=np.broadcast_to(hexc(col[0]),P.shape); c=c+(hexc(col[1])-c)*ss(.62,.95,p[:,1]/h)[:,None]; return c+(hexc(inner)-c)*(.85*k)[:,None]
            r=max(h,w)*1.3+.03; s.lump(f,b-r,b+r,o['vox'],o['tris'],cc,f'ear_{q}')
    def eyes(s,q,u,x,r,iris,lid,lash='#1c1311',slit=0.):
        """眼珠是真的球；眼皮是另一层壳，绕两眼的连线转，一合就眨"""
        for m in (1,-1):
            c=s.H(q,u,m*x); out=nrm(V(m*1.,.05,.42)); t=nrm(V(0,1,0)-out*out[1]); sd=np.cross(t,out)
            a=np.array([0,.3,.54,.62,.95,1.5]); p=np.linspace(0,2*PI,11); A,Pp=np.meshgrid(a,p,indexing='ij'); D=np.cos(A)[...,None]*out+np.sin(A)[...,None]*(np.cos(Pp)[...,None]*sd+np.sin(Pp)[...,None]*t*.92); C=np.where((A<.55)[...,None],hexc('#0a0807'),np.where((A<.95)[...,None],hexc(iris),hexc(lash))); C=C+(1-C)*(.9*(np.arccos(np.clip(D@nrm(out+t*.55+sd*.22),-1,1))<.20))[...,None]; s.sheet(c+D*r,D,C,'head')
            hl=nrm(out+t*.50+sd*.18); s.tube([(*(c+hl*r*.98),.0005),(*(c+hl*(r+.0016)),r*.20),(*(c+hl*(r+.0022)),.0004)],'#ffffff','head',6,3,flat=t)
            for k,(b,a0,a1) in enumerate((('lids',18,95),('head',-95,-46))): # 上眼皮（会动）、下眼皮
                e=np.radians(np.linspace(a0+(14 if k==0 else 0),a1,4)); th=np.radians(np.linspace(-88,88,9)); Ee,Th=np.meshgrid(e,th,indexing='ij'); fw=nrm(V(m*.55,0,1)); D=np.stack([m*np.cos(Th)*1.,0*Th,np.sin(Th)],-1); D=nrm(np.cos(Ee)[...,None]*D+np.sin(Ee)[...,None]*V(0,1,0)); edge=(Ee==(e[0] if k==0 else e[-1])); C=np.where(edge[...,None],hexc(lash),hexc(lid)); s.sheet(c+D*(r*1.13),D,C,b)

# ================================================ 马
HORSE=dict(
 j=dict(hips=(0,1.12,-.46),spine=(0,1.14,-.10),chest=(0,1.10,.22),neck=(0,1.20,.42),neck2=(0,1.50,.60),head=(0,1.765,.645),ear=(.043,1.842,.625),tail=((0,1.235,-.715),(0,1.13,-.815),(0,.93,-.85)),fu=(.140,.98,.340),fl=(.136,.465,.364),fp=(.134,.112,.358),hu=(.130,1.06,-.470),hl=(.150,.765,-.365),hk=(.140,.548,-.592),hp=(.136,.112,-.556),jaw=(0,1.665,.690),lids=(0,0,0),seat=(0,1.375,-.030),rein=(0,1.455,.215),stir_L=(.300,1.100,.045),stir_R=(-.300,1.100,.045)),
 trunk=[(-.72,1.20,.95,.10),(-.61,1.335,.83,.205),(-.43,1.385,.765,.265),(-.25,1.335,.690,.302),(-.05,1.285,.645,.318),(.12,1.298,.650,.308),(.27,1.362,.690,.262),(.42,1.31,.745,.225),(.55,1.17,.84,.15)],
 muscle=[((.120,1.12,-.555),(.140,.225,.205),(8,0,0),.05),((.150,.95,-.44),(.125,.21,.19),(-8,0,0),.06),((.160,1.05,.345),(.095,.27,.155),(18,0,0),.07),((.085,.925,.505),(.105,.135,.115),(0,0,0),.05),((.150,.93,.30),(.085,.13,.12),(0,0,0),.05),((.215,.95,.10),(.07,.17,.20),(0,0,0),.08),((0,1.300,.15),(.050,.085,.27),(6,0,0),.12)],
 neckc=[(0,1.08,.34,.27,.175),(0,1.24,.465,.235,.142),(0,1.40,.560,.196,.112),(0,1.56,.622,.160,.092),(0,1.69,.640,.130,.079),(0,1.775,.625,.100,.068)],
 headax=((0,1.835,.640),(0,1.415,.945)),
 headc=[(-.02,.030,-.105,.058),(.12,.070,-.150,.081),(.26,.083,-.158,.086),(.42,.072,-.133,.070),(.58,.054,-.088,.053),(.74,.042,-.064,.047),(.88,.036,-.060,.050),(.97,.020,-.050,.044)],
 headm=[((.30,-.092,.046),(.034,.070,.082),.03),((.30,-.092,-.046),(.034,.070,.082),.03),((.235,.050,.066),(.026,.024,.046),.025),((.235,.050,-.066),(.026,.024,.046),.025),((.90,.004,.032),(.022,.026,.034),.018),((.90,.004,-.032),(.022,.026,.034),.018),((.955,-.052,0),(.028,.018,.026),.015),((.40,.070,0),(.028,.018,.13),.03)],
 front=[(.150,1.02,.325,.150,.080),(.150,.86,.335,.118,.075),(.148,.74,.348,.090,.066),(.142,.61,.360,.058,.047),(.137,.515,.368,.048,.043),(.136,.460,.372,.053,.048),(.135,.395,.360,.035,.032),(.134,.26,.356,.031,.025),(.134,.155,.357,.036,.029),(.134,.112,.358,.045,.038),(.134,.072,.384,.036,.034),(.134,.050,.398,.036,.036)],
 hind=[(.130,1.10,-.48,.215,.120),(.148,.95,-.475,.195,.112),(.152,.82,-.445,.150,.090),(.148,.71,-.450,.100,.066),(.143,.62,-.512,.068,.049),(.140,.548,-.575,.060,.045),(.138,.475,-.588,.045,.037),(.137,.31,-.574,.0375,.030),(.136,.165,-.560,.041,.033),(.136,.112,-.556,.048,.040),(.136,.070,-.530,.038,.036),(.136,.050,-.518,.037,.038)],
 hoof=dict(front=((.134,.058,.396),(.134,.0,.420),.040,.062),hind=((.136,.058,-.522),(.136,.0,-.498),.040,.060)),
 wz=(-.36,-.16,.02,.24),nd=((0,.88,.47),(0,.80,.50),(0,.5,.86)),nr=(.15,.12,.06),jawline=[(-.05,-.10),(.12,-.165),(.26,-.180),(.42,-.158),(.58,-.112),(1,-.09)],throat=(1.44,1.64),headz=.60,lw=(.165,.36),belly=.60,ly=((1.12,.84),(1.20,.86)),jr=dict(fl=.055,fp=.030,hl=.085,hk=.055,hp=.030),mouth=(.80,-.022))
def facecarve(b,P,d):
    """鼻孔、眼窝、颧下、嘴缝：位置写在 o['nos'] o['eye'] o['chk'] 里"""
    o=b.o; hd,_=b.headax(); q=b.H(.30,.0); near=L(P-q)<.46; k=o.get('cs',1.); nq,nu,nx=o['nos']; eq,eu,ex,er=o['eye']; cq,cu,cx=o['chk']; mq,mu=o['mouth']
    if near.any():
        p=P[near]; e=d[near]
        for m in (1,-1):
            e=smax(e,-ell(p,b.H(nq,nu,m*nx),(.012*k,.0115*k,.018*k),b.Rh),.008); e=smax(e,-(L(p-b.H(eq,eu,m*(ex+.0045)))-er*1.015),.007); e=smax(e,-ell(p,b.H(cq,cu,m*cx),(.016*k,.020*k,.075*k),b.Rh),.02)
        e=smax(e,-smax(np.abs(((p-b.H(0))@b.headax()[1])-(mu-.002))-.0035,-(((p-b.H(0))@hd)/L(b.H(1)-b.H(0))-mq)*.4,.004),.004)
        d=d.copy(); d[near]=e
    return d
HORSE.update(reinway=[(.20,1.27,.57),(.20,1.27,.40),(.15,1.37,.28)],nos=(.925,.006,.052),eye=(.235,.043,.0745,.0212),chk=(.60,-.018,.066))
HORSE['carve']=facecarve; SPEC={}
def tint(c,m,h): h=hexc(h); return c+(h-c)*np.clip(m,0,1)[:,None]
def fuzz(P,k,seed=1): r=np.random.default_rng(seed); s=0; 
_R=np.random.default_rng(11)
def cloud(P,sc,seed=3,n=9): # 便宜的软噪声，-1..1
    r=np.random.default_rng(seed); K=r.normal(size=(n,3))*sc; ph=r.uniform(0,6.28,n); return np.sin(P@K.T+ph).sum(1)/n**.5*.9
COATS=dict(
 horse=dict(top='#a2572c',mid='#b9683a',low='#d6a06a',leg='#7a3f24',sock=('#efe4cf',.30),face='#f3ead8',muz='#5e443c',mane='#4c2618',hoof='#4a3c34',iris='#4a2a14'),
 horse_wuhua=dict(top='#8f9aa6',mid='#aeb6bd',low='#dcdcd6',leg='#6b727e',sock=None,face=None,muz='#6f6a70',mane='#2f343e',hoof='#3c3a3e',iris='#2c2018',dapple='#eceae2'),
 horse_pingan=dict(top='#6e3520',mid='#8c4a2a',low='#b07a4e',leg='#2c1c18',sock=('#e6dccb',.19),face='#eadfce',muz='#3a2a28',mane='#231816',hoof='#33292a',iris='#38200f'),
 horse_qiang=dict(top='#6d5b50',mid='#85705f',low='#b7a389',leg='#4a3c36',sock=None,face=None,muz='#4a3e3c',mane='#2e2522',hoof='#3a3230',iris='#33200f',pale='#cfc0a6'))
def horsecoat(name):
    c_=COATS[name]
    def col(b,P,N):
        c=mix(c_['low'],c_['mid'],ss(-.75,-.05,N[:,1])); c=c+(hexc(c_['top'])-c)*(ss(.1,.95,N[:,1])*.85)[:,None]; c=c*(1+.05*cloud(P,14))[:,None]
        d,n=b.headax(); h=P[:,2]>.55; q=(P-b.H(0))@d/L(b.H(1)-b.H(0)); u=(P-b.H(0))@n; hd=h&(P[:,1]>1.30)&(q>-.05)
        if 'dapple' in c_:
            r=np.random.default_rng(4); K=np.stack([r.uniform(-.34,.34,520),r.uniform(.70,1.42,520),r.uniform(-.80,.62,520)],1); k,_=cKDTree(K).query(P); body=ss(.62,.80,P[:,1])*(1-ss(1.36,1.62,P[:,1])*(P[:,2]>.3)); c=tint(c,.80*ss(.052,.026,k)*body,c_['dapple']); c=tint(c,.35*ss(.05,.07,k)*body,'#6d7886')
        lg=ss(.66,.42,P[:,1]); c=tint(c,.92*lg,c_['leg'])
        if c_['sock']:
            w,y=c_['sock']; left=np.where(P[:,2]<0,1.,np.where(P[:,0]>0,1.,.35)); c=tint(c,ss(y*left+.03,y*left-.03,P[:,1]),w)
        c=tint(c,ss(.066,.050,P[:,1]),c_['hoof'])
        if c_['face']: c=tint(c,hd*ss(.030,.016,np.abs(P[:,0])*np.where(q<.30,.75+.8*np.abs(q-.2),1.))*ss(.10,.17,q)*ss(.93,.86,q)*ss(.015,.035,u),c_['face'])
        if 'pale' in c_: c=tint(c,.6*hd*ss(.62,.80,q),c_['pale'])
        c=tint(c,hd*ss(.76,.95,q)*.9,c_['muz'])
        for m in (1,-1):
            c=tint(c,.8*ss(.030,.012,L((P-b.H(.925,.006,m*.052))@b.Rh/np.array([1,1.,1.5]))),'#1c1314'); c=tint(c,.6*ss(.045,.024,L(P-b.H(.235,.043,m*.079))),'#2a1812')
        return tint(c,.75*hd*ss(.0075,.003,np.abs(u+.024))*(q>.80),'#1c1314')
    return col
def crestline(b,n=160): f=sweep(b.o['neckc'],n); Q,N=f.Q,f.N; return Q[:,:3]-N*Q[:,3:4],-N
def roach(b,tufts,h0,h1,wd,col,t0=.06,t1=.985,thick=.019):
    """剪短的鬃。tufts 是留的花：三花、五花，不留就是一道齐鬃"""
    C,O=crestline(b); d=np.r_[0,np.cumsum(L(np.diff(C,axis=0)))]; s=d/d[-1]; tr=cKDTree(C)
    Tn=nrm(np.gradient(C,axis=0)); prof=h0*ss(t0-.05,t0+.05,s)*ss(t1+.03,t1-.02,s)
    for t in tufts: e=np.abs(s-t)*d[-1]/wd; prof=np.maximum(prof,h1*np.sqrt(np.clip(1-e**2.6,0,1)))
    def f(P):
        _,i=tr.query(P); v=P-C[i]; h=(v*O[i]).sum(1); a_=np.abs((v*Tn[i]).sum(1)); H_=np.maximum(prof[i],1e-3); t_=thick*(1-.55*np.clip(h/np.maximum(H_,.03),0,1)); return .55*np.maximum(np.maximum(np.abs(P[:,0])-t_,h-H_),np.maximum(-h-.035,a_-.012))
    lo=C.min(0)-[.05,.08,.13]; hi=C.max(0)+[.05,.13,.08]; cc=hexc(col)
    def cl(P,N): _,i=tr.query(P); h=((P-C[i])*O[i]).sum(1)/np.maximum(prof[i],.02); st=np.sin(s[i]*420+3*np.sin(s[i]*37))*.5+.5; return cc*(.80+.28*np.clip(h,0,1)+.16*st)[:,None]
    b.lump(f,lo,hi,.0095,700 if tufts else 520,cl,lambda P:b.W(C[tr.query(P)[1]]))
    # 额前那一绺
    fl=sweep([(*b.H(-.05,.040),.026,.022),(*b.H(.04,.074),.026,.026),(*b.H(.13,.092),.018,.022),(*b.H(.22,.096),.010,.015),(*b.H(.29,.092),.003,.005)],10); b.lump(fl,b.H(.1,.08)-.13,b.H(.1,.08)+.13,.0075,170,lambda P,N:cc*(.85+.25*(np.sin(P[:,0]*400)*.5+.5))[:,None],'head')
def shag(b,col,seed=2):
    """没人剪的长鬃：一绺一绺，多半倒向左边"""
    C,O=crestline(b,80); r=np.random.default_rng(seed); cc=hexc(col)
    for i in range(46):
        k=int(4+i*1.62); k=min(k,78); m=1 if r.random()<.80 else -1; l=r.uniform(.15,.27)*(.75+.5*np.sin(PI*k/80)); w=r.uniform(.016,.027); p0=C[k]+O[k]*.012; fw=r.uniform(-.035,.015)
        P=[p0+V(-m*.012,-.012,0),p0+O[k]*.018+V(m*.012,0,0)]+[p0+V(m*(.05+.12*q),-l*q-.01,fw*q) for q in (.30,.65,1.)]; Q=np.array(P); Q[2:]=b.skin(Q[2:],.014+.010*r.random()); ra=[w*.7,w,w*1.05,w*.8,.002]; rb=[.008,.010,.008,.006,.002]; tone=cc*r.uniform(.80,1.35)
        W=b.W(np.repeat(C[k:k+1],1,0))[0]; b.tube([(*Q[j],ra[j],rb[j]) for j in range(5)],lambda x:tone*(1.0-.25*x),{n:float(W[a]) for a,n in enumerate(b.m.bones) if W[a]>0},5,7,flat=nrm(np.gradient(C,axis=0)[k]))
    for i in range(7): x=(i-3)*.012; b.tube([(*b.H(-.03,.06,x*.5),.012,.006),(*b.H(.10,.112,x),.013,.007),(*b.H(.24,.104,x*1.7),.011,.005),(*b.H(.36+.03*(i%3),.092,x*2.1),.002,.002)],cc*(.9+.1*(i%3)),'head',5,6,flat=(1,0,0))
def tailw(b): 
    j=[b.J[f'tail{i}'] for i in (1,2,3)]
    def W(P): y=P[:,1]; a=ss(j[1][1]+.05,j[1][1]-.05,y); c=ss(j[2][1]+.07,j[2][1]-.07,y); M=np.zeros((len(P),len(b.skel))); M[:,b.m.bi['tail1']]=1-a; M[:,b.m.bi['tail2']]=a*(1-c); M[:,b.m.bi['tail3']]=a*c; return M
    return W
def boundtail(b,col,rib): # 缚尾：尾毛折上去扎成一把
    f1=sweep([(0,1.255,-.690,.034,.034),(0,1.262,-.745,.036,.036),(0,1.215,-.805,.040,.040),(0,1.12,-.842,.046,.046),(0,1.02,-.862,.055,.054),(0,.93,-.872,.052,.052),(0,.88,-.872,.030,.034),(0,.845,-.872,.034,.040),(0,.79,-.878,.044,.052),(0,.745,-.885,.012,.030)],18); g=lambda P:f1(P)+.0045*np.sin(np.arctan2(P[:,0],P[:,2]+.86)*7+P[:,1]*26); cc=hexc(col)
    b.lump(g,(-.1,.70,-.97),(.1,1.33,-.62),.010,460,lambda P,N:cc*(.86+.30*(np.sin(np.arctan2(P[:,0],P[:,2]+.86)*7+P[:,1]*26)*.5+.5))[:,None],tailw(b))
    for y,z,r in ((.895,-.872,.040),(.872,-.872,.038),(1.10,-.848,.053)): a=np.linspace(0,2*PI,13); P=np.stack([np.stack([np.sin(a)*q,np.full(13,y+e),z+np.cos(a)*q],-1) for q,e in ((r*.9,.012),(r*1.06,.009),(r*1.06,-.009),(r*.9,-.012))]); N=np.broadcast_to(np.stack([np.sin(a),0*a,np.cos(a)],-1),P.shape); b.sheet(P,N,np.broadcast_to(hexc(rib),P.shape),'tail3' if y<1 else 'tail2')
def loosetail(b,col):
    f1=sweep([(0,1.25,-.690,.032,.032),(0,1.262,-.745,.036,.038),(0,1.20,-.820,.045,.048),(0,1.05,-.872,.062,.062),(0,.85,-.900,.072,.070),(0,.65,-.905,.068,.066),(0,.48,-.895,.045,.046),(0,.36,-.880,.010,.014)],22); th=lambda P:np.arctan2(P[:,0],P[:,2]+.87)*6+P[:,1]*9; g=lambda P:f1(P)+.009*np.sin(th(P))*ss(1.15,.9,P[:,1])+.004*np.sin(th(P)*2.3+1); cc=hexc(col)
    b.lump(g,(-.13,.32,-1.02),(.13,1.33,-.62),.0115,1000,lambda P,N:cc*(.72+.50*(.5-.5*np.sin(th(P))))[:,None],tailw(b))
LEAF=lambda n=14:np.array([(np.sin(a)*(.72+.10*np.cos(a)),np.cos(a)*1.0-(.35 if False else 0)+(-.28*max(0,-np.cos(a))**3)) for a in np.linspace(0,2*PI,n,endpoint=False)])
def bridle(b,col,metal,rein=True,rope=False):
    H=b.H; w=.020 if not rope else .017; t=.005 if not rope else .010
    for m in (1,-1):
        b.strap([H(.79,-.022,m*.056),H(.60,-.052,m*.072),H(.40,-.088,m*.090),H(.20,-.075,m*.10),H(.04,-.045,m*.090),H(-.07,-.010,m*.060),H(-.105,.030,0)],w,col,.004,16,thick=t,W='head')
    b.strap([H(.09,-.06,.095),H(.095,.02,.090),H(.10,.075,.050),H(.10,.085,0),H(.10,.075,-.050),H(.095,.02,-.090),H(.09,-.06,-.095)],w,col,.004,13,thick=t,W='head')
    b.strap([H(.63,.055,0),H(.63,.040,.040),H(.635,-.010,.062),H(.64,-.055,.050),H(.645,-.085,0),H(.64,-.055,-.050),H(.635,-.010,-.062),H(.63,.040,-.040)],w,col,.004,17,loop=True,thick=t,W='head')
    if rope: return
    for m in (1,-1):
        c=b.skin([H(.79,-.022,m*.056)],.011)[0]; a=np.linspace(0,2*PI,11); d,n=b.headax(); b.tube([(*(c+n*np.cos(q)*.021+d*np.sin(q)*.021),.0042) for q in a],metal,'head',5,11,flat=(1,0,0))
        for q in ((.10,-.02,.092),(.34,-.085,.09)): b.plate(H(q[0],q[1],m*q[2]),(0,1,0),disc(9),[metal]*4+['#5a4020'],np.broadcast_to(b.m.w(1,'head')[0],(10,len(b.skel))),.007,.010,.013)
    if not rope and b.name!='donkey': b.plate(H(.36,.075,0),(0,1,0),LEAF(),['#b8452f','#b8452f',metal,metal,'#5a4020'],np.broadcast_to(b.m.w(1,'head')[0],(15,len(b.skel))),.007,.010,.026) # 当卢
    if rein: # 缰：从嚼环到手里那一点，前段跟着头，中段搭在颈上，末段跟着 rein 那根骨头：骑手拿起来，缰就跟到手里
        e=b.J['rein']
        for m in (1,-1):
            p0=b.skin([H(.79,-.022,m*.060)],.016)[0]; K=[p0,p0+V(m*.05,-.10,-.10),*b.skin([V(m*x,y,z) for x,y,z in b.o['reinway']],.026),e+V(m*.012,0,0)]; Q=catmull(np.array([(*q,.0062,.0035) for q in K]),np.linspace(0,1,17)); c=Q[:,:3]; T=nrm(np.gradient(c,axis=0)); U=nrm(np.cross(T,V(1,0,0))); X=np.cross(T,U); an=np.linspace(0,2*PI,6); P=c[:,None]+(U[:,None]*(Q[:,3:4]*np.cos(an))[...,None]+X[:,None]*(Q[:,4:5]*np.sin(an))[...,None]); N=nrm(P-c[:,None]); t=np.linspace(0,1,17); kh=ss(.52,.12,t); kr=ss(.72,1.,t); w1=b.W(c)*(1-kh-kr)[:,None]; w1[:,b.m.bi['head']]+=kh; w1[:,b.m.bi['rein']]+=kr; W=np.broadcast_to(w1[:,None],(17,6,len(b.skel))); b.sheet(P,N,np.broadcast_to(hexc(col)*1.1,P.shape),W)
def tack(b,o):
    f=b.f; gold=o['metal']
    # 障泥
    def c1(U,Vv,P,lo):
        e=np.minimum(lo,(1-np.abs(Vv))*.28); y=P[...,1]; c=np.where((e<.024)[...,None],hexc(gold),np.where((e<.058)[...,None],hexc(o['rim']),hexc(o['mud'])))
        if o.get('flower'):
            for zc,yc,rr in ((0.,.93,.060),(-.55,.98,.036),(.55,.98,.036)): q=np.hypot((Vv-zc)*.27,y-yc); a=np.arctan2((Vv-zc)*.27,y-yc); c=c+(hexc(o['flower'])-c)*(ss(rr*1.12,rr*.92,q/(.78+.22*np.cos(a*6)))*(q>rr*.32))[...,None]
        return c
    B=((1-.024/.28,1-.058/.28),(.024,.058)); b.drape(-.315,.245,.014,o.get('yb',.79),25,13,c1,hang=.030,corner=.13,bands=B)
    b.drape(-.262,.205,.026,1.03,17,9,lambda U,Vv,P,lo:np.where((np.minimum(lo,(1-np.abs(Vv))*.23)<.022)[...,None],hexc(o['padrim']),hexc(o['pad'])),hang=.018,corner=.05,thick=.014,bands=((1-.022/.23,),(.022,)))
    # 鞍：前桥高而直，后桥低而斜，中间一兜皮
    PO=(.150,14,1.27,.170,.225,.025); CA=(-.215,-34,1.27,.200,.190,.025)
    def plate(P,z0,tilt,cy,rx,ry,th): q=(P-V(0,cy,z0))@rot('x',tilt); e=np.sqrt((q[:,0]/rx)**2+(np.maximum(q[:,1],0)/ry)**2); return smax(smax(np.abs(q[:,2])-th,(e-1)*min(rx,ry)*.8,.016),-(f(P)-.030)*.9,.006)
    def seat(P): d=f(P); y=P[:,1]; zz=(P[:,2]+.030)/.165; return smax(smax(d-.062-.022*np.clip(np.abs(zz),0,1.1)**2,-(d-.018),.010)*.9,smax(np.abs(P[:,2]+.030)-.195,1.15+.05*zz**2-y,.03),.012)
    def sc(P,N):
        s_=seat(P); pl=np.minimum(plate(P,*PO),plate(P,*CA))<s_-.001; c=hexc(o['seat'])*(.86+.24*ss(.0,1,N[:,1]))[:,None]; return np.where(pl[:,None],hexc(o['wood'])*(.9+.25*ss(-.2,1,N[:,1]))[:,None],c)
    b.lump(lambda P:smin(np.minimum(plate(P,*PO),plate(P,*CA)),seat(P),.022),(-.26,1.08,-.45),(.26,1.56,.30),.0085,850,sc,'spine')
    for z0,tl,cy,rx,ry,th in (PO,CA): # 桥沿包一道金
        an=np.linspace(-1.42,1.42,15); R=rot('x',tl); b.tube([(*(V(0,cy,z0)+R@V(np.sin(q)*rx*.97,np.cos(q)*ry*.97,0)),.021,.010) for q in an],gold,'spine',6,15,flat=tuple(R@V(0,0,1)))
    # 肚带、攀胸、后鞦
    a=np.linspace(-.98,.98,15); b.strap([V(np.sin(q*1.9)*.33,.98-np.cos(q*1.9)*.36,.10) for q in a],.045,o['strap'],.006,17,body=1)
    br=[V(.27,1.17,.20),V(.285,1.10,.32),V(.24,1.05,.46),V(.14,1.015,.57),V(0,1.0,.62)]; br=br+[q*[-1,1,1] for q in br[-2::-1]]; C=b.strap(br,.026,o['strap'],.007,27)
    bk=[V(.24,1.22,-.27),V(.28,1.17,-.42),V(.26,1.11,-.58),V(.17,1.09,-.72),V(.055,1.13,-.775)]
    for m in (1,-1):
        D=b.strap([q*[m,1,1] for q in bk],.024,o['strap'],.007,15)
        if o.get('leaves'):
            for i in (4,7,10): b.plate(D[i]+V(m*.02,-.045,0),(0,1,0),LEAF(),[o['leafin'],o['leafin'],gold,gold,'#5a4020'],None,.010,.010,.046)
        L_=[(m*.268,1.185,.045,.014,.004),(m*.330,1.06,.047,.014,.004),(m*.352,.95,.050,.014,.004),(m*.355,.845,.055,.013,.004)]; b.tube(L_,o['strap'],f'stir_{"L" if m>0 else "R"}',5,8,flat=(0,0,1))
        c=V(m*.357,.730,.060); ax=nrm(V(np.sin(.5)*m,0,np.cos(.5)*1.)); sx=np.cross(V(0,1,0),ax); an=np.linspace(-2.45,2.45,13); R=[(*(c+sx*np.sin(q)*(.056+.004*np.cos(q))+V(0,1,0)*(np.cos(q)*(.076 if abs(q)<1.57 else .050)+.028)),.0058) for q in an]; b.tube(R,gold,f'stir_{"L" if m>0 else "R"}',5,15); b.tube([(*(c-sx*.044+V(0,-.014,0)),.007,.022),(*(c+sx*.044+V(0,-.014,0)),.007,.022)],gold,f'stir_{"L" if m>0 else "R"}',6,3,flat=(0,1,0))
    if o.get('leaves'):
        b.strap([V(.27,1.14,-.50),V(.17,1.33,-.48),V(0,1.40,-.47),V(-.17,1.33,-.48),V(-.27,1.14,-.50)],.022,o['strap'],.007,13); b.plate(V(0,1.42,-.47),(0,0,1),disc(10),[o['leafin'],gold,gold,gold,'#5a4020'],None,.022,.012,.036)
        for i in (5,9,13,17,21): b.plate(C[i]+nrm(V(C[i][0],0,.3))*.02+V(0,-.044,0),(0,1,0),LEAF(),[o['leafin'],o['leafin'],gold,gold,'#5a4020'],None,.010,.010,.046)
TACK=dict(
 horse=dict(metal='#d9a544',mud='#2f6f5a',rim='#7f2f28',flower=None,pad='#8a3a2c',padrim='#d9a544',seat='#5c2f20',wood='#3c2019',strap='#7a2e22',leaves=1,leafin='#3f7d66'),
 horse_wuhua=dict(metal='#e2b24a',mud='#9c3328',rim='#24506a',flower='#e8c878',pad='#28566e',padrim='#e2b24a',seat='#6a2c22',wood='#2a1a18',strap='#8f2d24',leaves=1,leafin='#2f7f86'),
 horse_pingan=dict(metal='#a08050',mud='#3c4a56',rim='#5a4636',flower=None,pad='#6a5a48',padrim='#4c3c30',seat='#4a3226',wood='#38271f',strap='#4e3426',yb=.86))
def horse(name='horse'):
    b=Quad(name,HORSE,scale=.97); c_=COATS[name]; b.skel=[(n,p,(tuple(b.H(*HORSE['eye'][:2])) if n=='lids' else q)) for n,p,q in b.skel]; b.J['lids']=b.H(*HORSE['eye'][:2])
    b.body(.0125,7000 if name=='horse_wuhua' else 5600,horsecoat(name),(-.40,-.02,-.86),(.40,1.94,1.04))
    b.ears(dict(h=.125,w=.030,splay=9,turn=22,tip=8,vox=.0052,tris=150),(c_['top'] if name!='horse_wuhua' else '#a4adb6',c_['mane']),'#d9b8a4')
    b.eyes(*HORSE['eye'],c_['iris'],mix(c_['top'],'#1c1210',.35))
    if name=='horse_qiang': shag(b,c_['mane']); loosetail(b,c_['mane']); bridle(b,'#b59a68','#8a7a50',rope=True)
    else:
        t={'horse':(.30,.55,.80),'horse_wuhua':(.18,.36,.54,.72,.90),'horse_pingan':()}[name]; roach(b,t,.046 if t else .055,.100,{3:.062,5:.050,0:1}[len(t)],c_['mane']); boundtail(b,c_['mane'],TACK[name]['strap'] if name!='horse_pingan' else '#8a5a3a'); tack(b,TACK[name]); bridle(b,TACK[name]['strap'],TACK[name]['metal'])
    return b
# ================================================ 驴：头大颈平，耳长，肚圆腿短，十字背纹，白嘴白眼圈
DONKEY=dict(HORSE,
 j=dict(HORSE['j'],hips=(0,1.08,-.46),spine=(0,1.10,-.10),chest=(0,1.06,.22),neck=(0,1.16,.42),neck2=(0,1.36,.61),head=(0,1.55,.735),ear=(.058,1.655,.700),tail=((0,1.20,-.700),(0,1.05,-.785),(0,.86,-.815)),fu=(.128,.98,.340),fl=(.124,.465,.364),fp=(.122,.112,.358),hu=(.118,1.04,-.470),hl=(.138,.765,-.365),hk=(.128,.548,-.592),hp=(.124,.112,-.556),jaw=(0,1.45,.80),seat=(0,1.345,-.06),rein=(0,1.345,.245),stir_L=(.30,1.0,.045),stir_R=(-.30,1.0,.045)),
 trunk=[(-.70,1.18,.94,.09),(-.60,1.295,.82,.180),(-.43,1.335,.750,.232),(-.25,1.305,.690,.268),(-.05,1.268,.632,.300),(.12,1.268,.635,.285),(.27,1.295,.680,.235),(.42,1.25,.745,.195),(.55,1.13,.84,.13)],
 muscle=[((.100,1.08,-.545),(.118,.215,.190),(8,0,0),.05),((.132,.94,-.44),(.105,.20,.175),(-8,0,0),.06),((.140,1.02,.345),(.080,.24,.140),(18,0,0),.07),((.072,.905,.490),(.085,.12,.10),(0,0,0),.05),((.132,.92,.30),(.072,.12,.11),(0,0,0),.05)],
 neckc=[(0,1.05,.32,.235,.150),(0,1.19,.460,.195,.118),(0,1.32,.575,.165,.096),(0,1.44,.660,.142,.084),(0,1.54,.710,.122,.076),(0,1.60,.715,.095,.066)],
 headax=((0,1.655,.735),(0,1.185,1.045)),
 headc=[(-.02,.034,-.105,.064),(.12,.082,-.155,.090),(.26,.100,-.168,.094),(.42,.088,-.145,.078),(.58,.068,-.102,.062),(.74,.054,-.080,.057),(.88,.047,-.074,.060),(.97,.026,-.062,.052)],
 headm=[((.30,-.100,m*.050),(.038,.074,.088),.03) for m in (1,-1)]+[((.235,.058,m*.072),(.030,.028,.052),.025) for m in (1,-1)]+[((.90,.006,m*.036),(.026,.030,.038),.018) for m in (1,-1)]+[((.955,-.062,0),(.034,.022,.030),.015)],
 front=[(x*.90,y,z,a*(1.0 if y>.5 else 1.08),w*(1.0 if y>.5 else 1.1)) for x,y,z,a,w in HORSE['front']], hind=[(x*.90,y,z,a*(.92 if y>.7 else 1.06),w*(.92 if y>.7 else 1.08)) for x,y,z,a,w in HORSE['hind']],
 hoof=dict(front=((.121,.058,.394),(.121,.0,.408),.040,.051),hind=((.122,.058,-.524),(.122,.0,-.508),.040,.050)),
 reinway=[(.20,1.12,.62),(.20,1.13,.46),(.16,1.26,.33)],nd=((0,.80,.60),(0,.62,.78),(0,.40,.92)),jawline=[(-.05,-.10),(.12,-.170),(.26,-.190),(.42,-.170),(.58,-.126),(1,-.11)],throat=(1.24,1.44),headz=.68,mouth=(.80,-.026),nos=(.925,.008,.058),eye=(.245,.052,.0800,.0215),chk=(.60,-.022,.076),cs=1.1)
def donkeycoat(b,P,N):
    c=mix('#a39a90','#8b827a',ss(-.6,.3,N[:,1])); c=c+(hexc('#6f6762')-c)*(ss(.2,.95,N[:,1])*.7)[:,None]; c=c*(1+.07*cloud(P,16))[:,None]; d,n=b.headax(); q=(P-b.H(0))@d/L(b.H(1)-b.H(0)); u=(P-b.H(0))@n; hd=(P[:,2]>.62)&(P[:,1]>1.05)&(q>-.05)
    c=tint(c,.80*ss(-.15,-.75,N[:,1])*(P[:,1]>.6)*(P[:,2]<.5),'#e4dccd'); c=tint(c,.45*ss(.62,.35,P[:,1]),'#c9c0b2'); c=tint(c,ss(.066,.050,P[:,1]),'#3a322f')
    c=tint(c,.85*ss(.034,.018,np.abs(P[:,0]))*(N[:,1]>.2)*(P[:,2]<.35)*(P[:,1]>1.0),'#40393a'); c=tint(c,.80*ss(.036,.020,np.abs(P[:,2]-.235-.10*(1.3-P[:,1])))*(P[:,1]>.98)*(P[:,2]<.40),'#40393a')
    c=tint(c,hd*ss(.66,.76,q),'#ece5d8'); c=tint(c,.5*hd*ss(.93,.99,q),'#8f827a')
    for m in (1,-1): c=tint(c,.85*ss(.062,.040,L(P-b.H(*DONKEY['eye'][:2],m*.079))),'#ebe3d5'); c=tint(c,.9*ss(.030,.012,L((P-b.H(.925,.008,m*.058))@b.Rh/np.array([1,1.,1.5]))),'#2a2020')
    return tint(c,.7*hd*ss(.0075,.003,np.abs(u+.028))*(q>.80),'#3a2c2a')
def eyed(b): q,u,_,_=b.o['eye']; b.skel=[(n,p,(tuple(b.H(q,u)) if n=='lids' else v)) for n,p,v in b.skel]; b.J['lids']=b.H(q,u)
def donkey():
    b=Quad('donkey',DONKEY,scale=.80); eyed(b); b.body(.0125,5200,donkeycoat,(-.40,-.02,-.86),(.40,1.80,1.16))
    b.ears(dict(h=.285,w=.042,splay=15,turn=26,tip=-6,vox=.0075,tris=230),('#857c75','#3a3332'),'#d8c6b6'); b.eyes(*DONKEY['eye'],'#2c1c12','#e2d9ca'); roach(b,(),.045,.045,1,'#38302f',thick=.015)
    f=sweep([(0,1.215,-.675,.028,.028),(0,1.21,-.735,.027,.027),(0,1.13,-.785,.024,.024),(0,1.0,-.808,.020,.020),(0,.88,-.815,.018,.018),(0,.80,-.818,.030,.030),(0,.70,-.822,.036,.034),(0,.60,-.818,.022,.020),(0,.54,-.812,.004,.004)],20); b.lump(f,(-.08,.50,-.90),(.08,1.28,-.60),.0095,380,lambda P,N:mix('#7d746e','#332c2b',ss(.92,.80,P[:,1]))*(.88+.24*(np.sin(np.arctan2(P[:,0],P[:,2]+.82)*6+P[:,1]*30)*.5+.5))[:,None],tailw(b))
    # 一块旧毡、一只草垫，拿绳子勒着
    B=((1-.030/.24,),(.030,)); b.drape(-.300,.190,.012,.86,21,11,lambda U,Vv,P,lo:np.where((np.minimum(lo,(1-np.abs(Vv))*.245)<.030)[...,None],hexc('#5d4a38'),hexc('#8f7a58'))*(1+.10*np.sin(P[...,2:3]*70)),hang=.02,corner=.07,bands=B)
    def pad(P): d=b.f(P); zz=(P[:,2]+.055)/.155; return smax(smax(d-.050-.018*np.clip(np.abs(zz),0,1.1)**2,-(d-.016),.012)*.9,smax(np.abs(P[:,2]+.055)-.175,1.10+.03*zz**2-P[:,1],.03),.016)
    b.lump(pad,(-.30,1.02,-.30),(.30,1.46,.20),.0105,620,lambda P,N:hexc('#a08a5c')*(.82+.26*(np.sin(P[:,1]*150+P[:,2]*22)*.5+.5))[:,None],'spine')
    a=np.linspace(-.98,.98,15)
    for z,w in ((.05,.030),(-.16,.026)): b.strap([V(np.sin(q*1.9)*.33,.95-np.cos(q*1.9)*.36,z) for q in a],w,'#6a5138',.006,17,body=1)
    bridle(b,'#7a5a3a','#6a5a44'); return b
# ================================================ 梅花鹿：腿细颈直，栗色带白梅花，臀后一块白，角四叉
DEER=dict(HORSE,
 j=dict(hips=(0,1.14,-.44),spine=(0,1.15,-.10),chest=(0,1.13,.20),neck=(0,1.26,.40),neck2=(0,1.53,.590),head=(0,1.805,.690),ear=(.050,1.875,.655),tail=((0,1.255,-.620),(0,1.205,-.672),(0,1.14,-.695)),fu=(.095,1.02,.340),fl=(.091,.512,.355),fp=(.090,.125,.352),hu=(.085,1.08,-.450),hl=(.103,.800,-.360),hk=(.096,.620,-.578),hp=(.092,.125,-.545),jaw=(0,1.76,.76),lids=(0,0,0)),
 trunk=[(-.64,1.24,1.02,.07),(-.55,1.325,.94,.145),(-.40,1.362,.88,.182),(-.22,1.332,.855,.194),(-.02,1.312,.825,.204),(.16,1.332,.800,.196),(.30,1.362,.800,.170),(.42,1.31,.84,.142),(.53,1.19,.93,.09)],
 muscle=[((.082,1.15,-.495),(.094,.195,.165),(8,0,0),.04),((.105,.985,-.42),(.074,.19,.155),(-8,0,0),.05),((.112,1.10,.335),(.060,.225,.125),(18,0,0),.06),((.048,.985,.455),(.064,.115,.095),(0,0,0),.04),((0,1.295,.17),(.040,.070,.24),(5,0,0),.10)],
 neckc=[(0,1.16,.315,.200,.118),(0,1.33,.455,.162,.092),(0,1.50,.565,.128,.074),(0,1.66,.640,.103,.063),(0,1.78,.672,.086,.056),(0,1.835,.662,.070,.048)],
 headax=((0,1.890,.675),(0,1.665,1.030)),
 headc=[(-.02,.030,-.088,.048),(.12,.060,-.120,.063),(.26,.068,-.124,.066),(.42,.052,-.100,.050),(.58,.036,-.070,.036),(.74,.028,-.052,.031),(.88,.025,-.046,.032),(.97,.014,-.036,.027)],
 headm=[((.30,-.074,m*.034),(.027,.050,.062),.025) for m in (1,-1)]+[((.24,.036,m*.050),(.022,.020,.036),.02) for m in (1,-1)]+[((.92,.004,m*.018),(.016,.018,.024),.012) for m in (1,-1)],
 front=[(.100,1.03,.325,.108,.056),(.100,.89,.335,.078,.048),(.098,.77,.345,.053,.036),(.095,.65,.352,.037,.030),(.092,.565,.356,.031,.028),(.091,.510,.359,.0325,.030),(.090,.44,.352,.0225,.020),(.090,.28,.350,.0205,.0175),(.090,.17,.351,.025,.022),(.090,.125,.352,.030,.026),(.090,.082,.371,.0235,.022),(.090,.056,.382,.023,.022)],
 hind=[(.085,1.12,-.45,.172,.085),(.100,.99,-.45,.150,.078),(.104,.88,-.43,.112,.062),(.101,.78,-.445,.072,.046),(.098,.70,-.505,.047,.035),(.096,.625,-.562,.040,.032),(.095,.55,-.576,.028,.024),(.093,.35,-.562,.0235,.0195),(.092,.18,-.548,.027,.023),(.092,.125,-.545,.032,.027),(.092,.082,-.524,.025,.0235),(.092,.056,-.513,.024,.023)],
 hoof=dict(front=((.090,.062,.384),(.090,.0,.408),.025,.034),hind=((.092,.062,-.512),(.092,.0,-.490),.025,.034)),
 wz=(-.34,-.14,.02,.22),nd=((0,.88,.47),(0,.84,.45),(0,.40,.92)),nr=(.13,.11,.05),kneck=.09,jawline=[(-.05,-.08),(.12,-.128),(.26,-.140),(.42,-.118),(.58,-.088),(1,-.07)],throat=(1.52,1.70),headz=.64,lw=(.135,.28),belly=.72,ly=((1.16,.90),(1.22,.92)),jr=dict(fl=.050,fp=.028,hl=.080,hk=.050,hp=.028),mouth=(.80,-.018),nos=(.94,.000,.026),eye=(.250,.032,.0565,.0195),chk=(.58,-.014,.050),cs=.72)
def deercoat(b,P,N):
    c=mix('#c99a63','#a9672f',ss(-.55,.15,N[:,1])); c=c+(hexc('#8a4c22')-c)*(ss(.35,1,N[:,1])*.75)[:,None]; c=c*(1+.05*cloud(P,15))[:,None]; d,n=b.headax(); q=(P-b.H(0))@d/L(b.H(1)-b.H(0)); u=(P-b.H(0))@n; hd=(P[:,2]>.62)&(P[:,1]>1.5)&(q>-.05); body=(P[:,1]>.86)
    c=tint(c,.9*ss(-.25,-.8,N[:,1])*body*(P[:,2]<.5),'#f0e4ce')
    c=tint(c,.8*ss(.024,.010,np.abs(P[:,0]))*(N[:,1]>.3)*(P[:,2]<.40)*body,'#4a2a18'); rp=np.hypot((P[:,1]-1.13)/.17,P[:,0]/.12); c=tint(c,ss(1.1,.85,rp)*(P[:,2]<-.55)*(N[:,2]<-.35),'#fbf5e8'); c=tint(c,.35*ss(.75,.4,P[:,1]),'#c79f72')
    c=tint(c,ss(.068,.052,P[:,1]),'#2e2522'); c=tint(c,.8*hd*(u<-.055)*ss(.05,.25,q),'#efe3cd'); c=tint(c,.55*hd*ss(.02,.05,u)*ss(.45,.10,q),'#6e3c1e'); c=tint(c,.7*hd*ss(.72,.86,q)*(u<-.004),'#f3e9d6'); c=tint(c,hd*ss(.93,.965,q)*(u>-.020),'#241a1a')
    for m in (1,-1): c=tint(c,.75*ss(.046,.028,L(P-b.H(*DEER['eye'][:2],m*.055))),'#f0dfc4'); c=tint(c,.9*ss(.026,.021,L(P-b.H(*DEER['eye'][:2],m*.055))),'#1c1210')
    return c
def deer():
    b=Quad('deer',DEER,scale=.76); eyed(b); b.body(.0115,5200,deercoat,(-.30,-.02,-.78),(.30,2.0,1.12)); b.ears(dict(h=.175,w=.040,splay=60,turn=34,tip=4,vox=.0055,tris=190),('#8f5528','#3a241a'),'#ecd9c4'); b.eyes(*DEER['eye'],'#22130c','#8a5a34')
    r=np.random.default_rng(6) # 梅花：脊旁一行齐的，往下越来越散
    for y,ph,k,w in ((1.300,0,.10,1.),(1.235,.5,.115,1.05),(1.155,.1,.125,1.1),(1.075,.55,.14,.95)):
        for m in (1,-1):
            for z in np.arange(-.53+ph*k,.36,k): t=r.normal(size=4); b.spot((m*.24*(.35 if y>1.29 else 1),y+t[0]*.010,z+t[1]*.012),(.021+.003*t[2])*w,(.017+.002*t[3])*w,'#f3e6cc')
    b.lump(sweep([(0,1.265,-.590,.030,.036),(0,1.245,-.650,.030,.040),(0,1.17,-.695,.024,.036),(0,1.09,-.705,.010,.016)],10),(-.07,1.05,-.76),(.07,1.32,-.55),.0085,170,lambda P,N:np.where((N[:,2]<-.1)[:,None],hexc('#7a4522'),hexc('#fbf5e8')),lambda P:(lambda y:np.stack([(b.m.bi[n]==np.arange(len(b.skel)))*1. for n in ('tail1','tail2','tail3')],0)[np.where(y>1.21,0,np.where(y>1.15,1,2))])(P[:,1]))
    A=b.H(.055,.045); an=lambda x:mix('#5a3e28','#d9bf8e',x**1.4)
    for m in (1,-1):
        X=lambda x,y,z:(A[0]+m*x,A[1]+y,A[2]+z); T=lambda pts,n1,n2:b.tube([(*X(*q[:3]),q[3]) for q in pts],an,'head',n1,n2)
        T([(.026,-.02,0,.021),(.034,.035,-.010,.019),(.070,.15,-.075,.0165),(.150,.30,-.120,.0150),(.205,.46,-.095,.0125),(.205,.62,-.020,.0085),(.180,.72,.045,.002)],7,15); T([(.040,.055,-.020,.013),(.062,.095,.050,.011),(.072,.170,.115,.0075),(.070,.235,.140,.002)],6,7); T([(.150,.30,-.120,.0125),(.150,.38,-.045,.010),(.140,.47,.010,.002)],6,6); T([(.205,.47,-.090,.011),(.245,.55,-.110,.0085),(.262,.64,-.105,.002)],6,6)
        a=np.linspace(0,2*PI,9); c=np.array(X(.030,.012,-.004)); b.tube([(*(c+V(np.cos(q)*.021,0,np.sin(q)*.021)),.0055) for q in a],'#6a4a30','head',5,9,flat=(0,1,0)) # 角根一圈珠
    return b
SPEC=dict(donkey=DONKEY,deer=DEER)
KIND={**{n:(lambda n=n:horse(n)) for n in COATS},'donkey':donkey,'deer':deer}
MOVE=dict(horse=gait4.horse,donkey=gait4.donkey,deer=gait4.deer)
def build(ids):
    """雕好的网格按源码存一份：只改动作时不用重雕"""
    out={}; src=''.join(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),f)).read() for f in ('hoofed.py','core.py'))
    for i in ids:
        p=f"{CACHE}/hoof_{i}_{hashlib.md5(src.encode()).hexdigest()[:12]}.pkl"
        if os.path.exists(p): b=Quad(i,SPEC.get(i,HORSE),1.); st=pickle.load(open(p,'rb')); [setattr(b,k,v) for k,v in st.items()]
        else: b=KIND[i](); pickle.dump({k:getattr(b,k) for k in ('m','skel','J','par','scale')},open(p,'wb'))
        MOVE[i.split('_')[0]](b); out[i]=b.save(); out[i]['speed']=b.speed; print(i,b.speed,flush=True)
        for q in ('seat','stir_L','rein'):
            if q in b.J: out[i][q]=[round(float(v)*b.scale,3) for v in b.J[q]]
    return out
if __name__=='__main__':
    import sys; from build import manifest; manifest(build(sys.argv[1:] or list(KIND)))
