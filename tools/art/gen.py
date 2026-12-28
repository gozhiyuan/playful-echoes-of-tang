"""V2 插画出图：FLUX.2 klein 4B（Apache 2.0）本机 CPU 渲染，不调用任何付费接口。
usage: gen.py jobs.json out_dir        已有的图跳过；--force 重画；--encode 只编码提示词
jobs: [{"id","prompt","w","h","seed","steps":4,"ref":["参考图路径"]}]   ref = 照着这张图改（同一个人换表情、换姿势）
环境变量 FLUX_DIR 指向权重目录（见 docs/V2/ART.md）"""
import sys,os,json,hashlib,time,gc,torch
from pathlib import Path
D=os.environ.get('FLUX_DIR','/tmp/claude-0/s/473412459574/scratchpad/v2/flux')
C=Path(os.environ.get('FLUX_CACHE','/tmp/claude-0/s/473412459574/scratchpad/v2/emb'));C.mkdir(parents=True,exist_ok=True)
torch.set_num_threads(int(os.environ.get('T','4')));torch.set_grad_enabled(False)
from diffusers import Flux2KleinPipeline,Flux2Transformer2DModel,AutoencoderKLFlux2,FlowMatchEulerDiscreteScheduler
from transformers import Qwen2TokenizerFast,Qwen3ForCausalLM
from PIL import Image
jobs=json.load(open(sys.argv[1]));O=Path(sys.argv[2]);O.mkdir(parents=True,exist_ok=True);force='--force' in sys.argv
jobs=[j for j in jobs if force or not (O/(j['id']+'.png')).exists()]
key=lambda p:C/(hashlib.sha256(p.encode()).hexdigest()[:20]+'.pt')
sch=FlowMatchEulerDiscreteScheduler.from_pretrained(D,subfolder='scheduler');tk=Qwen2TokenizerFast.from_pretrained(D,subfolder='tokenizer')
need=sorted({j['prompt'] for j in jobs if not key(j['prompt']).exists()})
if need:
    t=time.time();te=Qwen3ForCausalLM.from_pretrained(D,subfolder='text_encoder',dtype=torch.bfloat16)
    enc=Flux2KleinPipeline._get_qwen3_prompt_embeds
    for x in need:torch.save(enc(text_encoder=te,tokenizer=tk,prompt=[x],dtype=torch.bfloat16,device='cpu',max_sequence_length=512,hidden_states_layers=(9,18,27)),key(x))
    print('编码',len(need),'条 %.0fs'%(time.time()-t),flush=True);del te;gc.collect()
if '--encode' in sys.argv:sys.exit()
t=time.time();tr=Flux2Transformer2DModel.from_pretrained(D,subfolder='transformer',torch_dtype=torch.bfloat16);vae=AutoencoderKLFlux2.from_pretrained(D,subfolder='vae',torch_dtype=torch.bfloat16)
pipe=Flux2KleinPipeline(scheduler=sch,vae=vae,text_encoder=None,tokenizer=tk,transformer=tr,is_distilled=True);pipe.set_progress_bar_config(disable=True);print('装载 %.0fs'%(time.time()-t),flush=True)
for j in jobs:
    t=time.time();k=dict(prompt_embeds=torch.load(key(j['prompt'])),width=j.get('w',768),height=j.get('h',1024),num_inference_steps=j.get('steps',4),guidance_scale=1.,generator=torch.Generator('cpu').manual_seed(j.get('seed',1)))
    if j.get('ref'):
        k['image']=[]
        for r in j['ref']:  # 参照图按 refw（长边）缩小：注意力是平方级的
            i=Image.open(r).convert('RGB');z=min(1,j.get('refw',640)/max(i.size));k['image'].append(i.resize((round(i.width*z/16)*16,round(i.height*z/16)*16),Image.LANCZOS))
    im=pipe(**k).images[0];im.save(O/(j['id']+'.png'));print(j['id'],'%.0fs'%(time.time()-t),flush=True)
