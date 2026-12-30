"""头：按定稿画像画的正面图给脸换皮、改脸型；幞头、头巾、发髻、胡子重新做。坐标都是模型坐标（米，脸朝 +z）。"""
import numpy as np
from scipy.interpolate import RBFInterpolator
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
nrm=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def normals(P,F):
    n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);N=np.zeros_like(P)
    for k in range(3):np.add.at(N,F[:,k],n)
    return nrm(N)
class Part:
    """一块网格：P 点 F 面 C 颜色(sRGB 0..1) J,W 骨头 U 贴图坐标(None=纯色) T 形态键{名:位移}"""
    def __init__(s,P,F,C,J=None,W=None,U=None,N=None,T=None,tag='',bone=None):
        s.P=np.asarray(P,float);s.F=np.asarray(F,int);n=len(s.P);s.C=np.broadcast_to(np.asarray(C,float),(n,3)).copy();s.U=U;s.T=T or {};s.tag=tag;s.N=normals(s.P,s.F) if N is None else N
        if J is None:J=np.zeros((n,4),int);J[:,0]=bone;W=np.zeros((n,4));W[:,0]=1
        s.J=np.asarray(J,int);s.W=np.asarray(W,float)
    def fix(s):s.N=normals(s.P,s.F);return s
def grid(rows,cols,wrap=True,flip=False):
    F=[];m=cols if wrap else cols-1
    for r in range(rows-1):
        for c in range(m):
            a=r*cols+c;b=r*cols+(c+1)%cols;d=a+cols;e=b+cols;F+=[[a,b,e],[a,e,d]]
    F=np.array(F);return F[:,::-1] if flip else F
def shell(rings,c,bone,n=40,color=(.1,.1,.12),tilt=(0,0),fold=0,seed=1,shade=None,square=2.,tag=''):
    """一圈圈往上摞的壳。rings: [(高, 横半径, 前后半径, 明暗)]；tilt=(前,后) 沿前后抬低；fold 布褶深浅"""
    a=np.linspace(0,2*np.pi,n,endpoint=False);rng=np.random.default_rng(seed);ph=rng.uniform(0,6.28,6);P=[];C=[]
    for i,(y,rx,rz,sh) in enumerate(rings):
        s,co=np.sin(a),np.cos(a);e=2/square;x=np.sign(s)*np.abs(s)**e*rx;z=np.sign(co)*np.abs(co)**e*rz
        w=fold*(np.sin(a*5+ph[0]+i*.55)+.7*np.sin(a*9+ph[1]-i*.8))*(1 if rx>.02 else 0);k=1+w
        t=np.where(co>0,tilt[0]*co,-tilt[1]*co);P.append(np.c_[x*k,np.full(n,y)+t*(1-.0*i),z*k]+c);C.append(np.clip(np.outer((sh+w*5),color),0,1))
    P=np.concatenate(P);F=grid(len(rings),n);return Part(P,F,np.concatenate(C),bone=bone,tag=tag)
def ball(c,r,bone,color,n=16,m=10,lean=0,shade=.25,tag=''):
    u=np.linspace(0,np.pi,m);a=np.linspace(0,2*np.pi,n,endpoint=False);P=[];C=[]
    for t in u:
        y=np.cos(t);q=np.sin(t);P.append(np.c_[np.sin(a)*q*r[0],np.full(n,y*r[1]),np.cos(a)*q*r[2]+lean*y]+c);st=(1-shade*.5+shade*.5*np.cos(a*6+t*2))*(1-.25*(1-y)/2);C.append(np.outer(st,color))
    p=Part(np.concatenate(P),grid(m,n,flip=True)[:,::-1],np.clip(np.concatenate(C),0,1),bone=bone,tag=tag);p.S=np.c_[np.tile(np.abs(np.linspace(-1,1,n)),m)*1.2,np.repeat(np.linspace(.05,.95,m),n)] if tag=='hair' else None;return p
