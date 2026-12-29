"""出图后期：放大（Real-ESRGAN x4v3，BSD-3）→ 抠像（BiRefNet/ISNet，MIT/Apache）→ 深度（MiDaS small，MIT）→ webp。
python post.py scene in.png out_path_no_ext [--w 2688]          整幅景：out.webp + out.d.webp
python post.py cg    in.png out_path_no_ext [--w 1920]
python post.py cut   in.png out.webp --h 900 [--pad 6]         抠像（人、物件），打印裁切后的宽高与锚点
python post.py face  in.png out.webp --h 760                   半身大像：抠像，不裁底
python post.py sheet in.png 目录 名1,名2,... [--cols 4 --rows 1] [--h 900] [--mode cut|face]   定妆表：先粗抠找到每个人的框，再逐个精抠；名写 - 表示不要
AUX=模型目录"""
import os,sys,json,numpy as np,cv2
from PIL import Image
AUX=os.environ.get('AUX','/tmp/claude-0/s/473412459574/scratchpad/v2/aux')
cv2.setNumThreads(2)
_s={}
def sess(n):
    import onnxruntime as ort
    if n not in _s:
        o=ort.SessionOptions();o.intra_op_num_threads=int(os.environ.get('T','3'));o.log_severity_level=3;o.enable_cpu_mem_arena=False;o.enable_mem_pattern=False  # 不关掉，抠图要吃 13 GB
        _s[n]=ort.InferenceSession(f'{AUX}/{n}.onnx',o,providers=['CPUExecutionProvider'])
    return _s[n]
def upscale(rgb):
    import torch,torch.nn as nn,torch.nn.functional as F
    torch.set_num_threads(int(os.environ.get('T','3')))
    if 'sr' not in _s:
        class V(nn.Module):  # SRVGGNetCompact
            def __init__(s,f=64,n=32,u=4):
                super().__init__();s.u=u;b=[nn.Conv2d(3,f,3,1,1),nn.PReLU(f)]
                for _ in range(n):b+=[nn.Conv2d(f,f,3,1,1),nn.PReLU(f)]
                b+=[nn.Conv2d(f,3*u*u,3,1,1)];s.body=nn.ModuleList(b);s.ps=nn.PixelShuffle(u)
            def forward(s,x):
                o=x
                for m in s.body:o=m(o)
                return s.ps(o)+F.interpolate(x,scale_factor=s.u,mode='nearest')
        m=V();d=torch.load(f'{AUX}/realesr-general-x4v3.pth',map_location='cpu',weights_only=True);m.load_state_dict(d.get('params',d));_s['sr']=m.eval()
    x=torch.from_numpy(rgb.astype('float32')/255).permute(2,0,1)[None]
    H,W=x.shape[2:];out=np.zeros((H*4,W*4,3),'uint8');S=256;P=12
    with torch.inference_mode(),torch.autocast('cpu',torch.bfloat16):
        for y in range(0,H,S):
            for z in range(0,W,S):
                a,b,c,e=max(0,y-P),min(H,y+S+P),max(0,z-P),min(W,z+S+P)
                o=_s['sr'](x[:,:,a:b,c:e]).float()[0].permute(1,2,0).clamp(0,1).numpy()
                yy,zz=min(H,y+S),min(W,z+S);out[y*4:yy*4,z*4:zz*4]=(o[(y-a)*4:(yy-a)*4,(z-c)*4:(zz-c)*4]*255+.5).astype('uint8')
    return out
