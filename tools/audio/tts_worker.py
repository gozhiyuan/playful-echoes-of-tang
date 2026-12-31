"""大模型合成工人。只由 tts.py 用子进程拉起（或手动：<ai python> tts_worker.py jobs.json）。
一次装载连续做，估计下一条做完会超过 budget 秒（默认 430，含装载）就退出让锁，一批落在 8 分钟内；已有的输出跳过，重跑即续上。
jobs.json: {"engine":"voxcpm2|qwen3","model":"模型目录","threads":3,
            "jobs":[{"out":"x.wav","text":"…","style":"声音描述/语气","ref":"参考.wav","ref_text":"参考稿","seed":1,"cfg":2.0,"steps":10,"speaker":"","lang":"Chinese"}]}
每条写 <out>（48k/24k 浮点 WAV），标准输出一行 json：{out,dur,sec}"""
import sys,os,json,time,random,resource
J=json.load(open(sys.argv[1]));N=int(J.get('threads',3))
os.environ.update(OMP_NUM_THREADS=str(N),TOKENIZERS_PARALLELISM='false',HF_HUB_OFFLINE='1',TRANSFORMERS_OFFLINE='1',TQDM_DISABLE='1')
import numpy as np,soundfile as sf,torch
torch.set_num_threads(N)
def seed(s):random.seed(s);np.random.seed(s%2**32);torch.manual_seed(s)
def voxcpm2(path):
    from voxcpm import VoxCPM
    m=VoxCPM.from_pretrained(path,load_denoiser=False,optimize=False,device='cpu');t=m.tts_model;dt=torch.bfloat16
    for lm in(t.base_lm,t.residual_lm):lm.setup_cache(1,1536,'cpu',dt)     # 默认 8192 长的缓存每步都要扫一遍，CPU 上慢很多
    def go(j):
        s=j.get('style');tx=(f'({s})' if s else '')+j['text'];zh=sum('\u4e00'<=c<='\u9fff' for c in j['text']);est=zh/3.2+len(j['text'].split())/1.9*(zh==0)+1.5      # 偶尔不肯停：按念得最慢也就这么长截断重来（默认上限把描述也算进长度，会空转十几分钟）；念诗念得慢，slack 给 1.9
        k=dict(cfg_value=j.get('cfg',2.),inference_timesteps=j.get('steps',10),retry_badcase_ratio_threshold=max(.4,est*j.get('slack',1.35)*6.25/len(t.text_tokenizer(tx))))
        if j.get('ref'):k['reference_wav_path']=j['ref']
        if j.get('ref') and j.get('ref_text') and not s:k.update(prompt_wav_path=j['ref'],prompt_text=j['ref_text'])   # 带稿续说：最像，但不接受语气描述
        if j.get('prompt'):k.update(prompt_wav_path=j['prompt'],prompt_text=j['prompt_text'])                      # 照着示范录音的节奏往下念；音色另由 ref 定
        return m.generate(text=tx,**k),t.sample_rate
    return go
def qwen3(path):
    from qwen_tts import Qwen3TTSModel
    m=Qwen3TTSModel.from_pretrained(path,device_map='cpu',dtype=torch.bfloat16,attn_implementation='sdpa')
    def go(j):
        w,sr=m.generate_custom_voice(text=j['text'],language=j.get('lang','Chinese'),speaker=j['speaker'],instruct=j.get('style') or None,max_new_tokens=int(j.get('max',1200)));return w[0],sr
    return go
done=0;T0=t0=time.time();BUD=float(J.get('budget',430));go=dict(voxcpm2=voxcpm2,qwen3=qwen3)[J['engine']](J['model']);print(json.dumps(dict(load=round(time.time()-t0,1))),flush=True)
for j in J['jobs']:
    if os.path.exists(j['out']):continue
    est=(sum('\u4e00'<=c<='\u9fff' for c in j['text'])/4+len(j['text'])*.02+1)*5.5
    if time.time()-T0+est>BUD and done:print(json.dumps(dict(more=1)),flush=True);break      # 到点让出锁，剩下的下一批再做
    try:
        seed(j.get('seed',1));t0=time.time()
        with torch.inference_mode():x,sr=go(j)
        x=np.asarray(x,np.float32).ravel();os.makedirs(os.path.dirname(j['out']) or '.',exist_ok=True);tmp=j['out']+'.part.wav';sf.write(tmp,x,sr,subtype='FLOAT');os.replace(tmp,j['out']);done+=1
        print(json.dumps(dict(out=j['out'],dur=round(len(x)/sr,2),sec=round(time.time()-t0,1),rss=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss>>20)),flush=True)
    except Exception as e:print(json.dumps(dict(out=j['out'],error=repr(e)[:300])),flush=True)
