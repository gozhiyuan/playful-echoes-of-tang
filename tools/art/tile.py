"""江行长卷：把一张画从中间剪开、换边、叠接，做成首尾相接的图（接缝落在崖壁里，不用镜像）。出图目录写死在 P，换机器要改。"""
from PIL import Image,ImageFilter,ImageEnhance
import numpy as np
R='public/assets/art/run/'
def roll(f,cut,ov,fe,out):
    a=np.asarray(Image.open(f).convert('RGBA')).astype(float)/255;h,w=a.shape[:2]
    A=a[:,:cut];B=a[:,cut:] # A 左半（左边是切口），B 右半（右边是切口）；拼成 B|A，A 压在 B 上，切口羽化成斜的
    r=np.clip((B.shape[1]-np.arange(B.shape[1]))/(ov*.55),0,1);B=B.copy();B[...,3]*=(r*r*(3-2*r))[None]
    W=B.shape[1]+A.shape[1]-ov;o=np.zeros((h,W,4));o[:,:B.shape[1]]=B;x0=B.shape[1]-ov
    yy=np.arange(h)[:,None];xx=np.arange(A.shape[1])[None];edge=(ov-fe)*(.5+.32*np.sin(yy/h*5.2+.6)+.12*np.sin(yy/37.)+.05*np.sin(yy/11.))*np.clip(yy/h/.42,0.02,1)
    m=np.clip((xx-edge)/fe,0,1);m=m*m*(3-2*m)
    bk=o[:,x0:].copy();al=A[...,3:]*m[...,None];n=al+bk[...,3:]*(1-al)
    # B 的右端也要淡出，免得露直边
    rgb=(A[...,:3]*al+bk[...,:3]*bk[...,3:]*(1-al))/np.maximum(n,1e-4);o[:,x0:,:3]=rgb;o[:,x0:,3:]=n
    im=Image.fromarray((o.clip(0,1)*255).round().astype('uint8'));im.save(R+out,quality=86,method=6);print(out,im.size)
import sys
P='/tmp/claude-0/s/473412459574/scratchpad/v2/'
import os,shutil
for f in ('mid','far'):
    if not os.path.exists(P+f'run_{f}.webp'):shutil.copy(R+f+'.webp',P+f'run_{f}.webp')
roll(P+'run_mid.webp',1330,300,130,'mid.webp');roll(P+'run_far.webp',1000,420,260,'far.webp')
w=np.asarray(Image.open('/tmp/claude-0/s/473412459574/scratchpad/v2/out/r_water.png').convert('RGB').crop((462,252,948,448)).resize((1536,619),Image.LANCZOS)).astype(float)/255
g=w.mean(2,keepdims=True);w=g+(w-g)*.62;w=w*np.array([1.12,1.05,1.16])+np.array([.05,.06,.07]);h=w.shape[0]
al=np.clip(np.arange(h)/(h*.2),0,1)[:,None];al=np.repeat(al*al*(3-2*al),w.shape[1],1)
Image.fromarray((np.dstack([w.clip(0,1),al])*255).round().astype('uint8')).save(R+'water.webp',quality=84,method=6)
o=Image.new('RGB',(1500,700),(240,215,190));y=0
for f in ('mid','far'):
    a=Image.open(R+f+'.webp').convert('RGBA');a.thumbnail((750,350));
    for x in (0,a.width):o.paste(a,(x,y),a)
    y+=350
o.save(P+'ct.png')
# 前景芦苇：画里带了山，只留左半暗绿的草和穗，镜像着接
a=np.asarray(Image.open(P+'out/r_fg.png').convert('RGB')).astype(float)/255;h,w=a.shape[:2]
px=[0,70,150,215,290,345,420,560,650,700,745,790,830,862,900,1000,1060,1130,1180,1240,1344];py=[130,130,160,225,270,300,325,318,335,372,420,450,448,372,332,325,298,252,220,190,180]
top=np.interp(np.arange(w),px,py)[None];yy=np.arange(h)[:,None];L=a@np.array([.3,.59,.11]);sat=a.max(2)-a.min(2)
from scipy.ndimage import gaussian_filter as gf
dk=np.clip((.60-L)/.16,0,1);dens=gf((L<.42).astype(float),9);m=np.maximum(dk,np.clip((dens-.42)/.25,0,1)*np.clip((yy-top-60)/40,0,1))*np.clip((yy-top)/14,0,1)
o=np.dstack([a*np.array([.92,1.,1.04]),gf(m,.6)]);im=Image.fromarray((o.clip(0,1)*255).astype('uint8')).crop((0,110,760,h)).resize((1520,2*(h-110)),Image.LANCZOS)
im.save(R+'fg.webp',quality=84,method=6);b=Image.new('RGB',im.size,(200,225,225));b.paste(im,(0,0),im);b.save(P+'ct.png');print('fg',im.size)
