// Замер полей «Вдвоём» (proby/neon/svobodno/polya_vdvoem.json) роботами дуэли (../duel). node zamer.mjs <ключ|sluchaj> N → строка JSON.
// N посевов × пара стратегий × обе стороны. sluchaj — нынешнее поле «Вдвоём» (случай по посеву).
import { readFileSync } from 'node:fs';
import { play, cfg } from '../duel/strat.mjs';
const [k, N = 20] = process.argv.slice(2);
const PL = JSON.parse(readFileSync(new URL('../../../proby/neon/svobodno/polya_vdvoem.json', import.meta.url)));
const pole = PL.spisok.find(p => p.k === k);
const S8 = (process.env.STRATS || 'adapt igla veer counter chit').split(' ');
const o = { k, n: 0, w1: 0, w2: 0, dr: 0, T: [], iskr: 0, otsk: 0, port: 0, zalp: 0, zOtsk: 0, zPort: 0, obhod: 0, obhodHq: 0 };
for (let i = 0; i < +N; i++) for (const sw of [0, 1]) {
  const a = S8[i % S8.length], b = S8[Math.floor(i / S8.length) % S8.length];
  const P = cfg(Q => { if (pole) { Q.ur = { doma: pole.doma, chervo: null }; Q.svUr = pole.sv; } });
  const ws = new Map(), zs = new Map();
  P.__nabl = S => { for (const w of S.voiny) if (w.sv) { const q = ws.get(w.id) || { z: w.vlad + ':' + w.z }; if (w.otsk) q.o = 1; if (w.port != null) q.p = 1; ws.set(w.id, q); }
    for (const e of S.sob) if (e.tip === 'obhod') { o.obhod++; if (e.hq) o.obhodHq++; } };
  const r = sw ? play(5000 + (+process.env.SEED0 || 0) + i, b, a, P) : play(5000 + (+process.env.SEED0 || 0) + i, a, b, P);
  o.n++; if (r.itog === 1) o.w1++; else if (r.itog === 2) o.w2++; else o.dr++; o.T.push(r.itog ? +r.t.toFixed(1) : 999);
  for (const q of ws.values()) { o.iskr++; if (q.o) o.otsk++; if (q.p) o.port++; const z = zs.get(q.z) || {}; if (q.o) z.o = 1; if (q.p) z.p = 1; zs.set(q.z, z); }
  for (const z of zs.values()) { o.zalp++; if (z.o) o.zOtsk++; if (z.p) o.zPort++; }
}
console.log(JSON.stringify(o));
