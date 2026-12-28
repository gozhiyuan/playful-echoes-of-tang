#!/usr/bin/env python
"""字体子集化。可重跑：内容增加后再运行一次即可。
  /home/user/venv/bin/python tools/fonts.py
正文体 EOT Kai  = GB2312 一级 + src/ 内容用字（霞鹜文楷 OFL）
书法体 EOT Brush = 内容用字（Ma Shan Zheng OFL） / EOT Cursive = 诗词、标题用字（Zhi Mang Xing OFL）
"""
from concurrent.futures import ProcessPoolExecutor
import os, sys, glob, urllib.request, unicodedata
from fontTools import subset
from fontTools.ttLib import TTFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/assets/fonts')
CACHE = os.environ.get('EOT_FONT_CACHE', os.path.expanduser('~/.cache/eot-fonts'))
WK_URL = 'https://github.com/lxgw/LxgwWenKai/releases/download/v1.520/LXGWWenKai-Regular.ttf'
FS = os.path.join(ROOT, 'node_modules/@fontsource')
EXTS = ('.js', '.mjs', '.story', '.css', '.html', '.json', '.txt', '.md')

def scan(*dirs):
    s = set()
    for d in dirs:
        for r, _, fs in os.walk(os.path.join(ROOT, d)):
            for f in fs:
                if f.endswith(EXTS):
                    with open(os.path.join(r, f), encoding='utf8', errors='ignore') as h: s |= set(h.read())
    return s

def gb1():
    out = set()
    for hi in range(0xB0, 0xD8):
        for lo in range(0xA1, 0xFF):
            try: out.add(bytes([hi, lo]).decode('gb2312'))
            except UnicodeDecodeError: pass
    return out

def cjk(s): return {c for c in s if '\u3400' <= c <= '\u9fff' or '\U00020000' <= c <= '\U0003ffff'}

def write(src, chars, name):
    f = TTFont(src); o = subset.Options()
    o.flavor = 'woff2'; o.hinting = False; o.desubroutinize = True
    o.layout_features = ['kern', 'vert', 'vrt2', 'locl', 'ccmp', 'mark', 'liga']
    o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]; o.notdef_outline = True; o.drop_tables += ['DSIG']
    s = subset.Subsetter(o); s.populate(unicodes={ord(c) for c in chars}); s.subset(f)
    p = os.path.join(OUT, name); f.flavor = 'woff2'; subset.save_font(f, p, o); return os.path.getsize(p)

def lits(path):
    """一个源文件里会显示出来的字：js 去掉注释，剧本去掉 // 行"""
    import re
    if not os.path.exists(path): return set()
    t = open(path, encoding='utf8').read()
    if path.endswith('.story'): return set(re.sub(r'(?m)^\s*//.*$', '', t))
    t = re.sub(r'/\*.*?\*/', '', t, flags=re.S); return set(re.sub(r'(^|[\s;{}])//[^\n]*', r'\1', t))

def S(*pats):
    out = set()
    for g in pats:
        for f in glob.glob(os.path.join(ROOT, 'src', g)): out |= lits(f)
    return out

ORDER = ['core', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'more', 'rare']
SCENE = {'ch1': 'lushan', 'ch2': 'changan', 'ch3': 'wangchuan', 'ch4': 'songshan', 'ch5': 'changan', 'ch6': 'gorge', 'ch7': 'caishi', 'ch8': 'studio'}
CINE = {'ch1': 'c1_*', 'ch2': '*[2x]_[yh]u*', 'ch3': '*[3x]_[lw]*', 'ch4': 'c4_*', 'ch5': 'c5_*', 'ch6': 'c6_*', 'ch7': 'c7_*', 'ch8': 'c8_*'}
def groups():
    """开场（界面+序章+标题场景）→ 各章新字 → 其余内容 → 生僻字（玩家取名、AI 续写才可能用到）"""
    B = 'books/tang/'; g = {'core': S('ui/index.js', 'ui/screens.js', 'ui/quest.js', 'ui/tips.js', 'ui/dom.js', 'ui/loading.js', 'engine/game.js', 'engine/arch.js', B + 'props.js', B + 'chapters/ch0.*', B + 'scenes/studio.js', B + 'scenes/lushan.js', B + 'cinema/c0_open.js') | set('梦回大唐一二三四五六七八九十百千零')}
    for i in range(1, 9): c = f'ch{i}'; g[f'c{i}'] = S(B + f'chapters/{c}*.*', B + f'memos_{c}*.js', B + f'roads_{c}*.js', B + f'askpoem_{c}*.js', f'compose/{c}*/*.js', B + f'scenes/{SCENE[c]}.js', B + f'cinema/{CINE[c]}.js') | (S(B + 'scenes/_*.js') if i == 2 else S('duel/*.js', B + 'cards.js', 'ui/*.js', 'compose/*.js') if i == 1 else S('compose/c6/*.js', B + 'memos.js', B + 'roads.js', B + 'askpoem.js') if i == 6 else set())
    return g

