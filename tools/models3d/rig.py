"""立体 → 能动的人：python rig.py 名字 立体.npz 正.png 背.png 模板.glb 输出.glb [--fit fit.json] [--tris 15000] [--tex 1024] [--dbg 图.png]
立体由 image_to_3d.py 得来，任何 A 字站姿、脸朝 +z 的网格也行。骨架、动作、坐姿衣摆都沿用模板（tools/characters 做的旧模型）：
  1 去碎片、减面、展 uv；2 色点烤成贴图，正背两面再用原画对准后覆上去；3 在新身体上找肩肘腕髋膝踝，把旧骨架搬过来；
  4 旧模型先按新骨架摆好，新顶点就近借它的权重和衣摆形变；5 导出，骨名、静止朝向与旧模型一致，87 个动作直接可用。
fit.json 可按名字改关节：{"libai_old":{"shoulder":[.1,.80],"neck":.845,"hip":.5}}（都是身高的比例）"""
import sys,os,json,struct,io,argparse
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../characters')
from core import GLB,nrm,L
from scipy.spatial import cKDTree
import trimesh,cv2
a=argparse.ArgumentParser();[a.add_argument(k) for k in('name','npz','front','back','tpl','out')];a.add_argument('--fit');a.add_argument('--tris',type=int,default=15000);a.add_argument('--tex',type=int,default=1024);a.add_argument('--dbg');a.add_argument('--scale',type=float);a=a.parse_args()
FIT=(json.load(open(a.fit)) if a.fit else {}).get(a.name,{})
# ---------- 读模板 ----------
def glb(p):
    d=open(p,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);B=d[28+n:]
    T={5120:'i1',5121:'u1',5122:'i2',5123:'u2',5125:'u4',5126:'f4'};K={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
    def view(v,dt,k,n,off=0):
        q=j['bufferViews'][v];s=q.get('byteStride',0) or k*np.dtype(dt).itemsize;o=q.get('byteOffset',0)+off;return np.stack([np.frombuffer(B,'<'+dt,k,o+i*s) for i in range(n)]) if n else np.zeros((0,k))
    def acc(i):
        A=j['accessors'][i];dt=T[A['componentType']];k=K[A['type']];x=(view(A['bufferView'],dt,k,A['count'],A.get('byteOffset',0)) if 'bufferView' in A else np.zeros((A['count'],k))).astype(float)
        if 'sparse' in A:
            s=A['sparse'];ix=view(s['indices']['bufferView'],T[s['indices']['componentType']],1,s['count'],s['indices'].get('byteOffset',0))[:,0].astype(int);x[ix]=view(s['values']['bufferView'],dt,k,s['count'],s['values'].get('byteOffset',0))
        if A.get('normalized'):x/={'i1':127,'u1':255,'i2':32767,'u2':65535}[dt]
        return x
    return j,acc
j,acc=glb(a.tpl);J=j['skins'][0]['joints'];names=[j['nodes'][i]['name'] for i in J];par={c:i for i,n in enumerate(j['nodes']) for c in n.get('children',[])}
def world(i):
    p=np.array(j['nodes'][i].get('translation',[0,0,0]),float);q=par.get(i);return p+world(q) if q in J else p
P0={n:world(i) for n,i in zip(names,J)};PAR={n:(j['nodes'][par[i]]['name'] if par[i] in J else None) for n,i in zip(names,J)}
pr=j['meshes'][0]['primitives'][0];tv=acc(pr['attributes']['POSITION']);tn=acc(pr['attributes']['NORMAL']);tj=acc(pr['attributes']['JOINTS_0']).astype(int);tw=acc(pr['attributes']['WEIGHTS_0']);TW=np.zeros((len(tv),len(names)))
for k in range(4):np.add.at(TW,(np.arange(len(tv)),tj[:,k]),tw[:,k])
TM=[acc(t['POSITION']) for t in pr.get('targets',[])];H=tv[:,1].max();root=next(n for n in j['nodes'] if n.get('children') and J[0] in n['children']);rs=a.scale or root.get('scale',[1])[0]
# ---------- 新网格 ----------
d=np.load(a.npz);v=d['v'].astype(float);G=lambda q:np.stack([q[:,0],q[:,2],-q[:,1]],1);v=G(v);m=trimesh.Trimesh(v,d['f'],process=False);m.merge_vertices()
cc=trimesh.graph.connected_component_labels(m.face_adjacency,node_count=len(m.faces));n=np.bincount(cc);m.update_faces(n[cc]>=max(200,.01*len(m.faces)));m.remove_unreferenced_vertices()
gp=G(d['gp'].astype(float));gcol,go,gs=d['gc'],d['go'],d['gs'].max(1)
lo,hi=m.vertices.min(0),m.vertices.max(0);k=H/(hi[1]-lo[1]);feet=m.vertices[:,1]<lo[1]+.05*(hi[1]-lo[1]);c0=np.array([(lo[0]+hi[0])/2,lo[1],0]);body=np.abs(m.vertices[:,1]-(lo[1]+.62*(hi[1]-lo[1])))<.02;c0[2]=np.median(m.vertices[body,2])
TF=lambda q:(q-c0)*k;m.vertices=TF(m.vertices);gp=TF(gp)
# 头两侧伸出来的细刺（簪尾、发丝）收回轮廓里
q_=np.array(m.vertices)
for y0 in np.arange(.8,1,.012)*H:
    o=(q_[:,1]>=y0)&(q_[:,1]<y0+.012*H)
    if o.sum()>40:u=np.abs(q_[o,0]);l=np.quantile(u,.95)*1.05;q_[o,0]=np.sign(q_[o,0])*np.where(u>l,l+(u-l)*.06,u)
m.vertices=q_
gs=gs*k;hv=np.array(m.vertices);hn=np.array(m.vertex_normals)
import fast_simplification
sv,sf=fast_simplification.simplify(hv.astype(np.float32),np.array(m.faces),target_reduction=max(0,1-a.tris/len(m.faces)),agg=5);sm=trimesh.Trimesh(sv,sf,process=True);sm.update_faces(sm.nondegenerate_faces());V=np.array(sm.vertices);F=np.array(sm.faces);print('面',len(m.faces),'→',len(F),'点',len(V))
_,ix=cKDTree(hv).query(V,4);N=nrm(hn[ix].mean(1))
# ---------- 找关节 ----------
x,y,z=hv.T;Y=lambda r:r*H
def near(p,r):q=hv[np.linalg.norm(hv[:,:2]-p[:2],axis=1)<r];return float((q[:,2].min()+q[:,2].max())/2) if len(q) else 0.
P={};S={'L':1,'R':-1};shx,shy=FIT.get('shoulder',[.098,None])
if shy is None:
    q=y[(np.abs(np.abs(x)-.105*H)<.006*H)];shy=q.max()/H-.036
neck=FIT.get('neck',shy+.03);hip=FIT.get('hip',P0['thigh_L'][1]/H);R={n:np.eye(3) for n in names}
def rotto(u,w):
    u,w=u/L(u),w/L(w);c=np.cross(u,w);s=L(c);d_=u@w
    if s<1e-6:return np.eye(3)
    K=np.array([[0,-c[2],c[1]],[c[2],0,-c[0]],[-c[1],c[0],0]]);return np.eye(3)+K+K@K*((1-d_)/s**2)
P['hips']=np.array([0,Y(hip)+(P0['hips']-P0['thigh_L'])[1]*1.,0]);sk=(Y(neck)-P['hips'][1])/(P0['neck']-P0['hips'])[1]
for n in('spine','chest','neck'):P[n]=P['hips']+(P0[n]-P0['hips'])*[1,sk,.6]
P['head']=np.array([0,P['neck'][1]+.05*H*FIT.get('headup',1),near([0,Y(neck)+.05*H],.02*H)-.01*H]);
for n in('lids','beard','hair','hair2'):P[n]=P['head']+(P0[n]-P0['head'])*FIT.get('headk',.86)
for s,q in S.items():
    side=(x*q>.12*H)&(y>.28*H)&(y<Y(shy));arm=(x*q>FIT.get('armx',.19)*H)&(y>.28*H)&(y<Y(shy));arm=arm if arm.sum()>50 else side;tip=np.median(hv[arm][y[arm]<y[arm].min()+.014*H],0);tip=np.array(FIT[f'tip_{s}']+[tip[2]/H])*H if f'tip_{s}' in FIT else tip;sh=np.array([q*shx*H,Y(shy),0]);sh[2]=near([sh[0]*1.25,sh[1]-.03*H],.02*H)
    la,lf,lh=[L(P0[f'{b}_L']-P0[f'{c}_L']) for b,c in(('forearm','upperarm'),('hand','forearm'))]+[.155];tot=la+lf+lh;el=sh+(tip-sh)*la/tot;wr=sh+(tip-sh)*(la+lf)/tot;el[2]=FIT.get('elbow_z',near(el,.03*H)/H)*H;wr[2]=near(wr,.02*H)
    P[f'upperarm_{s}'],P[f'forearm_{s}'],P[f'hand_{s}']=sh,el,wr;R[f'upperarm_{s}']=rotto(P0[f'forearm_{s}']-P0[f'upperarm_{s}'],el-sh);r=rotto(P0[f'hand_{s}']-P0[f'forearm_{s}'],wr-el);R[f'forearm_{s}']=R[f'hand_{s}']=R[f'sleeve_{s}']=r;P[f'sleeve_{s}']=el+(wr-el)*.76
    fq=hv[(y<.035*H)&(x*q>.004*H)];fx=np.median(fq[:,0]);hz=fq[:,2].min();th=np.array([q*P0['thigh_L'][0],Y(hip),0]);an=np.array([fx,P0['foot_L'][1]/1.,hz+.05*H]);kn=th+(an-th)*.497;kn[2]+=.008
    P[f'thigh_{s}'],P[f'shin_{s}'],P[f'foot_{s}']=th,kn,an;R[f'thigh_{s}']=rotto(P0[f'shin_{s}']-P0[f'thigh_{s}'],kn-th);R[f'shin_{s}']=rotto(P0[f'foot_{s}']-P0[f'shin_{s}'],an-kn)
for n in names:
    if n.startswith('skirt'):P[n]=P['hips']+(P0[n]-P0['hips'])*[1,hip*H/P0['thigh_L'][1],1]
    P.setdefault(n,P0[n])
print('肩',round(shy,3),'颈',round(neck,3),'手',[np.round(P[f'hand_{s}']/H,3).tolist() for s in S],'脚',[np.round(P[f'foot_{s}']/H,3).tolist() for s in S])
# ---------- 权重 ----------
A=np.stack([R[n] for n in names]);p0=np.stack([P0[n] for n in names]);p1=np.stack([P[n] for n in names]);pose=lambda q:np.einsum('vb,vbi->vi',TW,np.einsum('bij,vbj->vbi',A,q[:,None]-p0[None])+p1[None])
tv1=pose(tv);tn1=nrm(np.einsum('vb,bij,vj->vi',TW,A,tn));TM1=[pose(tv+q)-tv1 for q in TM]
# 四肢、躯干的粗细先对上：按高度分段把模板横向缩放到新身体的宽窄（只为就近找点，不改骨架）
key=lambda q,nn:np.c_[q,nn*.07];dist,ix=cKDTree(key(tv1,tn1)).query(key(V,N),10);w=1/(dist+.012)**3;w/=w.sum(1,keepdims=True);W=np.einsum('vk,vkb->vb',w,TW[ix]);bi={n:i for i,n in enumerate(names)}
# 身子、鞋、下摆不许借到胳膊和袖子的权重（旧模型袖子垂得低，容易认错）
ab=[bi[n] for n in names if n.startswith(('upperarm','forearm','hand','sleeve'))]
def seg(q,a_,b_):u=b_-a_;t_=np.clip((q-a_)@u/(u@u),0,1);return np.linalg.norm(q-a_-t_[:,None]*u,axis=1)
da=np.min([np.minimum(seg(V,P[f'upperarm_{s_}'],P[f'forearm_{s_}']),seg(V,P[f'forearm_{s_}'],P[f'hand_{s_}']+(P[f'hand_{s_}']-P[f'forearm_{s_}'])*.7)) for s_ in S],0);no=(da>FIT.get('armr',.105)*H)|((np.abs(V[:,0])<.13*H)&(V[:,1]<.62*H))
kp=np.where(TW[:,ab].sum(1)<.25)[0];d2,i2=cKDTree(key(tv1[kp],tn1[kp])).query(key(V[no],N[no]),10);w2=1/(d2+.012)**3;w2/=w2.sum(1,keepdims=True);Wn=np.einsum('vk,vkb->vb',w2,TW[kp][i2]);Wn[:,ab]=0;W[no]=Wn;ix[no]=kp[i2];w[no]=w2
# 头以上全跟头；眼皮不动网格
up=np.clip((V[:,1]-P['head'][1]-.01*H)/(.035*H),0,1)*(np.abs(V[:,0])<.12*H);W*=(1-up)[:,None];hb=np.c_[[0]*len(V)];W[:,bi['head']]+=up+W[:,bi['lids']];W[:,bi['lids']]=0
E_=np.array(sm.edges_unique);import scipy.sparse as sp
adj=sp.coo_matrix((np.ones(len(E_)*2),(np.r_[E_[:,0],E_[:,1]],np.r_[E_[:,1],E_[:,0]])),(len(V),)*2).tocsr();dg=np.maximum(np.asarray(adj.sum(1)).ravel(),1);sm_=lambda q,n:[q:=.5*q+.5*(adj@q)/dg[:,None] for _ in range(n)][-1]
W=sm_(W,FIT.get('smooth',5));W/=W.sum(1,keepdims=True)
M=[sm_(np.einsum('vk,vki->vi',w,q[ix]),8) for q in TM1]
# ---------- uv 与贴图 ----------
import xatlas
at=xatlas.Atlas();at.add_mesh(V.astype(np.float32),F.astype(np.uint32),N.astype(np.float32));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=3.;po=xatlas.PackOptions();po.resolution=a.tex;po.padding=4;po.bilinear=True;at.generate(co,po);vm,F2,UV=at[0];V2,N2,W2,M2=V[vm],N[vm],W[vm],[q[vm] for q in M];F2=F2.astype(int);T=a.tex;print('uv 后点',len(V2),'图块',at.chart_count,'占用 %.2f'%at.utilization)
px=UV*T;pos=np.zeros((T,T,3),np.float32);nor=np.zeros((T,T,3),np.float32);got=np.zeros((T,T),bool)
for t in F2:
    q=px[t];x0,y0=np.floor(q.min(0)-1).astype(int).clip(0,T-1);x1,y1=np.ceil(q.max(0)+1).astype(int).clip(0,T-1);X,Y_=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);A_,B_,C_=q;D=(B_[0]-A_[0])*(C_[1]-A_[1])-(C_[0]-A_[0])*(B_[1]-A_[1])
    if abs(D)<1e-9:continue
    b=((X-A_[0])*(C_[1]-A_[1])-(C_[0]-A_[0])*(Y_-A_[1]))/D;c=((B_[0]-A_[0])*(Y_-A_[1])-(X-A_[0])*(B_[1]-A_[1]))/D;o=1-b-c;e=.6/max(1,np.sqrt(abs(D)));k_=(b>-e)&(c>-e)&(o>-e)
    if not k_.any():continue
    bb=np.stack([o,b,c],-1)[k_];pos[y0:y1+1,x0:x1+1][k_]=bb@V2[t];nor[y0:y1+1,x0:x1+1][k_]=bb@N2[t];got[y0:y1+1,x0:x1+1][k_]=1
