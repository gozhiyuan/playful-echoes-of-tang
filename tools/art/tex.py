"""三维用的手绘质地（可拼接，tools/art/tile.py 接缝）。python tex.py [组=tex]"""
from sheets import *
T="Hand-painted flat surface texture filling the entire square frame edge to edge, seen straight on, evenly lit, uniform scale and density everywhere, no focal point, no objects, no horizon, no sky, no shadows of other things, no border, no lettering. Chinese gongbi mineral-pigment painting on silk: translucent washes, delicate hair-thin brush texture strokes, matte, soft. "
def t(id,p,s=1):add('tex','tx_'+id,T+p,1024,1024,s)
t('cliff',"Surface of a tall river-gorge limestone cliff: long broken vertical axe-cut texture strokes (cun strokes) and cracks, thin ledges, warm ochre-brown and grey stone with washes of malachite green settling on small ledges and a few tiny dry grasses.")
t('rock',"Surface of a big weathered boulder: warm grey-brown stone, irregular angular facets, fine cracks, dry-brush texture strokes, faint lichen spots, a little pale mineral bloom.",2)
t('earth',"Bare trodden ground of a riverside village path: pale ochre packed earth with fine brush speckles, scattered tiny pebbles, faint footworn streaks, a few very small sparse tufts of dry green grass.",3)
t('grass',"Short hillside meadow grass seen from above: countless fine short brush strokes in muted malachite green and yellow-ochre, patches of bare pale earth showing through, a few tiny white flowers.",4)
t('wood',"Old weathered timber boards laid side by side running vertically, brown-grey wood grain drawn in fine brush lines, small knots, worn edges, narrow dark gaps between the boards.",5)
t('thatch',"Thick old rice-straw thatch of a roof: dense layered bundles of straw running vertically, ochre and grey-brown, fine straw lines drawn with a brush, darker lower edges of each layer.",6)
t('brick',"An old Chinese city wall face of long flat grey-ochre bricks laid in straight level horizontal courses, seven courses in the whole picture, each brick three times as long as it is high, staggered joints, thin pale lime mortar lines, worn rounded corners, a few chipped bricks, small stains of moss and rain, every brick a slightly different warm grey.",7)
if __name__=='__main__':dump()
