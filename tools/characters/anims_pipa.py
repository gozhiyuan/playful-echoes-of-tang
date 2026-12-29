"""琵琶与笛子。坐姿循环 pipa（慢）pipa_fast（急）pipa_still（按住弦不动）flute（横笛），一次性 pipa_split（当心一划）。
琴的位置只在 HOLD 里定一次：props.py 按它把琴挂在胸骨上，手按它去够弦，所以换琴、换人都对得上。琴的坐标：y 朝琴头，z 朝琴面外，x 横过弦。"""
from anims import *
import anims
from anims import C,ONCE
from anims_act import one,K
_Y=nrm(V(.86,.50,.05)); _Z=nrm(V(-.04,.16,1)-_Y*(V(-.04,.16,1)@_Y)); HOLD=(V(.012,1.045,.232),np.stack([np.cross(_Y,_Z),_Y,_Z],1))   # 横抱：琴头朝她的左上
def _up(c,x,z): y=nrm(V(x,1,z)); f=nrm(V(-.05,0,1)-y*(V(-.05,0,1)@y)); return V(*c),np.stack([np.cross(y,f),y,f],1)
UP=_up((.000,1.085,.205),.30,.02); VEIL=_up((.035,1.300,.235),.10,-.03)   # 竖着抱；抱高了，挡住半边脸
FACE=.027   # 弦离琴身中面多高
def grip(p,sd,at,fing,palm,pole,along=.076,k=1.):
    """掌心放到 at，手指朝 fing，掌面朝 palm（都是胸前坐标），反解出腕上的三个角"""
    m=1 if sd=='L' else -1; f=nrm(np.asarray(fing,float)); n=nrm(palm-f*(np.asarray(palm,float)@f)); w=at-f*along; w=w-V(0,.027*float(ss(1.20,1.40,w[1])),0); p.h(sd,w,pole); G,X=solve(p)
    M=V(m,1,1); f_=f0*M; rp=nrm(V(0,-1,0)-f_*(-f_[1])); T=np.stack([f,n,np.cross(f,n)],1); B=np.stack([f_,rp,np.cross(f_,rp)],1); Rl=G[f'forearm_{sd}'].T@G['chest']@T@B.T; Q=np.stack([f_,-np.cross(f_,rp),rp],1)
    a,b,c=Ro.from_matrix(Q.T@Rl@Q).as_euler('XYZ',degrees=True); p.h(sd,w,pole,a*m*k,-b*k,c*m*k); return a*m,-b,c*m
def lute(q): return HOLD[0]+HOLD[1]@V(*q)
def right(p,x=0.,y=-.030,z=0.,roll=0.):
    """右手拿拨：x 横过弦（正 = 往下拨），y 沿弦，z 离弦抬高多少"""
    R=HOLD[1]; r=np.radians(roll); return grip(p,'R',lute((x-.012,y,FACE+.060+z)),R@V(.62+.35*r,.72,-.30-.2*abs(r)),R@V(-.10-.6*r,-.25,-1),(-1,.10,-.30))
def left(p,y=.33,press=0.,slide=0.):
    R=HOLD[1]; return grip(p,'L',lute((.062-.005*press,y+slide,-.026)),R@V(-.10-.08*press,.12,1),R@V(-1,.05,.10),(.75,-1,-.35),.070)
def seatp(p,t,lean=6.,sway=1.):
    sitpose(p,lean); w=S(t); p.r['spine']=p.r['spine']@E(0,1.6*sway*S(t,1,.15),-1.5*sway*w); p.r['chest']=p.r['chest']@E(1,-3,1.); return w
@clip(6.)
def pipa(t):        # 慢：一拨一挑之间有空，左手挪三个把位，低头听
    p=Pose(); w=seatp(p,t); breathe(p,t,2,.6)
    B=((.02,1),(.16,-1),(.29,1),(.36,-1),(.52,1),(.66,-1),(.74,1),(.81,-1)); x=keys(t,*sum([[(a-.012,(-.034*s,)),(a+.040,(.034*s,))] for a,s in B if a>.015],[]) ); z=.020*(1-np.cos(2*PI*t*4))*.5
    y=keys(t,(0,.340),(.14,.340),(.22,.385),(.46,.385),(.56,.290),(.86,.290),(.96,.340)); v=.0035*np.sin(2*PI*t*18)*np.clip(S(t,3,.1),0,1)
    p.r['neck']=E(7,3); p.r['head']=E(9+2*S(t,1,.2),keys(t,(0,12),(.4,14),(.6,-8),(.84,-6)),3+2*w); right(p,x,z=z,roll=x*300); left(p,y,press=float(np.clip(S(t,4,.2),0,1)),slide=v); p.lid=1. if .44<t<.60 or abs(t-.12)<.012 else 0.; return p
