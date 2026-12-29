"""特写的画风分五种地方写。以前一律套“青绿山水”，结果屋里、长安街上、碗后面都长出山来。
LAND 山水（不用列） ROOM 屋里 TOWN 街巷院子 NEAR 近看一件东西 WOOD 林子。job1.py 出特写时套用；没列的照旧是山水。"""
import re
INK="Classical Chinese ink and mineral pigment painting on silk, soft washes of malachite green, azurite blue and warm ochre, very soft faint lines, matte, exquisite detail."
END="Everything belongs to eighth-century Tang China. Full-bleed picture, no lettering, no border, no seal."
S=dict(
 ROOM=INK+" A complete interior: walls, floor and ceiling fill the whole picture edge to edge, no mountains, no landscape. "+END,
 TOWN=INK+" Flat city ground: packed earth street, long plain plaster walls and low grey tiled roofs, plain open sky above the roofs, no mountains, no cliffs, no rocks. "+END,
 NEAR=INK+" A close view that fills the frame; whatever lies behind is only a soft blurred wash of one colour, no mountains, no landscape, no buildings. "+END,
 WOOD=INK+" Deep inside a forest, trunks, moss and leaves fill the picture to every edge, no mountains, no cliffs, no buildings. "+END)
KIND={}
for k,v in dict(
 ROOM='c7_xun c7_light c1_third c5_burn c5_liu c5_read c4_night c7_table w8_table c2_huabi w8_dream_cg x_xt_ma',
 TOWN='c2_lamps c2_ruin c2_dufu c2_wall c2_bye c5_gate c5_wait c5_street c2_three c7_bing x_xt_ying w8_lamp_cg w8_door',
 NEAR='c2_word c5_pin c7_cup c2_turtle c4_hair c4_cup c4_crack c5_knife c3_cup c3_zhuyu c5_spring c1_wall',
 WOOD='c3_moss c3_seat c3_zhuli c3_deer').items():
    for i in v.split():KIND[i]=k
# 出过废图的，画面重新讲：一张只讲一件事
SAY=dict(
 c7_light="Night inside a small bare dark bedroom with plain plaster walls, nobody there. Seen from low down near the floor: moonlight comes through a white paper window and lies on the dark wooden floor in one large pale rectangle, white like a thin layer of frost, the brightest thing in the picture. Behind it in the shadow a low wooden couch with a thin quilt thrown back. Empty, silent, cold blue light, no fire, no flame.",
 c7_xun="Night inside a poor dark farmhouse. Exactly one person in the picture: an old peasant woman aged about seventy, white hair in a small bun, patched dull brown robe, kneels on the earthen floor in the middle and holds out one plain white dish heaped with black wild rice in both cracked hands, offering it towards us. Moonlight through an open door falls exactly on the white dish, which shines; the room round her is dark. Nobody else, no fire, no candle.",
 c2_word="Very close view at night on one small round lantern of blank white paper glowing from inside, lying on a dark wooden table. The small chubby hand and dark blue sleeve of a little girl grips one single writing brush in her fist, its black wet tip just touching the white paper, the first short black brush stroke beside it. Only this one child's hand and this one brush, no faces, no other people.",
 c2_lamps="Lantern Festival night in the main street of the Tang capital Chang'an, seen from inside the crowd: close to us the dark backs of people's heads and shoulders, men in black cloth futou caps, women with high coiled buns and flowers; above their heads hundreds of round red and gold paper lanterns; at the end of the street an enormous wooden lantern tower twenty storeys high, hung with thousands of lights, blazing gold against a black night sky, a small pale full moon above it.",
 c2_ruin="Grey silent daylight in the main street of a ruined city, completely empty, nobody there: tall green grass and weeds have grown waist-high through the broken paving from wall to wall; the walls are cracked and scorched; at the end of the street stands the black burnt skeleton of an enormous timber lantern tower with a few crows on its beams. Close to us in the grass lies one bare broken bamboo hoop, all that is left of a paper lantern.",
 c5_burn="Night inside a dark earthen cellar with bare clay walls: on the ground one shallow clay basin with a small bright fire of burning paper; a thin old hand in a torn brown sleeve reaches in from the right and has just let go of one curling sheet of paper whose edge glows. In the dark behind, only faintly lit, four thin small children lie asleep huddled together under one straw mat. No box, no furniture.",
 w8_lamp_cg="Night, light rain. Two old friends stand face to face, very close, at the open wooden gate of a poor farmhouse and stare at each other in silence. On the left, outside in the rain, a thin gaunt man with white hair and a thin white beard in a patched long brown robe; on the right, inside the gate, a sturdy farmer with grey hair and a short grey beard in a long dull blue robe, holding up between their two faces one small clay oil lamp, a flat open dish with a tiny flame. The lamp lights only the two faces; everything round them is dark. Both robes reach down to the ankles.",
 x_xt_ma="Late golden light, seen from inside a high wooden tower through one wide open window without any glass or shutters: at the left edge, close to us, the back and shoulder of an old Tang woman with silver hair in a low bun and a plain dark plum robe, her head bent as if she were listening rather than looking. Far below on the flat plain the wooden gate of a walled horse yard stands open and a long stream of about thirty small unsaddled horses, brown, black and white, runs away along a grass road towards a low blue line of hills. No other people.",
 x_xt_ying="Sunset in a yard. A rope is stretched across the whole picture and six large sheets of blank handmade paper hang from it side by side, edge to edge like a wide screen, glowing orange with the low sun behind them. On the glowing paper, like a shadow play, only flat dark grey shadows: the shadow of a horse with its long neck stretched up, and the shadow of a person standing beside it holding a big round basket in front of the horse's neck. The horse and the person themselves are hidden behind the paper. In the gap under the sheets, above the ground, four thin horse legs and two human feet in cloth shoes can be seen. Nobody in front of the paper.")
NOREF={'c7_xun','c2_word','c2_ruin','c2_lamps','c5_burn','x_xt_ma','x_xt_ying'}  # 不露正脸，带参照反而多画人
CUT=re.compile(r"Classical Chinese Tang dynasty blue-green.*?no lettering anywhere\.",re.S)
def place(o):
    i=o['id'];p=o['prompt'];k=KIND.get(i)
    m=CUT.search(p)
    if not m:return False
    d=SAY.get(i) or p[:m.start()].strip()
    o['prompt']=d+' '+(S[k] if k else m.group(0))+(p[m.end():] if i not in SAY else '')
    return k
