"""Core toolkit: SDF sculpting, lofted cloth, painted atlas, GLB writer (no Blender exporter involved)."""
import numpy as np, json, struct, io, hashlib, os, pickle
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.interpolate import PchipInterpolator
from skimage.measure import marching_cubes
CACHE='/tmp/claude-0/s/473412459574/scratchpad/chars/cache'; os.makedirs(CACHE,exist_ok=True)

# ---------- colour
def hexc(h):
    if not isinstance(h,str): return np.array(h,float)
    h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)])
def lin(c): c=np.asarray(c,float); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def srgb(c): c=np.clip(np.asarray(c,float),0,1); return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
def mix(a,b,t):
    a=hexc(a);b=hexc(b);t=np.asarray(t,float)
    return a+(b-a)*(t[...,None] if t.ndim else t)
def ss(a,b,x): t=np.clip((np.asarray(x,float)-a)/(b-a),0,1); return t*t*(3-2*t)
def nrm(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)

# ---------- SDF
def L(v): return np.sqrt((v*v).sum(-1))
def ell(P,c,r,R=None):
    q=P-np.asarray(c,float)
    if R is not None: q=q@R           # R columns = local axes
    r=np.asarray(r,float); k0=L(q/r); k1=L(q/(r*r)); return k0*(k0-1)/np.maximum(k1,1e-6)
def cone(P,a,b,ra,rb):
    a=np.asarray(a,float);b=np.asarray(b,float);ba=b-a;t=np.clip(((P-a)@ba)/(ba@ba),0,1)
    return L(P-a-t[:,None]*ba)-(ra+(rb-ra)*t)
def chain(P,pts,k=.0):
    """pts: list of (x,y,z,r) – round cones joined"""
    d=None
    for a,b in zip(pts[:-1],pts[1:]):
        e=cone(P,a[:3],b[:3],a[3],b[3]); d=e if d is None else (smin(d,e,k) if k else np.minimum(d,e))
    return d
def box(P,c,h,r=.0,R=None):
    q=P-np.asarray(c,float)
    if R is not None:q=q@R
    q=np.abs(q)-(np.asarray(h,float)-r); return L(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
def torus(P,c,R0,r,axis=1):
    q=P-np.asarray(c,float); a=q[:,axis]; o=[i for i in range(3) if i!=axis]
    return np.sqrt((np.sqrt((q[:,o]**2).sum(-1))-R0)**2+a*a)-r
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def rot(axis,deg):
    a=np.radians(deg);c,s=np.cos(a),np.sin(a)
    return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[axis],float)

def decimate(V,F,n):
    import bpy
    me=bpy.data.meshes.new('t'); me.from_pydata(V.tolist(),[],F.tolist()); ob=bpy.data.objects.new('t',me); bpy.context.scene.collection.objects.link(ob)
    m=ob.modifiers.new('d','DECIMATE'); m.ratio=min(1,n/len(F))
    dg=bpy.context.evaluated_depsgraph_get(); ev=ob.evaluated_get(dg); m2=ev.to_mesh(); m2.calc_loop_triangles()
    v=np.empty(len(m2.vertices)*3); m2.vertices.foreach_get('co',v); f=np.empty(len(m2.loop_triangles)*3,int); m2.loop_triangles.foreach_get('vertices',f)
    ev.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    return v.reshape(-1,3),f.reshape(-1,3)
def grad(f,V,e=.0015):
    g=np.stack([f(V+np.eye(3)[i]*e)-f(V-np.eye(3)[i]*e) for i in range(3)],-1); return nrm(g)
