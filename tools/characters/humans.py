from body import *
from body import _mir
# palette: mineral pigments
VER='#c8432b';AZU='#2f5f8f';MAL='#4f8f74';GAM='#e0a83a';OCH='#a5673a';MOON='#e9edf0';INK='#1c1b22';CIN='#8e2f2a';LILAC='#d9d2e4';CREAM='#f1e9d8';GOLD='#c79a4b'
SK='#edc6a4'
CH={}
# what makes each face its own person. long: face stretch, gaunt: hollow cheeks, sq: square jaw, bag: eye bags; bent: stoop in degrees; wisp: loose hairs
WHO=dict(libai_young=dict(long=.82,gaunt=.10,sq=.35,wisp=.8),libai_mid=dict(long=.95,gaunt=.32,sq=.35,wisp=1.2),libai_old=dict(long=1.05,gaunt=1.05,sq=.30,bag=.8,bent=17,wisp=1.6),
 dufu=dict(long=1.02,gaunt=.75,wisp=0),dufu_old=dict(long=1.08,gaunt=1.45,bag=1.2,bent=21,wisp=1.5),wangwei=dict(long=1.10,gaunt=.25),hezhizhang=dict(long=.72,gaunt=0,bag=1.,bent=9),peidi=dict(long=.72,gaunt=.05,wisp=.8),
 chaoheng=dict(long=.96,gaunt=.30),yuandanqiu=dict(long=.92,gaunt=.35,sq=.2),cenxun=dict(long=.74,gaunt=0,sq=1.0),liyangbing=dict(long=1.12,gaunt=.95,bag=.6,bent=5),huji=dict(long=.62,rel=.8),xiaoman_adult=dict(long=.50,wisp=.9),
 villager_f=dict(long=.30),villager_m=dict(long=.80,gaunt=.25,sq=.7),granny=dict(long=.78,gaunt=.75,bag=1.,bent=16,wisp=.8),boatman=dict(long=.92,gaunt=.95,sq=.6,bag=.9,bent=13,wisp=1.),woodcutter=dict(long=.78,gaunt=.30,sq=1.25),
 monk=dict(long=.78,gaunt=.0,sq=.5,bag=.4),jiadao=dict(long=1.02,gaunt=1.25,wisp=1.2),hanyu=dict(long=.84,gaunt=0,sq=.9,bag=.5),liuzongyuan=dict(long=1.10,gaunt=.85,wisp=1.),liuzongyuan_suoli=dict(long=1.10,gaunt=.95),lishangyin=dict(long=1.02,gaunt=.50,wisp=1.),
 soldier_tang=dict(long=.86,gaunt=.25,sq=.9),soldier_rebel=dict(long=.80,gaunt=.55,sq=1.5),player_m=dict(long=.62,gaunt=.05,sq=.2),player_m_tang=dict(long=.62,gaunt=.05,sq=.2),player_f=dict(long=.40),player_f_tang=dict(long=.40))
CUR={}
def char(f):
    def g():
        CUR.clear(); CUR.update(WHO.get(f.__name__,{})); c=f()
        if CUR.get('wisp'): wisps(c,CUR['wisp'],front=c.p.get('ears',True))
        if CUR.get('bent'): stoop(c,CUR['bent'])
        return c
    CH[f.__name__]=g; return g
def human(**p):
    q=p['head']=dict(p.get('head',{})); q.update({k:v for k,v in CUR.items() if k in('gaunt','sq','bag','rel')})
    if 'long' in CUR: p['long']=CUR['long']
    c=Ctx(p); add_head(c); paint_face(c); add_hands(c); return c

@char
def libai_mid():
    c=human(robe='#e9e3f0',skin='#f4d3b6',hair='#1b191f',jaw=.30,brow='#1b191f',broww=13,browtilt=.0035,browarch=.0035,tilt=.0045,stache=0,eyeh=.0086,irisr=.0098,smile=.0034,age=.22,blush=.42,lip='#b84f40',head=dict(jaw=.30,cheek=.8),widow=.004)
    R=Robe(wide=1.02,flare=1.12,folds=15,amp=.024,seed=3)
    t=Cloth(c,R,'#ebe6f2',seed=2)
    # loosened collar : skin + thin lilac underlayer
    v=np.clip((t.y-1.165)/.17,0,1); op=ss(.050,.044,np.abs(t.x)/(.12+v*.92))*t.front*ss(1.165,1.18,t.y); t.comp(op,c.p['skin'])
    # lower hem ink-wash lilac mountains
    n=noise2(*t.y.shape,(60,22),4,3); t.comp(.55*ss(.42,.05,t.y+.05*n),'#b9b0d2'); 
    rid=.20+.05*np.sin(t.PH*3+1)+.03*np.sin(t.PH*7+2)+.015*np.sin(t.PH*17); t.comp(.45*ss(rid+.004,rid-.004,t.y)*ss(.02,rid,t.y),'#8f8bb5')
    t.finish('#5f4f88',.016,shade='#8d86ae'); add_robe(c,R)
    paint_sleeve(c,'#ebe6f2',trim='#75639f',trimw=.055,shade='#928bb2',line='#b9b0d2'); add_sleeves(c,hang=.33,rt=.058,lining='#cfc8de',seed=4)
    cross_collar(c,R,'#75639f',w=.034,yx=1.165,spread=.074,inner='#fbf8f2')
    belt(c,R,.945,.050,'#55608f',th=.007); sash_tails(c,R,'#55608f',x=-.05,y=.94,length=.50,w=.034)
    add_shoes(c,'#2a2730',toe=.022)
    add_haircap(c,thick=.019,volume=(1.02,1.03,1.05)); add_longhair(c,length=.34,width=.082); add_topknot(c,r=.041,tie='#4f74a8',pin=GOLD)
    for s in (1,-1): c.ribbon([(s*.010,1.640,-.060),(s*.030,1.600,-.118),(s*.044,1.50,-.140),(s*.052,1.37,-.150),(s*.066,1.25,-.160)],(1,0,.2*s),[.010,.016,.019,.021],'#5f86b8',hw,ns=9,head=True,wave=.002)
    for s in (1,-1): c.ribbon([(s*.085,1.545,.052),(s*.099,1.49,.040),(s*.103,1.42,.036),(s*.096,1.33,.050)],(0,0,1),[.006,.010,.008,.0015],'#ffffff',lambda P:dict(head=1.),ns=7,sw='hair',wave=.002)
    add_stache(c,length=.040,droop=.42); add_beard(c,length=.10,width=.017,depth=.013)
    gourd(c,(.168,.80,.075),1.); return c
def gourd(c,o,k=1.,W='hips',cord=VER):
    o=np.array(o,float)
    f=lambda P:smin(smin(ell(P,o,np.array([.045,.045,.045])*k),ell(P,o+[0,.064*k,0],np.array([.029,.030,.029])*k),.014*k),cone(P,o+[0,.085*k,0],o+[.003,.108*k,0],.010*k,.007*k),.012*k)
    def col(V,N):
        y=(V[:,1]-o[1])/k; a=mix(lin(hexc('#c98a3c')),lin(hexc('#8a4f22')),ss(.02,-.05,y)); a=np.where((np.abs(y-.040)<.007)[:,None],lin(hexc(cord)),a); return np.where((y>.096)[:,None],lin(hexc('#4a2e1c')),a)
    c.sdf(f,o-.06*k,o+np.array([.06,.13,.06])*k,.0055*k,260,col,W)
    c.tube([(o[0],o[1]+.040*k,o[2],.004),(o[0]-.012,o[1]+.10*k,o[2],.0035),(o[0]-.02,.945,o[2]-.005,.0035)],cord,W,nr=5,ns=6)
HY='#1b191f';GR='#8d8b8c';WH='#e4e0da'
def layline(t,col='#6d6a86',x0=-.055,a=.6):
    """圆领袍 front lap seam: curves from the collar to the wearer's right side then down"""
    xs=np.where(t.y>1.12,np.interp(t.y,[1.12,1.20,1.30,1.33],[-.105,-.085,-.03,.0]),-.105-.05*ss(1.1,.1,t.y)); t.mul(a*np.exp(-((t.x-xs)/.0035)**2)*t.front*(t.y<1.325),col)
@char
def libai_young():
    c=human(robe='#f4f5f4',skin='#f5d6b9',hair=HY,brow=HY,broww=14,browtilt=.006,browarch=.003,tilt=.005,smile=.0045,blush=.40,eyeh=.0088,irisr=.0100,lip='#bd5a48',head=dict(jaw=.27,cheek=.9),widow=.003)
    R=Robe(hem=.075,flare=1.05,wide=.97,folds=14,amp=.022,seed=5)
    def p(t): t.comp(.5*ss(.33,.03,t.y+.03*np.sin(t.PH*5)),'#a9c8d8')
    add_robed(c,R,p,hang=.17,trim='#3f7196',trimw=.06,shade='#7f9ab4',hemcol='#3f7196',hemw=.018,lining='#a9c8d8')
    cross_collar(c,R,'#3f7196',w=.030,yx=1.20,spread=.054,inner='#dbe8ec'); belt(c,R,.945,.058,'#3f7196',th=.008); belt(c,R,.945,.018,'#d9b25e',th=.012); sash_tails(c,R,'#3f7196',x=.035,length=.46,w=.030)
    add_shoes(c,'#2a3038',toe=.016,boot=.06)
    add_haircap(c,thick=.020,volume=(1.02,1.04,1.06)); add_longhair(c,length=.26,width=.062,top=1.63,z=-.128,thick=.030)
    add_bun(c,(0,1.640,-.098),.034); bow_ribbon(c,(0,1.632,-.132),'#c8432b' if 0 else '#4f9cc0',k=1.25,tails=.40)
    for s in (1,-1): lock(c,[s*.30,s*.74,s*1.02,s*1.13],[1.618,1.590,1.545,1.462],w=.0085,off=.013,ns=8,tip=.08); lock(c,[s*.10,s*.50,s*.80,s*.93],[1.622,1.602,1.572,1.515],w=.0042,off=.016,ns=8,tip=.08)
    lock(c,[-.02,-.20,-.36,-.40],[1.625,1.602,1.572,1.538],w=.0050,off=.018,ns=7,tip=.08)
    sword(c,(.185,.955,.085),ang=-58,L_=.78,sheath='#24455a'); return c
