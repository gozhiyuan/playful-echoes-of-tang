"""Props (vertex colours, no skeleton) + the hand_R attachment transforms written into the manifest."""
from animals import *
import anims
from body import f0,JP
def P_(name): return Beast(name,[('r',None,(0,0,0))],k=.01)
def lathe(b,pts,col,nr=18,ns=None): b.tube([(0,y,0,r) for r,y in pts],col,'r',nr,ns or len(pts)*2)
def shape(b,f,lo,hi,vox,n,col,ne=.002):
    Vv,F,N=sculpt(f,lo,hi,vox,n,ne=ne); C=col(Vv,N) if callable(col) else np.broadcast_to(hexc(col),Vv.shape)*(.82+.18*N[:,1:2]); b.m.add(Vv,N,F,(0,0),lin(np.clip(C,0,1)),'r')
def gourd():
    b=P_('prop_gourd'); f=lambda P:smin(smin(ell(P,(0,.062,0),(.062,.062,.062)),ell(P,(0,.150,0),(.040,.042,.040)),.02),cone(P,(0,.18,0),(.004,.212,0),.013,.010),.016)
    def col(V,N): y=V[:,1]; c=mix('#8a4f22','#d59a48',ss(.0,.11,y)); c=np.where((np.abs(y-.113)<.008)[:,None],hexc('#c8432b'),c); return np.where((y>.198)[:,None],hexc('#4a2e1c'),c)*(.85+.15*N[:,1:2])
    shape(b,f,V(-.08,-.01,-.08),V(.08,.24,.08),.0065,520,col); b.tube([(.038,.112,0,.004),(.060,.075,.012,.004),(.066,.02,.014,.010),(.066,-.01,.014,.006)],'#c8432b','r',6,8); return b
def cup():
    b=P_('prop_cup'); O=[(.0,.0),(.017,.0),(.016,.006),(.012,.010),(.030,.026),(.041,.050),(.0425,.054)]; I=[(.0425,.054),(.0395,.050),(.028,.030),(.0,.022)]
    a=np.linspace(0,2*PI,21)
    for prof,cc,s in ((O,'#8fb8a8',1),(I,'#d8e6da',1)):
        r=np.array(prof); P=np.stack([np.stack([np.sin(a)*q[0],np.full(21,q[1]),np.cos(a)*q[0]],-1) for q in r]); N=gridnormals(P,True); c=lin(mix(hexc(cc)*.75,cc,np.linspace(0,1,len(r))))[:,None]*np.ones(P.shape); 
        if prof is O: c[-2:]=lin(hexc('#c79a4b'))
        N[np.abs(N).sum(-1)<1e-6]=[0,-1 if prof is O else 1,0]; out=(N[3]*P[3]*[1,0,1]).sum()>0 if prof is O else (N[1,:,1].mean()<0); b.m.grid(P,(0,0),c,'r',flip=not out,N=N)   # 轴心那一点没有法线，不补的话杯底是黑的
    P=np.stack([np.zeros((21,3))+[0,.043,0],np.stack([np.sin(a)*.036,np.full(21,.043),np.cos(a)*.036],-1)]); b.m.grid(P,(0,0),lin(hexc('#e9d9a0')),'r',N=np.zeros(P.shape)+[0,1,0]); return b
def jar():
    b=P_('prop_jar'); lathe(b,[(.0,.0),(.085,.0),(.125,.07),(.145,.16),(.130,.25),(.075,.300),(.070,.325),(.082,.335),(.080,.345),(.0,.347)],lambda x:mix('#4a2d20','#9a6238',ss(.15,.75,x)),22,26); lathe(b,[(.0,.350),(.090,.345),(.094,.325),(.086,.300),(.084,.298)],'#b5392a',18,10); lathe(b,[(.079,.305),(.089,.309),(.080,.314)],'#d8c08a',16,5)
    P=np.array([[V((x-y)*.045,.168+(x+y)*.045,0) for x in np.linspace(-1,1,5)] for y in np.linspace(1,-1,5)]); P[...,2]=np.sqrt(np.maximum(.1465**2-P[...,0]**2,0)); P[...,2]=np.interp(P[...,1],[0,.07,.16,.25,.30],[.085,.125,.145,.130,.075]); P[...,2]=np.sqrt(np.maximum(P[...,2]**2-P[...,0]**2,0))+.0035; b.m.grid(P,(0,0),lin(hexc('#b5392a')),'r',N=np.zeros(P.shape)+[0,0,1]); return b
