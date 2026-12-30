"""表情：按画像上认出的五官位置现做形态键。
笑 Smile、愁 Concern、怒 Anger、惊 Wide 是把脸皮推着走；闭眼 Blink、开口 Speak 另有眼皮和口腔两块小片，平时收成一条线藏在皮下。"""
import numpy as np
from scipy.interpolate import RBFInterpolator,LinearNDInterpolator,NearestNDInterpolator
from head import Part,sm,grid,nrm
UPL,LOL=[33,246,161,160,159,158,157,173,133],[33,7,163,144,145,153,154,155,133];UPR,LOR=[263,466,388,387,386,385,384,398,362],[263,249,390,373,374,380,381,382,362]
LU,LD=[78,191,80,81,82,13,312,311,310,415,308],[78,95,88,178,87,14,317,402,318,324,308]
OUT=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
NOSE=[1,2,4,5,6,168,195,197,98,327,64,294,48,278]
BI,BO,BM={55:1,107:1,285:-1,336:-1},{46:1,70:1,276:-1,300:-1},{65:1,66:1,52:1,105:1,53:1,63:1,295:-1,296:-1,282:-1,334:-1,283:-1,293:-1}
def build(fp,info):
    L=info['Lb'];dz=info['dz'];fr=fp.P[:,2]>.005+dz;sc=np.linalg.norm(info['img2mod'](L[[454]])-info['img2mod'](L[[234]]))/.145;A=np.linalg.norm(L[454]-L[234])
    ip=LinearNDInterpolator(fp.U[fr],fp.P[fr]);nn=NearestNDInterpolator(fp.U[fr],fp.P[fr])
    def at(u):p=ip(u);return np.where(np.isnan(p),nn(u),p)
    def field(D):
        """D {关键点: (横,竖,前)}（毫米；横：+1 往脸外侧）→ 每个顶点的位移"""
        ks=list(D);fix=[k for k in OUT+NOSE if k not in D];X=np.r_[L[ks],L[fix]];s=np.sign(L[ks,0]-L[1,0]);V=np.array([[D[k][0]*sg*np.sign(fp.P[fr][np.argmax(fp.U[fr][:,0]),0]),D[k][1],D[k][2] if len(D[k])>2 else 0] for k,sg in zip(ks,s)])/1000*sc
        Y=np.r_[V,np.zeros((len(fix),3))];d=RBFInterpolator(X,Y,kernel='thin_plate_spline',smoothing=1e-5,degree=1)(fp.U);out=np.zeros_like(fp.P);out[:]=d*sm(.005+dz,.045+dz,fp.P[:,2])[:,None];rr=np.hypot((fp.U[:,0]-L[1,0])/(abs(L[356,0]-L[127,0])/2),(fp.U[:,1]-L[[127,356],1].mean())/(L[[127,356],1].mean()-L[10,1]));out*=np.where(fp.U[:,1]<L[[127,356],1].mean(),1-sm(.72,.98,rr),1)[:,None]*1.5;lim=.014*sc;n=np.linalg.norm(out,axis=1,keepdims=True);return out*np.minimum(1,lim/np.maximum(n,1e-9))
    pts=lambda ks,v:{k:v for k in ks}
    T={}
    T['Smile']=field({**pts([61,291],(3.6,5.2,-1.2)),**pts([78,308],(3.0,4.4,-1.)),**pts([40,270,91,321],(1.4,2.0)),**pts([39,269,181,405],(.6,.8)),**pts([0,17],(0,-.3)),**pts([13,14],(0,-.2)),**pts([50,280,205,425],(1.2,3.0,2.4)),**pts([145,374,144,373,153,380],(0,1.5)),**pts([159,386],(0,-.5)),**pts([133,362,33,263],(0,.2)),**pts(BM,(0,.8)),**pts(BI,(0,.4)),**pts(BO,(0,.2))})
    T['Concern']=field({**pts(BI,(-.6,5.0,.6)),**pts(BM,(0,1.6)),**pts(BO,(0,-2.2)),**pts([61,291],(.2,-3.4)),**pts([78,308],(0,-2.8)),**pts([91,321],(0,-1.8)),**pts([13,14,0],(0,.7)),**pts([17],(0,1.0)),**pts([159,386,160,385],(0,-1.2)),**pts([33,263],(0,-.8)),**pts([133,362,145,374],(0,0)),**pts([50,280],(0,-.3))})
    T['Anger']=field({**pts(BI,(-1.8,-4.6,1.2)),**pts(BM,(-.4,-2.4)),**pts(BO,(.2,1.6)),**pts([159,386,160,385,158,387],(0,-1.5)),**pts([145,374],(0,.9)),**pts([33,263,133,362],(0,0)),**pts([61,291],(-.6,-1.6)),**pts([13,14],(0,.3)),**pts([0],(0,-.4)),**pts([17],(0,.6)),**pts([98,327],(1.0,.6))})
    T['Wide']=field({**pts(BI,(0,5.0)),**pts(BM,(0,6.0)),**pts(BO,(0,4.6)),**pts([159,386],(0,2.0)),**pts([160,385,158,387],(0,1.5)),**pts([145,374],(0,-.8)),**pts([33,263,133,362],(0,0)),**pts([61,291],(-1.0,-.6)),**pts([13,14],(0,0)),**pts([50,280],(0,-.6))})
    T['Speak']=field({**pts([14,17,87,317],(0,-4.6,.4)),**pts([13,0],(0,.7)),**pts([152,148,377,176,400],(0,-4.2)),**pts([149,378,150,379],(0,-2.6)),**pts([61,291],(-.8,-1.4)),**pts([91,321,181,405],(-.2,-3.6)),**pts([50,280],(0,-.4))})
    skin=info['skin'];ex=[]
    # 眼皮：上缘贴着上眼睑，闭眼时放下来盖住整只眼
    T['Blink']=np.zeros_like(fp.P)
    for up,lo in((UPL,LOL),(UPR,LOR)):
        a,b=L[up],L[lo];c=(a+b).mean(0);n=len(up);m=5;h=(b-a);a0=a-h*.16-[0,.0022];b0=b+h*.06;rows=[];rest=[];C=[]
        for i in range(m):
            t=i/(m-1);u=a0*(1-t)+b0*t;P=at(u);bulge=np.sin(np.linspace(0,np.pi,n))[:,None]*np.sin(np.pi*min(1,.25+t*.6));P=P+np.c_[np.zeros((n,2)),.0011+.0010*bulge];rows.append(P);r=at(a0);rest.append(r-np.c_[np.zeros((n,2)),np.full(n,.0030+.0002*i)]);k=(.94-.06*np.abs(np.linspace(-1,1,n)))*(1 if t<.95 else .22);k=k*(.80 if i==0 else 1);C.append(np.clip(np.outer(k,skin*np.array([1.,.93,.90])),0,1))
        P,Q=np.concatenate(rows),np.concatenate(rest);p=Part(P,grid(m,n,False),np.concatenate(C),bone=info['head'],tag='lid')
        if p.N[:,2].mean()<0:p.F=p.F[:,::-1];p.fix()
        N=p.N.copy();q=Part(Q,p.F,p.C,p.J,p.W,N=N,tag='lid');q.T={'Blink':P-Q};ex.append(q)
    # 口腔：上牙一条，里头暗；闭嘴时收成一线藏着
    a,b=L[LU],L[LD];n=len(LU);seam=(a+b)/2;m=6;w=np.sin(np.linspace(0,np.pi,n))**.7;op=.080*A;rows=[];rest=[];C=[];pal=[np.array([.42,.16,.15]),np.array([.93,.90,.84]),np.array([.90,.86,.80]),np.array([.20,.07,.08]),np.array([.34,.12,.12]),np.array([.60,.30,.28])]
    vt=[0,.10,.34,.42,.86,1.]
    mid=seam.mean(0);sh=(seam-mid)*[.80,1]+mid
    for i in range(m):
        t=vt[i];u=sh+np.c_[np.zeros(n),(-.12+t*1.12)*op*w];P=at(u)+[0,0,.0014];r=at(seam)-[0,0,.004+.0002*i];rows.append(P);rest.append(r);k=np.where((np.arange(n)<1)|(np.arange(n)>n-2),.0,1)[:,None];C.append(pal[i]*k+pal[3]*(1-k))
    P,Q=np.concatenate(rows),np.concatenate(rest);P=P+[0,-.0006,0];p=Part(P,grid(m,n,False),np.concatenate(C),bone=info['head'],tag='mouth')
    if p.N[:,2].mean()<0:p.F=p.F[:,::-1];p.fix()
    q=Part(Q,p.F,p.C,p.J,p.W,N=p.N.copy(),tag='mouth');q.T={'Speak':P-Q};ex.append(q);fp.T=T
    for e in ex:e.keep=1
    return ex
KEYS=['Blink','Smile','Concern','Speak','Anger','Wide']
