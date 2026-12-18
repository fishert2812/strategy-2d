// Образцы текста из тестов (строки и регулярные выражения), которые находились в коде игры до переноса и пропали после.
// node obrazcy.mjs <папка svobodno ДО> <папка svobodno ПОСЛЕ>. Текст = все части из CHASTI (kod_main.mjs) каждой папки.
import { readFileSync, readdirSync } from 'node:fs'; import * as acorn from 'acorn';
const [A, B] = process.argv.slice(2);
const kod = async d => { const m = await import(d + '/kod_main.mjs'); return m.CHASTI.map(f => readFileSync(d + '/' + f, 'utf8')).join('\n'); };
const ta = await kod(A), tb = await kod(B); let n = 0, vsego = 0;
for (const f of readdirSync(A).filter(f => /\.mjs$/.test(f) && !/kod_main/.test(f))) {
  const src = readFileSync(A + '/' + f, 'utf8'); let ast; try { ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module', locations: true }); } catch (_) { continue; }
  const w = x => { if (!x || typeof x.type !== 'string') return; if (x.type === 'Literal' && (typeof x.value === 'string' && x.value.length >= 6 || x.regex)) { vsego++;
      const da = x.regex ? new RegExp(x.regex.pattern, x.regex.flags.replace('g', '')).test(ta) : ta.includes(x.value), db = x.regex ? new RegExp(x.regex.pattern, x.regex.flags.replace('g', '')).test(tb) : tb.includes(x.value);
      if (da !== db) { n++; console.log(`${f}:${x.loc.start.line}\t${da ? 'был, пропал' : 'не было, появился'}\t${(x.regex ? '/' + x.regex.pattern + '/' : x.value).slice(0, 110)}`); } }
    for (const k in x) { const v = x[k]; if (Array.isArray(v)) v.forEach(w); else if (v && typeof v.type === 'string') w(v); } };
  w(ast); }
console.log(`образцов проверено ${vsego}, изменилось ${n}`);
