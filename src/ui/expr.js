// 剧情表达式的只读求值（仅供“行迹”页在引擎未提供 game.eval 时使用）。语法见 CONTRACT。
export function evalExpr(src, s) {
  const T = String(src).match(/'[^']*'|\d+(?:\.\d+)?|[A-Za-z_][\w.]*|&&|\|\||[!=<>]=|[!<>()]/g) || []; let i = 0; const eat = t => T[i] === t && ++i;
  const look = n => { const [a, ...r] = n.split('.'), k = r.join('.'); switch (a) { case 'flag': return s.flags?.[k] ?? false; case 'bond': return s.bond?.[k] || 0; case 'heart': return s.heart?.[k] || 0; case 'item': return s.items?.[k] || 0; case 'image': return !!s.images?.includes(k); case 'cine': return !!s.cines?.includes(k); case 'poem': return !!s.poems?.includes(k); case 'codex': return !!s.codex?.includes(k); case 'count': return (s[k] || []).length || 0; case 'true': return true; case 'false': return false; default: return s[a] ?? false; } };
  const prim = () => { if (eat('!')) return !prim(); if (eat('(')) { const v = or(); eat(')'); return v; } const t = T[i++]; if (t === undefined) return false; if (t[0] === "'") return t.slice(1, -1); if (/^\d/.test(t)) return +t; return look(t); };
  const cmp = () => { let a = prim(); while (/^([!=<>]=|[<>])$/.test(T[i] || '')) { const o = T[i++], b = prim(); a = o === '==' ? a == b : o === '!=' ? a != b : o === '>=' ? a >= b : o === '<=' ? a <= b : o === '>' ? a > b : a < b; } return a; };
  const and = () => { let a = cmp(); while (eat('&&')) { const b = cmp(); a = a && b; } return a; }; const or = () => { let a = and(); while (eat('||')) { const b = and(); a = a || b; } return a; }; return or();
}
