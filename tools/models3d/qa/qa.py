"""模型质检（OpenCV）。只读 shoot.cjs 出的图，不碰模型，不联网。
  python qa.py <目录> now                         单看一版：找小洞、穿出来的碎块，出 now/report.json 和 now/sheet.jpg
  python qa.py <目录> after --before before        改前改后：再加轮廓重合度（IoU）、热图、有没有改坏别的角度
分色图里一个颜色是一块材质。“碎块”= 一块材质里露出一小片别的材质（多半是穿模）；“小洞”= 人身上看得见背景的小洞：胳膊和身子之间的空当也算在内，要用眼睛分。
轮廓重合度只拿来比改前改后，不拿来和插画比：插画的姿势、比例跟模型不一样，越像越可能是改歪了。
"""
import json, os, sys, glob
import cv2, numpy as np

root, tag = sys.argv[1:3]
prev = sys.argv[sys.argv.index('--before') + 1] if '--before' in sys.argv else None
SMALL, TINY = 260, 5          # 像素：比 SMALL 大的多半是有意的（胳膊和身子之间的空当），比 TINY 小的是锯齿
k3 = np.ones((3, 3), np.uint8)

def load(t, n):
    a, b = cv2.imread(f'{root}/{t}/{n}.jpg'), cv2.imread(f'{root}/{t}/{n}.png')
    return (a, b) if a is not None and b is not None else (None, None)

def comps(m):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8)
    return [(st[i], lab == i) for i in range(1, n)]

def flaws(parts, colors):
    """返回 [(类别, 说明, 面积, x, y, w, h)]"""
    fg = parts.max(2) > 8; out = []; H, W = fg.shape
    for st, m in comps(~fg):                                    # 身上的小洞
        x, y, w, h, a = st
        if x > 0 and y > 0 and x + w < W and y + h < H and TINY < a < SMALL: out.append(('小洞', '看得见背后', int(a), int(x), int(y), int(w), int(h)))
    idx = np.full(fg.shape, -1, np.int16); names = list(colors)
    for i, n in enumerate(names):
        c = np.array(colors[n][::-1], np.int16); idx[(np.abs(parts.astype(np.int16) - c).max(2) <= 3)] = i
    for i, n in enumerate(names):
        mine = comps(idx == i); big = max((s[4] for s, _ in mine), default=0)
        for st, m in mine:
            x, y, w, h, a = st
            if not TINY < a < SMALL or a > big * .25: continue
            ring = cv2.dilate(m.astype(np.uint8), k3, iterations=2).astype(bool) & ~m; r = idx[ring]; bgk = (~fg[ring]).mean()
            if bgk > .3 or not (r >= 0).any(): continue
            v, c = np.unique(r[r >= 0], return_counts=True); j = int(v[c.argmax()])
            if j != i and c.max() / ring.sum() > .55: out.append(('碎块', f'{n} 从 {names[j]} 里露出来', int(a), int(x), int(y), int(w), int(h)))
    return sorted(out, key=lambda f: -f[2])