tp=pos[got];tn_=nrm(nor[got]);ok=go>.15;tr=cKDTree(gp[ok]);dd,ii=tr.query(tp,16,workers=-1);sg=np.maximum(gs[ok][ii],.004*k*.5);ww=go[ok][ii]*np.exp(-.5*(dd/(sg*1.6))**2)+1e-6/(dd+1e-4);col=np.einsum('nk,nkc->nc',ww/ww.sum(1,keepdims=True),gcol[ok][ii]).clip(0,1)
# 原画覆上去：正交对准外框，再用光流收掉几个像素的错位
def view(sgn,colr,S_=1000):   # 从正（+z）或背（-z）看：返回 图、深度
    s=S_*.94/H;q=np.array(m.vertices);sx=lambda p:(S_/2+sgn*p[:,0]*s);sy=lambda p:(S_*.97-p[:,1]*s);z_=np.full((S_,S_),-9.,np.float32);im=np.ones((S_,S_,3),np.float32);X=sx(tp).astype(int).clip(0,S_-1);Y_=sy(tp).astype(int).clip(0,S_-1);zz=tp[:,2]*sgn;o=np.argsort(zz)
    fp,fi=trimesh.sample.sample_surface(m,900000,seed=1);a1=sx(fp).astype(int).clip(0,S_-1);a2=sy(fp).astype(int).clip(0,S_-1);o2=np.argsort(fp[:,2]*sgn);z_[a2[o2],a1[o2]]=fp[o2,2]*sgn;z_=cv2.dilate(z_,np.ones((3,3)));_,q=cKDTree(tp).query(fp[o2],1,workers=-1);im[a2[o2],a1[o2]]=colr[q];return im,z_,sx,sy
