// 把文件交到玩家手里。难处都在手机上：应用里嵌着的网页（微信、Claude……）不认 <a download>，会真的跳到那个地址，把整个游戏顶掉。
// 所以：宿主给了下载就用宿主的；手机上的图片摆出来，长按存相册，或者走系统分享；嵌着的网页里别的文件只走分享，走不了就明说，绝不跳转。
const W = globalThis.window, ua = globalThis.navigator?.userAgent || '', ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && globalThis.navigator?.maxTouchPoints > 1), touch = () => matchMedia('(pointer:coarse)').matches, framed = () => { try { return self !== top; } catch { return true; } };
/** 嵌在别的应用里，<a download> 靠不住 */
export const caged = () => framed() || /(^|\.)claude(usercontent)?\.(ai|com)$/.test(location.hostname) || /MicroMessenger|QQ\/|Weibo|DingTalk|FBAN|Instagram|; wv\)|BiliApp|baiduboxapp|AlipayClient|aweme|XiaoHongShu/i.test(ua) || (ios && !/Safari\//.test(ua));
let dl = null; const host = () => W?.claude?.use ? dl ||= Promise.resolve(W.claude.use('downloads')).catch(() => null) : null;
host(); // 先问好，按下去不用等
const sharable = (f) => { try { return !!navigator.canShare?.({ files: [f] }); } catch { return false; } };
/** true = 递出去了；'open' = 玩家自己收起来了；false = 递不了 */
const share = async (f) => { try { await navigator.share({ files: [f], title: f.name }); return true; } catch (e) { return e?.name === 'AbortError' ? 'open' : false; } };
const link = (name, blob) => { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return true; };
/** 图摆出来，自己长按；返回 'open' = 摆过了，存没存不知道。微信里长按 blob: 的图存不了，要用 data: */
async function show(name, blob, file) {
  const src = await new Promise((r, j) => { const f = new FileReader(); f.onload = () => r(f.result); f.onerror = j; f.readAsDataURL(blob); });
  return new Promise((done) => {
    const mk = (t, css, p = {}) => Object.assign(document.createElement(t), p, { style: css }), B = 'font:inherit;color:#f4ead4;background:none;border:1px solid #d9ccae66;border-radius:4px;min-height:44px;padding:0 22px;';
    const el = mk('div', 'position:fixed;inset:0;z-index:9999;background:#1b1815f5;color:#e8dcc0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);font-family:"EOT Kai",serif;font-size:16px;-webkit-user-select:auto;user-select:auto', { className: 'save-sheet' }); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '存图');
    const v = mk('div', 'width:100%;max-height:70vh;overflow:auto;touch-action:pan-x pan-y;text-align:center;-webkit-overflow-scrolling:touch'), im = mk('img', 'display:inline-block;height:min(52vh,620px);width:auto;max-width:none;vertical-align:top;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto;pointer-events:auto', { src, alt: name });
    const row = mk('div', 'display:flex;gap:16px'), end = (r) => { el.remove(); done(r); }; v.append(im);
    if (sharable(file)) row.append(mk('button', B + 'background:#a8322a;border-color:#a8322a;', { type: 'button', textContent: '存到手机', onclick: async () => { if (await share(file) === true) end(true); } }));
    row.append(mk('button', B, { type: 'button', textContent: '好了', onclick: () => end('open') })); el.append(v, mk('div', 'opacity:.85', { textContent: ios || caged() ? '按住图片不放，就能存进相册' : '按住图片不放，可以分享出去' }), row);
    for (const n of ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'contextmenu', 'click', 'wheel']) el.addEventListener(n, (e) => e.stopPropagation()); document.body.append(el); im.decode?.().catch(() => 0).then(() => { if (im.naturalHeight > im.naturalWidth * 1.5) im.style.cssText += ';height:auto;width:min(82vw,520px)'; else v.scrollLeft = 1e6; }); // 立轴从上看起，手卷从右看起
  });
}
const gave = new Set(); // 直接下载过的图。再点一次多半是没找着，换成摆出来长按或分享
export async function handOver(name, blob, say = () => 0) {
  const p = host(), cl = p && await Promise.race([p, new Promise((r) => setTimeout(r, 2500, null))]);
  if (cl) try { await cl.save({ filename: name, data: blob }); return true; } catch (e) { if (/declin|cancel|denied|abort/i.test(`${e?.code} ${e?.name} ${e?.message}`)) return false; /* 不是玩家自己不要，就换下面的办法 */ }
  const f = new File([blob], name, { type: (blob.type || 'application/octet-stream').split(';')[0] }), pic = f.type.startsWith('image/');
  if (pic && touch() && !cl && !caged() && !gave.has(name)) { // 手机浏览器：苹果走系统分享（里面有“存储图像”），安卓直接下载，相册里看得见
    if (!ios) { gave.add(name); return link(name, blob); } const r = sharable(f) && await share(f); if (r) return r;
  }
  if (pic && (touch() || cl)) return show(name, blob, f);
  if (!caged()) return link(name, blob);
  if (pic) return show(name, blob, f);
  const r = sharable(f) && await share(f); if (r) return r === true;
  say('这里存不了文件。用浏览器打开这一页，再存一次。'); return false;
}
