#!/usr/bin/env python3
"""照着示范句的吟法念：新录音管字音和嗓音，每个字的长短、句中的顿、音高的起落、轻重照示范来（TD-PSOLA，不碰辅音）。
  chant.py [片[:句,句]…]   读 out/lines_raw/<名>_<i>.wav（recite.py 的原录音）和 chant/<名>_<i>.flac（示范，旧版一句句调出来的吟法），写 out/lines/
用装了 librosa 的 python 跑。最后打印：长短、起伏和示范像几成，听写错没错。"""
import sys,os,re,glob;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np,soundfile as sf,align,express as E,librosa,voice_check as C
from scipy.ndimage import gaussian_filter1d
from recite_lines import LINES
H=os.path.dirname(os.path.abspath(__file__));E.SR=48000;SR=48000;HOP=160
rs=lambda x,a,b:x if a==b else librosa.resample(x,orig_sr=a,target_sr=b)
def trim(x,sr):
    e=np.sqrt(np.convolve(x**2,np.ones(int(.02*sr))/int(.02*sr),'same'));k=np.flatnonzero(e>e.max()*.02);a,b=max(0,k[0]-int(.03*sr)),min(len(x),k[-1]+int(.06*sr));return x[a:b]
def mf(x):
    y=rs(x,SR,16000);m=librosa.feature.mfcc(y=y,sr=16000,n_mfcc=14,n_fft=512,hop_length=HOP,n_mels=40);d=librosa.feature.delta(m,width=5);e=librosa.feature.rms(y=y,frame_length=512,hop_length=HOP)[0];e=np.log(e/e.max()+1e-3)
    z=np.vstack([m[1:],d[1:]*1.5]);z=(z-z[:,e>-4].mean(1,keepdims=True))/(z[:,e>-4].std(1,keepdims=True)+1e-6);return np.vstack([z,e[None]*2.5])
def warp(new,old,step=9,sm=3,part=1.):
    """示范的时间 → 新录音的时间；字界处取点，单调，每段快慢不超过一半到一倍七"""
    A,B=mf(old),mf(new);_,w=librosa.sequence.dtw(A,B,metric='euclidean',step_sizes_sigma=np.array([[1,1],[1,2],[2,1],[1,3],[3,1]]),weights_mul=np.array([1.,1.2,1.2,1.6,1.6]));w=w[::-1]
    t=np.arange(A.shape[1]);m=np.interp(t,w[:,0],w[:,1]);m=gaussian_filter1d(m,sm);n=max(4,int(len(t)/step));k=np.linspace(0,len(t)-1,n).astype(int);o=k*HOP/16000;s=m[k]*HOP/16000;s[0]=0;s[-1]=len(new)/SR;o[-1]=len(old)/SR
    for i in range(1,n):s[i]=max(s[i],s[i-1]+.004)
    s[-1]=max(s[-1],s[-2]+.004)
    if part<1:o=np.cumsum(np.r_[0,np.diff(s)*(1-part)+np.diff(o)*part])      # 只靠过去几成：长短折中
    return o,s
def curve(x):
    r=E.track(x);return None if r is None else ((r[0]-r[2])*12,r[1])
def chant(new,old,amt=.4,lim=5.,step=18,sm=6,part=1.):
    o0,s0=warp(new,old,step,sm);o,s=warp(new,old,step,sm,part);a,b=curve(new),curve(old);D=None
    if a and b:
        T=np.arange(0,len(old)/SR-.01,.01);S=np.interp(T,o0,s0);i=(T*SR).astype(int);j=np.clip((S*SR).astype(int),0,len(new)-1);d=b[0][i]-a[0][j];ok=b[1][i]&a[1][j]
        if ok.sum()>8:d=np.interp(T,T[ok],d[ok]);d=np.clip(gaussian_filter1d(d,3.),-lim*1.4,lim*1.4);D=(S,d*amt)
    pit=(lambda t,st:float(np.clip(np.interp(t,*D),-lim,lim))) if D else (lambda t,st:0.)
    z=E.psola(new,list(o),list(s),pit);k=int(.06*SR);z[-k:]*=np.linspace(1,0,k)**1.3;z[:int(.01*SR)]*=np.linspace(0,1,int(.01*SR));return z
act=lambda x:np.sqrt((x[abs(x)>.02*abs(x).max()]**2).mean())
def like(z,old):
    a,b=curve(z),curve(old);n=min(len(z),len(old));T=np.arange(0,n-1,480);ok=a[1][T]&b[1][T];return float(np.corrcoef(a[0][T][ok],b[0][T][ok])[0,1]) if ok.sum()>10 else 0.
def main():
    F=[a for a in sys.argv[1:] if a[0]!='-'] or list(LINES)
    for f in F:
        f,_,W=f.partition(':');W=W.split(',') if W else None;v,name,L=LINES[f]
        for i,(t,say,_) in enumerate(L):
            if W and str(i) not in W:continue
            x,sr=sf.read(f'{H}/out/lines_raw/{name}_{i}.wav');x=trim(rs(x.astype(float),sr,SR),SR);y,sr=sf.read(f'{H}/chant/{name}_{i}.flac');lev=act(y);y=trim(rs(y.astype(float),sr,SR),SR);x=x/act(x)*.1;y=y/act(y)*.1
            hear=lambda q:align.segment(q,SR,[say or t],None)[1:];e0,_=hear(x);r=len(y)/len(x);R=[]
            for part,amt in((1.,.4),(.75,.4),(.5,.3),(.3,.2)):      # 从最像试到最轻：字音不许比原录音差，拉长不过四成半
                if 1+(r-1)*part>1.45:continue
                q=chant(x,y,amt=amt,part=part);e,h=hear(q);R.append((max(0,e-e0)*6-.6*like(q,y)-.4*C.utmos(align.to16(q,SR))-.35*part,part,q,e))
            _,part,z,_=min(R,key=lambda a:a[0]);z=z/act(z)*lev;sf.write(f'{H}/out/lines/{name}_{i}.wav',z.astype(np.float32),SR,subtype='FLOAT')
            bad,h=hear(z)
            print(name,i,'%.0f成'%(part*10),'%.2f→%.2f 秒（示范 %.2f）起伏像 %.2f→%.2f'%(len(x)/SR,len(z)/SR,len(y)/SR,like(x,y),like(z,y)),'听错 %.2f'%bad if bad else '',h,flush=True)
if __name__=='__main__':main()