def plain(rgb):
    """底是平涂的灰，用不着模型：估出底色（允许缓缓变化），从四边往里漫，碰到墨线停；里面圈住的底色洞也去掉"""
    h,w=rgb.shape[:2];lab=cv2.cvtColor(rgb,cv2.COLOR_RGB2LAB).astype('float32');yy,xx=np.mgrid[:h,:w].astype('float32');yy=yy/h-.5;xx=xx/w-.5
    X=np.stack([np.ones_like(xx),xx,yy,xx*xx,yy*yy,xx*yy],-1);b=max(6,h//40);m=np.zeros((h,w),bool);m[:b]=1;m[:h*2//3,:b]=1;m[:h*2//3,-b:]=1
    for _ in range(4):
        c,*_r=np.linalg.lstsq(X[m],lab[m],rcond=None);d=np.linalg.norm((lab-X@c)*np.array([.8,1.6,1.6],'float32'),axis=2);m=cv2.erode((cv2.GaussianBlur(d,(0,0),2)<5).astype('uint8'),np.ones((9,9),'uint8'))>0
        if m.mean()<.05:raise SystemExit('底不是平的，抠不了')
    s=cv2.GaussianBlur(d,(0,0),.7);n,L,st,_=cv2.connectedComponentsWithStats((s<8).astype('uint8'),connectivity=4);e=set(np.unique(np.concatenate([L[0],L[:,0],L[:,-1]])))
    q=cv2.GaussianBlur(d,(0,0),3);keep=[i for i in range(1,n) if i in e or (st[i,4]>h*w*4e-4 and np.median(q[L==i])<3.2)]
    g=np.isin(L,keep)
    for _ in range(3):  # 飘着的细发丝圈住的小块底色：挨着外面、颜色就是底，也去掉
        near=cv2.dilate(g.astype('uint8'),np.ones((9,9),'uint8'))>0;add=[i for i in set(np.unique(L[near&~g]))-{0} if st[i,4]>12 and st[i,4]<h*w*.01 and np.median(d[L==i])<4.5 and ((L==i)&near).mean()*h*w>.1*st[i,4]**.5]
        if not add:break
        g|=np.isin(L,add)
    fg=(~g).astype('uint8');n,L,st,_=cv2.connectedComponentsWithStats(fg);fg=np.isin(L,[i for i in range(1,n) if st[i,4]>h*w*3e-4]).astype('uint8')
    fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((5,5) if 'face' in sys.argv else (3,3),'uint8'))
    BAI=None
    if '--bai' in sys.argv:  # 白头发跟灰底一个颜色：只认墨线。线描粗一点把豁口堵上，从外头漫不进去的大块就是人
        E=lambda k:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k));dk=(X@c)[...,0]-cv2.GaussianBlur(lab[...,0],(0,0),.6);r=max(9,h//42)|1
        def inside(t,k):
            wall=cv2.dilate((dk>t).astype('uint8'),E(k));wall[-2:]=1;n,L,st,_=cv2.connectedComponentsWithStats(1-wall,connectivity=4);o=np.isin(L,list(set(np.unique(np.concatenate([L[0],L[:,0],L[:,-1]])))-{0})).astype('uint8')
            return cv2.morphologyEx(1-cv2.dilate(o,E(k)),cv2.MORPH_OPEN,E(r))
        BAI=inside(34,7);F=fg|BAI  # 粗墨线围住的是头和身子
        m2=cv2.morphologyEx(inside(9,5)&(1-F),cv2.MORPH_OPEN,E(3));n,L,st,_=cv2.connectedComponentsWithStats(m2)  # 细丝围住的：四周七成以上是人，才算胡子鬓角里的窟窿
        for i in range(1,n):
            M=(L==i).astype('uint8');rim=(cv2.dilate(M,E(5))-M)>0
            if st[i,4]>20 and F[rim].mean()>.7:BAI|=cv2.dilate(M,E(5))&(1-F)|M
        fg|=BAI
    if 'face' in sys.argv:  # 大像下摆的水彩晕开跟底色一样：身子那几列一直补到底
        t=int(h*.72);fg[t:]=np.maximum.accumulate(cv2.morphologyEx(fg[t:],cv2.MORPH_OPEN,np.ones((9,9),'uint8')),0)|fg[t:]
    a=cv2.GaussianBlur(cv2.erode(fg,cv2.getStructuringElement(cv2.MORPH_CROSS,(3,3))).astype('float32'),(0,0),.8).clip(0,1)
    if 'face' in sys.argv:  # 头发外圈：细发丝和底色混在一起的那一带，按“比底暗多少”给半透明，不然留一圈灰白边
        B=X@c;dl=B[...,0]-lab[...,0];nz=(np.linalg.norm(lab[...,1:]-B[...,1:],axis=2)<7)&(dl>-9);al=(dl/(B[...,0]*.62)).clip(0,1);go=(nz&(al<.5)).astype('uint8');go[int(h*.68):]=0;go=go if BAI is None else go*(1-BAI);R=(1-fg).astype('uint8');k=cv2.getStructuringElement(cv2.MORPH_CROSS,(3,3));z=cv2.morphologyEx((nz&(abs(dl)<8)).astype('uint8'),cv2.MORPH_OPEN,np.ones((5,5),'uint8'));z[int(h*.68):]=0;z=z if BAI is None else z*(1-BAI)  # 辫子和脖子之间夹着的底色
        n,L,st,_=cv2.connectedComponentsWithStats(z);R=np.maximum(R,np.isin(L,[i for i in range(1,n) if st[i,4]>h*w*8e-5 and np.median(d[L==i])<4 and np.std(d[L==i])<1.3]).astype('uint8'))
        for _ in range(h//22):R=np.maximum(R,cv2.dilate(R,k)*go)
        R=cv2.dilate(R,k)>0;a=np.where(R,np.minimum(a,np.maximum(((al-.05)*1.5).clip(0,1),(~nz)*1.)),a).astype('float32')
    return a
def matte(rgb):
    if os.environ.get('MATTE')=='plain':return plain(rgb)
    n='BiRefNet-general-epoch_244';sz=1024;s=sess(n);h,w=rgb.shape[:2]
    x=cv2.resize(rgb,(sz,sz),interpolation=cv2.INTER_AREA).astype('float32')/255;x=(x-[.485,.456,.406])/[.229,.224,.225]
    o=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None].astype('float32')})[0][0,0];o=1/(1+np.exp(-o))
    o=(o-o.min())/(o.max()-o.min()+1e-6);return cv2.resize(o.astype('float32'),(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1)
def flat(rgb,a):
    """定妆表的底是平涂的：跟底色差得明显、又连着人的东西（凳子、桩子）补回来"""
    lab=cv2.cvtColor(rgb,cv2.COLOR_RGB2LAB).astype('float32');b=a<.03
    if b.mean()<.1:return a
    d=np.linalg.norm((lab-np.median(lab[b],0))*np.array([.8,1.3,1.3],'float32'),axis=2);d=cv2.GaussianBlur(d,(0,0),.8);k=cv2.erode(((d-13)/14).clip(0,1).astype('float32'),np.ones((3,3),'uint8'));u=np.maximum(a,k)
    n,L,st,_=cv2.connectedComponentsWithStats((u>.35).astype('uint8'));keep=set(np.unique(L[a>.6]))-{0};near=cv2.dilate(np.isin(L,list(keep)).astype('uint8'),np.ones((5,5),'uint8'));return np.where(near>0,u,a)
def refine(rgb,a):
    """引导滤波把边缘贴回线条，再把边上的底色去掉（反混合）"""
    g=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY).astype('float32')/255;r,e=max(2,rgb.shape[0]//400),1e-4
    f=lambda x:cv2.blur(x,(2*r+1,2*r+1));mg,ma=f(g),f(a);c=f(g*a)-mg*ma;v=f(g*g)-mg*mg;A=c/(v+e);B=ma-A*mg;q=(f(A)*g+f(B)).clip(0,1);q=np.where(a>.96,np.maximum(q,a),np.where(a<.03,0,q));q=((q-.08)/.84).clip(0,1)
    bg=np.median(rgb[a<.02],axis=0) if (a<.02).any() else np.array([200,200,200]);I=rgb.astype('float32');qa=q[...,None];F=np.where(qa>.04,(I-bg*(1-qa))/np.maximum(qa,.04),I).clip(0,255)
    # 透明处填上最近的前景色，避免缩小时漏底色
    m=(q>.9).astype('uint8');k=cv2.GaussianBlur((F*m[...,None]).astype('float32'),(0,0),6);n=cv2.GaussianBlur(m.astype('float32'),(0,0),6)[...,None];F=np.where(qa>.5,F,np.where(n>1e-3,k/np.maximum(n,1e-3),F));return np.dstack([F,q*255]).clip(0,255).astype('uint8')
def depth(rgb):
    s=sess('model-small');x=cv2.resize(rgb,(256,256),interpolation=cv2.INTER_AREA).astype('float32')/255;x=(x-[.485,.456,.406])/[.229,.224,.225]
    d=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None].astype('float32')})[0].squeeze();lo,hi=np.percentile(d,1),np.percentile(d,99);d=((d-lo)/(hi-lo)).clip(0,1).astype('float32');w=512;h=round(w*rgb.shape[0]/rgb.shape[1]);d=cv2.resize(d,(w,h),interpolation=cv2.INTER_CUBIC)
    g=cv2.resize(rgb,(w,h),interpolation=cv2.INTER_AREA);g=cv2.cvtColor(g,cv2.COLOR_RGB2GRAY).astype('float32')/255
    r,e=8,2e-3;f=lambda x:cv2.blur(x,(2*r+1,2*r+1));mg,md=f(g),f(d);A=(f(g*d)-mg*md)/(f(g*g)-mg*mg+e);B=md-A*mg;d=f(A)*g+f(B);return cv2.GaussianBlur(d,(0,0),2.2).clip(0,1)