def brush():
    b=P_('prop_brush'); b.tube([(0,.0,0,.0008),(0,.012,0,.0045),(0,.030,0,.0060),(0,.036,0,.0055)],lambda x:mix('#141318','#3a3432',x),'r',9,9); b.tube([(0,.034,0,.0062),(0,.046,0,.0058)],'#8c6a3a','r',9,2); b.tube([(0,.045,0,.0048),(0,.225,0,.0044)],lambda x:mix('#a8763f','#c79a5a',x),'r',8,3); b.tube([(0,.225,0,.0056),(0,.236,0,.0050)],'#3a2a22','r',8,2); b.tube([(0,.236,0,.001),(.004,.250,0,.001),(0,.258,0,.001)],'#c8432b','r',4,5); return b
def sword():
    b=P_('prop_sword')
    sec=np.array([(.017,0),(0,.0038),(-.017,0),(0,-.0038),(.017,0)]); rows=[(.040,1,'#c9d2d6'),(.60,.86,'#dfe6e8'),(.715,.72,'#e9eeee'),(.765,.02,'#ffffff')]
    for i in range(4):
        P=np.array([[V(sec[i+j][0]*w,y,sec[i+j][1]*w) for j in (0,1)] for y,w,_ in rows]); G=gridnormals(P,False); o=P.mean((0,1))*[1,0,1]; b.m.grid(P,(0,0),np.array([[lin(hexc(c)*(1 if i%2 else .85))]*2 for *_,c in rows]),'r',flip=(G.mean((0,1))@o)<0)
    b.tube([(0,.018,0,.040,.012),(0,.030,0,.034,.012),(0,.042,0,.020,.009)],'#c79a4b','r',8,5); b.tube([(0,-.105,0,.0115,.010),(0,-.04,0,.0135,.0115),(0,.02,0,.0115,.010)],lambda x:mix('#1d1c22','#3b3a44',abs(np.sin(x*24))),'r',8,12); b.tube([(0,-.135,0,.010),(0,-.122,0,.020),(0,-.105,0,.012)],'#c79a4b','r',9,6)
    b.tube([(0,-.133,0,.003),(.012,-.18,.006,.004),(.014,-.24,.008,.012),(.012,-.31,.008,.007)],'#c8432b','r',6,9); return b