@char
def libai_old():
    c=human(robe='#e9e6e0',skin='#eecbaf',hair='#b9b6b4',brow='#a5a2a2',broww=14,browtilt=-.002,browarch=.004,tilt=.0015,eyeh=.0068,age=1.,blush=.36,smile=.003,lip='#a8604f',head=dict(jaw=.34,cheek=.35,fw=.955),hairline=.010)
    R=Robe(wide=.92,deep=.9,flare=1.10,folds=17,amp=.026,seed=8)
    def p(t):
        v=np.clip((t.y-1.165)/.17,0,1); t.comp(ss(.050,.044,np.abs(t.x)/(.12+v*.92))*t.front*ss(1.165,1.18,t.y),c.p['skin']); n=noise2(*t.y.shape,(60,22),4,3); t.comp(.55*ss(.5,.0,t.y+.06*n),'#8fa3b3')
    add_robed(c,R,p,hang=.34,rt=.054,trim='#6f8597',shade='#7d8596',hemcol='#5d7183',hemw=.014,lining='#b7c2c9')
    cross_collar(c,R,'#6f8597',w=.034,yx=1.165,spread=.074); belt(c,R,.945,.038,'#54606c',th=.006); sash_tails(c,R,'#54606c',x=-.05,length=.44,w=.026); add_shoes(c,'#4a4640',toe=.014)
    add_haircap(c,thick=.014); add_longhair(c,length=.36,width=.074,thick=.018); add_topknot(c,r=.033,tie='#54606c',pin='#8a6a4a')
    for s in (1,-1): c.ribbon([(s*.086,1.545,.050),(s*.100,1.48,.042),(s*.101,1.40,.040),(s*.090,1.28,.055)],(0,0,1),[.006,.010,.008,.0015],'#ffffff',lambda P:dict(head=1.),ns=8,sw='hair',wave=.002)
    add_stache(c,length=.070,droop=.75); add_beard(c,length=.185,width=.024,depth=.015); gourd(c,(.158,.80,.072),.92,cord='#8e2f2a'); return c
def satchel(c,R,col='#8a6238',side=1,strapc='#6e4a2a'):
    x=side*.205; o=np.array([x,.80,.01]); f=lambda P:smin(box(P,o,(.030,.062,.082),.022),box(P,o+[side*.012,.025,0],(.026,.040,.086),.02),.01)
    def col_(V,N): fl=(V[:,1]>.79)&(side*(V[:,0]-x)>.004); a=np.where(fl[:,None],lin(hexc(col))*1.25,lin(hexc(col))*.8); return np.where((np.hypot(V[:,1]-.795,V[:,2]-.01)<.010)[:,None]&fl[:,None],lin(hexc('#c79a4b')),a)
    c.sdf(f,o-[.06,.09,.11],o+[.06,.09,.11],.0065,170,col_,'hips'); s=side
    pa=[(s*1.75,.86),(s*1.35,.98),(s*.75,1.10),(0,1.20),(-s*.62,1.275),(-s*1.35,1.312),(-s*2.2,1.27),(-s*2.9,1.17),(-s*3.6,1.06),(-s*4.1,.95),(-s*4.35,.86)]
    band(c,R,pa,.024,.005,strapc,ns=56,off=.006)
    # rolled poems peeping out
    for k,(dz,h) in enumerate(((-.03,.045),(.015,.060),(.045,.038))): c.tube([(x,.84,.01+dz,.011),(x-.004*s,.86+h,.01+dz,.011)],'#efe4c8',wbody,nr=7,ns=2)
@char
def dufu():
    c=human(robe='#8fa5a4',skin='#f0cdb0',hair=HY,brow=HY,broww=13,browtilt=-.002,browarch=.0055,browin=.002,tilt=.0015,eyeh=.0082,smile=.0018,age=.25,blush=.30,lip='#b06052',head=dict(jaw=.28,cheek=.6,fw=.97))
    R=Robe(wide=.96,hem=.075,folds=12,amp=.017,seed=11,smoothfront=.5)
    def p(t): layline(t,'#46566a'); t.comp(.35*ss(.4,.0,t.y),'#5f7a7c')
    add_robed(c,R,p,hang=.10,rt=.054,trim='#6f8b8c',shade='#4d646c',lining='#d0d6d2',hemcol='#64807f',hemw=.03)
    round_collar(c,R,'#6f8b8c'); belt(c,R,.945,.034,'#3a2f2a',plaques=('#b9a27a',7)); satchel(c,R); add_shoes(c,'#1c1a20',toe=.012,boot=.07)
    add_haircap(c,thick=.008,hat=1.60); add_futou(c); add_stache(c,length=.026,droop=.35,w=.0052); add_beard(c,length=.050,width=.014,depth=.011); return c
def knotcap(c,col,r=.036,y=1.668,z=-.022,pin='#7a5a3a',h=1.05):
    """小冠 / 束髻冠: a ribbed cloth cap over the topknot"""
    O=np.array([0,y,z]); rib=lambda P:np.sin(np.arctan2(P[:,0],P[:,2]-z)*7)
    def f(P): return smax(smin(ell(P,O+[0,.004,0],(r,r*h,r*1.04))+.0016*rib(P)*ss(y+r,y,P[:,1]),torus(P,(0,y-r*.62,z),r*.84,.0062),.004),-(P[:,1]-(y-r*.86)),.003)
    c.sdf(f,O-r*1.5,O+r*1.5,.0042,380,lambda V,N:np.outer((.78+.30*rib(V)*.5+.35*ss(0,1,N[:,1]))*np.where(V[:,1]<y-r*.48,.62,1),lin(hexc(col))),'head',head=True)
    if pin: c.tube([(-.070,y-r*.30,z,.0028),(.062,y-r*.28,z,.0034),(.072,y-r*.28,z,.0072),(.080,y-r*.28,z,.0030)],pin,'head',nr=6,ns=6,head=True)
@char
def dufu_old():
    c=human(robe='#8d968c',skin='#e9c6a8',hair='#d3cfca',brow='#c0bbb6',broww=12,browtilt=-.005,browarch=.005,browin=.002,tilt=-.0005,eyeh=.0070,smile=.0005,age=1.15,blush=.22,lip='#9c5f52',head=dict(jaw=.36,cheek=.05,fw=.94),hairline=.014)
    R=Robe(wide=.86,deep=.84,hem=.09,folds=13,amp=.019,seed=12,smoothfront=.3)
    def p(t):
        r=np.random.default_rng(4)
        for (x,y,w,h,col) in ((.07,.55,.050,.065,'#8094a8'),(-.10,.33,.045,.05,'#a8976e'),(.02,.24,.055,.045,'#b9ab8f'),(.085,1.10,.032,.036,'#b3a57c'),(.12,.98-.12,.035,.04,'#7f8fa0')):
            dx,dy=t.x-x-.1*(t.y-y),t.y-y+.12*(t.x-x); m=ss(1.,.93,np.maximum(np.abs(dx)/w,np.abs(dy)/h))*t.front; t.comp(m*.9,col); e=np.exp(-((np.maximum(np.abs(dx)/w,np.abs(dy)/h)-.88)/.035)**2)*t.front*(np.sin((dx+dy)*420)>0); t.comp(e*.8,'#efe6d2')
        t.mul(.6*ss(.20,.05,t.y+.03*noise2(*t.y.shape,(8,10),6)),'#5c6660')
    add_robed(c,R,p,hang=.11,rt=.050,trim='#66776e',shade='#525c58',lining='#cfcdbd'); cross_collar(c,R,'#66776e',w=.034,yx=1.175,spread=.066,inner='#f3efe4'); belt(c,R,.945,.024,'#5b4632',th=.006); sash_tails(c,R,'#5b4632',x=.03,length=.24,w=.016)
    add_shoes(c,'#6b5a45',toe=.0); add_haircap(c,thick=.011); knotcap(c,'#35524a',.036)
    for s in (1,-1): lock(c,[s*.9,s*1.12,s*1.18],[1.575,1.52,1.44],w=.007,off=.012,ns=6)
    add_stache(c,length=.050,droop=.75); add_beard(c,length=.125,width=.018,depth=.012); return c
@char
def wangwei():
    c=human(robe='#eef1f3',skin='#f6d9bf',hair=HY,brow=HY,broww=11,browtilt=.001,browarch=.0045,tilt=.002,eyeh=.0070,irisr=.0092,smile=.0016,blush=.24,lip='#b5665a',head=dict(jaw=.30,cheek=.55,fw=.965))
    R=Robe(wide=.95,flare=1.04,folds=17,amp=.017,seed=21)
    def p(t):
        # ink landscape: distant ridges and one line of mist
        x=t.PH; r1=.36+.07*np.sin(2*x+.4)+.03*np.sin(5*x+1)+.012*np.sin(13*x); r2=.24+.05*np.sin(3*x+2)+.025*np.sin(8*x)+.01*np.sin(19*x)
        t.comp(.30*ss(r1+.003,r1-.003,t.y)*ss(r1-.13,r1,t.y),'#6f7f8e'); t.comp(.62*ss(r2+.003,r2-.003,t.y)*ss(r2-.15,r2-.01,t.y),'#3c4550')
    add_robed(c,R,p,hang=.29,rt=.055,trim='#24262e',trimw=.075,line='#8f9aa5',shade='#8996a6',hemcol='#24262e',hemw=.030,lining='#c8d0d6')
    cross_collar(c,R,'#24262e',w=.036,yx=1.205,spread=.050); belt(c,R,.955,.046,'#3b414c'); sash_tails(c,R,'#24262e',x=0,length=.56,w=.028); beads(c,R,'#6b3f26',accent='#4f8f74'); add_shoes(c,'#24262e',toe=.020)
    add_haircap(c,thick=.014)
    knotcap(c,'#2b2e38',.040,y=1.672,pin='#dfe5e2',h=1.18)
    for s in (1,-1): c.ribbon([(s*.045,1.665,-.05),(s*.055,1.55,-.12),(s*.052,1.40,-.140),(s*.058,1.26,-.142)],(1,0,0),[.008,.013,.015,.016],'#3b414c',hw,ns=9,head=True)
    add_stache(c,length=.022,droop=.5,w=.0040); add_beard(c,length=.050,width=.012,depth=.010,n=5)
    return c
@char
def hezhizhang():
    c=human(fullb=1,scale=.86,robe='#5b3d74',skin='#f3cbaf',hair='#efece6',brow='#f0ede6',broww=20,browtilt=-.004,browarch=.007,tilt=.001,eyeh=.0066,age=1.1,blush=.62,smile=.0065,mouthw=.019,lip='#b75a4c',headk=1.27,head=dict(jaw=.20,cheek=1.7,fw=1.03,nose=1.2))
    R=Robe(wide=1.10,deep=1.12,belly=.030,hem=.07,folds=12,amp=.018,seed=31,smoothfront=.6)
    def p(t): medallions(t,'#b48a4e',a=.42); layline(t,'#2c1b40')
    add_robed(c,R,p,hang=.22,rt=.062,trim='#4a2f62',shade='#3b2752',lining='#d8c9a0',hemcol='#47305d',hemw=.03,line='#b48a4e')
    round_collar(c,R,'#4a2f62'); belt(c,R,.935,.036,'#2a2126',plaques=('#d2a64f',9)); add_shoes(c,'#1c1a20',toe=.020)
    # the famous golden tortoise at the belt
    o=np.array([-.150,.845,.135]); c.sdf(lambda P:smin(ell(P,o,(.026,.030,.013)),ell(P,o+[0,.034,.002],(.010,.012,.009)),.006),o-.055,o+.055,.0045,170,'#dca53c',wbody); c.tube([(*(o+[0,.04,0]),.003),(*(o+[.0,.085,-.008]),.003)],VER,wbody,nr=5,ns=2)
    add_haircap(c,thick=.009,hat=1.57); add_futou(c,askew=-11,lift=1.05)
    for s in (1,-1): c.tube([(s*.022,1.520,.104,.004,.004),(s*.045,1.5265,.101,.0085,.007),(s*.070,1.512,.082,.007,.006),(s*.088,1.480,.066,.002,.002)],'#f4f1ea','head',nr=6,ns=8,head=True,flat=(0,1,0))
    add_stache(c,length=.075,droop=.55,w=.0085,col='#f4f1ea'); add_fullbeard(c,length=.215,col='#f3f0ea',rise=1.482,taper=.72,thick=.020); return c