def ribbon(path,w,bones,color,tag='',normal=(0,0,1)):
    """一条带子：path (k,3)，w 每处半宽，bones [(骨头, 从第几段起)]。两面都看得见（材质双面）"""
    path=np.asarray(path,float);k=len(path);d=nrm(np.gradient(path,axis=0));s=nrm(np.cross(d,normal));w=np.broadcast_to(w,(k,))[:,None];th=nrm(np.cross(s,d))*.0022
    P=np.concatenate([path-s*w,path+th*1.6,path+s*w,path-th*1.2]);F=[]
    for i in range(k-1):
        for q in range(4):
            a=q*k+i;b=((q+1)%4)*k+i;F+=[[a,b,b+1],[a,b+1,a+1]]
    J=np.zeros((4*k,4),int);W=np.zeros((4*k,4))
    for q in range(4):
        for i in range(k):
            t=i/(k-1);J[q*k+i,:2]=[bones[0],bones[-1]];W[q*k+i,:2]=[1-t,t]
    sh=np.tile(.82+.18*np.sin(np.linspace(0,9,k)),4)[:,None];return Part(P,np.array(F),np.clip(np.asarray(color)*sh,0,1),J,W,tag=tag)
def tube(path,r,color,J,W,n=8,tag='',twist=0):
    path=np.asarray(path,float);k=len(path);d=nrm(np.gradient(path,axis=0));ref=np.array([0,0,1.]);P=[];r=np.broadcast_to(r,(k,));a=np.linspace(0,2*np.pi,n,endpoint=False);C=[]
    for i in range(k):
        s=nrm(np.cross(d[i],ref+[.01,.02,0]));t=np.cross(d[i],s);P.append(path[i]+np.outer(np.cos(a),s)*r[i]+np.outer(np.sin(a),t)*r[i]);C.append(np.outer(.8+.2*np.cos(a*2+i*twist),color))
    F=grid(k,n);JJ=np.repeat(J,n,0);WW=np.repeat(W,n,0);p=Part(np.concatenate(P),F,np.clip(np.concatenate(C),0,1),JJ,WW,tag=tag);p.S=np.c_[np.tile(np.abs(np.linspace(-1,1,n)),k)*.8,np.repeat(np.linspace(.03,.97,k),n)] if tag=='hair' and k>6 else None;return p
# ---------- 帽子头巾 ----------
def futou(o,head,h1,h2,col,h=1.,knob=True,ties='down',band=True):
    """幞头：罗巾裹着巾子，前低后高往前倾一点，脑后两脚垂下（ties: down 垂 / out 翘 / none）"""
    c=np.array([0,o['yb'],o['zc']]);w=o['w'];L=[(-.006,.0895,.112,.62),(.001,.0930,.1155,.9),(.013,.0940,.1165,1.05),(.027,.0930,.1155,1.0),(.0288,.0905,.1125,.55),(.036,.0905,.1120,1.0),(.050,.0860,.1065,1.08),(.063,.0765,.0955,1.12),(.074,.0610,.0770,1.12),(.082,.0410,.0530,1.1),(.086,.018,.024,1.1),(.0865,.001,.001,1.1)]
    out=[shell([(y*(h if y>.03 else 1),rx*w,rz*w,s) for y,rx,rz,s in L],c,head,44,col,tilt=(.010,-.030),fold=.006,seed=3,square=2.12,tag='hat')]
    if knob:out.append(ball(c+[0,.083*h,-.052],(.036*w,.034,.032),head,np.asarray(col)*1.12,20,12,.006,.12,'hat'))
    zb=o['zc']-.119*w;y0=o['yb']-.022
    if ties!='none':
        out.append(ball(np.array([0,y0,zb-.004]),(.017,.012,.010),head,np.asarray(col)*.9,12,8,0,.3,'hat'))
        for s in(-1,1):
            t=np.linspace(0,1,9);p=np.c_[s*(.008+.022*t+.006*np.sin(t*5)),y0-(.215*t),zb-.012-.022*np.sin(t*2.4)] if ties=='down' else np.c_[s*(.008+.10*t),y0+.012*np.sin(t*3)-.012*t,zb-.008-.012*t]
            out.append(ribbon(p,np.interp(t,[0,.12,.8,1],[.006,.012,.0155,.013]),[h1,h2] if ties=='down' else [head,head],np.asarray(col)*1.05,'hat'))
    return out