def sculpt(f,lo,hi,vox,tris,project=True,ne=.0015):
    lo=np.asarray(lo,float);hi=np.asarray(hi,float); n=np.ceil((hi-lo)/vox).astype(int)+1
    ax=[lo[i]+np.arange(n[i])*vox for i in range(3)]
    G=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3)
    D=np.concatenate([f(g) for g in np.array_split(G,max(1,len(G)//200000))]).reshape(n)
    key=hashlib.md5(D.astype('f4').tobytes()+str((tris,vox,2)).encode()).hexdigest(); p=f'{CACHE}/{key}.pkl'
    if os.path.exists(p): V,F=pickle.load(open(p,'rb')); V=V+lo
    else:
        V,F,_,_=marching_cubes(D,0,spacing=(vox,)*3); V=V+lo; F=F[:,::-1]
        # orientation: make outward
        a,b,c=V[F[:,0]],V[F[:,1]],V[F[:,2]]
        if (np.einsum('ij,ij->i',np.cross(b-a,c-a),grad(f,(a+b+c)/3)).mean()<0): F=F[:,::-1]
        V,F=decimate(V,F,tris); pickle.dump((V-lo,F),open(p,'wb'))
    if project:
        for _ in range(2): V=V-grad(f,V)*np.clip(f(V),-vox,vox)[:,None]
    return V,F,grad(f,V,ne)

# ---------- noise / painting
_rng=np.random.default_rng(7)
def noise2(h,w,scale,seed=0,oct=4,wrap=True):
    r=np.random.default_rng(seed); out=np.zeros((h,w)); amp=1;tot=0
    sy,sx=(scale if isinstance(scale,tuple) else (scale,scale))
    for o in range(oct):
        n=gaussian_filter(r.standard_normal((h,w)),(max(sy/2**o,.5),max(sx/2**o,.5)),mode='wrap' if wrap else 'reflect'); n/=n.std()+1e-9; out+=amp*n;tot+=amp*amp;amp*=.55
    return out/np.sqrt(tot)

class Sub:
    __array_ufunc__=None
    def __init__(s,m,sl): s.m,s.sl=m,sl
    def __mul__(s,k): return Sub(s.m*k,s.sl)
    __rmul__=__mul__

class Canvas:
    """float RGB canvas with soft anti-aliased strokes; coordinates given through a mapping (metres->px)"""
    def __init__(s,w,h,col,map=None): s.w,s.h=w,h; s.a=np.ones((h,w,3))*hexc(col); s.m=map or (lambda p:p); s.Y,s.X=np.mgrid[0:h,0:w].astype(float)
    def px(s,pts): return np.array([s.m(p) for p in np.atleast_2d(pts)],float)
    def comp(s,mask,col):
        if isinstance(mask,Sub):
            m=np.clip(mask.m,0,1)[...,None]; s.a[mask.sl]=s.a[mask.sl]*(1-m)+hexc(col)*m; return
        m=np.clip(mask,0,1)[...,None]; s.a=s.a*(1-m)+hexc(col)*m
    def mul(s,mask,col): m=np.clip(mask,0,1)[...,None]; s.a=s.a*(1-m+hexc(col)*m)
    def poly(s,pts,blur=.6):
        from PIL import ImageDraw
        im=Image.new('L',(s.w,s.h),0); ImageDraw.Draw(im).polygon([tuple(p) for p in s.px(pts)],fill=255); return gaussian_filter(np.asarray(im)/255.,blur)
    def stroke(s,pts,w0,w1=None,wm=None,n=60,blur=.6,scale=1.):
        """tapered brush stroke through pts (smooth). widths in px: start, end, mid"""
        P=s.px(pts); t=np.linspace(0,1,len(P)); tt=np.linspace(0,1,n)
        if len(P)>2: Q=np.stack([PchipInterpolator(t,P[:,i])(tt) if False else catmull(P,tt)[:,i] for i in range(2)],-1)
        else: Q=P[0]+(P[1]-P[0])*tt[:,None]
        w1=w0 if w1 is None else w1; wm=max(w0,w1) if wm is None else wm
        W=np.where(tt<.5,w0+(wm-w0)*np.sin(tt*np.pi),w1+(wm-w1)*np.sin(tt*np.pi))
        x0,y0=np.floor(Q.min(0)-W.max()-3).astype(int);x1,y1=np.ceil(Q.max(0)+W.max()+3).astype(int)
        x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,s.w),min(y1,s.h); 
        x0,y0=max(x0-4,0),max(y0-4,0);x1,y1=min(x1+4,s.w),min(y1+4,s.h); sl=(slice(y0,y1),slice(x0,x1))
        if x1<=x0 or y1<=y0: return Sub(np.zeros((1,1)),(slice(0,1),slice(0,1)))
        X=s.X[y0:y1,x0:x1];Y=s.Y[y0:y1,x0:x1]; d=np.full(X.shape,1e9)
        for q,w in zip(Q,W): d=np.minimum(d,np.hypot(X-q[0],Y-q[1])-w/2)
        M=np.clip(.5-d,0,1); return Sub(gaussian_filter(M,blur) if blur else M,sl)
    def blob(s,c,rx,ry,p=1.): c=s.px([c])[0]; return np.exp(-(((s.X-c[0])/rx)**2+((s.Y-c[1])/ry)**2)**p)
def catmull(P,t):
    P=np.asarray(P,float); n=len(P)-1; Pe=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); x=np.asarray(t)*n; i=np.clip(np.floor(x).astype(int),0,n-1); u=(x-i)[:,None]
    a,b,c,d=Pe[i],Pe[i+1],Pe[i+2],Pe[i+3]
    return .5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u**3)

# ---------- mesh
class Mesh:
    def __init__(s,bones): s.bones=bones; s.bi={b:i for i,b in enumerate(bones)}; s.P=[];s.N=[];s.U=[];s.C=[];s.W=[];s.F=[];s.n=0
    def w(s,n,d):
        """dense weights from dict bone->scalar/array, or a string"""
        if isinstance(d,str): d={d:1.}
        W=np.zeros((n,len(s.bones)))
        for b,v in d.items(): W[:,s.bi[b]]+=v
        return W/np.maximum(W.sum(1,keepdims=True),1e-9)
    def add(s,P,N,F,U,C,W):
        n=len(P); U=np.broadcast_to(U,(n,2)); C=np.broadcast_to(np.asarray(C,float),(n,3))
        W=W if isinstance(W,np.ndarray) else s.w(n,W)
        used=np.unique(F); re=np.full(n,-1); re[used]=np.arange(len(used))
        for l,a in zip((s.P,s.N,s.U,s.C,s.W),(P,N,U,C,W)): l.append(np.asarray(a,float)[used])
        s.F.append(re[F]+s.n); s.n+=len(used)
    def grid(s,P,U,C,W,wrap=False,flip=False,N=None,keep=None):
        """P: rows×cols×3. wrap → last col equals first col geometrically (must be duplicated by the caller, for the uv seam)"""
        m,n=P.shape[:2]
        if N is None: N=gridnormals(P,wrap)
        if flip: N=-N
        i=np.arange(m*n).reshape(m,n); a,b,c,d=i[:-1,:-1],i[:-1,1:],i[1:,:-1],i[1:,1:]
        q=np.stack([a,c,b,b,c,d],-1).reshape(m-1,n-1,2,3)
        if flip:q=q[...,::-1]
        if keep is not None: q=q[keep(P[:-1,:-1])] if callable(keep) else q[keep]
        F=q.reshape(-1,3); PP=P.reshape(-1,3)
        ar=L(np.cross(PP[F[:,1]]-PP[F[:,0]],PP[F[:,2]]-PP[F[:,0]])); F=F[ar>1e-9]
        r=lambda a,k: np.broadcast_to(np.asarray(a,float),(m,n,k)).reshape(-1,k)
        s.add(PP,N.reshape(-1,3),F,r(U,2),r(C,3),W.reshape(m*n,-1) if isinstance(W,np.ndarray) else W)
    def merged(s): return tuple(np.concatenate(x) for x in (s.P,s.N,s.U,s.C,s.W,s.F))
def gridnormals(P,wrap):
    if wrap: Q=np.concatenate([P[:,-2:-1],P,P[:,1:2]],1); du=Q[:,2:]-Q[:,:-2]
    else: du=np.gradient(P,axis=1)
    dv=np.gradient(P,axis=0); return nrm(np.cross(dv,du))

# ---------- GLB
CT={'f4':5126,'u2':5123,'u1':5121,'i2':5122,'i1':5120,'u4':5125}
class GLB:
    def __init__(s): s.b=bytearray(); s.j={'asset':{'version':'2.0','generator':'echoes-of-tang chars'},'bufferViews':[],'accessors':[],'nodes':[],'scenes':[{'nodes':[]}],'scene':0}
    def view(s,data,target=None,stride=None):
        while len(s.b)%4: s.b.append(0)
        v={'buffer':0,'byteOffset':len(s.b),'byteLength':len(data)}
        if target:v['target']=target
        if stride:v['byteStride']=stride
        s.b+=data; s.j['bufferViews'].append(v); return len(s.j['bufferViews'])-1
    def acc(s,a,dt,typ,norm=False,target=None,mm=False,pad=None):
        a=np.ascontiguousarray(a.astype('<'+dt)); n=len(a); A={'componentType':CT[dt],'count':n,'type':typ}
        if norm:A['normalized']=True
        if mm:A['min']=np.atleast_1d(a.min(0)).tolist();A['max']=np.atleast_1d(a.max(0)).tolist()
        st=None
        if target==34962 and a.ndim==2 and (a.shape[1]*a.itemsize)%4:
            k=(4-(a.shape[1]*a.itemsize)%4)//a.itemsize; a=np.concatenate([a,np.zeros((n,k),a.dtype)],1)
            st=a.shape[1]*a.itemsize
        A['bufferView']=s.view(a.tobytes(),target,st); s.j['accessors'].append(A); return len(s.j['accessors'])-1
    def node(s,**k): s.j['nodes'].append(k); return len(s.j['nodes'])-1
    def save(s,path):
        while len(s.b)%4: s.b.append(0)
        s.j['buffers']=[{'byteLength':len(s.b)}]; js=json.dumps(s.j,separators=(',',':')).encode(); js+=b' '*(-len(js)%4)
        with open(path,'wb') as f: f.write(struct.pack('<III',0x46546C67,2,28+len(js)+len(s.b))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(s.b),0x004E4942)+bytes(s.b))
        return os.path.getsize(path)

