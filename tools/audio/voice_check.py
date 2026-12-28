"""配音体检（听不见，所以量）。用装了 torch/librosa 的 python 跑：voice_check.py jobs.json out.json
jobs.json: [{"file":…,"text":"整段稿子"}]。逐条给出：错字率、语速、停顿、音高、句尾形状、响度、底噪、爆音、音色一致、UTMOS 自然度预测"""
import sys,os,json,re;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,soundfile as sf,align
from align import E
def sents(t):
    en=not any('\u4e00'<=c<='\u9fff' for c in t)
    return [s.strip() for s in (re.findall(r'[^.!?]+[.!?]+["”’]?\s*',t) if en else re.findall(r'[^。！？]+[。！？]+[”’]?',t))] or [t]
_m={}
def utmos(x16):
    import torch
    if 'u' not in _m:
        sys.path.insert(0,E+'/smos');from speechmos.utmos22.strong.model import UTMOS22Strong
        torch.set_num_threads(2);m=UTMOS22Strong();m.load_state_dict(torch.load(E+'/utmos.pt',map_location='cpu',weights_only=True));_m['u']=m.eval()
    import torch
    with torch.inference_mode():return float(_m['u'](torch.from_numpy(x16)[None],16000)[0])
def emb(x16):
    import sherpa_onnx as so
    if 's' not in _m:_m['s']=so.SpeakerEmbeddingExtractor(so.SpeakerEmbeddingExtractorConfig(model=E+'/campp.onnx',num_threads=2))
    s=_m['s'].create_stream();s.accept_waveform(16000,x16);s.input_finished();v=np.array(_m['s'].compute(s));return v/np.linalg.norm(v)
def pitch(x,sr,lo=55,hi=520):
    import librosa
    y=librosa.resample(x.astype(np.float32),orig_sr=sr,target_sr=16000);f,v,_=librosa.pyin(y,fmin=lo,fmax=hi,sr=16000,frame_length=1024,hop_length=160);f=np.where(v,f,np.nan);z=12*np.log2(f/np.nanmedian(f));return np.where(abs(z)<11.5,f,np.nan)     # 气声处常误判八度，剔掉
def check(p,text,sub=None):
    alt=align.units(sub,False) if sub else None
    x,sr=sf.read(p);x=x if x.ndim<2 else x.mean(1);S=sents(text);en=not any('\u4e00'<=c<='\u9fff' for c in text);seg,err,txt=align.segment(x,sr,S,alt);R=dict(file=os.path.basename(p),dur=round(len(x)/sr,2),err=round(err,3),heard=txt)
    n=len(align.units(text,en));q,d=align.quiet(x,sr);v=np.nonzero(~q)[0];q=q[v[0]:v[-1]+1];R['lead'],R['tail']=round(v[0]*.01,2),round(len(x)/sr-v[-1]*.01,2)
    P=[];j=0
    while j<len(q):
        if q[j]:
            z=j
            while z<len(q) and q[z]:z+=1
            if z-j>=12:P.append(round((z-j)*.01,2))
            j=z
        else:j+=1
    act=len(q)*.01;R.update(rate=round(n/act,2),artic=round(n/(act-sum(P)),2),pauses=P,pause_cv=round(float(np.std(P)/np.mean(P)),2) if len(P)>1 else None)
    f=pitch(x,sr);w=12*np.log2(f/np.nanmedian(f));R.update(f0=round(float(np.nanmedian(f)),0),range_st=round(float(np.nanpercentile(w,92)-np.nanpercentile(w,8)),1),f0_sd=round(float(np.nanstd(w)),2))
    if seg and len(seg)>1:
        T=[];Q=[]
        for a,b in seg:
            g=w[int(a*100):int(b*100)+1];g=g[~np.isnan(g)]
            if len(g)>25:t=g[-22:];Q.append(np.median(g));T.append([np.median(t[-6:])-np.median(g),np.median(t[-6:])-np.median(t[:6])])
        T=np.array(T if T else [[0,0]]);pc=[len(align.units(s,en))/(b-a) for s,(a,b) in zip(S,seg)]
        R.update(end_level=[round(float(z),1) for z in T[:,0]],end_slope=[round(float(z),1) for z in T[:,1]],end_var=round(float(np.sqrt(T.var(0).mean())),2),sent_rate_cv=round(float(np.std(pc)/np.mean(pc)),2),sent_pitch_sd=round(float(np.std(Q)),2) if Q else None,seg=seg)
        if len(Q)<2:R['end_var']=None          # 太沙哑，量不出音高
        V=[emb(align.to16(x[int(a*sr):int(b*sr)],sr)) for a,b in seg if b-a>.8]
        if len(V)>1:C=np.array(V)@np.array(V).T;R['spk_self']=round(float(C[np.triu_indices(len(V),1)].mean()),3)
    from scipy.signal import lfilter
    r=np.sqrt((x**2).mean());R['rms']=round(20*np.log10(r+1e-9),1);R['peak']=round(float(abs(x).max()),2);dd=np.sort(d);R['snr']=round(float(np.quantile(d,.95)-np.quantile(d,.05)),0)
    e=abs(np.diff(x,2));k=int(.02*sr);loc=np.sqrt(np.convolve(e**2,np.ones(k)/k,'same'))+2e-4;R['clicks']=int((e>14*loc).sum());z=x[-int(.02*sr):];R['cut_tail']=bool(abs(z).max()>.03)
    X=abs(np.fft.rfft(x))**2;c=np.cumsum(X)/X.sum();fr=np.fft.rfftfreq(len(x),1/sr);R['hf_db']=round(float(10*np.log10(X[(fr>8000)&(fr<14000)].sum()/X[(fr>300)&(fr<4000)].sum()+1e-12)),0)
    R['utmos']=round(utmos(align.to16(x/ (abs(x).max()+1e-9)*.7,sr)),2);R=json.loads(json.dumps(R,default=float));R['_emb']=[round(float(t),4) for t in emb(align.to16(x,sr))];return R
if __name__=='__main__':
    J=json.load(open(sys.argv[1]));O=json.load(open(sys.argv[2])) if os.path.exists(sys.argv[2]) else []
    done={(o['file'],o.get('mt')) for o in O}
    for j in J:
        if not os.path.exists(j['file']):continue
        mt=int(os.path.getmtime(j['file']))
        if (os.path.basename(j['file']),mt) in done:continue
        try:r=check(j['file'],j['text'],j.get('sub'));r['mt']=mt;O=[o for o in O if o['file']!=r['file']]+[r];print({k:v for k,v in r.items() if k not in('_emb','mt')},flush=True)
        except Exception as e:print(j['file'],'失败',repr(e))
        json.dump(O,open(sys.argv[2],'w'),ensure_ascii=False)
