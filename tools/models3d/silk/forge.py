"""把外来的 Silk 3.2 人物改成本书的人：脸按定稿画像重画并改脸型，幞头发髻胡子重做，削肩收袖，改衣色，减面，压成两块网格。
用法：python forge.py <模型名…|all> --kit <Silk32/models> --face <正面图目录> --out <目录> [--tris 15000] [--lo]
  正面图 front_<画像名>.png 由 tools/art/gen.py 照着 art/face/<画像名>_normal.webp 画出来（faces.py 出任务单）；菜谱在 cast.py。
  面部定位用 MediaPipe Face Landmarker（Apache-2.0，只在制作期用；SILK_PY 指向装它的目录，SILK_LM 指向 face_landmarker.task）。"""
import sys,os,io,json,struct,argparse,ctypes
from pathlib import Path
HERE=Path(__file__).resolve().parent;sys.path[:0]=[str(HERE),str(HERE.parents[1]/'characters')];sys.path.append(os.environ.get('SILK_PY','/tmp/claude-0/s/473412459574/scratchpad/silk32/mp'))
import numpy as np
from PIL import Image,ImageFilter
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.interpolate import RBFInterpolator,LinearNDInterpolator,NearestNDInterpolator
from head import *
from core import GLB
import cast,mimic
to_s=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055)
hexc=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)])/255. if isinstance(h,str) else np.asarray(h,float)
# ---------- 读 ----------
class Kit:
    def __init__(s,path):
        b=Path(path).read_bytes();n=struct.unpack_from('<I',b,12)[0];s.j=json.loads(b[20:20+n]);s.B=b[28+n:];j=s.j;s.names=[x.get('name') for x in j['nodes']];s.joints=[s.names[i] for i in j['skins'][0]['joints']]
        par={c:i for i,x in enumerate(j['nodes']) for c in x.get('children',[])};s.nodes=[(s.names[i],s.names[par[i]] if par[i] in j['skins'][0]['joints'] else None,j['nodes'][i].get('translation',[0,0,0]),j['nodes'][i].get('extras')) for i in j['skins'][0]['joints']]
        s.pos={}
        for nm,p,t,_ in s.nodes:s.pos[nm]=np.array(t)+(s.pos[p] if p else 0)
        s.meshes={m['name']:m for m in j['meshes']};s.scale=j['nodes'][j['scenes'][0]['nodes'][0]].get('scale')
    def acc(s,i):
        a=s.j['accessors'][i];T={5126:'f4',5123:'u2',5121:'u1',5125:'u4',5120:'i1',5122:'i2'};c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];rd=lambda bv,t,k,o=0:np.frombuffer(s.B,T[t],k,s.j['bufferViews'][bv].get('byteOffset',0)+o)
        x=rd(a['bufferView'],a['componentType'],a['count']*c,a.get('byteOffset',0)).reshape(-1,c).copy() if 'bufferView' in a else np.zeros((a['count'],c),'f4')
        if 'sparse' in a:q=a['sparse'];ix=rd(q['indices']['bufferView'],q['indices']['componentType'],q['count']);x[ix]=rd(q['values']['bufferView'],a['componentType'],q['count']*c).reshape(-1,c)
        return x/np.iinfo(x.dtype).max if a.get('normalized') else x
    def image(s,i):v=s.j['bufferViews'][s.j['images'][i]['bufferView']];return Image.open(io.BytesIO(s.B[v['byteOffset']:v['byteOffset']+v['byteLength']])).convert('RGB')
    def parts(s,m):
        """一块网格拆成一个个零件（按连着的面）"""
        q=m['primitives'][0];a=q['attributes'];P=s.acc(a['POSITION']).astype(float);N=s.acc(a['NORMAL']);F=s.acc(q['indices']).reshape(-1,3).astype(int);J=s.acc(a['JOINTS_0']).astype(int);W=s.acc(a['WEIGHTS_0']);C=to_s(s.acc(a['COLOR_0'])[:,:3]) if 'COLOR_0' in a else np.ones((len(P),3));U=s.acc(a['TEXCOORD_0']) if 'TEXCOORD_0' in a else None
        T={k:s.acc(t['POSITION']) for k,t in zip((m.get('extras') or {}).get('targetNames',[]),q.get('targets',[]))};n=len(P);_,inv=np.unique(P.round(5),axis=0,return_inverse=True);inv=inv.ravel();r=np.r_[F[:,0],F[:,1]];c=np.r_[F[:,1],F[:,2]]
        _,L=connected_components(coo_matrix((np.ones(len(r)),(inv[r],inv[c])),shape=(n,n)),directed=False);L=L[inv];out=[]
        for l in dict.fromkeys(L.tolist()):
            ix=np.where(L==l)[0];re=np.full(n,-1);re[ix]=np.arange(len(ix));f=F[L[F[:,0]]==l]
            if not len(f):continue
            p=Part(P[ix],re[f],C[ix],J[ix],W[ix],U[ix] if U is not None else None,N[ix],{k:t[ix] for k,t in T.items()});d=np.bincount(p.J[np.arange(len(ix)),p.W.argmax(1)]).argmax();p.dom=s.joints[d];out.append(p)
        return out
# ---------- 认脸 ----------
_lm=None
def landmarks(im):
    global _lm
    from mediapipe.tasks import python as mpt;from mediapipe.tasks.python import vision;import mediapipe as mp
    if _lm is None:_lm=vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=mpt.BaseOptions(model_asset_path=os.environ.get('SILK_LM','/tmp/claude-0/s/473412459574/scratchpad/silk32/face/fl.task')),num_faces=1,min_face_detection_confidence=.15,min_face_presence_confidence=.15))
    r=_lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.asarray(im.convert('RGB')).copy()));return np.array([[p.x,p.y] for p in r.face_landmarks[0]]) if r.face_landmarks else None
