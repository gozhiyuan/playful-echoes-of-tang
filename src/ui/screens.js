// 大屏：标题、签名、章节题卡、结局
import { h, btn, seal, sleep, enter, leave, CN, reduced, trapFocus } from './dom.js';
import { cardURL, CHAPTER_ART } from './cardart.js';

const menuKeys = (list, extra) => e => { const L = list().filter(b => !b.disabled && b.offsetParent), i = L.indexOf(document.activeElement); if (['ArrowDown', 'ArrowRight', 'KeyS', 'KeyD'].includes(e.code)) { L[(i + 1) % L.length]?.focus(); return true; } if (['ArrowUp', 'ArrowLeft', 'KeyW', 'KeyA'].includes(e.code)) { L[(i - 1 + L.length) % L.length]?.focus(); return true; } if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyE') { if (e.repeat) return true; if (i >= 0) { if (e.code === 'KeyE') { L[i].click(); return true; } return false; } L[0]?.focus(); return true; } return extra?.(e) || false; };

export function titleScreen(ui, { hasSave, finished, onSettings } = {}) {
  return new Promise(res => {
    const B = ui.book_, name = [...(B.title || '梦回大唐').replace(/[《》]/g, '').split('·')[0].trim()]; let busy = false, el;
    const go = async v => { if (busy) return; if (v === 'gallery' || v === 'settings') { busy = true; if (v === 'settings' && onSettings) await onSettings(); else await ui.book(v === 'gallery' ? 'poems' : 'settings', { gallery: true }); busy = false; first.focus({ preventScroll: true }); return; } if (v === 'new' && hasSave && !el.classList.contains('asking')) { el.classList.add('asking'); ask.querySelector('button').focus(); return; } busy = true; pop(); el.classList.add('leaving'); await sleep(reduced() ? 80 : 900); el.remove(); res(v); };
    const it = (k, t, s) => btn('tm', [h('i.st'), h('b', { text: t }), h('small', { text: s })], () => go(k)); const items = [hasSave && it('continue', '续卷', 'Continue'), it('new', finished ? '重展' : '展卷', finished ? 'Begin Again' : 'New Journey'), it('gallery', '诗影', 'Gallery'), it('settings', '设置', 'Settings')].filter(Boolean), first = items[0];
    const ask = h('div.t-ask', null, h('p', { text: '另起一卷，旧卷上的墨迹会被覆盖。' }), h('div', null, btn('eot-ink', '另起一卷', () => go('new')), btn('eot-plain', '再想想', () => { el.classList.remove('asking'); first.focus(); })));
    el = h('div.title', null, h('i.t-wash'), h('div.t-main', null, h('h1', { 'aria-label': name.join('') }, name.map((c, i) => h('b', { text: c, style: { '--i': i } }))), h('div.t-side', null, seal('留白', { cls: 't-seal' }), h('p', { text: B.en || B.sub || 'Echoes of Tang' }))), h('nav.t-menu', { 'aria-label': '主菜单' }, items), ask, h('p.t-foot', { text: '史 · 已经落墨　　白 · 尚可落笔' }));
    const pop = ui.open('title', menuKeys(() => [...(el.classList.contains('asking') ? ask : el.querySelector('.t-menu')).querySelectorAll('button')], e => { if (e.key === 'Escape' && el.classList.contains('asking')) { el.classList.remove('asking'); first.focus(); return true; } return false; })); ui.layer.append(el); enter(el); setTimeout(() => !ui.input.touch && first.focus({ preventScroll: true }), 1500);
  });
}

const FIG = { m: 'M50 14c6 0 10 4 10 11 0 8-4 14-10 14s-10-6-10-14c0-7 4-11 10-11zM40 20c0-8 5-13 11-12 7 1 10 6 9 13-4-5-13-6-20-1zM41 42c-10 3-16 7-18 18l-6 42 8 3 6-26 1 30-2 57h17l3-54 3 54h17l-2-57 1-30 6 26 8-3-6-42c-2-11-8-15-18-18l-9 9z', f: 'M50 14c6 0 9 4 9 11 0 8-4 13-9 13s-9-5-9-13c0-7 3-11 9-11zM39 40c-3-10-3-22 1-28 5-7 16-7 21 0 4 6 4 18 1 28l-3-2c2-6 2-12 0-17-6 0-11-2-14-5-2 6-4 13-3 22zM42 43c-9 2-14 7-16 17l-6 40 7 3 7-26 1 26-3 64h16l2-54 2 54h16l-3-64 1-26 7 26 7-3-6-40c-2-10-7-15-16-17l-8 8z' };
export function nameEntry(ui) {
  return new Promise(res => {
    let body = 'm', done = false; const input = h('input', { type: 'text', maxlength: '8', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: '在此落款', 'aria-label': '你的名字' });
    const fig = k => { const b = h('button.bd' + (k === 'm' ? '.cur' : ''), { type: 'button', role: 'radio', 'aria-label': k === 'm' ? '身形甲' : '身形乙', 'aria-checked': k === 'm', onclick: () => { body = k; figs.forEach(f => { const on = f === b; f.classList.toggle('cur', on); f.setAttribute('aria-checked', on); }); } }); const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 100 180'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', FIG[k]); svg.append(p); b.append(svg); ui.portrait('player_' + k).then(u => { if (u) { svg.remove(); b.prepend(h('img', { src: u, alt: '', draggable: 'false' })); } }); return b; }; const figs = [fig('m'), fig('f')];
    const row = (a, b, c = '') => h('div.nr' + c, null, h('span', { text: a }), h('b', { text: b })); const stampAt = h('div.n-stamp');
    const el = h('div.namepg', { role: 'dialog', 'aria-label': '修复日志' }, h('div.np', null, h('div.nh', null, h('h2', { text: '古籍修复日志' }), h('small', { text: '第 〇四一七 号　二〇二六年冬' })), h('div.ng', null, row('品　名', '唐人山水手卷　无款　纸本设色'), row('现　状', '虫蛀 霉斑 旧裱脱浆　揭裱中'), row('附　记', '裱纸下有字一行，待考。', '.memo'), h('div.nr.nf', null, h('span', { text: '身　形' }), h('div.bds', { role: 'radiogroup', 'aria-label': '身形' }, figs)), h('div.nr.sg', null, h('span', { text: '修复人' }), h('div.sgn', null, input, h('i'), stampAt))), h('div.nb', null, h('small', { text: '落了款，就算你经手的了。' }), btn('eot-ink', '落款', () => ok()))));
    const ok = async () => { if (done) return; done = true; const name = input.value.replace(/[\u0000-\u001f\[\]{}<>|\\]/g, '').trim().slice(0, 8) || '无名'; input.value = name; input.blur(); input.disabled = true; stampAt.append(seal([...name].slice(0, 4).join('') + ([...name].length < 4 ? '印' : ''), { cls: 'big' })); el.classList.add('signed'); await sleep(reduced() ? 300 : 1500); pop(); await leave(el, 800); res({ name, body }); };
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.stopPropagation(); ok(); } });
    const pop = ui.open('name', e => e.key !== 'Tab' && !['Enter', 'Space'].includes(e.code)); ui.layer.append(el); trapFocus(el); enter(el); setTimeout(() => !ui.input.touch && input.focus({ preventScroll: true }), 900);
  });
}

