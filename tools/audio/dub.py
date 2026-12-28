#!/usr/bin/env python3
"""批量配音：按章把剧本里的台词列成清单，分批合成，随时能停、能续。
  dub.py list ch6 [--who 旁白,李白]   剧本 → tools/audio/dub/ch6.json。重跑会保留你在清单里改过的 say/style/voice/skip
  dub.py plan ch6                     多少句、多少分钟、分几批、谁还没有声音。不装模型
  dub.py run ch6 [--batches 1]        合成。每批 ≤8 分钟就退出并放开 heavy.lock，歇 30 秒再排队；已有的跳过
  dub.py pack ch6                     挑最好的一遍、统一响度 → public/assets/audio/v2/voice/ch6/<id>.mp3 + index.json；听写对不上的列出来
  dub.py status
章名可以写 all。清单格式见 docs/V2/AUDIO.md"""
import sys,os,json,re,hashlib,glob,argparse,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import tts
D=tts.HERE+'/dub';CH=tts.ROOT+'/src/books/tang/chapters';OUT=tts.PUB+'/v2/voice';BATCH=400
CAST=tts.CFG['cast']
def src(c):
    for f in(f'{CH}/{c}_v2.story',f'{CH}/{c}.story'):
        if os.path.exists(f):return f
    raise SystemExit('没有这一章：'+c)
def clean(t):return re.sub(r'\[\[(.*?)(\|.*?)?\]\]',r'\1',t).strip()
def parse(f):
    """旁白「: 」与心里话「> 」都是修复师本人；「名字: 」是对白。带 {变量} 的整句存不下来，跳过并计数"""
    L=[];node='';var=0
    for l in open(f,encoding='utf8'):
        s=l.strip()
        if s.startswith('## '):node=s[3:].strip();continue
        m=re.match(r'(:|>)\s+(.*)',s) or re.match(r'([^\s:：@#>/*?\-|=]{1,8}):\s+(.*)',s)
        if not m:continue
        who='旁白' if m[1]==':' else '心里话' if m[1]=='>' else m[1];t=clean(m[2])
        if not re.search('[\u4e00-\u9fff]',t):continue
        if '{' in t:var+=1;continue
        L.append((node,who,t))
    return L,var
def voice(ch,who):
    c=CAST.get(who);return c.get(ch,c.get('*')) if isinstance(c,dict) else c
key=lambda who,t:hashlib.sha1(f'{who}|{t}'.encode()).hexdigest()[:10]
path=lambda c:f'{D}/{c}.json'
def load(c):
    if not os.path.exists(path(c)):raise SystemExit(f'先跑 dub.py list {c}')
    return json.load(open(path(c),encoding='utf8'))
def make(c,who):
    f=src(c);L,var=parse(f);old={x['id']:x for x in(load(c)['lines'] if os.path.exists(path(c)) else [])};seen=set();o=[]
    for node,w,t in L:
        k=key(w,t)
        if k in seen or(who and w not in who):continue
        seen.add(k);p=old.get(k,{});o.append(dict(id=k,node=node,who=w,voice=p.get('voice') or voice(c,w),text=t,say=p.get('say',''),style=p.get('style',''),**({'skip':True} if p.get('skip') else {})))
    os.makedirs(D,exist_ok=True);json.dump(dict(chapter=c,lang='zh',source=os.path.relpath(f,tts.ROOT),variable_lines_skipped=var,lines=o),open(path(c),'w'),ensure_ascii=False,indent=0);print(path(c),len(o),'句，含变量跳过',var)
def script(c):
    J=load(c);return dict(id=c,lang=J['lang'],clips=[dict(id=x['id'],voice=x['voice'],text=x['text'],**({'say':x['say']} if x['say'] else {}),**({'style':x['style']} if x['style'] else {})) for x in J['lines'] if x['voice'] and not x.get('skip')]),J
