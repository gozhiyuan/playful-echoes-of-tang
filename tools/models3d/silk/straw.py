"""蓑衣：棕叶一片压一片，从肩上披到膝上，前头敞着。底下那层衣裳先染成草色，露出来的缝也是草。
每片叶子跟着它根底下那块布走（骨头权重照抄），所以抬手、坐下都不会脱开。"""
import numpy as np
from scipy.spatial import cKDTree
from head import Part,nrm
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