def cap(o,head,col,h=1.):
    """圆顶平些的小帽（席帽、浑脱一类），没有脚"""
    c=np.array([0,o['yb'],o['zc']]);w=o['w'];L=[(-.006,.0915,.113,.6),(.002,.0965,.118,.95),(.018,.097,.1185,1.),(.022,.0955,.117,.7),(.045,.0955,.1155,1.05),(.066,.093,.112,1.1),(.080,.085,.102,1.15),(.089,.066,.080,1.2),(.0935,.036,.044,1.2),(.0945,.001,.001,1.2)]
    return [shell([(y*(h if y>.03 else 1),rx*w,rz*w,s) for y,rx,rz,s in L],c,head,44,col,tilt=(.008,-.024),fold=.002,seed=5,square=2.2,tag='hat')]
def peak(o,head,col,rim,h=1.):
    """粟特人的尖顶毡帽：帽身往上收成尖，底下一道翻边"""
    c=np.array([0,o['yb'],o['zc']]);w=o['w'];sq=lambda L:[(y,rx*w,rz*w,s) for y,rx,rz,s in L]
    return [shell(sq([(y*h,rx,rz,s) for y,rx,rz,s in((.010,.0965,.118,.8),(.045,.0945,.1145,1.),(.080,.083,.100,1.04),(.115,.066,.078,1.08),(.150,.046,.054,1.1),(.176,.027,.031,1.12),(.190,.012,.014,1.12),(.194,.001,.001,1.12))]),c,head,44,col,tilt=(.006,-.028),fold=.004,seed=8,tag='hat'),
            shell(sq([(-.010,.093,.115,.6),(-.004,.1015,.123,.95),(.012,.1035,.125,1.05),(.027,.1025,.124,1.08),(.031,.097,.119,.8),(.031,.090,.110,.7)]),c,head,44,rim,tilt=(.006,-.030),fold=.003,seed=9,tag='hat')]
def wrap(o,head,h1,h2,col,tail=True,bun=False):
    """头巾：软布裹头，脑后打结"""
    c=np.array([0,o['yb'],o['zc']]);w=o['w'];L=[(-.008,.092,.114,.6),(.000,.0975,.1195,.95),(.012,.0995,.1215,1.02),(.022,.097,.119,.8),(.030,.0985,.1195,1.),(.044,.0955,.1155,1.05),(.050,.092,.112,.82),(.060,.086,.105,1.08),(.072,.070,.087,1.12),(.080,.045,.058,1.1),(.083,.018,.024,1.05),(.0835,.001,.001,1.05)]
    out=[shell([(y,rx*w,rz*w,s) for y,rx,rz,s in L],c,head,44,col,tilt=(.006,-.034),fold=.017,seed=11,tag='hat')];zb=o['zc']-.121*w;y0=o['yb']-.028
    out.append(ball(np.array([.012,y0,zb-.006]),(.020,.015,.013),head,np.asarray(col)*.92,12,8,0,.35,'hat'))
    if tail:
        for s,l in((-1,.10),(1,.075)):
            t=np.linspace(0,1,6);out.append(ribbon(np.c_[.012+s*(.012+.030*t),y0-l*t,zb-.014-.016*np.sin(t*2.5)],np.interp(t,[0,.3,1],[.006,.013,.017]),[h1,h2],np.asarray(col)*.98,'hat'))
    if bun is not False:out.append(ball(c+[0,.074,-.036],(.026,.026,.024),head,bun,14,9,0,.3,'hair'))
    return out
