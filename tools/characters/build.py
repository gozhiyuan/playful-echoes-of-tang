"""build.py [ids…|anims|animals|props|all]  → public/assets/models/*.glb + manifest.json"""
import sys,os,json,time,fcntl
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from body import *; import humans
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/assets/models')
ROBED=set('libai_young libai_mid libai_old dufu dufu_old wangwei hezhizhang chaoheng yuandanqiu cenxun liyangbing xiaoman_adult monk jiadao hanyu liuzongyuan lishangyin'.split())
def one(i):
    t=time.time(); c=humans.CH[i](); P=c.m.merged()[0]; sc=c.p.get('scale',1.); c.atlas=bleed(c.atlas,[tuple(v*AS for v in r) for r in RECT.values()])
    n=export(f'{OUT}/{i}.glb',c.m,c.skel,c.atlas,name=i,scale=sc,rough=c.p.get('rough',.88),jpegq=74)
    for q in (66,58,50):
        if n>445*1024: n=export(f'{OUT}/{i}.glb',c.m,c.skel,c.atlas,name=i,scale=sc,rough=c.p.get('rough',.88),jpegq=q)
    F=sum(len(f) for f in c.m.F)
    os.makedirs(CACHE+'/atlas',exist_ok=True); Image.fromarray((np.clip(c.atlas,0,1)*255).astype('u1')).save(f'{CACHE}/atlas/{i}.png')
    print(f'{i}: {F} tris {len(P)} v {n//1024}KB h={P[:,1].max()*sc:.2f} {time.time()-t:.1f}s',flush=True)
    hd=next(q for n,_,q in c.skel if n=='head'); hy=hd[1]+c.htf(np.array([0,1.4865,.09]))[1]-1.425
    d=dict(height=round(float(P[:,1].max()*sc),3),scale=sc,eye=round(hy*sc,3),anims='anims_human')
    if i in ROBED: d['clips']=dict(idle='idle_robe',walk='walk_robe')
    return {i:d}
def manifest(up):
    p=OUT+'/manifest.json'
    with open(CACHE+'/lock','w') as l:
        fcntl.flock(l,fcntl.LOCK_EX); m=json.load(open(p)) if os.path.exists(p) else {}; 
        for k,v in up.items():
            if k=='props': m.setdefault('props',{}).update(v)
            else: m[k]=v
        json.dump(m,open(p,'w'),separators=(',',':'))
if __name__=='__main__':
    a=sys.argv[1:] or ['all']
    if 'all' in a: a=['anims','animals','props']+list(humans.CH)
    for i in a:
        if i=='anims':
            import anims; C={k:anims.bake(f,d,k not in anims.ONCE) for k,(f,d) in anims.C.items()}; print('anims_human',export(f'{OUT}/anims_human.glb',None,SKEL,clips=C,name='anims_human')//1024,'KB',flush=True); manifest({'anims_human':dict(clips={k:d for k,(f,d) in anims.C.items()},bones=BONES,speed=anims.SPEED)})
        elif i=='animals' or i in ('cat','deer','horse','monkey','crow','crane','donkey'):
            import animals; r=animals.build(None if i=='animals' else [i]); sp=dict(cat=dict(walk=.21,run=1.24),deer=dict(walk=.66,run=3.6),horse=dict(walk=.77),donkey=dict(walk=.52))
            for k in r: r[k]['speed']=sp.get(k,{}); r[k].update(dict(horse=dict(seat=[0,1.19,-.02]),donkey=dict(seat=[0,.84,-.03])).get(k,{}))
            manifest(r)
        elif i=='props':
            import props; r=props.build(); manifest({'props':{k[5:]:v for k,v in r.items()}})
        else: manifest(one(i))
