#!/usr/bin/env python
"""字体子集化。可重跑：内容增加后再运行一次即可。
  /home/user/venv/bin/python tools/fonts.py
正文体 EOT Kai  = GB2312 一级 + src/ 内容用字（霞鹜文楷 OFL）
书法体 EOT Brush = 内容用字（Ma Shan Zheng OFL） / EOT Cursive = 诗词、标题用字（Zhi Mang Xing OFL）
"""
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

def build(srcs, chars, name):
    """srcs 依次补字；书法体来自多个分片时只取主片"""
    src = srcs
    f = TTFont(src)
    have = set(f.getBestCmap())
    want = {ord(c) for c in chars} & have
    o = subset.Options()
    o.flavor = 'woff2'; o.hinting = False; o.desubroutinize = True
    o.layout_features = ['kern', 'vert', 'vrt2', 'locl', 'ccmp', 'mark', 'liga']
    o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]; o.notdef_outline = True; o.drop_tables += ['DSIG']
    s = subset.Subsetter(o); s.populate(unicodes=want); s.subset(f)
    p = os.path.join(OUT, name); f.flavor = 'woff2'; subset.save_font(f, p, o)
    miss = cjk(chars) - {chr(c) for c in have}
    print(f'{name}: {len(want)} 字, {os.path.getsize(p)/1024:.0f} KB; 源字体缺 {len(miss)}: {"".join(sorted(miss))[:80]}')

def display_text():
    # 书法体只收“会以书法显示”的字：UI 全文、books/*.js 里的短字符串（标题、名字、意象、诗句）、剧本说话人
    import re
    t = scan('src/ui')
    for r, _, fs in os.walk(os.path.join(ROOT, 'src')):
        for f in fs:
            p = os.path.join(r, f)
            if f.endswith('.js'):
                for m in re.finditer(r"'([^'\n]{1,18})'|\"([^\"\n]{1,18})\"|`([^`\n]{1,18})`", open(p, encoding='utf8').read()): t |= set(''.join(x or '' for x in m.groups()))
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
    build(wk, text | gb1() | ascii_ | punct, 'eot-kai.woff2')
    brush = os.path.join(FS, 'ma-shan-zheng/files/ma-shan-zheng-chinese-simplified-400-normal.woff2')
    cursive = os.path.join(FS, 'zhi-mang-xing/files/zhi-mang-xing-chinese-simplified-400-normal.woff2')
    # 书法体：玩家自取的名字也会用到，附带常见姓名用字
    names = set('赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨朱秦尤许何吕施张孔曹严华金魏陶姜戚谢邹喻柏水窦章云苏潘葛奚范彭郎鲁韦昌马苗凤花方俞任袁柳酆鲍史唐费廉岑薛雷贺倪汤滕殷罗毕郝邬安常乐于时傅皮卞齐康伍余元卜顾孟平黄和穆萧尹姚邵湛汪祁毛禹狄米贝明臧计伏成戴谈宋茅庞熊纪舒屈项祝董梁杜阮蓝闵席季麻强贾路娄危江童颜郭梅盛林刁钟徐邱骆高夏蔡田樊胡凌霍虞万支柯卢莫经房裘解应宗丁宣邓郁单洪包诸左石崔吉龚程邢裴陆荣翁荀羊甄曲封储靳井段富巫乌焦巴弓山谷车侯全班仰秋仲伊宫宁仇甘武符刘景束龙叶司白怀蒲从鄂索籍赖卓池乔胥双闻党翟谭申桑桂牛寿通边扈燕浦尚农温别庄晏柴阎连习艾鱼容向古易廖居衡步都耿满匡国文寇广东欧利师巩聂关小晓月雨雪明子一二三四五六七八九十之初思远清风静安宁若言心诗诺然天宇浩博欣怡佳美丽慧敏志强建国伟芳娜秀英玉兰')
    shown = display_text()
    build(brush, cjk(shown) | ascii_ | punct | names | set('0123456789'), 'eot-brush.woff2')
    build(cursive, cjk(shown) | ascii_ | punct | names, 'eot-cursive.woff2')
    with open(os.path.join(OUT, 'LICENSE-OFL.txt'), 'w') as h:
        h.write('LXGW WenKai (c) LXGW; Ma Shan Zheng, Zhi Mang Xing (c) The respective Project Authors.\nAll licensed under the SIL Open Font License 1.1 — https://openfontlicense.org\nFiles here are subsets.\n')
main()