def qslerp_fix(Q):
    Q=Q.copy()
    for i in range(1,len(Q)):
        if (Q[i]*Q[i-1]).sum()<0:Q[i]*=-1
    return Q
def export(path,mesh=None,skel=None,atlas=None,clips=None,scale=1.,rough=.88,name='char',double=True,jpegq=88,morphs=None,u8col=False):
    """skel: list of (name,parent|None,pos(3) in model space); all rest rotations are identity.
    clips: {name:{'t':times,'rot':{bone:Q[n,4]},'pos':{bone:P local},'scl':{..}}}"""
    g=GLB(); j=g.j; j['extensionsUsed']=['KHR_mesh_quantization'];j['extensionsRequired']=['KHR_mesh_quantization']
    root=g.node(name=name,children=[]); j['scenes'][0]['nodes']=[root]
    if scale!=1: j['nodes'][root]['scale']=[scale]*3
    bn={}
    if skel:
        pos={b:np.asarray(p,float) for b,_,p in skel}
        for b,par,p in skel:
            loc=pos[b]-(pos[par] if par else 0); bn[b]=g.node(name=b,translation=[round(float(x),5) for x in loc])
            pn=j['nodes'][bn[par] if par else root]; pn.setdefault('children',[]).append(bn[b])
        ibm=np.tile(np.eye(4),(len(skel),1,1)); 
        for i,(b,_,p) in enumerate(skel): ibm[i,:3,3]=-pos[b]
        j['skins']=[{'joints':[bn[b] for b,_,_ in skel],'inverseBindMatrices':g.acc(ibm.transpose(0,2,1).reshape(-1,16),'f4','MAT4'),'skeleton':bn[skel[0][0]]}]
    if mesh:
        P,N,U,C,W,F=mesh.merged(); n=len(P)
        at={'POSITION':g.acc(P,'f4','VEC3',target=34962,mm=True),'NORMAL':g.acc(np.round(nrm(N)*127),'i1','VEC3',True,34962),'COLOR_0':g.acc(np.round(np.clip(np.c_[srgb(C),np.ones(n)],0,1)*255),'u1','VEC4',True,34962) if u8col else g.acc(np.round(np.clip(np.c_[C,np.ones(n)],0,1)*65535),'u2','VEC4',True,34962)}   # 8-bit colours are stored display-referred (actors.js fetchGLB knows)
        if atlas is not None: at['TEXCOORD_0']=g.acc(np.round(np.clip(U,0,1)*65535),'u2','VEC2',True,34962)
        if skel:
            k=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,k,1); w=w/w.sum(1,keepdims=True); q=np.round(w*255).astype(int); q[:,0]+=255-q.sum(1); k=np.where(q>0,k,0)
            at['JOINTS_0']=g.acc(k,'u1','VEC4',target=34962); at['WEIGHTS_0']=g.acc(q,'u1','VEC4',True,34962)
        assert n<65535
        m={'name':name+'_mat','pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':rough},'doubleSided':double}
        if atlas is not None:
            bio=io.BytesIO(); Image.fromarray((np.clip(atlas,0,1)*255+.5).astype('u1')).save(bio,'JPEG',quality=jpegq,subsampling=0)
            j['images']=[{'mimeType':'image/jpeg','bufferView':g.view(bio.getvalue()),'name':name+'_atlas'}]; j['samplers']=[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}]
            j['textures']=[{'source':0,'sampler':0}]; m['pbrMetallicRoughness']['baseColorTexture']={'index':0}
        j['materials']=[m]; j['meshes']=[{'name':name,'primitives':[{'attributes':at,'indices':g.acc(F.reshape(-1),'u2','SCALAR',target=34963),'material':0}]}]
        if morphs:   # shape keys, stored sparsely: only the skirt moves
            tg=[]
            for ix,dP,dN in morphs.values():
                vi=g.view(np.asarray(ix,'<u2').tobytes()); t={}
                for k,a,ct,nm in (('POSITION',dP.astype('<f4'),5126,0),('NORMAL',np.round(dN*32767).astype('<i2'),5122,1)):
                    A={'componentType':ct,'count':n,'type':'VEC3','sparse':{'count':len(ix),'indices':{'bufferView':vi,'componentType':5123},'values':{'bufferView':g.view(a.tobytes())}}}
                    if nm: A['normalized']=True
                    else: A['min']=np.minimum(dP.min(0),0).tolist();A['max']=np.maximum(dP.max(0),0).tolist()
                    j['accessors'].append(A); t[k]=len(j['accessors'])-1
                tg.append(t)
            j['meshes'][0]['primitives'][0]['targets']=tg; j['meshes'][0]['weights']=[0]*len(tg); j['meshes'][0]['extras']={'targetNames':list(morphs)}
        mn=g.node(name=name+'_mesh',mesh=0); j['nodes'][root]['children'].append(mn)
        if skel:j['nodes'][mn]['skin']=0
    if clips:   # tracks at rest are dropped, dense tracks thinned to the largest stride that stays within tolerance, equal data shared
        from scipy.spatial.transform import Rotation as Ro
        j['animations']=[]; pool={}; buf=bytearray(); acs=[]
        def put(a,dt,typ,norm=False,mm=False):
            a=np.ascontiguousarray(a.astype('<'+dt)); k=(a.tobytes(),typ)
            if k not in pool:
                while len(buf)%4: buf.append(0)
                A={'byteOffset':len(buf),'componentType':CT[dt],'count':len(a),'type':typ}
                if norm: A['normalized']=True
                if mm: A['min']=[float(a.min())];A['max']=[float(a.max())]
                buf.extend(k[0]); j['accessors'].append(A); acs.append(A); pool[k]=len(j['accessors'])-1
            return pool[k]
        rest={b:np.asarray(p,float)-(pos[par] if par else 0) for b,par,p in skel}
        for cn,c in clips.items():
            S=[];H=[]; T=np.asarray(c['t']); n=len(T)-1
            for path_,typ in (('rot','rotation'),('pos','translation'),('scl','scale')):
                for b,Q in c.get(path_,{}).items():
                    Q=np.asarray(Q,float); r=typ=='rotation'
                    if r: Q=qslerp_fix(Q)
                    ref=np.array([0,0,0,1.]) if r else rest[b] if typ=='translation' else np.ones(3)
                    if min(np.abs(Q-ref).max(),np.abs(Q+ref).max() if r else 9)<(.0012 if r else 2e-4): continue
                    tol=.0045 if r else .0012; ix=np.arange(n+1)
                    if np.abs(Q-Q[0]).max()<(.0008 if r else 2e-4): ix=np.array([0,n])
                    elif b!='lids':
                        for st in (6,5,4,3,2):
                            I=np.unique(np.r_[np.arange(0,n+1,st),n]); q=np.stack([np.interp(np.arange(n+1),I,Q[I,k]) for k in range(Q.shape[1])],1); q=nrm(q) if r else q
                            if np.abs(q-Q).max()<tol: ix=I; break
                    ti=put(T[ix],'f4','SCALAR',mm=True); o=put(np.round(Q[ix]*32767),'i2','VEC4',True) if r else put(Q[ix],'f4','VEC3')
                    S.append({'input':ti,'output':o}); H.append({'sampler':len(S)-1,'target':{'node':bn[b],'path':typ}})
            j['animations'].append({'name':cn,'samplers':S,'channels':H})
        v=g.view(bytes(buf))
        for A in acs: A['bufferView']=v
    return g.save(path)
def bleed(atlas,rects):
    """extend every island into the gutters so mip-maps never pick up a foreign colour"""
    from scipy.ndimage import distance_transform_edt
    m=np.ones(atlas.shape[:2],bool)
    for x,y,w,h in rects: m[y:y+h,x:x+w]=False
    i=distance_transform_edt(m,return_distances=False,return_indices=True); return atlas[i[0],i[1]]
