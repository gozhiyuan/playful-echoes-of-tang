#!/bin/bash
# 拼图：m.sh out.png a.png b.png ...
/home/user/venv/bin/python - "$@" <<'P'
import sys;from PIL import Image
o,*f=sys.argv[1:];import os;a=[Image.open(x) for x in f if os.path.exists(x)];w=max(i.width for i in a);c=2 if len(a)>1 else 1;h=max(i.height for i in a);r=-(-len(a)//c);m=Image.new('RGB',(w*c,h*r))
for k,i in enumerate(a):m.paste(i,((k%c)*w,(k//c)*h))
m.save(o)
P