def arg(k,d):return type(d)(sys.argv[sys.argv.index(k)+1]) if k in sys.argv else d
def save(im,p,q=84):os.makedirs(os.path.dirname(p) or '.',exist_ok=True);Image.fromarray(im).save(p,quality=q,method=6,alpha_quality=92)
def fit(im,w=None,h=None):
    H,W=im.shape[:2];w=w or round(W*h/H);h=h or round(H*w/W)
    if im.shape[2]==4:
        a=im[...,3:].astype('float32')/255;p=cv2.resize(im[...,:3]*a,(w,h),interpolation=cv2.INTER_AREA);b=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA);return np.dstack([(p/np.maximum(b,1e-3)[...,None]),b*255]).clip(0,255).astype('uint8')
    return cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA if w<W else cv2.INTER_CUBIC)
def boxes(a,cols,rows):
    """按格子找每格里最大的一块，再把框外扩"""
    H,W=a.shape;m=(a>.35).astype('uint8');m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),'uint8'));n,lab,st,ce=cv2.connectedComponentsWithStats(m);out=[]
    for r in range(rows):
        for c in range(cols):
            best=None
            for i in range(1,n):
                x,y,w,h,ar=st[i]
                if ar<H*W*.0015:continue
                if int(ce[i][0]*cols/W)==c and int(ce[i][1]*rows/H)==r and (best is None or ar>st[best][4]):best=i
            if best is None:out.append(None);continue
            x,y,w,h,_=st[best];own={best}
            for i in range(1,n):  # 同格里的碎块（飘带、手里的东西）并进来
                X,Y,ww,hh,ar=st[i]
                if i!=best and ar>60 and int(ce[i][0]*cols/W)==c and int(ce[i][1]*rows/H)==r and X<x+w+14 and X+ww>x-14 and Y<y+h+14 and Y+hh>y-14:own.add(i);x2=max(x+w,X+ww);y2=max(y+h,Y+hh);x=min(x,X);y=min(y,Y);w=x2-x;h=y2-y
            out.append((x,y,w,h,own))
    return out,lab
