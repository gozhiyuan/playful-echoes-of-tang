"""post-encode checks: loop seams, clipping, and whether the verse survives the mix"""
import json,subprocess,numpy as np,asr
from lib import PUB,ROOT
from voice import T,P
M=json.load(open(PUB+'/manifest.json'))
def dec(f,sr=44100):return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',ROOT+'/public/assets/'+f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32)
for k in('music','amb'):
    for i,d in M[k].items():
        x=dec(d['file']);a=int(d['loopStart']*44100);b=int(round(d['loopEnd']*44100));n=int(.3*44100);u,v=x[a:a+n],x[b:b+n]
        e=10*np.log10(((u-v)**2).mean()/(u**2).mean()+1e-9);print(k,i,'%.1fs seam residual %.0f dB pk %.2f'%(len(x)/44100,e,abs(x).max()))
tot=0;N=0
for i in M['cine']:
    x=dec(M['cine'][i]['file'],24000);J=json.load(open(f'{PUB}/cine/{i}.json'));assert abs(len(x)/24000-J['duration'])<.1
    for l in J['lines']:
        h=asr.hear(x[int((l['start']-.1)*24000):int((l['end']+.15)*24000)].astype(float));e=asr.perr(T[i.replace('x_','')][l['i']],P[i.replace('x_','')][l['i']],h);tot+=e;N+=len(T[i.replace('x_','')][l['i']])
        if e>1:print(i,l['i'],T[i.replace('x_','')][l['i']],'heard',h)
print('syllable errors in final mixes %d/%d'%(tot,N))
