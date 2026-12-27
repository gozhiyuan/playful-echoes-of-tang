#!/bin/bash
# sheet.sh out.png cols w files...
o=$1;c=$2;w=$3;shift 3; /home/user/venv/bin/python - "$o" $c $w "$@" <<'P'
import sys;from PIL import Image
o,c,w,*f=sys.argv[1:];c=int(c);w=int(w);im=[Image.open(x).convert('RGBA') for x in f];h=w*im[0].height//im[0].width
r=-(-len(im)//c);S=Image.new('RGBA',(c*w,r*h),'#cfc6b4')
for i,x in enumerate(im):S.alpha_composite(x.resize((w,h),Image.LANCZOS),((i%c)*w,(i//c)*h))
S.convert('RGB').save(o)
P
