# 图生三维（TRELLIS，MIT）纯 CPU 跑法：把 spconv / xformers 换成下面几十行，其余用原仓库代码。
# 用法：tre.py 输出名 正面.png [背面.png …] [--steps 12] [--seed 1]   → 输出名.npz（v,f 网格；gp,gc,go,gs 色点）。权重与代码的取法见 docs/ASSET_PIPELINE.md；TRELLIS_DIR 指过去
import sys,os,types,json,time,argparse,gc
import numpy as np,torch,torch.nn as nn,torch.nn.functional as F
H=os.path.dirname(os.path.abspath(__file__));H=os.environ.get('TRELLIS_DIR',H);sys.path.insert(0,H+'/repo');sys.path.insert(0,H+'/dinov2')
os.environ.update(ATTN_BACKEND='sdpa',SPARSE_ATTN_BACKEND='xformers',XFORMERS_DISABLED='1')
torch.set_grad_enabled(False);torch.set_num_threads(int(os.environ.get('N',4)))
# —— 垫片 ——
class Data:
    def __init__(s,features,indices,spatial_shape,batch_size,grid=None,voxel_num=None,indice_dict=None):
        s._features=features;s.indices=indices;s.spatial_shape=spatial_shape;s.batch_size=batch_size;s.grid=grid;s.voxel_num=voxel_num;s.indice_dict=indice_dict if indice_dict is not None else {}
        s.benchmark=False;s.benchmark_record={};s.thrust_allocator=s._timer=s.force_algo=s.int8_scale=None
    features=property(lambda s:s._features,lambda s,v:setattr(s,'_features',v))
    def replace_feature(s,f):return Data(f,s.indices,s.spatial_shape,s.batch_size,s.grid,s.voxel_num,s.indice_dict)
def neigh(ix,k):
    c=ix.long();c=c-torch.tensor([0,0,0,0]);R=1030;code=lambda q:((q[:,0]*R+q[:,1]+2)*R+q[:,2]+2)*R+q[:,3]+2
    b=code(c);o,p=torch.sort(b);r=k//2;out=[]
    for i in range(-r,r+1):
        for j in range(-r,r+1):
            for l in range(-r,r+1):
                q=code(c+torch.tensor([0,i,j,l]));a=torch.searchsorted(o,q).clamp(max=len(o)-1);m=o[a]==q;out.append((torch.nonzero(m)[:,0],p[a[m]]))
    return out
class SubM(nn.Module):
    def __init__(s,i,o,k,dilation=1,bias=True,indice_key=None,algo=None,**_):
        super().__init__();s.k=k;s.key=(indice_key or '')+f'_{k}';s.out_channels=o;s.weight=nn.Parameter(torch.zeros(o,k,k,k,i));s.bias=nn.Parameter(torch.zeros(o)) if bias else None
    def forward(s,x):
        f=x.features
        if s.key not in x.indice_dict:x.indice_dict[s.key]=neigh(x.indices,s.k)
        w=s.weight.permute(1,2,3,4,0).reshape(s.k**3,s.weight.shape[-1],-1);y=torch.zeros(f.shape[0],s.out_channels,dtype=f.dtype)
        for n,(a,b) in enumerate(x.indice_dict[s.key]):y.index_add_(0,a,f[b]@w[n].to(f.dtype))
        return x.replace_feature(y+s.bias.to(f.dtype) if s.bias is not None else y)
sp=types.ModuleType('spconv');spt=types.ModuleType('spconv.pytorch');spt.SparseConvTensor=Data;spt.SubMConv3d=SubM;spt.ConvAlgo=types.SimpleNamespace(Native=0,MaskImplicitGemm=1);spt.SparseConv3d=spt.SparseInverseConv3d=None;sp.pytorch=spt
xf=types.ModuleType('xformers');xo=types.ModuleType('xformers.ops')
class BM:
    def __init__(s,q,k):s.q,s.k=q,k
    from_seqlens=staticmethod(lambda q,k=None:BM(q,k or q))
xo.fmha=types.SimpleNamespace(BlockDiagonalMask=BM)
def att(q,k,v,m=None):
    S=lambda q,k,v:F.scaled_dot_product_attention(q.transpose(1,2),k.transpose(1,2),v.transpose(1,2)).transpose(1,2)
    if m is None or len(m.q)==1:return S(q,k,v)
    if m.q!=m.k:raise SystemExit('交叉分块未写')
    q,k,v=q[0],k[0],v[0];L=torch.tensor(m.q);st=torch.cumsum(L,0)-L;out=torch.empty_like(q)
    order=torch.argsort(L)                       # 长短相近的窗口一起补齐
    for part in order.split(256):
        n=int(L[part].max());ix=st[part][:,None]+torch.arange(n)[None];ok=torch.arange(n)[None]<L[part][:,None];ix=torch.where(ok,ix,0)
        r=F.scaled_dot_product_attention(q[ix].transpose(1,2),k[ix].transpose(1,2),v[ix].transpose(1,2),attn_mask=ok[:,None,None,:]).transpose(1,2);out[ix[ok]]=r[ok]
    return out[None]