@char
def peidi():
    c=human(stache=1,robe='#6ba58a',skin='#f4d2b2',hair='#231d1c',brow='#231d1c',broww=13,browtilt=.002,browarch=.006,tilt=.001,eyeh=.0098,irisr=.0102,smile=.0060,mouthw=.0190,blush=.48,lip='#c0604c',head=dict(jaw=.22,cheek=1.1))
    R=Robe(wide=.95,hem=.36,folds=11,amp=.018,seed=41,flare=1.18)
    def p(t): t.comp(.3*ss(.75,.35,t.y),'#3f7a66')
    add_robed(c,R,p,hang=.06,rt=.053,trim='#e0b455',trimw=.09,shade='#3f6a62',lining='#efe2bc',hemcol='#e0b455',hemw=.022,rows=17)
    cross_collar(c,R,'#e0b455',w=.028,yx=1.21,spread=.050); belt(c,R,.945,.052,'#a5522f'); sash_tails(c,R,'#a5522f',x=.06,length=.30,w=.026)
    paint_legs(c,'#d8cfb8'); add_legs(c,r=(.080,.070,.064,.050),wr=.007,bottom=.12,puff=.012); add_shoes(c,'#5a4334',toe=.012,boot=.07)
    add_haircap(c,thick=.019); add_topknot(c,r=.038,tie='#e0b455')
    lock(c,[.06,.38,.62],[1.628,1.594,1.548],w=.011,off=.018,ns=6); lock(c,[-.05,-.30,-.40],[1.630,1.602,1.566],w=.010,off=.018,ns=6)
    for s in (1,-1): lock(c,[s*.7,s*1.02,s*1.12],[1.60,1.55,1.478],w=.010,off=.015,ns=6)
    return c
@char
def chaoheng():
    c=human(robe='#a63d35',skin='#f6d9bd',hair=HY,brow=HY,broww=9,browtilt=-.0005,browarch=.005,tilt=.001,eyeh=.0076,smile=.0026,blush=.26,stache=1,lip='#b5604f',head=dict(jaw=.29,cheek=.7,fw=.97))
    R=Robe(wide=.95,hem=.06,folds=12,amp=.015,seed=51,smoothfront=.6)
    def p(t): medallions(t,'#d9a75a',a=.34,r=.030); layline(t,'#5e1c1c')
    add_robed(c,R,p,hang=.26,rt=.056,trim='#8c2f2a',shade='#6b2430',lining='#ecdcc0',hemcol='#8c2f2a',hemw=.03,line='#d9a75a'); round_collar(c,R,'#8c2f2a'); belt(c,R,.945,.036,'#231d22',plaques=('#e8e2d0',9)); add_shoes(c,'#1c1a20',toe=.018)
    add_haircap(c,thick=.008,hat=1.60); add_futou(c); add_beard(c,length=.022,width=.009,depth=.008); return c
@char
def yuandanqiu():
    c=human(robe='#8fa6a2',skin='#f2d0b0',hair='#2b2726',brow='#2b2726',broww=11,browtilt=-.003,browarch=.004,tilt=-.0015,eyeh=.0058,smile=.0050,age=.35,blush=.42,lip='#b3604f',head=dict(jaw=.24,cheek=1.2,fw=1.01))
    R=Robe(wide=1.04,belly=.016,flare=1.10,folds=15,amp=.023,seed=61)
    def p(t):
        for i in range(5):  # drifting cloud scrolls
            x0=-2.6+i*1.25; y0=.30+.13*(i%2); d=np.hypot((np.angle(np.exp(1j*(t.PH-x0))))*.24,(t.y-y0)*1.5); t.comp(.55*np.exp(-((d-.050)/.006)**2)+.4*np.exp(-((d-.028)/.005)**2),'#eef3ef')
    add_robed(c,R,p,hang=.32,rt=.058,trim='#2e3a42',trimw=.085,shade='#5d7478',hemcol='#2e3a42',hemw=.036,lining='#dfe6df',line='#eef3ef'); cross_collar(c,R,'#2e3a42',w=.040,yx=1.17,spread=.060); belt(c,R,.94,.030,'#d8c89a',th=.006); sash_tails(c,R,'#d8c89a',x=.0,length=.52,w=.018); add_shoes(c,'#3a3a3c',toe=.028)
    add_haircap(c,thick=.016); add_topknot(c,r=.034,tie=None)
    def lotus(P): # 莲花冠
        q=P-np.array([0,1.660,-.022]); a=np.arctan2(q[:,0],q[:,2]); rr=.036+.018*np.clip(q[:,1]/.06,0,1)*(.65+.35*np.abs(np.cos(a*3))); h=np.hypot(q[:,0],q[:,2]); d=np.maximum(np.abs(h-rr)-.0042,np.maximum(-q[:,1]-.008,q[:,1]-.030-.034*np.abs(np.cos(a*3))**.8)); return d*.7
    c.sdf(lotus,(-.08,1.63,-.10),(.08,1.75,.06),.0042,460,lambda V,N:np.outer(.7+.5*ss(1.66,1.72,V[:,1]),lin(hexc('#d2a64f'))),'head',head=True)
    c.tube([(-.085,1.672,-.022,.0032),(.072,1.672,-.022,.0032),(.084,1.672,-.022,.0075),(.092,1.672,-.022,.003)],'#cfe0d6','head',nr=6,ns=6,head=True)
    add_stache(c,length=.055,droop=.5); add_beard(c,length=.150,width=.022,depth=.015); return c
@char
def cenxun():
    c=human(fullb=1,robe='#a8703f',skin='#efc8a8',hair=HY,brow=HY,broww=15,browtilt=-.004,browarch=.004,browin=.0025,tilt=.0,eyeh=.0088,smile=.0022,mouthw=.0190,age=.18,blush=.52,lip='#b05a48',headk=1.17,head=dict(jaw=.12,cheek=1.8,fw=1.06,nose=1.15))
    R=Robe(wide=1.13,deep=1.16,belly=.050,hem=.08,folds=11,amp=.016,seed=71,smoothfront=.7)
    def p(t): layline(t,'#5a3318'); t.comp(.3*ss(.4,.0,t.y),'#7d4a25')
    add_robed(c,R,p,hang=.09,rt=.064,trim='#8a5429',shade='#6e4026',lining='#e6d4ac',hemcol='#8a5429',hemw=.03); round_collar(c,R,'#8a5429'); belt(c,R,.915,.038,'#2a2126',plaques=('#b98b45',8)); add_shoes(c,'#1c1a20',toe=.010,boot=.07)
    add_haircap(c,thick=.008,hat=1.60); add_futou(c,col='#201c20',lift=.88); add_stache(c,length=.020,droop=.30,w=.0068); add_fullbeard(c,length=.045,rise=1.470,taper=.35); return c
@char
def liyangbing():
    c=human(robe='#4c7566',skin='#efcdae',hair='#77747a',brow='#6d6a70',broww=10,browtilt=.001,browarch=.004,tilt=.001,eyeh=.0068,smile=.0010,age=.7,blush=.24,lip='#a65c4e',head=dict(jaw=.33,cheek=.4,fw=.96))
    R=Robe(wide=.98,hem=.06,folds=12,amp=.015,seed=81,smoothfront=.6)
    def p(t): medallions(t,'#a9c2a0',a=.26,r=.028); layline(t,'#213c36')
    add_robed(c,R,p,hang=.27,rt=.056,trim='#365a4e',shade='#2f4c4c',lining='#e4dcc0',hemcol='#365a4e',hemw=.03,line='#c9b27a'); round_collar(c,R,'#365a4e'); belt(c,R,.945,.036,'#2a2126',plaques=('#cfc6ae',9)); add_shoes(c,'#1c1a20',toe=.018)
    add_haircap(c,thick=.008,hat=1.60); add_futou(c); add_stache(c,length=.060,droop=.8,w=.005); add_beard(c,length=.150,width=.018,depth=.013); return c
# ---------- women / children
def updo(c,h=.10,tilt=-6,w=.052,pins=()):
    """高髻: a tall swept chignon leaning forward"""
    Rm=rot('x',-tilt)
    def f(P):
        q=(P-np.array([0,1.640,-.012])); a=np.arctan2(q[:,0],q[:,2]); g=.0028*np.sin(7*a+q[:,1]*70)
        return smin(chain(P,[(0,1.60,-.03,.078),(0,1.655,-.030,w*1.05),(0,1.655+h*.55,-.018,w),(0,1.655+h,.004,w*.62)],.02),ell(P,(0,1.655+h*.9,.014),(w*.95,w*.52,w*.62)),.03)+g
    c.sdf(f,(-.12,1.52,-.13),(.12,1.80+h*.3,.11),.0062,760,'#ffffff','head',sw='hair',head=True)