def qin():
    b=P_('prop_qin'); u=np.linspace(-1,1,33); w=.100-.020*(u*.5+.5)-.016*np.exp(-((u+.42)/.055)**2)-.012*np.exp(-((u-.62)/.05)**2); w[0]*=.80;w[-1]*=.86; v=np.linspace(-1,1,9)
    top=lambda U,Vv,W:np.stack([U*.60,.052+.016*(1-Vv**2)+.0*U,Vv*W],-1); U_,V_=np.meshgrid(u,v,indexing='ij'); W=w[:,None]*np.ones(9); P=top(U_,V_,W); n=noise2(33,9,(1.2,4),3,2,False); c=mix('#2a1714','#5a2a1e',ss(-1,1.6,n+.6*(1-np.abs(V_)))); G=gridnormals(P,False); b.m.grid(P,(0,0),lin(c),'r',flip=G[...,1].mean()<0)
    for s in (1,-1): P=np.stack([P[:, -1 if s>0 else 0]*1.0,P[:, -1 if s>0 else 0]*[1,0,.96]+[0,.018,0]]) if False else np.stack([top(u,np.full(33,s*1.),w),np.stack([u*.60,np.full(33,.018),s*w*.95],-1)]); G=gridnormals(P,False); b.m.grid(P,(0,0),lin(hexc('#3a1d17')),'r',flip=G[...,2].mean()*s<0)
    P=np.stack([np.stack([u*.60,np.full(33,.018),s*w*.95],-1) for s in (-1,1)]); b.m.grid(P,(0,0),lin(hexc('#1c100e')),'r',N=np.zeros(P.shape)-[0,1,0])
    for s in (-1,1): P=np.array([[V(s*.60,.052,z*w[0 if s<0 else -1]) for z in (-1,1)],[V(s*.60,.018,z*w[0 if s<0 else -1]*.95) for z in (-1,1)]]); b.m.grid(P,(0,0),lin(hexc('#3a1d17')),'r',N=np.zeros(P.shape)+[s,0,0])
    def bar(x,h,l,wd,c): b.tube([(x,h,-l,wd),(x,h,l,wd)],c,'r',6,2)
    bar(.515,.0705,.070,.006,'#7a4a30'); bar(-.590,.060,.058,.006,'#7a4a30')
    for i in range(7): z=-.054+.018*i; b.tube([(.60,.052,z*.95,.0007),(.515,.0775,z,.0008),(-.592,.0665,z*.80,.0008),(-.602,.050,z*.6,.0007)],'#efe6cf','r',3,6)
    for i,x in enumerate((-.35,-.30,-.245,-.17,-.10,-.02,.075,.15,.215,.28,.335,.38,.42)): b.tube([(x,.0615,.072,.0045),(x,.0632,.072,.0030)],'#f0e8d6','r',6,2)
    for x in (.30,-.30):
        for z in (.05,-.05): b.tube([(x,.0,z,.010),(x,.022,z,.013)],'#2a1714','r',7,2)
    for i in range(7): z=-.05+.0167*i; b.tube([(.50,.02,z,.002),(.505,-.0,z,.004),(.51,.004,z+.01,.0015)],'#c8432b','r',4,4) if i%2==0 else None
    return b
def lantern():
    b=P_('prop_lantern'); a=np.linspace(0,2*PI,33); v=np.linspace(0,1,11); A,Vv=np.meshgrid(a,v); r=.030+.105*np.sin(PI*(.10+.80*Vv))**.75; r=r*(1-.035*np.abs(np.cos(A*8))**6); P=np.stack([r*np.sin(A),-.31+.20*Vv,r*np.cos(A)],-1); glow=np.exp(-((Vv-.45)/.33)**2); c=mix('#c43320','#ffc469',glow)*(1-.28*np.exp(-(np.abs(np.sin(A*8))/.10)**2))[...,None]; G=gridnormals(P,True); b.m.grid(P,(0,0),lin(np.clip(c,0,1)),'r',flip=(G[5]*P[5]*[1,0,1]).sum()<0,N=None)
    for y,r0 in ((-.105,.058),(-.315,.058)): lathe(b,[(.0,y-.008),(r0,y-.008),(r0*1.05,y),(r0,y+.010),(.0,y+.010)],'#4a2a1c',14,9)
    b.tube([(0,-.10,0,.0022),(0,.0,0,.0022)],'#4a2a1c','r',5,2); b.tube([(0,-.323,0,.004),(0,-.36,0,.011),(0,-.44,0,.014),(0,-.47,0,.010)],'#e0a83a','r',8,8)
    b.tube([(0,.0,0,.0055),(0,.012,-.16,.0060),(0,.0,-.42,.0065)],'#7a4a2c','r',6,6); return b    # carrying stick runs back to the hand (origin = hook)
