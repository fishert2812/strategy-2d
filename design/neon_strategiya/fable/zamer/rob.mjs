// Роботы замера. Все пишутся за сторону 1 (zamer меняет владельцев местами для стороны 2).
import { poslat, rng } from './sim.js';
import * as UM from './um2.js';
const mezhdu = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), pol = (d, P) => Math.ceil(Math.floor(d.n) * P.posyl.dolya);
export function palec(T, naiv, sluch, seed = 1) { const r = rng(seed);
  return (S, P) => { const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 2), pauza = T * (0.6 + r() * 0.8); if (!moi.length) return pauza;
    const chuzh = S.doma.filter(d => d.vlad !== 1), q = r(); let iz, v;
    if (q < sluch) { iz = moi[Math.floor(r() * moi.length)]; const vse = S.doma.filter(d => d !== iz); v = vse[Math.floor(r() * vse.length)]; }
    else if (q < sluch + naiv) { iz = moi.slice().sort((a, b) => b.n - a.n)[0]; v = chuzh.slice().sort((a, b) => mezhdu(a, iz) - mezhdu(b, iz))[0]; }
    else { const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), nadoHq = hq ? (hq.n + 3) * (P.doma.hq.bronya || 1) : 1e9;
      if (hq && moi.reduce((a, d) => a + pol(d, P), 0) >= nadoHq * 1.15) { iz = moi.slice().sort((a, b) => b.n - a.n)[0]; v = hq; }
      else { let luch = null; for (const c of chuzh) for (const d of moi) { const put = mezhdu(d, c) / P.voin.skorost, nado = (c.n + (c.vlad ? P.doma[c.tip].rost * put : 0)) * (P.doma[c.tip].bronya || 1) + 1; if (pol(d, P) < nado) continue; const ves = (P.doma[c.tip].cena || 1) / (nado + put * 2); if (!luch || ves > luch.ves) luch = { iz: d, v: c, ves }; }
        if (luch) { iz = luch.iz; v = luch.v; } else { iz = moi.slice().sort((a, b) => b.n - a.n)[0]; if (iz.n < 0.9 * P.doma[iz.tip].potolok) return pauza * 0.5; v = chuzh.slice().sort((a, b) => mezhdu(a, iz) - mezhdu(b, iz))[0]; } } }
    if (iz && v) poslat(S, P, iz.id, v.id); return pauza; }; }
// умный: с долей umno ходит по прогнозу um (как ум соперника в игре), иначе пальцем. znaet — прогноз знает правило режима.
// снабжение: тыловая планета без нити тянет нить к своей планете ближе к Ядру соперника
function snab(S, P) { const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); if (!hq) return null; const moi = S.doma.filter(d => d.vlad === 1); let luch = null;
  for (const d of moi) { if (d.nit != null || d.n < 6 || d.ochered.length) continue; const c = moi.filter(c => c !== d && mezhdu(c, hq) < mezhdu(d, hq) - 1).sort((a, b) => mezhdu(a, d) - mezhdu(b, d))[0]; if (c && (!luch || d.n > luch.d.n)) luch = { d, c }; }
  return luch; }
export function umnyj(T, ruk, umno, seed, znaet = false, sn = 0) { const r = rng(seed + 5), p = palec(T, 0.03, 0.02, seed); let Pz = null, P0 = null;
  return (S, P) => { if (P0 !== P) { P0 = P; Pz = znaet ? { ...P, znaet: true } : P; }
    if (r() < umno) { const h = UM.hod(S, Pz, 1, ruk); if (sn && (!h || (h.vid !== 'zashchita' && h.vid !== 'razvorot' && r() < sn))) { const q = snab(S, P); if (q) { poslat(S, P, q.d.id, q.c.id); return T * (0.6 + r() * 0.8); } } if (h && UM.sdelat(S, P, h)) { S.sob.pop(); return T * (0.6 + r() * 0.8); } } return p(S, P); }; }
export const ROB = {};
for (const [im, T] of [['06', 0.6], ['12', 1.2], ['18', 1.8], ['30', 3.0]]) { ROB['U' + im] = s => umnyj(T, 1, 0.8, s); ROB['Z' + im] = s => umnyj(T, 1, 0.8, s, true); }
ROB.R = s => umnyj(1.6, 3, 0.8, s); ROB.RZ = s => umnyj(1.6, 3, 0.8, s, true); // «как Роман»: касание раз в 1,6 с, до 3 планет за жест
ROB.P12 = s => palec(1.2, 0.03, 0.02, s); ROB.P25 = s => palec(2.5, 0.08, 0.04, s);
ROB.D18 = s => umnyj(1.8, 1, 1.0, s, true); ROB.H06 = s => umnyj(0.6, 1, 0.3, s, true); // думает и не спешит / спешит и думает редко (оба знают правило)
ROB.D12 = s => umnyj(1.2, 1, 1.0, s, true); ROB.H12 = s => umnyj(1.2, 1, 0.3, s, true);
ROB.R08 = s => umnyj(0.8, 3, 0.8, s, true); ROB.R24 = s => umnyj(2.4, 3, 0.8, s, true);
ROB.V06 = s => umnyj(0.6, 8, 0.8, s, true); ROB.V18 = s => umnyj(1.8, 8, 0.8, s, true);

