"""长袍重裁：python robe.py 入.glb 出.glb [--top 腰带下沿，米] [--seg 72] [--rows 18] [--px 1024x448] [--dbg 图.png]
图转立体来的袍子，前摆中间常裹进去一道深缝，走起来像阔腿裤；里外夹着好几层布，下摆一圈碎边；权重是就近借的，一片布听好几根骨头。
这里把腰带以下的布整片裁掉，照原来的外轮廓重新围一圈：
  1 从中轴往外一圈圈量半径，拟一张光滑的面，浅褶留着，深缝、鼓出来的挂件不算；2 颜色从原贴图烤过来，缝里的按两边补；
  3 权重按方位和高低重写（前后左右四条衣摆骨两两渐变，近腰归胯），跟 tools/characters/body.py 的 wbody 同一套；4 坐、跪的形变从原来的布上借过来抹匀。
另外 --hands 旧模型.glb：手换成第一版那双有五根手指的，肤色照原来的手。
靴子、小腿、挂在外头的葫芦和布袋原样留着。骨架、动作、别的贴图都不动。从原始的 glb 跑，别叠着跑两遍。"""
import sys,os,json,struct,io,argparse
import numpy as np
from PIL import Image
import cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../characters')
from core import GLB,nrm,L,ss
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter,gaussian_filter1d,distance_transform_edt
a=argparse.ArgumentParser();a.add_argument('src');a.add_argument('out');a.add_argument('--top',type=float);a.add_argument('--seg',type=int,default=72);a.add_argument('--rows',type=int,default=18);a.add_argument('--px',default='1024x448');a.add_argument('--dbg');a.add_argument('--hands',help='换上这个旧模型的手');a.add_argument('--handk',type=float,default=1.1);a.add_argument('--nohem',action='store_true',help='只换手，不动袍子');a=a.parse_args()
d=open(a.src,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);B=d[28+n:]
T={5120:'i1',5121:'u1',5122:'i2',5123:'u2',5125:'u4',5126:'f4'};K={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def view(v,dt,k,c,off=0):
    q=j['bufferViews'][v];s=q.get('byteStride',0) or k*np.dtype(dt).itemsize;o=q.get('byteOffset',0)+off;w=k*np.dtype(dt).itemsize;R=np.frombuffer(B,'u1',(c-1)*s+w,o);return R[(np.arange(c)[:,None]*s+np.arange(w)[None])].copy().view('<'+dt).reshape(c,k)
def acc(i):
    A=j['accessors'][i];dt=T[A['componentType']];k=K[A['type']];x=(view(A['bufferView'],dt,k,A['count'],A.get('byteOffset',0)) if 'bufferView' in A else np.zeros((A['count'],k))).astype(float)
    if 'sparse' in A:
        s=A['sparse'];ix=view(s['indices']['bufferView'],T[s['indices']['componentType']],1,s['count'])[:,0].astype(int);x[ix]=view(s['values']['bufferView'],dt,k,s['count'])
    if A.get('normalized'):x/={'i1':127,'u1':255,'i2':32767,'u2':65535}[dt]
    return x
pr=j['meshes'][0]['primitives'][0];at=pr['attributes'];V,N,U=acc(at['POSITION']),acc(at['NORMAL']),acc(at['TEXCOORD_0']);F=acc(pr['indices']).reshape(-1,3).astype(int);M=[acc(t['POSITION']) for t in pr.get('targets',[])]
Jn=j['skins'][0]['joints'];nm=[j['nodes'][i]['name'] for i in Jn];bi={q:i for i,q in enumerate(nm)};ibm=acc(j['skins'][0]['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);P={q:np.linalg.inv(ibm[i])[:3,3] for i,q in enumerate(nm)}
W=np.zeros((len(V),len(nm)));np.add.at(W,(np.repeat(np.arange(len(V)),4),acc(at['JOINTS_0']).astype(int).ravel()),acc(at['WEIGHTS_0']).ravel())
g=lambda *p:W[:,[i for i,q in enumerate(nm) if q.startswith(p)]].sum(1)
bv=j['bufferViews'][j['images'][0]['bufferView']];o=bv.get('byteOffset',0);I=np.asarray(Image.open(io.BytesIO(B[o:o+bv['byteLength']])).convert('RGB')).astype(float)/255;TH,TW,_=I.shape
def save(V2,N2,U2,W2,F2,M2,tex):
    nn=len(V2)
    G=GLB();o=G.j
    for k_ in('extensionsUsed','extensionsRequired','nodes','scenes','scene','samplers','textures','materials'):
        if k_ in j:o[k_]=j[k_]
    sk=dict(j['skins'][0]);sk['inverseBindMatrices']=G.acc(ibm.transpose(0,2,1).reshape(-1,16),'f4','MAT4');o['skins']=[sk]
    kk=np.argsort(-W2,1)[:,:4];ww=np.take_along_axis(W2,kk,1);ww/=ww.sum(1,keepdims=True);q=np.round(ww*255).astype(int);q[:,0]+=255-q.sum(1);kk=np.where(q>0,kk,0)
    att={'POSITION':G.acc(V2,'f4','VEC3',target=34962,mm=True),'NORMAL':G.acc(np.round(N2*127),'i1','VEC3',True,34962),'TEXCOORD_0':G.acc(np.round(U2.clip(0,1)*65535),'u2','VEC2',True,34962),'JOINTS_0':G.acc(kk,'u1','VEC4',target=34962),'WEIGHTS_0':G.acc(q,'u1','VEC4',True,34962)}
    bio=io.BytesIO();Image.fromarray((tex.clip(0,1)*255+.5).astype('u1')).save(bio,'JPEG',quality=91,subsampling=0);im=dict(j['images'][0]);im.update(mimeType='image/jpeg',bufferView=G.view(bio.getvalue()));o['images']=[im]
    fn=lambda v_:nrm(np.stack([np.bincount(F2.ravel(),np.repeat(np.cross(v_[F2[:,1]]-v_[F2[:,0]],v_[F2[:,2]]-v_[F2[:,0]])[:,i],3),nn) for i in range(3)],1)+1e-12);f0=fn(V2);tg=[]
    for dp in M2:
        ix=np.where(L(dp)>.0015)[0];ix=ix if len(ix) else np.array([0]);dn=(fn(V2+dp)-f0)[ix].clip(-1,1);vi=G.view(ix.astype('<u2').tobytes());t_={}
        for k_,a_,ct,nl in(('POSITION',dp[ix].astype('<f4'),5126,0),('NORMAL',np.round(dn*32767).astype('<i2'),5122,1)):
            Q={'componentType':ct,'count':nn,'type':'VEC3','sparse':{'count':len(ix),'indices':{'bufferView':vi,'componentType':5123},'values':{'bufferView':G.view(a_.tobytes())}}}
            if nl:Q['normalized']=True
            else:Q['min']=np.minimum(dp.min(0),0).tolist();Q['max']=np.maximum(dp.max(0),0).tolist()
            o['accessors'].append(Q);t_[k_]=len(o['accessors'])-1
        tg.append(t_)
    ms=json.loads(json.dumps(j['meshes']));p_=ms[0]['primitives'][0];p_['attributes']=att;p_['indices']=G.acc(F2.reshape(-1),'u2','SCALAR',target=34963);
    if tg:p_['targets']=tg
    o['meshes']=ms;print('面',len(F2),'点',nn,G.save(a.out)//1024,'KB')
# ---------- 手：立体里的手是一团，换成第一版刻好的那双，骨头对骨头接上 ----------
def graft(f):
    global V,N,U,W,M,F,I,TH
    d2=open(f,'rb').read();n2=struct.unpack('<I',d2[12:16])[0];keep_=(j,B);globals().update(j=json.loads(d2[20:20+n2]),B=d2[28+n2:]);p2=j['meshes'][0]['primitives'][0];a2=p2['attributes'];v2,m2=acc(a2['POSITION']),acc(a2['NORMAL']);f2=acc(p2['indices']).reshape(-1,3).astype(int);w2=np.zeros((len(v2),len(nm)));nb=[j['nodes'][i]['name'] for i in j['skins'][0]['joints']];col=acc(a2['COLOR_0'])[:,:3];ji,jw=acc(a2['JOINTS_0']).astype(int),acc(a2['WEIGHTS_0']);ib2=acc(j['skins'][0]['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
    for c in range(4):
        for q in range(len(nb)):
            if nb[q] in bi:w2[:,bi[nb[q]]]+=jw[:,c]*(ji[:,c]==q)
    import scipy.sparse as sp;ad=sp.coo_matrix((np.ones(len(f2)*2),(f2[:,[0,1]].ravel(),f2[:,[1,2]].ravel())),(len(v2),)*2);_,lb=sp.csgraph.connected_components(ad,directed=False);P2={q:np.linalg.inv(ib2[i]) for i,q in enumerate(nb)};globals().update(j=keep_[0],B=keep_[1])
    # 袖口的浅里子不是手，拿脸色比一比
    px=lambda u:I[(u[:,1]*TH).astype(int).clip(0,TH-1),(u[:,0]*TW).astype(int).clip(0,TW-1)]*255
    cc=px(U[F].mean(1));r_,g_,b_=cc.T;skin=(r_>95)&(r_>g_*1.06)&(g_>b_)&(r_-b_>22);C3=V[F].mean(1);hd=skin&(W[F][...,bi['head']].mean(1)>.9)&(N[F][...,2].mean(1)>.5);fc=np.median(cc[hd],0);ch=lambda q:q/np.maximum(q.sum(-1,keepdims=True),1);skin&=L(ch(cc)-ch(fc))<.045;print('脸色',fc.astype(int));rm=np.zeros(len(F),bool);add=[]
    for s_ in 'LR':
        h,e=bi['hand_'+s_],bi['forearm_'+s_];X=np.linalg.inv(ibm[h]);Y=P2['hand_'+s_];w=w2[:,h]+w2[:,e];sel=[c for c in np.unique(lb[w2[:,h]>.9]) if w[lb==c].min()>.98 and 200<(lb==c).sum()<1500 and (lb[f2[:,0]]==c).sum()>300];assert sel,'模板里没找到手'
        c=min(sel,key=lambda c:L(v2[(lb==c)&(w2[:,h]>.9)].mean(0)-Y[:3,3]));q=np.where(lb==c)[0];A=X[:3,:3]@Y[:3,:3].T;v=(v2[q]-Y[:3,3])*a.handk@A.T+X[:3,3];ax=nrm(X[:3,3]-P['forearm_'+s_]);t=(C3-X[:3,3])@ax;hw=W[F][...,h].mean(1);ra=L(C3-X[:3,3]-np.outer(t,ax));dn=cKDTree(v).query(C3)[0]
        q_=(hw>.6)&(t>.05)&skin&(ra<.1);tip=C3[q_].mean(0) if q_.sum()>8 else X[:3,3]+ax*.1;a2_=nrm(tip-X[:3,3]);t2=(C3-X[:3,3])@a2_;ra=L(C3-X[:3,3]-np.outer(t2,a2_));old=(hw>.35)&(t2>0)&(skin|((t2>.05)&(ra<.05)))&(ra<.042+.03*ss(.02,.07,t2));k_=old&skin;tone=np.median(cc[k_],0)/255 if k_.sum()>20 else np.array([.86,.68,.56]);rm|=old;mp=np.full(len(v2),-1);mp[q]=np.arange(len(q));fs=mp[f2[lb[f2[:,0]]==c]];print('手',s_,'拆',old.sum(),'接',len(fs),'肤色',(tone*255).astype(int));lu=col[q].mean(1);lu=(lu/np.median(lu)).clip(.45,1.25);add.append((v,m2[q]@A.T,lu,w2[q],fs,tone))
    Fk=F[~rm];_,wi=np.unique(np.round(V,4),axis=0,return_inverse=True);wi=wi.ravel();fw=wi[Fk];_,lb=sp.csgraph.connected_components(sp.coo_matrix((np.ones(len(Fk)*2),(fw[:,[0,1]].ravel(),fw[:,[1,2]].ravel())),(wi.max()+1,)*2),directed=False);ct=np.bincount(lb[fw[:,0]]);hh=(W[Fk][...,bi['hand_L']]+W[Fk][...,bi['hand_R']]).mean(1)>.2;rm[np.where(~rm)[0][hh&(ct[lb[fw[:,0]]]<20)]]=1   # 拆剩的碎片
    st=np.zeros((16,TW,3));u_=np.linspace(.4,1.3,TW)[:,None];st[:8]=add[0][5]*u_**np.array([.85,1,1.1]);st[8:]=add[1][5]*u_**np.array([.85,1,1.1]);T2=TH+16;U=U*[1,TH/T2];F=F[~rm]
    for n_,(v,mm,lu,w,fs,_) in enumerate(add):
        F=np.r_[F,fs+len(V)];V=np.r_[V,v];N=np.r_[N,nrm(mm)];W=np.r_[W,w];U=np.r_[U,np.c_[(lu-.4)/.9,np.full(len(v),(TH+4+8*n_)/T2)]];M=[np.r_[m,np.zeros((len(v),3))] for m in M]
    I=np.r_[I,st.clip(0,1)];TH=T2
if a.hands:graft(a.hands)
if a.nohem:save(V,N,U,W,F,M,I);sys.exit()
# ---------- 哪些是布 ----------
top=a.top or P['hips'][1]+.03;leg,arm=g('foot','toe','shin')>.5,g('upperarm','forearm','hand','sleeve')
fl=leg[F].sum(1)>1;fa=arm[F].mean(1)>.25;cl=~fl&~fa;y0=V[F[cl]][...,1].min(1)
hem=np.quantile(V[F[cl]].reshape(-1,3)[g('skirt')[F[cl]].ravel()>.4][:,1],.03);cl&=V[F][...,1].min(1)>hem-.05
# 腰线上平剪一刀，跨在线上的三角形只留上半截
def clip():
    global V,N,U,W,M,F,leg,arm,cl
    y=V[:,1]-top;st=np.where(cl&(y[F].min(1)<0)&(y[F].max(1)>0))[0];add=[];new=[];mk={}
    def cut(p,q):
        k=(min(p,q),max(p,q))
        if k not in mk:mk[k]=len(V)+len(add);add.append((p,q,y[p]/(y[p]-y[q])))
        return mk[k]
    lo_=[]
    for f in F[st]:
        for sgn,L_ in((1,new),(-1,lo_)):
            pl=[]
            for e in range(3):
                p,q=f[e],f[(e+1)%3]
                if y[p]*sgn>=0:pl.append(p)
                if y[p]*y[q]<0:pl.append(cut(p,q))
            for k in range(1,len(pl)-1):L_.append([pl[0],pl[k],pl[k+1]])
    if not add:return
    p,q,t=[np.array(c) for c in zip(*add)];ip=lambda A:np.r_[A,A[p]+(A[q]-A[p])*t[:,None]];V,N,U,W=ip(V),nrm(ip(N)),ip(U),ip(W);M=[ip(m) for m in M];m_=np.ones(len(F),bool);m_[st]=0
    F=np.r_[F[m_],np.array(new),np.array(lo_)];cl=np.r_[cl[m_],np.ones(len(new)+len(lo_),bool)]
clip();g=lambda *p:W[:,[i for i,q in enumerate(nm) if q.startswith(p)]].sum(1);leg,arm=(g('foot','toe','shin')>.5)|(V[:,1]<hem-.04),g('upperarm','forearm','hand','sleeve');fl=leg[F].sum(1)>1
cl&=~fl;low=cl&(V[F][...,1].max(1)<top+1e-6);print(a.src,'面',len(F),'布',low.sum(),'下摆 %.3f 腰 %.3f'%(hem,top))
mid=(V[F[low]].reshape(-1,3).min(0)+V[F[low]].reshape(-1,3).max(0))/2;cx,cz=0.,mid[2]
# ---------- 一圈圈量半径 ----------
def ring(y,th,Fs):   # 每个方位最靠外的一层：半径、贴图坐标
    q=V[Fs];s=q[...,1]-y;hit=(s.min(1)<0)&(s.max(1)>=0);Fs,q,s=Fs[hit],q[hit],s[hit];r=np.full(len(th),np.nan);uv=np.zeros((len(th),2));fi=np.full(len(th),-1)
    if not len(Fs):return r,uv,fi
    A,Bp,UA,UB=[],[],[],[]
    for e in range(3):
        f=(e+1)%3;c=(s[:,e]<0)!=(s[:,f]<0);t=np.where(c,s[:,e]/np.where(c,s[:,e]-s[:,f],1),0)[:,None];A.append((c,q[:,e]+(q[:,f]-q[:,e])*t,U[Fs[:,e]]+(U[Fs[:,f]]-U[Fs[:,e]])*t))
    C=np.stack([c for c,_,_ in A],1);Q=np.stack([p for _,p,_ in A],1);UU=np.stack([u for _,_,u in A],1);o=np.argsort(~C,1,kind='stable')[:,:2];ii=np.arange(len(Fs))[:,None];Q,UU=Q[ii,o][...,[0,2]]-[cx,cz],UU[ii,o]
    D=np.stack([np.sin(th),np.cos(th)],1);e=Q[:,1]-Q[:,0]   # 射线 r·D = Q0 + t·e
    den=D[:,None,0]*e[None,:,1]-D[:,None,1]*e[None,:,0];den=np.where(np.abs(den)<1e-12,1e-12,den);rr=(Q[None,:,0,0]*e[None,:,1]-Q[None,:,0,1]*e[None,:,0])/den;t=(Q[None,:,0,0]*D[:,None,1]-Q[None,:,0,1]*D[:,None,0])/den;ok=(t>=-1e-6)&(t<=1+1e-6)&(rr>0);rr=np.where(ok,rr,-1);k=rr.argmax(1);m=np.arange(len(th));r=np.where(rr[m,k]>0,rr[m,k],np.nan);uv=UU[k,0]+(UU[k,1]-UU[k,0])*np.clip(t[m,k],0,1)[:,None];return r,uv,np.where(rr[m,k]>0,k,-1)
NT,NY=256,72;th=np.arange(NT)/NT*2*np.pi-np.pi;ys=np.linspace(hem-.02,top+.02,NY);allc=F[cl];R0=np.stack([ring(y,th,allc)[0] for y in ys])
# ---------- 拟一张光滑的面：高低三次、方位八阶，离得远的（深缝、挂件）不算数 ----------
u=np.linspace(-1,1,NY);By=np.stack([u**k for k in range(4)],1);ba=lambda t:np.stack([np.ones_like(t)]+[f(k*t) for k in range(1,9) for f in(np.sin,np.cos)],-1);Bt=ba(th);X=(By[:,None,:,None]*Bt[None,:,None,:]).reshape(NY*NT,-1);ok=np.isfinite(R0).ravel();yv=np.nan_to_num(R0).ravel();w=ok*1.;lam=np.eye(X.shape[1])*.5
hull=np.nanmax(R0,0)
for it in range(14):
    c=np.linalg.solve(X.T@(X*w[:,None])+lam*1e-2,X.T@(w*yv));f=X@c;e=yv-f;s=.02 if it>4 else .05;w=ok/(1+(e/s)**2)**2*np.where(e<0,.35,1)   # 凹进去的更不可信
S=f.reshape(NY,NT);e=np.where(np.isfinite(R0),R0-S,0);fold=gaussian_filter(e*np.exp(-(e/.014)**2),(2,1.6),mode=('nearest','wrap'))
Rs=S+fold;print('半径 %.3f–%.3f'%(Rs.min(),Rs.max()),'深缝 %.0f%% 外挂 %.0f%%'%((e<-.02).mean()*100,(e>.02).mean()*100))
def rad(y,t):
    fy=np.clip((y-ys[0])/(ys[-1]-ys[0])*(NY-1),0,NY-1.001);ft=((t+np.pi)/(2*np.pi)%1)*NT;i,k=fy.astype(int),ft.astype(int);p,q=fy-i,ft-k;k1=(k+1)%NT;k%=NT;return (Rs[i,k]*(1-p)+Rs[i+1,k]*p)*(1-q)+(Rs[i,k1]*(1-p)+Rs[i+1,k1]*p)*q
# 鼓在外头的挂件留着（成片的、鼓出两厘米以上的）
Cc=V[F].mean(1);ex=np.hypot(Cc[:,0]-cx,Cc[:,2]-cz)-rad(Cc[:,1],np.arctan2(Cc[:,0]-cx,Cc[:,2]-cz));out=low&(ex>.007);import scipy.sparse as sp
_,wi=np.unique(np.round(V,4),axis=0,return_inverse=True);wi=wi.ravel();Fo=np.where(out)[0];keep=np.zeros(len(F),bool)
if len(Fo):
    G=sp.coo_matrix((np.ones(len(Fo)*3),(np.repeat(np.arange(len(Fo)),3),wi[F[Fo]].ravel())),(len(Fo),wi.max()+1)).tocsr();nc,lb=sp.csgraph.connected_components(G@G.T)
    for c in range(nc):
        q=Fo[lb==c]
        if len(q)>=12 and ex[q].max()>.022 and V[F[q]][...,1].min()>hem+.12:keep[q]=1
if keep.any():d_=cKDTree(Cc[keep]).query(Cc)[0];keep|=low&(d_<.03)&(ex>-.025)   # 贴着布的那一侧也带上，免得敞着口
print('留挂件',keep.sum())
# ---------- 新的一圈布 ----------
sg,rw=a.seg,a.rows;t=np.arange(sg+1)/sg*2*np.pi-np.pi+1e-9   # 接缝在背后正中
lo=np.array([np.nanmin(np.where(np.isfinite(R0[:,k]),ys,9)) for k in range(NT)]);lo=np.clip(lo,hem-.012,hem+.02);lo=gaussian_filter1d(lo,10,mode='wrap');hy=np.interp(t,np.r_[th,np.pi],np.r_[lo,lo[0]])
k=np.linspace(0,1,rw)**.9;yy=(top+.022)*(1-k)[:,None]+hy[None]*k[:,None];tt=np.broadcast_to(t,yy.shape);r=rad(yy,tt)
Ro=np.where(np.isfinite(R0),R0,9);old=np.minimum(gaussian_filter1d(Ro[-1],2,mode='wrap'),Ro[-1]);io_=np.interp(t,np.r_[th,np.pi],np.r_[old,old[0]]);tk=ss(top-.05,top+.012,yy);r=r-tk*np.maximum(.006,r-(io_[None]-.005)).clip(0,.05)
yy=np.r_[yy,yy[-1:]+.005];tt=np.r_[tt,tt[-1:]];r=np.r_[r,r[-1:]-.012]   # 下摆折进去一道边
nV=np.stack([cx+r*np.sin(tt),yy,cz+r*np.cos(tt)],-1);nr=rw+1
gu=np.gradient(nV,axis=0);gt=(np.roll(nV[:,:-1],-1,1)-np.roll(nV[:,:-1],1,1));gt=np.concatenate([gt,gt[:,:1]],1);nN=nrm(np.cross(gu,gt));nN*=np.sign((nN*np.stack([np.sin(tt),0*tt,np.cos(tt)],-1)).sum(-1,keepdims=True)+1e-9);nN[-1]=nN[-2]
q=np.arange(nr*(sg+1)).reshape(nr,sg+1);A_,B_,C_,D_=q[:-1,:-1],q[:-1,1:],q[1:,:-1],q[1:,1:];nF=np.concatenate([np.stack([A_,C_,B_],-1).reshape(-1,3),np.stack([B_,C_,D_],-1).reshape(-1,3)]);v_=nV.reshape(-1,3);fnm=np.cross(v_[nF[:,1]]-v_[nF[:,0]],v_[nF[:,2]]-v_[nF[:,0]]);
if (fnm*nN.reshape(-1,3)[nF[:,0]]).sum(1).mean()<0:nF=nF[:,::-1]
# ---------- 颜色 ----------
pw,ph=map(int,a.px.split('x'));pt=(np.arange(pw)+.5)/pw*2*np.pi-np.pi;src=F[cl&~keep];patch=np.zeros((ph,pw,3));bad=np.zeros((ph,pw),bool)
sa_=arm[src].max(1)
for i in range(ph):
    kk=(i+.5)/ph;yt=(top+.022)*(1-kk)+np.interp(pt,t,hy).mean()*kk;rr,uv,fi=ring(yt,pt,src);q_=V[src][...,1]-yt;sa=sa_[(q_.min(1)<0)&(q_.max(1)>=0)];x,y=(uv[:,0]*TW-.5).clip(0,TW-1.01),(uv[:,1]*TH-.5).clip(0,TH-1.01);x0,yi=x.astype(int),y.astype(int);fx,fy=(x-x0)[:,None],(y-yi)[:,None];patch[i]=(I[yi,x0]*(1-fx)+I[yi,x0+1]*fx)*(1-fy)+(I[yi+1,x0]*(1-fx)+I[yi+1,x0+1]*fx)*fy;bad[i]=~np.isfinite(rr)|(np.abs(np.nan_to_num(rr)-rad(np.full(pw,yt),pt)-.0)>.016)|((fi>=0)&(sa[fi]>.04))
# 挂件和手在画上盖过的地方：影子大小的一圈里，颜色跟布差得远的都算
def foot(Fs,w):
    m=np.zeros((ph,pw),np.uint8);q=V[Fs];x=((np.arctan2(q[...,0]-cx,q[...,2]-cz)+np.pi)/(2*np.pi)*pw);y=(top+.022-q[...,1])/(top+.022-hem)*ph
    for a_,b_ in zip(x,y):
        if np.ptp(a_)<pw/3:cv2.fillConvexPoly(m,np.stack([a_,b_],1).round().astype(np.int32),1)
    return cv2.dilate(m,np.ones((w,w)))>0
lab=cv2.cvtColor(patch.astype(np.float32),cv2.COLOR_RGB2LAB);far=~foot(np.r_[F[keep&(ex>.007)],F[arm[F].mean(1)>.25]],91);base=np.array([np.median(lab[max(0,i-40):i+40][far[max(0,i-40):i+40]],0) if far[max(0,i-40):i+40].sum()>50 else np.median(lab[far],0) for i in range(ph)])[:,None]
odd=(np.abs(lab-base)*[.35,1,1]).max(-1)>8;far[:70]=0;bad|=(odd&~far)|foot(F[keep&(ex>.007)],9);bad=cv2.dilate(bad.astype(np.uint8),np.ones((9,15)))>0;P3=np.concatenate([patch]*3,1);b3=np.concatenate([bad]*3,1)
wd=(~b3).astype(float);num=np.zeros_like(P3);den=np.zeros(b3.shape)
for sx in(6,18,50,140):g_=lambda q:cv2.GaussianBlur(q,(0,0),sx,sigmaY=4);z=10.**-(np.log2(sx)*2);num+=g_(P3*wd[...,None])*z;den+=g_(wd)*z
P3=np.where(b3[...,None],num/np.maximum(den,1e-30)[...,None],P3);e3=cv2.GaussianBlur(b3.astype(np.float32),(0,0),3)[...,None];P3=P3*(1-e3)+cv2.GaussianBlur(P3,(0,0),3)*e3;patch=P3[:,pw:2*pw];print('补色 %.0f%%'%(bad.mean()*100))
nU=np.stack([((tt+np.pi)/(2*np.pi)).clip(0,1),np.r_[np.linspace(0,1,rw)**.9,[1]][:,None]*np.ones(sg+1)],-1);pad=4;tex=np.ones((TH+ph+2*pad,TW,3))*.5;tex[:TH]=I;s=TW/pw
if TW!=pw:patch=cv2.resize(patch,(TW,round(ph*s)),interpolation=cv2.INTER_AREA);ph=patch.shape[0];tex=tex[:TH+ph+2*pad]
tex[TH+pad:TH+pad+ph]=patch;tex[TH:TH+pad]=patch[:1];tex[TH+pad+ph:]=patch[-1:];HH=tex.shape[0];nU=np.stack([(nU[...,0]*(TW-1)+.5)/TW,(TH+pad+.5+nU[...,1]*(ph-1))/HH],-1);U=U*[1,TH/HH]
# ---------- 权重 ----------
def wt(p):
    yk=.46+(p[:,1]-P['skirt2_F'][1])*.41/(P['skirt_F'][1]-P['skirt2_F'][1]);th=np.arctan2(p[:,0]-cx,p[:,2]-cz);s1=ss(.90,.70,yk);s2=ss(.60,.36,yk)*s1;o=np.zeros((len(p),len(nm)));c,s=np.cos(th),np.sin(th)
    f,b=np.maximum(c,0)**2,np.maximum(-c,0)**2;x=(f+b)*.13   # 正中也让左右各搭一点，前摆不至于只听一根骨头、独自翘起来
    for d_,w in dict(F=f*.74,B=b*.74,L=np.maximum(s,0)**2+x,R=np.maximum(-s,0)**2+x).items():o[:,bi['skirt_'+d_]]=w*(s1-s2);o[:,bi['skirt2_'+d_]]=w*s2
    o[:,bi['hips']]=1-s1;return o
nv=nV.reshape(-1,3);nW=wt(nv);cv=np.unique(F[low]);cv=cv[arm[cv]<.1]
kd,ki=cKDTree(V[cv]).query(nv,16);kw=1/(kd+.012)**2;kw/=kw.sum(1,keepdims=True);nM=[]
for m in M:
    q=(m[cv][ki]*kw[...,None]).sum(1).reshape(nr,sg+1,3);q=np.concatenate([gaussian_filter(q[:,:-1],(1.2,2,0),mode=('nearest','wrap','nearest')),],1);q=np.concatenate([q,q[:,:1]],1);nM.append(q.reshape(-1,3))
# 跨在腰线上的旧布，权重跟新布接上；挂件整件跟胯和近处的布走
st=np.unique(F[cl&~low&(V[F][...,1].min(1)<top)]);st=st[(V[st,1]<top+.01)&(arm[st]<.1)&~leg[st]];W[st]=wt(V[st])
if keep.any():
    kv=np.unique(F[keep])
    W[kv]=wt(np.c_[V[kv][:,:2],V[kv][:,2:]])
# ---------- 拼起来、导出 ----------
# 鞋和小腿只听自己那条腿：借来的衣摆、另一条腿的份额并过来；左右两只粘在一起的三角形剪开
lv=np.unique(F[fl]);lv=lv[arm[lv]<.1]
for s_,z_ in(('L',1),('R',-1)):
    q=lv[np.sign(V[lv,0])==z_];o_='R' if s_=='L' else 'L';w_=W[q];ft=[bi[f'{b}_{s_}'] for b in('foot','toe') if f'{b}_{s_}' in bi];of=[bi[f'{b}_{o_}'] for b in('foot','toe') if f'{b}_{o_}' in bi];w_[:,ft]+=w_[:,of];tot=w_[:,ft].sum(1);fs=np.maximum(tot,ss(.13,.06,V[q,1])*.9);w2=np.zeros_like(w_);w2[:,ft]=w_[:,ft]*np.where(tot>1e-3,fs/np.maximum(tot,1e-3),0)[:,None];w2[:,bi['foot_'+s_]]+=np.where(tot>1e-3,0,fs);w2[:,bi['shin_'+s_]]=1-w2.sum(1);W[q]=w2
drop=low&~keep;pip=[]
for s_ in 'LR':
    f0_,k0=P['foot_'+s_],P['shin_'+s_];ax=lambda y,f0_=f0_,k0=k0:f0_+(k0-f0_)*((y-f0_[1])/(k0[1]-f0_[1]))[:,None];lf=np.where(fl&(np.sign(V[F].mean(1)[:,0])==np.sign(f0_[0])))[0];C3=V[F[lf]];cc=C3.mean(1);q=C3-ax(C3[...,1].ravel()).reshape(C3.shape);dd=np.hypot(q[...,0],q[...,2]).max(1);drop[lf[(np.sign(C3[...,0])!=np.sign(f0_[0])).any(1)]]=1;yb=C3[...,1].max(1)
    ring_=(yb>hem-.09)&(yb<hem-.02);rb=np.quantile(dd[ring_],.8) if ring_.sum()>8 else .08;rb=float(np.clip(rb,.06,.10));bad_=((yb>hem-.05)&(dd>rb*1.12))|(yb>hem+.10);drop[lf[bad_]]=1;ok_=lf[(~bad_)&(yb>hem-.09)&(yb<hem+.02)];pip.append((s_,rb,U[F[ok_]].reshape(-1,2) if len(ok_) else U[:1],ax));print('靴筒',s_,'粗 %.3f 剪 %d'%(rb,bad_.sum()))
Fk=F[~drop];us,inv=np.unique(Fk,return_inverse=True);Fk=inv.reshape(-1,3);n0=len(us)
V2=np.r_[V[us],nv];N2=np.r_[N[us],nN.reshape(-1,3)];U2=np.r_[U[us],nU.reshape(-1,2)];W2=np.r_[W[us],nW];F2=np.r_[Fk,nF+n0];M2=[np.r_[m[us],q] for m,q in zip(M,nM)]
for s_,rb,uu,ax in pip:   # 裤管：从靴筒里往上接一小截收口，脚抬高时看进去不是空的；再长，盘腿坐时膝盖会从袍子边上露出来
    yk=np.array([hem-.06,hem+.02,hem+.09]);rk=np.array([rb*.86,rb*.78,rb*.6]);t_=np.arange(11)/10*2*np.pi;Yg,Tg=np.meshgrid(yk,t_,indexing='ij');c_=ax(Yg.ravel());rr=np.repeat(rk,11);pv=c_+np.c_[np.sin(Tg.ravel())*rr,np.zeros(33),np.cos(Tg.ravel())*rr];pv[:,1]=Yg.ravel()
    lum=np.array([tex[int(v*HH)%HH,int(u*TW)%TW].mean() for u,v in uu]);uc=uu[np.argsort(lum)[len(lum)//3]];b0=len(V2);q=np.arange(33).reshape(3,11)+b0;A_,B_,C_,D_=q[:-1,:-1],q[:-1,1:],q[1:,:-1],q[1:,1:];pf=np.concatenate([np.stack([A_,B_,C_],-1).reshape(-1,3),np.stack([B_,D_,C_],-1).reshape(-1,3)])
    w_=np.zeros((33,len(nm)));w_[:,bi['shin_'+s_]]=1;V2=np.r_[V2,pv];N2=np.r_[N2,np.c_[np.sin(Tg.ravel()),np.zeros(33),np.cos(Tg.ravel())]];U2=np.r_[U2,np.tile(uc,(33,1))];W2=np.r_[W2,w_];F2=np.r_[F2,pf];M2=[np.r_[m,np.zeros((33,3))] for m in M2]
nn=len(V2);assert nn<65535
save(V2,N2,U2,W2,F2,M2,tex)
if a.dbg:Image.fromarray((np.r_[patch,np.repeat(cv2.resize(bad.astype(np.uint8),(TW,60))[...,None],3,2)]*255).clip(0,255).astype('u1')).save(a.dbg)
