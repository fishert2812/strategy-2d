// Разбор chit–rush по посевам: видит ли Ядро Ядро в начале, сколько залпов дал rush, кто победил. node diag.mjs N [мод]
import { readFileSync } from 'node:fs';
import { play, STRAT } from '../duel/strat.mjs';
import { SIM } from '../duel/duel.mjs';
const B = new URL('../../../proby/neon/svobodno/', import.meta.url).pathname;
const { vybrat, primenit } = await import(B + 'opyty.js');
const [N = 100, mod = '', A = 'chit', Bs = 'rush'] = process.argv.slice(2);
const RAW = JSON.parse(readFileSync(B + 'neon.json'));
if (mod) for (const kv of mod.split(';').filter(Boolean)) { const [k, v] = kv.split('='); const p = k.split('.'); let o = RAW; for (let i = 0; i < p.length - 1; i++) o = o[p[i]] ??= {}; o[p.at(-1)] = JSON.parse(v); }
const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo;
const g = { vid: [0, 0, 0], nev: [0, 0, 0] }; let shots = 0, n = 0;
for (let i = 0; i < +N; i++) { const S0 = SIM.novayaPartiya(P, 5000 + i); const h = S0.doma.filter(d => d.tip === 'hq'); const v = SIM.vidno(S0, P, h[0], h[1]) && SIM.vidno(S0, P, h[1], h[0]);
  for (const sw of [0, 1]) { const r = sw ? play(5000 + i, Bs, A, P) : play(5000 + i, A, Bs, P); const w = r.itog === 0 ? 0 : ((r.itog === 1) !== !!sw ? 1 : 2); (v ? g.vid : g.nev)[w]++; shots += r.stats[sw ? 1 : 2].rush || 0; n++; } }
console.log(JSON.stringify({ mod, 'Ядро видит Ядро [ничья,A,B]': g.vid, 'не видит [ничья,A,B]': g.nev, 'залпов rush за партию': +(shots / n).toFixed(2) }));