OVAL=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
KEY=OVAL+[33,160,158,133,153,144,263,387,385,362,380,373,70,63,105,66,107,300,293,334,296,336,1,2,4,6,168,98,327,64,294,61,291,0,17,13,14,39,269,84,314]
def face(kit,front,o):
    """换脸。返回 [脸零件…]、贴图、以及后面做帽子胡子要用的尺寸"""
    m=kit.meshes['Jiang_Face'];ps=kit.parts(m);fp=max(ps,key=lambda p:len(p.P));ears=[p for p in ps if p is not fp];old=kit.image(0);La=landmarks(old);im=front.convert('RGB').resize((512,512),Image.LANCZOS);Lb=landmarks(im)
    if La is None or Lb is None:raise SystemExit('没认出脸')
    zt=fp.P[:,2].max();ok=(fp.P[:,2]>zt-.09)&(fp.U>.02).all(1)&(fp.U<.98).all(1);A,*_=np.linalg.lstsq(np.c_[fp.U[ok],np.ones(ok.sum())],fp.P[ok][:,:2],rcond=None)
    # 原贴图坐标在额顶夹死、在脸侧折回来了：按形状重新摊开（正面平铺，侧面往外展）
    q=fp.P[:,:2].copy();yb_=np.linspace(fp.P[:,1].min(),fp.P[:,1].max(),24);b_=np.clip(np.digitize(fp.P[:,1],yb_)-1,0,22);wid=np.array([np.abs(fp.P[b_==k,0]).max() if (b_==k).any() else 0 for k in range(23)]);zw=np.array([fp.P[(b_==k)][np.abs(fp.P[b_==k,0]).argmax(),2] if (b_==k).any() else 0 for k in range(23)]);yc_=(yb_[:-1]+yb_[1:])/2;W_=np.interp(fp.P[:,1],yc_,wid);Z_=np.interp(fp.P[:,1],yc_,np.convolve(np.r_[zw[0],zw,zw[-1]],[.25,.5,.25],'valid'));bk=fp.P[:,2]<Z_;q[bk,0]=np.sign(fp.P[bk,0])*(W_[bk]+(Z_[bk]-fp.P[bk,2])*.30)
    fp.U=(np.c_[q,np.ones(len(q))]@np.linalg.inv(np.c_[A,[0,0,1]]))[:,:2];xy=lambda u:np.c_[u,np.ones(len(u))]@A;Ai=np.linalg.inv(np.c_[A,[0,0,1]])[:,:2]
    a,b=La[KEY],Lb[KEY];ring=lambda L:np.concatenate([L[OVAL].mean(0)+(L[OVAL]-L[OVAL].mean(0))*k for k in(1.35,1.8)]);a,b=np.r_[a,ring(La)],np.r_[b,ring(Lb)];T=RBFInterpolator(a,b,kernel='thin_plate_spline',smoothing=2e-4,degree=1);U=T(fp.U)
    # 画像坐标 → 模型坐标：两眼对齐、同宽
    ea,eb=La[[33,133,263,362]],Lb[[33,133,263,362]];d=lambda e:np.linalg.norm(e[:2].mean(0)-e[2:].mean(0));k=d(ea)/d(eb);S=lambda u:(u-eb.mean(0))*k+ea.mean(0);img2mod=lambda u:xy(S(np.asarray(u,float)))
    dz=fp.P[:,2].max()-.12;st=o.get('shape',.85);move=lambda P,u:np.clip(img2mod(T(u))-xy(u),-.03,.03)*st*sm(-.075+dz,.035+dz,P[:,2])[:,None]
    D=move(fp.P,fp.U);fp.P[:,:2]+=D;
    # 原包的鼻子侧看又尖又长：往回收
    y,x=fp.P[:,1],np.abs(fp.P[:,0]);nt=fp.P[(x<.012)&(fp.P[:,2]>.03+dz)];ny=nt[nt[:,2].argmax()];pl=np.interp(y,yc_,[np.median(fp.P[(b_==k)&(x>.022)&(x<.032)&(fp.P[:,2]>dz)][:,2]) if ((b_==k)&(x>.022)&(x<.032)&(fp.P[:,2]>dz)).any() else np.nan_to_num(fp.P[:,2].max()) for k in range(23)]);on=(1-sm(.018,.028,x))*sm(ny[1]-.022,ny[1]-.010,y)*(1-sm(ny[1]+.02,ny[1]+.055,y));fp.P[:,2]-=np.maximum(0,fp.P[:,2]-pl)*on*o.get('nose',.30)
    # 骨相：颧骨、脸颊的宽窄也带动侧面
    hw=lambda L,i,j:abs(L[i,0]-L[j,0]);rt=1+(hw(Lb,234,454)*k/hw(La,234,454)-1)*st
    fat=o.get('fat',0);fy=np.interp(fp.P[:,1],[1.375,1.41,1.455,1.50,1.55],[.7,1.,.95,.45,0]);fp.P[:,0]*=1+fat*fy;fp.P[:,1]-=.012*fat/.2*np.interp(fp.P[:,1],[1.375,1.42],[1,0]) if fat else 0;side=1-sm(-.075+dz,.035+dz,fp.P[:,2]);fp.P[:,0]*=1+(rt-1)*side
    px=np.asarray(im)/255.;at=lambda i:np.median(px[int(np.clip(Lb[i,1]*512,5,506))-4:int(np.clip(Lb[i,1]*512,5,506))+5,int(np.clip(Lb[i,0]*512,5,506))-4:int(np.clip(Lb[i,0]*512,5,506))+5].reshape(-1,3),0);skin=np.median([at(i) for i in(151,9,101,330,108,337,175)],0);
    sp=o.get('_skin')
    if sp is not None:rt_=np.clip(1+(sp/skin-1)*.52,.70,1.04);lum=1-sm(.0,.55,np.abs(px-skin).max(2));lum=np.asarray(Image.fromarray((lum*255).astype('u1')).filter(ImageFilter.GaussianBlur(2)))/255.;px=np.clip(px*(1-(1-rt_)*lum[...,None]),0,1);skin=skin*rt_
    skin=hexc(o['skin']) if 'skin' in o else skin
    # 贴图：脸的轮廓以外涂成肤色，只留胡子那一片；左上角留一块白给纯色零件用
    from PIL import ImageDraw
    c=Lb[OVAL].mean(0);hull=c+(Lb[OVAL]-c)*np.array([1.03,1.03]);mk=Image.new('L',(512,512),0);dr=ImageDraw.Draw(mk);dr.polygon([tuple(p*512) for p in hull],fill=255)
    bm=None
    if o.get('beard'):q=beard_outline(Lb,o['beard'],pad=1.12);dr.polygon([tuple(p*512) for p in q],fill=255);bm=Image.new('L',(512,512),0);ImageDraw.Draw(bm).polygon([tuple(p*512) for p in beard_outline(Lb,o['beard'],pad=1.25)],fill=255)
    mk=np.asarray(mk.filter(ImageFilter.GaussianBlur(5)))/255.;tex,fill=cheeks(px,skin,Lb,c,mk,bm);
    if bm is not None:   # 胡子那片里，下巴以下不是毛的地方补成胡子色，胡梢就不露白
        m=np.asarray(bm)>0;gy=np.mgrid[:512,:512][0]/512.;m2=m&(gy>Lb[152,1]+.005);gx=np.mgrid[:512,:512][1]/512.;cs=px[(np.abs(gx-Lb[152,0])<.028)&(gy>Lb[152,1]-.035)&(gy<min(.985,Lb[152,1]+.03))];bc=np.median(cs,0);bg=np.median(px[4:40,4:40].reshape(-1,3),0);dbc=np.abs(px-bc).max(2);nh=(np.abs(px-skin).max(2)<dbc)|(np.abs(px-bg).max(2)<.05)|(dbc>.42);f=np.asarray(Image.fromarray(((m2&nh)*255).astype('u1')).filter(ImageFilter.GaussianBlur(1.2)))/255.;st=.93+.16*(np.sin(np.mgrid[:512,:512][1]*1.9+gy*30)*.5+.5);tex=tex*(1-f[...,None])+np.clip(bc*st[...,None],0,1)*f[...,None]
    q=px[4:max(12,int(Lb[10,1]*512)),int(Lb[127,0]*512):int(Lb[356,0]*512)].reshape(-1,3);q=q[q.mean(1)<.32];q=q[q.mean(1)<np.percentile(q.mean(1),70)] if len(q) else q;cand=np.median(q,0)*1.05+.010 if len(q)>300 else hexc('#221f24')
    if o.get('hat') in(None,'band','scarf'):   # 发际线以上照画上的来：画里是头发的地方留着，别处补成发色
        hc=skin if o.get('hairdo')=='bald' else hexc(o['hair']) if 'hair' in o else cand;gy,gx=np.mgrid[:512,:512]/512.;e=Lb[[127,356]];ey=e[:,1].mean();cx=c[0];hw=abs(e[1,0]-e[0,0])/2;bgc=np.median(px[4:40,4:40].reshape(-1,3),0);dh=np.abs(px-hc).max(2);ds=np.abs(px-skin).max(2);db=np.abs(px-bgc).max(2)
        rr=np.hypot((gx-cx)/(hw*1.02),(gy-ey)/((ey-Lb[10,1])*1.0));isface=1-sm(.98,1.10,rr);from scipy.ndimage import label;lb=label(db<=np.minimum(dh,ds))[0];out_=np.isin(lb,[v for v in np.unique(np.r_[lb[2],lb[:200,2],lb[:200,-3]]) if v]);hairy=np.asarray(Image.fromarray(((~out_)*255).astype('u1')).filter(ImageFilter.GaussianBlur(1.5)))/255.;up=1-sm(ey-.03,ey+.01,gy);keep=(np.clip(isface+hairy*(rr<1.62),0,1) if o.get('hairdo')!='bald' else 1-sm(.92,1.30,rr))[...,None];tex2=px*keep+hc*(1-keep);tex=tex2*up[...,None]+tex*(1-up[...,None])
        if o.get('clean'):   # 鬓角几笔碎发：头发壳子没盖到的地方，补成皮肤
            kc=(sm(o['clean'],o['clean']+.07,rr)*sm(.50,.66,np.abs(gx-cx)/hw)*(1-sm(ey-.015,ey+.02,gy))*(1-sm(1.32,1.4,rr)))[...,None];tex=tex*(1-kc)+skin*np.array([1.,.985,.97])*kc;jag=.012*np.sin(gy*260)+.008*np.sin(gy*610+1);xs=np.abs(gx-cx)/hw;hh=np.clip((ey-gy)/(ey-Lb[10,1]),0,1.3);kt=(sm(-.012,.018,xs+jag-(.93-.20*hh**1.5))*(1-sm(ey-.035,ey-.012,gy))*(1-sm(1.32,1.4,rr)))[...,None];tex=tex*(1-kt)+hc*kt
    else:hc=hexc(o.get('hair','#221f24'))
    tex=np.clip(tex*np.array([1.0,.95,.89]),0,1);skin=np.clip(skin*np.array([1.0,.95,.89]),0,1);hc=np.clip(hc*np.array([1.0,.95,.89]),0,1);tex[:20,:20]=1;jaw=np.median([tex[int(np.clip(v[1]*512,24,505)),int(np.clip(v[0]*512,6,505))] for v in c+(Lb[[172,397,136,365,58,288]]-c)*1.12],0);jaw=jaw*.75+skin*.25   # 脖子、耳朵、手都从下颌的颜色来，不然脸白脖子黄
    fp.U=np.clip(U,.002,.998);fp.C[:]=1;fp.tag='face'
    for e in ears:e.P[:,0]*=rt*(1+fat*.72);e.P[:,1]+=np.median(D[:,1]);e.U=None;q=e.C*0+1;sh=.86+.14*np.clip(e.N[:,2]*.5+np.abs(e.N[:,0])*.6,0,1);e.C=np.clip(jaw*np.array([1.0,.955,.935])*sh[:,None],0,1);e.tag='skin'
    hatv=None
    if o.get('hat') and o['hat'] not in('douli',):
        u=int(Lb[10,0]*512);v=int(Lb[9,1]*512)-4;run=0
        while v>8:
            run=run+1 if np.abs(px[v,u-14:u+15].mean(0)*np.array([1.,.955,.90])-skin).max()>.22 else 0
            if run>=12:hatv=(v+12)/512;break
            v-=1
        if hatv is not None:yy=np.mgrid[:512,:512][0]/512.;kh=1-sm(hatv+.0,hatv+.014,yy);tex=tex*(1-kh[...,None])+(skin*.80)*kh[...,None];tex[:20,:20]=1
    return [fp]+ears,tex,dict(hatv=hatv,tex=tex,hc=hc,skin=skin,jaw=jaw,img2mod=img2mod,Lb=Lb,dz=dz,rt=rt,fp=fp,px=px,ears=ears,mod2img=lambda P:(((np.c_[P,np.ones(len(P))]@Ai)-ea.mean(0))/k+eb.mean(0)))
