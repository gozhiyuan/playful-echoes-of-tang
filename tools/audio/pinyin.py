"""由朗诵用注音（已变调）还原字典音，写成 src/studio/pinyin.js（字幕“拼音+中”用）"""
import re,json,os
from poems_py import P
from voice import T
D={'不':'bu4','一':'yi1','我':'wo3','斗':'dou3','美':'mei3','饮':'yin3','与':'yu3','返':'fan3','语':'yu3'}
def mark(s):
    t=int(s[-1]);s=s[:-1].replace('v','ü');k=s.find('a')
    if k<0:k=s.find('e')
    if k<0 and 'ou' in s:k=s.find('o')
    if k<0:k=max(i for i,c in enumerate(s) if c in 'aeiouü')
    M=dict(zip('aeiouü',('āáǎà','ēéěè','īíǐì','ōóǒò','ūúǔù','ǖǘǚǜ')));return s[:k]+M[s[k]][t-1]+s[k+1:] if t<5 else s
N={'huixiang':'x_huixiang','weicheng':'x_weicheng'};O={}
for k,ls in P.items():
    o=[]
    for zh,py in zip(T[k],ls):
        q=re.findall('[a-z]+[1-5]',py);r=[];i=0
        for c in zh:
            if '一'<=c<='鿿':r.append(mark(D.get(c,q[i])));i+=1
            else:r.append('')
        assert i==len(q),(zh,py);o.append(r)
    O[N.get(k,k)]=o
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
open(R+'/src/studio/pinyin.js','w').write('// 由 tools/audio/pinyin.py 生成\nexport default '+json.dumps(O,ensure_ascii=False,separators=(',',':'))+';\n')
for k in O:print(k,' '.join(' '.join(x) for x in O[k]))
