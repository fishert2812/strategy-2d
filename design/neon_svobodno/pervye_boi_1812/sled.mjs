// След одной партии: node sled.mjs <файл|bylo> <бой> <seed> [робот=blizh] — раз в секунду владельцы и искры, выстрелы игрока и соперника.
import { readFileSync } from 'node:fs';
import { shag, poslat } from '../../../proby/neon/svobodno/sim.js';
import * as NT from '../../../proby/neon/svobodno/natyag.js';
import { J, NJ, RAW, MJ, MESTA, sobrat } from '../polya/pole_ur.mjs';
const [REZH, BOI, SEED = '1', tip = 'blizh'] = process.argv.slice(2), M = +BOI - 1, seed = +SEED;
const UJ = J('urovni.json'), U0 = JSON.parse(JSON.stringify(RAW.uroki.uzly['1']));
if (REZH !== 'bylo') { const K = JSON.parse(readFileSync(new URL(REZH, import.meta.url))), k = K['1.' + BOI]; if (K._uchenik) Object.assign(RAW.svob.bot.uchenik, K._uchenik); if (k) { const { urok, trudnost, ...lv } = k; UJ.bloki[0].urovni[M] = lv; if (trudnost != null) MJ.trudnost_ur['1.' + BOI] = trudnost; if (urok) RAW.uroki.uzly['1'] = { ...U0, ...urok }; } }
const rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const { S, P, nt } = sobrat(UJ, MESTA[M], seed), r = rng(seed * 7 + 3); P.svob.tetiva.vkl = true; let t = 1 + r(), sek = 0; const p0 = poslat;
const pos = (S, P, iz, v, a, tk) => { const n = p0(S, P, iz, v, a, tk); if (n) console.log(S.t.toFixed(1), (S.doma[iz].vlad === 1 ? 'Я ' : 'ОН') + ' залп', iz, '→', tk ? tk.x.toFixed(1) + ',' + tk.y.toFixed(1) : v, 'искр', n); return n; };
while (!S.itog && S.t < 90) { const k0 = S.voiny.length; shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); for (const e of S.sob) if (e.tip === 'zahvat' || e.tip === 'vystrel' && e.vlad === 2) console.log(S.t.toFixed(1), e.tip, JSON.stringify(e)); S.sob.length = 0; if (S.itog) break;
  if (S.t >= sek) { sek += 2; console.log(S.t.toFixed(0) + 'с', S.doma.map(d => d.id + ':' + d.tip[0] + d.vlad + '=' + Math.floor(d.n)).join(' '), 'летит', S.voiny.length); }
  const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); t -= 1 / 30; if (t <= 0) { t = 2.2 * (0.6 + 0.8 * r()); const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 2); if (!moi.length) continue; const iz = hq && hq.n >= 2 && r() < 0.3 ? hq : moi.sort((a, b) => b.n - a.n)[0];
    const bl = S.doma.filter(d => d.vlad !== 1 && (tip !== 'bezhq' || d.tip !== 'hq')).sort((a, b) => Math.hypot(a.x - iz.x, a.y - iz.y) - Math.hypot(b.x - iz.x, b.y - iz.y)), ch = tip === 'blizh' ? bl[0] : bl.slice(0, 3).sort((a, b) => a.n - b.n)[0]; if (ch) pos(S, P, iz.id, -1, false, { x: ch.x, y: ch.y }); S.sob.length = 0; } }
console.log('итог', S.itog, S.t.toFixed(1));