ROB.S12 = s => umnyj(1.2, 1, 0.8, s, true, 0.5); ROB.S18 = s => umnyj(1.8, 1, 0.8, s, true, 0.5); ROB.S06 = s => umnyj(0.6, 1, 0.8, s, true, 0.5); ROB.RS = s => umnyj(1.6, 3, 0.8, s, true, 0.5);
ROB.SD18 = s => umnyj(1.8, 1, 1.0, s, true, 0.5);
// знание этажей по Opus: жест с планеты, что копит этаж (n >= 0,8 F, этажей меньше max), отменяется
function etZn(u) { return (S, P) => { const E = P.etazhi, dl = S.doma.map(d => d.ochered.length), pz = u(S, P); if (E) for (const d of S.doma) if (d.vlad === 1 && d.tip !== 'hq' && d.ochered.length > dl[d.id] && (d.et || 0) < E.max && d.n >= 0.8 * E.F) d.ochered.pop(); return pz; }; }
ROB.E12 = s => etZn(umnyj(1.2, 1, 0.8, s)); ROB.RE = s => etZn(umnyj(1.6, 3, 0.8, s)); ROB.ED18 = s => etZn(umnyj(1.8, 1, 1.0, s)); ROB.E06 = s => etZn(umnyj(0.6, 1, 0.8, s)); ROB.E18 = s => etZn(umnyj(1.8, 1, 0.8, s));
// Стили Opus (Натиск, Строитель, Сторож) — перенос из strat_roboty.mjs, темп 1,2 с, одна планета за жест. Правил режима не знают (кроме этажей у Строителя).
const polU = (P, d) => UM.polovina(P, d), temp = (T, r) => T * (0.6 + r() * 0.8);
function sreda(S, P) { const E = P.etazhi, rost = d => P.doma[d.tip].rost * (E && d.et ? Math.pow(E.rost_k, d.et) : 1), pot = d => P.doma[d.tip].potolok + (E && d.et ? E.potolok_plus * d.et : 0);
  const vPuti = {}; for (const w of S.voiny) if (w.vlad === 1) vPuti[w.v] = (vPuti[w.v] || 0) + 1; for (const d of S.doma) if (d.vlad === 1) for (const o of d.ochered) vPuti[o.v] = (vPuti[o.v] || 0) + o.ost;
  const nado = (d, c) => { const put = mezhdu(d, c) / P.voin.skorost; return Math.min(pot(c), c.n + (c.vlad ? rost(c) * put : 0)) * (P.doma[c.tip].bronya || 1) + 1 - (vPuti[c.id] || 0); };
  const moi = S.doma.filter(d => d.vlad === 1), hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), dom = S.doma.find(d => d.tip === 'hq' && d.vlad === 1);
  return { rost, pot, nado, moi, hq, dom }; }
function natisk(T, seed) { const r = rng(seed + 101);
  return (S, P) => { const E = sreda(S, P), moi = E.moi.filter(d => polU(P, d) >= 2); if (!moi.length) return temp(T, r); let luch = null;
    if (E.hq) for (const d of moi) if (polU(P, d) >= E.nado(d, E.hq) && (!luch || mezhdu(d, E.hq) < luch.L)) luch = { d, c: E.hq, L: mezhdu(d, E.hq) };
    if (!luch) for (const c of S.doma) { if (c.vlad === 1) continue; for (const d of moi) { const L = mezhdu(d, c); if (polU(P, d) >= E.nado(d, c) && E.nado(d, c) > 0 && (!luch || L < luch.L)) luch = { d, c, L }; } }
    if (!luch) { const d = moi.slice().sort((a, b) => b.n - a.n)[0], vr = S.doma.filter(c => c.vlad !== 1 && c.tip !== 'hq').sort((a, b) => (a.vlad === 2 ? 0 : 1.5) + mezhdu(a, d) - (b.vlad === 2 ? 0 : 1.5) - mezhdu(b, d))[0] || E.hq; if (d.n >= 8 && vr) luch = { d, c: vr }; }
    if (luch) poslat(S, P, luch.d.id, luch.c.id); return temp(T, r); }; }
