"""spec.py out.png files... : log-frequency spectrogram + RMS strip, for eyeballing mixes"""
import sys,numpy as np,subprocess
from PIL import Image,ImageDraw
from scipy.signal import stft
rows=[]
for f in sys.argv[2:]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar','32000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    fr,t,Z=stft(x,32000,nperseg=4096,noverlap=4096-1024);S=20*np.log10(abs(Z)+1e-7)
    ys=np.geomspace(45,15000,220)[::-1];I=np.stack([S[np.searchsorted(fr,y)] for y in ys]);I=I[:,np.linspace(0,I.shape[1]-1,1500).astype(int)]
    u=np.clip((I+95)/75,0,1);C=np.stack([np.clip(u*2.2-.5,0,1),np.clip(u*2-1.0,0,1),np.clip(np.sin(u*np.pi)*.7+np.clip(u*4-3,0,1),0,1)],-1)
    im=Image.fromarray((C*255).astype(np.uint8));k=len(x)//1500;r=np.sqrt((x[:k*1500].reshape(1500,k)**2).mean(1));r=np.clip((20*np.log10(r+1e-6)+55)/50,0,1)
    st=Image.new('RGB',(1500,56),(12,12,12));d=ImageDraw.Draw(st)
    for i,v in enumerate(r):d.line((i,56,i,56-int(v*54)),fill=(150,200,170))
    d.text((4,2),f.split('/')[-1]+' %.1fs'%(len(x)/32000)+' (strip -55..-5 dBFS)',fill=(255,255,255))
    for s in range(0,int(len(x)/32000),10):d.line((s*32000/k,50,s*32000/k,56),fill=(255,80,80))
    rows+=[im,st]
H=sum(i.height for i in rows);o=Image.new('RGB',(1500,H));y=0
for i in rows:o.paste(i,(0,y));y+=i.height
o.save(sys.argv[1])
