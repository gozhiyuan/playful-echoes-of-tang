"""三篇最早的外传（推敲、江雪、夜雨寄北）补大像，换掉早期那套画。python old3.py face"""
from sheets import *
JD="Jia Dao, a Tang dynasty man aged about thirty-three, once a monk, now a poor scholar: gaunt long face, hollow cheeks, very large absent-minded dark eyes with shadows under them, thick straight brows, short thin moustache and a small sparse chin beard, black hair not very long, tucked under a soft plain grey-black futou cloth cap tied at the back and sitting slightly crooked; wearing a patched faded grey cross-collar robe"
faces('face','x_jd_f',JD,['lost in thought, staring at nothing, lips slightly parted as if murmuring a line','startled awake, eyes wide, brows high','a shy small smile, eyes lowered'],3)
faces('face','x_jd2_f',JD,['very serious, brows knitted, stubborn','sad, looking down, mouth closed','laughing out loud, surprised at himself'],3,['out/x_jd_f.png'])
LZ="Liu Zongyuan, a Tang dynasty exiled official aged about thirty-four: refined narrow pale face, tired deep-set calm eyes, fine straight brows, thin black moustache and a narrow black chin beard, black hair in a topknot; wearing a wide conical bamboo rain hat with a little snow lying on it and a rough brown straw rain cape over a dark blue cross-collar robe"
faces('face','x_lz_f',LZ,['still and silent, looking at the water below him','a faint smile at one corner of the mouth','surprised, looking up, eyebrows raised'],5)
LS="Li Shangyin, a Tang dynasty secretary aged about forty: slender gentle oval face, melancholy long eyes, soft arched brows, neat thin black moustache and one small pointed black chin beard, black hair in a topknot tied with a pale cloth band; wearing a robe with a wide flat V-shaped cross collar of dark indigo cloth and a white inner collar showing inside it, the robe itself solid medium slate-blue"
faces('face','x_ls_f',LS,['quiet, listening to the rain, looking aside','a slight self-mocking smile','sad, eyes lowered'],4)
if __name__=='__main__':dump()