def skullfit(info,r,hat):
    """颅顶多高多宽、头发从哪儿长起：都从画像的五官位置量"""
    L,fp,X=info['Lb'],info['fp'],info['img2mod'];eye=X(L[[33,133,263,362]]).mean(0)[1];chin=X(L[[152]])[0,1];top=eye+(eye-chin)*r.get('skull',1.10 if r.get('headk',1.1)>1.2 else 1.02)+(.004 if r.get('hairdo')=='bald' else .012);dz=info['dz']
    ax=np.abs(fp.P[(fp.P[:,1]>eye)&(fp.P[:,1]<eye+.04),0]).max()+(.004 if r.get('hairdo')=='bald' else .010);k=r.get('line',1.05 if hat else 1.09);o=L[OVAL];c=o.mean(0);ks=[]
    for q in L[[10,338,297,332,284,251]]:
        kk=k
        if hat not in('kit','douli') and r.get('hairdo')!='bald':
            for g in np.arange(.98 if hat else .84,1.42,.01):
                u,v=((c+(q-c)*g)*512).astype(int)
                if not(0<=u<512 and 3<=v<512):break
                w=info['px'][max(0,v-2):v+3,max(0,u-2):u+3].reshape(-1,3).mean(0)*np.array([1.,.955,.90])
                if np.abs(w-(info['hc'] if not hat else np.array([.2,.19,.2]))).max()<np.abs(w-info['skin']).max():kk=max(1.0 if hat else .84,g)+(.035 if hat else .02);break
        ks.append(kk)
    ks[0]=min(ks[0],ks[1]-.02);ks=np.convolve(np.r_[ks[0],ks,ks[-1]],[.25,.5,.25],'valid') if not hat else np.array(ks)+[.06,.06,.05,.02,-.05,-.08];hl=X(c+(L[[10,338,297,332,284,251]]-c)*ks[:,None]);s=fp.P[:,2]>-.03+dz;from scipy.spatial import cKDTree
    hl[0,0]=0;hl[:,0]=np.abs(hl[:,0]);tr=cKDTree(np.abs(fp.P[s][:,[0]])*[1]+0 if 0 else np.c_[np.abs(fp.P[s][:,0]),fp.P[s][:,1]]);z=[fp.P[s][i,2].max() for i in tr.query(hl,k=5)[1]];H=np.c_[hl,np.array(z)+.0012];e=[q for q in info['ears'] if q.P[:,0].mean()>0][0].P;a,b=e.min(0),e.max(0);xe=np.median(e[:,0])
    side=[[xe-.004,b[1]+.010,b[2]+.006],[xe-.003,b[1]+.009,(a[2]+b[2])/2],[xe-.004,b[1]-.004,a[2]-.002],[xe-.006,(a[1]+b[1])/2,a[2]-.010],[xe-.012,a[1]-.004,a[2]-.022]];nape=a[1]-.014
    yb=max(1.52,H[0,1]-.012);d=info.get('hatv')
    if hat and d is not None:yb=X(np.array([[L[10,0],d]]))[0,1]+(.002 if hat not in('band','scarf') else .020);yb=min(yb,eye+(eye-chin)*.60)   # 帽檐压在画上帽檐的位置
    return dict(rim=np.r_[H,side,[[.046,nape+.004,-.054+dz],[.026,nape+.001,-.069+dz],[0,nape,-.074+dz]]],top=top,ax=ax,zc=-.020+dz,eye=eye,nape=nape,w=ax/.0885,yb=yb+r.get('brim',0))
