"""讲解旁白的合成引擎：Kokoro v1.1-zh（经 sherpa-onnx，自带中文分词与英文音素）"""
import sherpa_onnx,numpy as np,re,os
D='/tmp/claude-0/s/473412459574/scratchpad/dl/kokoro-multi-lang-v1_1';_t=None
A='/tmp/claude-0/s/473412459574/scratchpad/audio/asr/sherpa-onnx-whisper-base.en'
# 多音字：喂给合成器时换成同音字（只影响读音，不影响字幕）
SUB=[('朝发','招发'),('三朝','三招'),('：还。还，是回去','：环。环，是回去'),('将进酒','枪进酒'),('返景','反影'),('“还”','“环”'),('是“环”','是，环'),('这个“挂”字','这个挂字'),('不知是死','不知是死'),('朝辞','招辞'),('数了数','属了数'),('得住','得住'),('环回来','还回来'),('读“末”','读末'),('只会学','只会学'),('没有落下','没有落下'),('都要别不住','都要别不住'),('晃','晃'),('调汤','条汤'),('奏乐','奏月'),('都会背','都会被'),('长的写得好','常的写得好'),('他当走错','他荡走错'),('缺口朝外','缺口潮外'),('鞋朝','鞋潮'),('重新捆','虫新捆'),('弹瑟','谈瑟')]
# 词典里没有的人名、变形词（英式音）
EXTRA='''bowed b ˈ W d|de d ə|fu's f ˈ u ː z|loosened l ˈ u ː s ə n d|caishi t s ˌ I ʃ ˈ ɜ ː|chengzhen ʧ ˌ ʌ ŋ ʤ ˈ ʌ n|daoist d ˈ W ɪ s t|di's d ˈ i ː z|dongting d ˌ ʊ ŋ t ˈ ɪ ŋ|examinations ɪ ɡ z ˌ a m ɪ n ˈ A ʃ ə n z|exams ɪ ɡ z ˈ a m z|fengxiang f ˌ ʌ ŋ ʃ i ˈ ɑ ː ŋ|gao ɡ ˈ W|histories h ˈ ɪ s t ə ɹ i z|jinguang ʤ ˌ ɪ n ɡ w ˈ ɑ ː ŋ|jiujiang ʤ i ˌ Q ʤ i ˈ ɑ ː ŋ|jiuling ʤ i ˌ Q l ˈ ɪ ŋ|juyi ʤ ˌ u ː j ˈ i ː|kucha k u ː ʧ ˈ ɑ ː|lantian l ˌ a n t i ˈ ɛ n|liangzhou l i ˌ ɑ ː ŋ ʤ ˈ Q|linfu l ˌ ɪ n f ˈ u ː|lingwu l ˌ ɪ ŋ w ˈ u ː|lishi l ˌ i ː ʃ ˈ ɜ ː|prince's p ɹ ˈ ɪ n s ɪ z|qiangcun ʧ i ˌ ɑ ː ŋ t s ˈ ʊ n|thirties θ ˈ ɜ ː t i z|tibetans t ɪ b ˈ ɛ t ə n z|today's t ə d ˈ A z|unfastened ʌ n f ˈ ɑ ː s ə n d|xi'an ʃ i ː ˈ ɑ ː n|yan j ˈ ɛ n|yangbing j ˌ ɑ ː ŋ b ˈ ɪ ŋ|yangzhou j ˌ ɑ ː ŋ ʤ ˈ Q|yuezhou j ˌ u ː ɛ ʤ ˈ Q|zhang ʤ ˈ ɑ ː ŋ|zhenqing's ʤ ˌ ʌ n ʧ ˈ ɪ ŋ z|zhinan ʤ ˌ ɜ ː n ˈ ɑ ː n|zhiwen ʤ ˌ ɜ ː w ˈ ʌ n|zhizhang's ʤ ˌ ɜ ː ʤ ˈ ɑ ː ŋ z|chang'an ʧ ˌ ɑ ː ŋ ˈ ɑ ː n|copied k ˈ ɒ p i d|copying k ˈ ɒ p i ɪ ŋ|dangtu d ˌ ɑ ː ŋ t ˈ u ː|listened l ˈ ɪ s ə n d|lived l ˈ ɪ v d|mended m ˈ ɛ n d ɪ d|opened ˈ Q p ə n d|other's ˈ ʌ ð ə z|that's ð ˈ a t s|xiaoman ʃ ˌ W m ˈ ɑ ː n|xuancheng ʃ w ˌ ɛ n ʧ ˈ ʌ ŋ|badong b ˌ ɑ ː d ˈ ʊ ŋ|centuries s ˈ ɛ n ʧ ə ɹ i z|cries k ɹ ˈ I z|daoyuan d ˌ W j u ˈ ɛ n|explains ɪ k s p l ˈ A n z|guo ɡ w ˈ ɔ ː|hanlin h ˌ ɑ ː n l ˈ ɪ n|huan h w ˈ ɑ ː n|kilometres k ˈ ɪ l ə m ˌ i ː t ə z|lin l ˈ ɪ n|lushan l ˌ u ː ʃ ˈ ɑ ː n|man's m ˈ a n z|reasons ɹ ˈ i ː z ə n z|sentenced s ˈ ɛ n t ə n s t|sentences s ˈ ɛ n t ə n s ɪ z|suzong s ˌ u ː d z ˈ ʊ ŋ|twenties t w ˈ ɛ n t i z|wushan w ˌ u ː ʃ ˈ ɑ ː n|xuanzong ʃ w ˌ ɛ n d z ˈ ʊ ŋ|xunyang ʃ ˌ ʊ n j ˈ ɑ ː ŋ|yong j ˈ ʊ ŋ|bai b ˈ I|bai's b ˈ I z|baidi b ˌ I d ˈ i ː|chang'e ʧ ˌ ɑ ː ŋ ˈ ɜ ː|chen ʧ ˈ ʌ n|chun ʧ w ˈ ʊ n|copies k ˈ ɒ p i z|dainties d ˈ A n t i z|danqiu d ˌ a n ʧ i ˈ Q|di d ˈ i ː|du d ˈ u ː|emperor's ˈ ɛ m p ə ɹ ə z|fu f ˈ u ː|gets ɡ ˈ ɛ t s|jia ʤ i ˈ ɑ ː|jiangling ʤ i ˌ ɑ ː ŋ l ˈ ɪ ŋ|lu l ˈ u ː|makes m ˈ A k s|opens ˈ Q p ə n z|pardoned p ˈ ɑ ː d ə n d|pei p ˈ A|puts p ˈ ʊ t s|questions k w ˈ ɛ s ʧ ə n z|travellers t ɹ ˈ a v ə l ə z|wang w ˈ a ŋ|wangchuan w ˌ a ŋ ʧ w ˈ ɑ ː n|wei's w ˈ A z|weicheng w ˌ A ʧ ˈ ʌ ŋ|xun ʃ ˈ u ː n|yelang j ˌ ɛ l ˈ ɑ ː ŋ|zhizhang ʤ ˌ ɜ ː ʤ ˈ ɑ ː ŋ|anxi ˌ a n ʃ ˈ i ː|yuan j u ˈ ɛ n|yang j ˈ a ŋ|er ˈ ɜ ː'''
def lexicon():
    o='/tmp/claude-0/s/473412459574/scratchpad/audio/lexicon-en.txt';d={}
    tok={l.rstrip('\n').rsplit(' ',1)[0] for l in open(D+'/tokens.txt',encoding='utf8')}
    for l in EXTRA.split('|'):
        w,*p=l.split();b=[c for c in p if c not in tok];assert not b,(w,b);d[w]=l
    for f in('gb','us'):
        for l in open(f'{D}/lexicon-{f}-en.txt',encoding='utf8'):
            if l.strip():d.setdefault(l.split()[0],l.strip())
    open(o,'w',encoding='utf8').write('\n'.join(d.values())+'\n');return o