def cutone(rgb,face=False,H=900):
    a=matte(rgb);a=a if face else flat(rgb,a);im=upscale(rgb);a=cv2.resize(a,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC).clip(0,1);soft=cv2.resize(rgb,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC);im=(im*.7+soft*.3).astype('uint8')  # 掺三成原图：全用放大网络会有塑料感
    o=refine(im,a);ys,xs=np.where(o[...,3]>40);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    if face:y1=o.shape[0]
    o=o[y0:y1,x0:x1];o=fit(o,h=min(H,o.shape[0]));ft=o[-max(4,o.shape[0]//12):,:,3];fx=np.where(ft.max(0)>60)[0];return o,round(float((fx.min()+fx.max())/2/o.shape[1]),3)
if __name__=='__main__' and sys.argv[1]=='sheet':
    src,dst,names=sys.argv[2:5];names=names.split(',');cols,rows,H=arg('--cols',4),arg('--rows',1),arg('--h',900);face=arg('--mode','cut')=='face';rgb=np.array(Image.open(src).convert('RGB'));a=matte(rgb);a=a if face else flat(rgb,a);CU=[0]+[(lambda l,r:l+int(np.argmin(cv2.blur(a[:,l:r].sum(0)[None],(5,1))[0])))(round(W0*(c/cols-.07)),round(W0*(c/cols+.07))) for W0 in [rgb.shape[1]] for c in range(1,cols)]+[rgb.shape[1]] if face else None  # 大像肩膀常挨着：在格线附近最细处切开
    if face:
        for c in CU[1:-1]:a[:,c-4:c+5]=0
    B,lab=boxes(a,cols,rows);BG=np.median(rgb[a<.02],0);mp=dst+'/meta.json';meta=json.load(open(mp)) if os.path.exists(mp) else {'poses':{}};hs=[b[3] for b in B if b];ppm=arg('--ppm',0.) or max(hs)/arg('--m',1.72)
    for nm,b in ((n,b) for n,b in zip(names,B) if n[0]!='_'):  # 下划线开头的是不要的那张
        if nm=='-' or not b:
            if nm!='-':print('缺',nm)
            continue
        x,y,w,h,_=b;p=max(8,w//10);lo,hi=max((c for c in CU if c<=x+w//2),default=0) if face else 0,min((c for c in CU if c>x+w//2),default=rgb.shape[1]) if face else rgb.shape[1];x0,y0,x1,y1=max(lo+(2 if lo else 0),x-p),max(0,y-p),min(hi-(2 if hi<rgb.shape[1] else 0),x+w+p),min(rgb.shape[0],y+h+(0 if face else p));t=rgb[y0:y1,x0:x1].copy()
        l=lab[y0:y1,x0:x1];oth=[i for c,B2 in enumerate(B) if B2 and B2 is not b for i in B2[4]]  # 盖掉伸进框里的邻居
        if oth and not face:
            g=cv2.dilate(np.isin(l,oth).astype('uint8'),np.ones((9,9),'uint8'))*(~np.isin(l,list(b[4]))).astype('uint8');t=np.where(g[...,None]>0,BG,t).astype('uint8')
        o,ax=cutone(t,face,H);save(o,f'{dst}/{nm}.webp',arg('--q',86))
        if not face:meta['poses'][nm]={'w':round(w/ppm,3),'h':round(h/ppm,3),'ax':ax,'face':1}
        print(nm,o.shape[1],o.shape[0],os.path.getsize(f'{dst}/{nm}.webp')//1024,'KB')
    if not face and '/char/' in dst:json.dump(meta,open(mp,'w'),ensure_ascii=False)
elif __name__=='__main__' and sys.argv[1]=='key':
    # 长卷层：把顶上那片平涂灰底抠掉（从上边漫进来，颜色接近就算底），边缘羽化
    src,dst=sys.argv[2:4];rgb=np.array(Image.open(src).convert('RGB'));im=upscale(rgb);im=fit(im,w=arg('--w',2688));H,W=im.shape[:2];lab=cv2.cvtColor(im,cv2.COLOR_RGB2LAB).astype('float32');ref=np.median(lab[2:max(6,H//40)].reshape(-1,3),0);d=np.linalg.norm(lab-ref,axis=2);tol=arg('--tol',16.);m=(d<tol).astype('uint8');n,L,st,_=cv2.connectedComponentsWithStats(m);top=set(np.unique(L[0]))-{0};bg=np.isin(L,list(top));bg=cv2.morphologyEx(bg.astype('uint8'),cv2.MORPH_OPEN,np.ones((3,3),'uint8'));a=1-cv2.GaussianBlur(cv2.dilate(bg,np.ones((3,3),'uint8')).astype('float32'),(0,0),1.6);a=np.clip((a-.15)/.8,0,1);fb=arg('--foot',0.)
    if fb>0:y=np.linspace(0,1,H)[:,None];a=a*np.clip((1-y)/fb,0,1)
    save(np.dstack([im,(a*255).astype('uint8')]),dst,arg('--q',84));print(dst,W,H,os.path.getsize(dst)//1024,'KB','透明',round(float((a<.05).mean()),2))
elif __name__=='__main__':
    how,src,dst=sys.argv[1:4];rgb=np.array(Image.open(src).convert('RGB'))
    if how in('scene','cg'):
        c=arg('--crop',14)  # 出图常带一圈纸边
        if c:rgb=rgb[c:-c,c:-c]
        save((depth(rgb)*255).astype('uint8'),dst+'.d.webp',80);save(fit(upscale(rgb),w=arg('--w',2688 if how=='scene' else 1920)),dst+'.webp',arg('--q',80));print(dst,os.path.getsize(dst+'.webp')//1024,'KB')
    else:
        a=matte(rgb);im=upscale(rgb);a=cv2.resize(a,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC).clip(0,1);o=refine(im,a);ys,xs=np.where(o[...,3]>40);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
        if how=='face':y1=o.shape[0]
        o=o[y0:y1,x0:x1];full=o.shape[0];o=fit(o,h=min(arg('--h',900),o.shape[0]));save(o,dst,arg('--q',86))
        ft=o[-max(4,o.shape[0]//12):,:,3];fx=np.where(ft.max(0)>60)[0];print(json.dumps(dict(f=dst,w=o.shape[1],h=o.shape[0],ax=round(float((fx.min()+fx.max())/2/o.shape[1]),3),kb=os.path.getsize(dst)//1024)))
