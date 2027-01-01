# 把空跑截图拼成一张联系表：python tools/review/sheet.py 目录 输出.jpg 编号前缀,… [每行几格]
import sys,glob
from PIL import Image,ImageDraw
D,O,P=sys.argv[1:4];n=int(sys.argv[4]) if len(sys.argv)>4 else 8;P=P.split(',');S=Image.new('RGB',(n*240,len(P)*136),'#222');d=ImageDraw.Draw(S)
for r,i in enumerate(P):
    F=sorted((f for f in glob.glob(f'{D}/{i}*.jpg')),key=lambda f:float(f.rsplit('_',1)[1][:-4]));k=max(1,(len(F)+n-1)//n)
    for c,f in enumerate(F[::k][:n]):
        m=Image.open(f);m.thumbnail((240,135));S.paste(m,(c*240,r*136));d.text((c*240+3,r*136+122),f.rsplit('_',1)[1][:-4],fill='red')
    d.text((3,r*136+2),i,fill='red')
S.save(O,quality=86)
