"""场景道具的立体参考图：一件东西、斜四十五度、白底。python props3d.py"""
import sys
from sheets import *
J.clear()
def p(id,what,w=1024,h=1024,seed=3):
    add('props','p3_'+id,"One single object drawn alone in the middle of a plain empty light-grey background, seen from the front corner at a three-quarter angle and slightly from above, the complete object inside the frame with wide margins, evenly lit, no cast shadow, no people, no ground plane, no scenery, no lettering. "
    f"The object: {what} "
    "Chinese gongbi painting with fine ink outlines and mineral pigments, clear solid form, natural worn materials.",w,h,seed)
p('ox',"a huge weathered natural crag of ochre-brown limestone whose outline happens to look like a standing ox facing right with a man in front leading it; it is raw rock, not a statue: rough vertical cracks, ledges with a little green grass, standing on its own broad rocky pillar.")
p('boat',"an old Tang dynasty wooden river boat of the Yangtze gorges, long and narrow, dark weathered planks with patched repairs, low sides, slightly raised pointed bow with a mooring post, a low arched woven-bamboo awning over the middle, a single long stern oar; empty.",1216,832)
p('stall',"a tiny roadside tea stall: four crooked wooden posts holding a shaggy rice-straw thatched roof, open on all sides, a plank counter with stacked brown pottery bowls, a small clay stove with a black kettle, two big lidded clay jars and a low bench.")
p('stove',"a small round clay charcoal stove, soot-stained, with a black iron kettle sitting on top and a palm-leaf fan leaning on it.")
p('jars',"a cluster of three old brown-glazed pottery wine jars of different sizes, their mouths sealed with mud and red cloth tied with straw rope, one leaning on another.")
p('stump',"a broad old tree stump with a flat cut top showing rings, gnarled roots spreading out, moss and one small green shoot growing from the side.")
dump()
