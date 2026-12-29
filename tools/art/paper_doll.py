"""paper_doll.cjs 的后半：裁边、存 webp、写 meta.json。每格 900 像素 = 3 米。第三个参数写 bare 就不写 meta（物件用）。"""
import sys,os,glob,json,numpy as np
from PIL import Image
src,dst=sys.argv[1:3];bare='bare' in sys.argv;PPM=300;M={}
for f in sorted(glob.glob(src+'/*.png')):
    who,pose,_=os.path.basename(f).split('.');im=Image.open(f);a=np.array(im)[...,3];ys,xs=np.where(a>40);x0,x1,y0,y1=xs.min()-3,xs.max()+4,ys.min()-3,ys.max()+2;im=im.crop((x0,y0,x1,y1));d=f'{dst}/{who}';os.makedirs(d,exist_ok=True)
    b=np.array(im)[...,3];ft=np.where(b[-max(4,b.shape[0]//12):].max(0)>60)[0];im.save(f'{d}/{pose}.webp',quality=88,method=6,alpha_quality=92)
    M.setdefault(who,{})[pose]={'w':round(im.width/PPM,3),'h':round(im.height/PPM,3),'ax':round(float((ft.min()+ft.max())/2/im.width),3),'face':1}
for w,p in ({} if bare else M).items():
    f=f'{dst}/{w}/meta.json';old=json.load(open(f))['poses'] if os.path.exists(f) else {};p={**old,**p};json.dump({'poses':p},open(f,'w'),ensure_ascii=False);print(w,len(p),sum(os.path.getsize(x) for x in glob.glob(f'{dst}/{w}/*.webp'))//1024,'KB')
