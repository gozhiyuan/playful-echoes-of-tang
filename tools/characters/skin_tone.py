"""把图转立体的人物过曝的皮肤压回正常肤色：只动头和手的骨头管着的那几块贴图，衣服不碰。
python tools/characters/skin_tone.py 入.glb 出.glb [r,g,b=.93,.86,.80] [预览.png]"""
import io, json, struct, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
src, dst = sys.argv[1:3]; K = np.array([float(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '.93,.86,.80').split(',')])
b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = bytearray(b[20 + n + 8:])
CT = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32, 5120: np.int8, 5122: np.int16}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype(CT[a['componentType']]); c = NC[a['type']]; st = v.get('byteStride') or t.itemsize * c; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    r = np.stack([np.frombuffer(B, t, a['count'], o + 0) if False else np.ndarray((a['count'],), t, B, o + k * t.itemsize, (st,)) for k in range(c)], 1).copy()
    return r.astype(np.float32) / np.iinfo(t).max if a.get('normalized') else r
if any(v.get('extensions') for v in j['bufferViews']): sys.exit('几何压缩过，先解压')
sk = j['skins'][0]['joints']; name = [j['nodes'][q].get('name', '').lower() for q in sk]; hot = np.array([('head' in s or 'hand' in s or 'neck' in s or 'finger' in s or 'thumb' in s) for s in name])
im = j['images'][0]; v = j['bufferViews'][im['bufferView']]; I = Image.open(io.BytesIO(bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]))).convert('RGB'); W, H = I.size
M = Image.new('L', (W, H)); D = ImageDraw.Draw(M); cnt = 0
for m in j['meshes']:
    for p in m['primitives']:
        A = p['attributes']; J, w, uv = acc(A['JOINTS_0']).astype(int), acc(A['WEIGHTS_0']), acc(A['TEXCOORD_0']); T = acc(p['indices']).reshape(-1, 3).astype(int); dom = (w * hot[J]).sum(1)
        for t in T[(dom[T].mean(1) > .5)]: D.polygon([(uv[q][0] * W, uv[q][1] * H) for q in t], fill=255, outline=255); cnt += 1
a = np.asarray(I).astype(np.float32); L = a.max(2); warm = np.clip((a[..., 0] - a[..., 2] + 14) / 20, 0, 1)
k = np.clip((L - 140) / 70, 0, 1) * warm * (np.asarray(M.filter(ImageFilter.MaxFilter(3))) / 255.); out = a * (1 - k[..., None] * (1 - K)); O = Image.fromarray(out.clip(0, 255).astype(np.uint8))
buf = io.BytesIO(); O.save(buf, 'JPEG', quality=92, subsampling=0); d = buf.getvalue(); q = v.get('byteOffset', 0); old = v['byteLength']; pad = lambda x: x + b'\0' * (-len(x) % 4)
grow = len(pad(d)) - (old + (-old % 4)); end = q + old + (-old % 4); B = B[:q] + pad(d) + B[end:]
for u in j['bufferViews']:
    if u is not v and u.get('byteOffset', 0) >= end: u['byteOffset'] += grow
v['byteLength'] = len(d); im['mimeType'] = 'image/jpeg'; B = bytes(pad(bytes(B))); j['buffers'][0]['byteLength'] = len(B); js = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode(); js += b' ' * (-len(js) % 4)
open(dst, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(B)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(B), 0x004E4942) + B)
s = a[k > .5]; print(src, '骨', sum(hot), '三角', cnt, '动了 %.1f%%' % ((k > .5).mean() * 100), '皮肤中位', np.median(s, 0).astype(int), '→', np.median(out[k > .5], 0).astype(int), len(b), '→', 28 + len(js) + len(B))
if len(sys.argv) > 4: O.resize((900, 900)).save(sys.argv[4])
