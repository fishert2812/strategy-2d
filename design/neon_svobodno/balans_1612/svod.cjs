// CommonJS
// Сводка строк para.mjs (stdin): A% B% ничьи% медиана, доля >120 с, сторона 1 из решённых.
const R = require('fs').readFileSync(0, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
const p = x => (100 * x).toFixed(0);
for (const r of R) { const n = r.wa + r.wb + r.dr, T = r.T.slice().sort((x, y) => x - y), med = T[T.length >> 1];
  console.log(`${(r.mod || 'исходно').padEnd(48)} ${r.a.padEnd(8)} ${p(r.wa / n).padStart(3)}% | ${r.b.padEnd(8)} ${p(r.wb / n).padStart(3)}% | ничьих ${p(r.dr / n).padStart(2)}% | мед ${String(med).padStart(5)} с | >120 с ${p(T.filter(x => x > 120).length / n).padStart(2)}% | сторона1 ${p(r.s1 / Math.max(1, r.s1 + r.s2))}% (n=${n})`); }
