"""dev-only check: does a recogniser hear the right syllables? (paraformer-zh-small)"""
import sherpa_onnx,numpy as np
from scipy.signal import resample_poly
A='/tmp/claude-0/s/473412459574/scratchpad/audio/asr/sherpa-onnx-paraformer-zh-small-2024-03-09'
_r=None
def hear(x,sr=24000):
    global _r
    if _r is None:_r=sherpa_onnx.OfflineRecognizer.from_paraformer(paraformer=A+'/model.int8.onnx',tokens=A+'/tokens.txt',num_threads=2)
    y=resample_poly(x,16000,sr).astype(np.float32);y=np.concatenate([np.zeros(4800,np.float32),y,np.zeros(4800,np.float32)])
    s=_r.create_stream();s.accept_waveform(16000,y);_r.decode_stream(s);return s.result.text
def err(a,b):
    a=[c for c in a if '一'<=c<='鿿'];b=[c for c in b if '一'<=c<='鿿']
    d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p,d[0]=d[0],i
        for j,y in enumerate(b,1): p,d[j]=d[j],min(d[j]+1,d[j-1]+1,p+(x!=y))
    return d[-1]

import re,kokoro as tts
_lx=None
def perr(line,py,heard):
    """syllable errors, tolerant of homophones: heard char counts if same character or same toneless reading"""
    global _lx
    if _lx is None:
        _lx={}
        for l in open(tts.D+'/lexicon-zh.txt',encoding='utf8'):
            a=l.split()
            if len(a[0])==1:_lx[a[0]]=''.join(a[1:]).rstrip('12345')
    a=[c for c in line if '一'<=c<='鿿'];r=[tts.syl(w)[:-1] for w in re.findall('[a-z]+[1-5]',py)];b=[c for c in heard if '一'<=c<='鿿']
    eq=lambda i,j:a[i]==b[j] or r[i]==_lx.get(b[j]) or r[i].replace('ㄥ','ㄣ')==_lx.get(b[j],'').replace('ㄥ','ㄣ')
    d=list(range(len(b)+1))
    for i in range(len(a)):
        p,d[0]=d[0],i+1
        for j in range(len(b)):p,d[j+1]=d[j+1],min(d[j+1]+1,d[j]+1,p+(not eq(i,j)))
    return d[-1]
