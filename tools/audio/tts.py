#!/usr/bin/env python3
"""制作期语音管线：稿子 -> mp3 + 句级时间轴。引擎可换，声音不变。说明见 docs/V2/AUDIO.md
  tts.py build 稿子.json [--provider voxcpm2] [--dry-run] [--only a,b] [--takes 2] [--allow-paid] [--dir 录音目录]
  tts.py studio c6_baidi [--lang zh,en]        直接读 src/studio/scripts.js（旧讲解稿），输出同名文件，可直接替换 V1 的旁白
  tts.py beats src/…/_xx.js [段…]              读节拍式影片稿
  tts.py ref 声音id [--lang zh] [--seeds 1,2,3,4] 造参考音候选（之后用 --pick 种子 定下来）
  tts.py sheet 稿子.json                       导出录音单（给真人录）
  tts.py voices
稿子.json: {"id":"ch6_narr","lang":"zh","clips":[{"id":"open","voice":"narr","text":"屏幕上的字","say":"念法（可省）","style":"语气（可省）","gap":0.35}]}
输出 <out>/<id>_<lang>.mp3 与 .json：{dur,clips:{id:{at,dur,s:[[a,b],…]}}}，与 V1 studio 的格式相同"""
import sys,os,math,json,re,hashlib,subprocess,time,argparse,glob
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(os.path.dirname(HERE));PUB=ROOT+'/public/assets/audio'
CACHE=os.environ.get('EOT_TTS_CACHE',HERE+'/out/tts');SCR='/tmp/claude-0/s/473412459574/scratchpad/v2'
CFG=json.load(open(HERE+'/voices.json',encoding='utf8'));VO=CFG['voices']
sha=lambda *a:hashlib.sha1(json.dumps(a,ensure_ascii=False,sort_keys=True).encode()).hexdigest()[:16]
is_en=lambda t:not re.search('[\u4e00-\u9fff]',t)
def fhash(p):return hashlib.sha1(open(p,'rb').read()).hexdigest()[:12] if p and os.path.exists(p) else None
def sents(t):
    if is_en(t):return [x.strip() for x in re.findall(r'[^.!?]+[.!?]+["”’]?\s*',t)] or [t]
    return re.findall(r'[^。！？；]+[。！？；…]+[”’]?',t) or [t]
def secs(t):return len(t.split())/2.55 if is_en(t) else len(re.findall('[\u4e00-\u9fff]',t))/4.1+.25*len(re.findall('[，。！？；…]',t))
# ================================================================ 引擎
class Provider:
    """一个引擎要会三件事：key(任务) 决定缓存；run(任务表) 把每条写成 job['out'] 的 wav；cost(字数) 估价（美元）"""
    id='';batches=0;paid=False;rtf=1.;env=None
    def params(s,j):return {}
    def cost(s,chars):return 0.
    def run(s,jobs):raise NotImplementedError
class Worker(Provider):
    """本机大模型：一次装载做完整张清单。flock 排队，避免和出图模型抢内存"""
    def run(s,jobs):
        c=CFG['engines'][s.id];os.makedirs(CACHE,exist_ok=True);f=f'{CACHE}/jobs_{s.id}_{os.getpid()}.json';py=os.environ.get('EOT_AI_PY',c.get('python',SCR+'/ai/bin/python'));lock=os.environ.get('EOT_LOCK',SCR+'/heavy.lock')
        json.dump(dict(engine=s.id,model=os.environ.get('EOT_'+s.id.upper(),c['model']),threads=c.get('threads',3),jobs=[dict(s.params(j),out=j['out'],text=j['say'],seed=j['seed']) for j in jobs]),open(f,'w'),ensure_ascii=False)
        cmd=[py,HERE+'/tts_worker.py',f];cmd=['flock',lock]+cmd if os.path.isdir(os.path.dirname(lock)) else cmd
        for r in range(200):         # 一批不超过 8 分钟，批间放开锁，让别的模型插进来
            left=sum(not os.path.exists(j['out']) for j in jobs)
            if not left or(s.batches and r>=s.batches):break
            if r:time.sleep(30)
            with open(f'{CACHE}/{s.id}.log','a') as lg:
                p=subprocess.Popen(cmd,stdout=subprocess.PIPE,stderr=lg,text=True)
                for l in p.stdout:
                    if l.startswith('{'):print('  ',l.strip(),flush=True)
                if p.wait() or sum(not os.path.exists(j['out']) for j in jobs)==left:raise SystemExit(f'{s.id} 没有进展（退出码 {p.returncode}），看 {CACHE}/{s.id}.log')
        os.remove(f)
