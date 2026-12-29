"""手的肤色照着脸校：图转立体的人物，手常比脸橙一大截。只动手骨管着的那几块贴图里的皮肤。
python tools/characters/hand_tone.py 入.glb 出.glb [力度 0-1，默认 .9]"""
import io, json, struct, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
src, dst = sys.argv[1:3]; K = float(sys.argv[3]) if len(sys.argv) > 3 else .9
b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = bytearray(b[20 + n + 8:])
if any(v.get('extensions') for v in j['bufferViews']): sys.exit('几何压缩过，先解压')
CT = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32, 5120: np.int8, 5122: np.int16}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype(CT[a['componentType']]); c = NC[a['type']]; st = v.get('byteStride') or t.itemsize * c; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    r = np.stack([np.ndarray((a['count'],), t, B, o + k * t.itemsize, (st,)) for k in range(c)], 1).copy()
    return r.astype(np.float32) / np.iinfo(t).max if a.get('normalized') else r
name = [j['nodes'][q].get('name', '').lower() for q in j['skins'][0]['joints']]; has = lambda *k: np.array([any(x in s for x in k) for s in name])
im = j['images'][0]; v = j['bufferViews'][im['bufferView']]; I = Image.open(io.BytesIO(bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]))).convert('RGB'); W, H = I.size
def mask(hot):
    M = Image.new('L', (W, H)); D = ImageDraw.Draw(M)
    for m in j['meshes']:
        for p in m['primitives']:
            A = p['attributes']; J, w, uv = acc(A['JOINTS_0']).astype(int), acc(A['WEIGHTS_0']), acc(A['TEXCOORD_0']); T = acc(p['indices']).reshape(-1, 3).astype(int); dom = (w * hot[J]).sum(1)
            for t in T[dom[T].mean(1) > .5]: D.polygon([(uv[q][0] * W, uv[q][1] * H) for q in t], fill=255, outline=255)
    return np.asarray(M.filter(ImageFilter.MaxFilter(3))) > 0
a = np.asarray(I).astype(np.float32); r, g, bl = a[..., 0], a[..., 1], a[..., 2]; skin = (r > 95) & (r > g * 1.06) & (g > bl * 1.0) & (r - bl > 22)
F, G = mask(has('head')) & skin, mask(has('hand', 'finger', 'thumb', 'wrist')) & skin
if F.sum() < 200 or G.sum() < 50: sys.exit(f'皮肤找得太少：脸 {F.sum()} 手 {G.sum()}')
f, h = np.median(a[F], 0), np.median(a[G], 0); k = 1 + (f / h - 1) * K; S = np.asarray(Image.fromarray((G * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)[..., None] / 255
out = a * (1 + (k - 1) * S); O = Image.fromarray(out.clip(0, 255).astype(np.uint8)); print(src, '脸', f.astype(int), '手', h.astype(int), '→', np.median(out[G], 0).astype(int))
buf = io.BytesIO(); O.save(buf, 'JPEG', quality=92, subsampling=0); d = buf.getvalue(); q = v.get('byteOffset', 0); old = v['byteLength']; pad = lambda x: x + b'\0' * (-len(x) % 4)
grow = len(pad(d)) - (old + (-old % 4)); end = q + old + (-old % 4); B = B[:q] + pad(d) + B[end:]
for u in j['bufferViews']:
    if u is not v and u.get('byteOffset', 0) >= end: u['byteOffset'] += grow
v['byteLength'] = len(d); im['mimeType'] = 'image/jpeg'; B = bytes(pad(bytes(B))); j['buffers'][0]['byteLength'] = len(B); js = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode(); js += b' ' * (-len(js) % 4)
open(dst, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(B)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(B), 0x004E4942) + B)