def umbrella():
    b=P_('prop_umbrella'); n=24; a=np.linspace(0,2*PI,n*2+1); v=np.linspace(0,1,7); A,Vv=np.meshgrid(a,v); r=.50*Vv+.004; rid=np.abs(np.cos(A*n/2)); y=1.02-.165*Vv**1.25-.012*(1-rid)*Vv; P=np.stack([r*np.sin(A),y,r*np.cos(A)],-1); band_=np.exp(-((Vv-.80)/.035)**2)+np.exp(-((Vv-.90)/.02)**2)
    for s in (1,-1): c=mix('#d9a24a' if s>0 else '#c88e3c','#a5402c',np.clip(band_,0,1)); c=c*(.86+.14*rid)[...,None]*(1 if s>0 else .7); G=gridnormals(P,True); b.m.grid(P-[0,.004*(s<0),0],(0,0),lin(c),'r',flip=G[...,1].mean()*s<0)
    for i in range(12): t=i/12*2*PI; b.tube([(.30*np.sin(t),.905,.30*np.cos(t),.0028),(.014*np.sin(t),.81,.014*np.cos(t),.0028)],'#8a5a34','r',4,2)
    b.tube([(0,-.12,0,.0095),(0,1.0,0,.0080)],'#8a5a34','r',8,2); b.tube([(0,.79,0,.017),(0,.83,0,.017)],'#5a3622','r',8,2); b.tube([(0,1.005,0,.022),(0,1.040,0,.016),(0,1.065,0,.004)],'#3a241a','r',8,5); b.tube([(0,-.16,0,.012),(0,-.12,0,.012)],'#3a241a','r',8,2); return b
def scroll():
    b=P_('prop_scroll'); b.tube([(-.15,0,0,.022),(.15,0,0,.022)],'#e9dcbc','r',12,2,flat=(0,1,0)); 
    for s in (1,-1): b.tube([(s*.150,0,0,.011),(s*.172,0,0,.011),(s*.176,0,0,.015),(s*.186,0,0,.013)],'#7a3a2a','r',8,6,flat=(0,1,0))
    b.tube([(-.012,0,0,.0235),(.012,0,0,.0235)],'#2f5f8f','r',12,2,flat=(0,1,0)); return b
def jacket():
    b=P_('prop_jacket'); f=lambda P:np.minimum(smin(box(P,(0,.045,0),(.17,.050,.13),.045)-.010*np.abs(np.sin(P[:,2]*32))**.6,box(P,(.03,.108,.01),(.12,.035,.10),.032)-.008*np.abs(np.sin(P[:,0]*36))**.6,.008),torus(P*V(1,.7,1),(0,.112*.7,-.095),.055,.020)); shape(b,f,V(-.22,-.02,-.20),V(.22,.18,.18),.0085,900,lambda V,N:mix('#9fb2bd','#e8efec',ss(-.6,.6,N[:,1])),ne=.003); b.tube([(.05,.150,.06,.004),(.055,.153,.03,.004)],'#e07a34','r',6,2); return b
def phone():
    b=P_('prop_phone'); shape(b,lambda P:box(P,(0,0,0),(.037,.0045,.076),.004),V(-.05,-.015,-.09),V(.05,.015,.09),.0045,200,'#23262c'); P=np.array([[V(x*.0335,.0049,z*.0715) for x in (-1,1)] for z in (-1,1)]); b.m.grid(P,(0,0),lin(hexc('#9fc4d6')),'r',N=np.zeros(P.shape)+[0,1,0]); return b
def fishrod():
    b=P_('prop_fishrod'); d=lambda s:V(0,.10*s**2*0+s*2.15*.42-.16*s**3,s*2.15*.90)
    b.tube([(*d(s),.0125*(1-s)+.0022) for s in np.linspace(-.06,1,9)],lambda x:mix('#6f5a30','#b79a58',.5+.5*np.sin(x*46)),'r',6,28); b.tube([(*d(-.06),.0145),(*d(.05),.0140)],'#4a2e1c','r',7,2)
    e=d(1.); b.tube([(*e,.0016),(e[0],e[1]-.5,e[2]+.03,.0013),(e[0],e[1]-1.05,e[2]+.02,.0013)],'#efe9da','r',3,6); b.tube([(e[0],e[1]-1.02,e[2]+.02,.001),(e[0],e[1]-1.05,e[2]+.02,.011),(e[0],e[1]-1.10,e[2]+.02,.002)],'#c8432b','r',6,4); return b
