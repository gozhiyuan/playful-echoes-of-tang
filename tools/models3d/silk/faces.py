"""出正面脸的任务单：python faces.py <输出目录> [已有图目录]。照定稿画像，只换角度；男女老少分开写词（一提胡子，姑娘也会长胡茬）。
产物交给 tools/art/gen.py 画，再由 forge.py 贴到脸上。"""
import json,sys,glob
from pathlib import Path
R=Path(__file__).resolve().parents[3];F=R/'public/assets/art/face'
WOMEN='pipanu shiyi cui granny huji limu xuetao teagirl tealady xiaoman_adult qt_niangzi qt_shuang w8_ajiu zongshi player_f player_f_tang player_f_work cornseller'.split()
GIRLS='xiaoman_child pingyang pupil boqin wineboy'.split();BOYS='monk_boy fq_boy batong kid_now w8_douzi'.split()
CLEAN='cuihu cuihu_new lihe libai_young player_m player_m_tang player_m_work qboy boatman_young w8_dalang laogu weiba_young fq_master'.split()
ORDER='pipanu dufu libai_young libai_mid libai_old dufu_old player_m_tang player_f_tang boatman teagirl tealady hezhizhang wangwei peidi qt_chl qt_gao qt_shuang qt_bing qt_zhang cui cuihu shiyi laowei baijuyi pp_ke pp_shan hh_cui hh_jiang lihe limu batong xuetao lideyu niuyuhou qboy cencan bx_gen bx_wu hanyu jiadao liuzongyuan_suoli lishangyin zhangji weiba weiba_young w8_ajiu w8_dalang w8_douzi xiaoman_adult xiaoman_child huji granny'.split()
def prompt(k):
    who='elderly woman' if k in('cui','granny','xuetao') else 'woman' if k in WOMEN else 'little girl' if k in GIRLS else 'little boy' if k in BOYS else 'man'
    skin='smooth face, no facial hair' if k in WOMEN+GIRLS+BOYS else 'clean-shaven' if k in CLEAN else 'same moustache and beard'
    return f"Redraw this same {who} as a strict passport-style front view: the head faces the viewer straight on, perfectly level and symmetrical, both ears equally visible, eyes open looking straight ahead, calm neutral expression, lips closed. Same {who}, same age, same face shape, same eyebrows, same eyes, same nose, {skin}, same hair colour, same hairstyle or same hat, warm natural skin tone. Close-up of the head and neck only, the face fills the frame, centered. Fine ink outline and soft watercolour portrait style, even flat lighting, no shadows on the face, plain cream background, no text."
if __name__=='__main__':
    out=Path(sys.argv[1]);raw=Path(sys.argv[2]) if len(sys.argv)>2 else None;ids=sorted(p.name[:-12] for p in F.glob('*_normal.webp'));L=[k for k in ORDER if k in ids]+[k for k in ids if k not in ORDER];L=[k for k in L if not(raw and (raw/f'front_{k}.png').exists())]
    for i in range(0,len(L),10):json.dump([dict(id='front_'+k,prompt=prompt(k),w=512,h=512,seed=3,steps=4,ref=[str(F/f'{k}_normal.webp')],refw=512) for k in L[i:i+10]],open(out/f'b{i//10}.json','w'),ensure_ascii=False)
    print(len(L),'张')
