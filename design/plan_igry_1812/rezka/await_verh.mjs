// Строки main.js с await вне функций (верхний await). node await_verh.mjs [путь]
import { readFileSync } from 'node:fs'; import * as acorn from 'acorn';
const src = readFileSync(process.argv[2] || '/home/user/strategy-2d/proby/neon/svobodno/main.js', 'utf8');
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module', locations: true });
const r = []; const w = n => { if (!n || typeof n.type !== 'string') return; if (/Function/.test(n.type)) return; if (n.type === 'AwaitExpression') r.push(n.loc.start.line); for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach(w); else if (v && typeof v.type === 'string') w(v); } };
ast.body.forEach(w); const c = {}; r.forEach(l => c[l] = (c[l] || 0) + 1); console.log(Object.entries(c).map(([l, n]) => l + (n > 1 ? '×' + n : '')).join(' '));