def letter():
    b=P_('prop_letter'); x=np.linspace(-.075,.075,5); y=np.linspace(-.13,.13,7); X,Y=np.meshgrid(x,y)
    for s in (1,-1): P=np.stack([X,Y,.010*np.cos(Y*13)+.004*np.cos(X*30)+s*.0012],-1); G=gridnormals(P,False); b.m.grid(P,(0,0),lin(hexc('#efe4c8' if s>0 else '#ddcfae')),'r',flip=(G[...,2].mean()*s)<0)
    for i in range(4):
        for j in range(6):
            cx=.052-.034*i; cy=.095-.034*j; 
            if i==3 and j>2: continue
            z=.010*np.cos(cy*13)+.004*np.cos(cx*30)+.0032; P=np.array([[V(cx+u*.0085*(1-.25*((i+j)%2)),cy+v*.0105,z) for u in (-1,1)] for v in (1,-1)]); b.m.grid(P,(0,0),lin(hexc('#2a2622')),'r',N=np.zeros(P.shape)+[0,0,1])
    P=np.array([[V(-.052+u*.012,-.075+v*.012,.0135) for u in (-1,1)] for v in (1,-1)]); b.m.grid(P,(0,0),lin(hexc('#c8332a')),'r',N=np.zeros(P.shape)+[0,0,1]); return b
def drum():
    b=P_('prop_drum'); lathe(b,[(.0,.0),(.155,.0),(.165,.012),(.205,.10),(.218,.18),(.205,.26),(.165,.348),(.155,.36)],lambda x:mix('#7a1f18','#b93a28',np.sin(PI*np.clip(x,0,1))),24,22); lathe(b,[(.158,.352),(.166,.362),(.150,.372),(.0,.374)],'#e6d3a6',24,9)
    for i in range(20):
        a=i/20*2*PI
        for y in (.028,.334): b.tube([(.176*np.sin(a),y,.176*np.cos(a),.0075),(.190*np.sin(a),y,.190*np.cos(a),.003)],'#d9b25e','r',5,2)
    for s in (1,-1): b.tube([(s*.216,.21,-.03,.007),(s*.250,.18,-.02,.007),(s*.250,.18,.02,.007),(s*.216,.21,.03,.007)],'#c79a4b','r',5,8)
    return b
def broom():
    b=P_('prop_broom'); b.tube([(0,.30,0,.0125),(.006,.85,0,.0115),(0,1.42,0,.0105)],lambda x:mix('#8a6a3c','#b08d54',.5+.5*np.sin(x*30)),'r',7,14); r=np.random.default_rng(4)
    for i in range(26): a=i*2.4; q=np.sqrt((i+.5)/26); x,z=q*np.sin(a),q*np.cos(a)*.55; b.tube([(x*.018,.44,z*.018,.004),(x*.05,.22,z*.05,.0055),(x*(.16+.03*r.random()),.0+.04*r.random(),z*.14,.0018)],['#a5854c','#8d6d3a','#bd9c5e'][i%3],'r',4,5)
    for y in (.40,.33): b.tube([(0,y-.012,0,.030+.06*(.42-y)),(0,y+.012,0,.028+.06*(.42-y))],'#5a3a24','r',9,2)
    return b
def basket():
    b=P_('prop_basket'); a=np.linspace(0,2*PI,33); v=np.linspace(0,1,9); A,Vv=np.meshgrid(a,v)
    for s in (1,-1): r=(.115+.055*Vv**.7)-(.006 if s<0 else 0); P=np.stack([r*np.sin(A),.17*Vv+.004,r*np.cos(A)],-1); c=mix('#8d6a38','#c9a566',np.clip(.5+.5*np.sign(np.sin(A*16))*np.sign(np.sin(Vv*PI*8+.3)),0,1))*(1 if s>0 else .5); G=gridnormals(P,True); b.m.grid(P,(0,0),lin(np.clip(c,0,1)),'r',flip=((G[4]*P[4]*[1,0,1]).sum()*s)<0)
    P=np.stack([np.zeros((33,3))+[0,.008,0],np.stack([np.sin(a)*.11,np.full(33,.008),np.cos(a)*.11],-1)]); b.m.grid(P,(0,0),lin(hexc('#6b4f2a')),'r',N=np.zeros(P.shape)+[0,1,0])
    t=np.linspace(0,2*PI,21); b.tube([(.170*np.sin(x),.172,.170*np.cos(x),.0085) for x in t],'#a5803f','r',5,40); t=np.linspace(-PI/2,PI/2,9); b.tube([(.165*np.sin(x),.165+.21*np.cos(x),0,.0075) for x in t],'#8d6a38','r',5,20); return b
