"""不开浏览器看动作：look.py <人物> <动作> <出图.png> [t,t,…] [道具,道具…]  每个 t 一行，四个机位（正、左前、右前、俯）。CPU 画，不占渲染名额。
顺手量手和琴有没有穿：打印手上的点扎进琴身多深。"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json,struct,io; from body import *; import anims; from PIL import Image
from anims import V,nrm
from scipy.spatial.transform import Rotation as Ro
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/assets/models')
CT_={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def glb(fn):
    b=open(fn,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); d=b[28+n:]
    def acc(i,raw=False):
        a=j['accessors'][i]; v=j['bufferViews'][a.get('bufferView',0)]; dt=np.dtype(CT_[a['componentType']]); k=NC[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0) or dt.itemsize*k
        x=np.zeros((a['count'],k)) if 'bufferView' not in a else np.ndarray((a['count'],k),dt,d,o,(st,dt.itemsize)).astype(float)
        if a.get('sparse'):
            s=a['sparse']; q=j['bufferViews'][s['indices']['bufferView']]; ix=np.frombuffer(d,CT_[s['indices']['componentType']],s['count'],q.get('byteOffset',0)); q=j['bufferViews'][s['values']['bufferView']]; x[ix]=np.frombuffer(d,dt,s['count']*k,q.get('byteOffset',0)).reshape(-1,k)
        return x/np.iinfo(dt).max if a.get('normalized') and not raw else x
    return j,acc,d
def load(i):
    j,acc,d=glb(f'{OUT}/{i}.glb'); L=[]
    for m in j['meshes']:
        for p in m['primitives']:
            A=p['attributes']; o=dict(P=acc(A['POSITION']),F=acc(p['indices']).astype(int).reshape(-1,3),C=acc(A['COLOR_0'])[:,:3] if 'COLOR_0' in A else 1.); o['C']=o['C']*np.ones((len(o['P']),3))
            t=j['materials'][p['material']].get('pbrMetallicRoughness',{}).get('baseColorTexture') if 'material' in p else None
            if t and 'TEXCOORD_0' in A:
                v=j['bufferViews'][j['images'][j['textures'][t['index']]['source']]['bufferView']]; im=np.asarray(Image.open(io.BytesIO(d[v.get('byteOffset',0):][:v['byteLength']])).convert('RGB'))/255.; uv=acc(A['TEXCOORD_0']); o['uv']=uv; o['im']=im
            if 'JOINTS_0' in A: sk=j['skins'][0]; o['J']=acc(A['JOINTS_0']).astype(int); o['W']=acc(A['WEIGHTS_0']); o['names']=[j['nodes'][k]['name'] for k in sk['joints']]
            if 'targets' in p: o['M']=[acc(q['POSITION']) for q in p['targets']]
            L.append(o)
    return L
def pose(cl,i):
    """烘好的一帧 → 各骨的世界旋转、位置、缩放"""
    G={};X={};Sc={}; pos0={b:JP[b]-(JP[q] if q else 0) for b,q,_ in SKEL}
    for b,q,_ in SKEL:
        r=Ro.from_quat(cl['rot'][b][i]).as_matrix(); l=cl['pos'][b][i] if b in cl['pos'] else pos0[b]; s=cl['scl'][b][i] if b in cl['scl'] else np.ones(3)
        if q: M=G[q]; G[b]=M@r@np.diag(s); X[b]=X[q]+M@l
        else: G[b]=r@np.diag(s); X[b]=np.asarray(l,float)
    return G,X
def skin(o,G,X,lid):
    P=o['P'].copy()
    if 'M' in o: P+=o['M'][0]*np.clip(lid[0]*10,0,1)+(o['M'][1]*np.clip(lid[1]*10,0,1) if len(o['M'])>1 else 0)
    Q=np.zeros_like(P)
    for k,b in enumerate(o['names']):
        w=(o['W']*(o['J']==k)).sum(1); ix=w>0
        if ix.any(): Q[ix]+=w[ix,None]*((P[ix]-JP[b])@G[b].T+X[b])
    return Q
def draw(L,view,c,h,N=420,rng=np.random.default_rng(1)):
    """密撒点的 z 缓冲"""
    f=nrm(V(*view)); r=nrm(np.cross(V(0,1,0),f)) if abs(f[1])<.95 else V(1,0,0); u=np.cross(f,r); Z=np.full(N*N,-9.); I=np.tile(np.array([233,226,211.]),(N*N,1)); px=h/N; sun=nrm(V(.4,.8,.6))
    for o in L:
        A,B_,C_=(o['Q'][o['F'][:,k]] for k in range(3)); n=np.cross(B_-A,C_-A); ar=np.linalg.norm(n,axis=1)/2; k=np.clip((ar/(px*px)*3.5).astype(int)+3,3,4000); t=np.repeat(np.arange(len(ar)),k); a,b=rng.random(len(t)),rng.random(len(t)); sw=a+b>1; a[sw],b[sw]=1-a[sw],1-b[sw]; w=np.stack([1-a-b,a,b],1); F=o['F'][t]
        p=sum(o['Q'][F[:,q]]*w[:,q:q+1] for q in range(3)); col=sum(o['C'][F[:,q]]*w[:,q:q+1] for q in range(3)); col=np.clip(col,0,1)**(1/2.2)
        if 'im' in o: uv=sum(o['uv'][F[:,q]]*w[:,q:q+1] for q in range(3)); H_,W_=o['im'].shape[:2]; col=col*o['im'][np.clip((uv[:,1]*H_).astype(int),0,H_-1),np.clip((uv[:,0]*W_).astype(int),0,W_-1)]
        nn=nrm(n)[t]; nn=nn*np.sign((nn@f))[:,None]; col=col*(.55+.5*np.clip(nn@sun,0,1))[:,None]; q=p-c; x=((q@r)/px+N/2).astype(int); y=(N/2-(q@u)/px).astype(int); z=q@f; ok=(x>=0)&(x<N)&(y>=0)&(y<N); i=y[ok]*N+x[ok]; z=z[ok]; cc=col[ok]*255; s=np.argsort(z); i,z,cc=i[s],z[s],cc[s]; m=z>Z[i]; Z[i[m]]=z[m]; I[i[m]]=cc[m]
    e=Z.reshape(N,N); ed=(np.abs(np.diff(e,axis=0,prepend=e[:1]))>.03)|(np.abs(np.diff(e,axis=1,prepend=e[:,:1]))>.03); I=I.reshape(N,N,3); I[ed]*=.45; return I.astype('u1')
def lute_depth(q):
    """琴的坐标里一点扎进去多深（米，正 = 在里头）"""
    import props; return -props.pipa_sdf(q)
if __name__=='__main__':
    who,cn,fn=sys.argv[1:4]; ts=[float(x) for x in (sys.argv[4] if len(sys.argv)>4 else '0').split(',')]; pr=[x for x in (sys.argv[5] if len(sys.argv)>5 else '').split(',') if x]
    f,d=anims.C[cn]; cl=anims.bake(f,d,cn not in anims.ONCE); n=len(cl['t'])-1; L=load(who); import props; at=props.attach(); rows=[]
    lids=np.asarray(cl['pos']['lids'])-(JP['lids']-JP['head']); worst=[0,0,None]
    hands={(q,sd):(o['W']*(o['J']==o['names'].index(f'hand_{sd}'))).sum(1)>.5 for q,o in enumerate(L) for sd in 'LR'}
    sub=lambda o,ix:{**{k:o[k][ix] for k in 'PJW'},'names':o['names']}; HV={k:sub(L[k[0]],ix) for k,ix in hands.items()}
    for i in range(n+1):
        G,X=pose(cl,i)
        if 'pipa' in pr:
            a=at['pipa']['default']; R=G['chest']@Ro.from_quat(a['quat']).as_matrix(); c=X['chest']+G['chest']@V(*a['pos'])
            for (q,sd),o in HV.items(): k='LR'.index(sd); worst[k]=max(worst[k],lute_depth((skin(o,G,X,lids[i])-c)@R).max())
        for t in ts:
            if i==int(round(t*n))%(n+1):
                P=[]
                for o in L: o['Q']=skin(o,G,X,lids[i])
                for q in pr:
                    a=at[q].get(cn) or at[q]['default']; R=G[a['bone']]@Ro.from_quat(a['quat']).as_matrix(); c=X[a['bone']]+G[a['bone']]@V(*a['pos'])
                    for o in load('prop_'+q): o['Q']=o['P']@R.T+c; P.append(o)
                rows.append(np.hstack([draw(L+P,v,V(.03,float(os.environ.get('Y',.50)),.10),float(os.environ.get('H',1.0))) for v in ((0,.12,1),(.75,.15,.7),(-.75,.15,.7),(.05,1,.45))]))
    if pr: print(cn,who,'左手扎进琴 %.1f 毫米，右手 %.1f 毫米'%(worst[0]*1000,worst[1]*1000))
    Image.fromarray(np.vstack(rows)).save(fn)