def pick(q,X,Y,smooth):
    if not smooth:return q[np.round(Y).astype(int).clip(0,q.shape[0]-1),np.round(X).astype(int).clip(0,q.shape[1]-1)]
    from scipy.ndimage import map_coordinates as mc
    c=np.stack([Y,X]);return mc(q,c,order=1,mode='nearest') if q.ndim==2 else np.stack([mc(q[...,i],c,order=1,mode='nearest') for i in range(q.shape[2])],1)
src=np.zeros_like(col);wt=np.zeros(len(col));dbg=[]
for sgn,pth in((1,a.front),(-1,a.back)):
    if pth=='-':continue
    im,zb,sx,sy=view(sgn,col);I=Image.open(pth).convert('RGBA');kz=min(1,1080/I.height);I=np.array(I.resize((round(I.width*kz),round(I.height*kz)),Image.LANCZOS))/255.;al=I[...,3]>.5;ys,xs=np.where(al);sil=zb>-8;y2,x2=np.where(sil);mp=lambda u,s0,s1,d0,d1:((u-s0)/(s1-s0)*(d1-d0)+d0).astype(np.float32);gy,gx=np.mgrid[0:1000,0:1000].astype(np.float32);B=cv2.remap(I.astype(np.float32),mp(gx,x2.min(),x2.max(),xs.min(),xs.max()),mp(gy,y2.min(),y2.max(),ys.min(),ys.max()),cv2.INTER_LINEAR);B3=B[...,:3]*B[...,3:]+1-B[...,3:]
    g8=lambda q:cv2.cvtColor((q.clip(0,1)*255).astype(np.uint8),cv2.COLOR_RGB2GRAY);fl=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);fl.setFinestScale(1);f=fl.calc(g8(cv2.GaussianBlur(im,(0,0),1.5)),g8(cv2.GaussianBlur(B3,(0,0),1.5)),None);f=cv2.GaussianBlur(f,(0,0),7);mg=np.linalg.norm(f,axis=-1,keepdims=True);f*=np.minimum(1,22/np.maximum(mg,1e-3));C=cv2.remap(B,gx+f[...,0],gy+f[...,1],cv2.INTER_LINEAR);ca=cv2.erode(C[...,3],np.ones((5,5)))
    X=sx(tp).astype(np.float32);Yp=sy(tp).astype(np.float32);rm=lambda q,md:pick(q,X,Yp,md);cs=rm(C[...,:3],1);as_=rm(ca,1);zz=rm(zb,0);vis=np.clip(1-(zz-tp[:,2]*sgn-.012)/.012,0,1);wn=np.clip((tn_[:,2]*sgn-.28)/.35,0,1);q=vis*wn*np.clip((as_-.6)/.35,0,1)
    # 先把色点那层的整体色调往原画上靠
    s_=q>.6;
    if s_.sum()>500:g_=cs[s_].mean(0)/np.maximum(col[s_].mean(0),.02);dbg+=[im,B3,C[...,:3]*C[...,3:]+1-C[...,3:]];print('色偏',np.round(g_,2))
    src+=cs*q[:,None];wt+=q