_PY=np.array([-.232,-.228,-.205,-.165,-.110,-.050,.010,.070,.130,.185,.235,.490]); _PW=np.array([.0,.045,.095,.134,.157,.162,.150,.124,.088,.052,.0235,.0205]); _PD=np.array([.0,.014,.028,.040,.049,.052,.049,.043,.035,.028,.022,.018])   # 沿琴长：半宽、背有多鼓
def pipa_sdf(P):
    """琴身琴颈（不含弦和轴），look.py 拿它量手有没有插进去：<0 在里头。原点在琴腹，y 朝琴头，z 朝琴面外"""
    P=np.asarray(P,float); x,y,z=P.T; w=np.interp(y,_PY,_PW); d=np.interp(y,_PY,_PD); e=(np.sqrt((x/np.maximum(w,1e-3))**2+(np.minimum(z-.006,0)/np.maximum(d,1e-3))**2)-1)*np.minimum(np.maximum(w,1e-3),np.maximum(d,1e-3)); return np.maximum(np.maximum(e,z-.015),np.maximum(-.232-y,y-.490))
def pipa():     # 唐式四弦曲项琵琶：梨形，琴头往后折，当心一条捍拨
    b=P_('prop_pipa'); y=np.r_[np.linspace(-.232,.24,34)[:1],np.linspace(-.2315,.24,33),.30,.38,.49]; import scipy.interpolate as si; w=np.maximum(si.PchipInterpolator(_PY,_PW)(y),.0004); d=np.maximum(si.PchipInterpolator(_PY,_PD)(y),.0004); n=noise2(37,25,(3,9),5,3)
    a=np.linspace(PI,2*PI,15); P=np.stack([w[:,None]*np.cos(a),y[:,None]*np.ones(15),.006+d[:,None]*np.sin(a)],-1); G=gridnormals(P,False); b.m.grid(P,(0,0),lin(mix('#54291a','#8d4e2b',.5+.5*n[:,:15])),'r',flip=(G[14,7]@V(0,0,-1))<0)
    u=np.linspace(-1,1,25); X=w[:,None]*u; Y=y[:,None]*np.ones(25); Zf=np.where(np.abs(u)>.985,.006,.0150+.0015*(1-u*u)); P=np.stack([X,Y,np.broadcast_to(Zf,X.shape)],-1); c=mix('#c4975a','#dfbd80',.5+.5*n)
    g=np.abs(Y+.045)<.044; c=np.where(g[...,None],mix('#7a2a20','#a83c29',.5+.5*np.sin(X*70)*np.cos(Y*90)),c); c=np.where((np.abs(np.abs(Y+.045)-.046)<.008)[...,None],hexc('#d8b25c'),c); c=np.where((np.abs(u)>.93)[None,:,None],hexc('#4a2417'),c); G=gridnormals(P,False); b.m.grid(P,(0,0),lin(c),'r',flip=(G[14,12]@V(0,0,1))<0)
    for s in (1,-1): t=np.linspace(-1.1,1.1,7); b.tube([(s*(.058+.020*np.cos(x)),.062+.026*np.sin(x),.0168,.0004+.0052*np.cos(x*1.3)) for x in t],'#2f1a12','r',5,10)
    b.tube([(0,.462,-.010,.0225,.014),(0,.486,-.030,.0225,.016),(0,.488,-.080,.0195,.016),(0,.478,-.148,.0150,.013),(0,.470,-.160,.004,.004)],'#4a2417','r',8,12)
    for i in range(4): s=1 if i%2 else -1; z=-.052-.024*i; b.tube([(s*-.022,.487,z,.0045),(s*.030,.487,z,.0050),(s*.062,.489,z,.0090),(s*.074,.490,z,.0050)],'#2a1712','r',6,8,flat=(0,1,0))
    for y in (.215,.262,.312,.366): b.tube([(-.021,y,.012,.0052),(.021,y,.012,.0052)],'#efe3c4','r',5,2,flat=(0,1,0))
    b.tube([(-.046,-.150,.020,.0075),(.046,-.150,.020,.0075)],'#3a1d14','r',6,3,flat=(0,1,0)); b.tube([(-.0205,.466,.012,.005),(.0205,.466,.012,.005)],'#efe3c4','r',5,2,flat=(0,1,0))
    for i in range(4): k=i-1.5; b.tube([(k*.018,-.150,.0285,.0010),(k*.0105,.466,.0185,.0010),(k*.006,.482,-.050-.024*i,.0010)],'#fff6e0','r',3,3)
    return b
