# 宣纸/朱印/飞白横幅/墨渍 → public/assets/ui
import os,glob,io,sys,tempfile
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from scipy.ndimage import gaussian_filter,zoom,map_coordinates,gaussian_filter1d
from fontTools.ttLib import TTFont
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');O=os.path.join(R,'public/assets/ui');os.makedirs(O,exist_ok=True)
rg=np.random.default_rng(8)
def per(n,s,ax=None): # 周期噪声
    a=rg.standard_normal((n,n));a=gaussian_filter(a,s if ax is None else ax,mode='wrap');return (a-a.mean())/a.std()
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def save(im,name,lim,**k):
    q=90
    while True:
        b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6,**k)
        if b.tell()<=lim or q<20:break
        q-=4
    open(f'{O}/{name}.webp','wb').write(b.getvalue());print(name,b.tell()//1024,'KB q',q)
def paper():
    n=1024;h=per(n,60)*.45+per(n,18)*.3+per(n,5)*.22+per(n,1.1)*.32
    fib=per(n,0,(.8,14))*.35+per(n,0,(18,.8))*.28
    # 长纤维
    im=Image.new('L',(n*2,n*2),0);d=ImageDraw.Draw(im)
    for _ in range(520):
        x,y=rg.random(2)*n*2;a=rg.random()*6.28;L=rg.integers(14,70);p=[(x,y)]
        for k in range(8):a+=rg.normal()*.28;x+=np.cos(a)*L/8;y+=np.sin(a)*L/8;p.append((x,y))
        for ox in(-2*n,0,2*n):
            for oy in(-2*n,0,2*n):d.line([(u+ox,v+oy) for u,v in p],fill=int(rg.integers(60,190)),width=2)
    f=np.asarray(im.resize((n,n),Image.LANCZOS))/255.
    yy,xx=np.mgrid[0:n,0:n];lay=np.sin(yy*2*np.pi/8)*.18
    v=h+fib+lay;base=np.array([240,231,211.]);out=base+v[...,None]*np.array([2.5,2.8,3.4])
    out-=f[...,None]*np.array([20,24,30]);out-=(sm(1.1,2.6,per(n,34)))[...,None]*np.array([7,10,16])
    save(Image.fromarray(np.clip(out,0,255).astype('uint8')),'paper',245000)
def glyph(ch,size):
    D=f'{R}/node_modules/@fontsource/ma-shan-zheng/files'
    for f in glob.glob(D+'/*chinese-simplified*.woff2')+glob.glob(D+'/*.woff2'):
        t=TTFont(f)
        if ord(ch) in t.getBestCmap():
            p=tempfile.mktemp('.ttf');t.flavor=None;t.save(p);F=ImageFont.truetype(p,size);break
    im=Image.new('L',(size*2,size*2),0);ImageDraw.Draw(im).text((size//2,size//2),ch,font=F,fill=255);return im.crop(im.getbbox())
def seal(ch,name,c,yang=False):
    S=768;g=glyph(ch,640).resize((int(S*.62),int(S*.66)),Image.LANCZOS)
    g=g.filter(ImageFilter.MaxFilter(9));m=np.zeros((S,S));G=np.asarray(g)/255.;y=(S-G.shape[0])//2;x=(S-G.shape[1])//2;m[y:y+G.shape[0],x:x+G.shape[1]]=G
    box=Image.new('L',(S,S),0);ImageDraw.Draw(box).rounded_rectangle((44,44,S-44,S-44),52,fill=255);b=np.asarray(box)/255.
    dx=(per(S,22)*5+per(S,5)*2.4);dy=(per(S,22)*5+per(S,5)*2.4);Y,X=np.mgrid[0:S,0:S]
    wp=lambda a:map_coordinates(a,[Y+dy,X+dx],order=1)
    b=wp(b);m=wp(m)
    if yang:
        i=Image.new('L',(S,S),0);ImageDraw.Draw(i).rounded_rectangle((86,86,S-86,S-86),30,fill=255);a=b*(1-wp(np.asarray(i)/255.))+m
    else:
        # 白文 + 内细边栏
        i=Image.new('L',(S,S),0);dd=ImageDraw.Draw(i);dd.rounded_rectangle((76,76,S-76,S-76),30,outline=255,width=9);a=b*(1-np.clip(m+wp(np.asarray(i)/255.)*.95,0,1))
    a=sm(.35,.65,gaussian_filter(np.clip(a,0,1),1.6))
    chips=sm(1.55,1.9,per(S,7)*.75+per(S,2)*.65);edge=1-gaussian_filter(b,16);chips=np.clip(chips+sm(.9,1.5,per(S,5)+edge*2.2-.5)*(edge>.12),0,1)
    ink=np.clip(.93+per(S,30)*.07+per(S,1.4)*.05,.55,1);a=a*(1-chips)*ink
    col=np.array(c)[None,None]*(1+per(S,24)[...,None]*.035)
    im=np.dstack([np.clip(col*np.ones((S,S,1)),0,255),a*255]).astype('uint8');save(Image.fromarray(im).resize((256,256),Image.LANCZOS),name,40000)
def brush():
    W,H=1600,420;S=1;Y,X=np.mgrid[0:H,0:W].astype(float);u=X/W
    n1=gaussian_filter1d(rg.standard_normal(W+400),70)[200:200+W];n1/=n1.std();n2=gaussian_filter1d(rg.standard_normal(W+400),26)[200:200+W];n2/=n2.std();n3=gaussian_filter1d(rg.standard_normal(W+400),80)[200:200+W];n3/=n3.std()
    top=44+n1*4+n2*1.6+20*u-10*np.sin(u*3.1);bot=H-44+n3*4.5-n2*1.5-30*u**2
    v=(Y-top)/(bot-top)                                  # 0..1 笔幅内
    # 起笔圆、收笔飞白
    st=60+70*(np.abs(v-.45)*2)**2.4+gaussian_filter1d(rg.standard_normal(H),2.2)[:,None]*13
    body=sm(-.004,.008,v)*sm(1.004,.992,v)*sm(st-3,st+5,X)
    # 毛丝：沿笔向的细条，按 v 索引，越往后墨越干
    K=900;hair=gaussian_filter1d(rg.random(K),1.1);hair=(hair-hair.min())/np.ptp(hair);hb=gaussian_filter1d(rg.random(K),9);hb=(hb-hb.min())/np.ptp(hb);vi=np.clip(v*(K-1),0,K-1)
    hv=np.interp(vi.ravel(),np.arange(K),hair*.6+hb*.4).reshape(H,W)
    along=gaussian_filter(rg.standard_normal((H,W)),(1.3,60));along/=along.std()
    dry=np.clip((u-.52)/.46,0,1)**1.5+np.clip((np.abs(v-.5)-.36)/.14,0,1)*.34*(u>.05)
    ink=sm(-.10,.12,hv+along*.05-dry*.86);endr=np.interp(vi.ravel(),np.arange(K),.87+.125*hair*.7+.05*hb).reshape(H,W);ink*=1-sm(endr-.03,endr+.012,u)
    wet=gaussian_filter(rg.standard_normal((H,W)),(26,70));wet/=wet.std()
    strk=np.interp(vi.ravel(),np.arange(K),hair).reshape(H,W);a=body*ink*np.clip(.93+wet*.02-u*.05-(1-strk)**3*.34*(.25+u)+along*.012,0,.97)
    # 边缘积墨
    rim=np.clip(gaussian_filter(body,1)-gaussian_filter(body,9),0,1);col=np.array([30,27,31.])+wet[...,None]*3+10*(u[...,None])+(strk[...,None]-.5)*-12
    # 溅墨
    im=Image.new('L',(W*2,H*2),0);d=ImageDraw.Draw(im)
    for _ in range(46):
        t=rg.random();x=(W*.86+rg.normal()*110) if t<.7 else 60+rg.random()*90;y=H/2+rg.normal()*120;r=rg.exponential(2.6)+.7;d.ellipse([(x-r*1.7)*2,(y-r)*2,(x+r*1.7)*2,(y+r)*2],fill=int(rg.integers(110,220)))
    sp=np.asarray(im.resize((W,H),Image.LANCZOS))/255.;a=np.maximum(a,sp*.85)
    save(Image.fromarray(np.dstack([np.clip(col,0,255),np.clip(a,0,1)*255]).astype('uint8')),'brush_frame',110000,alpha_quality=80)
def blot():
    S=512;Y,X=np.mgrid[0:S,0:S]-S/2.;th=np.arctan2(Y,X);r=np.hypot(X,Y)
    def loop(s):a=rg.standard_normal(2048);a=gaussian_filter1d(a,s,mode='wrap');return a/a.std()
    q=((th+np.pi)/(2*np.pi)*2047).astype(int);l1,l2,l3=loop(120),loop(28),loop(7)
    e=140+l1[q]*15+l2[q]*6+np.maximum(l2[q],0)**2.4*4.5+l3[q]*1.2;f=(per(S,9)*2+per(S,2)*.7);d=e-(r+f)
    core=sm(-1.5,2.5,d);inner=.74+.12*per(S,40)/2+.06*per(S,8)/2;rim=np.exp(-((d-7)/11)**2)*.17;pool=sm(150,40,r+l1[q]*22)*.26
    bleed=sm(-46-l2[q]*12,4,d)*.17*(1-core)
    a=core*np.clip(inner+rim+pool,0,.97)+bleed
    im=Image.new('L',(S*3,S*3),0);D=ImageDraw.Draw(im)
    for _ in range(64):
        t=rg.random()*6.283;k=168+rg.exponential(26);k=min(k,238);x,y=S/2+np.cos(t)*k,S/2+np.sin(t)*k;w=rg.exponential(2.7)+.6;D.ellipse([(x-w)*3,(y-w)*3,(x+w)*3,(y+w)*3],fill=int(rg.integers(130,235)))
    a=np.maximum(a,np.asarray(im.resize((S,S),Image.LANCZOS))/255.);col=np.array([26,24,30.])+per(S,30)[...,None]*4+(1-np.clip(a,0,1))[...,None]*np.array([26,28,40.])
    save(Image.fromarray(np.dstack([np.clip(col,0,255),np.clip(a,0,1)*255]).astype('uint8')),'ink_blot',70000,alpha_quality=85)
if __name__=='__main__':
    T={'paper':paper,'seal':lambda:(seal('史','seal_shi',(178,42,32)),seal('演','seal_yan',(190,62,38)),seal('疑','seal_yi',(150,40,44),True)),'brush':brush,'blot':blot}
    for k in (sys.argv[1:] or T):T[k]()
