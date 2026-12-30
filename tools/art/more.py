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
heads('face','mo_hu_f',[('m',"an Iranian caravan merchant from Samarkand aged forty-two, a West Asian face, not East Asian: a big high-bridged hooked aquiline nose, very deep-set large light-brown eyes with heavy double eyelids under a strong brow ridge, long face, bushy dark-brown eyebrows, olive sunburnt skin, thick curly dark-brown full beard covering both cheeks and jaw, cut short, and a curled moustache; a tall pointed cone-shaped hat of soft beige felt with a narrow turned-up brim, curly brown hair at the temples; a camel-brown woollen riding coat open at the throat, whose two large triangular lapels are folded back outwards to the left and the right showing their teal patterned silk lining, over a plain round-necked cream undershirt",'shrewd and good-humoured, mouth closed, looking straight at us')],5,'The Silk Road in the eighth century; nothing modern anywhere')
# 小周：跟已有的 sad / surprise 是同一个人
XZ='the young woman in the reference picture, exactly the same face, same short black bob with a fringe, same thin round glasses whose thin arms run straight back to the ear, same orange-red down jacket with a pale grey fleece collar, same brown checked scarf'
heads('face','mo_xz_f',[('f',XZ,'calm and friendly, listening, mouth closed, dry cheeks'),('f','the same young woman again, '+XZ,'a warm smile with closed lips, eyes slightly narrowed, dry cheeks')],3,'present-day China, the year 2024')
for o in J:
    if o['id']=='mo_hu_f':o['prompt']=o['prompt'].replace('turned three-quarters towards the left','facing us almost straight on, both eyes and both cheeks fully visible, nothing covering the face')
    if o['id']=='mo_xz_f':o.update(ref=['out/c8_xz_f.png'],refw=640)
if __name__=='__main__':dump()
