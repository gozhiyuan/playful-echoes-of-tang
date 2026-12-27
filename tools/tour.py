# 巡片拼图：tour.py in.json out.png
import json,sys,base64,io
from PIL import Image,ImageDraw,ImageFont
S=json.load(open(sys.argv[1]));f=ImageFont.truetype('/home/user/echoes-of-tang/tools/../public/assets/fonts/'+'eot-kai.woff2',13) if False else ImageFont.load_default()
C=5;R=-(-len(S)//C);m=Image.new('RGB',(400*C,240*R),'#111');d=ImageDraw.Draw(m)
for i,s in enumerate(S):
    x,y=i%C*400,i//C*240;m.paste(Image.open(io.BytesIO(base64.b64decode(s['d'].split(',')[1]))),(x,y+15));d.text((x+3,y+2),str(i)+' '+str(s['n']),fill='#fd8',font=f)
m.save(sys.argv[2]);print(len(S))