export async function chapterCard(ui, { no = '', title = '', sub = '', battery, id } = {}) {
  const chs = ui.book_.chapters || [], c = chs.find(x => x.id === id) || chs.find(x => x.title === title) || {}, art = c.art || CHAPTER_ART[c.id] || 'yunhai';
  const el = h('div.chap', { role: 'status' }, h('i.ch-paper'), h('div.ch-art', null, h('img', { src: cardURL(art, 640), alt: '' })), h('div.ch-t', null, h('em', { text: no }), h('h1', null, [...title].map((t, i) => h('b', { text: t, style: { '--i': i } }))), h('p', { text: sub })), battery != null && h('div.ch-b', null, h('span', { text: '手机电量' }), h('div.batt' + (battery <= 15 ? '.low' : ''), null, h('i', null, h('b', { style: { width: Math.max(5, battery) + '%' } })), h('span', { text: battery + '%' }))));
  let skip; const s = new Promise(r => skip = r), t0 = performance.now(), hit = () => performance.now() - t0 > 1100 && skip(); const pop = ui.open('chapter', e => { if (['Enter', 'Space', 'KeyE', 'Escape'].includes(e.code) && !e.repeat) hit(); return true; }); el.addEventListener('click', hit); ui.layer.append(el); enter(el); await Promise.race([sleep(5200), s]); pop(); el.classList.add('leaving'); await sleep(reduced() ? 100 : 900); el.remove();
}

const endStats = (ui, s) => { const B = ui.book_, n = Object.keys(B.cards || {}).length, m = s.playtime / 60 | 0, best = Object.entries(s.bond || {}).filter(([, v]) => v >= 40).sort((a, b) => b[1] - a[1]).map(([k]) => B.cast?.[k]?.name).filter(Boolean); return [['同行', (m >= 60 ? CN(m / 60 | 0) + '时' : '') + CN(m % 60) + '分'], ['意象', `${CN(s.images || 0)} · 共${CN(n)}`], s.poems ? ['席间得诗', CN(s.poems) + '首'] : null, best.length ? ['知己', best.join('、')] : null, s.cats ? ['摸过墨团', CN(s.cats) + '次'] : null].filter(Boolean).map(([label, value]) => ({ label, value })); };

export function endingPage(ui, { id, title = '', text = '', stats } = {}) {
  return new Promise(res => {
    const paras = (Array.isArray(text) ? text : String(text).split(/\n+/)).filter(Boolean), st = stats && typeof stats.playtime === 'number' ? endStats(ui, stats) : Array.isArray(stats) ? stats.map(s => Array.isArray(s) ? { label: s[0], value: s[1] } : s) : Object.entries(stats || {}).map(([label, value]) => ({ label, value })); let done = false;
    const go = async v => { if (done) return; done = true; pop(); await leave(el, 700); res(v); }; const it = (k, t, s) => btn('tm', [h('i.st'), h('b', { text: t }), h('small', { text: s })], () => go(k));
    const menu = h('nav.t-menu', { 'aria-label': '结局' }, it('novel', '读你的书', '这一路，都记下来了'), it('gallery', '诗影', '再看一遍那些诗'), it('title', '合卷', '回到标题'));
    const el = h('div.endpg', { role: 'dialog', 'aria-label': '结局：' + title }, h('i.ch-paper'), h('div.en-l', null, h('h1', null, [...title].map((t, i) => h('b', { text: t, style: { '--i': i } }))), seal('终卷')), h('div.en-r.eot-scroll', null, h('div.en-x', null, paras.map((p, i) => h('p', { text: p, style: { '--i': i } }))), st.length ? h('dl', null, st.map(s => h('div', null, h('dt', { text: s.label }), h('dd', { text: s.value })))) : null, menu));
    const pop = ui.open('ending', menuKeys(() => [...menu.querySelectorAll('button')])); ui.layer.append(el); trapFocus(el); enter(el);
  });
}
