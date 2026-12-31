"""收进来的模型上的小修补，adopt.py 之前跑：python touchup.py <输入目录> <输出目录>
STRAND：脸两侧悬空的硬发条（六条一组，和头不相连），整块删掉。
PATCH：贴图上的脏斑，圈出来用周围的肤色补平（坐标是 512×640 贴图上的椭圆：中心 x,y，半径 x,y）。"""
import sys,json,struct,io;from pathlib import Path
import numpy as np;from PIL import Image,ImageFilter;import cv2
sys.path.insert(0,str(Path(__file__).resolve().parent));import adopt
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
STRAND=['huji','libai_coat','libai_old','tourist_f','ym_he']
_TEMPLE=[(110,212,32,88),(414,206,34,88)]
PATCH={'libai_old':[(216,218,20,14),(292,218,20,14)],'boatman':[(256,336,46,15)],'qt_ji3':[(324,273,36,28)],'monk':_TEMPLE,'fq_master':_TEMPLE}
def write(f,j,B):
    while len(B)%4:B+=b'\0'
    j['buffers'][0]['byteLength']=len(B);s=json.dumps(j,ensure_ascii=False,separators=(',',':')).encode();s+=b' '*(-len(s)%4);Path(f).write_bytes(struct.pack('<III',0x46546C67,2,28+len(s)+len(B))+struct.pack('<II',len(s),0x4E4F534A)+s+struct.pack('<II',len(B),0x004E4942)+bytes(B))
def view(j,B,raw):
    while len(B)%4:B+=b'\0'
    j['bufferViews'].append(dict(buffer=0,byteOffset=len(B),byteLength=len(raw)));B+=raw;return len(j['bufferViews'])-1
def strands(j,B,acc):
    n=0
    for m in j['meshes']:
        p=m['primitives'][0];P=acc(p['attributes']['POSITION']);F=acc(p['indices']).astype(int).reshape(-1,3);u=np.unique(P.round(5),axis=0,return_inverse=True)[1].ravel();G=u[F];k=u.max()+1
        l=connected_components(coo_matrix((np.ones(len(G)*2),(np.r_[G[:,0],G[:,1]],np.r_[G[:,1],G[:,2]])),(k,k)),directed=False)[1][G[:,0]];keep=np.ones(len(F),bool)
        for q in np.unique(l):
            f=l==q
            if f.sum()!=150:continue
            V=P[F[f].ravel()];lo,hi=V.min(0),V.max(0)
            if hi[1]-lo[1]>.1 and min(abs(lo[0]),abs(hi[0]))>.06 and hi[0]-lo[0]<.03 and lo[2]>.03:keep[f]=False;n+=1
        if not keep.all():
            a=j['accessors'][p['indices']];t=adopt.TY[a['componentType']];q=F[keep].astype(t);a.update(bufferView=view(j,B,q.tobytes()),byteOffset=0,count=int(q.size));a.pop('min',None);a.pop('max',None)
    return n
