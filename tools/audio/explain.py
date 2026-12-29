"""讲解旁白（中/英）与英文诗句朗诵。
usage: explain.py [cine ids…]           -> public/assets/audio/studio/<id>_<zh|en>.mp3 + .json
       explain.py --beats <文件> [段…]    -> 节拍式影片（故事/深度讲解/我的故事）：读 default 导出里每段的 say；文件名_段_<zh|en>
       explain.py --caps <文件> [段…]     -> 后来补的句子（有 id 的 cap）：<文件名_段>_b_<zh|en>.mp3，时间并进原来那份 json（记 f:'b'），原来的录音不动
       explain.py --verse [ids…]        -> public/assets/audio/cine/<id>_ve.mp3，并把 en:[[起,长]…] 写进时间轴 json"""
import sys,json,os,re,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,narr,asr
from lib import *
from voice import clean
ZHV,ENV_=int(os.environ.get('ZHV','32')),int(os.environ.get('ENV','2'))
js=lambda f,e:json.loads(subprocess.check_output(['node','--input-type=module','-e',f"import p from '{ROOT}/src/{f}';console.log(JSON.stringify({e}))"]))
def sents(s,en):
    return [x.strip() for x in re.findall(r'[^.!?]+[.!?]+["”’]?\s*',s)] or [s] if en else re.findall(r'[^。！？；]+[。！？；]+[”’]?',s) or [s]
def polish(x,up=True):
    x=filt(x,85);x=peak(x,240,-1.5,1.);x=peak(x,3200,2.5,.8);x=peak(x,6500,2.,.8)
    e=np.sqrt(np.maximum(uniform_filter1d(x**2,int(.08*SR)),0))+1e-4;x=x*(np.maximum(e,.02)/.1)**(-.3)
    r=oaconvolve(filt(x,200),ir('room').mean(1),axes=0)[:len(x)]*.10;return x+r
def synth(t,en,last,first):
    """一句：陈述句尾略慢；短句更慢、更轻。听一遍，错得多就换个速度重来"""
    q=t.replace('“','').replace('”','') if not en else t.replace('’',"'")
    if not en:
        for a,b in narr.SUB:q=q.replace(a,b)
    n=len(t.split()) if en else len(t);base=.88 if en else .92
    if n<(5 if en else 7):base-=.06
    if last:base-=.03
    best=None
    for ds in(0,-.04,.04):
        x=clean(narr.gen(q,ENV_ if en else ZHV,base+ds));e=narr.wer(q,narr.hear_en(x)) if en else asr.err(t,asr.hear(x))/max(1,n)
        if best is None or e<best[0]:best=(e,x)
        if best[0]<=(.12 if en else .08):break
    e,x=best;x=x/np.sqrt((x[abs(x)>.01]**2).mean())*.1;return x*(.88 if last else 1.04 if first else .97),e
def story(id,sc,beats=None,sfx=''):
    os.makedirs(PUB+'/studio',exist_ok=True)
    for en in((1,) if '--en' in sys.argv else (0,1)):
        P=[];t=.05;C={};bad=[]
        for k,txt in beats or [('hook',sc['hook'])]+[(f'g{i}',g['say']) for i,g in enumerate(sc['groups'])]+[('fact',sc['fact']),('lie',sc['lie'])]:
            at=t;S=sents(txt[en],en);tm=[]
            for i,s in enumerate(S):
                x,e=synth(s,en,i==len(S)-1,i==0)
                if e>.2:bad.append((round(e,2),s))
                d=len(x)/24000;P.append((t,x));tm.append([round(t-at,2),round(t-at+d,2)]);t+=d+(.42 if len(s)<(20 if en else 9) else .30)*(1.15 if i==len(S)-2 else 1)
            C[k]=dict(at=round(at,3),dur=tm[-1][1],s=tm);t=at+tm[-1][1]+.35
        y=np.zeros(int((t+.3)*24000))
        for a,x in P:i=int(a*24000);y[i:i+len(x)]+=x
        y=polish(resample_poly(y,147,80));y=master(y,-18.);L=['zh','en'][en]
        mp3(y,f'{PUB}/studio/{id}{sfx}_{L}.mp3','48k',True,24000);f=f'{PUB}/studio/{id}_{L}.json'
        if sfx:o=json.load(open(f));o['clips']={**{k:v for k,v in o['clips'].items() if v.get('f')!=sfx[1:]},**{k:{**v,'f':sfx[1:]} for k,v in C.items()}}
        else:o=dict(dur=round(t,2),clips=C)
        json.dump(o,open(f,'w'))
        print(id,L,'%.1fs'%t,'lufs %.1f'%lufs(y),'听岔',bad,flush=True)
def verse(id,poem):
    J=json.load(open(f'{PUB}/cine/{id}.json'));LN=J['lines'];y=np.zeros(int(J['duration']*24000)+48000);T=[];w=[]
    for j,(l,t) in enumerate(zip(LN,poem['en'])):
        nx=LN[j+1]['start'] if j+1<len(LN) else J['duration'];room=nx-l['start']-.12;s=re.sub(r'[—:;,]+$','.',t.replace(' —',',').replace('’',"'").strip());sp=.80;s=s if s[-1] in '.?!' else s+'.'
        while 1:
            x=clean(narr.gen(s,ENV_,sp))
            if len(x)/24000<room or sp>1.25:break
            sp+=.06
        e=narr.wer(s,narr.hear_en(x));w.append(round(e,2));x=x/np.sqrt((x[abs(x)>.01]**2).mean())*.1;i=int(l['start']*24000);y[i:i+len(x)]+=x;T.append([l['start'],round(len(x)/24000,2)])
        if sp>1.1 or e>.3:print('  ',id,j,'speed %.2f room %.1f wer %.2f'%(sp,room,e),t)
    y=y[:int(J['duration']*24000)];z=polish(resample_poly(y,147,80));z=z+oaconvolve(filt(z,200),ir('hall').mean(1),axes=0)[:len(z)]*.08;mp3(master(z,-19.),f'{PUB}/cine/{id}_ve.mp3','56k',True,24000);J['en']=T;json.dump(J,open(f'{PUB}/cine/{id}.json','w'),ensure_ascii=False);print(id,'verse en wer',w,flush=True)
if __name__=='__main__':
    A=[a for a in sys.argv[1:] if a[0]!='-']
    if '--verse' in sys.argv:
        for k,p in js('books/tang/poems.js','p').items():
            if (not A or p['cine'] in A) and os.path.exists(f"{PUB}/cine/{p['cine']}.json"):verse(p['cine'],p)
    elif '--beats' in sys.argv or '--caps' in sys.argv:
        cp='--caps' in sys.argv;id=os.path.basename(A[0])[:-3].lstrip('_');d=js(os.path.relpath(A[0],ROOT+'/src'),"Object.fromEntries(Object.entries(p).map(([k,v])=>[k,{narr:v.narr,b:(v.beats||[]).filter((b)=>b.say).map((b)=>[b.id,b.say]),c:(v.beats||[]).filter((b)=>b.cap&&b.id).map((b)=>[b.id,b.cap])}]))")
        for k,v in d.items():
            q=v['c' if cp else 'b']
            if q and (len(A)<2 or k in A[1:]):story(v.get('narr') or f'{id}_{k}',None,[(a,b) for a,b in q],'_b' if cp else '')
    else:
        for k,s in js('studio/scripts.js','p').items():
            if not A or k in A:story(k,s)
