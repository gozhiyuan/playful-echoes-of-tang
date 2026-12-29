"""出图清单的公用写法：sheet 定妆表（一张四姿势）、faces 表情表、things 物件表、scene 一幅景（含另一个年代）、cg 特写。各章脚本 from sheets import *，最后 dump()。
命令行：python chN.py [组名…] > jobs.json；组名：cast cast2 face scene scene2 cg prop run title。cast2/face/scene2 里的参照图依赖前面的组先出完。"""
import json,re,sys
from lib import *
REF='m/'  # 母本所在（相对出图目录的上级）
J=[]
# 光写 jacket，模型会画成带扣子、翻领、口袋的近代衣服：唐人的衣服一律改说成交领、系带。羽绒服和今人不动。
def TANG(t):
    v='every garment wraps over with its two front edges crossing in a V on the chest, held shut only by the belt';r='every robe has a flat collarless round neckline like a crew neck, throat bare, no upright collar, closed at the right shoulder with a small cloth knot, held by the belt'
    R='round neckline' in t;V='wrap-over' in t or 'cross-collar' in t or not R
    return " Every figure wears exactly the same clothes in the same colours. Eighth-century Tang Chinese dress: "+('; '.join(x for x,k in((v,V),(r,R)) if k))+"; smooth plain cloth."
def tang(t):
    if 'down jacket' in t or 'present-day' in t or 'today' in t:return t
    t=re.sub(r'\bsleeveless ([a-z -]*?)jacket\b',r'\1wrap-over tunic with bare arms',t);t=re.sub(r'\bjacket and (long )?skirt\b','narrow-sleeved wrap-over top tucked into a long skirt tied high under the bust with a ribbon',t)
    t=re.sub(r'\bjacket\b','wrap-over tunic',t)
    # 只说 top / tunic with a cross collar，会画成翻领带纽扣的衬衫：这句画出来是对的（伯禽）
    return re.sub(r'\b(?:top|tunic|shirt) with a cross collar\b','robe with a wide flat V-shaped cross collar and a white inner collar showing inside it',t)
def add(g,id,prompt,w,h,seed=1,ref=None,refw=640):
    q=tang(prompt)
    # 唐代圆领袍没有立领；模型一听 round collar 就画成清末立领
    q=re.sub(r'\bround-collar\b((?: [a-z-]+){0,3}) robe\b',r'\1 robe with a flat collarless round neckline lying low at the base of the bare throat, closed at the right shoulder,',q).replace('  ',' ')
    if g in ('cast','cast2') and 'present-day' not in q and 'today' not in q and not ref and 'animal' not in q and id!='cat' and 'bare-chested' not in q and 'caftan' not in q:q=q.replace(PLAIN,(TANG(q) if 'the same person drawn' in q else TANG(q).split('.',1)[1]).strip()+' '+PLAIN)
    head,sep,_=q.partition('Everything belongs');HOUSE='any buildings are plain Tang timber halls with vermilion columns, white plaster walls, very wide calm grey tiled roofs and big wooden brackets'
    if sep and re.search(r'thatch|cottage|straw hut|reed hut|tea stall|cellar|dugout|No houses|no houses',head):q=q.replace(HOUSE,'any buildings are humble huts of rough unpainted timber, bamboo and thick straw thatch')
    elif sep and not re.search(r'\b(hall|house|houses|tower|gate|roof|roofs|temple|city|street|tavern|inn|pavilion|palace|courtyard|room|window|building|buildings|wall|walls|door|doorway|village|farm|eaves|lane|study|shop)\b',head,re.I):q=q.replace(HOUSE,'wild country, no buildings anywhere')
    prompt=q
    if len(sys.argv)<2 or g in sys.argv[1:]:J.append(dict(id=id,prompt=prompt,w=w,h=h,seed=seed,**({'ref':ref,'refw':refw} if ref else {})))
def sheet(g,id,who,poses,seed=1,ref=None,w=1344,h=768):
    n=len(poses);feet='' if re.search('bare feet|bare foot|foot is bare|sandals|animal',who) else ', toes covered by closed soft cloth shoes';L=['left','second','third','right'] if n==4 else ['left','middle','right'] if n==3 else ['left','right']
    add(g,id,f"Character pose sheet: the same person drawn {n} times standing side by side in one row on one single continuous plain background, wide empty space between the figures, no dividing lines, no panels, never touching or overlapping, elbows and hands kept close to the body, all the same size, every figure complete from the top of the head to the feet{feet}, every figure turned three-quarters towards the left edge of the picture. The person: {who}. "+' '.join(f"{a.capitalize()} figure: {p}." for a,p in zip(L,poses))+f" {PLAIN} {STYLE}",w,h,seed,ref)
def bust(w):
    """半身像只留得住胸口以上的东西：鞋、裤、腰带、葫芦、剑写进去，模型就把它们硬塞进画面"""
    B=r'\b(shoes?|boots?|sandals?|barefoot|bare feet|calves|trousers|skirt|gourd|sword|scabbard|belt|sash|waist|apron strings|standing|leaning)\b'
    out=[]
    for part in re.split(r'(?<=[,;])\s*',w):
        if re.search(B,part) and not re.search(r'hair|face|collar|aged|robe with',part):continue
        out.append(re.sub(r',?\s*(slit at the sides|a black leather belt.*)$','',part))
    return ' '.join(out).rstrip(' ,;')
