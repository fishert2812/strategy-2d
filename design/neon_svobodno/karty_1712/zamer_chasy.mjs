// Шаг 4: роботы на полях-часах. Копия ../polya_vdvoem/zamer.mjs, поля из polya_chasy.json (базовые sluchaj/karusel — из polya_vdvoem.json).
// node zamer_chasy.mjs <ключ|sluchaj> N [out.jsonl] → по строке JSON на партию: итог, длина, силы раз в 2 с (sim.js → sila), хозяева богатых планет.
// N посевов × обе стороны. SEED0 — сдвиг посевов, GEST — темп жеста (как в svod.sh). POLYA — другой файл полей (проба правки).
import { appendFileSync } from 'node:fs';
import { play, cfg } from '../duel/strat.mjs';
import { SIM } from '../duel/duel.mjs';
import { pole as najti } from './obshchee.mjs';
const [k, N = 20, out] = process.argv.slice(2);
const pole = k === 'sluchaj' ? null : najti(k); if (k !== 'sluchaj' && !pole) throw new Error('нет поля ' + k);
const S8 = (process.env.STRATS || 'adapt igla veer counter chit').split(' ');
for (let i = 0; i < +N; i++) for (const sw of [0, 1]) {
  const a = S8[i % S8.length], b = S8[Math.floor(i / S8.length) % S8.length], seed = 5000 + (+process.env.SEED0 || 0) + i;
  const P = cfg(Q => { if (pole) { Q.ur = { doma: pole.doma, chervo: null }; Q.svUr = pole.sv; } });
  const g = { k, seed, sw, sily: [], bog: null, hoz: [] }; let sled = 0;
  P.__nabl = S => { if (!g.bog) { g.bog = S.doma.filter(d => d.tip !== 'hq' && d.n >= 14).map(d => d.id); g.hoz = g.bog.map(() => [[0, 0]]); }
    g.bog.forEach((id, j) => { const v = S.doma[id].vlad, h = g.hoz[j]; if (h[h.length - 1][1] !== v) h.push([+S.t.toFixed(1), v]); });
    if (S.t >= sled) { sled += 2; g.sily.push([+S.t.toFixed(1), Math.round(SIM.sila(S, 1)), Math.round(SIM.sila(S, 2))]); } };
  const r = sw ? play(seed, b, a, P) : play(seed, a, b, P);
  const o = { k, seed, sw, itog: r.itog, t: +r.t.toFixed(1), sily: g.sily, hoz: g.hoz };
  if (out) appendFileSync(out, JSON.stringify(o) + '\n'); else console.log(JSON.stringify(o));
}
