"""几个一直没有大像的配角：琵琶行吹笛的孩子、推敲的老僧、守桥守城的兵；春望里的石头、白帝城卖苗的孩子。python kids.py > jobs.json"""
from sheets import *
L=[('b',"a Tang dynasty boy aged ten, clearly a boy, thin tanned face, big ears, thick straight eyebrows, bright black eyes, black hair pulled up into one small round topknot on the crown tied with a strip of grey-blue cloth, no fringe, faded grey-blue coarse cross-collar robe",'a little embarrassed and stubborn, mouth closed'),
 ('m',"an old Tang Buddhist monk aged seventy, completely shaved bald head, long drooping white eyebrows, clean-shaven, deep laughter lines, thin wrinkled neck, plain faded brown cross-collar monk robe, no beads",'calm, faintly amused, mouth closed'),
 ('m',"a Tang dynasty foot soldier aged thirty, broad sun-browned square face, short black moustache, a black soft cloth futou cap tied close to the head, dark brick-red robe with a flat round neckline, no armour, no helmet",'tired on night watch, alert, mouth closed')]
heads('face','tri_a_f',L,5);heads('face','tri_b_f',L,8)
K=[('b',"a Tang dynasty boy aged nine in a time of war and hunger, thin hollow cheeks, small pointed chin, large serious dark eyes, a smudge of soot on one cheek, black hair in one small loose topknot tied with a rough hemp string, a few loose strands, patched undyed greyish-brown hemp cross-collar robe",'quiet, holding back tears, mouth closed'),
 ('b',"a sturdy Tang dynasty river boy aged seven, round sun-browned face, snub nose, chubby cheeks, lively narrow eyes, black hair in one small round topknot tied with a green grass-coloured string, short faded olive-green cross-collar jacket",'cheeky and proud, a small closed-mouth grin')]
heads('face','kid_a_f',K,5);heads('face','kid_b_f',K,11)
dump()
