"""Remove trailing/leading breath syllables the recogniser hears as an extra 啊/我, by shortening until it hears only the verse."""
import numpy as np,soundfile as sf,sys,asr,glob,re
from voice import T,OUT,SR,P
ln=lambda h:len([c for c in h if '一'<=c<='鿿'])
for k in T:
    for i,l in enumerate(T[k]):
        f=f'{OUT}/{k}_{i}.wav';x,_=sf.read(f);h=asr.hear(x);n=ln(l)
        if ln(h)<=n:continue
        done=False
        for side in(('tail','head') if h[:1]==l[0] else ('head','tail')):
            for ms in range(30,300,30):
                c=int(ms*SR/1000);y=(x[:-c] if side=='tail' else x[c:]).copy();q=int(.07*SR if side=='tail' else .012*SR)
                if side=='tail':y[-q:]*=np.cos(np.linspace(0,np.pi/2,q))**1.5
                else:y[:q]*=np.linspace(0,1,q)
                g=asr.hear(y)
                if ln(g)==n and asr.perr(l,P[k][i],g)<=1:done=True;break
            if done:break
        print(k,i,h,'->',(side,ms,g) if done else 'unchanged',flush=True)
        if done:sf.write(f,y,SR,subtype='FLOAT')
