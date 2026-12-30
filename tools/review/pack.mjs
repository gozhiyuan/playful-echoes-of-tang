// 评审包：看上一回评审以后改了哪些文件，只重录受影响的镜次，更新 docs/V2/REVIEW_PACK.md 里的表。
// node tools/review/pack.mjs [--all] [--only 01,03] [--list] [--url 网址] [--out 目录] [--jobs 2] [--note "这一回改了什么"]
// 录像放在 out/review/<提交号>/（不进仓库，不进网站构建）。历史记在 docs/V2/review/history.json，只加不删。
import { execFileSync, spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..'); process.chdir(ROOT);
const AV = process.argv.slice(2), has = (k) => AV.includes('--' + k), opt = (k, d) => { const i = AV.indexOf('--' + k); return i < 0 ? d : AV[i + 1]; }, git = (...a) => execFileSync('git', a).toString().trim();
// 哪些文件动了，就要重看哪一段
const WHEN = {
  '26_Bring_The_Wine': /ch4_v2|songshan/, '27_Fly_Over_Lake': /ch4b|tianmu/, ...Object.fromEntries(['31_Side_Tuiqiao', '32_Side_Jiangxue', '33_Side_Yeyu', '34_Side_Qiting', '35_Side_Huanghe', '36_Side_Yanmen', '37_Side_Fengqiao', '38_Side_Pipa', '39_Side_Xuetao', '40_Side_Zhuang'].map((k) => [k, new RegExp('encounters/' + k.slice(8).toLowerCase())])),
  '01_Exploration': /scenes\/|engine\/(world|eras|nature|touch|paint)|places\.js/, '02_Character_Movement': /engine\/(world|actors|retarget)|ui\/input|platform\/pad|models\//,
  '03_Core_Gameplay': /tang\/modes\/|trials/, '04_Dialogue': /chapters\/.*\.story|ui\/(index|v2|expr)|art\/face\//, '05_Hidden_Discovery': /roads|memos|engine\/touch|HIDDEN/, '06_Poetry_Composition': /src\/compose\//,
  '07_Poetic_Cinematic': /tang\/cinema|engine\/(cinema|painted)|audio\/cine/, '08_Mobile_Gameplay': /ui\/|platform\/|engine\/world/, '09_Personalized_Experience': /src\/(novel|studio)\/|roads|memos/, '10_Side_Story': /tang\/encounters\//,
  '11_Opening': /ch0_v2|studio_eras/, '21_Hut_Night': /ch1_v2|lushan/, '22_Moon_Shadow': /ch2_v2|changan/, '23_Wei_Supper': /ch6b|weiba/, '24_Same_Hand': /ch6\.story|gorge/, '25_Stall_Watch': /ch5_v2|changan/, '12_Father_Son': /ch7_v2|caishi/, '13_Story_Closeups': /art\/cg\/|scroll\/play/, '14_Horse_Farewell': /encounters\/baixue|engine\/beasts|models\/horse/, '15_Dogwood': /ch3_v2|wangchuan/, '16_Bridge_Farewell': /ch3_v2|wangchuan/, '17_What_Came_Back': /ch8_v2|studio_eras/, '18_Golden_Turtle': /ch2_v2|changan/, '19_Lantern_Pole': /ch2_v2|changan/, '20_Moon_Table': /ch7_v2|caishi/ };
const HF = 'docs/V2/review/history.json', H = fs.existsSync(HF) ? JSON.parse(fs.readFileSync(HF, 'utf8')) : [], sha = opt('sha') || git('rev-parse', '--short', 'HEAD'), have = fs.readdirSync(HERE + '/scenes').filter((f) => !f.startsWith('_')).map((f) => f.replace('.cjs', ''));
const last = H.at(-1)?.sha, changed = last ? git('diff', '--name-only', last, 'HEAD').split('\n') : null;
let ids = opt('only') ? have.filter((s) => opt('only').split(',').some((q) => s.startsWith(q))) : has('all') || !changed ? have : have.filter((s) => changed.some((f) => WHEN[s]?.test(f)));
console.log(last ? `上回 ${last}，这回 ${sha}，动了 ${changed.length} 个文件` : '第一回', '→ 要录', ids.join(' ') || '（没有）'); if (has('list')) process.exit();
try { fs.writeFileSync('/proc/self/autogroup', opt('nice', '5')); } catch { } // 系统按会话分处理器时，只改进程的优先级不管用；要 setsid 单独开
const OUT = path.join(opt('out', 'out/review'), sha), clips = []; const one = (id) => new Promise((ok) => { const [c, ...a] = ['nice', '-n', opt('nice', '5'), 'node', 'tools/review/rec.cjs', id, OUT, '--sha', sha, ...(opt('url') ? ['--url', opt('url')] : [])]; spawn(c, a, { stdio: 'inherit' }).on('exit', (code) => { const f = path.join(OUT, id + '.json'); clips.push(code === 0 && fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { id, failed: true }); ok(); }); });
const from = opt('collect'); // --collect 目录 --sha 提交号：片子已经录好（比如中途停过），只登记不重录
if (from) for (const f of fs.readdirSync(from).filter((f) => /^\d\d_.*\.json$/.test(f))) clips.push(JSON.parse(fs.readFileSync(path.join(from, f), 'utf8')));
const Q = from ? [] : [...ids]; await Promise.all(Array.from({ length: +opt('jobs', 1) }, async () => { while (Q.length) await one(Q.shift()); })); clips.sort((a, b) => a.id < b.id ? -1 : 1);
H.push({ sha, date: new Date().toISOString().slice(0, 16), note: opt('note', ''), clips: clips.map(({ facts, made, ...c }) => c) }); fs.mkdirSync(path.dirname(HF), { recursive: true }); fs.writeFileSync(HF, JSON.stringify(H, null, 1) + '\n');
// 每个镜次最新的一条
const newest = {}; for (const h of H) for (const c of h.clips) if (!c.failed) newest[c.id] = { ...c, sha: h.sha, date: h.date };
const row = have.map((id) => { const c = newest[id]; return c ? `| ${id}.mp4 | ${c.secs} 秒 | ${c.sha} | ${c.date.slice(0, 10)} | ${c.shows} | ${[c.errors.length && `报错 ${c.errors.length} 条`, ...c.notes.filter((n) => /没走到|找不到|没有可点|停了/.test(n[1])).map((n) => `${n[0]} 秒：${n[1]}`)].filter(Boolean).join('；') || '无'} |` : `| ${id}.mp4 | 还没录 | | | | |`; });
const DOC = 'docs/V2/REVIEW_PACK.md', s = fs.readFileSync(DOC, 'utf8'), A = '<!-- 录像表：由 tools/review/pack.mjs 写 -->', B = '<!-- 录像表完 -->', i = s.indexOf(A), j = s.indexOf(B);
fs.writeFileSync(DOC, s.slice(0, i + A.length) + '\n| 文件 | 长度 | 录自提交 | 日期 | 录了什么 | 录制时自动记下的毛病 |\n|---|---|---|---|---|---|\n' + row.join('\n') + '\n' + s.slice(j)); console.log('好了', OUT, clips.filter((c) => c.failed).map((c) => '失败 ' + c.id).join(' '));
