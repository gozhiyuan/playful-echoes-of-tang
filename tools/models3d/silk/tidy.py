"""把模型里的坐标取整到 1/4096 米、权重之类不动：看不出差别，压缩后小一截。python tidy.py a.glb b.glb …（原地改，可重复跑）"""
import sys,json,struct,numpy as np
def tidy(f,q=4096.):
    b=bytearray(open(f,'rb').read());n=struct.unpack_from('<I',b,12)[0];j=json.loads(bytes(b[20:20+n]));o=28+n;bv=j['bufferViews'];ac=j['accessors'];done=set()
    def rnd(v,off,cnt):
        s=o+bv[v].get('byteOffset',0)+off;a=np.frombuffer(b,'<f4',cnt,s).copy();a=(np.round(a*q)/q+0.).astype('<f4');b[s:s+a.nbytes]=a.tobytes();return a.reshape(-1,3)
    for m in j['meshes']:
        for p in m['primitives']:
            for a in [p['attributes']['POSITION']]+[t['POSITION'] for t in p.get('targets',[])]:
                if a in done:continue
                done.add(a);A=ac[a]
                if A['componentType']!=5126 or A['type']!='VEC3':continue
                r=[]
                if 'bufferView' in A and not bv[A['bufferView']].get('byteStride'):r.append(rnd(A['bufferView'],A.get('byteOffset',0),A['count']*3))
                if 'sparse' in A:r.append(rnd(A['sparse']['values']['bufferView'],A['sparse']['values'].get('byteOffset',0),A['sparse']['count']*3));r.append(np.zeros((1,3))) if 'bufferView' not in A else None
                if r:c=np.concatenate(r);A['min'],A['max']=c.min(0).tolist(),c.max(0).tolist()
    s=json.dumps(j,ensure_ascii=False,separators=(',',':')).encode();s+=b' '*(-len(s)%4);body=b[o:];out=b'glTF'+struct.pack('<II',2,28+len(s)+len(body))+struct.pack('<I',len(s))+b'JSON'+s+struct.pack('<I',len(body))+b'BIN\0'+bytes(body);open(f,'wb').write(out)
if __name__=='__main__':
    for f in sys.argv[1:]:tidy(f)
