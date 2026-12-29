"""后半部（第五章到尾声）还缺的大像和特写。python late.py [face|cg]；单取几张走 job1.py：python job1.py late face 目录 w8_wei3_f,…
两组都按“少了最可惜”从前往后排，机器不够就从头出到哪儿算哪儿。大像每人三副，三副是照剧本里真说的话挑的。
特写的词多半本来就在各章脚本里（changan、ch6b、ch7、ch08），这里只排队，跟现在的剧本对不上的几句改过来；id 不变，各章的 map 照样认。
卫八娘子不画：剧本从头到尾只给她声音（“女人的声音”“帘子那头”），不让她露面。
人物的长相衣着照 cast3d.py 的转身图；转身图（out/t3_<人>.png）若先出了，job1.py 会自己带上做参照。"""
import sys,io,contextlib,importlib
ARGS=sys.argv[:]
import sheets
from sheets import *
P={}
sys.argv=['x']
for m in ('changan','ch6b','ch7','ch08'):
    J.clear()
    with contextlib.redirect_stdout(io.StringIO()):importlib.import_module(m)
    P.update({o['id']:dict(o) for o in J if o['id'][:3] in ('c5_','w8_','c7_','c8_')})
J.clear();sys.argv=ARGS

# —— 大像 ——
W8="Wei the Eighth, a Tang dynasty country scholar aged fifty: sturdy, broad round weathered face, big ears, laughing wrinkles, untidy grey hair in a small topknot, short grizzled beard; wearing an old faded brown hemp robe with a plain round neckline"
XZ="Xiaozhou, a present-day Chinese office colleague aged twenty-nine: friendly open round face, short neat black hair with a fringe, thick straight eyebrows; wearing a big puffy orange-red down jacket with a pale grey fleece collar and a brown striped scarf"
BQ="Li Boqin, the poet Li Bai's son, a Tang dynasty countryman aged thirty: broad plain sun-browned face, long narrow eyes like his father's, quiet and awkward, short black beard, black hair in a topknot tied with cloth; wearing a patched grey hemp robe with a wide flat V-shaped cross collar"
AJ="a Tang dynasty farm girl aged thirteen: round chin, straight brows, calm watchful critical eyes, black hair in two low coils tied with green cord, a smear of wood ash on one cheek; wearing a patched pale green hemp top with a cross collar"
DL="a Tang dynasty farm youth who says he is eighteen and is really sixteen: big-boned and bashful, square honest face with big ears, the first soft down on his upper lip, a splash of mud on his cheek, black topknot tied with cloth; wearing a faded brown hemp tunic with a cross collar"
DZ="a Tang dynasty farm boy aged five: very round head shaved but for one tuft of black hair in front, round red cheeks, wide curious eyes; wearing a big hand-me-down undyed hemp tunic whose cross collar slips off one shoulder"
LG="a present-day Chinese cemetery groundskeeper aged sixty-two: lean, sun-browned, short grey crew cut, deep smile lines, calm eyes; wearing a dark blue padded cotton work coat with its collar turned up"
DR="a present-day Chinese long-distance lorry driver aged forty-two: heavy shoulders, tired kind square face, stubble, black crew cut, shadows under the eyes; wearing an open dark green work jacket over a grey sweater"
WY="Wei the Eighth as a young man of nineteen, a Tang dynasty countryman: sturdy, broad round smooth face, big ears, thick black hair in a messy topknot, no beard at all; wearing a new brown hemp robe with a plain round neckline, a smear of mud on his chin"
MS="a Tang dynasty stonemason aged forty-five covered in white stone dust: square face, heavy brows whitened with dust, short beard, a grey headcloth; wearing a grey-brown hemp tunic with a cross collar"
PU="a present-day Chinese primary school pupil aged eight: small round face, a gap between the front teeth, bright serious eyes; wearing a yellow school cap, a red neckerchief and a blue and white tracksuit top"
for id,who,ex,ref in (
 ('w8_wei3_f',W8,['astonished and moved, looking very closely at someone he cannot believe is there','laughing aloud with all his wrinkles, eyes shut','quiet, eyes lowered, still trying to smile'],['out/w8_wei.png']),
 ('c8_xz_f',XZ,['cheerful and curious, about to ask a question','startled, eyes wide, lips parted','very quiet, eyes lowered and wet, holding back tears'],['out/c8_xz.png']),
 ('c7_bq_f',BQ,['quiet, sitting very straight, attentive','laughing in spite of himself like a boy','eyes lowered, an old hurt he no longer blames anyone for'],None),
 ('w8_aj_f',AJ,['critical, one eyebrow a little raised','a small proud smile she tries to hide','thoughtful and a little sad, looking aside'],None),
 ('w8_dl_f',DL,['bashful, standing very straight','a shy proud grin','frightened and ashamed, eyes lowered'],None),
 ('w8_dz_f',DZ,['curious, mouth a little open','laughing with small milk teeth','astonished, eyes perfectly round'],None),
 ('c7_lg_f',LG,['calm, unhurried, looking straight at you','a warm slow smile that wrinkles his whole face','stern, giving a short quiet warning'],None),
 ('c7_dr_f',DR,['tired, polite, a little embarrassed','laughing at himself, eyes crinkled','grief kept in, eyes red, looking down'],None),
 ('w8_wy_f',WY,['bright, eager, sure of everything','laughing aloud with his head thrown back','stubborn and serious, chin up, in the middle of an argument'],['out/w8_weiy.png']),
 ('c6_ms_f',MS,['patient, looking down at a piece of work','a dry crooked half smile','shouting a warning, brows knitted'],None),
 ('c7_pu_f',PU,['asking a very serious question','grinning, showing the gap in the teeth','staring upwards in amazement'],None)):
    faces('face',id,who,ex,2,ref)