class Vox(Worker):
    id='voxcpm2';rtf=5.5
    def params(s,j):
        v=j['v'];r=(v.get('ref') or {}).get(j['lang']) or (v.get('ref') or {}).get('zh');c=CFG['engines'][s.id];o=dict(cfg=v.get('cfg',c.get('cfg',2.)),steps=v.get('steps',c.get('steps',10)))
        if r:o.update(ref=HERE+'/'+r['file'],style=j['style'] or None,ref_text=r['text'] if not j['style'] and r.get('lang',j['lang'])==j['lang'] else None)
        else:o['style']='，'.join(x for x in(v['design'],j['style']) if x)
        return o
class Qwen(Worker):
    id='qwen3';rtf=4.
    def params(s,j):q=j['v'].get('qwen3',{});return dict(speaker=q.get('speaker','serena'),style=j['style'] or q.get('style'),lang='English' if j['lang']=='en' else 'Chinese')
class Kokoro(Provider):
    id='kokoro';rtf=.3
    def params(s,j):return dict(sid=j['v'].get('kokoro',{}).get(j['lang'],2 if j['lang']=='en' else 32),speed=j['v'].get('kokoro',{}).get('speed',.9))
    def run(s,jobs):
        import narr,soundfile as sf
        for j in jobs:
            p=s.params(j);t=j['say']
            if j['lang']!='en':
                for a,b in narr.SUB:t=t.replace(a,b)
            sf.write(j['out'],narr.gen(t,p['sid'],p['speed']),24000,subtype='FLOAT')
class External(Provider):
    """真人录音或别处合成好的文件：目录里放 <稿子id>_<段id>.wav/mp3/flac，或 <段id>.*；缺的列出来"""
    id='external';rtf=0.;dir=None
    def find(s,j):
        for n in(f"{j['script']}_{j['id']}_{j['lang']}",f"{j['script']}_{j['id']}",f"{j['id']}_{j['lang']}",j['id']):
            for e in('wav','flac','mp3','m4a','ogg'):
                p=f'{s.dir}/{n}.{e}'
                if os.path.exists(p):return p
    def params(s,j):p=s.find(j);return dict(src=fhash(p) if p else 'missing')
    def run(s,jobs):
        miss=[]
        for j in jobs:
            p=s.find(j)
            if p:subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p,'-ac','1','-ar','48000','-c:a','pcm_f32le',j['out']],check=True)
            else:miss.append(j)
        if miss:raise SystemExit('缺录音：\n'+'\n'.join(f"  {j['script']}_{j['id']}  [{j['voice']}] {j['text']}" for j in miss))
class Inworld(Provider):
    """付费接口。写好了，没有调用过；启用前对照官方文档核对端点、字段和价格（engines.inworld 里改）"""
    id='inworld';paid=True;env='INWORLD_API_KEY';rtf=.2
    def params(s,j):c=CFG['engines']['inworld'];q=j['v'].get('inworld',{});return dict(voiceId=q.get('voiceId'),modelId=q.get('modelId',c['model']),temperature=q.get('temperature',1.0))
    def cost(s,chars):return chars/1e6*CFG['engines']['inworld']['usd_per_mchar']
    def run(s,jobs):
        import urllib.request as U,base64
        for j in jobs:
            p=s.params(j)
            if not p['voiceId']:raise SystemExit(f"声音 {j['voice']} 没有配 inworld.voiceId")
            r=U.Request(CFG['engines']['inworld']['url'],json.dumps(dict(text=j['say'],audioConfig=dict(audioEncoding='LINEAR16',sampleRateHertz=48000),**p)).encode(),{'Authorization':'Basic '+os.environ[s.env],'Content-Type':'application/json'})
            open(j['out']+'.raw','wb').write(base64.b64decode(json.load(U.urlopen(r,timeout=120))['audioContent']));subprocess.run(['ffmpeg','-y','-loglevel','error','-i',j['out']+'.raw','-ac','1','-ar','48000','-c:a','pcm_f32le',j['out']],check=True);os.remove(j['out']+'.raw')
