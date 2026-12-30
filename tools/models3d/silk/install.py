"""造好的人装进游戏：python install.py [名字…]（不写=脸已画好的全部）。forge → reseat（烘坐跪衣摆）→ public/assets/models，并登记 manifest 的身高、眼高、步态。"""
import sys,json,subprocess,os,struct
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
H=Path(__file__).resolve().parent;R=H.parents[2];sys.path.insert(0,str(H));import cast
from faces import WOMEN,GIRLS
K=Path(os.environ.get('SILK_KIT','/tmp/claude-0/s/473412459574/scratchpad/silk32'));M=R/'public/assets/models';O=K/'fin'
ids=[k for k,r in cast.CAST.items() if k in sys.argv[1:] or r.get('face') in sys.argv[1:]] if sys.argv[1:] else [k for k,r in cast.CAST.items() if (K/f"face/raw/front_{r.get('face',k)}.png").exists()]
O.mkdir(exist_ok=True)
bad=[]
def one(b):r=subprocess.run([sys.executable,'-W','ignore',str(H/'forge.py'),*b,'--lo','--out',str(O)],capture_output=True,text=True);bad.append(b) if r.returncode else 0;return r.stdout+(r.stderr[-900:] if r.returncode else '')
n=3;print(*ThreadPoolExecutor(n).map(one,[ids[i::n] for i in range(n) if ids[i::n]]),sep='')
if bad:sys.exit('没造成，什么也没装')
def seat(f):return subprocess.run(['node',str(R/'tools/models3d/reseat.mjs'),str(O/f),str(M/f)],capture_output=True,text=True)
fs=[f'{i}{s}.glb' for i in ids for s in('','@lo')]
for f,r in zip(fs,ThreadPoolExecutor(3).map(seat,fs)):
    if r.returncode or not (M/f).exists():print('坐姿没烘上',f,r.stderr[-300:])
from tidy import tidy
for f in fs:tidy(M/f)
man=json.load(open(M/'manifest.json'))
for i in ids:
    b=(M/f'{i}.glb').read_bytes();l=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+l]);sc=(j['nodes'][j['scenes'][0]['nodes'][0]].get('scale') or [1])[0];ac=j['accessors'];hi=max(ac[p['attributes']['POSITION']]['max'][1] for m in j['meshes'] for p in m['primitives']);r=cast.CAST[i]
    names=[n.get('name') for n in j['nodes']];eye=1.512;e={'height':round(hi*sc,3),'scale':round(sc,3),'eye':round(eye*sc,3),'anims':'anims_human'}
    kitrobe=ac[j['meshes'][0]['primitives'][0]['attributes']['POSITION']];w=r.get('face',i);longr=json.load(open(K/'long.json')).get(i,1) if (K/'long.json').exists() else 1
    if w not in WOMEN+GIRLS and longr and not r.get('modern'):e['clips']={'idle':'idle_robe','walk':'walk_robe'}
    man[i]={**{k:v for k,v in man.get(i,{}).items() if k not in('clips',)},**e}
s=open(M/'manifest.json').read();ind=s.startswith('{\n');json.dump(man,open(M/'manifest.json','w'),ensure_ascii=False,indent=1 if ind else None,separators=None if ind else (',',':'))
print('装好',len(ids),'个')