# —— 特写 ——（没有它：剧情照走，画面停在三维镜头上）
def fix(id,*ab):
    p=P[id]['prompt']
    for a,b in ab:
        assert a in p,(id,a);p=p.replace(a,b)
    P[id]['prompt']=p
fix('c7_light',("the edge of a quilt and an old man's thin hand hanging down, almost touching the light","the quilt on the couch is thrown back and the couch is empty, nobody is in the room; at the lower edge the fingertips of a kneeling person reach out to touch the white light, thinking it is snow"))
fix('c7_cup',("moonlight pooling inside it like water;","moonlight pooling inside it like water; at the edge of the picture a small black cat sits looking at the river;"))
fix('w8_lamp_cg',("with a gaunt face and greying beard outside","with a gaunt face, white hair and a thin white beard outside"),("the lamp lights their grey hair first","the lamp lights their hair first, one head grey and one head white"))
fix('w8_door',("a thin man in a borrowed patched brown robe leading a thin horse has stopped on the muddy road","a thin white-haired man in a borrowed robe patched at the elbows, a small cloth bundle on his back and a bunch of green chives in one hand, walking alone, has stopped on the muddy road"))
fix('w8_table',("two grey-haired friends leaning towards each other","two old friends leaning towards each other, their hair lost in the steam so that nobody can tell what colour it is"))
fix('c5_burn',("many sheets of handwritten paper burning in a clay basin with a tall bright flame, a hand letting go of one more sheet whose edge is already glowing","one thin stack of handwritten sheets burning in a clay basin with a tall bright flame, a thin old hand just letting go of the last sheet whose edge is already glowing"))
fix('c8_hu',("it stands on a wooden shelf beside a soft brush, snow light behind","it stands on a wooden window sill beside a soft brush and two small loose shards, snow-covered roofs of a present-day Chinese city and pale gold morning light behind the glass"))
fix('c8_moon',("over snow-covered city roofs","over the snow-covered roofs of a present-day Chinese city"))
CG=['c7_xun',     # 荀媪跪着递饭：李白在讲，画面里别处都看不到
 'c5_burn',       # 烧诗
 'w8_lamp_cg',    # 隔着一盏灯，你看我，我看你
 'c7_light',      # 床前白了一片
 'c7_table',      # 白纸上的长桌
 'w8_dream_cg',   # 月光照在他脸上，亮得看不清
 'c8_moon',       # 把酒问月读完以后那扇窗
 'c5_gate',       # 雾里回了一次头
 'c5_pin',        # 簪子滑下来
 'c7_cup',        # 石头上的盏，用三回
 'c5_wait',       # 小满趴在摊子上睡着了
 'w8_door',       # 走二十步一回头
 'c5_liu',        # 地窖里的柳枝
 'c5_spring',     # 春望之前那一枝
 'c5_read',       # 十七封信
 'c8_hu',         # 长沙窑的壶（藏诗，走到的人少）
 'c7_offer',      # 墓前一排酒瓶
 'c5_street',     # 草长过了腰（三维里看得见）
 'c7_bing',       # 雪地上的“冰”（三维里看得见）
 'c5_knife',      # 手里的刀（三维里看得见）
 'w8_table']      # 一桌热气（三维里看得见）
if len(sys.argv)<2 or 'cg' in sys.argv[1:]:
    for i in CG:J.append(P[i])
if __name__=='__main__':dump()