if wt.sum():
    s_=wt>.6;g_=(src[s_]/wt[s_][:,None]).mean(0)/np.maximum(col[s_].mean(0),.02);col=(col*g_).clip(0,1);kk=np.clip(wt,0,1)[:,None];col=col*(1-kk)+src/np.maximum(wt,1e-6)[:,None]*kk
# 手比脸红、比脸暗的，往脸色上靠
face=(np.linalg.norm(tp-(P['head']+[0,.055*H,.05*H]),axis=1)<.035*H)&(tn_[:,2]>.6);fc=np.median(col[face],0) if face.sum()>200 else np.array([.88,.7,.57])
for s_ in S:
    c_=P[f'hand_{s_}'];e_=P[f'forearm_{s_}'];u=(c_-e_)/L(c_-e_);t_=(tp-c_)@u;hd=(t_>-.02*H)&(np.linalg.norm(tp-c_-np.outer(t_,u),axis=1)<.06*H);r_,g_,b_=col.T;sk_=hd&(r_>g_*1.12)&(g_>b_*1.02)&(r_>.18)
    if sk_.sum()>50:lum=col[sk_].mean(1,keepdims=True);md=np.median(lum);col[sk_]=(fc*(lum/md)**.6*.6+col[sk_]*(fc.mean()/md)*.4).clip(0,1)