def ballcap(o,head,col):
    """小学生的黄帽子：圆顶加一片帽舌"""
    c=np.array([0,o['yb'],o['zc']]);w=o['w'];L=[(-.004,.093,.114,.7),(.002,.0965,.1185,.95),(.025,.0965,.1185,1.),(.048,.090,.110,1.05),(.066,.074,.090,1.1),(.078,.046,.056,1.1),(.083,.018,.022,1.1),(.0835,.001,.001,1.1)];out=[shell([(y,rx*w,rz*w,s) for y,rx,rz,s in L],c,head,44,col,tilt=(.002,-.016),fold=.0,seed=5,square=2.1,tag='hat')]
    n,m=17,5;a=np.linspace(-1.0,1.0,n);P=[]
    for i in range(m):t=i/(m-1);P.append(np.c_[np.sin(a)*(.0965+.006*t)*w,np.full(n,.004-.012*t)-.010*(a**2)*t,np.cos(a)*(.117*w)+.056*t*np.cos(a*1.2)]+c)
    P=np.concatenate(P);out.append(Part(np.r_[P,P-[0,.0035,0]],np.r_[grid(m,n,False),grid(m,n,False,True)+len(P)],np.asarray(col)*.93,bone=head,tag='hat'));out.append(ball(c+[0,.084,0],(.007,.004,.007),head,col,8,5,0,0,'hat'));return out
def band(o,head,col,h=.022):
    c=np.array([0,o['yb']-.012,o['zc']]);w=o['w'];L=[(-h/2,.0925,.1155,.7),(-h/2+.003,.0965,.119,1.),(h/2-.003,.0965,.119,1.05),(h/2,.0925,.1155,.75)];return [shell([(y,rx*w,rz*w,s) for y,rx,rz,s in L],c,head,40,col,tilt=(.004,-.02),fold=.004,tag='hat')]
def skull(o,head,color,hw,front=None,seed=2,rough=1.,lift=.0025,stub=None,under=None):
    """头发（或光头的颅顶）：从脸后面一直包到后颈的整壳。
    o: rim 开口的轮廓（右半边，从额顶到后颈正中，(k,3)）、top 颅顶高、ax 半宽、zc 前后中心、eye 眼高
    front(P)->(uv,是否能贴) 时，正面这一片直接用画上的头发"""
    n,m=64,17;k=n//2+1;rim=np.asarray(o['rim'],float);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(rim,axis=0),axis=1))];d/=d[-1];u=np.linspace(0,1,k);h=np.stack([np.interp(u,d,rim[:,i]) for i in range(3)],1)
    for _ in range(2):h[1:-1]=.25*h[:-2]+.5*h[1:-1]+.25*h[2:]
    half=np.r_[h,(h[1:-1]*[-1,1,1])[::-1]];n=len(half);c=np.array([0,o['eye']+.012,o['zc']-.004]);yb=o['nape'];up=o['top']-c[1];dn=c[1]-yb+.012;ax=o['ax'];zf,zb=.106*o['ax']/.0885,.100*(o['ax']/.0885)**.5
    def surf(D):   # 颅形：上半圆拱、下半收向后颈
        D=nrm(D);ry=np.where(D[:,1]>0,up,dn*1.12);rz=np.where(D[:,2]>0,zf,zb);e=2.35;q=(np.abs(D[:,0]/ax)**e+np.abs(D[:,1]/ry)**e+np.abs(D[:,2]/rz)**e)**(-1/e);P=D*q[:,None];P[:,0]*=1-.16*sm(.02,.10,-P[:,1]);P[:,2]=np.where(P[:,2]<0,P[:,2]*(1-.46*sm(.0,.085,-P[:,1])),P[:,2]);return P+c
    pole=np.array([0,-.10,-1.]);A=nrm(half-c);R=[];rng=np.random.default_rng(seed);lum=[]
    g=(np.sin(np.arange(n)*2*np.pi/n*21+.7)+.7*np.sin(np.arange(n)*2*np.pi/n*34+2.1))*.5
    om=np.arccos(np.clip(A@nrm(pole),-1,1))
    if under is not None:   # 脸那块网格伸到头发底下的部分往里收，不从头发里顶出来
        D=nrm(under.P-c);pz=nrm(pole);ta=nrm(A-np.outer(A@pz,pz));td=nrm(D-np.outer(D@pz,pz));near=(td@ta.T).argmax(1);b=np.arccos(np.clip(D@pz,-1,1));k=sm(.0,.10,om[near]-b);r=np.linalg.norm(under.P-c,axis=1);lim=np.linalg.norm(surf(D)-c,axis=1)-.004;nr=np.where(k>0,np.minimum(r,r*(1-k)+np.minimum(r,lim)*k),r);under.P=c+D*nr[:,None]
    for i in range(m):
        t=(i/(m-1))**1.15;S=(np.sin((1-t)*om)[:,None]*A+np.sin(t*om)[:,None]*nrm(pole))/np.sin(om)[:,None];P=surf(S);w=sm(0,.16,t);P=half*(1-w)+P*w
        if i:P=P+nrm(P-c)*(lift+.0012*rough*g[:,None]*sm(0,.2,t)*(1-sm(.7,.96,t)))
        R.append(P);lum.append((1+.10*rough*g*sm(0,.25,t))*(.86+.14*sm(0,.2,t)))
    P=np.concatenate(R);l=np.concatenate(lum);F=grid(m,n);p=Part(P,F,np.clip(np.outer(l,color),0,1),bone=head,tag='scalp')
    if ((p.N*(P-c)).sum(1)).mean()<0:p.F=p.F[:,::-1];p.fix()
    p.S=np.c_[np.tile(np.abs(np.linspace(-1,1,n)),m)*2.6,np.repeat(np.linspace(0,1,m),n)]
    if stub is not None:p.C=np.clip(stub(P,p.C),0,1);p.S=None
    if front is None:return [p]
    uv,ok=front(P,p.N);f=ok[p.F].all(1)
    if not f.any():return [p]
    a=Part(P,p.F[~f],p.C,N=p.N.copy(),bone=head,tag='scalp');a.S=p.S;b=Part(P,p.F[f],(1,1,1),N=p.N.copy(),bone=head,U=uv,tag='scalp');return [a,b]
