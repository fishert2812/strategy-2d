// Накладывает правила-кандидаты на копию sim.js. Без ключа в D игра как сейчас.
import { readFileSync, writeFileSync } from 'node:fs';
let s = readFileSync('sim.orig.js', 'utf8'); let n = 0;
const zam = (a, b) => { if (!s.includes(a)) throw new Error('нет: ' + a.slice(0, 60)); s = s.replace(a, b); n++; };
// общий множитель урона
s += `
// --- кандидаты режима «Стратегия» (проба, не игра) ---
export function mnLico(D, c, ox, oy, lx = c.lx, ly = c.ly) { const L = D.lico; if (!L || !c.vlad || lx == null || (c.tip === 'hq' && !L.hq)) return 1;
  const dx = ox - c.x, dy = oy - c.y, l = Math.hypot(dx, dy) || 1, cs = (dx * lx + dy * ly) / l; return cs >= L.cos0 ? 1 / L.shchit : cs <= -L.cosB ? L.spina : 1; }
function mnozh(S, D, w, c) { let m = mnLico(D, c, w.ox ?? w.x, w.oy ?? w.y) * (w.ves || 1);
  if (D.svezh && c.vlad && c.svezhDo > S.t) m /= D.svezh.k;
  if (D.kleshchi && c.vlad && c.tip !== 'hq') { const K = D.kleshchi, dx = (w.ox ?? w.x) - c.x, dy = (w.oy ?? w.y) - c.y, l = Math.hypot(dx, dy) || 1, H = (c.hits || (c.hits = [])).filter(h => h.t >= S.t - K.okno && h.vlad === w.vlad); if (H.some(h => (h.dx * dx + h.dy * dy) / l <= K.cos)) m *= K.k; H.push({ t: S.t, dx: dx / l, dy: dy / l, vlad: w.vlad }); c.hits = H.slice(-12); }
  return m; }
`;
// посыл: лицо, заряд, поток
zam(`iz.ochered.push({ v: vId, ost: k, t: 0, dar });`,
 `const ves = D.zaryad ? 1 + (D.zaryad.k - 1) * Math.max(0, Math.min(1, (S.t - (iz.posT ?? -99) - D.zaryad.s0) / (D.zaryad.s - D.zaryad.s0))) : 1; iz.posT = S.t;
  if (D.lico && (D.lico.svoi || v.vlad !== iz.vlad)) { const l = mezhdu(iz, v) || 1; iz.lx = (v.x - iz.x) / l; iz.ly = (v.y - iz.y) / l; }
  if (D.nit && (D.nit.kuda !== 'svoi' || v.vlad === iz.vlad) && !(D.nit.bezHq && v.tip === 'hq' && v.vlad !== iz.vlad)) { iz.nak = 0; iz.nit = vId; iz.nitDo = S.t + D.nit.zhivet_s; iz.derzh = Math.max(D.nit.min || 1, Math.floor(iz.n) - zanyato - k); } S.zh = S.zh || { 1: 0, 2: 0 }; S.zh[iz.vlad]++;
  iz.ochered.push({ v: vId, ost: k, t: 0, dar, ves });`);
// рост: этажи
zam(`const T = D.doma[d.tip];
    if (d.vlad && d.n < T.potolok) d.n = Math.min(T.potolok, d.n + T.rost * dt *`,
 `const T0 = D.doma[d.tip], E = D.etazhi; if (E && d.tip !== 'hq' && d.vlad) { if (d.n >= E.F) { d.etT = (d.etT || 0) + dt; if (d.etT >= E.derzhat_s && (d.et || 0) < E.max) { d.et = (d.et || 0) + 1; d.etT = 0; } } else d.etT = 0; }
    const T = E && d.et ? { ...T0, rost: T0.rost * Math.pow(E.rost_k, d.et), potolok: T0.potolok + E.potolok_plus * d.et } : T0;
    if (D.nit && d.vlad && d.nit != null) { if (S.t > d.nitDo || (D.nit.kuda === 'svoi' && S.doma[d.nit].vlad !== d.vlad)) { d.nit = null; if (D.lico && D.lico.nit) d.lx = d.ly = null; } else if (D.nit.dolya) { if (d.n < T0.potolok || true) { d.nak = (d.nak || 0) + T0.rost * D.nit.dolya * dt; if (d.nak >= 1 && d.n >= 2 && !d.ochered.length) { const k = Math.min(Math.floor(d.nak), Math.floor(d.n) - 1); d.nak -= k; d.ochered.push({ v: d.nit, ost: k, t: 0, dar: 0, ves: 1 }); S.nitIskr = (S.nitIskr || 0) + k; } } } else if (!d.ochered.length && Math.floor(d.n) > d.derzh) { const k = D.nit.rezhim === 'pol' ? (d.n >= D.nit.ot ? Math.ceil(Math.floor(d.n) * D.posyl.dolya) : 0) : Math.floor(d.n) - d.derzh; if (k > 0) { d.ochered.push({ v: d.nit, ost: k, t: 0, dar: 0, ves: 1 }); S.nitIskr = (S.nitIskr || 0) + k; } } }
    if (d.vlad && d.n < T.potolok) d.n = Math.min(T.potolok, d.n + T.rost * dt *`);
// искра помнит, откуда вышла, и свой вес
zam(`S.voiny.push({ id: S.sled++, vlad: d.vlad,`, `S.vyh = (S.vyh || 0) + 1; S.voiny.push({ ox: d.x + (c.x - d.x) * skok, oy: d.y + (c.y - d.y) * skok, ves: o.ves, id: S.sled++, vlad: d.vlad,`);
// захват
zam(`const byl = c.vlad; c.vlad = vlad; c.n = 1; c.ochered = []; c.strel = 0.4;`,
 `const byl = c.vlad; c.vlad = vlad; c.n = 1; c.ochered = []; c.strel = 0.4; c.lx = c.ly = null; c.nit = null; c.posT = S.t; c.hits = []; if (D.etazhi && c.et) { c.et--; c.etT = 0; } if (D.svezh && byl && byl !== vlad && c.tip !== 'hq') c.svezhDo = S.t + D.svezh.s;`);
// удар
zam(`c.n -= vesVoina(D, w) / (D.doma[c.tip].bronya || 1); c.udar = 1.2;`, `c.n -= vesVoina(D, w) * mnozh(S, D, w, c) / (D.doma[c.tip].bronya || 1); c.udar = 1.2;`);
zam(`const chej = c.vlad; if (c.n < 0) zahvatit(S, D, c, w.vlad, 0); else`,
 `const chej = c.vlad; if (c.n < 0) { zahvatit(S, D, c, w.vlad, 0); if (D.lico && D.lico.zahvat === 'vpered' && c.tip !== 'hq') { const dx = c.x - (w.ox ?? w.x), dy = c.y - (w.oy ?? w.y), l = Math.hypot(dx, dy) || 1; c.lx = dx / l; c.ly = dy / l; } } else`);
writeFileSync('sim.js', s); console.log('правок', n);
