"""出图队列：python runq.py 工作目录。queue.txt 一行一组“章脚本 组名 [id,id…]”，随时可改；做完的行首加 #。
每组先把提示词编码好，再五张一批出图、马上装进游戏（install.py）并提交推送；大模型都在 heavy.lock 里排队。"""
import sys,os,json,subprocess,time
P=os.path.abspath(sys.argv[1]);H=os.path.dirname(os.path.abspath(__file__));os.chdir(P);PY=P+'/ai/bin/python';N=int(os.environ.get('N','5'))
def log(t):open('art.log','a').write(t+'\n')
def heavy(*a):
    r=subprocess.run(['flock','heavy.lock',PY,'-u','-W','ignore',*a],capture_output=True,text=True);log('\n'.join(l for l in (r.stdout+(r.stderr[-600:] if r.returncode else '')).split('\n') if l and 'Loading' not in l and '装载' not in l));return r.returncode
# 装图要几分钟，不在你正编辑的仓库里装：在工作目录里另放一份副本 wt/，装好、提交、推送，再一次拉回来
R=os.path.abspath(H+'/../..');W=P+'/wt';A='public/assets/art'
def git(d,*a):return subprocess.run(['git','-C',d,*a],capture_output=True,text=True)
if not os.path.isdir(W):
    u=git(R,'remote','get-url','origin').stdout.strip();subprocess.run(['git','clone','-q','-b','v2',R,W],check=True);git(W,'remote','set-url','origin',u)
def install(c,t):
    git(W,'fetch','-q','origin','v2');git(W,'reset','-q','--hard','origin/v2');k=heavy(W+'/tools/art/install.py','out',c);git(W,'add',A)
    if git(W,'diff','--cached','--quiet').returncode==0:return k
    git(W,'commit','-qm',f'V2 画：{t}\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01QjGpT9u1WP5MqFpEetiC6M')
    for n in range(4):
        r=git(W,'push','-q','origin','HEAD:v2')
        if not r.returncode:break
        git(W,'pull','-q','--rebase','origin','v2');time.sleep(2*2**n)
    else:log('推送没成 '+r.stderr[-200:])
    r=git(R,'pull','-q','--rebase','--autostash','origin','v2')
    if r.returncode:log('主仓库没拉回来 '+r.stderr[-200:])
while True:
    L=open('queue.txt').read().split('\n');i=next((i for i,l in enumerate(L) if l and l[0]!='#'),None)
    if i is None:time.sleep(5);continue
    c,grp,*ids=L[i].split();r=subprocess.run(['python3',c+'.py',grp],cwd=H,capture_output=True,text=True);J=json.loads(r.stdout) if r.returncode==0 else [];ids=ids[0].split(',') if ids else None
    J=[j for j in J if (not ids or j['id'] in ids) and not os.path.exists(f"out/{j['id']}.png")];log(f'== {L[i]} 还差 {len(J)} 张 {time.strftime("%H:%M:%S")}'+(r.stderr[-300:] if r.returncode else ''))
    if J:
        json.dump(J,open('jr.json','w'),ensure_ascii=False);heavy(H+'/gen.py','jr.json','out','--encode')
        b=J[:N];json.dump(b,open('jr.json','w'),ensure_ascii=False);k=heavy(H+'/gen.py','jr.json','out');install(c,L[i])
        if k and not any(os.path.exists(f"out/{j['id']}.png") for j in b):log('!! 这一批没出来，跳过这组')
        elif len(J)>N:continue  # 同一组接着下一批（每批之间重读清单，改了提示词就用新的）
    S=open('queue.txt').read().split('\n')
    for n,l in enumerate(S):
        if l==L[i]:S[n]='# '+l;break
    open('queue.txt','w').write('\n'.join(S))
