#!/usr/bin/env python3
"""断句体检：停顿落在标点上还是落在句子当中。用装了 sherpa-onnx 的 python 跑。
  breaks.py 音频前缀 剧目id        例 breaks.py public/assets/audio/studio/c1_lushan_zh c1_lushan
  breaks.py 音频前缀 稿子.js[:段]   剧情版、行迹旁白，例 … c1_lushan_story_zh src/books/tang/films/c1_lushan.js
停在标点上 = 对；句子当中停 ≥.2 秒 = 断错。古诗五言二三、七言四三之间的小停不算错（quote 里的）。"""
import sys,os,json,re,subprocess,difflib
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,align
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));CJ=lambda c:'\u4e00'<=c<='\u9fff'
def texts(k):
    if '.js' in k:   # 节拍式影片稿：<稿子>.js[:段]，读每拍的旁白和补句
        f,_,seg=k.partition(':');import tts;d=tts.nodejs(os.path.relpath(os.path.abspath(f),ROOT),"Object.fromEntries(Object.entries(p).map(([k,v])=>[k,(v.beats||[]).flatMap((b)=>[...(b.say?[[b.id,b.say[0]]]:[]),...(b.cap&&b.id?[[b.id,b.cap[0]]]:[])])]))")
        return {i:t for q,v in d.items() if not seg or q==seg for i,t in v}
    p=json.loads(subprocess.check_output(['node','--input-type=module','-e',f"import p from '{ROOT}/src/studio/scripts.js';console.log(JSON.stringify(p))"]))[k]
    return {'hook':p['hook'][0],**{f'g{i}':g['say'][0] for i,g in enumerate(p['groups'])},'fact':p['fact'][0],'lie':p['lie'][0]}
def check(x,sr,text,least=.2):
    """→ [(秒, 停了多久, 上下文)] 断错的；以及停在标点上的次数、漏停的标点数"""
    y=align.to16(x,sr);_,tok,ts=align.hear(y,16000);tk=[(c,t) for a,t in zip(tok,ts) for c in a if CJ(c)];T=[];cut=[]
    for c in text:
        if CJ(c):T.append(c)
        elif c in '，。！？：；、—…”“‘’《》\n' and T:cut.append(len(T))
    cut=set(cut);m={}
    for b in difflib.SequenceMatcher(None,[c for c,_ in tk],T,autojunk=False).get_matching_blocks():
        for i in range(b.size):m[b.a+i]=b.b+i
    q,_=align.quiet(y,16000,-34);R=[];i=0
    while i<len(q):
        if q[i]:
            j=i
            while j<len(q) and q[j]:j+=1
            if (j-i)*.01>=least and i>5 and j<len(q)-5:R.append((i*.01,j*.01))
            i=j
        i+=1
    bad=[];ok=0;hit=set()
    for a,b in R:
        n=next((k for k,(c,t) in enumerate(tk) if t>=(a+b)/2-.12),None)
        if n is None or n not in m:continue
        p=m[n];near=[c for c in (p-1,p,p+1) if c in cut]
        if near:ok+=1;hit.add(near[0])
        else:bad.append((round(a,2),round(b-a,2),''.join(T[max(0,p-5):p])+'｜'+''.join(T[p:p+5])))
    return bad,ok,len(cut-{len(T)})
if __name__=='__main__':
    import tts;f,k=sys.argv[1:3];J=json.load(open(f+'.json'));x,sr=tts.load(f+'.mp3');xb=tts.load(f.rsplit('_',1)[0]+'_b_'+f.rsplit('_',1)[1]+'.mp3')[0] if os.path.exists(f.rsplit('_',1)[0]+'_b_'+f.rsplit('_',1)[1]+'.mp3') else None;X=texts(k);B=O=N=0
    for c,t in X.items():
        if c not in J['clips']:continue
        q=J['clips'][c];y=xb if q.get('f')=='b' else x;b,o,n=check(y[int(q['at']*sr):int((q['at']+q['dur']+.1)*sr)],sr,t);B+=len(b);O+=o;N+=n;print(c,'断错',len(b),b)
    print(f'{f.split("/")[-1]} 断错 {B} 处，停对 {O} 处（标点 {N}）')