def cheeks(px,skin,Lb,c,mk,bm):
    """脸侧：正脸画像边上的鬓影、描线投到侧面会拉成一条黑印；轮廓以外平涂的肤色又比脸颊灰。把脸颊的颜色往外匀过去，黑边一起盖掉。"""
    from PIL import ImageDraw
    def poly(k,blur):m=Image.new('L',(512,512),0);ImageDraw.Draw(m).polygon([tuple(p*512) for p in c+(Lb[OVAL]-c)*k],fill=255);return np.asarray(m.filter(ImageFilter.GaussianBlur(blur)))/255. if blur else np.asarray(m)/255.
    from scipy.ndimage import gaussian_filter as gf
    gy=np.mgrid[:512,:512][0]/512.;ey=Lb[[127,356],1].mean();w=(poly(.90,0)>.5)&(np.abs(px-skin).max(2)<.17)&(gy>ey-.02);w=w.astype(float)
    if bm is not None:w*=np.asarray(bm)==0
    num=np.zeros_like(px);den=np.zeros((512,512))
    for s_,k in((7,1.),(18,.04),(45,.0015),(110,5e-5)):
        den+=k*gf(w,s_)
        for i in range(3):num[...,i]+=k*gf(px[...,i]*w,s_)
    d=(1e-7*skin+num)/(1e-7+den[...,None]);fill=d*.82+skin*.18
    tex=px*mk[...,None]+fill*(1-mk[...,None])
    ring=1-poly(.84,6);dark=sm(.05,.14,(fill-px).mean(2));k=ring*np.clip(gf(dark,2.2)*1.7,0,1)*sm(ey+.0,ey+.055,gy)
    if bm is not None:k=k*(1-gf((np.asarray(bm)>0).astype(float),3))
    return tex*(1-k[...,None])+fill*k[...,None],fill
def beard_outline(L,b,pad=1.,n=13):
    """胡子在画上的轮廓（0..1）。b: (长, 下巴处半宽, 尖端半宽)，以两腮距离为 1"""
    ln,w0,w1=b;fw=np.linalg.norm(L[454]-L[234]);lip=L[17];ch=L[152];t=np.linspace(0,1,n);y=lip[1]+.012+(ch[1]-lip[1]+ln*fw)*t;cx=ch[0];kn=(ch[1]-lip[1])/max(1e-6,ch[1]-lip[1]+ln*fw);w=np.interp(t,[0,kn*.8,kn+.25*(1-kn),1],[w0*.72,w0,w0*.80,w1])*fw*pad;return np.r_[np.c_[cx-w,y],np.c_[cx+w,y][::-1]]
def beard(info,b,o):
    """胡子：顺着画上的胡子长出来的一片鼓起的壳，直接用同一张贴图"""
    L=info['Lb'];n,m=15,15;q=beard_outline(L,b,n=n);l,r=q[:n],q[n:][::-1];u=np.linspace(0,1,m);G=np.array([[l[i]*(1-t)+r[i]*t for t in u] for i in range(n)]);rng=np.random.default_rng(4);G[-1,:,1]-=.018*(np.abs(np.linspace(-1,1,m))**1.5)+rng.uniform(0,.012,m);G[-2,:,1]-=.006*(np.abs(np.linspace(-1,1,m))**1.5)
    X=info['img2mod'](G.reshape(-1,2));fp=info['fp'];fr=fp.P[:,2]>.02+info['dz'];zf=LinearNDInterpolator(fp.P[fr][:,:2],fp.P[fr][:,2]);zn=NearestNDInterpolator(fp.P[fr][:,:2],fp.P[fr][:,2]);ych=info['img2mod'](L[[152]])[0,1];ed=np.tile(np.abs(np.linspace(-1,1,m)),n);t=np.repeat(np.linspace(0,1,n),m)
    top=np.c_[X[:,0],np.maximum(X[:,1],ych+.006)];z=zf(top);z=np.where(np.isnan(z),zn(top),z);below=np.maximum(0,ych+.006-X[:,1]);thick=o.get('bush',.011);z=z+thick*(1-ed**3)*sm(0,.22,t)+.002-below*o.get('lean',.34)-(ed**2)*below*.35
    P=np.c_[X,z];F=grid(n,m,wrap=False,flip=True);V=G.reshape(-1,2).copy();v0=L[152,1];v1=V[:,1].max();V[:,1]=np.where((V[:,1]>v0)&(v1>.985),v0+(V[:,1]-v0)*(.985-v0)/max(1e-6,v1-v0),V[:,1]);p=Part(P,F,(1,1,1),bone=info['beard'],U=V,tag='beard');p.N=nrm(p.N*[1,1,1]);p.W=np.zeros((len(P),4));p.J=np.zeros((len(P),4),int);p.J[:,0]=info['head'];p.J[:,1]=info['beard'];w=np.clip(below/.06,0,1);p.W[:,0]=1-w;p.W[:,1]=w
    if p.N[:,2].mean()<0:p.F=p.F[:,::-1];p.fix()
    # 背面再来一层，合成一团，侧看才有厚薄
    q=p.P.copy();q[:,2]-=((o.get('deep',2.3)*thick+.022*(1-sm(.0,.06,below)))*(1-ed**2.5)+.001)*sm(0,.012,below)*(1-.55*sm(.03,.13,below))+.0004;b=Part(q,p.F[:,::-1],(1,1,1),p.J.copy(),p.W.copy(),U=p.U.copy(),tag='beard');k=len(p.P);n0=p.N*[1,1,1]
    return Part(np.r_[p.P,b.P],np.r_[p.F,b.F+k],(1,1,1),np.r_[p.J,b.J],np.r_[p.W,b.W],U=np.r_[p.U,b.U],N=np.r_[n0,b.N],tag='beard')

