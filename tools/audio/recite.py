#!/usr/bin/env python3
"""用 V2 的声音重念影片里的诗句 → out/lines/<片>_<i>.wav，之后 cine.py <片> --retime 重混。
  recite.py c6_baidi [--takes 4]。句子的念法（多音字）、声音、语气写在下面 S 里。"""
import sys,os,argparse
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import tts,numpy as np,soundfile as sf
S={'c6_baidi':('libai59',[
 ('朝辞白帝彩云间，','招辞白帝彩云间。','在船头念诗，声音不高，像刚醒，慢，清清楚楚'),
 ('千里江陵一日还。','千里江陵一日环。','念诗，越念越轻快，忍不住笑'),
 ('两岸猿声啼不住，','两岸猿声啼不住。','念诗，迎着风，稍快'),
 ('轻舟已过万重山。','轻舟已过万虫山。','念诗，忽然慢下来，松了一口气，很轻')])}
def main():
    a=argparse.ArgumentParser();a.add_argument('film');a.add_argument('--takes',type=int,default=4);a=a.parse_args();v,L=S[a.film]
    P=next(c for c in vars(tts).values() if isinstance(c,type) and getattr(c,'id',None)=='voxcpm2')()
    sc=dict(id='recite_'+a.film,lang='zh',clips=[dict(id=str(i),voice=v,text=t,say=s,style=st) for i,(t,s,st) in enumerate(L)])
    J=tts.jobs_of(sc,P,a.takes);todo=[j for j in J if not os.path.exists(j['out'])];os.makedirs(tts.CACHE,exist_ok=True)
    if todo:P.run(todo)
    import voice_check as C,align;from lib import resample_poly
    r=tts.VO[v]['ref']['zh'];ref=C.emb(align.to16(*tts.load(tts.HERE+'/'+r['file'])))
    for i in range(len(L)):
        R=sorted((tts.score(j,ref) for j in J if j['id']==str(i)),key=lambda q:q[0])
        for s,q in R:print(i,'%.2f'%s,'错%.2f'%q['err'],'像%.2f'%q['sim'],'%.2f秒'%(len(q['x'])/q['sr']),q['heard'])
        x,sr=R[0][1]['x'],R[0][1]['sr'];f=f'{tts.HERE}/out/lines/{a.film}_{i}.wav';old,_=tts.load(f) if os.path.exists(f) else (None,0)
        rms=lambda z:np.sqrt((z[abs(z)>.02*abs(z).max()]**2).mean());x=resample_poly(x,1,sr//24000) if sr%24000==0 else resample_poly(x,24000,sr)
        if old is not None and not os.path.exists(f+'.v1'):os.rename(f,f+'.v1')
        x=x*((rms(old) if old is not None else .1)/rms(x));sf.write(f,x.astype(np.float32),24000,subtype='FLOAT')
if __name__=='__main__':main()
