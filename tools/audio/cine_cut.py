"""诗影短版的音轨：不重录、不重算，只把现成的分轨（_m 音乐 _a 环境 _v 人声）按剪辑表剪短再混。
用法：/home/user/venv/bin/python tools/audio/cine_cut.py [id…]   读 src/books/tang/cinema/cuts.json，写 public/assets/audio/cine/<id>_s.mp3 与 <id>_s.json
cuts.json 一部一条：
  pre   片头加几秒（画面在影片模块里 t<0 的那几镜）；preBed [轨, 从第几秒取, 音量]
  ch    用在哪一章（V2 的章开着才用短版）
  title 题目出、收的成片时间
  segs  [[片内起, 片内止, 放成几秒(可省), 底乐从第几秒取(可省)], …]   顺序就是成片顺序
  drop  这一版不念的句子序号（画面留着，声音和字幕不要）
输出的 json 里 segs=[[成片起, 成片止, 片内起, 片内止], …]，lines 是成片时间；影片正本的时间轴一个字不动。"""
import json,os,subprocess,sys,numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));P=ROOT+'/public/assets/audio/cine/';SR=44100
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],check=True,capture_output=True).stdout,np.float32).reshape(-1,2)
def env(n,a,b):
    e=np.ones(n,np.float32);a=min(n//2,int(a*SR));b=min(n//2,int(b*SR))
    if a:e[:a]*=np.sin(np.linspace(0,np.pi/2,a))
    if b:e[-b:]*=np.cos(np.linspace(0,np.pi/2,b))
    return e[:,None]
def loud(x):
    # 粗的响度：400 毫秒一块取有声的块，够用来把两版对齐
    n=int(.4*SR);k=len(x)//n;r=np.sqrt((x[:k*n].reshape(k,n,2)**2).mean((1,2)));r=r[r>r.max()*.1];return float(np.sqrt((r**2).mean()))
def make(id,c):
    tl=json.load(open(P+id+'.json'));m,a,v=(rd(P+id+x+'.mp3') if os.path.exists(P+id+x+'.mp3') else np.zeros((8,2),np.float32) for x in('_m','_a','_v'));full=rd(P+id+'.mp3');pre=c.get('pre',0);segs=[];T=pre
    for s in c['segs']:d=s[2] if len(s)>2 else s[1]-s[0];segs.append([round(T,3),round(T+d,3),s[0],s[1]]);T+=d
    D=round(T,3);N=int(D*SR)+SR;out=np.zeros((N,2),np.float32);X=c.get('fade',.7)
    def put(src,s0,at,d,fa,fb,g=1.):
        i=int(s0*SR);x=src[max(0,i):i+int(d*SR)]
        if len(x)<8:return
        x=x*env(len(x),fa,fb)*g;j=int(at*SR);k=min(len(x),N-j);out[j:j+k]+=x[:k]
    for n,((A,B,s0,s1),s) in enumerate(zip(segs,c['segs'])):
        lead=X/2 if n or pre else 0;tail=X/2 if n<len(segs)-1 else 0;d=B-A
        lead=min(lead,s0)
        for src in(m,a):put(src,(s[3] if len(s)>3 else s0)-lead,A-lead,d+lead+tail,X if n or pre else .02,X if n<len(segs)-1 else c.get('out',1.6))
    if pre:
        k,s0,g=c.get('preBed',['_a',0,1]);put({'_a':a,'_m':m}[k],s0,0,pre+X/2,.8,X,g)
    lines=[]
    for j,l in enumerate(tl.get('lines',[])):
        if l['i'] in c.get('drop',[]):continue
        q=next((s for s in segs if s[2]-.05<=l['start'] and l['end']<=s[3]+.05),None)
        if not q:continue
        assert abs((q[1]-q[0])-(q[3]-q[2]))<.01,(id,l['i'],'有人声的一段不能变速')
        at=q[0]+l['start']-q[2];nx=min(tl['lines'][j+1]['start'] if j+1<len(tl['lines']) else 1e9,l['end']+.7);put(v,max(0,l['start']-.06),max(0,at-.06),nx-l['start'],.02,.15,1.25);lines.append({'i':l['i'],'start':round(at,3),'end':round(at+l['end']-l['start'],3)})
    out=out[:int(D*SR)];out*=loud(full)/max(1e-6,loud(out));pk=float(np.abs(out).max())
    if pk>.97:out=np.tanh(out*1.05)/np.tanh(1.05*max(1,pk))*.97 if pk>1.3 else out*(.97/pk)
    f=P+id+'_s.mp3';subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-b:a','128k',f],input=out.astype(np.float32).tobytes(),check=True)
    json.dump({'duration':D,'cut':1,'pre':pre,'segs':segs,'lines':lines,'title':c.get('title'),'dip':c.get('dip')},open(P+id+'_s.json','w'),ensure_ascii=False);print(id,'正本',tl['duration'],'→ 短版',D,'秒，念',len(lines),'句，人声占',round(sum(l['end']-l['start'] for l in lines)/D*100),'%，峰',round(pk,2),os.path.getsize(f)//1024,'KB')
C=json.load(open(ROOT+'/src/books/tang/cinema/cuts.json'))
for id in sys.argv[1:] or C:make(id,C[id])
