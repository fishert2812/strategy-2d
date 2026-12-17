// Чем соперник берёт Ядро новичка: node sled14.mjs [место=3] [партий=200]. Считает по поражениям: доля ударов в Ядро с отскока (obhod hq), сколько искр было в Ядре за 1 с до падения.
import { shag, poslat } from '../../../proby/neon/svobodno/sim.js';
import * as NT from '../../../proby/neon/svobodno/natyag.js';
import { J, NJ, MESTA, klyuch, sobrat } from '../polya/pole_ur.mjs';
const [M = 3, N = 200] = process.argv.slice(2).map(Number), UJ = J('urovni.json'), rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
let por = 0, sOtsk = 0, hqN = [], perv = [], obh = 0, vr = 0, botHod = [];
for (let seed = 1; seed <= N; seed++) { const { S, P, nt } = sobrat(UJ, MESTA[M], seed), r = rng(seed * 7 + 3); P.svob.tetiva.vkl = true; let t = 1 + r(), o = 0, v = 0, ist = [], p1 = null;
  while (!S.itog && S.t < 240) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); for (const e of S.sob) { if (e.tip === 'obhod' && e.vlad === 2 && e.hq) o++; if (e.tip === 'vhod' && e.vlad === 2 && e.dom === 0) v++; if (p1 == null && e.vlad === 2 && e.tip === 'zahvat') p1 = S.t; } S.sob.length = 0;
    const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); if (hq) ist.push(hq.n); if (S.itog) break;
    t -= 1 / 30; if (t <= 0) { t = 2.2 * (0.6 + 0.8 * r()); const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 2); if (!moi.length) continue; const iz = hq && hq.n >= 2 && r() < 0.3 ? hq : moi.sort((a, b) => b.n - a.n)[0];
      const ch = S.doma.filter(d => d.vlad !== 1).sort((a, b) => Math.hypot(a.x - iz.x, a.y - iz.y) - Math.hypot(b.x - iz.x, b.y - iz.y)).slice(0, 3).sort((a, b) => a.n - b.n)[0]; if (ch) poslat(S, P, iz.id, -1, false, { x: ch.x, y: ch.y }); S.sob.length = 0; } }
  if (S.itog === 2) { por++; if (o) sOtsk++; obh += o; hqN.push(ist[Math.max(0, ist.length - 30)] || 0); perv.push(S.t); } }
const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] || 0;
console.log(`урок ${klyuch(MESTA[M])}: партий ${N}, поражений ${por}; в ${sOtsk} из них (${(sOtsk / Math.max(1, por) * 100).toFixed(0)} %) Ядро били усиленным отскоком; медиана искр в Ядре за 1 с до падения ${med(hqN).toFixed(1)}; медиана времени падения ${med(perv).toFixed(1)} с`);
const { S, P } = sobrat(UJ, MESTA[M], 1); console.log('поле:', S.doma.map(d => `${d.id}:${d.tip}/${d.vlad}/${Math.round(d.n)}@${d.x.toFixed(1)},${d.y.toFixed(1)}`).join(' '), 'камни', JSON.stringify(S.kamni), 'зеркала', JSON.stringify((S.zerkala || []).map(z => [z.s, z.y0, z.y1])), 'броня hq', P.urok && P.urok.bronya_hq, 'сон', S.botT);