# ---------- 身子 ----------
def body(kit,o):
    J=kit.joints;ix=lambda n:J.index(n);sh=kit.pos['upperarm_L'];el=kit.pos['forearm_L'];ha=kit.pos['hand_L'];L=[];col=o.get('col',{})
    for mn,m in kit.meshes.items():
        if mn=='Jiang_Face' or not(mn.endswith('_mesh') or mn in('Silk_Neck_Sleeves',)):continue
        for p in kit.parts(m):
            p.U0=p.U;p.U=None;dom=p.dom;x=np.abs(p.P[:,0]);yb,yt=p.P[:,1].min(),p.P[:,1].max()
            if mn.endswith('_mesh'):p.tag='robe'
            elif dom=='neck' or (dom=='chest' and yt<1.36 and yb>1.30 and x.max()<.10):p.tag='neck' if dom=='neck' else 'collar'
            elif dom.startswith(('hand','Silk_')):p.tag='skin'
            elif dom.startswith('forearm') and p.C.mean(0)[0]>p.C.mean(0)[2]*1.25 and len(p.P) in(684,):p.tag='skin'
            elif dom.startswith('upperarm') or dom.startswith(('forearm','sleeve')):p.tag='sleeve' if len(p.P)>900 else 'cuff'
            elif dom.startswith('foot'):p.tag='shoe'
            elif dom.startswith(('shin','thigh')):p.tag='leg'
            elif dom=='chest' and yt>1.3:p.tag='collar'
            else:p.tag='belt'
            L.append(p)
    # 削肩、收袖：肩头往下溜，袖管贴近胳膊
    slope=o.get('slope',.030);puff=o.get('puff',.68);short=max((p.P[:,1].min() for p in L if p.tag=='sleeve'),default=0)>1.0
    for p in L:
        if p.tag in('sleeve','cuff','skin') and p.dom.startswith(('upperarm','forearm','sleeve','hand')):
            s=np.sign(np.median(p.P[:,0]));Q=p.P*[s,1,1]
            for a,b,lo,hi in((sh,el,0,1),(el,ha,1,2)):
                ax=b-a;ln=np.linalg.norm(ax);ax=ax/ln;t=(Q-a)@ax/ln;c=a+np.outer(np.clip(t,-.5,1.5),ax*ln);r=Q-c;on=(t<1) if lo==0 else (t>=1e-9)
                if lo==0:
                    k0=puff*(.86 if short else 1);k=np.interp(t,[-.6,0,.35,.75,1.],[1,k0+.05,k0,k0+.03,k0+.08])
                    if p.tag=='skin':k=np.full_like(k,.52) if short else np.ones_like(k)   # 卷袖子的：袖管里那截胳膊要比袖管细，不然从袖子里撑出来，肘下多出一圈断袖
                    Q=np.where((on)[:,None],c+r*k[:,None],Q)
                elif p.tag=='sleeve':
                    k=np.interp(t,[0,.5,1.1],[puff+.08,.93,1.]);Q=np.where((on)[:,None],c+r*k[:,None],Q)
                elif p.tag=='skin' and short:
                    k=np.interp(t,[0,.10,.24],[.52,.72,1.]);Q=np.where((on)[:,None],c+r*k[:,None],Q)
            p.P=Q*[s,1,1]
        if p.tag in('sleeve','robe','collar'):
            x=np.abs(p.P[:,0]);y=p.P[:,1];p.P[:,1]-=slope*sm(.045,.17,x)*sm(1.16,1.30,y)
            if p.tag=='collar' and len(p.P) in(900,1360):p.P+=p.N*.0042
            if p.tag=='collar' and len(p.P) in(1482,540):p.P-=p.N*(.004*sm(.035,.06,x))[:,None]
        if o.get('fat') and p.tag in('robe','belt','collar'):   # 有肚子
            y=p.P[:,1];f=o['fat']*np.interp(y,[.3,.75,.98,1.15,1.32],[.25,.7,1.25,.8,.1]);p.P[:,0]*=1+f*.75;p.P[:,2]=p.P[:,2]*(1+f*1.0)+np.where(p.P[:,2]>0,f*.03,0)
        if p.tag in('sleeve','robe','collar','cuff'):p.fixn=1
    if o.get('modern'):   # 今天的衣裳：没有腰带，下摆收到胯
        L=[p for p in L if p.tag!='belt'];hem=o.get('hem',.775);lo=min(p.P[:,1].min() for p in L if p.tag=='robe')
        for p in L:
            if p.tag!='robe':continue
            y=p.P[:,1].copy();t=np.clip((1.04-y)/(1.04-lo),0,1);p.P[:,1]=np.where(y<1.04,1.04-(1.04-hem)*t,y);r=np.hypot(p.P[:,0],p.P[:,2]*1.25)+1e-6;lim=np.interp(t,[0,.5,1],[.172,.176,.170]);k=np.where(y<1.04,np.minimum(1,lim/r),1);p.P[:,0]*=k;p.P[:,2]*=k;p.T={};p.fixn=1
            if o['modern']=='puffer':q=np.abs(((p.P[:,1]-hem)/.072)%1-.5)*2;p.P+=p.N*(.007*(1-q**3))[:,None];p.quilt=1-.30*q**8
            elif o['modern']=='coat':p.quilt=np.ones(len(p.P))
            f=(np.abs(p.P[:,0]-.003)<.007)&(p.P[:,2]>.03);p.quilt=np.where(f,.55,getattr(p,'quilt',np.ones(len(p.P))))
            for h in range(4):p.J[:,h]=np.where(np.isin(p.J[:,h],[J.index(n) for n in J if n.startswith('skirt')]),J.index('hips'),p.J[:,h])
        if o['modern']=='puffer':
            for p in L:
                if p.tag=='sleeve':s_=np.sign(np.median(p.P[:,0]));ax=(ha-sh);t=((p.P*[s_,1,1]-sh)@ax/np.linalg.norm(ax))/.072%1;q=np.abs(t-.5)*2;p.quilt=1-.30*q**8;p.P+=p.N*(.005*(1-q**3))[:,None]
    # 颜色
    base=lambda t:np.mean([p.C.mean(0) for p in L if p.tag==t] or [np.ones(3)],0)
    def dye(p,c,part=None):
        c=hexc(c);c=c+(c.mean()-c)*(.38 if o.get('modern') else .10);l=p.C@[.3,.59,.11];b=np.round(p.P[:,1]*20).astype(int);med={k:np.median(l[b==k]) for k in np.unique(b)};g=(l/np.maximum(1e-3,[med[k] for k in b]))**o.get('fold',.22)*(1+crease(p) if len(p.P)>800 else 1);n=np.clip(c*np.clip(g,.62,1.16)[:,None],0,1)
        if part is None:p.C=n
        else:p.C[part]=n[part]
    big=[p for p in L if p.tag=='robe']
    if 'robe' not in col:   # 甲胄照原样，红蓝压一压
        for p in L:
            if p.tag!='skin':m=p.C.mean(1,keepdims=True);p.C=p.C+(m-p.C)*(.12 if 'cloth' in col else .30)
        for p in L:   # 甲的底下是袍子（cloth），甲片自己一个颜色（plate）
            m=np.median(p.C,0);red=m[0]>m[1]*1.7 and m[0]<.62;dark=m.max()<.30 and p.P[:,1].mean()>.8
            if p.tag in('robe','sleeve','collar') and red and 'cloth' in col:dye(p,col['cloth'])
            elif p.tag in('robe','belt') and dark and 'plate' in col:dye(p,col['plate'])
    if 'robe' in col:
        g0=max(big,key=lambda p:len(p.P));up=g0.P[:,1]>o.get('waist',1.0);two='skirt' in col;m0=np.median(g0.C[up],0);same=lambda p:np.abs(np.median(p.C,0)/max(1e-3,np.median(p.C,0).max())-m0/max(1e-3,m0.max())).max()<.16
        for p in big:
            if two and p is g0:dye(p,col['robe'],up);dye(p,col['skirt'],~up)
            else:dye(p,col['skirt'] if two and p.P[:,1].mean()<o.get('waist',1.0) else col['robe'])
        for p in L:
            if p.tag=='sleeve':dye(p,col['robe'])
    if 'trim' in col:
        for p in L:
            if p.tag=='collar' and len(p.P)==900 or p.tag=='cuff':dye(p,col['trim'])
    for p in L:   # 1482 点的是里衣，1360 圆领，900 交领的领缘，540 后肩那一片
        if p.tag=='collar' and len(p.P)==1482:dye(p,col.get('inner','#ece6d8'))
        if p.tag=='collar' and len(p.P)==540 and 'robe' in col:dye(p,col['robe'])
        if p.tag=='collar' and len(p.P)==1360 and 'trim' in col:dye(p,col['trim'])
    for p in L:
        if hasattr(p,'quilt'):p.C=np.clip(p.C*p.quilt[:,None],0,1)
    for k in('belt','shoe','leg'):
        if k in col:
            for p in L:
                if p.tag==k:dye(p,col[k])
    return L
def crease(p,it=2):
    """布的凹处深、凸处浅"""
    e=np.r_[p.F[:,[0,1]],p.F[:,[1,2]],p.F[:,[2,0]]];n=len(p.P);_,inv=np.unique(p.P.round(4),axis=0,return_inverse=True);inv=inv.ravel();m=inv.max()+1;X=np.zeros((m,3));X[inv]=p.P;Nn=np.zeros((m,3));np.add.at(Nn,inv,p.N);Nn=nrm(Nn);S=np.zeros((m,3));c=np.zeros(m);np.add.at(S,inv[e[:,0]],X[inv[e[:,1]]]);np.add.at(c,inv[e[:,0]],1);L=S/np.maximum(c,1)[:,None]-X;h=(L*Nn).sum(1)
    for _ in range(it):t=np.zeros(m);np.add.at(t,inv[e[:,0]],h[inv[e[:,1]]]);h=.5*h+.5*t/np.maximum(c,1)
    q=np.percentile(np.abs(h),90)+1e-9;return np.clip(-h/q,-1.6,1.)[inv]*.13
