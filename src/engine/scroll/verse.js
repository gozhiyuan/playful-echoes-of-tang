// 作诗与问诗的接线（内容在 src/compose/ 与书的 askpoem.js）
export async function runCompose(g, id) { g.ui.toast('作诗：' + id); }
export async function runAsk(g, id) { g.ui.toast('问诗：' + id); }
