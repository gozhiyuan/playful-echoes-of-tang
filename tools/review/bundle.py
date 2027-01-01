# 把录好的镜次按章改名、抽查图、打成 zip：python tools/review/bundle.py 录像目录 输出目录
import sys,os,json,zipfile
D,O=sys.argv[1:3]
N={'ch0_序章':{'11_Opening':'开场','42_First_Peel':'玩法_揭命纸'},'ch1_庐山':{'50_Duel':'玩法_斗诗','51_One_Drop':'玩法_盯住一滴水','08_Mobile_Gameplay':'手机_走路说话','21_Hut_Night':'剧情_草堂夜','64_End_Lushan':'章末'},
'ch2_长安':{'52_Changan_Mobile':'手机_上元夜街上','53_Shadow_Play':'玩法_对影','18_Golden_Turtle':'剧情_金龟换酒','19_Lantern_Pole':'剧情_挂灯'},'ch3_辋川':{'54_Sit_Still':'玩法_静坐','16_Bridge_Farewell':'剧情_桥头送别'},
'ch4_嵩山':{'55_Cups':'玩法_杯莫停','65_End_Songshan':'章末'},'ch4b_天姥':{'27_Fly_Over_Lake':'剧情_飞过镜湖','56_Dream_Stair':'剧情_上天梯'},'ch5_春望':{'57_Birds':'玩法_惊鸟','25_Stall_Watch':'剧情_守摊'},
'ch6_白帝城':{'01_Exploration':'探索_码头','03_Core_Gameplay':'玩法_拉纤','58_Downstream':'玩法_顺水','59_Overboard':'玩法_扔下水','06_Poetry_Composition':'玩法_作诗','24_Same_Hand':'剧情_一般大的手','66_End_Baidi_Mobile':'手机_章末'},
'ch6b_卫八':{'60_Chives':'玩法_夜雨剪春韭','23_Wei_Supper':'剧情_一顿饭'},'ch7_当涂':{'61_Carry_Moon':'玩法_盛月亮','12_Father_Son':'剧情_伯禽进门','20_Moon_Table':'剧情_月下长桌'},'ch8_尾声':{'62_Last_Stroke':'玩法_末一笔','17_What_Came_Back':'剧情_桌上多出来的东西','09_Personalized_Experience':'成书_小说和诗'}}
os.makedirs(O,exist_ok=True);rows=[];L=[]
for ch,m in N.items():
    for i,t in m.items():
        f=f'{D}/{i}.mp4'
        if not os.path.exists(f):print('缺',ch,t);continue
        j=json.load(open(f'{D}/{i}.json'));n=f'{ch}_{t}.mp4';(os.path.exists(f'{O}/{n}') or os.link(f,f'{O}/{n}'));L.append(n);rows.append(f"| {n} | {j['secs']} 秒 | {j['shows']} |");j['errors'] and print('报错',n,j['errors'])
open(f'{O}/列表.md','w').write('| 文件 | 长度 | 录了什么 |\n|---|---|---|\n'+'\n'.join(rows)+'\n');print(len(L),sum(os.path.getsize(f'{O}/{n}') for n in L)//10**6,'MB')
# 按章分包，每包不超过 95 MB；说明和列表每包都放
Z=[[]];T=0
for n in L:
    b=os.path.getsize(f'{O}/{n}')
    if T+b>95e6:Z.append([]);T=0
    Z[-1].append(n);T+=b
for k,g in enumerate(Z,1):
    with zipfile.ZipFile(f'{O}/Tang39-Clips{k}.zip','w',zipfile.ZIP_STORED) as z:
        for n in g:z.write(f'{O}/{n}',n)
        z.write(f'{O}/列表.md','列表.md');len(sys.argv)>3 and z.write(sys.argv[3],os.path.basename(sys.argv[3]))
    print(k,g[0],'…',g[-1],os.path.getsize(f'{O}/Tang39-Clips{k}.zip')//10**6,'MB')
