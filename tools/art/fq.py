"""《枫桥夜泊》出图。python fq.py [组名…]。756 秋夜，运河上。"""
from sheets import *
ZJ="Zhang Ji, a Tang dynasty scholar aged about thirty-four who has not slept for days: thin oval face, tired heavy eyelids with faint shadows under the eyes, straight brows, thin moustache and a small neat chin beard, black hair in a topknot wrapped in a plain black futou cloth coming slightly loose; wearing a plain faded indigo-grey cross-collar scholar's robe with a wrinkled collar"
BY="a sleepy Tang dynasty boy novice monk aged nine: shaved round head with a bluish shadow, round cheeks, heavy eyelids, one ear bigger than the other, a small gap in his front teeth; wearing an oversized patched grey-brown novice robe with sleeves too long"
MS="a deaf old Tang dynasty abbot aged eighty: shaved head with age spots, very long white eyebrows, big long ears, deep kind wrinkles, no beard; wearing a faded dark ochre monk's robe"
faces('face','fq_zj_f',ZJ,['wide awake at midnight, listening, polite and weary','amused in spite of himself, a crooked tired smile','eyes lowered, homesick'],2)
faces('face','fq_by_f',BY,['blinking awake, mouth a little open','grinning, proud of his counting','ashamed and sleepy, eyes almost shut'],2)
faces('face','fq_ms_f',MS,['calm, hearing nothing, looking straight at you','laughing silently','eyes closed, one hand feeling a vibration'],2)
# 苏州运河边是平地：把山水底子里的大山换掉
FLAT=LAND.replace('long folded mountain ridges with angular layered cliff faces like a Northern Song handscroll','low flat Jiangnan waterside country, level canal banks, reed beds and bare trees, wide water, no mountains at all, no cliffs, no big rocks')
def cg(id,desc,seed=7,ref=None):add('cg',id,desc+' '+FLAT,1216,688,seed,ref)
cg('x_fq_boat',"Deep night on a wide still canal between flat banks, close view on the bow of a low wooden Tang river boat with an arched cabin roof of woven bamboo mats: under the arched mat roof travellers sleep leaning on cloth bundles, and only "+ZJ+" sits awake at the edge beside one small oil lamp, his head turned towards the dark water; bare trees and frost mist on the banks, two or three tiny fishing lights, very far away across the flat land the small black silhouette of one temple hall roof; huge dark quiet sky, a small moon almost touching the horizon.",21,['out/fq_zj_f.png'])
cg('x_fq_bell',"Midnight in an open timber bell pavilion of a Tang temple: a huge old bronze bell with cast lines hangs from thick beams, beside it "+BY+" is asleep standing against a pillar, while a slim traveller in a plain blue-green Tang robe seen from behind holds the rope of a hanging log ready to strike; white frost on the stone floor, moonlight from the side, dark canal and one tiny lamp far below.",7,['out/fq_by_f.png'])
if __name__=='__main__':dump()