# ---------- 一个人 ----------
hat_free=lambda r:r.get('hat')!='kit'
def skin_of(who):
    """肤色：从画像上半截取（画正面图时常会变白）"""
    a=np.asarray(Image.open(HERE.parents[2]/f'public/assets/art/face/{who}_normal.webp').convert('RGBA'))/255.;h,w=a.shape[:2];q=a[int(h*.08):int(h*.52)].reshape(-1,4);q=q[q[:,3]>.95][:,:3];r,g,b=q.T;m=(r>g*1.06)&(g>b*1.0)&(r>.32)&(r-b>.07)&(r-b<.55);
    if m.sum()<=400:return None
    s=np.median(q[m],0);return np.minimum(s,s[0]*np.array([1.,.875,.80]))   # 淡彩画像偏冷，搬到脸上像敷粉，暖一点
def robe_of(who):
    """衣色：从画像的肩上、袖上取"""
    a=np.asarray(Image.open(HERE.parents[2]/f'public/assets/art/face/{who}_normal.webp').convert('RGBA'))/255.;h,w=a.shape[:2];q=np.concatenate([a[int(h*.70):int(h*.86),int(w*x):int(w*y)].reshape(-1,4) for x,y in((.14,.32),(.68,.86))]);q=q[q[:,3]>.95][:,:3];return np.median(q,0)
def make(id,a):
    r={**cast.CAST.get(id,{})};kit=Kit(Path(a.kit)/f"{r.get('base',id)}.glb");J=kit.joints;ix={n:i for i,n in enumerate(J)};who=r.get('face',id);r['col']={**r.get('col',{})}
    if 'robe' not in r['col'] and 'cloth' not in r['col'] and hat_free(r):r['col']['robe']=robe_of(who)
    L=body(kit,r);front=Image.open(Path(a.face)/f"front_{who}.png");F,tex,info=face(kit,front,{**r,'_skin':skin_of(who)});skin=info['skin'];jaw=info['jaw'];info.update(head=ix['head'],beard=ix['beard']);dz=info['dz']
    # 头发：整壳另做；戴甲戴笠的帽子用原包里的
    hc=info['hc'];H=[];hat=r.get('hat');bald=r.get('hairdo')=='bald';o=skullfit(info,r,hat);px=info['px']
    if hat in('kit','douli'):
        for p in kit.parts(kit.meshes[[k for k in kit.meshes if k not in('Jiang_Face','Silk_Neck_Sleeves') and not k.endswith('_mesh')][0]]):
            if hat=='kit' and np.abs(p.P[:,0].mean())>.05 and p.P[:,1].mean()<o['yb']+.01:continue   # 护耳那几颗球
            if p.dom=='head' and p.P[:,1].min()>1.495 and len(p.P) not in(75,72,192,1888):p.tag='hat';p.P[:,0]*=o['w'];H.append(p)
    def front_hair(P,N):
        uv=info['mod2img'](P[:,:2]);iy=np.clip((uv[:,1]*512).astype(int),0,511);ix_=np.clip((uv[:,0]*512).astype(int),0,511);c=px[iy,ix_];return np.clip(uv,.002,.998),(N[:,2]>.30)&(P[:,1]>o['eye']+.025)&(uv[:,1]>.01)&(np.hypot((uv[:,0]-info['Lb'][OVAL].mean(0)[0])/(abs(info['Lb'][356,0]-info['Lb'][127,0])/2*1.02),(uv[:,1]-info['Lb'][[127,356],1].mean())/(info['Lb'][[127,356],1].mean()-info['Lb'][10,1]))<r.get('pic',1.24))
    if bald:
        def ring(P,C):   # 谢了顶的：两鬓和后脑还有一圈头发，往后收到小髻上
            if not r.get('ring'):return C
            z=P[:,2]-dz;ln=np.sin(np.arctan2(P[:,0],z)*70)*.5+np.sin(P[:,0]*900+P[:,1]*500)*.5;lim=o['eye']+.050+.105*sm(.0,.075,-z-.015)+.004*ln;k=(sm(-.006,.006,lim-P[:,1])*sm(-.008,.010,.045-z+.004*ln))[:,None];return C*(1-k)+hexc(r['hair'])*(.92+.12*ln)[:,None]*k
        sc=skin*np.array([.99,.965,.95]);st=r.get('stubble',0);H+=skull(o,ix['head'],sc,.09,under=info['fp'],rough=0,lift=.0004,front=front_hair,stub=lambda P,C:ring(P,C)*(1-st*.55*sm(0,.03,np.linalg.norm(P-np.r_[0,o['eye'],.1+dz],axis=1)-.10)[:,None]*(1-hexc(r.get('hair','#221f24')))))
    else:H+=skull(o,ix['head'],hc,.09,under=info['fp'],front=front_hair if hat in(None,'band','scarf') else None)
    if hat in('futou','futou_out','futou_plain','cap','wrap','peak','ballcap'):   # 帽子底下的头发收一收，不许从帽顶钻出来
        for p in H:t=sm(o['yb']+.012,o['yb']+.032,p.P[:,1]);p.P[:,0]*=1-.09*t;p.P[:,2]=o['zc']+(p.P[:,2]-o['zc'])*(1-.09*t);p.P[:,1]-=(p.P[:,1]-o['yb'])*(.45 if hat in('wrap','ballcap') else .22)*t;p.fix()
    if hat=='kit':   # 盔的护耳贴着头：两边和后脑的头发往里收
        for p in H:t=sm(o['eye']-.045,o['eye']+.0,p.P[:,1])*sm(.02,-.02,p.P[:,2]-o['zc']-.03);p.P[:,0]*=1-.11*t;p.P[:,2]=o['zc']+(p.P[:,2]-o['zc'])*(1-.11*t);p.fix()
    h1,h2=ix['hair'],ix['hair2'];hd=r.get('hairdo','top');kit.scale=[r['scale']]*3 if 'scale' in r else kit.scale;bc=hc*1.15;hk=dict(tie=hexc(r.get('tie') or r['ribbon']) if r.get('tie') or r.get('ribbon') else (.32,.14,.12))
    if hat in('futou','futou_out','futou_plain'):H+=futou(o,ix['head'],h1,h2,hexc(r.get('hatc','#23232b')),r.get('hath',1.),ties={'futou':'down','futou_out':'out','futou_plain':'none'}[hat])
    elif hat=='cap':H+=cap(o,ix['head'],hexc(r.get('hatc','#201f27')),r.get('hath',1.))
    elif hat=='peak':H+=peak(o,ix['head'],hexc(r.get('hatc','#d8c9a0')),hexc(r.get('rim','#6e2430')),r.get('hath',1.))
    elif hat=='ballcap':H+=ballcap(o,ix['head'],hexc(r['hatc']))+tail(dict(o,top=o['yb']-.02),ix['head'],h1,h2,bc,None,.20)
    elif hat=='wrap':H+=wrap(o,ix['head'],h1,h2,hexc(r.get('hatc','#5a5148')),bun=bc if r.get('knot') else False)
    elif hat=='band':H+=band(o,ix['head'],hexc(r.get('hatc','#4a332a')))
    elif hat=='scarf':H+=scarf(o,ix['head'],hexc(r.get('hatc','#4f6d99')))
    if hat in('wrap','ballcap'):   # 帽顶让开头顶：底下的头有多高，布就抬到多高（玩家的镜头就在身后偏上，露头皮一眼就看见）
        from scipy.spatial import cKDTree
        U=np.concatenate([p.P for p in H+F if p.tag!='hat' and len(p.P)>200]);U=U[U[:,1]>o['yb']+.02];t2=cKDTree(U[:,[0,2]])
        for p in H:
            if p.tag!='hat' or len(p.P)<300:continue
            top=p.P[:,1]>o['yb']+.030;need=np.array([U[i,1].max()+.005 if len(i) else -9 for i in t2.query_ball_point(p.P[:,[0,2]],.013)]);p.P[:,1]=np.where(top,np.maximum(p.P[:,1],need),p.P[:,1]);p.fix()
    if not bald and hat in(None,'band'):
        if hd=='top':H+=bun_top(o,ix['head'],bc,hk['tie'],r.get('bun',1.),hexc(r['pin']) if r.get('pin') else None,r.get('back',.012))
        if hd=='tail':H+=bun_top(o,ix['head'],bc,hk['tie'],.9,back=.018)+tail(o,ix['head'],h1,h2,bc,hexc(r['ribbon']) if r.get('ribbon') else None,r.get('taill',.24))
        if hd=='short' and r.get('curl'):
            for p in H:
                if p.tag=='scalp' and p.U is None:c=p.P.mean(0);d=p.P-c;q=np.sin(p.P[:,0]*150)*np.sin(p.P[:,1]*140+1)*np.sin(p.P[:,2]*150+2);p.P+=nrm(d)*(r['curl']*(.6+.6*q)*sm(.0,.03,np.linalg.norm(p.P-np.r_[0,o['eye'],.10+dz],axis=1)-.10))[:,None];p.C=np.clip(p.C*(1+.35*q)[:,None],0,1);p.fix()
        if hd=='long':H+=tail(o,ix['head'],h1,h2,bc,None,r.get('taill',.24))
        if hd=='low':H+=bun_low(o,ix['head'],bc,r.get('bun',1.))
        if hd=='twin':H+=twin(o,ix['head'],bc,hk['tie'],r.get('bun',1.),r.get('hang',False))
        if hd=='braids':H+=braids(o,ix['head'],ix['neck'],ix['chest'],bc,hk['tie'],r.get('braid',.27))
    if bald and r.get('knot'):H+=bun_top(dict(o,top=o['top']-.006),ix['head'],hexc(r['hair']),None,.72,back=.034)
    if r.get('beard'):H.append(beard(info,r['beard'],r))
    for p in H+F:
        if p.U is None:pass
    mk_=mimic.build(info['fp'],info);info['fp'].P+=info['fp'].T['Smile']*r.get('smile',0)*.85;H+=mk_
    # 头略放大（画像的头身比），整个头往下坐一点，脖子不再细长
    s=r.get('headk',1.10);pv=np.array([0,1.375,dz-.02]);drop=r.get('drop',.014)
    for p in H+F:
        w=np.isin(p.J,[ix[n] for n in('head','lids','beard','hair','hair2')])*p.W;w=w.sum(1)[:,None];p.P=p.P+w*((p.P-pv)*(s-1)-[0,drop,0])
        for k in p.T:p.T[k]=p.T[k]*(1+w*(s-1))
    for p in L:
        if p.tag=='neck':c=p.P[:,[0,2]].mean(0);k=1+.06*sm(1.36,1.44,p.P[:,1]);p.P[:,0]=c[0]+(p.P[:,0]-c[0])*k;p.P[:,2]=c[1]+(p.P[:,2]-c[1])*k;p.P[:,1]-=drop*sm(1.33,1.45,p.P[:,1]);g=p.C.mean(1)/np.median(p.C.mean(1));p.C=np.clip(jaw*np.array([.95,.91,.89])*np.clip(g,.8,1.1)[:,None],0,1)
        if p.tag=='skin':g=p.C.mean(1)/np.median(p.C.mean(1));p.C=np.clip(jaw*np.array([.98,.945,.925])*np.clip(g,.75,1.12)[:,None],0,1)
        if getattr(p,'fixn',0):p.N=nrm(normals(p.P,p.F)*np.sign((normals(p.P,p.F)*p.N).sum(1).mean()))
    if r.get('straw'):import straw;L.append(straw.cape(kit,L,r))
    if r.get('rope'):import straw;L+=straw.rope(L,r)
    for p in F:   # 脸皮网格的后脑下沿离头发只有一毫米，往里收，不从发脚里透出来
        if p.tag=='face':p.P[:,2]+=.012*sm(1.475,1.445,p.P[:,1])*sm(-.03,-.06,p.P[:,2])
    cloth=[p for p in L if p.tag not in('neck','skin')];flesh=[p for p in L if p.tag in('neck','skin')]+H+F
    return kit,cloth,flesh,tex,info