def bo():       # 拨子：手里一头窄，弦上一头宽
    b=P_('prop_bo'); y=np.linspace(0,1,8); w=np.interp(y,[0,.10,.45,1],[.020,.031,.013,.0085]); 
    for s in (1,-1): P=np.stack([np.stack([np.full(5,s*.0022*(1 if j else .3)),np.full(5,y[j]*.135),np.linspace(-1,1,5)*w[j]],-1) for j in range(8)]); b.m.grid(P,(0,0),lin(mix('#efe0b8','#b8763a',y))[:,None]*np.ones(P.shape),'r',N=np.zeros(P.shape)+[s,0,0])
    return b
def flute():    # 横笛：x 朝吹口那一头
    b=P_('prop_flute'); b.tube([(-.43,0,0,.0098),(.075,0,0,.0105)],lambda x:mix('#8e6a34','#c49a55',.5+.5*np.sin(x*34)),'r',9,16,flat=(0,1,0))
    for x in (-.42,-.30,-.045,.062): b.tube([(x-.004,0,0,.0116),(x+.004,0,0,.0116)],'#5a2a1c','r',9,2,flat=(0,1,0))
    for x in (0,-.105,-.135,-.165,-.225,-.255,-.285): b.tube([(x,.0085,0,.0048),(x,.0112,0,.0044)],'#22140e','r',7,2)
    return b
