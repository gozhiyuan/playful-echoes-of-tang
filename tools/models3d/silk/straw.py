"""蓑衣：棕叶一片压一片，从肩上披到膝上，前头敞着。底下那层衣裳先染成草色，露出来的缝也是草。
每片叶子跟着它根底下那块布走（骨头权重照抄），所以抬手、坐下都不会脱开。"""
import numpy as np
from scipy.spatial import cKDTree
from head import Part,nrm,tube
hexc=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.
def cape(kit,L,o):
    rng=np.random.default_rng(11);sh,el,ha=(kit.pos[n] for n in('upperarm_L','forearm_L','hand_L'));c0=hexc(o.get('straw','#a98a4c'));low=o.get('straw_y',.50);Q=[p for p in L if p.tag in('robe','sleeve','belt','collar')];QP=np.concatenate([p.P for p in Q]);QN=np.concatenate([p.N for p in Q]);T=cKDTree(QP)
    def hug(a,h):   # 叶子的中段和尖贴回衣裳外头，不许像刺一样支出去
        d,i=T.query(a,k=6);n_=nrm(QN[i].mean(0));c=QP[i].mean(0);e=(a-c)@n_;return a+n_*(h-np.clip(e,-.05,h+.012)) if e<h else a-n_*(e-h)*.8
    P=[];N=[];C=[];J=[];W=[];F=[];n=0
    open_=lambda q:(q[:,2]>.0)&(np.abs(q[:,0])<np.interp(q[:,1],[low,1.0,1.30,1.36],[.115,.085,.062,.052]))
    for p in L:
        if p.tag not in('robe','sleeve','belt') and not(p.tag=='collar' and len(p.P)==540):continue
        s=np.sign(np.median(p.P[:,0])) if p.tag=='sleeve' else 1;arm=lambda q:np.clip(((q*[s,1,1]-sh)@(ha-sh))/((ha-sh)@(ha-sh)),0,2)
        on=(arm(p.P)<.70) if p.tag=='sleeve' else ((p.P[:,1]>low)&~open_(p.P));k=on[:,None]*1.;p.C=p.C*(1-k)+c0*.58*k*(p.C.mean(1,keepdims=True)/max(1e-3,p.C.mean()))**.3
        A=p.P[p.F];ar=np.linalg.norm(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),axis=1)/2;m=rng.random(int(ar.sum()*o.get('dense',640)));f=np.searchsorted(np.cumsum(ar)/ar.sum(),m).clip(0,len(ar)-1);b=rng.dirichlet([1,1,1],len(f));q=(A[f]*b[...,None]).sum(1);nn=nrm((p.N[p.F[f]]*b[...,None]).sum(1));v=p.F[f][np.arange(len(f)),b.argmax(1)]
        g=(arm(q)<.62) if p.tag=='sleeve' else ((q[:,1]>low+.10)&~open_(q));out=nn*[s,1,1]
        for x,d,w in zip(q[g],nn[g],v[g]):
            dn=(ha-sh)*[s,1,1]/np.linalg.norm(ha-sh)+np.array([0,-.35,0]) if p.tag=='sleeve' else np.array([0,-1.,0])
            dn=nrm(dn-d*(dn@d)+rng.normal(0,.10,3));sd=nrm(np.cross(dn,d));ln=rng.uniform(.13,.21);wd=rng.uniform(.009,.017);lift=rng.uniform(.004,.011);tip=lift+rng.uniform(.004,.016)
            r=x+d*lift;m1=hug(x+dn*ln*.55+[0,-.012,0],tip*.9);m2=hug(m1+(m1-x)*.75+[0,-.022,0],tip+.004);P+=[r-sd*wd,r+sd*wd,m1-sd*wd*.8,m1+sd*wd*.8,m2+sd*rng.normal(0,.006)];N+=[nrm(d+sd*-.35),nrm(d+sd*.35),nrm(d+sd*-.35),nrm(d+sd*.35),d]
            t=rng.uniform(.70,1.12)*(c0*rng.uniform(.95,1.05,3));C+=[t*.62,t*.62,t*.95,t*.95,t*1.12];J+=[p.J[w]]*5;W+=[p.W[w]]*5;F+=[[n,n+1,n+3],[n,n+3,n+2],[n+2,n+3,n+4]];n+=5
    # 领口一圈草绳
    z=Part(np.array(P),np.array(F),np.clip(np.array(C),0,1),np.array(J),np.array(W),N=np.array(N),tag='straw');return z

def rope(L,o):   # 腰里勒一根草绳，前头打个蝴蝶结。绳子贴着衣裳最外头那层走，骨头权重照抄底下的布
    y=o.get('rope_y',.985);c=hexc(o.get('ropec','#b89a5c'));Q=[p for p in L if p.tag in('robe','belt','collar')];P=np.concatenate([p.P for p in Q]);J=np.concatenate([p.J for p in Q]);W=np.concatenate([p.W for p in Q])
    m=(np.abs(P[:,1]-y)<.03)&(np.abs(P[:,0])<.26);P,J,W=P[m],J[m],W[m];c0=np.array([0,y,(P[:,2].min()+P[:,2].max())/2]);a=np.linspace(-np.pi,np.pi,57);pa=np.arctan2(P[:,0],P[:,2]-c0[2]);rr=np.hypot(P[:,0],P[:,2]-c0[2])
    R=np.array([rr[np.abs((pa-t+np.pi)%(2*np.pi)-np.pi)<.16].max(initial=0) for t in a]);R=np.where(R>0,R,np.median(R));R=np.convolve(np.r_[R[-4:-1],R,R[1:4]],np.ones(7)/7,'valid')+.004
    path=np.c_[np.sin(a)*R,y+.004*np.sin(a*3),c0[2]+np.cos(a)*R];T=cKDTree(P);jw=lambda q:(J[T.query(q)[1]],W[T.query(q)[1]]);out=[];z=path[28]+[0,0,.006]
    def add(q,r,n=8):q=np.asarray(q,float);j,w=jw(np.repeat(z[None],len(q),0) if len(q)<30 else q);out.append(tube(q,r,c,j,w,n,'belt',5))
    for k in(-1,1):add(path+[0,k*.0065,0],.0072)
    t=np.linspace(0,1,13)
    for s in(-1,1):
        add(np.c_[z[0]+s*.062*np.sin(t*np.pi)*(1-.1*t),z[1]+.030*np.sin(t*2*np.pi)-.006*np.sin(t*np.pi),z[2]+.006+.014*np.sin(t*np.pi)],.0058)          # 两只耳朵
        add(np.c_[z[0]+s*(.010+.040*t),z[1]-.005-(.115+.03*(s>0))*t,z[2]+.010-.006*t+.010*np.sin(t*np.pi)],.0056*(1-.35*t))                                # 两根绳头
    add(np.c_[z[0]+np.linspace(-.012,.012,5),np.full(5,z[1]),np.full(5,z[2]+.012)],np.array([.004,.012,.014,.012,.004]))
    return out