def mouth(j,B,acc):
    """张嘴时，口腔那一片（66 点，6 行 11 列）会沉到下唇面里去，露出半截没张开的嘴皮。逐点往前挪到唇面前 .7 毫米：半张、全张、边笑边说都量。"""
    m=next(m for m in j['meshes'] if 'Speak' in m.get('extras',{}).get('targetNames',[]));p=m['primitives'][0];N=m['extras']['targetNames'];A=p['attributes'];P=acc(A['POSITION']);U=acc(A['TEXCOORD_0']);F=acc(p['indices']).astype(int).reshape(-1,3);T={n:acc(t['POSITION']).copy() for n,t in zip(N,p['targets'])}
    o=np.flatnonzero((P[:,2]>.05)&(U.max(1)<.03)&(abs(T['Speak']).max(1)>1e-5));O=np.zeros(len(P),bool);O[o]=True;c=P[o].mean(0)
    u=np.unique(P.round(5),axis=0,return_inverse=True)[1].ravel();g=u[F];K=u.max()+1;l=connected_components(coo_matrix((np.ones(len(g)*2),(np.r_[g[:,0],g[:,1]],np.r_[g[:,1],g[:,2]])),(K,K)),directed=False)[1][g[:,0]]
    mv=(T['Speak'][F][:,:,1].min(1)<-.002)&~O[F].any(1);face=np.bincount(l[mv]).argmax()   # 说话时跟着动的最大一块 = 脸皮（胡子是另外的块）
    q=P[F].mean(1);G=F[(l==face)&(abs(q[:,0]-c[0])<.045)&(abs(q[:,1]-c[1])<.035)&(q[:,2]>.05)&~O[F].any(1)]
    cols=np.unique(P[o,0].round(4));gap=np.diff(cols).mean()
    def need(state):   # 口腔片每个点（和它左右上下半格）前面的唇面有多高
        Q=P+sum(w*T[k] for k,w in state.items());a,b,d=(Q[G[:,i]] for i in range(3));e=np.cross(b-a,d-a);k=e[:,2]>1e-9;a,b,d,e=a[k],b[k],d[k],e[k];out=np.full(len(o),-9.)
        for dx in(-.5,-.25,0,.25,.5):
            for dy in(-.0012,0,.0012):
                x=Q[o,0]+dx*gap;y=Q[o,1]+dy;w0=((b[:,0]-x[:,None])*(d[:,1]-y[:,None])-(d[:,0]-x[:,None])*(b[:,1]-y[:,None]))/e[:,2];w1=((d[:,0]-x[:,None])*(a[:,1]-y[:,None])-(a[:,0]-x[:,None])*(d[:,1]-y[:,None]))/e[:,2];w2=1-w0-w1;z=np.where((w0>=0)&(w1>=0)&(w2>=0),w0*a[:,2]+w1*b[:,2]+w2*d[:,2],-9.);out=np.maximum(out,z.max(1))
        return out+.0007-Q[o,2]
    lift=np.zeros(len(o))
    for sp in(.4,.7,1.):
        for sm in(0,.6):lift=np.maximum(lift,np.clip(need(dict(Speak=sp,Smile=sm)),0,.012)/sp)
    x=P[o,0].round(4);r=np.zeros(len(o))
    for k in range(len(o)):   # 相邻的点一起挪，不出尖
        n=(abs(P[o,0]-P[o[k],0])<gap*1.4)&(abs((P+T['Speak'])[o,1]-(P+T['Speak'])[o[k],1])<.0035);r[k]=max(lift[k],lift[n].mean())
    t=T['Speak'].astype('f4');t[o,2]+=r;a=dict(bufferView=view(j,B,t.tobytes()),byteOffset=0,componentType=5126,count=len(t),type='VEC3',min=t.min(0).tolist(),max=t.max(0).tolist());j['accessors'].append(a);p['targets'][N.index('Speak')]['POSITION']=len(j['accessors'])-1
    return r.max()*1000,r
def patch(j,B,spots):
    im=j['images'][0];v=j['bufferViews'][im['bufferView']];x=np.asarray(Image.open(io.BytesIO(bytes(B[v.get('byteOffset',0):][:v['byteLength']]))).convert('RGB'));h,w=x.shape[:2];Y,X=np.mgrid[:h,:w];M=np.zeros((h,w),np.uint8)
    for cx,cy,rx,ry in spots:M[((X-cx)/rx)**2+((Y-cy)/ry)**2<1]=255
    y=cv2.inpaint(x,M,9,cv2.INPAINT_TELEA).astype(float);s=cv2.GaussianBlur(y,(0,0),7);a=cv2.GaussianBlur(cv2.dilate(M,np.ones((3,3))).astype(float)/255,(0,0),3)[...,None];y=np.where(M[...,None]>0,s,y);z=x*(1-a)+y*a
    b=io.BytesIO();Image.fromarray(z.clip(0,255).astype(np.uint8)).save(b,'JPEG',quality=90,subsampling=0);im['bufferView']=view(j,B,b.getvalue());return z
if __name__=='__main__':
    I,O=map(Path,sys.argv[1:3]);O.mkdir(exist_ok=True)
    for f in sorted(I.glob('*.glb')):
        i=f.stem;j,B,acc=adopt.read(f);B=bytearray(B);n=0
        if i in STRAND:n=strands(j,B,acc);write(O/f.name,j,B);j,B,acc=adopt.read(O/f.name);B=bytearray(B)
        patch(j,B,PATCH[i]) if i in PATCH else 0;z,_=mouth(j,B,acc);write(O/f.name,j,B);print(i,'删发条',n,'补斑',len(PATCH.get(i,[])),'口腔前移最多 %.1f 毫米'%z)