def scarf(o,head,col,bun=None):
    """包头巾：发际线后头露一指头发，往后全包住，颈后打个结"""
    q=dict(o,top=o['top']+.006,ax=o['ax']+.0045,nape=o['nape']+.004);c=np.array([0,o['eye']+.012,o['zc']-.004]);R=np.asarray(o['rim'],float).copy();n=len(R);e=np.arange(n)/(n-1);f=e<.45;R[f,1]=np.polyval(np.polyfit(e[f]**2,R[f,1],1),e[f]**2);R[0,0]=0   # 美人尖不跟，走一道顺的弧
    for _ in range(6):R[1:-1]=.25*R[:-2]+.5*R[1:-1]+.25*R[2:]
    d=nrm(R-c);u=sm(-.10,.55,d[:,1])   # 上头往后退，耳后不动
    a=.36*u+.10;y,z=d[:,1].copy(),d[:,2].copy();d[:,1]=y*np.cos(a)+z*np.sin(a);d[:,2]=z*np.cos(a)-y*np.sin(a);d=nrm(d);up=q['top']-c[1];dn=c[1]-q['nape']+.012;zf,zb=.106*q['ax']/.0885+.004,.100*(q['ax']/.0885)**.5+.005
    ry=np.where(d[:,1]>0,up,dn*1.12);rz=np.where(d[:,2]>0,zf,zb);e=2.35;P=d*((np.abs(d[:,0]/q['ax'])**e+np.abs(d[:,1]/ry)**e+np.abs(d[:,2]/rz)**e)**(-1/e))[:,None];P[:,0]*=1-.16*sm(.02,.10,-P[:,1]);P[:,2]=np.where(P[:,2]<0,P[:,2]*(1-.46*sm(.0,.085,-P[:,1])),P[:,2])
    L=skull(dict(q,rim=P*1.012+c),head,col,0,lift=.0045,rough=.6)
    for k in L:k.tag='hat';k.S=None
    n=np.array([0,o['yb']-.082,o['zc']-.092]);L.append(ball(n,(.015,.012,.010),head,col*.94,12,8,0,.3,'hat'))
    for s in(-1,1):t=np.linspace(0,1,5);L.append(tube(np.c_[s*(.004+.026*t),n[1]-.078*t,n[2]-.006-.010*np.sin(t*2.2)],[.0055,.0085,.0095,.0085,.003],col*.92,np.tile([head,0,0,0],(5,1)),np.tile([1.,0,0,0],(5,1)),7,'hat'))
    return L