function stroitel(T, seed, k = 1.5) { const r = rng(seed + 202);
  return (S, P) => { const E = sreda(S, P), Et = P.etazhi, moi = E.moi.filter(d => polU(P, d) >= 2); if (!moi.length) return temp(T, r);
    const mozhet = d => !Et || d.tip === 'hq' || (d.et || 0) >= Et.max || d.n - polU(P, d) >= Et.F, polna = d => d.n >= 0.8 * E.pot(d);
    let luch = null; const vzyat = (d, c, L) => { if (!luch || L < luch.L) luch = { d, c, L }; };
    if (E.hq) for (const d of moi) if (mozhet(d) && polU(P, d) >= k * E.nado(d, E.hq)) vzyat(d, E.hq, mezhdu(d, E.hq));
    if (!luch) for (const c of S.doma) if (c.vlad === 0 && E.nado(moi[0], c) > 0) for (const d of moi) if (mozhet(d) && polU(P, d) >= 1.15 * E.nado(d, c)) vzyat(d, c, mezhdu(d, c));
    if (!luch) for (const c of S.doma) if (c.vlad === 2 && c.tip !== 'hq') for (const d of moi) if (mozhet(d) && polna(d) && polU(P, d) >= k * E.nado(d, c) && E.nado(d, c) > 0) vzyat(d, c, mezhdu(d, c));
    if (!luch) { const d = moi.filter(d => d.n >= E.pot(d) - 1 && mozhet(d)).sort((a, b) => b.n - a.n)[0];
      if (d) { const fr = E.hq || d, svoya = E.moi.filter(o => o !== d && o.n < 0.8 * E.pot(o)).sort((a, b) => mezhdu(a, fr) - mezhdu(b, fr))[0], vr = S.doma.filter(c => c.vlad !== 1).sort((a, b) => mezhdu(a, d) - mezhdu(b, d))[0]; luch = { d, c: svoya || vr }; } }
    if (luch && luch.c) poslat(S, P, luch.d.id, luch.c.id); return temp(T, r); }; }
function storozh(T, seed, blizko = 4.6) { const r = rng(seed + 303);
  return (S, P) => { const E = sreda(S, P), moi = E.moi.filter(d => polU(P, d) >= 2); if (!moi.length || !E.dom) return temp(T, r);
    const h = UM.hod(S, P, 1, 1, false, true); if (h && h.c.vlad === 1) { poslat(S, P, h.ist[0].id, h.c.id); return temp(T, r); }
    let luch = null; const vzyat = (d, c, L) => { if (!luch || L < luch.L) luch = { d, c, L }; };
    if (E.hq) for (const d of moi) if (polU(P, d) >= 1.1 * E.nado(d, E.hq)) vzyat(d, E.hq, 0);
    if (!luch) for (const c of S.doma) if (c.vlad === 2 && c.tip !== 'hq' && (c.n < 0.35 * E.pot(c) || c.ochered.length)) for (const d of moi) { const n = E.nado(d, c); if (n > 0 && polU(P, d) >= 1.2 * n) vzyat(d, c, mezhdu(d, c)); }
    if (!luch) for (const c of S.doma) if (c.vlad === 0 && mezhdu(c, E.dom) <= blizko) for (const d of moi) { const n = E.nado(d, c); if (n > 0 && polU(P, d) >= 1.1 * n) vzyat(d, c, mezhdu(d, c)); }
    if (!luch) { const dal = moi.filter(d => d !== E.dom && mezhdu(d, E.dom) > blizko && d.n >= 8).sort((a, b) => b.n - a.n)[0];
      if (dal) { const k = E.dom.n < E.pot(E.dom) - 5 ? E.dom : E.moi.filter(o => o !== dal && mezhdu(o, E.dom) <= blizko && o.n < E.pot(o) - 5).sort((a, b) => mezhdu(a, E.dom) - mezhdu(b, E.dom))[0]; if (k) luch = { d: dal, c: k }; } }
    if (!luch) { const d = moi.filter(d => d.n >= E.pot(d) - 1).sort((a, b) => b.n - a.n)[0]; if (d) { const vr = S.doma.filter(c => c.vlad !== 1).sort((a, b) => mezhdu(a, d) - mezhdu(b, d))[0]; if (vr) luch = { d, c: vr }; } }
    if (luch) poslat(S, P, luch.d.id, luch.c.id); return temp(T, r); }; }
ROB.N = s => natisk(1.2, s); ROB.St = s => stroitel(1.2, s); ROB.Sh = s => storozh(1.2, s);
ROB.ZE12 = s => etZn(umnyj(1.2, 1, 0.8, s, true)); ROB.RZE = s => etZn(umnyj(1.6, 3, 0.8, s, true));