PROV={c.id:c for c in(Vox,Qwen,Kokoro,External,Inworld)}
# ================================================================ 稿子 -> 任务
def pieces(t,cap):
    """太长的一段在句号处分开合成；能不拆就不拆——一口气讲下来，句尾才不会个个一样"""
    o=[];b=''
    for s in sents(t):
        if b and secs(b+s)>cap:o.append(b);b=''
        b+=(' ' if b and is_en(s) else '')+s
    return o+[b] if b else o
def jobs_of(S,P,takes):
    J=[];cap=CFG['engines'].get(P.id,{}).get('max_sec',24)
    for c in S['clips']:
        v=VO[c.get('voice','narr')];lang=S.get('lang') or('en' if is_en(c['text']) else 'zh');say=c.get('say') or c['text']
        for a,b in CFG.get('say',{}).get(lang,{}).items():say=say.replace(a,b)
        import align;en=lang=='en';W=align.units(c['text'],en);W=W if len(W)==len(align.units(say,en)) else None;at=0
        for k,t in enumerate([say] if P.id=='external' else pieces(say,cap)):
            nu=len(align.units(t,en));alt=W and W[at:at+nu];at+=nu
            for n in range(1 if P.id in('external','kokoro') else takes):
                j=dict(script=S['id'],id=c['id'],part=k,take=n,voice=c.get('voice','narr'),v=v,lang=lang,text=c['text'],say=t,alt=alt,style=c.get('style') or v.get('style',''),seed=c.get('seed',v.get('seed',1))+n*101)
                pr=P.params(j);j['out']=f"{CACHE}/{sha(P.id,CFG['engines'].get(P.id,{}).get('rev',1),{k:v for k,v in pr.items() if k!='ref'},fhash(pr.get('ref')),t,j['seed'] if P.id not in('external','kokoro') else 0)}.wav";J.append(j)
    return J
def report(P,J):
    todo=[j for j in J if not os.path.exists(j['out'])];ch=sum(len(j['say']) for j in todo);d=sum(secs(j['say']) for j in todo)
    print(f"{P.id}{'（付费）' if P.paid else ''}：{len({(j['id'],j['part']) for j in J})} 段 × {len({j['take'] for j in J})} 遍；要合成 {len(todo)} 条 {ch} 字符，约 {d:.0f} 秒音频，本机约 {d*P.rtf/60:.1f} 分钟；缓存命中 {len(J)-len(todo)} 条；接口费用估计 ${P.cost(ch):.4f}");return todo
def guard(P,a):
    if P.paid and not(a.allow_paid and os.environ.get(P.env)):raise SystemExit(f'{P.id} 要花钱，已停。确实要用：加 --allow-paid，并在环境变量 {P.env} 里放密钥（不要写进文件）')
# ================================================================ 挑、修、拼
def load(p):
    import soundfile as sf,numpy as np
    x,sr=sf.read(p);return (x if x.ndim<2 else x.mean(1)).astype(np.float64),sr