def sexof(id,who):
    """男还是女要写死：只写“老茶贩”会画成老头，只写“诗人”三张里会冒出女的"""
    if id in SEX:return SEX[id]
    w=' '+who.lower()+' '
    return 'f' if re.search(r"\b(woman|girl|lady|gentlewoman|grandmother|nun|she|her)\b",w) else 'm' if re.search(r"\b(man|boy|he|his|beard|bearded|moustache|monk)\b",w) else None
SEX={'c1_granny_f':'f','xt_xt_f':'f','ca_hu_f':'f','tl_f':'f','bm_f':'m','by_f':'m','c7_dr_f':'m','c7_lg_f':'m','c7_pu_f':'f','c8_xz_f':'f'}
def faces(g,id,who,ex,seed=1,ref=None):
    q=PLAIN+' '+STYLE;x=sexof(id,who)
    if not x:print('大像没写明男女',id,file=sys.stderr)
    kid=re.search(r'aged (three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen)\b',who)
    q={'f':f"The person is female, a {'girl' if kid else 'woman'}, in all three: a woman's softer brow and jaw, no beard, no moustache, no stubble, no Adam's apple. ",'m':f"The person is male, a {'boy' if kid else 'man'}, in all three, "+("a child's completely smooth bare chin and bare upper lip, not one whisker. " if kid else "completely clean-shaven: a smooth bare chin and bare upper lip, not one whisker. " if re.search(r'no beard|clean-shaven',who) else "with exactly the same beard or the same bare chin in all three. ")}.get(x,'')+"Same haircut, same clothes and same cloth colour in all three. The clothes are painted solid all the way down to the bottom edge of the picture, no fading out into paper, no torn watercolour edge. "+q
    if ref and len(who)<70:who+=', exactly the person in the reference picture: same face, same age, same hair, same collar and colours'
    add(g,id,f"Three head-and-shoulders portraits of the same person side by side in one row on one single continuous plain background, wide empty space between them, no dividing lines, no panels. Each is a large close bust portrait turned three-quarters towards the left, the chest running straight down out of the bottom edge of the picture, no hands, no legs, no feet, nothing below the chest, same size. The person: {bust(who)}. Left: {ex[0]}. Middle: {ex[1]}. Right: {ex[2]}. "+q,1344,640,seed,ref,640)
def heads(g,id,L,seed=1,era='Tang dynasty China, year 750; nothing modern anywhere'):
    """几个不同的人各一张头像，拼在一张里：L=[(男女, 长相和领口, 神情)]。只写头、脸、领口；行头一写进来就画成半身带道具"""
    n=len(L);ws={'m':'man','f':'woman','b':'boy','g':'girl'}
    if n==1:
        x,who,look=L[0];return add(g,id,f"One single head-and-shoulders portrait of one {ws[x]}, exactly one person in the picture and nobody else, centred on a plain background, turned three-quarters towards the left, the head large, only the head, the neck and the top of the chest are in the picture, cut off by the bottom edge at the chest: no hands, no legs. He is {who}. Expression: {look}. The face is clean, without wounds or blood. {era}. The clothes are painted solid all the way down to the bottom edge of the picture. {PLAIN} {STYLE}",512,640,seed)
    add(g,id,f"{n} separate head-and-shoulders portraits side by side in one row on one single continuous plain background, wide empty space between them, no dividing lines, no panels, {n} different people. Each is a large close bust portrait turned three-quarters towards the left, head the same large size in all, only the head, the neck and the top of the chest are in the picture, cut off by the bottom edge at the chest: no hands, no waist, no belt, no bags, no straps, no legs. "+' '.join(f"Portrait {i+1} is a {ws[x]}: {who}. Expression: {look}." for i,(x,who,look) in enumerate(L))+f" Faces are clean, without wounds or blood. {era}. The clothes are painted solid all the way down to the bottom edge of the picture, no fading out into paper, no torn watercolour edge. {PLAIN} {STYLE}",448*n,640,seed)
def things(id,L,seed=1,w=1280,h=448,g='prop'):
    add(g,id,f"Object sheet: {len(L)} separate objects drawn side by side in {len(L)} equal columns on one continuous plain background with wide empty gaps, no dividing lines, each complete and centred in its column, seen from the side at eye level, no shadows on the ground, no people. "+' '.join(f"Column {i+1}: {t}." for i,t in enumerate(L))+f" {PLAIN} "+STYLE.replace('figure painting','painting of objects'),w,h,seed)
PATH="Eye-level side view like a stage. An old footpath of pale trodden earth, worn irregular river stones and tufts of grass, with soft uneven natural edges, runs straight and level across the bottom of the picture from the left edge to the right edge, wide and empty of people. "
def scene(id,desc,era='',other=None,seed=6):
    """id 例 lushan/gully；other=(后缀, 同一处在另一年代的不同之处) 会用第一张做参照，构图不变"""
    add('scene',id.replace('/','_'),PATH+desc+' '+era+' '+LAND,1344,768,seed)
    if other:add('scene2',id.replace('/','_')+'_'+other[0],'The same place, exactly the same viewpoint and the same composition, '+other[1]+' No people, no text.',1344,768,seed,[f"out/{id.replace('/','_')}.png"],896)
def cg(id,desc,seed=7,ref=None):add('cg',id,desc+' '+LAND,1216,688,seed,ref)
def dump():json.dump(J,sys.stdout,ensure_ascii=False)