@char
def huji():
    c=human(robe='#c8432b',skin='#f6d5b5',hair='#3a2119',brow='#3a2119',broww=10,browtilt=.003,browarch=.0065,tilt=.0055,eyeh=.0108,irisr=.0098,iris='#3d6b5c',fem=1,smile=.0060,blush=.55,lip='#c23a30',huadian='#c8332a',nose=1.2,head=dict(jaw=.36,cheek=.9,nose=1.12,fw=.955))
    R=Robe(FEM,hem=.10,wide=.94,flare=1.18,folds=18,amp=.030,seed=91,torso=.001,belt=1.0)
    def p(t):
        t.comp(ss(1.012,1.018,t.y),'#2f7f73'); # malachite bodice
        t.comp(ss(1.02,1.03,t.y)*ss(.045,.04,np.abs(t.x))*t.front,'#e2ae45'); k=np.abs(np.modf(t.PH/(2*PI)*12+20)[0]*2-1); t.comp(.85*ss(.55,.5,k)*ss(1.0,.99,t.y),'#e2ae45' if 0 else '#dd7a35')
        z=np.abs(np.modf(t.arc/.05+50)[0]*2-1); t.comp(ss(.235+.02*z,.232+.02*z,t.y),'#2f7f73'); t.comp(.9*np.exp(-((t.y-.245-.02*z)/.004)**2),'#f0cf7a')
    add_robed(c,R,p,slv='#2f7f73',hang=.035,rt=.046,trim='#e2ae45',trimw=.16,shade='#7a2a34',lining='#f0cf7a',hemcol='#e2ae45',hemw=.026,rows=22)
    band(c,R,[(-PI*.995,1.330),(-1.6,1.318),(R.phx(-.05,1.28),1.28),(0,1.255),(R.phx(.05,1.28),1.28),(1.6,1.318),(PI*.995,1.330)],.022,.005,'#e2ae45',ns=40)
    belt(c,R,1.012,.034,'#e2ae45',th=.007,plaques=('#2f7f73',10)); sash_tails(c,R,'#f0cf7a',x=.02,y=1.0,length=.55,w=.024)
    add_haircap(c,thick=.018)
    # little gold cap + braids
    def crown(P):  # gold diadem with points, set with stones
        a=np.arctan2(P[:,0],P[:,2]); top=1.606+.030*np.exp(-(a/.16)**2)+.018*(np.exp(-((np.abs(a)-.52)/.14)**2)+.7*np.exp(-((np.abs(a)-1.0)/.13)**2)); return smax(np.abs(ell(P,(0,1.52,-.004),(.127,.170,.131)))-.0034,np.maximum(1.586+.012*np.cos(a)*0-P[:,1],P[:,1]-top),.003)
    st=[(0,1.612,'#c8332a'),(.52,1.604,'#2f7f73'),(-.52,1.604,'#2f7f73'),(1.0,1.600,'#c8332a'),(-1.0,1.600,'#c8332a')]
    c.sdf(crown,(-.145,1.575,-.15),(.145,1.65,.15),.0052,620,lambda V,N:lin(hexc('#e2ae45'))*(.75+.35*ss(-.2,.9,N[:,1]))[:,None],'head',head=True); add_topknot(c,r=.040,y=1.655,z=-.045,tie='#e2ae45')
    for a,y,cl in st: ball(c,(.121*np.sin(a),y,.125*np.cos(a)-.004),.0078,cl,'head',6,4,head=True)
    for s in (1,-1):
        pts=[(s*.092,1.51,-.03,.013),(s*.103,1.44,-.018,.0125),(s*.103,1.36,.018,.0115),(s*.092,1.26,.075,.0105),(s*.088,1.16,.092,.008)]; c.tube(pts,'#ffffff',lambda P:dict(head=ss(1.33,1.42,P[:,1]),chest=1-ss(1.33,1.42,P[:,1])),nr=6,ns=15,sw='hair',groove=0); ball(c,(s*.088,1.155,.094),.011,'#e2ae45','chest')
        ball(c,(s*.108,1.436,.0),.0075,'#e2ae45','head',head=True)
    pibo(c,R,'#f0cf7a'); add_shoes(c,'#c8432b',toe=.024); return c
def pibo(c,R,col,w=.085,y=1.245):
    """披帛: gauze scarf round the shoulders, ends falling in front"""
    H=[(.42,.52),(.46,.80),(.60,1.08),(1.00,1.255),(1.55,1.292),(2.25,1.255),(PI,1.175)]
    path=[p for p in H]+[(2*PI-p,y) for p,y in H[::-1][1:]]; band(c,R,path,[.050,.070,.080,.085,.085,.085,.085,.085,.080,.070,.050],.006,col,ns=74,off=.014,W=lambda P:wbody(P,.55))
@char
def xiaoman_adult():
    c=human(scale=.97,robe='#39465c',skin='#f4d3b5',hair='#1d191b',brow='#1d191b',broww=8,browtilt=.001,browarch=.0045,tilt=.003,eyeh=.0098,irisr=.0098,fem=1,smile=.0022,blush=.34,lip='#b85448',head=dict(jaw=.33,cheek=.9,fw=.965))
    R=Robe(FEM,hem=.085,wide=.99,flare=.92,folds=13,amp=.017,seed=101,belt=.97)
    def p(t): t.comp(ss(.42,.415,t.y)*0,'#ffffff'); t.comp(.35*ss(.5,.0,t.y),'#232c3d'); t.comp(.55*ss(.16,.08,t.y+.03*noise2(*t.y.shape,(8,10),6)),'#6d6358')
    add_robed(c,R,p,hang=.055,rt=.050,trim='#2a3345',trimw=.05,shade='#1f2638',lining='#cfc6b2',stain='#14151b',slv='#465570')
    cross_collar(c,R,'#2a3345',w=.028,yx=1.20,spread=.046,inner='#e9e0cc'); belt(c,R,.985,.060,'#7a4a34',th=.007); belt(c,R,.985,.016,'#c8432b',th=.011); add_shoes(c,'#2f2a2a',toe=.010)
    # apron pocket of brushes
    for i,(dx,h,cl) in enumerate(((0,.075,'#b98b52'),(.018,.055,'#3a2a22'))): c.tube([(-.125+dx,.93,.075+.02*i,.0045),(-.128+dx,.985+h,.078+.02*i,.0045),(-.129+dx,1.00+h,.078+.02*i,.0065),(-.130+dx,1.03+h,.078+.02*i,.001)],cl,wbody,nr=6,ns=6)
    add_haircap(c,thick=.018,volume=(1.02,1.02,1.05)); add_bun(c,(0,1.560,-.142),.046,sq=.92,n=300); c.tube([(-.075,1.575,-.150,.003),(.075,1.565,-.150,.003)],'#8a5a34','head',nr=5,ns=2,head=True); bow_ribbon(c,(0,1.603,-.128),'#d23a26',k=1.15,tails=.30)
    for s in (1,-1): lock(c,[s*.10,s*.50,s*.86,s*1.08],[1.622,1.590,1.540,1.455],w=.013,off=.014,ns=8)
    return c
def kidbase(**k): return human(kid=1,scale=k.pop('scale',.66),headk=k.pop('headk',1.68),handk=1.05,**k)
@char
def xiaoman_child():
    c=kidbase(robe='#cf9a4a',skin='#f7d5b5',hair='#231c1b',brow='#231c1b',broww=9,browtilt=.003,browarch=.004,browin=-.0008,tilt=.003,eyeh=.0142,irisr=.0126,eyew=1.10,fem=1,smile=.0040,mouthw=.0150,blush=.62,lip='#c2564a',head=dict(jaw=.12,cheek=1.7,nose=.62,fw=1.05,fh=.95))
    R=Robe(hem=.44,wide=1.0,deep=1.02,folds=9,amp=.016,seed=111,flare=1.18)
    def p(t):
        for (x,y,w,h,col) in ((.09,.62,.050,.055,'#7f9a92'),(-.08,.80,.035,.04,'#b5694a')):
            m=ss(1.,.93,np.maximum(np.abs(t.x-x)/w,np.abs(t.y-y)/h))*t.front; t.comp(m*.95,col); t.comp(np.exp(-((np.maximum(np.abs(t.x-x)/w,np.abs(t.y-y)/h)-.86)/.04)**2)*t.front*(np.sin((t.x+t.y)*380)>0)*.8,'#f4e8cf')
    add_robed(c,R,p,hang=.03,rt=.058,trim='#a5522f',trimw=.12,shade='#8a5c34',lining='#f0dfb8',hemcol='#a5522f',hemw=.026,rows=16); cross_collar(c,R,'#a5522f',w=.034,yx=1.18,spread=.054,inner='#f4ead2',th=.008); belt(c,R,.935,.050,'#5e7f78',th=.010); sash_tails(c,R,'#5e7f78',x=.05,length=.24,w=.030)
    paint_legs(c,'#7d8f8c',shade='#4c5c62'); add_legs(c,r=(.078,.074,.072,.060),wr=.006,bottom=.098,puff=.012); add_shoes(c,'#4a3630',toe=.012)
    add_haircap(c,thick=.016); 
    for s in (1,-1):
        add_bun(c,(s*.082,1.640,-.020),.043,n=260); bow_ribbon(c,(s*.098,1.606,.022),'#d9301f',k=1.05,tails=.13,W='head',dirz=.3)
    add_fringe(c,lambda a:np.interp(np.abs(a),[0,.4,.75],[1.534,1.537,1.546]),az=(-.72,.72),n=8,ytop=1.626,off=.019,jag=.009,sweep=.02,seed=5)
    for s in (1,-1): lock(c,[s*.72,s*1.02,s*1.10],[1.60,1.54,1.455],w=.012,off=.012,ns=6)
    return c
@char
def child():
    c=kidbase(scale=.62,robe='#8fb3a0',skin='#f4d0ae',hair='#231c1b',brow='#231c1b',broww=11,browtilt=.001,browarch=.005,tilt=.0005,eyeh=.0136,irisr=.0125,eyew=1.08,smile=.0060,mouthw=.0165,blush=.66,lip='#c2604e',head=dict(jaw=.08,cheek=1.9,nose=.62,fw=1.07,fh=.94),hairline=.0)
    R=Robe(hem=.52,wide=1.02,deep=1.05,folds=8,amp=.014,seed=121,flare=1.15,belly=.012)
    add_robed(c,R,None,hang=.02,rt=.058,trim='#e9dcc0',trimw=.12,shade='#54786c',lining='#f4ead2',hemcol='#e9dcc0',hemw=.022,rows=15); cross_collar(c,R,'#e9dcc0',w=.032,yx=1.19,spread=.052,th=.008); belt(c,R,.93,.034,'#c8432b',th=.009)
    paint_legs(c,'#c8a878',shade='#7a6248'); add_legs(c,r=(.078,.074,.072,.062),wr=.006,bottom=.098,puff=.01); add_shoes(c,'#5a4334',toe=.0)
    sk=mix(c.p['skin'],'#4a4440',.35); add_haircap(c,thick=.004,groove=0); add_bun(c,(0,1.668,.030),.036,n=260); c.sdf(lambda P:torus(P,(0,1.640,.030),.026,.008),(-.05,1.62,-.02),(.05,1.66,.08),.005,120,'#d9301f','head',head=True)
    add_fringe(c,lambda a:1.556+.012*(np.abs(a)/.3)**2,az=(-.34,.34),n=5,ytop=1.618,off=.010,jag=.007,seed=3,relief=.003)
    return c
@char
def granny():
    c=human(scale=.88,robe='#8a5a6a',skin='#eec9aa',hair='#c9c5c0',brow='#b5b0ab',broww=8,browtilt=-.005,browarch=.005,tilt=-.001,eyeh=.0060,fem=0,smile=.0060,age=1.15,blush=.50,lip='#ab5c50',headk=1.22,head=dict(jaw=.18,cheek=1.5,fw=1.0,nose=.92))
    R=Robe(FEM,hem=.10,wide=1.16,deep=1.14,flare=.86,folds=12,amp=.017,seed=131,belt=.95,belly=.02)
    def p(t):
        t.comp(ss(.70,.695,t.y),'#5e6b78'); t.mul(.6*np.exp(-((t.y-.70)/.006)**2),'#3a2430'); ap=ss(.135,.130,np.abs(t.arc))*t.front*ss(.93,.92,t.y)*ss(.24,.245,t.y); t.comp(ap,'#d9c7a2'); g=(np.abs(np.modf(t.arc/.028+50)[0]-.5)>.42)|(np.abs(np.modf(t.y/.028)[0]-.5)>.42); t.comp(ap*g*.45,'#7f93a0')
    add_robed(c,R,p,hang=.05,rt=.056,trim='#5b3a48',trimw=.10,shade='#5a3a4a',lining='#dccfb4'); cross_collar(c,R,'#5b3a48',w=.030,yx=1.20,spread=.046); belt(c,R,.935,.026,'#d9c7a2',th=.007); add_shoes(c,'#3a3034',toe=.006)
    add_haircap(c,thick=.014); add_bun(c,(0,1.600,-.118),.042,sq=.85,n=260); c.tube([(-.07,1.61,-.125,.0028),(.07,1.60,-.125,.0028)],'#a87b45','head',nr=5,ns=2,head=True)
    band_y=lambda a:0; c.sdf(lambda P:smax(np.abs(ell(P,(0,1.555,-.004),(.1065,.108,.1115)))-.0055,np.abs(P[:,1]-1.592+.25*(P[:,2]*0))-.013,.004),(-.13,1.56,-.13),(.13,1.62,.13),.0055,300,'#5e6b78','head',head=True); return c
