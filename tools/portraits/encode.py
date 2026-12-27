# 透明 PNG → webp（≤88KB）。encode.py indir outdir
import sys,glob,os,io
from PIL import Image
from multiprocessing import Pool
i,o=sys.argv[1:3];lim=int(sys.argv[3]) if len(sys.argv)>3 else 88000
def go(f):
    im=Image.open(f).convert('RGBA');q=86
    while True:
        b=io.BytesIO();im.save(b,'WEBP',quality=q,alpha_quality=70,method=6)
        if b.tell()<=lim or q<=30:break
        q-=4
    n=os.path.basename(f)[:-4]+'.webp';open(os.path.join(o,n),'wb').write(b.getvalue());return n,b.tell(),q
with Pool(2) as p:
    r=p.map(go,sorted(glob.glob(i+'/*.png')))
print(len(r),'files',sum(x[1] for x in r)/1048576,'MB; min q',min(x[2] for x in r),'max',max(x[1] for x in r))
