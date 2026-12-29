"""立绘抠完背景，肩后、发间有时留下一块灰底。从透明的地方往里漫，把颜色跟灰底一样的平坦色块抠掉。
python tools/art/leftbg.py            只查，列出留底多的
python tools/art/leftbg.py 名字 …     修这几张（先看图再提交）"""
import sys, glob, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
D = os.path.join(os.path.dirname(__file__), '../../public/assets/art/face')
def left(im):
    a = np.asarray(im.convert('RGBA')).astype(int); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    m = a[..., :3].max(-1); n = a[..., :3].min(-1); flat = nd.uniform_filter(nd.generic_gradient_magnitude(a[..., :3].mean(-1).astype(float), nd.sobel), 5) < 14
    grey = (m > 176) & (m < 222) & (m - n < 16) & (b >= r) & (al > 40) & flat; lab, k = nd.label(grey); out = np.zeros(al.shape, bool); edge = nd.binary_dilation(al < 20, iterations=4)
    for i, s in enumerate(nd.find_objects(lab), 1):
        w = lab[s] == i
        if w.sum() > 250 and (w & edge[s]).sum() > 12: out[s] |= w
    return a, out
if __name__ == '__main__':
    names = sys.argv[1:]
    for f in [f'{D}/{n}.webp' for n in names] or sorted(glob.glob(D + '/*.webp')):
        a, out = left(Image.open(f)); n = int(out.sum())
        if not names:
            if n > 250: print(n, os.path.basename(f)[:-5])
            continue
        g = nd.binary_dilation(out, iterations=3) & (a[..., :3].min(-1) > 120); al = np.where(g, 0, a[..., 3]).astype(np.uint8); soft = nd.gaussian_filter(al.astype(float), .7); al = np.where(nd.binary_dilation(g, iterations=2), np.minimum(al, soft), al)
        a[..., 3] = al; Image.fromarray(a.astype(np.uint8)).save(f, quality=88, method=6, alpha_quality=90); print('修了', os.path.basename(f), n)