@char
def villager_f():
    c=human(scale=.95,robe='#d9b8a0',skin='#f4d0b0',hair='#241d1c',brow='#241d1c',broww=8,browtilt=.0,browarch=.005,tilt=.002,eyeh=.0095,fem=1,smile=.0040,blush=.48,lip='#bd4f42',huadian='#c8432b',head=dict(jaw=.24,cheek=1.4))
    R=Robe(FEM,hem=.06,folds=17,amp=.024,seed=141,belt=1.165,torso=0)
    def p(t): t.comp(ss(1.170,1.165,t.y),'#4f7f8f'); k=np.abs(np.modf(t.PH/(2*PI)*14+20)[0]*2-1); t.comp(.6*ss(.55,.45,k)*ss(1.165,1.15,t.y),'#7fa9a8'); t.comp(ss(.040,.036,np.abs(t.x)/(1+3*(t.y-1.2)))*ss(1.2,1.215,t.y)*t.front,c.p['skin'])
    add_robed(c,R,p,hang=.13,rt=.050,trim='#c8432b',trimw=.05,shade='#5a6a86',lining='#f3e2cc',slv='#e3c4ad',hemcol='#2f5f73',hemw=.022,rows=22); belt(c,R,1.170,.026,'#c8432b',th=.006); sash_tails(c,R,'#c8432b',x=0,y=1.165,length=.50,w=.018)
    band(c,R,[(PI*.99,1.334),(1.7,1.322),(R.phx(.055,1.28),1.28),(R.phx(.036,1.20),1.205),(R.phx(.034,1.18),1.176)],.020,.004,'#c8432b',ns=26);band(c,R,[(-PI*.99,1.334),(-1.7,1.322),(R.phx(-.055,1.28),1.28),(R.phx(-.036,1.20),1.205),(R.phx(-.034,1.18),1.176)],.020,.004,'#c8432b',ns=26)
    add_haircap(c,thick=.020,volume=(1.05,1.02,1.04)); updo(c,h=.070); ball(c,(.055,1.655,.050),.020,'#d9603f','head',7,5,(1,.8,.7),True); ball(c,(.074,1.645,.036),.012,'#e8c9a8','head',6,4,(1,1,1),True); pibo(c,R,'#e9d9a8'); add_shoes(c,'#8e3b34',toe=.026); return c
@char
def villager_m():
    c=human(robe='#b3a07c',skin='#e9c2a0',hair=HY,brow=HY,broww=13,browtilt=-.001,browarch=.004,tilt=.0,eyeh=.0080,smile=.0034,stub=.16,blush=.46,lip='#aa5c4a',head=dict(jaw=.18,cheek=1.0,fw=1.02))
    R=Robe(hem=.42,folds=10,amp=.017,seed=151,flare=1.12)
    add_robed(c,R,lambda t:layline(t,'#5a4c38'),hang=.03,rt=.056,trim='#94825f',shade='#6e5c46',lining='#e0d4b8',hemcol='#94825f',hemw=.02,rows=16); round_collar(c,R,'#94825f'); belt(c,R,.945,.030,'#4a3a30',th=.007); sash_tails(c,R,'#4a3a30',x=-.05,length=.20,w=.018)
    paint_legs(c,'#8a8674'); add_legs(c,r=(.080,.068,.062,.052),wr=.006,bottom=.12,puff=.01); add_shoes(c,'#3a302a',toe=.008,boot=.05); add_haircap(c,thick=.008,hat=1.60); add_futou(c,col='#2a2a30',lift=.8); add_stache(c,length=.018,droop=.3,w=.0048); return c
def straw_hat(c,r=.235,h=.115,y=1.605,tilt=8):
    Rm=rot('x',tilt); O=np.array([0,y,-.005]); nu,nv=25,6; a=np.linspace(0,2*PI,nu); v=np.linspace(0,1,nv); prof=lambda t:h*(1-t**.92)+.004
    A,Vv=np.meshgrid(a,v); rr=r*Vv+.004; P=np.stack([rr*np.sin(A),prof(Vv)+.0025*np.cos(A*14)*Vv,rr*np.cos(A)],-1); Q=P-np.array([0,.008,0]); C=lin(hexc('#c9a55e'))*(.70+.30*np.abs(np.cos(Vv*22)))[...,None]*(.85+.15*np.cos(A*14))[...,None]
    P=P@Rm.T+O;Q=Q@Rm.T+O; u=uv('white',Vv,Vv); c.m.grid(c.htf(P),u,C,'head',wrap=True); c.m.grid(c.htf(Q),u,C*.42,'head',wrap=True,flip=True)
    for s in (1,-1): c.tube([(s*.105,1.600,.01,.0035),(s*.104,1.48,.025,.0035),(s*.055,1.392,.062,.0035),(0,1.378,.075,.0035)],'#8a5a34','head',nr=5,ns=7,head=True)
def tunic_man(c,R,base,trim,legs,shade,shoe='#5a4334',bottom=.20,paint=None,cc=None,sash='#5b4632',rt=.056,cut=1.):
    add_robed(c,R,paint,hang=.025,rt=rt,trim=trim,trimw=.08,shade=shade,lining='#d9ccb0',hemcol=trim,hemw=.018,rows=16,cut=cut); cross_collar(c,R,cc or trim,w=.030,yx=1.17,spread=.056,inner=None); belt(c,R,.94,.036,sash,th=.008); sash_tails(c,R,sash,x=-.06,length=.22,w=.022); paint_legs(c,legs,shade=shade); add_legs(c,r=(.084,.074,.064,.054),wr=.007,bottom=bottom,puff=.006)
def bareshin(c):
    for sd,sn in ((1,'L'),(-1,'R')): c.tube([(sd*.087,.30,-.004,.045,.046),(sd*.088,.18,-.012,.041,.043),(sd*.088,.09,-.012,.032,.034)],c.p['skin'],wleg(sn),nr=10,ns=6,caps=False)
def straw_cape(c,k=1.):
    # 蓑衣 straw cape
    R2=Robe(np.array([[1.34,.066,.066,-.008],[1.325,.085,.078,-.008],[1.30,.130,.095,-.008],[1.26,.185,.120,-.008],[1.20,.225,.145,-.010],[1.10,.255,.165,-.014],[1.0,.275,.180,-.018],[.94,.285,.186,-.02]]),hem=.95,folds=22,amp=0,torso=0,belt=2.,sag=0,seed=3)
    ph=np.linspace(-PI,PI,57)[4:-4]; ph=np.linspace(.55,2*PI-.55,40)
    for k,(y0,y1,o) in enumerate(((1.332,1.13,.018),(1.20,.93,.006))):
        ys=np.linspace(y0,y1,4); P=np.stack([R2.py(ph,np.full(40,yy)-(np.arange(40)%2)*.030*(i/3)**2-.012*np.sin(ph*9)*(i/3),o+.010*(i/3)+.007*(np.arange(40)%2)*(i/3)) for i,yy in enumerate(ys)])
        C=lin(hexc('#b08f52'))*(np.array([.55,1,1.0,.82])[:,None]*(.72+.28*(np.arange(40)%2)))[...,None]; c.m.grid(P,uv('white',np.full((4,40),.5),np.linspace(0,1,4)[:,None]*np.ones(40)),C,c.m.w(160,wbody(P.reshape(-1,3),.55)))
@char
def boatman():
    c=human(fullb=1,robe='#7a6a52',skin='#ddb18e',hair='#b5b1aa',brow='#a19c96',broww=15,browtilt=.003,browarch=.003,tilt=.0,eyeh=.0066,age=1.1,smile=.0045,mouthw=.0195,blush=.50,lip='#9c5444',head=dict(jaw=.16,cheek=1.0,nose=1.3,fw=1.02))
    R=Robe(hem=.56,wide=1.05,folds=9,amp=.016,seed=161,flare=1.10); tunic_man(c,R,'#7a6a52','#5d4f3c','#6d7478','#4a4038',bottom=.27); bareshin(c); add_shoes(c,'#a98a52',toe=0,sole='#c9ab6e')
    straw_cape(c)
    add_haircap(c,thick=.009,hat=1.625); straw_hat(c); add_stache(c,length=.03,droop=.5,w=.007,col='#cbc7bf'); add_fullbeard(c,length=.075,col='#cfcbc3',rise=1.470,taper=.5); return c
@char
def woodcutter():
    c=human(fullb=1,robe='#8d7a5c',skin='#e2b794',hair='#262020',brow='#262020',broww=17,browtilt=.002,browarch=.002,tilt=.001,eyeh=.0082,smile=.0040,mouthw=.0195,age=.35,stub=.30,blush=.46,lip='#a2583f' if 0 else '#a25846',head=dict(jaw=.08,cheek=.9,nose=1.2,fw=1.05))
    R=Robe(hem=.54,wide=1.09,deep=1.05,folds=9,amp=.016,seed=171,flare=1.08); tunic_man(c,R,'#8d7a5c','#6b5a40','#5d6a70','#544433',bottom=.12,sash='#a5673a',rt=.062); add_shoes(c,'#6b5138',toe=0,boot=.04)
    for sd,sn in ((1,'L'),(-1,'R')):  # leg wraps
        for i in range(4): c.tube([(sd*.088,.150+i*.055,-.012+.003*i,.0590+.001*i,.062),(sd*.088,.180+i*.055,-.010+.003*i,.0605+.001*i,.063)],'#cbb890',wleg(sn),nr=10,ns=2,caps=False)
    add_haircap(c,thick=.010,hat=1.60); 
    f=lambda P:smin(smax(ell(P,(0,1.572,-.004),(.119,.090,.126)),-(P[:,1]-1.568+.02*ss(0,-.1,P[:,2])),.008),smin(ell(P,(.03,1.575,-.135),(.024,.016,.014),rot('z',25)),ell(P,(-.02,1.560,-.137),(.022,.014,.013),rot('z',-30)),.01),.01)
    c.sdf(f,(-.14,1.53,-.17),(.14,1.69,.14),.0065,620,lambda V,N:np.outer(.7+.5*ss(-.3,1,N[:,1]),lin(hexc('#5f7f8c')))*(1-.25*(np.abs(np.sin(V[:,1]*170+V[:,0]*25))<.25))[:,None],'head',head=True)
    r=np.random.default_rng(2) # faggot of firewood on the back
    for i in range(13):
        a=r.uniform(0,6.28);q=.085*np.sqrt(r.uniform(0,1)); yy=1.10+q*np.sin(a)*1.0; zz=-.225+q*np.cos(a)*.75; ln=r.uniform(.27,.36); th=r.uniform(.014,.022); dy,dz=r.uniform(-.03,.03,2); cl=['#7a5636','#8c6844','#6a4a30'][i%3]
        c.tube([(-ln,yy-dy,zz-dz,th),(0,yy,zz,th*1.05),(ln,yy+dy,zz+dz,th*.9)],lambda P,v,cl=cl:np.where(((v<.02)|(v>.98))[:,None],lin(hexc('#d9b98a')),lin(hexc(cl))),'chest',nr=5,ns=3,flat=(0,1,0))
    for s in (1,-1): c.tube([(s*.15,1.00,-.215,.115,.090),(s*.165,1.10,-.225,.0,.0)][:1]+[(s*.16,1.10,-.225,.108,.085)],'#c9ab6e','chest',nr=12,ns=2,flat=(0,1,0),caps=False) if 0 else band(c,R,[(s*.62,.96),(s*.80,1.12),(s*1.05,1.262),(s*1.7,1.312),(s*2.5,1.25)],.028,.007,'#c9ab6e',ns=22,off=.004)
    add_fullbeard(c,length=.026,rise=1.476,taper=.2); add_stache(c,length=.018,droop=.4,w=.0075); return c
