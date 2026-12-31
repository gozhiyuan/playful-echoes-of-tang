# Checks eyelids and mouth without rendering. Usage: python3 -I check_face.py a.glb b.glb ...   (needs numpy)
# lid cover : share of the closed-eye opening where the eyelid is the front surface at Blink=1. Needs >= 0.99
# mouth mm2 : visible area of the mouth parts at Speak=1. Production models give 70-220; needs >= 90% of the current production model
# leak      : the same parts visible at rest. Must be 0
import sys,json,struct,numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)
def load(f):
    b=open(f,'rb').read();l=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+l]),b[28+l:]
def acc(j,B,i):
    a=j['accessors'][i];n=NC[a['type']];t=CT[a['componentType']];o=np.zeros((a['count'],n),t)
    if 'bufferView' in a:
        v=j['bufferViews'][a['bufferView']];s=v.get('byteStride') or n*np.dtype(t).itemsize;st=v.get('byteOffset',0)+a.get('byteOffset',0)
        o=np.ndarray((a['count'],n),t,B,st,(s,np.dtype(t).itemsize)).copy()
    if 'sparse' in a:
        q=a['sparse'];iv=j['bufferViews'][q['indices']['bufferView']];vv=j['bufferViews'][q['values']['bufferView']]
        ix=np.frombuffer(B,CT[q['indices']['componentType']],q['count'],iv.get('byteOffset',0)+q['indices'].get('byteOffset',0));o[ix]=np.frombuffer(B,t,q['count']*n,vv.get('byteOffset',0)+q['values'].get('byteOffset',0)).reshape(-1,n)
    o=o.astype(np.float32)
    if a.get('normalized'):o/=np.iinfo(t).max
    return o
def geo(f):
    j,B=load(f);p=[m for m in j['meshes'] if m['name']=='Silk_Neck_Sleeves'];m=p[0] if p else j['meshes'][1];p=m['primitives'][0];N=m['extras']['targetNames'];M=lambda k:acc(j,B,p['targets'][N.index(k)]['POSITION'])
    P0=acc(j,B,p['attributes']['POSITION']);uv=np.round(acc(j,B,p['attributes']['TEXCOORD_0']),3);v,c=np.unique(uv,axis=0,return_counts=True);flat=np.abs(uv-v[c.argmax()]).max(1)<.004;b,s=M('Blink'),M('Speak');bl=np.linalg.norm(b,axis=1)>.0003
    return P0,acc(j,B,p['indices']).astype(int).reshape(-1,3),b,s,bl,(np.linalg.norm(s,axis=1)>.0003)&flat&~bl&(P0[:,2]>.04)
def zz(T,Q,own):
    a,b,d=T[:,0],T[:,1],T[:,2];den=(b[:,1]-d[:,1])*(a[:,0]-d[:,0])+(d[:,0]-b[:,0])*(a[:,1]-d[:,1]);ok=abs(den)>1e-13;a,b,d,own,den=a[ok],b[ok],d[ok],own[ok],den[ok]
    u=((b[:,1]-d[:,1])*(Q[:,None,0]-d[:,0])+(d[:,0]-b[:,0])*(Q[:,None,1]-d[:,1]))/den;w=((d[:,1]-a[:,1])*(Q[:,None,0]-d[:,0])+(a[:,0]-d[:,0])*(Q[:,None,1]-d[:,1]))/den;t=1-u-w;z=u*a[:,2]+w*b[:,2]+t*d[:,2];I=(u>=0)&(w>=0)&(t>=0)
    return np.where(I&own,z,-9).max(1),np.where(I&~own,z,-9).max(1)
def curve(P0,ix,d,K,boxP,nx,ny):
    """返回 (形变开时每点差, 平时每点差, 面积, 全区域点) """
    lo,hi=boxP.min(0),boxP.max(0);X,Y=np.meshgrid(np.linspace(lo[0],hi[0],nx),np.linspace(lo[1],hi[1],ny));Q=np.stack([X.ravel(),Y.ravel()],1);r=[]
    for on in(1,0):
        T=(P0+on*d)[ix];q=T[:,:,:2];n=(q.max(1)>lo[:2]).all(1)&(q.min(1)<hi[:2]).all(1)&(T[:,:,2].max(1)>.03);l,o=zz(T[n],Q,K[ix[n]].all(1));r.append(np.where(l>-1,(o-l)*1000,99))  # 需要往前多少毫米才露出来
    return r[0],r[1],(hi[0]-lo[0])*(hi[1]-lo[1])*1e6
O=np.arange(0,9.01,.5)
def one(i):
    out={}
    P0,ix,b,s,bl,mo=geo(i)
    if bl.sum()>10:
        on=[];off=[]
        for sg in(-1,1):
            k=bl&(np.sign(P0[:,0])==sg)
            if k.sum()<6:continue
            a,z,A=curve(P0,ix,b,bl,(P0+b)[k],26,14);on.append(a[a<90]);off.append(z[z<90])
        on=np.concatenate(on) if on else np.zeros(0);off=np.concatenate(off) if off else np.zeros(0)
        if len(on):out['lid']=[[round(float((on<o).mean()),2),round(float((off<o).sum()/max(1,len(on))),2)] for o in O]
    if mo.sum()>6:
        a,z,A=curve(P0,ix,s,mo,(P0+s)[mo],40,24);out['mouth']=[[round(float((a<o).mean()*A),0),round(float((z<o).mean()*A),0)] for o in O]
    return i,out
if __name__=='__main__':
    bad=0
    for f in sys.argv[1:]:
        r=one(f)[1];l=r.get('lid');m=r.get('mouth');need=next((o for o,(a,b) in zip(O,l or [])if a>=.99),None);ok=bool(l and l[0][0]>=.99 and m and m[0][0]>=40 and m[0][1]==0);bad+=not ok
        print('%-28s lid cover %.2f (move forward %s mm)  mouth %s mm2 leak %s  %s'%(f.split('/')[-1],l[0][0] if l else 0,need,m[0][0] if m else 'no mouth parts',m[0][1] if m else '-','OK' if ok else 'FAIL'))
    sys.exit(bad>0)
