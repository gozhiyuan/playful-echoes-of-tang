"""说话却一直没有大像的人，每人只要平常的一张；小周补两张。python more.py face"""
from sheets import *
CAP="a black gauze futou cap, close-fitting and soft, no brim at all, two soft ribbons hanging behind"
KNOT=lambda c:f"a plain {c} cloth headwrap tied tightly round the head"
# 石生照人物表：卖胡饼的，断了半截眉毛
heads('face','mo_a_f',[
 ('m','a Tang palace envoy aged thirty-five, smooth well-fed oval face, thin arched brows, half-lowered eyes, neat thin black moustache, '+CAP+', dark brick-red robe with a flat round neckline','polite, a little haughty, mouth closed'),
 ('b','a Tang stable boy aged ten, thin sun-browned face, big ears, bright round eyes, chapped cheeks, '+KNOT('faded brown')+', ochre-yellow coarse cross-collar robe','shy and attentive, mouth closed'),
 ('m','a young Tang sesame-bread baker aged twenty-six, clearly a man, square honest face, strong jaw, thick eyebrows, one of the eyebrows cut short to half its length by an old scar, completely clean-shaven, black hair in a plain topknot, no cap, grey-brown robe with a flat round neckline','sincere, listening, mouth closed'),
 ('m','a Tang old farmer aged sixty, broad kind weathered wrinkled face, short white stubble beard and white moustache, '+KNOT('grey-green')+', grey-green coarse cross-collar robe','warm and simple, a small kind smile, mouth closed')],3)
heads('face','mo_b_f',[
 ('m','a Tang copyist scholar aged forty, very lean long pale face, hollow cheeks, tired narrow eyes, thin black moustache and thin chin beard, one small smudge of black ink on his cheek, '+CAP+', blue-grey robe with a flat round neckline','absorbed, slightly puzzled, mouth closed'),
 ('m','a Tang gatekeeper aged fifty-five, heavy square face, bags under the eyes, deep lines beside the mouth, short grizzled beard, '+KNOT('black')+', dark brown coarse cross-collar robe','impatient, one eyebrow raised, mouth closed')],4)
# 胡商：要正面，五官看得清
HUS="a Sogdian caravan merchant from Samarkand aged forty-two"  # 脸照 out/hu_ref.png（先出一张只求脸像的），衣帽另说；光写翻领会画成风衣加汗衫
heads('face','mo_hu_f',[('m',HUS+", the man in the reference picture with exactly the same face, same big hooked nose, same deep-set eyes, same curly brown hair and full curly beard, but dressed anew in medieval Central Asian clothes: on his head a tall soft pointed cap of plain cream felt, a close-fitting cone with no brim at all, its lower edge a flat turned-up band of dark red cloth hugging the forehead; on his body a close-fitting madder-red silk kaftan woven with small round pearl medallions, the right front edge folded over the left, both front edges turned back at the neck into two flat pointed lapels of ochre-yellow brocade, the bare throat showing between them. No shirt, no buttons, no buttonholes, no pockets, no hat brim",'shrewd and good-humoured, mouth closed, looking straight at us')],5,'The Silk Road in the eighth century; nothing modern anywhere')
# 小周：跟已有的 sad / surprise 是同一个人
XZ='the young woman in the reference picture, exactly the same face, same short black bob with a fringe, same thin round glasses whose thin arms run straight back to the ear, same orange-red down jacket with a pale grey fleece collar, same brown checked scarf'
heads('face','mo_xz_f',[('f',XZ,'calm and friendly, listening, mouth closed, dry cheeks'),('f','the same young woman again, '+XZ,'a warm smile with closed lips, eyes slightly narrowed, dry cheeks')],3,'present-day China, the year 2024')
# 床前那一片白：矮榻，不是带枕头的西式床；光放在画面当中偏上，底下留给对话框
MOON="Quiet interior of a small room in Tang dynasty China at night, seen straight on from a little above the floor. In the upper half of the picture, against an earthen wall, a long low wooden sitting couch only knee-high, with no headboard and no posts, a thin straw mat and a thrown-back plain indigo quilt on it, nobody there; behind it a small window with plain vertical wooden bars. Exactly in the middle of the picture, on the packed-earth floor in front of the couch, lies one bright white patch of moonlight striped by the shadows of the bars, shining like fresh frost. The whole bottom third of the picture is empty dark floor. No western bed, no pillow, no glass."
for n in(11,12,13):cg('c7_moon%d'%n,MOON,n)
for o in J:
    if o['id']=='mo_hu_f':o.update(ref=['out/hu_ref.png'],refw=512);o['prompt']=o['prompt'].replace('turned three-quarters towards the left','facing us almost straight on, both eyes and both cheeks fully visible, nothing covering the face')
    if o['id']=='mo_xz_f':o.update(ref=['out/c8_xz_f.png'],refw=640)
if __name__=='__main__':dump()
