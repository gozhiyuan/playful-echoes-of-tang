"""出图后期：放大（Real-ESRGAN x4v3，BSD-3）→ 抠像（BiRefNet/ISNet，MIT/Apache）→ 深度（MiDaS small，MIT）→ webp。
python post.py scene in.png out_path_no_ext [--w 2688]          整幅景：out.webp + out.d.webp
python post.py cg    in.png out_path_no_ext [--w 1920]
python post.py cut   in.png out.webp --h 900 [--pad 6]         抠像（人、物件），打印裁切后的宽高与锚点
python post.py face  in.png out.webp --h 760                   半身大像：抠像，不裁底
AUX=模型目录"""
import os,sys,json,numpy as np,cv2
from PIL import Image
AUX=os.environ.get('AUX','/tmp/claude-0/s/473412459574/scratchpad/v2/aux')
cv2.setNumThreads(2)
_s={}
def sess(n):
    import onnxruntime as ort
    if n not in _s:
        o=ort.SessionOptions();o.intra_op_num_threads=int(os.environ.get('T','3'));o.log_severity_level=3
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
def matte(rgb):
    n='BiRefNet-general-epoch_244';sz=1024;s=sess(n);h,w=rgb.shape[:2]
    x=cv2.resize(rgb,(sz,sz),interpolation=cv2.INTER_AREA).astype('float32')/255;x=(x-[.485,.456,.406])/[.229,.224,.225]
    o=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None].astype('float32')})[0][0,0];o=1/(1+np.exp(-o))
    o=(o-o.min())/(o.max()-o.min()+1e-6);return cv2.resize(o.astype('float32'),(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1)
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
if __name__=='__main__':
    how,src,dst=sys.argv[1:4];rgb=np.array(Image.open(src).convert('RGB'))
    if how in('scene','cg'):
        c=arg('--crop',0)
        if c:rgb=rgb[c:-c,c:-c]
        save((depth(rgb)*255).astype('uint8'),dst+'.d.webp',80);save(fit(upscale(rgb),w=arg('--w',2688 if how=='scene' else 1920)),dst+'.webp',arg('--q',80));print(dst,os.path.getsize(dst+'.webp')//1024,'KB')
    else:
        a=matte(rgb);im=upscale(rgb);a=cv2.resize(a,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC).clip(0,1);o=refine(im,a);ys,xs=np.where(o[...,3]>40);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
        if how=='face':y1=o.shape[0]
        o=o[y0:y1,x0:x1];full=o.shape[0];o=fit(o,h=min(arg('--h',900),o.shape[0]));save(o,dst,arg('--q',86))
        ft=o[-max(4,o.shape[0]//12):,:,3];fx=np.where(ft.max(0)>60)[0];print(json.dumps(dict(f=dst,w=o.shape[1],h=o.shape[0],ax=round(float((fx.min()+fx.max())/2/o.shape[1]),3),kb=os.path.getsize(dst)//1024)))