def crop(im, f, size=240, pad=26):
    x, y, w, h = f[3:7]; s = max(w, h) + pad * 2; cx, cy = x + w // 2, y + h // 2; H, W = im.shape[:2]; s = min(s, H, W)
    x0, y0 = int(np.clip(cx - s // 2, 0, W - s)), int(np.clip(cy - s // 2, 0, H - s))
    c = cv2.resize(im[y0:y0 + s, x0:x0 + s], (size, size), interpolation=cv2.INTER_NEAREST if s < size / 2 else cv2.INTER_AREA)
    q = size / s; cv2.rectangle(c, (int((x - x0) * q) - 3, int((y - y0) * q) - 3), (int((x + w - x0) * q) + 3, int((y + h - y0) * q) + 3), (40, 40, 230), 2); return c

def heat(a, b, ma, mb):
    d = np.abs(cv2.GaussianBlur(a, (5, 5), 0).astype(np.int16) - cv2.GaussianBlur(b, (5, 5), 0)).max(2).astype(np.float32)
    d[~(ma | mb)] = 0; h = cv2.applyColorMap(np.clip(d * 2.2, 0, 255).astype(np.uint8), cv2.COLORMAP_INFERNO); g = cv2.cvtColor(cv2.cvtColor(b, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR) // 4
    h = cv2.addWeighted(h, .85, g, 1, 0); h[ma & ~mb] = (255, 90, 30); h[mb & ~ma] = (60, 220, 60); return h, d

def label(im, t): cv2.rectangle(im, (0, 0), (min(im.shape[1], 9 * len(t) + 10), 20), (245, 245, 245), -1); cv2.putText(im, t, (5, 15), cv2.FONT_HERSHEY_SIMPLEX, .45, (30, 30, 160), 1, cv2.LINE_AA); return im

parts = json.load(open(f'{root}/{tag}/parts.json')); oldp = json.load(open(f'{root}/{prev}/parts.json')) if prev else {}
rep = {}; rows = []
for id, colors in parts.items():
    row, crops = [], []; rep[id] = {}
    for p in sorted(glob.glob(f'{root}/{tag}/{id}.*.png')):
        n = os.path.basename(p)[:-4]; shot = n.split('.')[-1]; im, pt = load(tag, n); f = flaws(pt, colors); r = rep[id][shot] = {'flaws': f}; mb = pt.max(2) > 8
        cells = []; txt = f'{shot} {len(f)}'
        if prev:
            a, ap = load(prev, n)
            if a is not None:
                ma = ap.max(2) > 8; of = flaws(ap, oldp.get(id, colors)); iou = float((ma & mb).sum() / max(1, (ma | mb).sum())); h, d = heat(a, im, ma, mb)
                r.update(iou=round(iou, 4), before=len(of), changed=round(float((d > 24).sum() / max(1, mb.sum())), 4), worse=len(f) > len(of)); txt = f'{shot} {len(of)}>{len(f)} iou {iou:.3f}'
                cells = [label(a.copy(), f'{shot} old'), None, h]
        now = im.copy(); [cv2.circle(now, (q[3] + q[5] // 2, q[4] + q[6] // 2), 13, (40, 40, 230), 2) for q in f[:12]]
        now = label(now, txt); cells = [cells[0], now, cells[2]] if cells else [now]; row.append(np.hstack([cv2.resize(c, None, fx=.42 if prev else .5, fy=.42 if prev else .5, interpolation=cv2.INTER_AREA) for c in cells]))
        crops += [(q[2] + 9999 * (q[0] == '碎块'), label(crop(im, q), f'{shot} {"hole" if q[0] == "小洞" else "poke"} {q[2]}px')) for q in f]
    crops = [c for _, c in sorted(crops, key=lambda c: -c[0])[:6]]
    per = 3 if prev else 7; band = [np.hstack(row[i:i + per] + [np.zeros_like(row[0])] * (per - len(row[i:i + per]))) for i in range(0, len(row), per)]; W = band[0].shape[1]
    if crops: c = np.hstack(crops); c = np.hstack([c, np.zeros((c.shape[0], max(0, W - c.shape[1]), 3), np.uint8)])[:, :W]; band.append(c)
    rows.append(label(np.vstack(band), id)); cv2.imwrite(f'{root}/{tag}/{id}.sheet.jpg', rows[-1], [cv2.IMWRITE_JPEG_QUALITY, 88])
json.dump(rep, open(f'{root}/{tag}/report.json', 'w'), ensure_ascii=False, indent=1)
bad = 0
for id, r in sorted(rep.items(), key=lambda e: -sum(1 + 9 * (q[0] == '碎块') for s in e[1].values() for q in s['flaws'])):
    n = sum(len(s['flaws']) for s in r.values()); w = [k for k, s in r.items() if s.get('worse')]; bad += bool(w)
    pk = sum(q[0] == '碎块' for s in r.values() for q in s['flaws']); print(f"{id:14s} 碎块 {pk:2d} 小洞 {n - pk:2d}  " + ' '.join(f"{k}:{len(s['flaws'])}" + (f"(前{s['before']},重合{s['iou']})" if 'iou' in s else '') for k, s in r.items()) + ('   改坏了：' + ' '.join(w) if w else ''))
sys.exit(1 if bad else 0)
