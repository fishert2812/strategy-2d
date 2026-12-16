// Одна пара стратегий: N посевов × 2 стороны (A на стороне 1 и на стороне 2), правки чисел svob ДО primenit (svob.bronya_hq доходит до doma.hq).
// node para.mjs A B N "svob.x=1;svob.y.z=2" [seed0]  → JSON строкой: победы A, B, ничьи, длины, победы стороны 1.
import { readFileSync } from 'node:fs';
import { play, STRAT } from '../duel/strat.mjs';
import './strat_plus.mjs';
const B = new URL('../../../proby/neon/svobodno/', import.meta.url).pathname;
const { vybrat, primenit } = await import(B + 'opyty.js');
const [a, b, N = 150, mod = '', s0 = 5000] = process.argv.slice(2);
const RAW = JSON.parse(readFileSync(B + 'neon.json'));
if (mod) for (const kv of mod.split(';').filter(Boolean)) { const [k, v] = kv.split('='); const p = k.split('.'); let o = RAW; for (let i = 0; i < p.length - 1; i++) o = o[p[i]] ??= {}; o[p.at(-1)] = JSON.parse(v); }
const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo;
if (!STRAT[a] || !STRAT[b]) throw new Error('нет стратегии ' + a + ' / ' + b);
const out = { a, b, mod, wa: 0, wb: 0, dr: 0, s1: 0, s2: 0, T: [] };
for (let i = 0; i < +N; i++) for (const sw of [0, 1]) { const seed = +s0 + i; const r = sw ? play(seed, b, a, P) : play(seed, a, b, P);
  if (r.itog) { if (r.itog === 1) out.s1++; else out.s2++; }
  const w = r.itog === 0 ? 0 : ((r.itog === 1) !== !!sw ? 1 : 2); if (w === 1) out.wa++; else if (w === 2) out.wb++; else out.dr++; out.T.push(r.itog ? +r.t.toFixed(1) : 999); }
console.log(JSON.stringify(out));