def tidy(x,sr,rate=1.):
    """去首尾静音、去直流、可选变速（不变调）"""
    import numpy as np,align,soundfile as sf
    if abs(rate-1)>.005:
        t=f'{CACHE}/_r{os.getpid()}.wav';sf.write(t,x,sr,subtype='FLOAT');subprocess.run(['ffmpeg','-y','-loglevel','error','-i',t,'-af',f'atempo={rate}','-c:a','pcm_f32le',t+'.o.wav'],check=True);x,_=load(t+'.o.wav');os.remove(t);os.remove(t+'.o.wav')
    q,_=align.quiet(x,sr,-42);v=np.nonzero(~q)[0]
    if len(v):x=x[max(0,int((v[0]*.01-.04)*sr)):int((v[-1]*.01+.16)*sr)].copy()
    a,b=int(.008*sr),int(.05*sr);x[:a]*=np.linspace(0,1,a);x[-b:]*=np.linspace(1,0,b);return x-x.mean()
def breathe(x,sr,text,comma=.22,stop=.5):
    """标点处换气：逗号顿号处原有的空隙撑到 comma 秒，句末撑到 stop 秒。只拉长已经安静的地方，连着念的不硬切；长了的不动"""
    import align,numpy as np,difflib
    y=align.to16(x,sr);_,tok,ts=align.hear(y,16000);cj=lambda c:'\u4e00'<=c<='\u9fff';tk=[(a,b) for w,b in zip(tok,ts) for a in w if cj(a)];T=[];P={}
    for c in text:
        if cj(c):T.append(c)
        elif T and c in '。！？…':P[len(T)]=stop
        elif T and c in '，：；、—':P.setdefault(len(T),comma)
    Q,_=align.quiet(y,16000,-34);m={}
    for b in difflib.SequenceMatcher(None,[a for a,_ in tk],T,autojunk=False).get_matching_blocks():
        for i in range(b.size):m[b.b+i]=tk[b.a+i][1]
    ins=[]
    for p,want in P.items():
        if p not in m or p-1 not in m:continue
        a,b=int(m[p-1]*100)+6,int(m[p]*100)+5;best=(0,0);i=a
        while i<min(b,len(Q)):
            if Q[i]:
                k=i
                while k<min(b+4,len(Q)) and Q[k]:k+=1
                best=max(best,(k-i,i));i=k
            i+=1
        have=best[0]*.01
        if .03<=have<want:ins.append((int((best[1]+best[0]/2)*.01*sr),int((want-have)*sr)))
    f=int(.006*sr);out=[];q=0
    for at,n in sorted(ins):
        a=x[q:at].copy();a[-f:]*=np.linspace(1,0,min(f,len(a)));out+=[a,np.zeros(n,x.dtype)];x[at:at+f]=x[at:at+f]*np.linspace(0,1,len(x[at:at+f]));q=at
    return np.concatenate(out+[x[q:]]) if out else x
def score(j,ref):
    """越小越好：错字 + 离参考音色太远 + 语速离谱。听不见，只能防错，不能替耳朵挑好坏"""
    import align,numpy as np
    x,sr=load(j['out']);x=tidy(x,sr,j['v'].get('rate',1.));x=breathe(x,sr,j['say'],j['v']['comma']) if j['v'].get('comma') and j['lang']=='zh' else x;seg,err,txt=align.segment(x,sr,sents(j['say']),j.get('alt'));sim=1.
    if ref is not None:
        import voice_check as C;sim=float(C.emb(align.to16(x,sr))@ref)
    r=len(x)/sr/max(.5,secs(j['say']));return err*4+max(0,.62-sim)*3+max(0,abs(np.log(r))-.35)+(0 if seg else 1),dict(x=x,sr=sr,seg=seg,err=err,sim=round(sim,2),heard=txt,ratio=round(r,2))