@clip(2.)
def pipa_fast(t):   # 急：一秒四下来回，身子跟着压下去
    p=Pose(); w=seatp(p,t,9,1.5); x=.032*S(t,8); p.r['chest']=p.r['chest']@E(1.2*S(t,4)); p.r['neck']=E(8,3); p.r['head']=E(10+2.2*S(t,4,.1),9+5*S(t,1,.2),4*w)
    right(p,x,-.034+.014*S(t,2),z=.006*S(t,16),roll=9*S(t,8,.05)); left(p,.335+.048*S(t,1,.1)+.014*S(t,4,.2),press=.5+.5*S(t,8),slide=.004*S(t,8)); return p
@clip(5.)
def pipa_still(t):  # 凝绝：两只手都按在弦上，只有呼吸
    p=Pose(); seatp(p,t,8,.25); breathe(p,t,1,.8); p.r['neck']=E(9,2); p.r['head']=E(13+.7*S(t),5,2); right(p,.004,.010,z=-.012,roll=-4); left(p,.335,press=1.); p.lid=1. if .10<t<.52 or abs(t-.8)<.012 else 0.; return p
@one(1.5)
def pipa_split(s):  # 收拨当心画：抬起来，从琴心一划到底，手停在外头
    p=Pose(); u=K(s,(0,0),(.26,1),(.40,0),(1.5,0)); d=K(s,(0,0),(.26,0),(.42,1),(1.10,1),(1.5,.25)); seatp(p,0,6+4*d-2*u,.0); p.r['neck']=E(7-4*u,3); p.r['head']=E(9-9*u+7*d,10-8*d,3)
    right(p,lerp(-.034-.070*u,.105,d),-.020+.015*d,z=.045*u+.040*max(0,d-.6)/.4+.012*u,roll=-14*u+16*d); left(p,.340,press=1-.6*K(s,(.6,0),(1.0,1))); p.lid=1. if .5<s<1.2 else 0.; return p
def _stand(p,t,h):
    """站着抱琴：右手托琴底，左手扶琴颈"""
    global HOLD
    w=S(t); p.hips=V(.006*w,.857,0); p.r['hips']=E(0,0,.8*w); p.r['spine']=E(-1,0,-1.0*w); breathe(p,t); keep=HOLD; HOLD=h; R=h[1]
    try: grip(p,'R',lute((-.050,-.268,-.014)),R@V(1,-.18,.55),R@V(.30,1,-.05),(-.75,-1,-.25)) if h is UP else grip(p,'R',lute((-.140,-.110,-.010)),R@V(.05,.30,1),R@V(1,.25,.05),(-.8,-1,-.2),.070); grip(p,'L',lute((.058,.262 if h is UP else .020,-.030 if h is UP else -.045)),R@V(-.12,.25,1),R@V(-1,.05,.10),(.8,-1,-.2),.070) if h is UP else grip(p,'L',lute((.150,-.060,-.010)),R@V(-.05,.45,1),R@V(-1,0,.05),(.8,-1,-.2),.070)
    finally: HOLD=keep
@clip(5.)
def pipa_hold(t): p=Pose(); p.r['head']=E(1.5*S(t,1,.3),3*S(t,1,.1),1.5); _stand(p,t,UP); blink(p,t,.3,.76); return p
@clip(5.)
def pipa_veil(t): p=Pose(); p.r['neck']=E(2,-4); p.r['head']=E(5+1.2*S(t,1,.3),-7+2*S(t,1,.1),-3); _stand(p,t,VEIL); blink(p,t,.22,.66,.70); return p
# ---------- 横笛：贴着嘴唇，朝她的右边出去
FL=nrm(V(-.97,-.22,.05)); LIP=V(0,.026,.106)
@clip(5.)
def flute(t):
    p=Pose(); sitpose(p,3); w=S(t); breathe(p,t,1,1.2); p.r['spine']=p.r['spine']@E(0,2*S(t,1,.1),-1.4*w); p.r['neck']=E(3,5); p.r['head']=E(4+1.5*S(t,2),7,-5+1.2*w); G,X=solve(p); H=G['head']; Gc=G['chest']; o=X['head']+H@LIP; d=H@FL
    c=lambda q:Gc.T@(q-X['chest'])+JP['chest']; dv=lambda q:Gc.T@q; up=H@V(0,1,0); fw=H@V(0,0,1)
    tr=.004*np.clip(S(t,10),0,1)
    grip(p,'L',c(o+d*.115+fw*-.030+up*-.024),dv(-d*.10+fw*-.35+up*1),dv(fw*1+up*.25),(.55,-1,.15),.066); grip(p,'R',c(o+d*.300+fw*.030+up*(-.030+tr)),dv(d*-.15+fw*.25+up*1),dv(-fw*1+up*.2),(-.55,-1,.1),.066); blink(p,t,.2,.7); return p