@char
def monk():
    c=human(robe='#8f8a80',skin='#f0ccab',hair='#4a4543',hair_style='bald',brow='#5a5350',broww=13,browtilt=-.004,browarch=.005,tilt=-.0008,eyeh=.0056,smile=.0042,age=.45,blush=.40,lip='#a8604e',head=dict(temple=.0,jaw=.12,cheek=1.5,fw=1.03),hairpaint=False)
    R=Robe(wide=1.04,hem=.06,folds=14,amp=.018,seed=181,belly=.012)
    def p(t):
        # 袈裟 across the left shoulder (wearer's left = +x)
        line=1.31-.52*(.16-t.x)/.32*1.0; k=np.where(t.front,ss(line-.0,line-.004,t.y)*0+ss(-.004,.004,(t.x+.165)*1.25+(1.045-t.y)*-.0+.0-(t.y-1.045)*.95),ss(-.004,.004,(t.x+.165)*1.25-(t.y-1.045)*.95)); k=k*ss(.22,.226,t.y); t.comp(k,'#c0702f')
        gx=np.abs(np.modf(t.arc/.105+50)[0]-.5);gy=np.abs(np.modf(t.y/.125+.3)[0]-.5); t.comp(k*np.maximum(ss(.455,.47,gx),ss(.46,.475,gy))*.9,'#e6b45a'); t.mul(.6*np.exp(-((t.y-.222)/.006)**2),'#4a3020')
    add_robed(c,R,p,hang=.24,rt=.056,trim='#6f6a62',shade='#5c5850',lining='#d9d2c0'); cross_collar(c,R,'#6f6a62',w=.030,yx=1.21,spread=.048); beads(c,R,'#5a3620',yb=.98,r=.0115,accent='#c79a4b'); add_shoes(c,'#8a8070',toe=.0); return c
# ---------- 外传诗人
@char
def jiadao():      # 贾岛: ex-monk, hair grown out short under a soft cloth, thin, patched grey robe
    c=human(robe='#a9a59b',skin='#ecc7a6',hair='#2a2625',brow='#2a2625',broww=12,browtilt=-.003,browarch=.004,browin=.0035,tilt=.0005,eyeh=.0078,smile=.0004,age=.22,blush=.16,lip='#a45f50',stub=.10,head=dict(jaw=.36,cheek=.15,fw=.94))
    R=Robe(wide=.86,deep=.84,hem=.10,folds=13,amp=.018,seed=231,smoothfront=.3)
    def p(t):
        for (x,y,w,h,col) in ((.08,.50,.045,.055,'#8b8a86'),(-.09,.72,.036,.04,'#c0b8a4')):
            m=ss(1.,.93,np.maximum(np.abs(t.x-x)/w,np.abs(t.y-y)/h))*t.front; t.comp(m*.9,col); t.comp(np.exp(-((np.maximum(np.abs(t.x-x)/w,np.abs(t.y-y)/h)-.88)/.035)**2)*t.front*(np.sin((t.x+t.y)*400)>0)*.7,'#ece4d2')
        t.mul(.5*ss(.22,.05,t.y+.03*noise2(*t.y.shape,(8,10),6)),'#8a7a62')
    add_robed(c,R,p,hang=.15,rt=.050,trim='#7e7a72',shade='#5f5c5a',lining='#cfc8b8'); cross_collar(c,R,'#7e7a72',w=.030,yx=1.20,spread=.050,inner='#e6dfce'); belt(c,R,.945,.022,'#5a4a3a',th=.006); sash_tails(c,R,'#5a4a3a',x=.03,length=.26,w=.014); add_shoes(c,'#7a684c',toe=0)
    beads(c,R,'#5a3620',yb=1.08,r=.0085); add_haircap(c,thick=.010,hat=1.60)
    f=lambda P:smin(smax(ell(P,(0,1.572,-.004),(.117,.088,.124)),-(P[:,1]-1.572+.02*ss(0,-.1,P[:,2])),.008),smin(ell(P,(0,1.655,-.045),(.042,.034,.044)),ell(P,(0,1.60,-.135),(.026,.022,.018)),.02),.02)
    c.sdf(f,(-.14,1.53,-.17),(.14,1.72,.14),.0065,620,lambda V,N:np.outer(.7+.45*ss(-.3,1,N[:,1]),lin(hexc('#77746f')))*(1-.2*(np.abs(np.sin(V[:,1]*140+V[:,0]*22))<.2))[:,None],'head',head=True)
    add_stache(c,length=.020,droop=.45,w=.0040); add_beard(c,length=.040,width=.011,depth=.008); return c
@char
def hanyu():       # 韩愈: broad, heavy-browed, crimson court robe
    c=human(fullb=1,robe='#a3302c',skin='#efc7a4',hair='#4a4549',brow='#2f2a2d',broww=18,browtilt=.003,browarch=.003,browin=-.001,tilt=.001,eyeh=.0076,smile=.0004,mouthw=.0185,age=.62,blush=.40,lip='#a5554a',headk=1.16,head=dict(jaw=.10,cheek=1.7,fw=1.07,nose=1.2))
    R=Robe(wide=1.13,deep=1.18,belly=.052,hem=.06,folds=12,amp=.016,seed=241,smoothfront=.7)
    def p(t): medallions(t,'#e0b160',a=.36,r=.032); layline(t,'#4f1416')
    add_robed(c,R,p,hang=.25,rt=.064,trim='#83241f',shade='#5a1a24',lining='#ecdcc0',hemcol='#83241f',hemw=.03,line='#e0b160'); round_collar(c,R,'#83241f'); belt(c,R,.920,.040,'#1f1a1e',plaques=('#d8b25a',9)); add_shoes(c,'#1c1a20',toe=.018)
    add_haircap(c,thick=.008,hat=1.60); add_futou(c,lift=1.08); add_stache(c,length=.042,droop=.45,w=.0080); add_fullbeard(c,length=.095,rise=1.474,taper=.5); return c
def _liuzy(c,R):
    def p(t): t.comp(.35*ss(.5,.0,t.y),'#1f2c44')
    add_robed(c,R,p,hang=.20,rt=.052,trim='#26344f',shade='#1c2740',lining='#b9c3cc',hemcol='#26344f',hemw=.02); cross_collar(c,R,'#26344f',w=.032,yx=1.205,spread=.050,inner='#e9edf0')
LZY=dict(robe='#43597c',skin='#f3dcc8',hair=HY,brow=HY,broww=10,browtilt=-.005,browarch=.005,browin=.004,tilt=.0005,eyeh=.0072,smile=-.0008,age=.12,blush=.08,lip='#a87068',head=dict(jaw=.33,cheek=.25,fw=.95))
@char
def liuzongyuan():
    c=human(**LZY); R=Robe(wide=.92,deep=.92,hem=.06,folds=15,amp=.019,seed=251); _liuzy(c,R); belt(c,R,.945,.034,'#1f2a40',th=.006); sash_tails(c,R,'#1f2a40',x=0,length=.44,w=.020); add_shoes(c,'#23262e',toe=.014)
    add_haircap(c,thick=.014); add_topknot(c,r=.032,tie='#26344f',pin='#cfd8d6')
    for s in (1,-1): lock(c,[s*.86,s*1.10,s*1.16],[1.575,1.52,1.44],w=.006,off=.012,ns=6)
    add_stache(c,length=.028,droop=.55,w=.0046); add_beard(c,length=.062,width=.013,depth=.010); return c
@char
def liuzongyuan_suoli():   # 孤舟蓑笠翁
    c=human(**LZY); R=Robe(wide=.96,deep=.96,hem=.10,folds=13,amp=.017,seed=252); _liuzy(c,R); belt(c,R,.945,.030,'#8a7348',th=.007); add_shoes(c,'#a98a52',toe=0,sole='#c9ab6e'); straw_cape(c); add_haircap(c,thick=.010,hat=1.625); straw_hat(c,r=.255,h=.125)
    add_stache(c,length=.028,droop=.55,w=.0046); add_beard(c,length=.062,width=.013,depth=.010); return c
@char
def lishangyin():  # 李商隐: moon-grey, long eyes, sleeves like mist
    c=human(robe='#d3d9df',skin='#f5d9c2',hair='#211d26',brow='#211d26',broww=10,browtilt=-.004,browarch=.0065,browin=.004,tilt=.003,eyeh=.0070,irisr=.0092,smile=.0006,age=.14,blush=.20,lip='#b5665e',head=dict(jaw=.34,cheek=.45,fw=.955))
    R=Robe(wide=.94,flare=1.08,folds=18,amp=.022,seed=261)
    def p(t):
        n=noise2(*t.y.shape,(60,22),4,3); t.comp(.6*ss(.55,.02,t.y+.06*n),'#8f9ab4'); r=np.random.default_rng(6)
        for i in range(26):   # drifting petals along the hem
            x0=r.uniform(-PI,PI); y0=.08+.36*r.uniform(0,1)**1.6; d=np.hypot(np.angle(np.exp(1j*(t.PH-x0)))*.24/.013,(t.y-y0)/.008); t.comp(.75*ss(1.1,.7,d),'#c98f9c')
    add_robed(c,R,p,hang=.36,rt=.054,trim='#6d7894',trimw=.05,shade='#6f7a96',hemcol='#5e6884',hemw=.014,lining='#b4bccd',line='#c98f9c'); cross_collar(c,R,'#6d7894',w=.034,yx=1.185,spread=.060); belt(c,R,.95,.042,'#4c5570',th=.006); sash_tails(c,R,'#4c5570',x=-.03,length=.52,w=.026); add_shoes(c,'#2c2f3a',toe=.020)
    add_haircap(c,thick=.016); add_longhair(c,length=.30,width=.070,thick=.020); add_topknot(c,r=.034,tie='#4c5570',pin='#dfe5e2')
    for s in (1,-1): c.ribbon([(s*.086,1.545,.050),(s*.100,1.49,.040),(s*.102,1.43,.038),(s*.096,1.35,.050)],(0,0,1),[.005,.009,.007,.0015],'#ffffff',lambda P:dict(head=1.),ns=7,sw='hair',wave=.002)
    add_stache(c,length=.024,droop=.4,w=.0038); return c