def build(S,P,a,outdir,name=None):
    J=jobs_of(S,P,a.takes);todo=report(P,J)
    if a.dry_run:return
    guard(P,a);os.makedirs(CACHE,exist_ok=True)
    if todo:P.run(todo)
    import numpy as np;from lib import master,mp3,resample_poly,lufs;from explain import polish;import voice_check as C,align
    refs={}
    def ref(v,lang):
        r=(VO[v].get('ref') or {}).get(lang) or (VO[v].get('ref') or {}).get('zh')
        if (v,lang) not in refs:refs[v,lang]=C.emb(align.to16(*load(HERE+'/'+r['file']))) if r and P.id=='voxcpm2' else None
        return refs[v,lang]
    T=.05;Y=[];CL={};bad=[]
    for c in S['clips']:
        at=T;tm=[];parts=sorted({j['part'] for j in J if j['id']==c['id']})
        for k in parts:
            R=sorted((score(j,ref(j['voice'],j['lang'])) for j in J if j['id']==c['id'] and j['part']==k),key=lambda r:r[0])[0][1];say=next(j['say'] for j in J if j['id']==c['id'] and j['part']==k)
            if R['err']>.12 or not R['seg']:bad.append((c['id'],round(float(R['err']),2),R['heard']))
            x,sr=R['x'],R['sr'];act=x[abs(x)>.01*abs(x).max()];x=x/np.sqrt((act**2).mean())*.1;d=len(x)/sr;Y.append((T,x,sr));tm+=[[round(T-at+p,2),round(T-at+q,2)] for p,q in(R['seg'] or [[0,d]])];T+=d+(.34 if k!=parts[-1] else 0)
        # 屏幕字幕按 text 的句子数取时间；念法 say 句数不同就摊平
        n=len(sents(c['text']))
        if n!=len(tm):e=[secs(s) for s in sents(c['text'])];z=sum(e);w=tm[-1][1];p=0;tm=[[round(p0/z*w,2),round((p0+q)/z*w,2)] for q,p0 in zip(e,[sum(e[:i]) for i in range(n)])]
        CL[c['id']]=dict(at=round(at,3),dur=tm[-1][1],s=tm);T=at+max(T-at,tm[-1][1])+c.get('gap',S.get('gap',.35))
    sr=Y[0][2];y=np.zeros(int((T+.4)*sr))
    for t0,x,_ in Y:i=int(t0*sr);y[i:i+len(x)]+=x
    y=y if sr==44100 else resample_poly(y,44100//math.gcd(sr,44100),sr//math.gcd(sr,44100));y=master(polish(y) if P.id!='external' else y,-18.);L=S.get('lang') or 'zh';os.makedirs(outdir,exist_ok=True);f=f"{outdir}/{name or S['id']+'_'+L}"
    mp3(y,f+'.mp3','64k',True,44100);json.dump(dict(dur=round(T,2),clips=CL),open(f+'.json','w'));print(f+'.mp3','%.1f 秒 LUFS %.1f'%(T,lufs(y)),'听岔' if bad else '都听对了',bad or '',flush=True)
def nodejs(f,e):return json.loads(subprocess.check_output(['node','--input-type=module','-e',f"import p from '{ROOT}/{f}';console.log(JSON.stringify({e}))"]))
def make_ref(a):
    """造参考音：同一段稿子、同一句描述、几个种子；挑中一个存成 voices/<id>_<lang>.flac，以后都照它克隆"""
    v=VO[a.what[0]];lang=a.lang.split(',')[0];t=CFG['ref_text'][v.get('ref_text',lang)] if isinstance(CFG['ref_text'].get(lang),str) else CFG['ref_text'][lang];out=f"{ROOT}/out/v2/voice/ref/{a.what[0]}_{lang}";os.makedirs(os.path.dirname(out),exist_ok=True)
    if a.pick:
        x,sr=load(f'{out}_s{a.pick}.wav');import soundfile as sf;x=tidy(x,sr);os.makedirs(HERE+'/voices',exist_ok=True);sf.write(f'{HERE}/voices/{a.what[0]}_{lang}.flac',x/abs(x).max()*.8,sr);v.setdefault('ref',{})[lang]=dict(file=f'voices/{a.what[0]}_{lang}.flac',text=t,seed=a.pick,lang=lang);json.dump(CFG,open(HERE+'/voices.json','w'),ensure_ascii=False,indent=1);return print('已定',v['ref'][lang])
    Vox().run([dict(v={k:x for k,x in v.items() if k!='ref'},lang=lang,style='',say=t,seed=int(s),out=f'{out}_s{s}.wav') for s in a.seeds.split(',')])
def main():
    p=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter);p.add_argument('cmd',choices=['build','studio','beats','ref','sheet','voices']);p.add_argument('what',nargs='*')
    p.add_argument('--provider');p.add_argument('--dry-run',action='store_true');p.add_argument('--allow-paid',action='store_true');p.add_argument('--only');p.add_argument('--takes',type=int,default=2);p.add_argument('--dir');p.add_argument('--out');p.add_argument('--lang',default='zh,en');p.add_argument('--voice',default='narr');p.add_argument('--seeds',default='1,2,3,4');p.add_argument('--pick',type=int);a=p.parse_args()
    if a.cmd=='voices':
        for k,v in VO.items():print(k,'|',v['name'],'|',v.get('provider',CFG['provider']),'| 参考音',list((v.get('ref') or {})) or '还没有')
        return
    if a.cmd=='ref':return make_ref(a)
    P=PROV[a.provider or CFG['provider']]();P.dir=a.dir
    if P.id=='external' and not a.dir and a.cmd!='sheet':raise SystemExit('external 要用 --dir 指定录音目录')
    if a.cmd in('build','sheet'):
        S=json.load(open(a.what[0],encoding='utf8'))
        if a.only:S['clips']=[c for c in S['clips'] if c['id'] in a.only.split(',')]
        if a.cmd=='sheet':return print('文件名\t谁\t语气\t台词\n'+'\n'.join(f"{S['id']}_{c['id']}.wav\t{VO[c.get('voice','narr')]['name']}\t{c.get('style') or VO[c.get('voice','narr')].get('style','')}\t{c['text']}" for c in S['clips']))
        return build(S,P,a,a.out or PUB+'/v2/voice')
    L=a.lang.split(',')
    if a.cmd=='studio':
        for k,s in nodejs('src/studio/scripts.js','p').items():
            if a.what and k not in a.what:continue
            for l in L:e=l=='en';build(dict(id=k,lang=l,clips=[dict(id=i,voice=a.voice,text=t[e]) for i,t in [('hook',s['hook'])]+[(f'g{i}',g['say']) for i,g in enumerate(s['groups'])]+[('fact',s['fact']),('lie',s['lie'])]]),P,a,a.out or PUB+'/studio')
    if a.cmd=='beats':
        f=os.path.relpath(os.path.abspath(a.what[0]),ROOT);b=os.path.basename(f)[:-3].lstrip('_')
        for k,v in nodejs(f,"Object.fromEntries(Object.entries(p).map(([k,v])=>[k,{narr:v.narr,b:(v.beats||[]).filter((b)=>b.say).map((b)=>[b.id,b.say]),c:(v.beats||[]).filter((b)=>b.cap&&b.id).map((b)=>[b.id,b.cap])}]))").items():
            if not v['b'] or not(len(a.what)<2 or k in a.what[1:]):continue
            n=v.get('narr') or f'{b}_{k}';o=a.out or PUB+'/studio';S=lambda id,q,l:dict(id=id,lang=l,clips=[dict(id=i,voice=a.voice,text=t[l=='en']) for i,t in q])
            for l in L:
                build(S(n,v['b'],l),P,a,o)
                if v['c'] and not a.dry_run:   # 后来补的句子（cap）另存一条 …_b_<语言>.mp3，时间并进同一份 json，记 f:'b'
                    build(S(n+'_b',v['c'],l),P,a,o);g=f'{o}/{n}_b_{l}.json';M=json.load(open(f'{o}/{n}_{l}.json'));M['clips'].update({q:{**c,'f':'b'} for q,c in json.load(open(g))['clips'].items()});json.dump(M,open(f'{o}/{n}_{l}.json','w'));os.remove(g)
if __name__=='__main__':main()
