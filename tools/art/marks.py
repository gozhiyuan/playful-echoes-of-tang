"""程序画的小印记：湿手印、金手印、猫爪印。python marks.py"""
import os,numpy as np,cv2
from PIL import Image
A=os.path.abspath(os.path.dirname(__file__)+'/../../public/assets/art');r=np.random.default_rng(4)
def noise(h,w,s):return cv2.resize(r.random((max(2,h//s),max(2,w//s))).astype('float32'),(w,h),interpolation=cv2.INTER_CUBIC)
def ell(m,c,ax,ang):cv2.ellipse(m,(tuple(map(float,c)),(ax[0]*2.,ax[1]*2.),ang),1.,-1,cv2.LINE_AA)
def hand():
    m=np.zeros((900,720),'float32');ell(m,(345,640),(165,175),8);ell(m,(255,600),(80,120),20);ell(m,(430,600),(80,120),-10)
    for b,t,w in(((235,470),(160,235),42),((315,440),(285,130),45),((395,445),(410,120),45),((470,490),(535,215),39),((210,690),(70,520),46)):
        for k in np.linspace(0,1,24):ell(m,(b[0]+(t[0]-b[0])*k,b[1]+(t[1]-b[1])*k),(w*(1-.12*k+.06*np.sin(k*9)),)*2,0)
    for a,b in(((225,430),(275,455)),((300,330),(345,325)),((375,325),(425,322)),((475,405),(520,420)),((200,650),(120,600))):cv2.line(m,a,b,.35,9,cv2.LINE_AA)  # 指节
    cv2.ellipse(m,(330,640),(120,70),12,200,340,.35,10,cv2.LINE_AA);cv2.ellipse(m,(330,590),(130,60),-6,20,150,.45,9,cv2.LINE_AA)  # 掌纹
    m=cv2.GaussianBlur(m,(0,0),3.5);n=noise(900,720,9)*.55+noise(900,720,40)*.45;return np.clip(m*(.55+.75*n)-.12,0,1)
def out(p,a,rgb,h):
    im=np.dstack([np.full(a.shape,c,'float32') for c in rgb]+[a*255]).clip(0,255).astype('uint8');os.makedirs(os.path.dirname(p),exist_ok=True);i=Image.fromarray(im);i=i.crop(i.getchannel('A').getbbox());i.resize((round(i.width*h/i.height),h),Image.LANCZOS).save(p,quality=86,method=6)
m=hand();out(A+'/baidi/p_hand.webp',m*.72,(58,38,20),300);g=cv2.flip(m,1) if False else m;out(A+'/baidi/p_hand_gold.webp',g*.9,(214,164,62),300)
c=np.zeros((420,1500),'float32')
for i in range(5):
    x,y=170+i*285,235+(-1)**i*62
    ell(c,(x,y+28),(52,42),0)
    for dx,dy in((-62,-28),(-24,-62),(24,-62),(62,-28)):ell(c,(x+dx,y+dy),(19,26),dx*.35)
c=cv2.GaussianBlur(c,(0,0),3)*(.6+.6*noise(420,1500,8));out(A+'/baidi/p_paws.webp',np.clip(c,0,1)*.7,(52,42,34),160)
