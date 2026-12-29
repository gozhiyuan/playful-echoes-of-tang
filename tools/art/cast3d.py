"""三维人物用的转身图：A 字站姿，左正面、右背面（tools/models3d 拿它做立体）。python cast3d.py [组=turn] """
import sys,os
from sheets import *
import ch6 as c6
J.clear()
PL=c6.PL
G='more' if sys.argv[1:2]==['more'] else 'turn'
def turn(id,who,ref=None,seed=2,mood='Calm face, mouth closed',w=1216,h=1088):
    add(G,'t3_'+id,"Character turnaround model sheet for a 3D sculptor: the same person drawn exactly twice, side by side on one plain background, wide empty space between them, both the same size, complete from the top of the head to the soles of the feet, head and feet level with each other. "
    "Left figure: exact front view, body, face and feet pointing straight at the viewer, perfectly symmetrical. Right figure: exact back view of the same person seen from directly behind, no face visible. "
    "In both figures the person stands upright in a neutral A-pose: both arms stretched straight out and down at forty-five degrees from the body like the letter A, a wide clear gap of background between each arm and the body, empty open hands, fingers straight; both legs straight, feet a little apart, flat on the ground. "+mood+". Nothing held in the hands, nothing slung on the back, no loose ribbons flying. "
    f"The person: {who}. Soft even flat light from the front, no cast shadow, clean clear local colours. {PLAIN} "+STYLE,w,h,seed,[r for r in ref or [] if r[:4]!='out/' or G=='turn' or os.path.exists(r)] or None,1024)
turn('libai_old',WHO['libai_old']+'; wearing a plain faded off-white hemp robe down to the ankles with a washed-out indigo cross collar and wide sleeves, rope belt, a small worn gourd at the waist, old grey closed cloth shoes',[REF+'libai_old.png'],7,'Face in the front view: warm, amused and a little tipsy, a wry closed-mouth smile, soft raised eyebrows, smile lines at the eyes, pale skin with rosy cheeks, longer white beard down to the collarbone')
turn('libai_young',WHO['libai_young']+'; wearing a white hemp travelling robe down to the ankles with a wide indigo cross collar and wide sleeves, dark blue sash, a small brown gourd at the waist, black cloth boots',[REF+'libai_young.png'],2,'Face in the front view: bright, proud, delighted, closed-mouth grin')
turn('boatman',c6.B,['out/bm.png']);turn('boatman_young',c6.BY,['out/by.png'])
for k,d in (('m','a quiet young man aged twenty-eight, an art conservator: slim, gentle attentive face, short neat black hair tied in a tiny topknot under a simple black headcloth'),('f','a quiet young woman aged twenty-eight, an art conservator: slim, gentle attentive face, black hair tied up in a simple high bun under a simple black headcloth')):turn(f'player_{k}_tang',f'{d}, wearing a {PL}',[f'out/p{k}_a.png'])
SK="a plain long wrap skirt of one single colour tied high under the bust with a cord and falling straight to the ankles, the same skirt in front and at the back; over it, in front only, a short plain undyed pale hemp apron without any pattern, border or stripes; the apron does not reach the back, where only its two cords are seen"
turn('tealady',"a Tang dynasty tea-stall keeper, a woman aged twenty-five: slim, upright, direct unsmiling gaze, black hair in a high simple bun with a wooden comb, plain grey-green wrap-over hemp top with long narrow sleeves down to the wrists tucked into "+SK+"; the skirt is faded madder brown; plain cloth shoes")
turn('teagirl',"a Tang dynasty tea-stall girl aged thirteen, half a head shorter than a grown woman: quick, freckled, thick dark eyebrows, cheeky, two looped braids tied with red string, patched yellow-ochre wrap-over hemp top with long narrow sleeves down to the wrists tucked into "+SK+"; the skirt is faded indigo blue and a little too big for her; straw sandals",None,4,'Face in the front view: a lively cheeky closed-mouth grin')
turn('mason',"a stonemason aged forty-five covered in white stone dust: square face, short beard, rolled sleeves, leather apron over a grey-brown wrap-over hemp tunic, grey headcloth, loose trousers, straw sandals",['out/ms.png'])
turn('child',"a village boy aged eight: big round head, round face, two small hair tufts tied with red string, big faded blue wrap-over tunic to the knees, short trousers, bare feet",['out/ch.png'])
turn('soldier_tang',"a Tang dynasty provincial gate soldier aged thirty-five, bored and unshaven, simple leather lamellar vest over a faded red knee-length robe, black felt cap, loose trousers, black boots",['out/gd.png'])
# 其余各章的人：长相衣着照各章定妆图（out/<id>.png）的原话，去掉姿势那几句。art = 名字: (章, 定妆图)
import importlib,io,re
ART={'granny':('ch1','c1_granny'),'woodcutter':('ch1','c1_wood'),'zongshi':('ch1','c1_zong'),'libai_mid':('changan','ca_lb'),'hezhizhang':('changan','ca_hz'),'huji':('changan','ca_hu'),'xiaoman_child':('changan','ca_xc'),'xiaoman_adult':('changan','ca_xa'),'dufu':('changan','ca_dy'),'dufu_old':('changan','ca_do'),
'wangwei':('ch3','c3_ww_a'),'peidi':('ch3','c3_pd'),'monk_boy':('ch3','c3_monk'),'cui':('ch3','c3_cui'),'libai_coat':('ch4','c4_coat'),'cenxun':('ch4','c4_cx'),'yuandanqiu':('ch4','c4_yd'),'wineboy':('ch4','c4_boy'),'liyangbing':('ch7','c7_yb'),'weiba':('ch6b','w8_wei'),'weiba_young':('ch6b','w8_weiy'),'xiaozhou':('ch08','c8_xz')}
def who(mod,id):
    keep=list(J);J.clear();a,o,sys.argv,sys.stdout=sys.argv,sys.stdout,['x'],io.StringIO();sys.modules.pop(mod,None)
    try:importlib.import_module(mod)
    finally:sys.argv,sys.stdout=a,o
    t=[o['prompt'] for o in J if o['id']==id];J.clear();J.extend(keep)
    x=t[0].split('The person: ',1)[1];return re.sub(r', (?:a carrying frame|a small travelling bundle|a short knife|a counting string)[^,;]*','',re.split(r'\. (?:Left|First|Column|In the left)',x)[0])