# ---------- armour
def lamellar(t,m,col,edge,w=.030,h=.034):
    row=np.floor(t.y/h); u=np.modf(t.arc/w+(row%2)*.5+80)[0]; v=np.modf(t.y/h)[0]; t.comp(m,col); d=np.hypot((u-.5)*1.05,(v-.75)*.95); t.mul(m*ss(.42,.60,d)*.75,edge); t.comp(m*.35*np.exp(-(((u-.38)/.15)**2+((v-.55)/.2)**2)),'#ffffff'); t.comp(m*.9*ss(.10,.06,np.hypot(u-.5,(v-.78)*.8)),'#d9b25e')
def armour(c,R,metal,rim,under,scarf):
    for s in (1,-1): # breast mirrors 明光 + pauldrons
        q=R.py(np.array([R.phx(s*.070,1.185)]),np.array([1.185]),.004)[0]; n=nrm(np.array([s*.35,0,1.])); f=lambda P,q=q,n=n:smax(ell(P,q-n*.012,(.056,.060,.034)),-(ell(P,q+n*.030,(.040,.042,.018))),.006)
        c.sdf(f,q-.075,q+.075,.006,120,lambda V,N,q=q:np.where((L((V-q)*np.array([1,.93,.4]))>.043)[:,None],lin(hexc(rim)),lin(hexc(metal))*1.25),wbody)
        pad=lambda P,s=s:smax(np.abs(ell(P,(s*.165,1.225,-.004),(.086,.100,.098)))-.006,-smin(P[:,1]-1.195,(P[:,0]*s-.120)*1.,.01),.006)
        o=np.array([s*.17,1.24,0]); c.sdf(pad,o-[.12,.09,.12],o+[.12,.11,.12],.0068,210,lambda V,N:np.where(((V[:,1]<1.212)|(np.abs(np.sin((V[:,1]-1.21)*75))<.22))[:,None],lin(hexc(rim)),lin(hexc(metal))*(.8+.5*ss(0,1,N[:,1]))[:,None]),{('upperarm_L' if s>0 else 'upperarm_R'):.62,'chest':.38})
        c.tube([tuple((EL+f0*.075)*[s,1,1])+(.052,.050),tuple((EL+f0*.13)*[s,1,1])+(.050,.047),tuple((WR+f0*-.005)*[s,1,1])+(.043,.040)],lambda P,v:np.where((np.abs(np.sin(v*9.5))<.25)[:,None],lin(hexc(rim)),lin(hexc(metal))*.85),'forearm_L' if s>0 else 'forearm_R',nr=10,ns=7,flat=(0,0,1),caps=False)
    if scarf=='#5a4636': return
    f=lambda P:smin(torus(P*np.array([1,1,1.12]),(0,1.318,.004),.074,.021),ell(P,(.0,1.298,.092),(.026,.024,.018)),.012)
    c.sdf(f,(-.12,1.26,-.12),(.12,1.36,.13),.0065,280,lambda V,N:np.outer(.7+.4*N[:,1].clip(0),lin(hexc(scarf))),wbody)
def helmet(c,metal,rim,plume,spike=True,cheek=True):
    def f(P):
        d=np.abs(ell(P,(0,1.560,-.006),(.121,.118,.128)))-.0055; d=smax(d,-(P[:,1]-1.563-.0*P[:,2]),.004); br=torus(P*np.array([1,1,.945]),(0,1.570,-.005),.1195,.0085); d=np.minimum(d,br)
        fl=smax(np.abs(ell(P,(0,1.53,-.010),(.126,.135,.134)))-.0055,np.maximum(np.maximum(P[:,1]-1.575,1.405+.0*P[:,2]-P[:,1]),P[:,2]-.028+(1.52-P[:,1])*-.15),.005); d=smin(d,fl,.004)
        if spike: d=smin(d,chain(P,[(0,1.665,-.006,.030),(0,1.690,-.006,.012),(0,1.735,-.006,.007)],.008),.012)
        return d
    def col(V,N):
        a=np.outer(.72+.5*ss(-.2,1,N[:,1]),lin(hexc(metal))); fl=V[:,1]<1.556; sc=(np.abs(np.sin(V[:,1]*95))<.22)&fl; ri=((np.abs(V[:,1]-1.570)<.011)|(V[:,1]>1.70)|((np.abs(V[:,0])<.008)&(V[:,1]>1.575)&(V[:,2]>0)))
        a=a*(.62+.38*ss(1.40,1.56,V[:,1]))[:,None]; return np.where((V[:,1]>1.70)[:,None],lin(hexc(rim)),a)
    c.sdf(f,(-.15,1.39,-.16),(.15,1.75,.14),.0066,560,col,'head',head=True); c.sdf(lambda P:np.minimum(torus(P*np.array([1,1,.945]),(0,1.572,-.005),.1205,.0088),box(P,(0,1.590,.121),(.017,.020,.008),.006)),(-.15,1.55,-.16),(.15,1.62,.14),.006,200,rim,'head',head=True)
    if plume: c.tube([(0,1.725,-.006,.006),(0,1.765,-.012,.020),(0,1.790,-.055,.026),(0,1.755,-.115,.022),(0,1.690,-.150,.006)],lambda P,v:np.outer(.7+.4*(1-v),lin(hexc(plume))),'head',nr=6,ns=8,head=True,groove=.12)
def soldier(c,R,metal,rim,under,scarf,plume,legs,cape=None):
    def p(t): lamellar(t,ss(.955,.96,t.y)*ss(1.30,1.29,t.y),metal,'#2a2630'); fr=ss(.42,.424,t.y)*ss(.93,.925,t.y)*ss(.22,.30,np.abs(np.abs(t.PH)-0)*1.0+.3*(t.y<0)); lamellar(t,fr*ss(.10,.13,np.abs(np.abs(t.PH)-PI/2)*0+.2),metal,'#2a2630'); t.comp(.95*np.exp(-((t.y-.432)/.010)**2),rim)
    add_robed(c,R,p,hang=.02,rt=.058,trim=rim,shade='#5a2a2a' if under!='#4b5257' else '#2a2c33',lining=under,rows=17,base=under,hemcol=scarf,hemw=.02); armour(c,R,metal,rim,under,scarf); belt(c,R,.945,.044,'#2a2126',th=.012,plaques=(rim,8)); paint_legs(c,legs); add_legs(c,r=(.082,.070,.060,.052),wr=.006,bottom=.16); add_shoes(c,'#231f24',toe=.014,boot=.12,tris=180)
    c.p['ears']=False
@char
def soldier_tang():
    c=human(ears=False,robe='#a83a2c',skin='#e9c1a0',hair=HY,brow=HY,broww=15,browtilt=.006,browarch=.002,tilt=.003,eyeh=.0080,smile=.0002,stub=.14,blush=.36,lip='#a8584a',head=dict(jaw=.14,cheek=.7,fw=1.0))
    R=Robe(hem=.34,wide=1.06,deep=1.06,folds=10,amp=.013,seed=191,torso=.001); soldier(c,R,'#a7a39a','#c79a4b','#a83a2c','#c8432b','#c8432b','#4a4038'); add_haircap(c,thick=.004,hat=1.57); helmet(c,'#a7a39a','#c79a4b','#c8432b'); add_stache(c,length=.018,droop=.2,w=.0050); sword(c,(.205,.95,.07),ang=-52,L_=.66,sheath='#33231f',tassel=None); return c
@char
def soldier_rebel():
    c=human(fullb=1,ears=False,robe='#4b5257',skin='#e0b695',hair='#2a1f1a',brow='#2a1f1a',broww=19,browtilt=.008,browarch=.0005,browin=-.002,tilt=.004,eyeh=.0066,smile=-.0016,stub=.34,age=.4,blush=.22,lip='#95503f',head=dict(jaw=.05,cheek=.6,fw=1.05,nose=1.35))
    R=Robe(hem=.36,wide=1.12,deep=1.10,folds=10,amp=.013,seed=201,torso=.001); soldier(c,R,'#4d5058','#7d6a4a','#4b5257','#5a4636','#1d1b20','#3a3230'); add_haircap(c,thick=.004,hat=1.57); helmet(c,'#3f424b','#7d6a4a','#1d1b20')
    # wolf-fur collar
    def f(P): a=np.arctan2(P[:,0],P[:,2]); return torus(P*np.array([.80,1,1.0]),(0,1.300,-.008),.094,.036)+.007*np.sin(a*23+P[:,1]*120)+.004*np.sin(a*11)
    c.sdf(f,(-.19,1.22,-.15),(.19,1.37,.15),.0075,340,lambda V,N:np.outer(.62+.45*N[:,1].clip(0)+.12*np.sin(np.arctan2(V[:,0],V[:,2])*23),lin(hexc('#8d7a66'))),lambda P:wbody(P,.3)); add_fullbeard(c,length=.050,rise=1.472,taper=.3); add_stache(c,length=.035,droop=.6,w=.0075); sword(c,(.215,.95,.07),ang=-50,L_=.68,sheath='#1d1b20',metal='#7d6a4a',tassel=None); return c
