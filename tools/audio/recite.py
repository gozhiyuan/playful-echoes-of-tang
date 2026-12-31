#!/usr/bin/env python3
"""用 V2 的声音重念影片里的诗句 → out/lines/<片>_<i>.wav（48k），之后 cine.py <片> --retime 重混、cine_cut.py 重剪短版。
  recite.py [片…] [--takes 3]    不写片名就全部。念法、声音、语气在 recite_lines.py。
挑法：错字、像不像本人、自然度预测（UTMOS）、放不放得进原来的时间。听不见，最后还得有人听一遍。"""
import sys,os,argparse,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import tts,numpy as np,soundfile as sf
from recite_lines import LINES
PUB=tts.ROOT+'/public/assets/audio/cine/'
def main():
    a=argparse.ArgumentParser();a.add_argument('film',nargs='*');a.add_argument('--takes',type=int,default=3);a=a.parse_args();F=a.film or list(LINES)
    P=next(c for c in vars(tts).values() if isinstance(c,type) and getattr(c,'id',None)=='voxcpm2')();J={}
    for f in F:v,_,L=LINES[f];J[f]=tts.jobs_of(dict(id='recite_'+f,lang='zh',clips=[dict(id=str(i),voice=v,text=t,say=s or t,style=st) for i,(t,s,st) in enumerate(L)]),P,a.takes)
    todo=[j for f in F for j in J[f] if not os.path.exists(j['out'])];os.makedirs(tts.CACHE,exist_ok=True)
    if todo:P.run(todo)
    import voice_check as C,align
    for f in F:
        v,name,L=LINES[f];r=tts.VO[v]['ref']['zh'];ref=C.emb(align.to16(*tts.load(tts.HERE+'/'+r['file'])));T=json.load(open(PUB+f+'.json'));S=[l['start'] for l in T['lines']]+[T['duration']]
        for i in range(len(L)):
            R=[]
            for j in J[f]:
                if j['id']!=str(i) or not os.path.exists(j['out']):continue
                s,q=tts.score(j,ref);d=len(q['x'])/q['sr'];room=S[i+1]-S[i]-.25;u=C.utmos(align.to16(q['x'],q['sr']));R.append((s+max(0,d-room)*3-.35*(u-3),s,u,d,room,q))
            R.sort(key=lambda z:z[0]);_,s,u,d,room,q=R[0];print(f,i,'分%.2f 自然%.2f 错%.2f 像%.2f %.2f/%.2f秒'%(s,u,q['err'],q['sim'],d,room),q['heard'],'!! 放不下' if d>room else '',flush=True)
            x=q['x'];sr=q['sr'];x=x*(.1/np.sqrt((x[abs(x)>.02*abs(x).max()]**2).mean()));assert sr==48000;sf.write(f'{tts.HERE}/out/lines/{name}_{i}.wav',x.astype(np.float32),sr,subtype='FLOAT')
if __name__=='__main__':main()
