import { readFileSync } from 'node:fs';
import { novayaPartiya, shag } from '../../../proby/neon/svobodno/sim.js';
import { vybrat, primenit } from '../../../proby/neon/svobodno/opyty.js';
const RAW = JSON.parse(readFileSync(new URL('../../../proby/neon/svobodno/neon.json', import.meta.url)));
const zak = process.argv[2] || null; const P = primenit(RAW, vybrat(RAW.opyty, {}, zak)); delete P.sshibka;
let vsego = 0, tuda = 0; const prich = {};
for (let seed = 1; seed <= 30; seed++) { const S = novayaPartiya(P, seed + 100), zhiv = new Map();
  while (!S.itog && S.t < 90) { const byli = new Map(S.voiny.map(w => [w.id, w])); shag(S, P, 1 / 30);
    for (const w of S.voiny) if (w.sv && !zhiv.has(w.id)) zhiv.set(w.id, { v: w.v, vl: w.vlad, vlCel: w.v >= 0 ? S.doma[w.v].vlad : -1 });
    for (const [id, z] of zhiv) { const w = byli.get(id); if (w && !S.voiny.includes(w) || w && w.ubit) { zhiv.delete(id); vsego++;
        let gde = -1, best = 9; for (const d of S.doma) { const L = Math.hypot(d.x - w.x, d.y - w.y); if (L < best) { best = L; gde = d.id; } } if (best > 1.2) gde = -1;
        if (gde === z.v) tuda++; else { const k = (z.v < 0 ? 'прогноз мимо/камень → ' : 'прогноз планета → ') + (gde < 0 ? 'пропала' : 'другая планета'); prich[k] = (prich[k] || 0) + 1; } } }
    S.sob.length = 0; } }
console.log(zak || 'без закона', 'искр', vsego, 'по прогнозу', (100 * tuda / vsego).toFixed(1) + '%', prich);
