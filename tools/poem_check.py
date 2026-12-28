"""诗文核对：和《全唐诗》数据逐字比。先跑 poem_dump.mjs 出 poems.json；数据取自 chinese-poetry/chinese-poetry 的 全唐诗/poet.tang.*.json。
python tools/poem_check.py 数据目录 poems.json   （要装 opencc-python-reimplemented）"""
import json,glob,re,difflib
from opencc import OpenCC
import sys;D,PJ=sys.argv[1:3];t2s=OpenCC('t2s').convert
Q=[]
for f in glob.glob(D+'/*.json'):
    try:J=json.load(open(f))
    except Exception as e:print('坏',f);continue
    Q+=[(p['author'],p['title'],''.join(p['paragraphs'])) for p in J]
print(len(Q),'首');cl=lambda s:re.sub(r'[^\u4e00-\u9fff]','',s)
A={}
for a,t,p in Q:A.setdefault(t2s(a),[]).append((t2s(t),cl(t2s(p))))
for k,p in json.load(open(PJ)).items():
    L=p.get('lines') or [];L=[x if isinstance(x,str) else x.get('t') or x.get('zh') or '' for x in L];mine=cl(''.join(L));c=A.get(p.get('author',''),[])
    if not c or not mine:print('?',k,p.get('title'),p.get('author'),len(mine));continue
    best=max(c,key=lambda q:sum(1 for i in range(0,len(mine)-3,2) if mine[i:i+4] in q[1]));m=difflib.SequenceMatcher(None,mine,best[1],autojunk=False)
    d=[(mine[a:b],best[1][x:y][:12]) for o,a,b,x,y in m.get_opcodes() if o!='equal' and not(o=='insert' and (a==0 or a==len(mine)))]
    print('=' if not d else '≠',k,p.get('title'),'|',best[0],d[:12])