# ---------- 头发 ----------
def bun_top(o,head,col,tie=(.35,.12,.10),r=1.,pin=None,back=0.):
    c=np.array([0,o['top']+.013*r-back*.5,o['zc']-.045-back]);L=[ball(c,(.031*r,.030*r,.031*r),head,col,18,11,.004,.35,'hair')]
    if tie is not None:L.append(shell([(-.007,.020*r,.020*r,.8),(-.002,.0235*r,.0235*r,1.),(.004,.0235*r,.0235*r,1.),(.009,.020*r,.020*r,.8)],c+[0,-.026*r,0],head,18,tie,tag='hair'))
    if pin is not None:
        t=np.linspace(-.062,.062,4);L.append(tube(np.c_[t,np.full(4,c[1]-.016)+t*.12,np.full(4,c[2])],[.0022,.003,.003,.0045],pin,np.tile([head,0,0,0],(4,1)),np.tile([1.,0,0,0],(4,1)),6,'hair'))
    return L
def bun_low(o,head,col,r=1.):return [ball(np.array([.0,o['yb']-.075,o['zc']-.128]),(.040*r,.036*r,.030*r),head,col,18,11,0,.35,'hair')]
def twin(o,head,col,tie=None,r=1.,hang=False):
    L=[]
    for s in(-1,1):
        c=np.array([s*.066,o['top']+.004,o['zc']-.030]);L.append(ball(c,(.033*r,.031*r,.031*r),head,col,18,11,0,.4,'hair'))
        if tie is not None:
            L.append(ball(c+[s*-.012,-.020,.004],(.020,.007,.021),head,tie,14,6,0,.1,'hair'))
            if hang:t=np.linspace(0,1,6);L.append(ribbon(np.c_[c[0]+s*(.012+.018*t),c[1]-.02-.10*t,c[2]+.012+.0*t],np.interp(t,[0,1],[.003,.005]),[head,head],tie,'hair'))
    return L
def braids(o,head,neck,chest,col,tie=(.6,.2,.18),length=.27,front=True):
    L=[]
    for s in(-1,1):
        k=26;t=np.linspace(0,1,k);y0=o['yb']-.085;z=o['zc']+(-.03+.115*sm(.05,.5,t) if front else -.08-.02*t);x=s*(.080+.012*np.sin(t*3.1)-.012*t);p=np.c_[x,y0-length*t,z+.012*np.sin(t*3)];r=(.0165-.004*t)*(1+.24*np.cos(t*k*1.55));J=np.zeros((k,4),int);W=np.zeros((k,4));J[:,0]=head;J[:,1]=chest;W[:,1]=sm(.12,.55,t);W[:,0]=1-W[:,1]
        L.append(tube(p,r,col,J,W,10,'hair',1.55));e=p[-1]
        L.append(shell([(-.006,.010,.010,.9),(.006,.011,.011,1.)],e+[0,.004,0],chest,10,tie,tag='hair'));L.append(ball(e+[0,-.022,0],(.010,.024,.010),chest,col,10,8,0,.4,'hair'))
    return L
def tail(o,head,h1,h2,col,ribbon_col=None,length=.26):
    """束发垂在背后的一把；带子另挂"""
    t=np.linspace(0,1,9);b=np.array([0,o['top']-.030,o['zc']-.100]);p=np.c_[0*t,b[1]-length*t+.018*np.sin(t*3),b[2]-.030*np.sin(t*2.2)];J=np.zeros((9,4),int);W=np.zeros((9,4));J[:,0]=h1;J[:,1]=h2;W[:,1]=sm(.3,.95,t);W[:,0]=1-W[:,1];L=[tube(p,np.interp(t,[0,.15,.6,1],[.016,.030,.026,.006]),col,J,W,12,'hair',.6)]
    if ribbon_col is not None:
        for s in(-1,1):q=np.linspace(0,1,8);L.append(ribbon(np.c_[s*(.010+.030*q),b[1]+.055-.21*q,b[2]+.030-.075*np.sin(q*2.0)],np.interp(q,[0,1],[.005,.009]),[h1,h2],ribbon_col,'hair'))
    return L