BAND=.8   # 贴图上面八成是脸，下面两成是发丝
def strands(tex):
    """贴图底下接一条发丝：顺着纵向，深浅不一，带几根墨线（颜色靠顶点色）"""
    rng=np.random.default_rng(7);h,w=128,512;x=np.arange(w);l=np.ones(w)
    for f,a in((9,.05),(23,.07),(57,.08),(110,.07)):l+=a*np.sin(x/w*2*np.pi*f+rng.uniform(0,6))
    l+=rng.normal(0,.055,w);L=np.tile(l,(h,1));y=np.linspace(0,1,h)
    for _ in range(64):
        c=rng.uniform(0,w);a,b=sorted(rng.uniform(-.1,1.1,2));b=max(b,a+.35);dr=rng.normal(0,5);q=c+dr*np.sin(y*3+rng.uniform(0,3));k=((y>a)&(y<b))*rng.uniform(.18,.42)*np.sin(np.clip((y-a)/(b-a),0,1)*np.pi)**.5;d=np.abs((x[None]-q[:,None]+w/2)%w-w/2);L*=1-k[:,None]*np.clip(1.25-d,0,1)
    L=np.clip(L*.92,.35,1.);return np.concatenate([tex,np.repeat(L[...,None],3,2)],0)
def join(ps,tn):
    P=[];N=[];C=[];U=[];J=[];W=[];F=[];T={k:[] for k in tn};n=0;K=[]
    for p in ps:
        m=len(p.P);K.append(np.full(m,getattr(p,'keep',0)));P.append(p.P);N.append(p.N);C.append(p.C);U.append((p.U*[1,BAND] if p.U is not None else np.c_[.004+.992*np.abs(((p.S[:,0]+1)%2)-1),BAND+.004+(1-BAND-.008)*np.clip(p.S[:,1],0,1)] if getattr(p,'S',None) is not None else np.full((m,2),8/512)*[1,BAND]));J.append(p.J);W.append(p.W);F.append(p.F+n);n+=m
        for k in tn:T[k].append(p.T.get(k,np.zeros((m,3))))
    c=np.concatenate;return dict(P=c(P),N=nrm(c(N)),C=c(C),U=c(U),J=c(J),W=c(W),F=c(F),K=c(K),T={k:c(v) for k,v in T.items()})
