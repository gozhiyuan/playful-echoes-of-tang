"""把出好的图装进游戏：python install.py 出图目录 [chN …] [--force]
照 map/chN.txt 逐行处理；源图比上次装的新才重做（记录在 出图目录/.installed.json）。在 heavy.lock 里独占，用满四线程。"""
import sys,os,json,subprocess,time
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));O=os.path.abspath(sys.argv[1]);ch=[a for a in sys.argv[2:] if a[0]!='-'] or [f[:-4] for f in sorted(os.listdir(H+'/map'))];A=os.path.abspath(H+'/../../public/assets/art');R=O+'/.installed.json';done=json.load(open(R)) if os.path.exists(R) else {}
L=[]
for c in ch:
    for l in open(f'{H}/map/{c}.txt'):
        l=l.split('#')[0].split()
        if len(l)>2:
            s=f'{O}/{l[0]}.png';k=' '.join(l)
            if os.path.exists(s) and ('--force' in sys.argv or done.get(k)!=os.path.getmtime(s)):L.append((s,k,l))
WANT=os.environ.get('MEM_WANT','')  # 指一个文件：抠像时放着它，别的任务看见就先别开新的
def room(gb=7.9,most=900):
    if WANT:open(WANT,'w').close()
    t=time.time()
    while time.time()-t<most and int([l for l in open('/proc/meminfo') if l.startswith('MemAvailable')][0].split()[1])<gb*1048576:time.sleep(3)
def run(x):
    s,k,(i,how,dst,*r)=x;d=f'{A}/{dst}'
    c=['sheet',s,d,*r] if how in('sheet','things') else ['sheet',s,d,*r,'--mode','face','--h','720'] if how=='face' else [how,s,d+('.webp' if how in('cut','key') else ''),*r]
    for n in range(4):  # 抠像一次要六个多 GB：先等够内存；被系统停了（-9）就再来
        cut=how in('sheet','things','face','cut');lite=how=="things" or (n in(0,3) if how=="face" else n>1)  # 底是平涂的：东西和大像走不用模型的那条，大像抠不了再上模型；全身的手脚细，还是用模型，停过两次才换
        if cut and not lite:room()
        p=subprocess.run([sys.executable,'-W','ignore',H+'/post.py',*c],capture_output=True,text=True,env={**os.environ,'T':'4',**({'MATTE':'plain'} if lite else {})})
        if p.returncode!=-9 and (p.returncode==0 or not(how=='face' and n==0)):break
    ok=p.returncode==0;p.stderr=p.stderr or f"（没有报错文字，退出码 {p.returncode}；-9 多半是内存不够被系统停了）"
    if ok:done[k]=os.path.getmtime(s)
    print('好' if ok else '错',i,dst,p.stdout.strip().replace('\n',' | ')[:200] if ok else p.stderr[-400:],flush=True)
# 同一个人物目录共用 meta.json，不能同时写：按去处分组
G={}
for x in L:G.setdefault(x[2][2],[]).append(x)
with ThreadPoolExecutor(int(os.environ.get('J','1'))) as e:list(e.map(lambda g:[run(x) for x in g],G.values()))
json.dump(done,open(R,'w'))
if WANT and os.path.exists(WANT):os.remove(WANT)
