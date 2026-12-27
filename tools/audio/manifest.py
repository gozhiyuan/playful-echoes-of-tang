import json,glob,os
from lib import OUT,PUB,ROOT
m={k:{} for k in('music','sfx','amb','cine','voice')}
for f in sorted(glob.glob(OUT+'/meta/*.json')):
    d=json.load(open(f));k,i=d.pop('kind'),d.pop('id')
    if os.path.exists(ROOT+'/public/assets/'+d['file']):m[k][i]=d
    else:print('missing',d['file'])
for i,d in m['cine'].items():d['timeline']=d['file'].replace('.mp3','.json')
m['credits']='All music, instruments, ambience and effects synthesised from code for this project. Speech: Kokoro-82M v1.1-zh (hexgrad, Apache-2.0).'
json.dump(m,open(PUB+'/manifest.json','w'),ensure_ascii=False,indent=1)
print({k:len(v) for k,v in m.items() if k!='credits'},'%.1f MB'%(sum(os.path.getsize(f) for f in glob.glob(PUB+'/**/*.mp3',recursive=True))/1e6))