col=(col*FIT.get('gain',1)).clip(0,1)   # 在场景里显暗的衣料提一提
if 'plain' in FIT:   # [下,上]：这段身高里发白的窄条（开衩露的里子）按衣料补回
    y0_,y1_=FIT['plain'];z_=(tp[:,1]>y0_*H)&(tp[:,1]<y1_*H)&(np.min([np.linalg.norm(tp-P[f'hand_{q}']-.045*H*(P[f'hand_{q}']-P[f'forearm_{q}'])/L(P[f'hand_{q}']-P[f'forearm_{q}']),axis=1) for q in S],0)>.062*H);mx_=col.max(1);w_=z_&(mx_>.68)&((mx_-col.min(1))/np.maximum(mx_,.01)<.2)
    q_=np.where(z_)[0];d_,n_=cKDTree(tp[w_]).query(tp[q_],workers=-1);b_=np.zeros(len(tp),bool);b_[q_[d_<.007*H]]=1;f_=q_[(d_>.011*H)&(d_<.05*H)];_,k_=cKDTree(tp[f_]).query(tp[b_],24,workers=-1);col[b_]=np.median(col[f_][k_],1);print('补衣料',w_.sum(),b_.sum())
tex=np.zeros((T,T,3));tex[got]=col
from scipy.ndimage import distance_transform_edt
i_=distance_transform_edt(~got,return_distances=False,return_indices=True);tex=tex[i_[0],i_[1]]
# ---------- 导出 ----------
g=GLB();o=g.j;o['extensionsUsed']=['KHR_mesh_quantization'];o['extensionsRequired']=['KHR_mesh_quantization'];ro=g.node(name=a.name,children=[]);o['scenes'][0]['nodes']=[ro]
if rs!=1:o['nodes'][ro]['scale']=[rs]*3
# 静止朝向保持为零：子关节的位移用“旧方向 × 新长度”，新旧朝向之差进逆绑定矩阵
loc={};bn={}
for n in names:
    p=PAR[n];loc[n]=P[n] if p is None else R[p].T@(P[n]-P[p]);bn[n]=g.node(name=n,translation=[round(float(q),5) for q in loc[n]]);o['nodes'][bn[p] if p else ro].setdefault('children',[]).append(bn[n])