xo.memory_efficient_attention=att;xf.ops=xo
kt=types.ModuleType('kaolin.utils.testing');kt.check_tensor=lambda *a,**k:True
sys.modules.update({'spconv':sp,'spconv.pytorch':spt,'xformers':xf,'xformers.ops':xo,'kaolin':types.ModuleType('kaolin'),'kaolin.utils':types.ModuleType('kaolin.utils'),'kaolin.utils.testing':kt})
rp=types.ModuleType('trellis.representations');sys.modules['trellis.representations']=rp;rp.__path__=[H+'/repo/trellis/representations']   # 不载高斯/八叉树渲染
import importlib.util
def pkg(n,p):
    m=types.ModuleType(n);m.__path__=[p];sys.modules[n]=m;return m
pkg('trellis',H+'/repo/trellis')
from trellis.representations.mesh import cube2mesh as cm
from trellis.representations.mesh.utils_cube import *
rp.MeshExtractResult=cm.MeshExtractResult;rp.Gaussian=rp.Strivec=rp.Octree=None
# 稀疏抽面：原实现铺满 256³，要六七 GB；这里只取有东西的格子和外面一圈
FC=cm.FlexiCubes
def case(s,occ,surf,res):
    ids=(occ[surf]*s.cube_corners_idx[None]).sum(-1);pc=s.check_table[ids];tc=pc[...,0]==1;pc=pc[tc];P=s.CO[surf][tc].long();R=2000
    cd=lambda q:((q[:,0]+2)*R+q[:,1]+2)*R+q[:,2]+2
    if len(P)==0:return ids
    o,p=torch.sort(cd(P));q=cd(P+pc[:,1:4]);a=torch.searchsorted(o,q).clamp(max=len(o)-1);inv=o[a]==q
    ids[torch.arange(len(ids))[tc][inv]]=pc[inv][:,-1];return ids
FC._get_case_id=case
class S2M(cm.SparseFeatures2Mesh):
    def __init__(s,device='cpu',res=64,use_color=True):s.device='cpu';s.res=res;s.sdf_bias=-1/res;s.use_color=use_color;s._calc_layout();s.mesh_extractor=FC(device='cpu')
    def __call__(s,cf,training=False):
        co=cf.coords[:,1:].long();f=cf.feats.float();sdf,de,col,w=[s.get_layout(f,n) for n in ('sdf','deform','color','weights')];sdf=sdf+s.sdf_bias
        vp,va,_=sparse_cube2verts(co,torch.cat([sdf,de,col],-1) if s.use_color else torch.cat([sdf,de],-1),training=False)
        of=torch.cartesian_prod(*[torch.arange(-1,2)]*3);al=torch.unique((co[:,None]+of[None]).reshape(-1,3),dim=0);al=al[((al>=0)&(al<s.res)).all(1)]
        gv,cu=construct_voxel_grid(al);R=2000;cd=lambda q:(q[:,0].long()*R+q[:,1])*R+q[:,2]
        A=torch.zeros(len(gv),va.shape[1]);A[:,0]=1;A[torch.searchsorted(cd(gv),cd(vp))]=va;W=torch.zeros(len(al),21);W[torch.searchsorted(cd(al),cd(co))]=w
        s.mesh_extractor.CO=al;x=get_defomed_verts(gv,A[:,1:4],s.res)
        v,fa,_,c=s.mesh_extractor(voxelgrid_vertices=x,scalar_field=A[:,0],cube_idx=cu,resolution=s.res,beta=W[:,:12],alpha=W[:,12:20],gamma_f=W[:,20],voxelgrid_colors=A[:,4:] if s.use_color else None,training=False)
        return types.SimpleNamespace(vertices=v,faces=fa,vertex_attrs=c)