# ---------- the traveller
JPROF=np.array([[1.352,.070,.066,-.004],[1.335,.076,.070,-.004],[1.312,.104,.082,-.004],[1.288,.145,.098,-.003],[1.255,.176,.114,0],[1.20,.184,.130,.003],[1.10,.184,.138,.005],[1.00,.182,.138,.004],[.90,.182,.142,.002],[.82,.178,.142,0],[.785,.168,.134,0]])
def jacket(c,col='#cddadd',zipc='#e07a34',sweater='#555e67'):
    """down jacket: soft uneven baffles gathered at the seams, open at the throat over a dark knitted sweater, stand collar"""
    q=.0942; rg=np.random.default_rng(5); ha,hb=rg.uniform(0,6.28,(2,9)); seg=lambda y:np.clip(np.floor((y-.785)/q),0,7).astype(int); wv=lambda ph,y:y+.0045*np.sin(2*ph+1.3)*ss(.80,.86,y)*ss(1.33,1.27,y)
    def pf(ph,y):
        yy=wv(ph,y); k=seg(yy); b=np.abs(np.sin(PI*(yy-.785)/q))**.50; return (.0125*(b-.62)*(1+.16*np.sin(3*ph+ha[k])+.10*np.sin(7*ph+hb[k]))+.0016*np.sin(13*ph+hb[k])*b*(1-b)*4)*ss(1.345,1.29,y)*ss(.785,.80,y)-.006*ss(.815,.80,y)-.0045*np.exp(-(ph/.10)**2)
    R=Robe(JPROF,hem=.785,folds=5,amp=0,torso=0,belt=2.,puff=pf,sag=0,seed=2)
    t=Cloth(c,R,col,seed=3,ink=.35,grain=.02); yy=wv(t.PH,t.y); v=np.abs(np.sin(PI*(yy-.785)/q)); k=seg(yy); below=ss(0,.5,np.sin(2*PI*(yy-.785)/q)); t.mul(.42*np.exp(-(v/.34)**2),'#9fb4c0'); t.mul(.80*np.exp(-(v/.085)**2),'#6f8794')
    g=np.abs(np.sin(t.PH*17+2.2*np.sin(t.PH*4+k)+hb[k]))**10+.7*np.abs(np.sin(t.PH*26+1.7*np.sin(t.PH*3+2*k)))**14; t.mul(.42*np.clip(g,0,1)*np.exp(-(v/.52)**2),'#8ba0ac'); t.comp(.35*np.exp(-((v-.92)/.16)**2)*ss(-.2,.6,np.sin(t.PH*3+ha[k])),'#f4f9f8'); t.mul(.20*below*(v<.95),'#a9bcc6')
    op=(t.y-1.150)*.40; inn=ss(.002,-.002,np.abs(t.x)-op)*t.front*(t.y>1.15); t.comp(inn,sweater); t.mul(.35*inn*(np.abs(np.sin(t.x*560))**3),'#23282e')
    e=np.abs(np.abs(t.x)-np.maximum(op,0)); t.comp(ss(.0088,.0068,e)*t.front,'#7d8f99'); t.comp(ss(.0034,.0020,e)*t.front,zipc); t.comp(ss(.815,.809,t.y),'#7d8f99'); t.finish(shade='#93a6b4',wash=.22)
    add_robe(c,R,rows=41,nu=31,hemthick=.02); c.sdf(lambda P:box(P,(.0,1.128,R.py(np.array([0.]),np.array([1.128]),.004)[0][2]),(.005,.014,.004),.003),(-.02,1.09,.08),(.02,1.16,.17),.0028,60,zipc,'chest')
    vs=lambda v:PI*v*5.6; paint_sleeve(c,col,trim='#7d8f99',trimw=.045,shade='#93a6b4',ink=.0,pat=lambda u,v,a:a*(1-(.40*np.exp(-(np.abs(np.sin(vs(v)))/.30)**2)+.38*np.exp(-(np.abs(np.sin(vs(v)))/.08)**2)+.22*np.abs(np.sin(u*40+3*np.sin(v*9)))**8*np.exp(-(np.abs(np.sin(vs(v)))/.5)**2))[...,None]*(1-hexc('#7f95a4')))) 
    add_sleeves(c,hang=0,rt=.068,rcuff=.052,ns=26,nr=11,folds=.55,puff=lambda s:.0100*(np.abs(np.sin(vs(s)))**.50-.6)*ss(0,.1,s)*ss(1,.96,s)-.005*ss(.955,.975,s),lining='#5f6a72',reach=.012)
    # turtleneck, then the stand collar: outer wall, rolled lip, inner wall; its front corners fall open
    A=np.linspace(-PI,PI,21); pr=[(.066,1.318),(.0655,1.345),(.0660,1.364),(.0610,1.370),(.0540,1.360)]; P=np.array([[(r*np.sin(a),y,r*.98*np.cos(a)-.008) for a in A] for r,y in pr]); rib=(.80+.20*np.cos(A*30))[None,:,None]
    c.m.grid(P,uv('white',np.full(P.shape[:2],.5),np.full(P.shape[:2],.5)),lin(hexc(sweater))*rib*np.array([.6,.9,1.1,1.,.5])[:,None,None],c.m.w(P.size//3,dict(neck=.75,chest=.25)),N=nrm(P-np.array([0,1.33,-.008])),wrap=False,flip=(gridnormals(P,True)*(P-np.array([0,1.33,-.008]))).sum()<0)
    A=np.linspace(.40,2*PI-.40,25); d=np.minimum(A-.40,2*PI-.40-A); fr=np.exp(-(d/.42)**2); pr=[(.112,1.296,.4),(.1095,1.322,1),(.1070,1.350,1),(.1015,1.376,1),(.0935,1.389,1),(.0860,1.382,1),(.0825,1.352,.8),(.080,1.318,.4)]; P=[]
    for i,(r,y,w) in enumerate(pr): rr=r+.0030*np.sin(A*6+1)*(i in(1,2,3))+w*fr*.012; P.append(np.stack([rr*np.sin(A)*1.0+w*fr*np.sign(np.sin(A))*.010,y-.030*fr*(y-1.29)/.1-.010*np.exp(-((A-PI)/1.)**2)*0,rr*.97*np.cos(A)-.012+w*fr*.004],-1))
    P=np.array(P); C_=np.array([.55,.80,1.,1.,1.02,.86,.62,.40])[:,None,None]*(lin(hexc(col))*np.ones(P.shape)); C_[6:]=lin(hexc('#8fa1ab'))*np.array([.8,.5])[:,None,None]; C_[:,[0,-1]]=lin(hexc('#7d8f99')); N=gridnormals(P,False); fl=(N[2]*np.stack([np.sin(A),0*A,np.cos(A)],-1)).sum()<0
    c.m.grid(P,uv('white',np.full(P.shape[:2],.5),np.full(P.shape[:2],.5)),C_,c.m.w(P.size//3,dict(chest=.6,neck=.4)),flip=fl); return R
def scarfless(c): pass
def modern(c,R): paint_legs(c,'#42608a',shade='#2a3c5e',jeans=True); add_legs(c,r=(.082,.072,.060,.060),wr=.0045,bottom=.075); add_shoes(c,'#eceae4',toe=0,sole='#ffffff',sneaker=True,tris=180)
def hair_m(c):
    add_haircap(c,thick=.022,volume=(1.02,1.05,1.03),groove=.0026,low=lambda a:hairline(a,c.p)+.010*ss(1.8,2.4,np.abs(a)))
    add_fringe(c,lambda a:np.interp(a,[-.9,-.5,0,.45,.9],[1.538,1.530,1.527,1.537,1.548]),az=(-.86,.98),n=9,off=.024,jag=.014,sweep=-.12,seed=4)
    for a0,a1,a2,y1,w in ((.34,.18,-.12,1.541,.011),(.10,-.20,-.52,1.535,.011),(.52,.66,.74,1.546,.010)): lock(c,[a0,(a0+a1)/2,a1,a2],[1.640,1.622,1.590,y1],w=w,off=.028,ns=7,tip=.06)
    for s in (1,-1): lock(c,[s*.90,s*1.10,s*1.20],[1.60,1.55,1.487],w=.013,off=.012,ns=6,tip=.12); lock(c,[s*1.20,s*1.30,s*1.34],[1.59,1.54,1.480],w=.011,off=.011,ns=6,tip=.12)
    r=np.random.default_rng(3)
    for a in np.linspace(1.75,2*PI-1.75,8): lock(c,[a*.98,a,a+.10*np.sin(a*5)],[1.60,1.52,1.430+.012*np.sin(a*7)],w=.019,off=.017,ns=5,tip=.10)
def hair_f(c):
    lw=lambda a:np.interp(np.abs(a),[0,.42,.70,.90,1.05,1.25,3.2],[1.590,1.580,1.545,1.50,1.462,1.425,1.405])
    add_haircap(c,thick=.024,flare=.010,edge=.006,volume=(1.02,1.04,1.03),groove=.0026,low=lw)
    add_fringe(c,lambda a:np.interp(np.abs(a),[0,.5,.8],[1.5215,1.5195,1.509]),az=(-.80,.80),n=11,off=.024,jag=.0085,sweep=.04,seed=9,taper=.30)
    for s in (1,-1): lock(c,[s*.62,s*.86,s*.98,s*.94],[1.612,1.555,1.48,1.412],w=.022,off=.020,ns=8,tip=.45); lock(c,[s*.80,s*1.08,s*1.18,s*1.16],[1.605,1.55,1.47,1.402],w=.024,off=.022,ns=8,tip=.55)
PM=dict(skin='#f4d2b4',hair='#1f1a1c',brow='#241d1e',broww=11,browtilt=.0,browarch=.0035,tilt=.0012,eyeh=.0088,irisr=.0100,smile=.0020,blush=.30,lip='#b9665a',head=dict(jaw=.25,cheek=.8))
PF=dict(skin='#f7d7bb',hair='#1f1a1d',brow='#2c2325',broww=8,browtilt=.0,browarch=.0045,tilt=.0022,eyeh=.0102,irisr=.0102,fem=1,smile=.0028,blush=.42,lip='#c0594e',head=dict(jaw=.30,cheek=1.0,fw=.97),scale=.965)
@char
def player_m(): c=human(robe='#cddadd',**PM); R=jacket(c); modern(c,R); hair_m(c); return c
@char
def player_f(): c=human(robe='#cddadd',**PF); R=jacket(c); modern(c,R); hair_f(c); return c
def qingshan(c,seed,fem=0):
    R=Robe(wide=.96,hem=.085,folds=12,amp=.018,seed=seed,smoothfront=.35)
    def p(t): t.comp(.40*ss(.45,.0,t.y),'#2f6470'); (layline(t,'#1f4650') if not fem else None)
    add_robed(c,R,p,base='#5f98a2',slv='#5f98a2',hang=.12,rt=.053,trim='#ded6c0' if fem else '#3c7380',trimw=.055,shade='#36646f',lining='#e6eae2',hemcol='#3c7380',hemw=.022)
    if fem: cross_collar(c,R,'#e2dac6',w=.032,yx=1.19,spread=.054,inner='#fbf8f2'); belt(c,R,.945,.040,'#b5533a',th=.007); sash_tails(c,R,'#b5533a',x=-.05,length=.34,w=.020)
    else: round_collar(c,R,'#3c7380'); belt(c,R,.945,.036,'#4a3226',plaques=('#d8d0bc',8))
    # orange zip-pull kept as a keepsake on the belt
    o=R.py(np.array([.55]),np.array([.905]),.014)[0]; c.sdf(lambda P:box(P,o,(.007,.024,.005),.004),o-.035,o+.035,.0035,60,'#e07a34',wbody); add_shoes(c,'#2f3338',toe=.012,boot=.05)
@char
def player_m_tang(): c=human(robe='#5f98a2',**PM); qingshan(c,211); hair_m(c); return c
@char
def player_f_tang():
    c=human(robe='#5f98a2',**PF); qingshan(c,221,1); hair_f(c); A=np.linspace(-1.75,1.75,15); P=hp_y(c,A,1.594-.020*np.abs(A)**1.5,np.full(15,.0365)); c.ribbon(P,(0,1,.0),[.010,.013,.013,.013,.010],'#c4573c','head',ns=26,head=True)
    q=P[-1]; c.ribbon([q,q+[.008,-.030,-.012],q+[.016,-.075,-.010],q+[.012,-.125,-.022]],(0,.3,1),[.010,.014,.015,.014],'#c4573c',hw,ns=7,head=True,wave=.002); return c