def plan(c,P,takes):
    S,J=script(c);A=tts.jobs_of(S,P,takes);T=[j for j in A if not os.path.exists(j['out'])];d=sum(tts.secs(j['say'])+.4 for j in T);W={}
    for x in J['lines']:
        if not x['voice']:W[x['who']]=W.get(x['who'],0)+1
    n=math.ceil((d*P.rtf)/(BATCH-25)) if d else 0;print(f"{c}: {len(S['clips'])} 句可配，{len(A)} 条任务，已做 {len(A)-len(T)}，还要 {len(T)} 条 ≈ {d/60:.1f} 分钟音频 ≈ {d*P.rtf/60:.0f} 分钟机时，约 {n} 批；还没有声音的角色：{W or '无'}");return A,T
def pack(c,P,takes):
    import numpy as np,align,voice_check as C,soundfile as sf;from lib import mp3,resample_poly,limit,lufs,filt
    S,J=script(c);A=tts.jobs_of(S,P,takes);os.makedirs(f'{OUT}/{c}',exist_ok=True);I={};bad=[];miss=0;ref={}
    for x in S['clips']:
        B=[j for j in A if j['id']==x['id']]
        if not all(os.path.exists(j['out']) for j in B):miss+=1;continue
        r=(tts.VO[x['voice']].get('ref') or {}).get('zh')
        if x['voice'] not in ref:ref[x['voice']]=C.emb(align.to16(*tts.load(tts.HERE+'/'+r['file']))) if r and P.id=='voxcpm2' else None
        Y=[];at=0;sg=[]
        for k in sorted({j['part'] for j in B}):
            j,(q,R)=min(((j,tts.score(j,ref[x['voice']])) for j in B if j['part']==k),key=lambda z:z[1][0]);y=R['x'];sr=R['sr'];Y+=[y,np.zeros(int(.3*sr))];sg+=[[round(at+a,2),round(at+b,2)] for a,b in(R['seg'] or [[0,len(y)/sr]])];at+=len(y)/sr+.3
            if R['err']>.12 or not R['seg']:bad.append(dict(id=x['id'],who=x['voice'],text=j['say'],heard=R['heard'],err=round(float(R['err']),2)))
        y=np.concatenate(Y[:-1]);g=math.gcd(sr,44100);y=filt(resample_poly(y,44100//g,sr//g),50,None,2);y=y*10**((-20-lufs(np.stack([y,y],1)))/20);y=limit(y,.85) if abs(y).max()>.85 else y;mp3(y,f"{OUT}/{c}/{x['id']}.mp3",'64k',True,44100);I[x['id']]=dict(dur=round(len(y)/44100,2),s=sg)
    json.dump(dict(chapter=c,key='sha1(角色|正文)[:10]',lines=I),open(f'{OUT}/{c}/index.json','w'),ensure_ascii=False);json.dump(bad,open(f'{D}/{c}_要听.json','w'),ensure_ascii=False,indent=1);print(f'{c}: 出 {len(I)} 句，未合成 {miss} 句，听写对不上 {len(bad)} 句 → {D}/{c}_要听.json')
def main():
    p=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter);p.add_argument('cmd',choices=['list','plan','run','pack','status']);p.add_argument('ch',nargs='*');p.add_argument('--who');p.add_argument('--takes',type=int,default=1);p.add_argument('--batches',type=int,default=0);p.add_argument('--provider',default=tts.CFG['provider']);p.add_argument('--dir');p.add_argument('--allow-paid',action='store_true');a=p.parse_args()
    P=tts.PROV[a.provider]();P.dir=a.dir;P.batches=a.batches;C=a.ch
    if C==['all'] or a.cmd=='status':C=sorted({os.path.basename(f)[:-6].replace('_v2','') for f in glob.glob(CH+'/*.story')}) if a.cmd=='list' else sorted(os.path.basename(f)[:-5] for f in glob.glob(D+'/ch*.json') if '_要听' not in f)
    for c in C:
        if a.cmd=='list':make(c,a.who and a.who.split(','))
        elif a.cmd in('plan','status'):plan(c,P,a.takes)
        elif a.cmd=='pack':pack(c,P,a.takes)
        else:
            tts.guard(P,a);A,T=plan(c,P,a.takes)
            if T:os.makedirs(tts.CACHE,exist_ok=True);T.sort(key=lambda j:j['voice']);P.run(T)
if __name__=='__main__':main()