ib=np.tile(np.eye(4),(len(names),1,1))
for i,n in enumerate(names):ib[i,:3,:3]=R[n].T;ib[i,:3,3]=-R[n].T@P[n]
o['skins']=[{'joints':[bn[n] for n in names],'inverseBindMatrices':g.acc(ib.transpose(0,2,1).reshape(-1,16),'f4','MAT4'),'skeleton':bn[names[0]]}]
kk=np.argsort(-W2,1)[:,:4];ww=np.take_along_axis(W2,kk,1);ww/=ww.sum(1,keepdims=True);q=np.round(ww*255).astype(int);q[:,0]+=255-q.sum(1);kk=np.where(q>0,kk,0);nv=len(V2)
att={'POSITION':g.acc(V2,'f4','VEC3',target=34962,mm=True),'NORMAL':g.acc(np.round(N2*127),'i1','VEC3',True,34962),'TEXCOORD_0':g.acc(np.round(UV.clip(0,1)*65535),'u2','VEC2',True,34962),'JOINTS_0':g.acc(kk,'u1','VEC4',target=34962),'WEIGHTS_0':g.acc(q,'u1','VEC4',True,34962)}
bio=io.BytesIO();Image.fromarray((tex.clip(0,1)*255+.5).astype('u1')).save(bio,'JPEG',quality=90,subsampling=0)
o['images']=[{'mimeType':'image/jpeg','bufferView':g.view(bio.getvalue()),'name':a.name+'_atlas'}];o['samplers']=[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}];o['textures']=[{'source':0,'sampler':0}];o['materials']=[{'name':a.name+'_mat','pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.88,'baseColorTexture':{'index':0}},'doubleSided':True}]
pm={'attributes':att,'indices':g.acc(F2.reshape(-1),'u2','SCALAR',target=34963),'material':0};o['meshes']=[{'name':a.name,'primitives':[pm]}]
fn=lambda v_:nrm(np.stack([np.bincount(F2.ravel(),np.repeat(np.cross(v_[F2[:,1]]-v_[F2[:,0]],v_[F2[:,2]]-v_[F2[:,0]])[:,i],3),nv) for i in range(3)],1));f0=fn(V2);tg=[]
for dp in M2:
    ix=np.where(L(dp)>.0015)[0];dn=(fn(V2+dp)-f0)[ix].clip(-1,1);t={}
    if not len(ix):ix=np.array([0]);dn=np.zeros((1,3))
    vi=g.view(ix.astype('<u2').tobytes())
    for k_,a_,ct,nm in(('POSITION',dp[ix].astype('<f4'),5126,0),('NORMAL',np.round(dn*32767).astype('<i2'),5122,1)):
        Q={'componentType':ct,'count':nv,'type':'VEC3','sparse':{'count':len(ix),'indices':{'bufferView':vi,'componentType':5123},'values':{'bufferView':g.view(a_.tobytes())}}}
        if nm:Q['normalized']=True
        else:Q['min']=np.minimum(dp.min(0),0).tolist();Q['max']=np.maximum(dp.max(0),0).tolist()
        o['accessors'].append(Q);t[k_]=len(o['accessors'])-1
    tg.append(t)
if tg:pm['targets']=tg;o['meshes'][0]['weights']=[0]*len(tg);o['meshes'][0]['extras']={'targetNames':['sit','kneel']}
mn=g.node(name=a.name+'_mesh',mesh=0,skin=0);o['nodes'][ro]['children'].append(mn);assert nv<65535;print(a.out,g.save(a.out)//1024,'KB')
if a.dbg:
    f=dbg[0].copy();s=1000*.94/H
    for n in names:
        if n.startswith(('skirt','hair','lids','beard')):continue
        p=P[n];cv2.circle(f,(int(500+p[0]*s),int(970-p[1]*s)),7,(1,.1,.1),2)
        if PAR[n]:r=P[PAR[n]];cv2.line(f,(int(500+p[0]*s),int(970-p[1]*s)),(int(500+r[0]*s),int(970-r[1]*s)),(.1,.3,1),2)
    Image.fromarray((np.hstack([f]+dbg).clip(0,1)*255).astype(np.uint8)).resize((400*(len(dbg)+1),400),Image.LANCZOS).save(a.dbg);Image.fromarray((tex.clip(0,1)*255).astype(np.uint8)).save(a.dbg.replace('.png','_tex.png'))
