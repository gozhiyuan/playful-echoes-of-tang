"""Kokoro-82M v1.1-zh (Apache-2.0), driven directly through onnxruntime so that every
syllable is given as explicit pinyin: no polyphone guessing, tone sandhi under our control."""
import numpy as np, onnxruntime as ort, re
D='/tmp/claude-0/s/473412459574/scratchpad/dl/kokoro-multi-lang-v1_1'
SR=24000
INI={"b":"ㄅ","p":"ㄆ","m":"ㄇ","f":"ㄈ","d":"ㄉ","t":"ㄊ","n":"ㄋ","l":"ㄌ","g":"ㄍ","k":"ㄎ","h":"ㄏ","j":"ㄐ","q":"ㄑ","x":"ㄒ","zh":"ㄓ","ch":"ㄔ","sh":"ㄕ","r":"ㄖ","z":"ㄗ","c":"ㄘ","s":"ㄙ"}
FIN={"a":"ㄚ","o":"ㄛ","e":"ㄜ","ie":"ㄝ","ai":"ㄞ","ei":"ㄟ","ao":"ㄠ","ou":"ㄡ","an":"ㄢ","en":"ㄣ","ang":"ㄤ","eng":"ㄥ","er":"ㄦ","i":"ㄧ","u":"ㄨ","v":"ㄩ","ii":"ㄭ","iii":"十","ve":"月","ia":"压","ian":"言","iang":"阳","iao":"要","in":"阴","ing":"应","iong":"用","iou":"又","ong":"中","ua":"穵","uai":"外","uan":"万","uang":"王","uei":"为","uen":"文","ueng":"瓮","uo":"我","van":"元","vn":"云"}
def syl(p):
    t=p[-1]; s=p[:-1]
    z={'yi':'i','ya':'ia','yan':'ian','yang':'iang','yao':'iao','yin':'in','ying':'ing','yong':'iong','you':'iou','ye':'ie','yu':'v','yue':'ve','yuan':'van','yun':'vn','wu':'u','wa':'ua','wai':'uai','wan':'uan','wang':'uang','wei':'uei','wen':'uen','weng':'ueng','wo':'uo'}
    if s in z: return FIN[z[s]]+t
    m=re.match(r'(zh|ch|sh|[bpmfdtnlgkhjqxrzcs])?(.+)$',s); i,f=m[1] or '',m[2]
    if i in('j','q','x') and f[0]=='u': f='v'+f[1:]
    f={'ui':'uei','iu':'iou','un':'uen','ue':'ve'}.get(f,f)
    if f=='i': f='ii' if i in('z','c','s') else 'iii' if i in('zh','ch','sh','r') else 'i'
    if i in 'bpmf' and i and f=='o': f='uo' if False else 'o'
    return (INI[i] if i else '')+FIN[f]+t
def phon(py):
    """'fei1 liu2/zhi2 xia4, san1' -> token string. space joins a word, / separates words"""
    out=[]
    for part in re.split(r'([/,.!?;— ])',py):
        if not part or part==' ': continue
        out.append(part if part in '/,.!?;—' else syl(part))
    return ''.join(out)
_s=None;_v=None;_tok=None
def _init():
    global _s,_v,_tok
    if _s: return
    o=ort.SessionOptions(); o.intra_op_num_threads=2; o.inter_op_num_threads=1
    _s=ort.InferenceSession(f'{D}/model.onnx',o,providers=['CPUExecutionProvider'])
    _v=np.fromfile(f'{D}/voices.bin',dtype=np.float32).reshape(103,-1,1,256)
    _tok={}
    for l in open(f'{D}/tokens.txt',encoding='utf8'):
        l=l.rstrip('\n'); k=l.rsplit(' ',1); _tok[k[0] or ' ']=int(k[1])
def style(sid,n):
    if isinstance(sid,dict): return sum(w*_v[k][n] for k,w in sid.items()).astype(np.float32)
    return _v[sid][n]
def say(py,sid,speed=.8,stylelen=None):
    _init(); ph=phon(py); ids=[_tok[c] for c in ph]; n=len(ids)
    r=_s.run(None,{'tokens':np.array([[0]+ids+[0]],np.int64),'style':style(sid,stylelen or n),'speed':np.array([speed],np.float32)})
    return r[0].astype(np.float64).ravel()
def f0(x,sr=SR,lo=60,hi=500):
    n=int(.04*sr);h=int(.01*sr);o=[]
    w=np.hanning(n);rw=np.fft.irfft(abs(np.fft.rfft(w,2*n))**2);a=int(sr/hi);b=int(sr/lo)
    for i in range(0,len(x)-n,h):
        s=x[i:i+n]*w;e=(s**2).mean()
        if e<1e-5:o.append(0);continue
        r=np.fft.irfft(abs(np.fft.rfft(s,2*n))**2)
        q=(r/r[0])[a:b]/(rw/rw[0])[a:b]
        k=q.argmax()
        # prefer the shortest lag close to the max (avoid octave-down errors)
        c=np.where(q>.9*q[k])[0]; k0=c[0]
        while k0+1<len(q) and q[k0+1]>q[k0]: k0+=1
        o.append(sr/(a+k0) if q[k]>.45 else 0)
    return np.array(o)
