"""把 Astra 送来的音效接进声音清单：python astra_sfx.py <放 wav 的目录>。env2.py 重出清单以后要再跑一次。
收三条：snow_walk 切成单步（原来踩雪是拿草地脚步降调顶替的）；horse_breath 马喷气；horse_answer 远处马应声。其余七条没收，理由见 docs/V2/review/tang37/REVIEW.md。"""
import sys,json,subprocess;from pathlib import Path
import numpy as np
D=Path(sys.argv[1]);R=Path(__file__).resolve().parents[2]/'public/assets';M=R/'audio/v2/manifest.json';SR=48000
def rd(n):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',D/f'{n}.wav','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').copy()
def wr(x,f,k):subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a',k,'-map_metadata','-1',R/f],input=x.astype('f4').tobytes(),check=True)
def norm(x,peak,a=.004,b=.06):x=x-x.mean();n,m=int(a*SR),int(b*SR);x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m)**2;return x/abs(x).max()*peak
def steps(x,want=6):
    n=SR//100;e=20*np.log10(np.sqrt((x[:len(x)//n*n].reshape(-1,n)**2).mean(1))+1e-6);s=np.convolve(e,np.ones(4)/4,'same');C=[]
    for i in range(12,len(s)-45):   # 一步：前头静，起来得快，后头又静下去
        if s[i]==s[i-8:i+30].max():
            q=s[max(0,i-22):i-8].min() if i>22 else s[:i].min();t=s[i+24:i+45].min();C.append((s[i]-max(q,t),i))
    C.sort(reverse=True);P=[]
    for v,i in C:
        if all(abs(i-j)>40 for _,j in P):P.append((v,i))
        if len(P)==want:break
    return [(i,v) for v,i in sorted(P,key=lambda p:p[1])]
x=rd('snow_walk');F=[];Du=[]
for k,(i,v) in enumerate(steps(x)):
    a=max(0,int((i-9)*SR/100));y=norm(x[a:a+int(.42*SR)].copy(),.6,.006,.14);f=f'audio/v2/sfx_step_snow_{k+1}.mp3';wr(y,f,'96k');F.append(f);Du.append(round(len(y)/SR,2));print('踩雪',k+1,'在第 %.2f 秒，高出前后 %.0f dB'%(i/100,v))
new=[dict(id='sfx_step_snow',files=F,dur=Du,use='踩雪，一步一声',loop=False,vol=.55)]
for src,id,use,vol in(('horse_breath','sfx_horse_snort','马喷一口气，近处',.7),('horse_answer','sfx_horse_far','远一点的马应了一声',.45)):
    y=norm(rd(src),.75,.01,.12);f=f'audio/v2/{id}.mp3';wr(y,f,'96k');new.append(dict(id=id,files=[f],dur=[round(len(y)/SR,2)],use=use,loop=False,vol=vol))
raw=M.read_text();m=json.loads(raw);ids={n['id'] for n in new};m['items']=[i for i in m['items'] if i['id'] not in ids]+new
for n in new:m['engine']['sfx'][n['id'][4:]]=dict(file=n['files'][0],files=n['files'],vol=n['vol'])
ind=1 if raw.startswith('{\n') else None;M.write_text(json.dumps(m,ensure_ascii=False,indent=ind,separators=None if ind else (',',':')))
