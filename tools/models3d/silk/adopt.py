"""收外面做好的人（Astra 送来的 GLB）：python adopt.py <放 glb 的目录> <名字…>
查骨架、比例、表情键和现有的是否一致 → 原样装成 <id>.glb → 减面、并手指骨出一份手机用的 <id>@lo.glb → 更新 manifest 的身高眼高。
收之前先跑 tools/models3d/check_face.py，再进游戏拍图看。"""
import sys,json,struct,io,shutil
from pathlib import Path
from types import SimpleNamespace as NS
import numpy as np
from PIL import Image
H=Path(__file__).resolve().parent;sys.path[:0]=[str(H)];M=H.parents[2]/'public/assets/models'
import forge
from tidy import tidy
TY={5120:'<i1',5121:'<u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};NC=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)
def read(f):
    b=Path(f).read_bytes();l=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+l]);B=b[28+l:]
    def raw(v,off,ty,shape):
        bv=j['bufferViews'][v];o=bv.get('byteOffset',0)+off;st=bv.get('byteStride') or 0;w=np.dtype(ty).itemsize*shape[1]
        return np.frombuffer(B,ty,shape[0]*shape[1],o).reshape(shape) if st in(0,w) else np.stack([np.frombuffer(B,ty,shape[1],o+i*st) for i in range(shape[0])])
    def acc(i):
        a=j['accessors'][i];ty=TY[a['componentType']];n=NC[a['type']];r=raw(a['bufferView'],a.get('byteOffset',0),ty,(a['count'],n)).astype('f8') if 'bufferView' in a else np.zeros((a['count'],n))
        if 'sparse' in a:s=a['sparse'];ii=raw(s['indices']['bufferView'],s['indices'].get('byteOffset',0),TY[s['indices']['componentType']],(s['count'],1))[:,0];r=r.copy();r[ii]=raw(s['values']['bufferView'],s['values'].get('byteOffset',0),ty,(s['count'],n))
        return r/np.iinfo(ty[1:]).max if a.get('normalized') else r
    return j,B,acc
def rig(j):
    N=j['nodes'];jt=j['skins'][0]['joints'];pa={c:i for i,n in enumerate(N) for c in n.get('children',[])};pos={};nodes=[]
    for i in jt:
        n=N[i];p=pa.get(i);t=np.array(n.get('translation',[0,0,0]),float);assert 'rotation' not in n and 'scale' not in n,'骨头带了转角'
        nodes.append((n['name'],N[p]['name'] if p in jt else None,t,n.get('extras')));pos[n['name']]=t+(pos[N[p]['name']] if p in jt else 0)
    return NS(nodes=nodes,pos=pos,joints=[n[0] for n in nodes],scale=N[j['scenes'][0]['nodes'][0]].get('scale'))
def part(j,acc,m,keys):
    p=m['primitives'][0];a=p['attributes'];n=j['accessors'][a['POSITION']]['count'];names=m.get('extras',{}).get('targetNames',[]);T={k:np.zeros((n,3)) for k in keys}
    for k,t in zip(names,p.get('targets',[])):T[k]=acc(t['POSITION'])
    J=acc(a['JOINTS_0']).round().astype(int);W=acc(a['WEIGHTS_0']);return dict(P=acc(a['POSITION']),N=acc(a['NORMAL']),C=acc(a['COLOR_0'])[:,:3],U=acc(a['TEXCOORD_0']) if 'TEXCOORD_0' in a else np.zeros((n,2)),J=J,W=W,K=np.zeros(n),F=acc(p['indices']).astype(int).reshape(-1,3),T=T)
