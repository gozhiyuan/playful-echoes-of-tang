"""立体 → 场景道具：python prop.py 名字 立体.npz 输出.glb [--h 高(米)] [--tris 6000] [--tex 1024] [--yaw 度] [--cut 底部切掉几成]
底边中心在原点，朝 +z；单网格、单贴图，没有骨骼。游戏里 N.model('名字') 取用，换文件就换了东西。"""
import sys,os,io,argparse
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../characters')
from core import GLB,nrm
from scipy.spatial import cKDTree
import trimesh
a=argparse.ArgumentParser();[a.add_argument(k) for k in('name','npz','out')];a.add_argument('--h',type=float,default=1);a.add_argument('--tris',type=int,default=6000);a.add_argument('--tex',type=int,default=1024);a.add_argument('--yaw',type=float,default=0);a.add_argument('--cut',type=float,default=0);a=a.parse_args();H=a.h
t=np.radians(a.yaw);G=lambda q:np.stack([q[:,0],q[:,2],-q[:,1]],1)@np.array([[np.cos(t),0,-np.sin(t)],[0,1,0],[np.sin(t),0,np.cos(t)]])
d=np.load(a.npz);m=trimesh.Trimesh(G(d['v'].astype(float)),d['f'],process=False);m.merge_vertices();cc=trimesh.graph.connected_component_labels(m.face_adjacency,node_count=len(m.faces));n=np.bincount(cc);m.update_faces(n[cc]>=max(60,.002*len(m.faces)));m.remove_unreferenced_vertices()
gp=G(d['gp'].astype(float));gcol,go,gs=d['gc'],d['go'],d['gs'].max(1);lo,hi=m.vertices.min(0),m.vertices.max(0);k=H/(hi[1]-lo[1]);c0=np.array([(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2]);TF=lambda q:(q-c0)*k;m.vertices=TF(m.vertices);gp=TF(gp);gs=gs*k
if a.cut:m=m.slice_plane([0,a.cut*H,0],[0,1,0]);m.vertices-=[0,a.cut*H,0];gp-=[0,a.cut*H,0]
hv=np.array(m.vertices);hn=np.array(m.vertex_normals)
import fast_simplification
sv,sf=fast_simplification.simplify(hv.astype(np.float32),np.array(m.faces),target_reduction=max(0,1-a.tris/len(m.faces)),agg=5);sm=trimesh.Trimesh(sv,sf,process=True);sm.update_faces(sm.nondegenerate_faces());V=np.array(sm.vertices);F=np.array(sm.faces);print('面',len(m.faces),'→',len(F),'大小',np.round(hi*k-lo*k,2));_,ix=cKDTree(hv).query(V,4);N=nrm(hn[ix].mean(1))
# ---------- uv 与贴图 ----------
import xatlas
at=xatlas.Atlas();at.add_mesh(V.astype(np.float32),F.astype(np.uint32),N.astype(np.float32));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=3.;po=xatlas.PackOptions();po.resolution=a.tex;po.padding=4;po.bilinear=True;at.generate(co,po);vm,F2,UV=at[0];V2,N2=V[vm],N[vm];F2=F2.astype(int);T=a.tex;print('uv 后点',len(V2),'图块',at.chart_count,'占用 %.2f'%at.utilization)
px=UV*T;pos=np.zeros((T,T,3),np.float32);nor=np.zeros((T,T,3),np.float32);got=np.zeros((T,T),bool)
for t in F2:
    q=px[t];x0,y0=np.floor(q.min(0)-1).astype(int).clip(0,T-1);x1,y1=np.ceil(q.max(0)+1).astype(int).clip(0,T-1);X,Y_=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);A_,B_,C_=q;D=(B_[0]-A_[0])*(C_[1]-A_[1])-(C_[0]-A_[0])*(B_[1]-A_[1])
    if abs(D)<1e-9:continue
    b=((X-A_[0])*(C_[1]-A_[1])-(C_[0]-A_[0])*(Y_-A_[1]))/D;c=((B_[0]-A_[0])*(Y_-A_[1])-(X-A_[0])*(B_[1]-A_[1]))/D;o=1-b-c;e=.6/max(1,np.sqrt(abs(D)));k_=(b>-e)&(c>-e)&(o>-e)
    if not k_.any():continue
    bb=np.stack([o,b,c],-1)[k_];pos[y0:y1+1,x0:x1+1][k_]=bb@V2[t];nor[y0:y1+1,x0:x1+1][k_]=bb@N2[t];got[y0:y1+1,x0:x1+1][k_]=1
tp=pos[got];tn_=nrm(nor[got]);ok=go>.15;tr=cKDTree(gp[ok]);dd,ii=tr.query(tp,16,workers=-1);sg=np.maximum(gs[ok][ii],.004*k*.5);ww=go[ok][ii]*np.exp(-.5*(dd/(sg*1.6))**2)+1e-6/(dd+1e-4);col=np.einsum('nk,nkc->nc',ww/ww.sum(1,keepdims=True),gcol[ok][ii]).clip(0,1)
tex=np.zeros((T,T,3));tex[got]=col
from scipy.ndimage import distance_transform_edt
i_=distance_transform_edt(~got,return_distances=False,return_indices=True);tex=tex[i_[0],i_[1]]
g=GLB();o=g.j;o['extensionsUsed']=['KHR_mesh_quantization'];o['extensionsRequired']=['KHR_mesh_quantization'];nv=len(V2);assert nv<65535
att={'POSITION':g.acc(V2,'f4','VEC3',target=34962,mm=True),'NORMAL':g.acc(np.round(N2*127),'i1','VEC3',True,34962),'TEXCOORD_0':g.acc(np.round(UV.clip(0,1)*65535),'u2','VEC2',True,34962)}
bio=io.BytesIO();Image.fromarray((tex.clip(0,1)*255+.5).astype('u1')).save(bio,'JPEG',quality=88,subsampling=0)
o['images']=[{'mimeType':'image/jpeg','bufferView':g.view(bio.getvalue()),'name':a.name+'_atlas'}];o['samplers']=[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}];o['textures']=[{'source':0,'sampler':0}];o['materials']=[{'name':a.name+'_mat','pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.88,'baseColorTexture':{'index':0}},'doubleSided':True}]
o['meshes']=[{'name':a.name,'primitives':[{'attributes':att,'indices':g.acc(F2.reshape(-1),'u2','SCALAR',target=34963),'material':0}]}];o['scenes'][0]['nodes']=[g.node(name=a.name,mesh=0)];print(a.out,g.save(a.out)//1024,'KB')
