"""三维人物用的转身图：A 字站姿，左正面、右背面（tools/models3d 拿它做立体）。python cast3d.py [组=turn] """
import sys
from sheets import *
import ch6 as c6
J.clear()
PL=c6.PL
def turn(id,who,ref=None,seed=2,mood='Calm face, mouth closed',w=1216,h=1088):
    add('turn','t3_'+id,"Character turnaround model sheet for a 3D sculptor: the same person drawn exactly twice, side by side on one plain background, wide empty space between them, both the same size, complete from the top of the head to the soles of the feet, head and feet level with each other. "
    "Left figure: exact front view, body, face and feet pointing straight at the viewer, perfectly symmetrical. Right figure: exact back view of the same person seen from directly behind, no face visible. "
    "In both figures the person stands upright in a neutral A-pose: both arms stretched straight out and down at forty-five degrees from the body like the letter A, a wide clear gap of background between each arm and the body, empty open hands, fingers straight; both legs straight, feet a little apart, flat on the ground. "+mood+". Nothing held in the hands, nothing slung on the back, no loose ribbons flying. "
    f"The person: {who}. Soft even flat light from the front, no cast shadow, clean clear local colours. {PLAIN} "+STYLE,w,h,seed,ref,1024)
turn('libai_old',WHO['libai_old']+'; wearing a plain faded off-white hemp robe down to the ankles with a washed-out indigo cross collar and wide sleeves, rope belt, a small worn gourd at the waist, old grey closed cloth shoes',[REF+'libai_old.png'],7,'Face in the front view: warm, amused and a little tipsy, a wry closed-mouth smile, soft raised eyebrows, smile lines at the eyes, pale skin with rosy cheeks, longer white beard down to the collarbone')
turn('libai_young',WHO['libai_young']+'; wearing a white hemp travelling robe down to the ankles with a wide indigo cross collar and wide sleeves, dark blue sash, a small brown gourd at the waist, black cloth boots',[REF+'libai_young.png'],2,'Face in the front view: bright, proud, delighted, closed-mouth grin')
turn('boatman',c6.B,['out/bm.png']);turn('boatman_young',c6.BY,['out/by.png'])
for k,d in (('m','a quiet young man aged twenty-eight, an art conservator: slim, gentle attentive face, short neat black hair tied in a tiny topknot under a simple black headcloth'),('f','a quiet young woman aged twenty-eight, an art conservator: slim, gentle attentive face, black hair tied up in a simple high bun under a simple black headcloth')):turn(f'player_{k}_tang',f'{d}, wearing a {PL}',[f'out/p{k}_a.png'])
turn('tealady',"a tea-stall keeper, a woman aged twenty-five: slim, upright, direct unsmiling gaze, black hair in a simple low bun with a wooden comb, plain grey-green narrow-sleeved wrap-over hemp top tucked into a long skirt tied high under the bust, "+c6.APR,['out/tl.png'])
turn('teagirl',"a tea-stall girl aged fifteen: quick, freckled, thick dark eyebrows, two looped braids tied with red string, patched yellow-ochre narrow-sleeved wrap-over hemp top tucked into a long skirt, "+c6.APR+", faded and too big for her",['out/tg.png'])
turn('mason',"a stonemason aged forty-five covered in white stone dust: square face, short beard, rolled sleeves, leather apron over a grey-brown wrap-over hemp tunic, grey headcloth, loose trousers, straw sandals",['out/ms.png'])
turn('child',"a village boy aged eight: big round head, round face, two small hair tufts tied with red string, big faded blue wrap-over tunic to the knees, short trousers, bare feet",['out/ch.png'])
turn('soldier_tang',"a Tang dynasty provincial gate soldier aged thirty-five, bored and unshaven, simple leather lamellar vest over a faded red knee-length robe, black felt cap, loose trousers, black boots",['out/gd.png'])
dump()
