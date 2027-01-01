// 纯文本输出：Markdown 书稿，与供其他 AI 续写的剧情概要
import { cn } from './compile.js';
const esc = (s) => s.replace(/([*_`#])/g, '\\$1');
export function markdown(ms) {
  const o = [`# ${ms.title}`, '', `### ${ms.subtitle}`, '', `> ${ms.epigraph[0]}  `, `> ——${ms.epigraph[1]}`, ''];
  for (const c of ms.chapters) { o.push('---', '', `## ${c.no}　${c.title}`, '', `*${c.sub}*`, '');
    for (const b of c.blocks) {
      if (b.t === 'p') o.push(esc(b.text), ''); else if (b.t === 'quote') { b.lines.forEach((l, i) => o.push(`> **${l.who}**　${esc(l.text)}${i < b.lines.length - 1 ? '  ' : ''}`)); o.push(''); } else if (b.t === 'sep') o.push('＊', '');
      else if (b.t === 'illus') { if (b.caption) o.push(`〔插图：${b.caption}〕`, ''); }
      else if (b.t === 'poem') { o.push(`### ${b.title}`, '', `**${b.author}**${b.note ? `　（题下自注：${b.note}）` : ''}`, ''); b.lines.forEach((l, i) => o.push(l + (b.punct?.[i] || (i % 2 || i === b.lines.length - 1 ? '。' : '，')) + '  ')); o.push('', `- 【史】${b.fact || ''}`, ...(b.lie ? [`- 【演】${b.lie}`] : []), ''); }
      else if (b.t === 'mypoem') { o.push(`### ${b.title}`, '', `**${b.author}**${b.with ? `　（${b.coop ? `与${b.with}同作` : `与${b.with}斗诗时作`}）` : ''}`, ''); b.lines.forEach((l) => o.push(l + '  ')); o.push(''); }
      else if (b.t === 'ending') o.push(`### 结局 · ${b.title}`, '', ...b.text.split('\n').flatMap((x) => [x, '']));
    } }
  if (ms.unfinished) o.push('---', '', '**未完**', '', ms.unfinished.join(''), '');
  for (const a of ms.appendix) { o.push('---', '', `## ${a.no}　${a.title}`, ''); if (a.id === 'facts') { o.push(a.intro, ''); for (const g of a.groups) { o.push(`### ${g.no}　${g.title}`, '', ...g.shi.map((x) => `- 【史】${x}`), ...g.yan.map((x) => `- 【演】${x}`), ...g.yi.map((x) => `- 【疑】${x}`), ''); } } else { for (const p of a.people) o.push(`**${p.name}**${p.alive ? `（${p.alive}）` : p.fict ? '（史书不载）' : ''}　${p.text}${p.note}`, ''); if (a.others.length) o.push(...a.others.map((x) => `- ${x}`), ''); } }
  o.push('---', '', `${ms.title}　${ms.subtitle}　${ms.author} 著　${ms.date}成书`, '', ...ms.colophon.flatMap((x) => [x, ''])); return o.join('\n').replace(/\n{3,}/g, '\n\n');
}

export function outline(S, full, D) {
  const ms = { ...full, chapters: full.chapters.filter((c) => !c.side && !c.seq) }, sides = full.chapters.filter((c) => c.side), seqs = full.chapters.filter((c) => c.seq), gist = (c, n) => c.blocks.filter((b) => b.t === 'p').map((b) => b.text).join('').slice(0, n);
  const F = S?.flags || {}, name = ms.author, has = new Set(ms.chapters.map((c) => c.id)), d = (id) => has.has(id), done = ms.done, rev = ms.revealed, last = ms.chapters[ms.chapters.length - 1], passed = (id) => done || (d(id) && id !== last.id), ids = Object.keys(D.chapters);
  const o = [], h = (t) => o.push('', `## ${t}`, ''), li = (t) => o.push(`- ${t}`);
  const end = ms.chapters.flatMap((c) => c.blocks).find((b) => b.t === 'ending');
  o.push(`# 《${ms.title}》续写概要`, '', `主角：${name}　｜　进度：${done ? `已完结，结局“${end.title}”` : `进行中，写到${last.no}《${last.title}》`}　｜　正文约${ms.words}字　｜　${ms.date}`, '', '这份文件交给任何一个会写作的 AI，它就能接着这位玩家的故事写下去。文末有可直接粘贴的提示词。');
  h('一、世界观与规则'); o.push(D.meta.premise || '一位西安的古籍修复师，在一卷空白的唐代手卷里跌进画中，于四十年间断续遇见李白、杜甫、王维，以及一个卖灯的小姑娘。朋友们一次次老去，“我”没有变。', ''); D.world(rev).forEach((x, i) => o.push(`${i + 1}. ${x}`));
  h('二、人物表与声音'); for (const p of D.people) { if (!d(p.ch)) continue; o.push(`### ${p.name(name)}`, '', `- 是谁：${p.who}`, `- 声音：${p.voice}`, `- 样句：${p.line}`, ''); }
  h('三、关系与心性'); o.push('知己值 0 至 100。续写时按含义处理，正文里不要出现数字。', '', '| 人物 | 值 | 含义 |', '|---|---|---|');
  const tier = (v) => v >= 65 ? '生死之交：可以不说话，可以托付后事' : v >= 40 ? '至交：肯给看没写好的东西，肯说真话' : v >= 15 ? '朋友：见面高兴，心事只说一半' : v > 0 ? '相识：有好感，仍客气' : '尚未相识'; for (const [id, b] of D.meta.friends || [['libai', '李白'], ['dufu', '杜甫'], ['wangwei', '王维'], ['xiaoman', '小满']]) if (S?.bond?.[id] || d(D.people.find((p) => p.id === id)?.ch)) o.push(`| ${b} | ${S?.bond?.[id] || 0} | ${tier(S?.bond?.[id] || 0)} |`);
  const H = S?.heart || {}, hs = [['hao', '豪', '敢开口，爱打赌，危急时往前站'], ['qing', '情', '先看人冷不冷，难以割舍'], ['jing', '静', '能坐得住，不追问，会听'], ['qi', '奇', '好奇，肯信怪事，乐意试一试']].map(([k, n, t]) => [H[k] || 0, n, t]).sort((a, b) => b[0] - a[0]); o.push('', `“我”的性子：${hs.map((x) => `${x[1]}${x[0]}`).join('，')}。最重的是“${hs[0][1]}”：${hs[0][2]}；其次是“${hs[1][1]}”：${hs[1][2]}。遇到两难，照这个倾向写。`);
  h('四、已发生事件时间线'); for (const c of ms.chapters) { o.push(`### ${c.no}　${c.title}（${c.sub}）`, ''); for (const b of c.blocks) { if (b.t === 'p') { const s = b.text.split(/(?<=[。？！])(?!”)/); let t = ''; for (const q of s) { if (t && (t + q).length > 72) break; t += q; } if ((t.match(/“/g) || []).length > (t.match(/”/g) || []).length) t += '……”'; li(t); } else if (b.t === 'poem') li(`〔诗成〕${b.author}《${b.title}》。${b.lie ? '在场者所见：' + b.lie : ''}`); else if (b.t === 'mypoem') li(`〔玩家作诗〕《${b.title}》`); else if (b.t === 'ending') li(`〔结局〕${b.title}`); } o.push(''); }
  if (sides.length) { o.push('### 外传（主线之外的亲历）', ''); sides.forEach((c) => li(`《${c.title}》${c.sub ? `（${c.sub}）` : ''}：${gist(c, 160)}……`)); o.push(''); }
  if (seqs.length) { o.push('### 已经收入本书的续写', ''); seqs.forEach((c) => li(`${c.no}《${c.title}》：${gist(c, 260)}……`)); o.push(''); }
  h('五、关键选择与后果'); let n = 0; for (const k of D.keyChoices) { let v = F[k.k], t; const s = v === true || v === 'true' ? 'true' : v === false || v === 'false' || v === undefined || v === null ? undefined : String(v); if (s) t = k.v[s]; else if (k.need && F[k.need]) t = k.v.false; else if (!k.need && v === undefined && k.none && passed(k.ch)) t = k.none; if (t) { n++; o.push(`${n}. **${k.q}**（${D.chapters[k.ch].no}）　${t}`); } } if (!n) o.push('（还没有走到第一个岔路口。）');
  const small = (S?.log || []).filter((e) => e.t === 'choice' && /^[“「]/.test(e.text || '')).map((e) => e.text.replace(/\[\[([^\]|]+)[^\]]*\]\]/g, '$1').replace(/\{name\}/g, name).replace(/[「“」”]/g, '').trim()); if (small.length) o.push('', `“我”沿途说过的话（用来把握口气）：${[...new Set(small)].slice(0, 24).map((x) => `“${x}”`).join('　')}`);
  h('六、伏笔与未解之线'); const th = D.threads.filter((x) => x.if(S || {}, d)); th.forEach((x) => li(x.t)); if (!th.length) o.push('（暂无。）');
  h('七、玩家写的诗'); const my = ms.chapters.flatMap((c) => c.blocks.filter((b) => b.t === 'mypoem').map((b) => [c, b])); if (my.length) my.forEach(([c, b]) => o.push(`**《${b.title}》**（${c.no}${b.with ? `，${b.coop ? '与' + b.with + '同作' : '与' + b.with + '斗诗'}` : ''}）`, '', ...b.lines.map((l) => `> ${l}  `), '')); else o.push('（这一路还没有留下自己的诗。）');
  h('八、史实边界'); o.push('**不可违背：**', ''); D.hardFacts.filter(([c]) => c !== 'ch8' ? d(c) || ids.indexOf(c) <= ids.indexOf(last.id) + 1 : rev).forEach((x) => li(x[1])); o.push('', '**可以发挥的留白：**', ''); D.blanks.forEach(li);
  h('九、文风与样例'); D.styleRules.forEach(li); const own = ms.chapters.flatMap((c) => c.blocks).filter((b) => b.t === 'p' && b.text.length > 80 && b.text.length < 190), smp = own.length > 5 ? [own[own.length * .2 | 0], own[own.length * .55 | 0], own[own.length * .85 | 0]].map((b) => b.text) : D.styleSamples; o.push('', ...[...new Set(smp)].flatMap((x) => [`> ${x}`, '']));
  h('十、三个续写方向'); const dirs = D.directions(S || {}, d); dirs.forEach(([t, x], i) => o.push(`${i + 1}. **${t}**　${x}`));
  const recent = ms.chapters.flatMap((c) => c.blocks).filter((b) => b.t === 'p').slice(-3).map((b) => b.text);
  h('十一、可直接粘贴的提示词'); o.push('```text', `你是一位克制而有幽默感的中文小说家。请续写一部第一人称穿越小说《${ms.title}》。`, `主角是${name}，${D.meta.hero || '西安的古籍修复师，唐朝人叫“我”贾淳'}。用“我”叙述，不要以“他”或“她”指称主角。`, '先通读我随附的《续写概要》全文，把其中的世界规则、人物声音、关键选择的后果和史实边界当作硬约束。与概要冲突时，以概要为准。', `任务：选用方向一“${dirs[0][0].replace(/[《》]/g, '')}”（我也可能改口指定别的方向），写 2500 至 3500 字，分三到五个场景。`, '要求：', '1. 现代白话，句子短，有画面，有留白。不用伪古文，不用排比，不讲人生道理。', '2. 每个场景至少有一个只有在场的人才知道的小细节；至少一处让人发笑，最难过的地方只写物件。', `3. 不改写重大史实，不伪造${D.meta.authors || '李白、杜甫、王维'}的诗句；需要引诗，只引公认的传世原文。`, '4. 让至少一条未解之线往前走一步，但不要全部收束。', '5. 结尾停在一个动作或一句对话上，不要总结。', ...(rev ? [] : [D.meta.secret || '6. 命纸底下那行字的来历、“贾淳”这个名字的意义都尚未揭晓，不要猜，也不要提前解释。']), '写完正文后，用不超过一百字列出你新增的设定，方便我接着写。', ...(recent.length ? ['', '上文最后几段如下，请从这里自然接下去：', ...recent] : []), '```', ''); return o.join('\n').replace(/\n{3,}/g, '\n\n');
}