NAMES = {'kai': 'EOT Kai', 'brush': 'EOT Brush', 'cursive': 'EOT Cursive'}
def split(src, chars, key, G, faces, info, pool):
    """按 groups() 切片；每个字只在一片里"""
    have = set(TTFont(src).getBestCmap()); left = {c for c in chars if ord(c) in have}; miss = cjk(chars) - {chr(c) for c in have}; tot = 0; out = []
    for f in glob.glob(os.path.join(OUT, f'eot-{key}*.woff2')): os.remove(f)
    for sl in ORDER:
        want = left & G.get(sl, set()) if sl in G else (left & G['_all'] if sl == 'more' else set(left))
        if sl not in ('core', 'rare', 'more') and len(want) < 12: continue # 太少就并进后面的片
        if not want: continue
        left -= want; out.append((sl, len(want), pool.submit(write, src, want, f'eot-{key}-{sl}.woff2')))
        cp = sorted(ord(c) for c in want); r = []; 
        for c in cp:
            if r and c == r[-1][1] + 1: r[-1][1] = c
            else: r.append([c, c])
        faces.append((NAMES[key], f'eot-{key}-{sl}', ','.join(f'U+{a:X}' if a == b else f'U+{a:X}-{b:X}' for a, b in r)))
        c1 = sorted(want & cjk(want)) or sorted(want); info.setdefault(sl, {})[NAMES[key]] = c1[len(c1) // 2]
    out = [(a, b, f.result()) for a, b, f in out]; tot = sum(x[2] for x in out); out = [f'{a} {b}字 {n//1024}K' for a, b, n in out]
    print(f'{key}: {tot//1024}K = ' + ' | '.join(out) + f'; 源字体缺 {len(miss)}: {"".join(sorted(miss))[:60]}')

def display_text():
    # 书法体只收“会以书法显示”的字：UI 全文、books/*.js 里的短字符串（标题、名字、意象、诗句）、剧本说话人
    import re
    t = scan('src/ui') | lits(os.path.join(ROOT, 'src/duel/lines_more.js')) | lits(os.path.join(ROOT, 'src/duel/theme.js')) | S('compose/*.js', 'compose/c*/*.js') # 作诗：诗句和换字都用手写体，在长模板字符串里
    for r, _, fs in os.walk(os.path.join(ROOT, 'src')):
        for f in fs:
            p = os.path.join(r, f)
            if f.endswith('.js'):
                for m in re.finditer(r"'([^'\n]{1,18})'|\"([^\"\n]{1,18})\"|`([^`\n]{1,18})`", open(p, encoding='utf8').read()): t |= set(''.join(x or '' for x in m.groups()))
                if '/films' in r: # 影阁的引文、大字、原句，不限长短
                    for m in re.finditer(r"\b(?:zh|big|line)\s*:\s*'([^'\n]*)'", open(p, encoding='utf8').read()): t |= set(m.group(1))
            elif f.endswith('.story'):
                for l in open(p, encoding='utf8'):
                    m = re.match(r'\s*([^\s:：|>?@#/]{1,8})(\|\w+)?\s*[:：]', l)
                    if m: t |= set(m.group(1))
                    if l.lstrip().startswith('@quote'): pass
    return t

def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(CACHE, exist_ok=True)
    wk = os.path.join(CACHE, 'LXGWWenKai-Regular.ttf')
    if not os.path.exists(wk):
        print('下载霞鹜文楷…'); urllib.request.urlretrieve(WK_URL, wk + '.part'); os.replace(wk + '.part', wk)
    ascii_ = {chr(c) for c in range(32, 127)}
    punct = set('，。、；：？！“”‘’（）《》〈〉【】「」『』〔〕—…·～￥％－＋×÷＝≥≤±°①②③④⑤⑥⑦⑧⑨⑩○●◎△▲▽▼◇◆□■★☆→←↑↓№　–―•′″©®™éèêüā á ǎ à ē ě ī í ǐ ì ō ó ǒ ò ū ú ǔ ù')
    # 繁体诗文用字：若文案里用到会自动被 scan 收进来
    text = scan('src')
    if os.path.exists(os.path.join(ROOT, 'index.html')): text |= set(open(os.path.join(ROOT, 'index.html'), encoding='utf8').read())
    text = {c for c in text if unicodedata.category(c)[0] != 'C'}
    G = groups(); base = ascii_ | punct; G['core'] |= base; G['_all'] = text; faces, info = [], {}; pool = ProcessPoolExecutor(3)
    split(wk, text | gb1() | base, 'kai', G, faces, info, pool)
    brush = os.path.join(FS, 'ma-shan-zheng/files/ma-shan-zheng-chinese-simplified-400-normal.woff2')
    cursive = os.path.join(FS, 'zhi-mang-xing/files/zhi-mang-xing-chinese-simplified-400-normal.woff2')
    # 书法体：玩家自取的名字也会用到，附带常见姓名用字
    names = set('赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨朱秦尤许何吕施张孔曹严华金魏陶姜戚谢邹喻柏水窦章云苏潘葛奚范彭郎鲁韦昌马苗凤花方俞任袁柳酆鲍史唐费廉岑薛雷贺倪汤滕殷罗毕郝邬安常乐于时傅皮卞齐康伍余元卜顾孟平黄和穆萧尹姚邵湛汪祁毛禹狄米贝明臧计伏成戴谈宋茅庞熊纪舒屈项祝董梁杜阮蓝闵席季麻强贾路娄危江童颜郭梅盛林刁钟徐邱骆高夏蔡田樊胡凌霍虞万支柯卢莫经房裘解应宗丁宣邓郁单洪包诸左石崔吉龚程邢裴陆荣翁荀羊甄曲封储靳井段富巫乌焦巴弓山谷车侯全班仰秋仲伊宫宁仇甘武符刘景束龙叶司白怀蒲从鄂索籍赖卓池乔胥双闻党翟谭申桑桂牛寿通边扈燕浦尚农温别庄晏柴阎连习艾鱼容向古易廖居衡步都耿满匡国文寇广东欧利师巩聂关小晓月雨雪明子一二三四五六七八九十之初思远清风静安宁若言心诗诺然天宇浩博欣怡佳美丽慧敏志强建国伟芳娜秀英玉兰')
    shown = display_text()
    split(brush, cjk(shown) | base | names, 'brush', G, faces, info, pool)
    # 草书只用在大标题、诗句：开场只带标题与序章的字
    C = dict(G); C['core'] = base | set('梦回大唐') | S('books/tang/chapters/ch0.js', 'books/tang/cinema/c0_open.js', 'books/tang/scenes/studio.js'); split(cursive, cjk(shown) | base | names, 'cursive', C, faces, info, pool)
    write(brush, set('梦回大唐研墨铺纸落笔设色成了一二三四五六七八九　'), 'boot.woff2') # 直接内嵌进首页的十几个字
    for n, f in (('EOT Garamond', 'garamond'), ('EOT GaramondI', 'garamond-i'), ('EOT GaramondSB', 'garamond-sb')): faces.append((n, f, None))
    with open(os.path.join(ROOT, 'src/ui/fontdata.js'), 'w', encoding='utf8') as h:
        h.write('// 由 tools/fonts.py 生成，别手改。FACES=[字体, 文件, unicode-range]；SAMPLE=每一片里挑一个字，用来点名加载\n')
        h.write('export const FACES = [\n' + ''.join(f"  ['{n}', '{f}', {repr(r) if r else 'null'}],\n" for n, f, r in faces) + '];\n')
        h.write('export const SAMPLE = {\n' + ''.join(f"  {k}: {{ {', '.join(f'{chr(39)}{n}{chr(39)}: {chr(39)}{c}{chr(39)}' for n, c in v.items())} }},\n" for k, v in info.items()) + '};\n')
    with open(os.path.join(OUT, 'LICENSE-OFL.txt'), 'w') as h:
        h.write('LXGW WenKai (c) LXGW; Ma Shan Zheng, Zhi Mang Xing (c) The respective Project Authors.\nAll licensed under the SIL Open Font License 1.1 — https://openfontlicense.org\nFiles here are subsets.\n')
main()
