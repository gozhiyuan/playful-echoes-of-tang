"""菜谱：每个人用哪副身子、哪张脸、什么帽子发式胡子、什么衣色。全部照 public/assets/art/face/<画像>_normal.webp 定。
base 身子（Silk 里的名字，省略=同名）  face 画像名（省略=同名）  hat futou|futou_out|futou_plain|cap|wrap|band|scarf
hairdo top|tail|low|twin|braids|bald（stubble 发茬）  beard (长,下巴处半宽,尖端半宽)，以两腮距离为 1  fat 胖瘦
col robe/skirt/trim/inner/belt 衣色；robe 不写就从画像的衣襟上取"""
D=dict
INK,PALE='#23232b','#ece6d8'
FULL,GOAT,LONG,SHORT=(.34,.40,.06),(.20,.15,.03),(.44,.28,.06),(.10,.36,.12)
CAST={
 # 主角
 'player_m_tang':D(hat='futou_plain',hath=.8),
 'player_f_tang':D(smile=.12,hairdo='top',back=.030,col=D(skirt='#3f6f70')),
 'xiaoman_adult':D(smile=.12,hairdo='low',col=D(robe='#5c6d86',skirt='#8a4a3c',trim='#46566e')),
 'xiaoman_child':D(smile=.12,hairdo='twin',headk=1.34,col=D(robe='#a85f4c',trim='#46566e')),
 'libai_young':D(smile=.12,hairdo='tail',ribbon='#a9c4d4',col=D(robe='#ece6da',trim='#2f3f63')),
 'libai_mid':D(smile=.12,hairdo='tail',ribbon='#a9c4d4',beard=GOAT,col=D(robe='#e9e3d7',trim='#2f3f63')),
 'libai_coat':D(face='libai_mid',hairdo='tail',ribbon='#a9c4d4',beard=GOAT,col=D(robe='#cfc3ae',trim='#2f3f63')),
 'libai_old':D(smile=.12,hairdo='tail',ribbon='#b9a184',hair='#eceef2',beard=(.24,.22,.03),col=D(robe='#ddd6ca',trim='#33456b')),
 'dufu':D(hairdo='top',col=D(robe='#9c9184',trim='#84796b',belt='#5c5148')),
 'dufu_old':D(hairdo='top',hair='#e2e4e8',beard=(.40,.30,.12),pin='#6a5238',col=D(robe='#8d8172',trim='#5d665d',belt='#54493e')),
 'wangwei':D(hat='futou_plain',col=D(robe='#aab3ad',trim='#8f9b95')),
 'peidi':D(hairdo='top',tie='#a98c62',col=D(robe='#93857a',trim='#7c6f64')),
 'hezhizhang':D(smile=.12,hat='cap',hath=.95,hair='#e6e8ec',beard=FULL,bush=.015,fat=.16,col=D(robe='#8c3838')),
 'cenxun':D(hat='futou_plain',beard=SHORT,fat=.08,col=D(robe='#5c7350')),
 'yuandanqiu':D(smile=.12,hairdo='top',pin='#6a5238',hair='#6e6a68',beard=(.26,.18,.03),fat=.14,col=D(robe='#5b6275',trim='#33343f')),
 'liyangbing':D(smile=.12,hat='cap',hair='#6e6a68',beard=(.42,.36,.06),bush=.014,col=D(robe='#2f4a3e')),
 'chaoheng':D(hat='futou_plain',hath=.85,col=D(robe='#2f5444')),
 'hanyu':D(hat='futou',beard=FULL,bush=.018,fat=.20,col=D(robe='#24594a')),
 'jiadao':D(hat='wrap',hatc='#5f5f66',col=D(robe='#77747c',trim='#5f5d66')),
 'liuzongyuan_suoli':D(hat='douli',beard=SHORT,straw='#b99a68',col=D(robe='#465a80',trim='#2f3f63')),   # 孤舟蓑笠翁：蓑衣见 straw.py
 'lishangyin':D(hairdo='top',col=D(robe='#5d5f6f',trim='#37374a')),
 # 船家茶棚
 'boatman':D(hairdo='bald',knot=1,ring=1,hair='#8d8a86',col=D(robe='#8a7a64',trim='#77684f')),
 'boatman_young':D(smile=.12,hairdo='top',tie='#6b5a48',col=D(robe='#8f7d68',trim='#7a6a55')),
 'teagirl':D(smile=.12,hairdo='braids',tie='#a4483a',col=D(robe='#b3a06d',skirt='#7f8b86',trim='#97855a')),
 'tealady':D(smile=.12,hairdo='low',col=D(robe='#8b9089',skirt='#6d6a62',trim='#767c76')),
 'granny':D(smile=.12,hairdo='low',hair='#e4e6ea',col=D(robe='#a98a4e',skirt='#7a6748',trim='#94783f')),
 'huji':D(smile=.12,hairdo='braids',tie='#8a3c34',braid=.34,col=D(robe='#3f8d8a',skirt='#9a4a40',trim='#7c2f35')),
 'woodcutter':D(hat='wrap',hatc='#33455f',hair='#77736f',beard=SHORT,skin='#8a6248',col=D(robe='#2f3d57',trim='#263048')),
 'villager_m':D(hat='wrap',hatc='#26262e',col=D(robe='#9db4c4',trim='#7f98aa')),
 'villager_f':D(face='xiaoman_adult',hairdo='low',col=D(robe='#8b7a6a',skirt='#6b7568',trim='#75665a')),
 'child':D(face='w8_douzi',hairdo='top',bun=.8,headk=1.36,col=D(robe='#7d8f96',trim='#66777e')),
 'monk':D(face='fq_master',hairdo='bald',col=D(robe='#8b7a62',trim='#5f5344')),
 'monk_boy':D(hairdo='bald',stubble=.22,headk=1.36,col=D(robe='#cdbd86',trim='#8d9197')),
 'soldier_tang':D(tris=20000,face='niuyuhou',hat='kit',beard=FULL,bush=.012),
 'soldier_rebel':D(tris=20000,base='bx_bing',face='soldier_rebel',hat='wrap',hatc='#4b4338',rope=1,col=D(cloth='#6b6148',plate='#64483a')),   # 守街的小兵：甲大一圈，草绳勒腰，打蝴蝶结
 # 第一章
 'zongshi':D(hairdo='top',col=D(robe='#5f776a',skirt='#5a6b62',trim='#4c6256')),
 'weizichun':D(hat='futou',hair='#6e6a68',beard=(.30,.22,.05),col=D(robe='#5f6064',trim='#4b4c50')),
 'envoy':D(face='chaoheng',hat='futou',col=D(robe='#8a3f3a')),
 'shisheng':D(clean=.80,face='qboy',hairdo='top',col=D(robe='#7a7468',trim='#655f54')),
 'groom':D(face='boatman_young',headk=.8,hat='wrap',hatc='#6b5a48',col=D(robe='#8f7450',trim='#75603f')),
 'boqin':D(clean=.80,hairdo='twin',tie='#4a5a7a',bun=.75,headk=1.36,col=D(robe='#d8cdb8',trim='#5b6b82')),
 'boqin_bear':D(clean=.80,face='boqin',hairdo='twin',tie='#4a5a7a',bun=.75,headk=1.36,col=D(robe='#d8cdb8',trim='#5b6b82')),
 'pingyang':D(hairdo='braids',tie='#8fa3ad',headk=1.36,braid=.25,col=D(robe='#93a7b2',trim='#7a8f9b')),
 'laolu':D(face='laoru',hat='wrap',hatc='#6f7a5a',hair='#a9a69f',beard=(.24,.2,.04),col=D(robe='#6f7a5a',trim='#59634a')),
 'mason':D(hat='wrap',hatc='#8d8b86',beard=(.22,.16,.04),hair='#5f5b58',col=D(robe='#8d8b87',trim='#73716e')),
 # 第三四章
 'cui':D(hairdo='low',hair='#e8eaee',col=D(robe='#4a3b30',skirt='#54463a',trim='#3b2f27')),
 'wineboy':D(clean=.80,hairdo='twin',tie='#4a3a34',bun=.6,headk=1.36,col=D(robe='#94533a',trim='#7a4330')),
 'boqin_adult':D(hairdo='top',beard=SHORT,col=D(robe='#85868b',trim='#6e6f75')),
 # 赠卫八
 'weiba':D(hairdo='top',hair='#8b8885',beard=(.22,.16,.04),fat=.06,col=D(robe='#7c6d5d',trim='#66594b')),
 'weiba_young':D(hairdo='top',col=D(robe='#8d7a64',trim='#746350')),
 'w8_ajiu':D(hairdo='low',col=D(robe='#a5b7a9',skirt='#8b9f94',trim='#8aa093')),
 'w8_dalang':D(hairdo='top',bun=.85,col=D(robe='#7f7160',trim='#695d4e')),
 'w8_douzi':D(hairdo='bald',stubble=.22,headk=1.40,col=D(robe='#7e7f78',trim='#686962')),
 # 外传
 'cuihu':D(smile=.35,hairdo='top',col=D(robe='#86837d')),
 'cuihu_new':D(hairdo='top',col=D(robe='#56687a')),
 'shiyi':D(hairdo='top',col=D(robe='#8c4f41',skirt='#6f7a5c',trim='#74402f')),
 'laowei':D(smile=.12,hat='wrap',hatc='#7f8a6e',hair='#a5a29c',beard=FULL,bush=.013,knot=1,col=D(robe='#7d8570',trim='#687059')),
 'fq_zhang':D(face='zhangji',hairdo='top',col=D(robe='#5a6070',trim='#30313b')),
 'xt_xue':D(face='xuetao',hat='band',hatc='#a9abb0',hairdo='top',hair='#c9c7c4',col=D(robe='#4e3550',skirt='#44304a',trim='#1f1b22')),
 'xt_li':D(face='lideyu',hat='futou',beard=(.36,.15,.03),col=D(robe='#80343f')),
 'xt_niu':D(face='niuyuhou',hat='futou',beard=FULL,bush=.013,tris=21000,col=D(cloth='#a23c3e',plate='#6a4636')),
 'xt_boy':D(clean=.80,face='qboy',hairdo='top',tie='#a07048',col=D(robe='#7f624a',trim='#66503c')),
 'pp_bai':D(face='baijuyi',hat='futou',hair='#aaa8a5',beard=(.26,.16,.03),col=D(robe='#7f9ba4')),
 'pp_pipa':D(face='pipanu',hairdo='top',col=D(robe='#aabd9f',skirt='#8ea58c',trim='#b8994c')),
 'pp_ke':D(smile=.25,hat='futou',col=D(robe='#ae9f82')),
 'pp_shan':D(hairdo='top',hair='#d9d7d2',beard=LONG,col=D(robe='#3f5f8e',trim='#23283a')),
 'qt_zhi':D(smile=.12,hat='futou_out',beard=(.36,.42,.06),bush=.016,fat=.16,col=D(robe='#b5802f')),
 'qt_chl':D(hat='cap',beard=(.08,.34,.12),fat=.14,col=D(robe='#64846a')),
 'qt_gao':D(hat='cap',col=D(robe='#57555c')),
 'qt_gaolao':D(hat='cap',hair='#8f8c8a',beard=(.10,.12,.04),col=D(robe='#54415f')),
 'qt_shuang':D(hairdo='twin',tie='#a83a34',hang=True,col=D(robe='#6a2a35',skirt='#5b2430',trim='#c79a78')),
 'qt_niangzi':D(hairdo='low',col=D(robe='#46597d',skirt='#3f4a63',trim='#394a6b')),
 'qt_zhang':D(hat='wrap',hatc='#5f4c40',col=D(robe='#463a38',trim='#332a29')),
 'qt_bing':D(brim=-.004,hat='band',hatc='#4e3a30',hairdo='top',hair='#aaa7a2',beard=(.30,.24,.04),col=D(robe='#813f3c',trim='#5f2e2c')),
 'qt_shu':D(face='cuihu',hat='futou_plain',col=D(robe='#5f7a80',trim='#4c646a')),
 'qt_yue':D(face='boqin_adult',hat='wrap',hatc='#3a5a62',col=D(robe='#4a6b72',trim='#3a565c')),
 'qt_ji1':D(face='tealady',hairdo='top',tie='#c8553a',col=D(robe='#c9776a',skirt='#a5524a',trim='#e2b15a')),
 'qt_ji2':D(face='pipanu',hairdo='twin',tie='#4f8a78',col=D(robe='#5f9382',skirt='#4a7768',trim='#c7a55a')),
 'qt_ji3':D(face='w8_ajiu',hairdo='low',col=D(robe='#8f7aa6',skirt='#73608a',trim='#d3b0a0')),
 'ym_he':D(face='lihe',hairdo='top',tie='#8f7a5a',bun=.8,col=D(robe='#7d8694',trim='#666f7d')),
 'ym_tong':D(clean=.80,face='batong',hairdo='top',bun=.7,headk=1.36,col=D(robe='#80664a',trim='#69533b')),
 'ym_mu':D(face='limu',hat='scarf',hatc='#4f6d99',hairdo='low',col=D(robe='#3f4c6e',skirt='#46526e',trim='#334060')),
 'ym_men':D(face='villager_m',hat='wrap',hatc='#4a4038',col=D(robe='#5f5346')),
 'hh_cui':D(hat='cap',col=D(robe='#8b95a5',trim='#717b8c')),
 'hh_jiang':D(hat='wrap',hatc='#85838a',hair='#77736f',beard=(.07,.35,.12),col=D(robe='#8f8a80',trim='#77736a')),
 'bx_cen':D(face='cencan',hairdo='top',pin='#8a6a44',beard=(.12,.12,.03),col=D(robe='#46526b',trim='#262c40')),
 'bx_gen':D(hat='futou',beard=FULL,bush=.018,col=D(robe='#7f2536')),
 'bx_wu':D(smile=.35,hat='futou',col=D(robe='#a5793c')),
 'bx_chen':D(face='mason',hat='wrap',hatc='#6b6455',beard=(.2,.2,.05),col=D(robe='#77705d',trim='#615b4b')),
 'bx_bing':D(tris=20000,face='soldier_rebel',hat='kit'),
 'bx_cook':D(face='laowei',hat='wrap',hatc='#8a7a5c',hair='#a5a29c',beard=SHORT,col=D(robe='#837350',trim='#6b5e41')),
 'hu_shang':D(base='bx_wu',hat='peak',hatc='#d6c8a4',rim='#6e2430',hair='#4a3a2c',beard=(.36,.44,.12),bush=.018,col=D(robe='#7a2f36',trim='#b98f3e')),   # 粟特商人：尖顶毡帽、卷胡子
 'bx_pipa':D(face='huji',hairdo='braids',tie='#8a3c34',col=D(robe='#3f8d8a',skirt='#9a4a40',trim='#7c2f35')),
}
# 今天的人：没有束腰的袍子
_M=lambda **k:D(hairdo='short',**k)
CAST.update({
 'player_m':_M(modern='puffer',puff=.62,col=D(robe='#46586f',trim='#3c4c62',inner='#3d4046',leg='#2f333c',shoe='#3a3632')),
 'player_f':D(hairdo='low',modern='puffer',puff=.62,col=D(robe='#46586f',trim='#3c4c62',inner='#3d4046',leg='#2f333c',shoe='#3a3632')),
 # 小周：主角另一副身形；头发、衣裳都和主角两样（engine/actors.js 的 real 按主角选哪一个）
 'xiaozhou_f':D(face='player_f_work',base='player_f',hairdo='tail',modern='coat',puff=.62,col=D(robe='#a5583f',trim='#8d4a35',inner='#e6e0d4',leg='#3a3f48',shoe='#4a443e')),
 'xiaozhou_m':_M(face='player_m_work',base='player_m',hair='#2c2724',modern='coat',puff=.62,col=D(robe='#a5583f',trim='#8d4a35',inner='#e6e0d4',leg='#3a3f48',shoe='#4a443e')),
 'laogu':_M(smile=.12,modern='coat',puff=.62,hair='#b9b6b1',col=D(robe='#2f3b4e',trim='#28323f',leg='#2c2f36',shoe='#2b2826')),
 'driver':_M(modern='coat',puff=.64,beard=(.02,.3,.2),fat=.12,col=D(robe='#3f4d45',trim='#36423b',inner='#6d6d6b',leg='#2c2f36',shoe='#2b2826')),
 'cornseller':_M(smile=.12,modern='coat',puff=.64,fat=.14,curl=.012,col=D(robe='#672f3a',trim='#d5d3cc',inner='#c9ccd0',leg='#3a3a40',shoe='#2b2826')),
 'tourist_m':D(face='boatman_young',base='tourist_m',hairdo='short',modern='puffer',puff=.62,col=D(robe='#6f8a5a',trim='#5d754b',leg='#4a5568',shoe='#e0dcd2')),
 'tourist_f':D(face='teagirl',base='tourist_f',hairdo='tail',modern='puffer',puff=.62,col=D(robe='#d08558',trim='#b8734a',leg='#3f4552',shoe='#e0dcd2')),
 'kid_now':_M(modern='coat',puff=.66,scale=.68,headk=1.26,col=D(robe='#e0b53a',trim='#c79f30',leg='#3c4a63',shoe='#d5d3cc')),
 'pupil':D(hat='ballcap',hatc='#e2b83c',hairdo='long',modern='coat',puff=.66,scale=.74,headk=1.24,col=D(robe='#35506f',trim='#a93f38',leg='#35506f',shoe='#e0dcd2')),
 'laoru':D(hat='cap',hath=1.1,hair='#d9d7d2',beard=(.44,.26,.05),col=D(robe='#8f8f8f',trim='#7a7a7b')),
})
# 寺里的两位（枫桥）也有画像
CAST['fq_boy']=D(base='monk_boy',hairdo='bald',stubble=.45,headk=1.36,col=D(robe='#87837a',trim='#6b685f'))
CAST['fq_master']=D(base='monk',hairdo='bald',col=D(robe='#6b5d49',trim='#54493a'))