NOW="present-day, "
if sys.argv[1:2]==['more']:
    J.clear()
    for k,(m,i) in ART.items():turn(k,who(m,i),[f'out/{i}.png'])
    turn('w8_dalang',"a Tang dynasty farm youth aged eighteen: tall, big-boned and bashful, square honest face, first down on the upper lip, topknot tied with cloth, short faded brown hemp wrap-over tunic to the knees, loose trousers, straw sandals",['out/w8_kids.png'])
    turn('w8_ajiu',"a Tang dynasty farm girl aged thirteen: round chin, calm watchful eyes, hair in two low coils tied with green cord, a patched pale green narrow-sleeved hemp jacket tucked into a long skirt tied high on the chest, straw sandals",['out/w8_kids.png'])
    turn('w8_douzi',"a Tang dynasty farm boy aged five: very round head shaved but for one tuft in front, round cheeks, a big hand-me-down undyed hemp wrap-over tunic to the shins, bare feet",['out/w8_kids.png'])
    turn('laogu',NOW+"a Chinese cemetery groundskeeper aged sixty-two: lean, sun-browned, short grey hair, deep smile lines, a dark blue padded cotton work coat, grey trousers, black cotton shoes",['out/c7_four.png'])
    turn('driver',NOW+"a Chinese long-distance lorry driver aged forty-two: heavy shoulders, tired kind square face, stubble, crew cut, an open dark green work jacket over a grey sweater, jeans, brown boots",['out/c7_four.png'])
    turn('pupil',NOW+"a Chinese primary school pupil aged eight: small, round face, gap between the front teeth, a yellow school cap, red neckerchief, blue and white tracksuit, white trainers",['out/c7_four.png'])
    turn('boqin_adult',"Li Boqin, the poet's son aged thirty: broad plain face, long eyes like his father's, quiet and awkward, short beard, topknot, patched grey hemp wrap-over tunic to the knees, loose trousers, straw sandals",['out/c7_four.png'])
    turn('player_m',NOW+"a quiet young Chinese man aged twenty-eight, a book conservator: slim, gentle attentive face, short neat black hair, a plain mid-blue quilted down jacket with a metal front zip and no hood, dark trousers, plain dark shoes",['out/pj_m.png'])
    turn('player_f',NOW+"a quiet young Chinese woman aged twenty-eight, a book conservator: slim, gentle attentive face, black hair pinned up in a loose low bun, a plain mid-blue quilted down jacket with a metal front zip and no hood, dark trousers, plain dark shoes",['out/pj_f.png'])
dump()