def slim(M,tris,uvw=0):
    import meshoptimizer as mo
    P=M['P'].astype('f4');at=[M['N']*.35,M['C']*.5]+([M['U']*uvw] if uvw else [])+[t*6 for t in M['T'].values()];at=np.concatenate(at,1).astype('f4');_,inv=np.unique(np.c_[P.round(5),M['N'].round(1),M['C'].round(2),M['U'].round(3),np.where(M['K']>1,np.arange(len(P)),-1)],axis=0,return_index=True,return_inverse=True)[1:];ix=_[inv.ravel()][M['F']].astype('u4').ravel();dst=np.zeros_like(ix);z=ctypes.c_size_t;k=mo.simplify_with_attributes(dst,ix,P,at,np.ones(at.shape[1],'f4'),index_count=z(len(ix)),vertex_count=z(len(P)),vertex_positions_stride=z(12),vertex_attributes_stride=z(at.shape[1]*4),attribute_count=z(at.shape[1]),target_index_count=z(tris*3),target_error=ctypes.c_float(.05),vertex_lock=(M['K']>0).astype('u1'));F=dst[:k].reshape(-1,3);u,inv=np.unique(F,return_inverse=True);o=dict(M);o['F']=inv.reshape(-1,3)
    for q in('P','N','C','U','J','W','K'):o[q]=M[q][u]
    o['T']={q:t[u] for q,t in M['T'].items()};return o
def glue(a,b):
    """叶子一片都不能减：减完面再贴上去"""
    o={k:np.concatenate([a[k],b[k]]) for k in('P','N','C','U','J','W','K')};o['F']=np.r_[a['F'],b['F']+len(a['P'])];o['T']={k:np.concatenate([a['T'][k],b['T'][k]]) for k in a['T']};return o
def save(path,kit,cloth,flesh,tex,joints=61,src=''):
    g=GLB();j=g.j;j['asset']['generator']='echoes-of-tang silk forge';j['extensionsUsed']=j['extensionsRequired']=['KHR_mesh_quantization'];root=g.node(name=path.stem,children=[],**({'scale':kit.scale} if kit.scale else {}));j['scenes'][0]['nodes']=[root];bn={}
    for nm,par,t,ex in kit.nodes[:joints]:
        bn[nm]=g.node(name=nm,translation=[round(float(x),5) for x in t],**({'extras':ex} if ex else {}));j['nodes'][bn[par] if par else root].setdefault('children',[]).append(bn[nm])
    ib=np.tile(np.eye(4),(joints,1,1))
    for i,(nm,*_) in enumerate(kit.nodes[:joints]):ib[i,:3,3]=-kit.pos[nm]
    j['skins']=[{'joints':[bn[n] for n,*_ in kit.nodes[:joints]],'inverseBindMatrices':g.acc(ib.transpose(0,2,1).reshape(-1,16),'f4','MAT4'),'skeleton':bn[kit.nodes[0][0]]}]
    b=io.BytesIO();Image.fromarray((np.clip(tex,0,1)*255+.5).astype('u1')).save(b,'JPEG',quality=86,subsampling=0);j['images']=[{'mimeType':'image/jpeg','bufferView':g.view(b.getvalue()),'name':'face'}];j['samplers']=[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}];j['textures']=[{'source':0,'sampler':0}]
    pb={'metallicFactor':0,'roughnessFactor':.88};j['materials']=[{'name':'cloth','doubleSided':True,'pbrMetallicRoughness':pb},{'name':'face','doubleSided':True,'pbrMetallicRoughness':{**pb,'baseColorTexture':{'index':0}}}];j['meshes']=[]
    for mi,(nm,M) in enumerate((('robe',cloth),('Silk_Neck_Sleeves',flesh))):
        n=len(M['P']);JJ,WW=M['J'].copy(),M['W'].copy();lost=JJ>=joints;JJ[lost]=np.where(JJ[lost]<46,11+0*JJ[lost],15)   # 三十一根骨头的版本：手指归手掌
        JJ=np.where(lost,np.where(M['J']<46,kit.joints.index('hand_L'),kit.joints.index('hand_R')),JJ);k=np.argsort(-WW,1);JJ=np.take_along_axis(JJ,k,1);WW=np.take_along_axis(WW,k,1);WW/=WW.sum(1,keepdims=True);q=np.round(WW*255).astype(int);q[:,0]+=255-q.sum(1);JJ=np.where(q>0,JJ,0)
        at={'POSITION':g.acc(M['P'],'f4','VEC3',target=34962,mm=True),'NORMAL':g.acc(np.round(M['N']*127),'i1','VEC3',True,34962),'COLOR_0':g.acc(np.round(np.clip(np.c_[M['C'],np.ones(n)],0,1)*255),'u1','VEC4',True,34962),'JOINTS_0':g.acc(JJ,'u1','VEC4',target=34962),'WEIGHTS_0':g.acc(q,'u1','VEC4',True,34962)}
        if mi:at['TEXCOORD_0']=g.acc(np.round(np.clip(M['U'],0,1)*65535),'u2','VEC2',True,34962)
        pr={'attributes':at,'indices':g.acc(M['F'].reshape(-1),'u2','SCALAR',target=34963),'material':mi};tg=[]
        for kk,t in M['T'].items():
            ii=np.where(np.abs(t).max(1)>2e-4)[0];ii=ii if len(ii) else np.array([0]);d=t[ii].astype('<f4');j['accessors'].append({'componentType':5126,'count':n,'type':'VEC3','min':np.minimum(d.min(0),0).tolist(),'max':np.maximum(d.max(0),0).tolist(),'sparse':{'count':len(ii),'indices':{'bufferView':g.view(ii.astype('<u2').tobytes()),'componentType':5123},'values':{'bufferView':g.view(d.tobytes())}}});tg.append({'POSITION':len(j['accessors'])-1})
        me={'name':nm,'primitives':[pr]}
        if tg:pr['targets']=tg;me['weights']=[0]*len(tg);me['extras']={'targetNames':list(M['T'])}
        j['meshes'].append(me);j['nodes'][root]['children'].append(g.node(name=nm,mesh=mi,skin=0))
    j['asset']['extras']={'src':src};return g.save(path)
if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('ids',nargs='+');ap.add_argument('--kit',default='/tmp/claude-0/s/473412459574/scratchpad/silk32/stage/Silk32/models');ap.add_argument('--face',default='/tmp/claude-0/s/473412459574/scratchpad/silk32/face/raw');ap.add_argument('--out',required=True);ap.add_argument('--tris',type=int,default=15000);ap.add_argument('--lo',action='store_true');ap.add_argument('--try-face',help='脸还没画好时先借一张看衣裳');a=ap.parse_args();Path(a.out).mkdir(parents=True,exist_ok=True)
    for id in cast.CAST if a.ids==['all'] else a.ids:
        r=cast.CAST.get(id,{})
        if a.try_face:r['face']=a.try_face
        if not (Path(a.face)/f"front_{r.get('face',id)}.png").exists():print('缺正面图',id);continue
        kit,cl,fl,tex,info=make(id,a);st=[p for p in cl if p.tag=='straw'];c=join([p for p in cl if p.tag!='straw'],['sit','kneel']);st=join(st,['sit','kneel']) if st else None;tex=strands(tex);f=join(fl,mimic.KEYS);n0=len(c['F'])+len(f['F'])
        for suf,t,jn in [('',r.get('tris',a.tris),61)]+([('@lo',6200,31)] if a.lo else []):
            C=slim(c,int(t*.5));G=slim(f,int(t*.5),1.2);C=glue(C,st) if st else C;p=Path(a.out)/f'{id}{suf}.glb';z=save(p,kit,C,G,tex if not suf else np.asarray(Image.fromarray((np.clip(tex,0,1)*255).astype('u1')).resize((256,320),Image.LANCZOS))/255.,jn,src='Silk 3.2 kit body + front portrait from approved art');print(id+suf,n0,'→',len(C['F'])+len(G['F']),'面',len(C['P'])+len(G['P']),'点 %.0fKB'%(z/1024),flush=True)
