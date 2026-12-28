"""听写与对齐：SenseVoice（sherpa-onnx，中英都行）给出每个字的时刻，再与稿子做编辑距离对齐。
hear(x,sr) -> (文本, 字, 时刻)； segment(x,sr,sents) -> 每句 [起,止] 与错字率。模型目录 $EOT_SV"""
import os,re,sys,functools,numpy as np
from scipy.signal import resample_poly
from math import gcd
E='/tmp/claude-0/s/473412459574/scratchpad/v2/evalm'
SVD=os.environ.get('EOT_SV',E+'/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17')
try:import sherpa_onnx
except ImportError:sys.path.append(E+'/site');import sherpa_onnx
def to16(x,sr):g=gcd(sr,16000);return resample_poly(np.asarray(x,np.float64),16000//g,sr//g).astype(np.float32) if sr!=16000 else np.asarray(x,np.float32)
@functools.lru_cache(2)
def _r(lang):return sherpa_onnx.OfflineRecognizer.from_sense_voice(model=SVD+'/model.int8.onnx',tokens=SVD+'/tokens.txt',num_threads=2,language=lang,use_itn=False)
def hear(x,sr,lang='zh'):
    p=.3;y=np.concatenate([np.zeros(int(16000*p),np.float32),to16(x,sr),np.zeros(int(16000*p),np.float32)]);m=abs(y).max();y=y/m*.6 if m>0 else y
    s=_r(lang).create_stream();s.accept_waveform(16000,y);_r(lang).decode_stream(s);r=s.result;return r.text,list(r.tokens),[t-p for t in r.timestamps]
NUM=dict(zip('0123456789','零一二三四五六七八九'))
def units(t,en):
    """比对单位：中文按字，英文按词"""
    return re.findall(r"[a-z']+|\d+",t.lower().replace('’',"'").replace('-',' ')) if en else [NUM.get(c,c) for c in t if '\u4e00'<=c<='\u9fff' or c.isdigit()]
_py=None
def same(a,b,en):
    """同音字算对（听写分不清“他/她”“在/再”）"""
    global _py
    if isinstance(a,tuple):return any(same(q,b,en) for q in a)      # 念法用了同音字：写法、念法听成哪个都算对
    if a==b:return True
    if en:return False
    if _py is None:
        _py={}
        try:
            import kokoro as K
            for l in open(K.D+'/lexicon-zh.txt',encoding='utf8'):
                q=l.split()
                if len(q[0])==1:_py[q[0]]=''.join(q[1:]).rstrip('12345')
        except Exception:pass
    return a in _py and _py.get(a)==_py.get(b)
def dp(a,b,en):
    n,m=len(a),len(b);D=np.zeros((n+1,m+1));D[:,0]=range(n+1);D[0]=range(m+1)
    for i in range(n):
        for j in range(m):D[i+1,j+1]=min(D[i,j+1]+1,D[i+1,j]+1,D[i,j]+(not same(a[i],b[j],en)))
    i,j=n,m;M={}
    while i and j:
        if D[i,j]==D[i-1,j-1]+(not same(a[i-1],b[j-1],en)):M[i-1]=j-1;i-=1;j-=1
        elif D[i,j]==D[i-1,j]+1:i-=1
        else:j-=1
    return D[n,m]/max(1,n),M
def quiet(x,sr,thr=-38,h=.01):
    k=int(h*sr);e=np.array([np.sqrt((x[i:i+3*k]**2).mean()) for i in range(0,max(1,len(x)-3*k),k)])+1e-9;d=20*np.log10(e/np.quantile(e,.95));return d<thr,d
def segment(x,sr,sents,alt=None):
    en=not any('\u4e00'<=c<='\u9fff' for c in ''.join(sents));txt,tok,ts=hear(x,sr,'en' if en else 'zh');b=[];bt=[]
    if en:       # 英文是子词，拼回整词
        for k,t in zip(tok,ts):
            for q,w in enumerate(re.split(r'(?=[▁ ])',k)):
                c=re.sub(r"[^a-z']",'',w.lower().replace('▁','').strip())
                if (w[:1] in '▁ ' and w.strip()) or not b:b.append(c);bt.append(t)
                else:b[-1]+=c
        z=[(w,t) for w,t in zip(b,bt) if w];b=[w for w,_ in z];bt=[t for _,t in z]
    else:
        for k,t in zip(tok,ts):
            for u in units(k,False):b.append(u);bt.append(t)
    a=[];own=[]
    for i,s in enumerate(sents):
        for u in units(s,en):a.append(u);own.append(i)
    if alt and len(alt)==len(a):a=[(p,q) if p!=q else p for p,q in zip(a,alt)]
    err,M=dp(a,b,en);q,_=quiet(x,sr);h=.01;v=np.nonzero(~q)[0];T0=v[0]*h if len(v) else 0;T1=(v[-1]+3)*h if len(v) else len(x)/sr;cut=[]
    for i in range(len(sents)-1):
        L=[bt[M[k]] for k in range(len(a)) if own[k]==i and k in M];R=[bt[M[k]] for k in range(len(a)) if own[k]==i+1 and k in M]
        if not L or not R:return None,err,txt
        p,r=int(max(0,L[-1])/h),int(max(R[0]+.12,L[-1]+.1)/h);best=(0,p,p);j=p     # 两句之间最长的那段静音
        while j<min(r,len(q)):
            if q[j]:
                z=j
                while z<len(q) and q[z]:z+=1
                if z-j>best[0]:best=(z-j,j,z)
                j=z
            else:j+=1
        if best[0]==0:best=(0,r-6,r-6)
        cut.append((min(best[1]*h+.02,best[2]*h),best[2]*h))
    S=[];a0=T0
    for c0,c1 in cut:S.append([round(a0,2),round(max(c0,a0+.05),2)]);a0=c1
    S.append([round(a0,2),round(T1,2)]);return S,err,txt