_N='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split();_T='x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def _two(n):return _N[n] if n<20 else _T[n//10]+(' '+_N[n%10] if n%10 else '')
def years(t):return re.sub(r'\b(\d)(\d\d)\b',lambda m:_N[int(m[1])]+' '+(_two(int(m[2])) if int(m[2])>9 else 'oh '+_N[int(m[2])]),t)
def gen(text,sid,speed):
    if re.search('[a-z]{2}',text):text=years(text)
    global _t
    if _t is None:
        _t=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(max_num_sentences=1,model=sherpa_onnx.OfflineTtsModelConfig(num_threads=3,kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=D+'/model.onnx',voices=D+'/voices.bin',tokens=D+'/tokens.txt',data_dir=D+'/espeak-ng-data',dict_dir=D+'/dict',lexicon=f'{lexicon()},{D}/lexicon-zh.txt'))))
    a=_t.generate(text,sid=sid,speed=speed);return np.array(a.samples,np.float64)
_w=None
def hear_en(x,sr=24000):
    global _w
    from scipy.signal import resample_poly
    if _w is None:_w=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=A+'/base.en-encoder.int8.onnx',decoder=A+'/base.en-decoder.int8.onnx',tokens=A+'/base.en-tokens.txt',num_threads=2)
    s=_w.create_stream();s.accept_waveform(16000,resample_poly(x,2,3).astype(np.float32));_w.decode_stream(s);return s.result.text.strip()
def wer(a,b):
    f=lambda s:re.sub(r"[^a-z' ]",' ',s.lower().replace('’',"'")).split();a,b=f(a),f(b);d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p,d[0]=d[0],i
        for j,y in enumerate(b,1):p,d[j]=d[j],min(d[j]+1,d[j-1]+1,p+(x!=y))
    return d[-1]/max(1,len(a))