ALLP=dict(pipa=pipa,bo=bo,flute=flute,fishrod=fishrod,letter=letter,drum=drum,broom=broom,basket=basket,gourd=gourd,cup=cup,jar=jar,brush=brush,sword=sword,qin=qin,lantern=lantern,umbrella=umbrella,scroll=scroll,jacket=jacket,phone=phone)
def attach():
    """prop pose in hand_R local space so that the prop has the wanted world orientation at a reference moment of a clip"""
    M=V(-1,1,1); palm=V(-f0[1]*0,0,0)
    fR=f0*M; pn=nrm(V(0,-1,0)-fR*(-fR[1])); A={}
    def at(prop,clip,t,world,grip,along=.076,pal=.036,th=0.):   # along the hand, out from the palm, towards the thumb
        p=anims.C[clip][0](t); G,X=anims.solve(p); R=G['hand_R']; q=anims.arc(V(0,1,0),anims.CUP_UP) if prop=='cup' else R.T@np.asarray(world,float); pos=fR*along+pn*pal+V(0,0,th)-q@V(*grip); A.setdefault(prop,{})[clip]=dict(bone='hand_R',pos=[round(float(x),4) for x in pos],quat=[round(float(x),5) for x in Ro.from_matrix(q).as_quat()])
    for c,t in (('drink',.30),('drink_sit',.30)): at('cup',c,t,E(),(0,.016,0),.085,.045,.030); at('gourd',c,t,E(-55),(0,.12,0))
    at('cup','idle',0,E(),(0,.016,0),.085,.045,.030); at('brush','write',.2,E(10,0,-12),(0,.088,0),.087,.046,.031); at('sword','idle',0,E(100),(0,-.045,0),.076,.036); at('sword','point',0,E(82,-15),(0,-.045,0),.076,.036); at('gourd','idle',0,E(0,0,0),(0,.113,0)); at('umbrella','idle',0,E(4),(0,-.06,0),.076,.036); at('umbrella','talk',0,E(4),(0,-.06,0),.076,.036); at('umbrella','walk',.25,E(4),(0,-.06,0),.076,.036); at('umbrella','idle_robe',0,E(4),(0,-.06,0),.076,.036)
    for c in ('idle','walk','idle_robe','walk_robe'): at('lantern',c,.25,E(-28),(0,.0,-.38),.076,.036); at('scroll',c,.25,E(0,20),(0,0,0),.076,.036)
    for c in ('toast','toast_sit'): at('cup',c,.4,E(-6),(0,.016,0),.085,.045,.030); at('gourd',c,.4,E(-10),(0,.12,0))
    at('sword','swordform',.29,E(86,-6),(0,-.045,0),.076,.036); at('sword','draw',.8,E(84,8),(0,-.045,0),.076,.036); at('fishrod','fish',0,E(6,-6),(0,.04,.09),.076,.036)
    at('letter','idle_robe',0,E(-38,0),(-.02,-.10,0),.085,.02); at('letter','talk',0,E(-38,0),(-.02,-.10,0),.085,.02); at('letter','give',.36,E(-70,0),(0,-.10,0),.085,.02)
    at('broom','idle_robe',0,E(8,0,10),(0,1.0,0),.076,.036); at('broom','row',.25,E(24,0,14),(0,1.0,0),.076,.036); at('basket','idle',0,E(),(0,.372,0),.076,.036); at('basket','walk',.25,E(),(0,.372,0),.076,.036); at('basket','carry',0,E(),(-.10,.0,0),.076,.036)
    # 琴挂在胸骨上，笛挂在头上，拨子在右手（位置都从 anims_pipa.py 来）
    import anims_pipa as ap; rnd=lambda b,pos,R:dict(bone=b,pos=[round(float(x),4) for x in pos],quat=[round(float(x),5) for x in Ro.from_matrix(R).as_quat()])
    A['pipa']={c:rnd('chest',h[0]-JP['chest'],h[1]) for c,h in [('pipa',ap.HOLD),('pipa_veil',ap.VEIL)]+[(c,ap.UP) for c in 'pipa_hold carry_walk walk run idle talk talk2 talk3 give take bow nod shake think point sad laugh'.split()]+[(c+'_sit',ap.HOLD) for c in 'talk talk2 talk3 give take nod shake think point sad laugh'.split()]};   # 站着时说话走路都竖抱，坐着时都横抱
    X=-ap.FL; Y=nrm(V(0,.55,.85)-X*(V(0,.55,.85)@X)); A['flute']=dict(flute=rnd('head',ap.LIP+V(0,-.012,.006),np.stack([X,Y,np.cross(X,Y)],1))); at('flute','sit',0,E(6,-24,-10),(-.20,0,0),.076,.030)
    for c,t in (('pipa',.95),('pipa_fast',0),('pipa_still',.3),('pipa_split',.5)):
        G=anims.solve(anims.C[c][0](t))[0]['chest']@ap.HOLD[1]; x=G[:,0]; y=nrm(G@V(0,.30,1)); at('bo',c,t,np.stack([x,y,np.cross(x,y)],1),(0,.055,0),.086,.040,.022)
    for k in A: A[k]['default']=A[k][dict(cup='drink',gourd='drink',flute='sit').get(k,next(iter(A[k])))]
    return A
def build():
    r={}; at=attach()
    for i,f in ALLP.items(): b=f(); h=b.m.merged()[0]; n=export(f'{OUT}/prop_{i}.glb',b.m,name='prop_'+i,rough=.7); print('prop_'+i,sum(len(x) for x in b.m.F),'tris',n//1024,'KB'); r['prop_'+i]=dict(size=[round(float(x),3) for x in (h.max(0)-h.min(0))],attach=at.get(i,{}))
    return r
if __name__=='__main__': build()