dm=sys.modules;import trellis.representations.mesh as rm;rm.SparseFeatures2Mesh=S2M;cm.SparseFeatures2Mesh=S2M
from safetensors.torch import load_file
CK=H+'/w/content/model/ckpts/'
def load(n):
    import trellis.models as M
    if 'gs' in n:
        import trellis.models.structured_latent_vae.decoder_gs
    if 'mesh' in n:
        import trellis.models.structured_latent_vae.decoder_mesh as D;D.SparseFeatures2Mesh=S2M
    c=json.load(open(CK+n+'.json'));c['args'].pop('use_checkpoint',None);m=M.__getattr__(c['name'].replace('Elastic',''))(**{**c['args'],'use_fp16':False});sd=load_file(CK+n+'.safetensors');m.load_state_dict({k:v.float() if v.is_floating_point() else v for k,v in sd.items()});
    if 'flow' in n:   # 主干用 bf16（这台机器有 AMX，快好几倍），进出仍是 32 位
        for q in [m.blocks]+([m.input_blocks,m.out_blocks] if hasattr(m,'input_blocks') else []):
            for z in q.modules():
                if isinstance(z,(nn.Linear,nn.Conv3d,SubM)):z.to(torch.bfloat16)
        m.dtype=torch.bfloat16
    return m.eval()
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('out');a.add_argument('img',nargs='+');a.add_argument('--steps',type=int,default=12);a.add_argument('--seed',type=int,default=1);a.add_argument('--cfg',type=float,default=7.5);a.add_argument('--cfg2',type=float,default=3.);a=a.parse_args();t0=time.time();say=lambda *x:print(f'{time.time()-t0:6.0f}s',*x,flush=True)
    from PIL import Image
    # 取特征：图须带透明底
    from dinov2.hub.backbones import dinov2_vitl14_reg
    dn=dinov2_vitl14_reg(pretrained=False);dn.load_state_dict(torch.load([os.path.join(r,f) for r,_,fs in os.walk(H+'/w') for f in fs if f.startswith('dinov2_vitl14')][0],map_location='cpu'));dn.eval();X=[]
    for p in a.img:
        im=Image.open(p).convert('RGBA');al=np.array(im)[...,3]>204;ys,xs=np.where(al);cx,cy=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2;r=max(np.ptp(xs),np.ptp(ys))*1.2/2;im=im.crop((int(cx-r),int(cy-r),int(cx+r),int(cy+r))).resize((518,518),Image.LANCZOS);q=np.array(im)/255.;X.append(torch.tensor(q[...,:3]*q[...,3:]).permute(2,0,1).float())
    X=(torch.stack(X)-torch.tensor([.485,.456,.406])[None,:,None,None])/torch.tensor([.229,.224,.225])[None,:,None,None];ft=dn(X,is_training=True)['x_prenorm'];cond=F.layer_norm(ft,ft.shape[-1:]);del dn;say('特征',tuple(cond.shape))
    neg=torch.zeros_like(cond[:1]);K=len(cond);torch.manual_seed(a.seed)
    def sample(m,x,cfg,rt,iv=(.5,1.)):          # 欧拉法；多图时轮流喂（原仓库 stochastic 法）
        ts=np.linspace(1,0,a.steps+1);ts=rt*ts/(1+(rt-1)*ts);sm=1e-5
        for i,(t,u) in enumerate(zip(ts[:-1],ts[1:])):
            T=torch.tensor([1000*t],dtype=torch.float32);v=m(x,T,cond[i%K:i%K+1])
            if iv[0]<=t<=iv[1]:v=v*(1+cfg)+m(x,T,neg)*(-cfg)
            x=x+v*float(-(t-u));say('步',i+1)
        return x
    m=load('ss_flow_img_dit_L_16l8_fp16');say('结构网已载');z=sample(m,torch.randn(1,m.in_channels,m.resolution,m.resolution,m.resolution),a.cfg,3.);del m;gc.collect()
    d=load('ss_dec_conv3d_16l8_fp16');oc=d(z)>0;co=torch.argwhere(oc)[:,[0,2,3,4]].int();del d;say('体素',len(co))
    from trellis.modules import sparse as S
    m=load('slat_flow_img_dit_L_64l8p2_fp16');say('细节网已载');x=S.SparseTensor(feats=torch.randn(len(co),m.in_channels),coords=co);x=sample(m,x,a.cfg2,3.);del m;gc.collect()
    st=json.load(open(H+'/norm.json'));x=x*torch.tensor(st['std'])[None]+torch.tensor(st['mean'])[None]
    d=load('slat_dec_mesh_swin8_B_64l8m256c_fp16');r=d(x)[0];say('网格',tuple(r.vertices.shape),tuple(r.faces.shape))
    del d;gc.collect()
    # 颜色：网格解码器给的颜色不可用，另解高斯点，取每点位置、颜色、浓淡、大小，烘贴图时就近取
    d=load('slat_dec_gs_swin8_B_64l8gs32_fp16');from trellis.models.structured_latent_vae.base import SparseTransformerBase as B
    h=B.forward(d,x);h=h.replace(F.layer_norm(h.feats,h.feats.shape[-1:]));h=d.out_layer(h);g=lambda k:h.feats[:,d.layout[k]['range'][0]:d.layout[k]['range'][1]].reshape(-1,*d.layout[k]['shape'])
    gp=((h.coords[:,1:].float()+.5)/64)[:,None]+torch.tanh(g('_xyz')+d.offset_perturbation)/64*.5*1.5;gc_=.5+.28209479*g('_features_dc');go=torch.sigmoid(g('_opacity')+np.log(.1/.9));gs=F.softplus(g('_scaling')+np.log(np.expm1(4e-3)))
    say('高斯',tuple(gp.shape))
    np.savez_compressed(a.out,v=r.vertices.numpy(),f=r.faces.numpy(),gp=(gp.reshape(-1,3)-.5).numpy().astype(np.float32),gc=gc_.reshape(-1,3).numpy().astype(np.float32),go=go.reshape(-1).numpy().astype(np.float32),gs=gs.reshape(-1,3).numpy().astype(np.float32))
