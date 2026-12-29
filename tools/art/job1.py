"""只取某章的几张活儿，写成 one/<id>.json：python job1.py 章 组 去处目录 [id,id…]
定妆图没画（三维版不需要）时，参照图改用三维转身图 out/t3_<人>.png；都没有就不带参照。打印写下的 id。在出图目录里跑。"""
import sys,os,io,re,json,contextlib,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
mod,grp,dst,*ids=sys.argv[1:];ids=ids[0].split(',') if ids else None
sys.argv=['x']
with contextlib.redirect_stdout(io.StringIO()):import cast3d
T={'out/'+i+'.png':'out/t3_'+k+'.png' for k,(m,i) in cast3d.ART.items()}
T.update({'out/pj_m.png':'out/t3_player_m.png','out/pj_f.png':'out/t3_player_f.png','out/c0_pm.png':'out/t3_player_m.png','out/c0_pf.png':'out/t3_player_f.png'})
H=os.path.dirname(os.path.abspath(__file__))
MORE={'c3_deer':['wangwei'],'c3_zhuli':['wangwei'],'c7_bing':['liyangbing'],'w8_lamp_cg':['dufu_old','weiba'],'w8_door':['dufu_old'],'c5_gate':['dufu_old']}  # 露脸的人都要带上自己的转身图，不然画出来是另一个人
for o in json.loads(subprocess.run([sys.executable,f'{H}/{mod}.py',grp],capture_output=True,text=True,check=True).stdout):
    if ids and o['id'] not in ids:continue
    r=[x if os.path.exists(x) else T.get(x) for x in (o.get('ref') or [])+['out/t3_'+m+'.png' for m in MORE.get(o['id'],[])]];r=[x for x in r if x and os.path.exists(x)]
    o['ref']=r or None
    if grp=='cg' and '-day ' not in o['prompt']:o['prompt']+=' Painted illustration, not a photograph. Any Tang person wears hems down to the ankles and plain closed cloth shoes; no thong sandals, no flip-flops, no gloves. Tang clothing only: loose robes whose collar is either a wide flat V-shaped cross collar lapped left over right, or a plain round neckline, held shut by a cloth sash; never a stand-up collar, never frog buttons or loops, no trousers showing below the robe. Tang men wear their long hair pulled up into a topknot, never short modern hair. Every oil lamp is a small open clay dish with a wick and a bare flame, never a glass chimney; no hanging electric-looking lamps.'
    if '-day ' not in o['prompt'] and 'mug' not in o['prompt']:o['prompt']=re.sub(r'(?<!handleless )\bcup(s?)\b',r'handleless cup\1',o['prompt'],count=1)+(' Every cup is a tiny shallow Tang wine bowl without any handle or saucer.' if 'cup' in o['prompt'] else '')  # 不说清楚就画成咖啡杯
    if not r:o.pop('ref')
    json.dump([o],open(f"{dst}/{o['id']}.json",'w'),ensure_ascii=False);print(o['id'])