def lo(src,out,cloth=2900,flesh=4300,keep=None):
    """keep：已有的 @lo，衣裳照抄它的，只重出脸和手（蓑衣那类碎片不能再减）"""
    j,B,acc=read(src);kit=rig(j);C=F=None
    for m in j['meshes']:
        k=m.get('extras',{}).get('targetNames',[])
        if 'Blink' in k:F=part(j,acc,m,k)
        else:q=part(j,acc,m,['sit','kneel']);C=forge.glue(C,q) if C else q
    if keep:
        kj,_,ka=read(keep);assert len(kj['meshes'])==2;C=part(kj,ka,next(m for m in kj['meshes'] if 'Blink' not in m.get('extras',{}).get('targetNames',[])),['sit','kneel'])
    im=j['bufferViews'][j['images'][0]['bufferView']];pic=Image.open(io.BytesIO(B[im.get('byteOffset',0):][:im['byteLength']])).convert('RGB');tex=np.asarray(pic.resize((pic.width//2,pic.height//2),Image.LANCZOS))/255.   # 一律缩一半（平常 512×640；头皮另占一块的有 1920×1408，压成一样大脸就糊了）
    n=len(C['F'])+len(F['F']);w=lambda k:np.linalg.norm(F['T'][k],axis=1);F['K']=((w('Blink')>.0012)|(w('Speak')>.0015))*2.   # 2 = 连重合的点也不许并（上下唇就贴在一处）：眼皮和嘴缝一个点都不减，不然手机上闭不上眼、张不开嘴
    C=C if keep else forge.slim(C,cloth);F=forge.slim(F,flesh,1.2);z=forge.save(Path(out),kit,C,F,tex,31,src=j['asset'].get('extras',{}).get('src',''));tidy(out);return n,len(C['F'])+len(F['F']),z,int((F['K']>0).sum())
def jpeg(f,most=400_000,q=88):
    """贴图超过 40 万字节的重压一遍（公测版一版最多 256 MiB，每个字节装包后还要多三分之一）。别的数据一字不动。"""
    b=Path(f).read_bytes();l=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+l]);B=b[28+l:];k=j['images'][0]['bufferView'];V=j['bufferViews'];g=lambda v:B[v.get('byteOffset',0):][:v['byteLength']]
    if V[k]['byteLength']<=most:return
    o=io.BytesIO();Image.open(io.BytesIO(g(V[k]))).convert('RGB').save(o,'JPEG',quality=q,subsampling=0,optimize=True);N=b''
    for i,v in enumerate(V):
        r=o.getvalue() if i==k else g(v);N+=b'\0'*(-len(N)%4);v['byteOffset']=len(N);v['byteLength']=len(r);N+=r
    N+=b'\0'*(-len(N)%4);j['buffers'][0]['byteLength']=len(N);h=json.dumps(j,ensure_ascii=False,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
    Path(f).write_bytes(struct.pack('<III',0x46546C67,2,28+len(h)+len(N))+struct.pack('<II',len(h),0x4E4F534A)+h+struct.pack('<II',len(N),0x004E4942)+N);print(f'{Path(f).stem} 贴图 {V[k]["byteLength"]//1000} KB',flush=True)
if __name__=='__main__':
    D=Path(sys.argv[1]);man=json.load(open(M/'manifest.json'));raw=open(M/'manifest.json').read()
    for i in sys.argv[2:]:
        new=not (M/f'{i}.glb').exists();j,_,acc=read(D/f'{i}.glb');k=rig(j);old=k if new else rig(read(M/f'{i}.glb')[0])
        if new:man[i]=dict(scale=(k.scale or [1])[0])   # 头一回收的人：没有旧的可比，manifest 里新开一条
        assert k.joints==old.joints,f'{i} 骨头对不上';assert k.scale==old.scale,f'{i} 比例变了 {old.scale}→{k.scale}'
        dev=max(np.abs(k.pos[n]-old.pos[n]).max() for n in k.pos);assert dev<.08,f'{i} 骨头位置差 {dev:.3f}';leg=max(np.abs(k.pos[n]-old.pos[n])[1] for n in k.pos if n[:4] in('foot','shin','toe_','calf'));assert leg<.005,f'{i} 腿长变了 {leg:.3f}，现有的步子和坐姿会踩空'
        keys=[t for m in j['meshes'] for t in m.get('extras',{}).get('targetNames',[])];miss={'sit','kneel','Blink','Smile','Concern','Speak','Anger','Wide'}-set(keys);assert not miss,f'{i} 缺 {miss}'
        shutil.copyfile(D/f'{i}.glb',M/f'{i}.glb');tidy(M/f'{i}.glb');jpeg(M/f'{i}.glb');n,t,z,lk=lo(M/f'{i}.glb',M/f'{i}@lo.glb')
        hi=max(j['accessors'][m['primitives'][0]['attributes']['POSITION']]['max'][1] for m in j['meshes'])*(k.scale or [1])[0];man[i]['height']=round(hi,3);f=part(j,acc,next(m for m in j['meshes'] if 'Blink' in m.get('extras',{}).get('targetNames',[])),['Blink']);w=np.linalg.norm(f['T']['Blink'],axis=1);eye=float((f['P'][:,1]*w).sum()/w.sum())*(k.scale or [1])[0];man[i]['eye']=round(eye,3)
        print(f"{i} 骨头差 {dev*1000:.1f} 毫米  {n} 面 → 手机 {t} 面 {z//1024} KB（留住 {lk} 点）  高 {hi:.3f} 眼 {eye:.3f}",flush=True)
    ind=raw.startswith('{\n');json.dump(man,open(M/'manifest.json','w'),ensure_ascii=False,indent=1 if ind else None,separators=None if ind else (',',':'))
