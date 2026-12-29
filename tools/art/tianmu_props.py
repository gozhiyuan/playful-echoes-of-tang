# 天姥：从现成的画改出来的几张。水里的月影、放平的缸盖、开着的院门、缸口的月光。原图换了就重跑一遍
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
import os
D=os.path.join(os.path.dirname(__file__),'../../public/assets/art/tianmu/')
im=Image.open(D+'lake_746.webp').convert('RGB');k=2688/1500
r=75;W=int(r*2.9);b=(W-2*r)//2;mm=Image.open(D+'p_moon.webp').convert('RGBA').resize((2*r,2*r),Image.LANCZOS);cv=Image.new('RGBA',(W,W));cv.paste(mm,(b,b));c=np.asarray(cv).astype(float)[...,:3];al=np.asarray(cv).astype(float)[...,3]/255
# 水里的：压扁一点，横着裂成一道一道，边上缺一小口（像指头印）
mo=Image.fromarray(np.dstack([c,255*al]).clip(0,255).astype('uint8'),'RGBA').transpose(Image.FLIP_TOP_BOTTOM);H2=int(W*1.5);w=np.zeros((H2,int(W*1.5),4));M=np.asarray(mo).astype(float);rng=np.random.default_rng(4)
for y in range(H2):
    t=y/H2;sy=int(np.clip((t-.02)/.62*W,0,W-1));sh=int(3*np.sin(y*.21)+3*np.sin(y*.09+1)+t*7*np.sin(y*.4))
    row=M[sy].copy() if t<.64 else M[int(W*.5)].copy();gap=.5+.5*np.sin(y*.42+1.3*np.sin(y*.07));row[...,3]*=(.96 if t<.42 else max(0,1-(t-.42)/.56)*(gap>.36+.3*(t-.42)))
    if t>=.64: q=np.abs(np.arange(W)-W/2)<W*.33*(1.2-t);row[...,3]*=q
    o=int(W*.25)+sh;w[y,max(0,o):o+W]=row[:w.shape[1]-o][:W]
yy,xx=np.mgrid[0:H2,0:w.shape[1]];bx,by=W*.25+W/2+r*.92,H2*.2;w[...,3]*=np.clip((np.hypot(xx-bx,(yy-by))-r*.26)/3,0,1)
w[...,:3]=w[...,:3]*.94+np.array([210,226,214])*.06;Image.fromarray(w.clip(0,255).astype('uint8'),'RGBA').filter(ImageFilter.GaussianBlur(.8)).save(D+'p_moonwater.webp',quality=88,method=6)
# 院门开着：两扇门板从画里取，侧过去收窄；当中是外头的夜路
G=Image.open(D+'gate_746.webp').convert('RGB');q=lambda x,y:(int(x*k),int(y*1511/800))
box=(*q(668,430),*q(826,586));door=G.crop(box);w0,h0=door.size;K=2;w0*=K;h0*=K;door=door.resize((w0,h0),Image.LANCZOS)
c0=im.crop(q(735,518)+q(1010,781)).resize((w0,h0),Image.LANCZOS);P=np.asarray(c0).astype(float);yy,xx=np.mgrid[0:h0,0:w0];gl=np.exp(-(((xx/w0-.5)/.42)**2+((yy/h0-.95)/.6)**2))[...,None]
P=P*(.86+.2*gl)+np.array([60,38,6])*gl;S=Image.fromarray(P.clip(0,255).astype('uint8'))
half=w0//2-8;lw=int(w0*.17);dl=door.crop((8,0,half,h0));dr2=door.crop((w0-half,0,w0-8,h0))
def leaf(im,flip):
    n=im.resize((lw,h0),Image.LANCZOS);a=np.asarray(n).astype(float)*.78;o=np.zeros((h0,lw,4))
    for x in range(lw):
        f=(lw-1-x if flip else x)/lw;s0=int(h0*.045*f);col=a[np.linspace(0,h0-1,h0-2*s0).astype(int),x];o[s0:h0-s0,x,:3]=col*(1-.18*f);o[s0:h0-s0,x,3]=255
    e=0 if flip else lw-6;o[int(h0*.05):h0-int(h0*.05),e:e+6,:3]=[38,30,28];return Image.fromarray(o.clip(0,255).astype('uint8'),'RGBA')
S=S.convert('RGBA');a=leaf(dl,0);S.alpha_composite(a,(0,0));b=leaf(dr2,1);S.alpha_composite(b,(w0-lw,0));dr=ImageDraw.Draw(S);dr.rectangle((0,0,w0-1,h0-1),outline=(44,34,32,255),width=6)
S.save(D+'p_gateopen.webp',quality=90,method=6);print('门',S.size,'x',box[0]/2688*18,box[2]/2688*18,'底',9.6-box[3]/1511*9.6,'高',h0/K/1511*9.6)
# 缸口的一团月光
gy,gx=np.mgrid[0:180,0:330];e=np.clip(1-np.hypot((gx-165)/165,(gy-90)/90),0,1);core=np.clip((1-np.hypot((gx-165)/138,(gy-92)/24))*6,0,1);o=np.dstack([np.full(e.shape,250.),np.full(e.shape,243.),np.full(e.shape,206.),255*np.maximum(e**1.6*.75,core*.92)]);Image.fromarray(o.clip(0,255).astype('uint8'),'RGBA').save(D+'p_glow.webp',quality=88,method=6)
# 盖子是从上头看的，缸口是平着看的：压扁
l=Image.open(D+'p_lid.webp').convert('RGBA');l.resize((l.width,int(l.height*.4)),Image.LANCZOS).save(D+'p_lidflat.webp',quality=88,method=6)
