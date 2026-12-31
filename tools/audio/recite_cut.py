"""诗影朗诵第三版：把选定的整段录音裁成一句一个文件，再排每句的时间。
  recite_cut.py <录音目录> [影片…]     读 recite_pass.py 的 FILMS 和 PICK，写 out/lines/<名>_<i>.wav（48k）与 flow.json
排法：原来一句占一个镜头，句间空三四秒，整段录音裁进去又成了一句一断。所以一联两句靠拢：上句晚一点，下句早一点，两句之间留 GAP 秒；
联和联之间的空留给音乐。画面跟着每句的起点走，会一起挪。flow.json 里 base 是配乐谱里写的起点，move 是挪多少，lib.py 的 voice() 照着加。"""
import sys,os,json;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
import numpy as np,soundfile as sf,align
from recite_pass import FILMS,PICK;from recite_lines import LINES
from scipy.ndimage import uniform_filter1d
GAP=.75
KEEP={'c1_lushan':(1,)}          # 这一联不靠拢：“飞流直下三千尺”之后整个静下来，再落那一句
MAX={'c3_luzhai':(1.,1.4)}       # 空山：中间要留出人声远远传来的空
def cut(x,sr,seg):
    e=uniform_filter1d(x**2,int(.02*sr));out=[]
    for i,(a,b) in enumerate(seg):
        A=int(a*sr);B=int(b*sr)
        if i:p=int(seg[i-1][1]*sr);p,q=min(p,A),max(p,A);L=p+int(np.argmin(e[p:q+1]))
        else:L=0
        if i<len(seg)-1:n=int(seg[i+1][0]*sr);p,q=min(B,n),max(B,n);R=p+int(np.argmin(e[p:q+1]))
        else:R=len(x)
        l=max(L,A-int(.05*sr));r=min(R,B+int(.16*sr));y=x[l:r].copy();f=int(.008*sr);g=min(int(.06*sr),max(f,r-B));y[:f]*=np.linspace(0,1,f);y[-g:]*=np.linspace(1,0,g);out.append(y)
    return out
def main():
    d=sys.argv[1];F=sys.argv[2:] or list(FILMS);fj=H+'/flow.json';W=json.load(open(fj)) if os.path.exists(fj) else {}
    for f in F:
        name=LINES[f][1];G=FILMS[f][0];ref=None;D={}
        for g,(a,z) in enumerate(G):
            x,sr=sf.read(f'{d}/{PICK[f][g]}.wav');assert sr==48000;ls=[(s[:-1]+t[-1]) if s else t for t,s,_ in LINES[f][2][a:z+1]];seg,err,_=align.segment(x,sr,ls,None);assert seg and err<.2,(f,g,err)
            v=x[abs(x)>.02*abs(x).max()];x=x*(.1/np.sqrt((v**2).mean()))     # 整段一个音量，句与句的轻重不动
            for i,y in zip(range(a,z+1),cut(x,sr,seg)):sf.write(f'{H}/out/lines/{name}_{i}.wav',y.astype(np.float32),sr,subtype='FLOAT');D[i]=len(y)/sr
        if name not in W:W[name]=dict(base=[l['start'] for l in json.load(open(H+f'/../../public/assets/audio/cine/{f}.json'))['lines']])
        B=W[name]['base'];M=[0.]*len(B);h,s=MAX.get(f,(1.5,2.))
        for i in range(0,len(B)-1,2):
            if i//2 in KEEP.get(f,()):continue
            need=B[i+1]-B[i]-D[i]-GAP
            if need>0:M[i]=round(min(need*.45,h),3);M[i+1]=-round(min(need*.55,s),3)
        W[name]['move']=M;S=[b+m for b,m in zip(B,M)];print(name,'句长',[round(D[i],1) for i in sorted(D)],'空',[round(S[i+1]-S[i]-D[i],1) for i in range(len(S)-1)],flush=True)
    json.dump(W,open(fj,'w'),ensure_ascii=False)
if __name__=='__main__':main()
