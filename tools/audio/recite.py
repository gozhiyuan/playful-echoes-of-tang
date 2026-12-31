#!/usr/bin/env python3
"""用 V2 的声音重念影片里的诗句 → out/lines_raw/<片>_<i>.wav（48k），之后 chant.py 套上吟法、cine.py <片> --retime 重混、cine_cut.py 重剪短版。
  recite.py [片…] [--takes 3]    不写片名就全部。念法、声音、语气在 recite_lines.py。
挑法：每句两种念法（照语气念、慢念带顿）各录几遍；错字、快慢、像不像本人、自然度预测（UTMOS）、放不放得进原来的时间。听不见，最后还得有人听一遍。"""
import sys,os,argparse,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import tts,numpy as np,soundfile as sf
from recite_lines import LINES
import re
CJ='[\u4e00-\u9fff]'
def slow(t,st):
    """慢念：五言二三、七言四三处轻轻一顿，语气换成朗诵。三三句（岑夫子，丹丘生）本来就有停，不再加"""
    q=[]
    for a in re.findall(CJ+'+[^\u4e00-\u9fff]*',t):
        n=len(re.findall(CJ,a));k={5:2,7:4}.get(n);q.append(a[:k]+'，'+a[k:] if k else a)
    m='，'.join(x for x in re.split('[，]',st) if x not in('念诗','慢'));return ''.join(q),'朗诵古诗，语速很慢，每个字拖长，'+m
def pause(x,sr,most=.34):
    """句中顿得太久就收到 most 秒"""
    import align;Q,_=align.quiet(align.to16(x,sr),16000,-34);cut=[];i=8
    while i<len(Q)-8:
        if Q[i]:
            k=i
            while k<len(Q) and Q[k]:k+=1
            if k<len(Q)-8 and (k-i)*.01>most:m=(i+k)/2;h=((k-i)*.01-most)/2;cut.append((int((m*.01-h)*sr),int((m*.01+h)*sr)))
            i=k
        i+=1
    f=int(.006*sr)
    for a,b in reversed(cut):l=x[:a].copy();r=x[b:].copy();l[-f:]*=np.linspace(1,0,f);r[:f]*=np.linspace(0,1,f);x=np.concatenate([l,r])
    return x
PUB=tts.ROOT+'/public/assets/audio/cine/'
def main():
    a=argparse.ArgumentParser();a.add_argument('film',nargs='*');a.add_argument('--takes',type=int,default=2);a.add_argument('--lines',default='',help='只重念这几句的序号，逗号隔开');a.add_argument('--pace',type=float,default=.45,help='每个字该占几秒（五言；七言少一成）');a=a.parse_args();F=a.film or list(LINES)
    P=next(c for c in vars(tts).values() if isinstance(c,type) and getattr(c,'id',None)=='voxcpm2')();J={}
    for f in F:v,_,L=LINES[f];J[f]=tts.jobs_of(dict(id='recite_'+f,lang='zh',clips=[dict(id=str(i),voice=v,text=t,say=s or t,style=st) for i,(t,s,st) in enumerate(L)]),P,a.takes)+tts.jobs_of(dict(id='recite_'+f,lang='zh',clips=[dict(id=f'{i}s',voice=v,text=t,say=slow(s or t,st)[0],style=slow(s or t,st)[1]) for i,(t,s,st) in enumerate(L)]),P,a.takes)
    W=set(a.lines.split(',')) if a.lines else None
    if W:J={f:[j for j in q if j['id'].rstrip('s') in W] for f,q in J.items()}
    todo=[j for f in F for j in J[f] if not os.path.exists(j['out'])];os.makedirs(tts.CACHE,exist_ok=True)
    if todo:P.run(todo)
    import voice_check as C,align
    for f in F:
        v,name,L=LINES[f];r=tts.VO[v]['ref']['zh'];ref=C.emb(align.to16(*tts.load(tts.HERE+'/'+r['file'])));T=json.load(open(PUB+f+'.json'));S=[l['start'] for l in T['lines']]+[T['duration']]
        for i in range(len(L)):
            if W and str(i) not in W:continue
            R=[]
            for j in J[f]:
                if j['id'].rstrip('s')!=str(i) or not os.path.exists(j['out']):continue
                s,q=tts.score(j,ref);n=len(re.findall(CJ,L[i][0]));want=a.pace*n*(.9 if n>=7 else 1);e=np.convolve(abs(q['x']),np.ones(960)/960,'same');k=np.flatnonzero(e>e.max()*.04);q['x']=pause(q['x'][max(0,k[0]-1440):k[-1]+2880],q['sr']);d=len(q['x'])/q['sr'];lag=max(0,1-d/want);room=S[i+1]-S[i]-.25
                if lag>.04 and s<1:q['x']=tts.tidy(q['x'],q['sr'],max(.88,1-lag));d=len(q['x'])/q['sr'];lag=max(0,1-d/want)
                u=C.utmos(align.to16(q['x'],q['sr']));R.append((s+max(0,d-room)*3-.35*(u-3)+lag*3,s,u,d,room,{**q,'k':j['id'][-1]=='s'}))
            R.sort(key=lambda z:z[0]);_,s,u,d,room,q=R[0];print(f,i,'分%.2f 自然%.2f 错%.2f 像%.2f %.2f/%.2f秒'%(s,u,q['err'],q['sim'],d,room),'慢' if q['k'] else '原',q['heard'],'!! 放不下' if d>room else '',flush=True)
            x=q['x'];sr=q['sr'];x=x*(.1/np.sqrt((x[abs(x)>.02*abs(x).max()]**2).mean()));assert sr==48000;sf.write(f'{tts.HERE}/out/lines_raw/{name}_{i}.wav',x.astype(np.float32),sr,subtype='FLOAT')
if __name__=='__main__':main()
