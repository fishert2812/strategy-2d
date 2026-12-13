// um2.js = um.js + знание правил-кандидатов (D.znaet). Без D.znaet расчёт как в игре.
import { readFileSync, writeFileSync } from 'node:fs';
let s = readFileSync('um.orig.js', 'utf8'); let n = 0;
const zam = (a, b) => { if (!s.includes(a)) throw new Error('нет: ' + a.slice(0, 70)); s = s.replace(a, b); n++; };
zam(`import { poslat } from './sim.js';`, `import { poslat, mnLico } from './sim.js';
const vesZ = (S, D, d) => D.znaet && D.zaryad ? 1 + (D.zaryad.k - 1) * Math.max(0, Math.min(1, (S.t - (d.posT ?? -99) - D.zaryad.s0) / (D.zaryad.s - D.zaryad.s0))) : 1;
export const licoK = (d, c) => { const l = mezhdu(d, c) || 1; return { lx: (c.x - d.x) / l, ly: (c.y - d.y) / l }; };`);
zam(`v(w.v, { t: Math.max(0, Math.hypot(c.x - w.x, c.y - w.y) - D.voin.doshel) / w.sk, vlad: w.vlad, k: 1 });`,
    `v(w.v, { t: Math.max(0, Math.hypot(c.x - w.x, c.y - w.y) - D.voin.doshel) / w.sk, vlad: w.vlad, k: 1, ox: w.ox ?? w.x, oy: w.oy ?? w.y, ves: D.znaet ? w.ves || 1 : 1 }); }`.replace(/ }$/, ''));
zam(`v(o.v, { t: zhdat + i * D.voin.vyhod_s + p, vlad: d.vlad, k: 1 });`, `v(o.v, { t: zhdat + i * D.voin.vyhod_s + p, vlad: d.vlad, k: 1, ox: d.x, oy: d.y, ves: D.znaet ? o.ves || 1 : 1 });`);
zam(`  return P;
}`, `  if (D.znaet && D.nit) for (const d of S.doma) if (d.vlad && d.nit != null) { const r = D.doma[d.tip].rost * (D.nit.dolya || 1), c = S.doma[d.nit], p = put(D, d, c), do_ = Math.min(d.nitDo - S.t, D.um.vidit_s); for (let i = 1; i / r <= do_; i++) v(d.nit, { t: i / r + p, vlad: d.vlad, k: 1, ox: d.x, oy: d.y, ves: 1 }); } // нить: рост планеты уходит по нити
  return P;
}`);
zam(`export function prognoz(D, c, sob, T, minus = 0) {
  const R = D.doma[c.tip], br = R.bronya || 1; let vlad = c.vlad, n = c.n - minus, t = 0, pal = -1;`,
    `export function prognoz(D, c, sob, T, minus = 0, lico = null) {
  const R0 = D.doma[c.tip], E = D.znaet && D.etazhi && c.et ? D.etazhi : null, R = E ? { ...R0, rost: R0.rost * Math.pow(E.rost_k, c.et), potolok: R0.potolok + E.potolok_plus * c.et } : R0, br = R.bronya || 1; let vlad = c.vlad, n = c.n - minus, t = 0, pal = -1;
  let lx = lico ? lico.lx : c.lx, ly = lico ? lico.ly : c.ly; const zn = D.znaet && D.lico;`);
zam(`if (e.vlad === vlad) n += e.k; else { n -= e.k / br; if (n < 0) { if (pal < 0 && vlad === c.vlad) pal = t; n = 1; vlad = e.vlad; } } }`,
    `if (e.vlad === vlad) n += e.k; else { n -= e.k * (e.ves || 1) * (zn && vlad && e.ox != null ? mnLico(D, { x: c.x, y: c.y, vlad, tip: c.tip }, e.ox, e.oy, lx, ly) : 1) / br; if (n < 0) { if (pal < 0 && vlad === c.vlad) pal = t; n = 1; vlad = e.vlad; lx = ly = null; if (zn && D.lico.zahvat === 'vpered' && e.ox != null) { const q = licoK({ x: e.ox, y: e.oy }, c); lx = q.lx; ly = q.ly; } } } }`);
// источник: после посыла лицо источника смотрит на цель — знающий проверяет, что источник выстоит
zam(`ist.push(d); poslano += k; tPosl = Math.max(tPosl, t); for (let i = 0; i < k; i++) proba.push({ t: i * D.voin.vyhod_s + put(D, d, c), vlad: kto, k: 1 });`,
    `if (D.znaet && D.lico && !svob.get(d.id).uvod && (D.lico.svoi || c.vlad !== kto) && prognoz(D, d, P[d.id], U.vidit_s, uhodit(d) + k, licoK(d, c)).vlad !== kto) continue;
      if (D.znaet && D.etazhi && d.tip !== 'hq' && (d.et || 0) < D.etazhi.max && d.n >= 0.8 * D.etazhi.F && !svob.get(d.id).uvod && !(c.vlad === kto)) continue; // копит этаж — не трогать (кроме защиты)
      const wz = vesZ(S, D, d); ist.push(d); poslano += k; tPosl = Math.max(tPosl, t); for (let i = 0; i < k; i++) proba.push({ t: i * D.voin.vyhod_s + put(D, d, c), vlad: kto, k: 1, ox: d.x, oy: d.y, ves: wz });`);
// разворот: планета падёт, но устоит, если пошлёт в сторону удара (лицом к врагу)
zam(`  return luch;
}`, `  if (D.znaet && D.lico) for (const d of moi) { if (d.tip === 'hq' && !D.lico.hq) continue; const k = polovina(D, d); if (k < 1) continue; const tak = prognoz(D, d, P[d.id], U.vidit_s, uhodit(d)); if (tak.vlad === kto) continue;
    let lc = null; for (const c of S.doma) { if (c === d || (!D.lico.svoi && c.vlad === kto)) continue; const q = prognoz(D, d, P[d.id], U.vidit_s, uhodit(d) + k, licoK(d, c)); if (q.vlad === kto && q.pal < 0 && (!lc || (c.vlad !== kto) > lc.chuzh || q.n > lc.n)) lc = { c, n: q.n, chuzh: c.vlad !== kto }; }
    if (lc) { const ves = (B.cena[d.tip] ?? D.doma[d.tip].cena) * (U.ves.zashchita || 1) / (1 + 2); if (!luch || ves > luch.ves) luch = { c: lc.c, ist: [d], vid: 'razvorot', ves }; } }
  return luch;
}`);
writeFileSync('um2.js', s); console.log('правок', n);
