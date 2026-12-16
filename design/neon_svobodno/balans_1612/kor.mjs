// Сколько ударов искрами из открытого коридора (×skor, ×ves) за партию у каждой стороны и кто победил. node kor.mjs A B N "мод"
import { readFileSync } from 'node:fs';
import { play, STRAT } from '../duel/strat.mjs';
import './strat_plus.mjs';
const B = new URL('../../../proby/neon/svobodno/', import.meta.url).pathname;
const { vybrat, primenit } = await import(B + 'opyty.js');
const [a, b, N = 50, mod = ''] = process.argv.slice(2);
const RAW = JSON.parse(readFileSync(B + 'neon.json'));
if (mod) for (const kv of mod.split(';').filter(Boolean)) { const [k, v] = kv.split('='); const p = k.split('.'); let o = RAW; for (let i = 0; i < p.length - 1; i++) o = o[p[i]] ??= {}; o[p.at(-1)] = JSON.parse(v); }
const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo;
const s = { korA: 0, korB: 0, wa: 0, wb: 0, n: 0, A: {}, B: {} };
for (let i = 0; i < +N; i++) for (const sw of [0, 1]) { const r = sw ? play(9000 + i, b, a, P) : play(9000 + i, a, b, P); const sa = sw ? 2 : 1, sb = 3 - sa; s.korA += r.korHit[sa]; s.korB += r.korHit[sb]; s.n++; if (r.itog === sa) s.wa++; else if (r.itog === sb) s.wb++;
  for (const [k, v] of Object.entries(r.stats[sa])) s.A[k] = (s.A[k] || 0) + v; for (const [k, v] of Object.entries(r.stats[sb])) s.B[k] = (s.B[k] || 0) + v; }
const f = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +(v / s.n).toFixed(1)]));
console.log(mod || 'исходно', a, s.wa, b, s.wb, '| искр из коридора за партию', a, (s.korA / s.n).toFixed(1), b, (s.korB / s.n).toFixed(1), '| залпы', a, JSON.stringify(f(s.A)), b, JSON.stringify(f(s.B)));
