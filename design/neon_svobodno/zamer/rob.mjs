// Роботы замера «Свободный выстрел». Все пишутся за сторону 1 (zamer меняет владельцев местами для стороны 2).
// N — не знает правила: целит прямо в середину планеты, что бы ни стояло на пути. Z — знает: шлёт только туда, куда есть путь (ум соперника из копии).
// ZB — знает ещё отскок и портал: ищет луч в Ядро соперника в обход заслона.
import { poslat, rng, luch, vidno, pricel } from '../../../proby/neon/svobodno/sim.js';
import * as UM from '../../../proby/neon/svobodno/um.js';
const mezhdu = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), pol = (d, P) => Math.ceil(Math.floor(d.n) * P.posyl.dolya);
const strel = (S, P, iz, v, znaet) => P.svob && !znaet ? poslat(S, P, iz.id, -1, false, { x: v.x, y: v.y }) : poslat(S, P, iz.id, v.id);
// Рука человека (ночь 15–16.12, design/neon_svobodno/ruka/ruka.mjs): палец в RUKA.g px от планеты, дрожь RUKA.drozh px, держит RUKA.h с (случайно в пределах); ширина залпа — фокус игры за это время.
export const RUKA = { on: !!process.env.RUKA, um: !!process.env.RUKA_UM, g: 120, drozh: 5, h: [0.2, 0.7] };
const gaussR = () => Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * Math.cos(2 * Math.PI * Math.random());
export function strelRukoj(S, P, iz, v0) { const v = pricel(S, P, iz, v0) || v0, F = P.svob.fokus, PX = 390 / P.pole.shir, L = Math.hypot(v.x - iz.x, v.y - iz.y), /* целит туда же, куда знающий робот (с отскоком и поправкой на ветер), но рукой */ g = Math.min(RUKA.um && L > 6 ? 200 : RUKA.g, L * PX), a = Math.atan(gaussR() * RUKA.drozh / g), u = Math.atan2(v.y - iz.y, v.x - iz.x) + a, h = RUKA.um ? (L > 6 ? 0.8 : 0.3) : RUKA.h[0] + Math.random() * (RUKA.h[1] - RUKA.h[0]), /* um — обученная рука: к дальней цели держит до иглы, к ближней коротко */ rb = F.veer + (F.igla - F.veer) * Math.min(1, h / F.s);
  return poslat(S, P, iz.id, -1, false, { x: iz.x + Math.cos(u) * L, y: iz.y + Math.sin(u) * L, cel: -1, rb }); }

export function palec(T, naiv, sluch, seed = 1, znaet = false) { const r = rng(seed);
  return (S, P) => { const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 2), pauza = T * (0.6 + r() * 0.8); if (!moi.length) return pauza;
    const vid = (d, c) => !znaet || vidno(S, P, d, c), chuzh = S.doma.filter(d => d.vlad !== 1), q = r(); let iz, v;
    if (q < sluch) { iz = moi[Math.floor(r() * moi.length)]; const vse = S.doma.filter(d => d !== iz); v = vse[Math.floor(r() * vse.length)]; }
    else if (q < sluch + naiv) { iz = moi.slice().sort((a, b) => b.n - a.n)[0]; v = chuzh.slice().sort((a, b) => mezhdu(a, iz) - mezhdu(b, iz))[0]; }
    else { const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), nadoHq = hq ? (hq.n + 3) * (P.doma.hq.bronya || 1) : 1e9, bol = moi.slice().sort((a, b) => b.n - a.n)[0];
      if (hq && moi.reduce((a, d) => a + pol(d, P), 0) >= nadoHq * 1.15 && vid(bol, hq)) { iz = bol; v = hq; }
      else { let l = null; for (const c of chuzh) for (const d of moi) { const put = mezhdu(d, c) / P.voin.skorost, nado = (c.n + (c.vlad ? P.doma[c.tip].rost * put : 0)) * (P.doma[c.tip].bronya || 1) + 1; if (pol(d, P) < nado) continue; const ves = (P.doma[c.tip].cena || 1) / (nado + put * 2); if ((!l || ves > l.ves) && vid(d, c)) l = { iz: d, v: c, ves }; }
        if (l) { iz = l.iz; v = l.v; } else { iz = bol; if (iz.n < 0.9 * P.doma[iz.tip].potolok) return pauza * 0.5; v = chuzh.filter(c => vid(iz, c)).sort((a, b) => mezhdu(a, iz) - mezhdu(b, iz))[0]; } } }
    if (iz && v) { if (RUKA.on && P.svob && v.vlad !== 1) strelRukoj(S, P, iz, v); else strel(S, P, iz, v, znaet); } return pauza; }; }
// Обход: с самой полной планеты перебираем лучи веером; берём тот, что приходит в Ядро соперника (отскок, портал), если половины хватает его взять.
function obhod(S, P) { const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); if (!hq || !P.svob) return 0;
  for (const d of S.doma.filter(d => d.vlad === 1 && !d.ochered.length).sort((a, b) => b.n - a.n).slice(0, 2)) { if (pol(d, P) < (hq.n + 2) * (P.doma.hq.bronya || 1)) continue;
    for (let a = 0; a < 48; a++) { const f = a * 0.1309, x = d.x + Math.cos(f) * 3, y = d.y + Math.sin(f) * 3; if (luch(S, P, d, x, y).dom === hq.id) return poslat(S, P, d.id, -1, false, { x, y }); } }
  return 0; }
export function umnyj(T, ruk, umno, seed, znaet = true, bank = false) { const r = rng(seed + 5), p = palec(T, 0.03, 0.02, seed, znaet);
  return (S, P) => { if (bank && obhod(S, P)) return T * (0.6 + r() * 0.8);
    if (znaet && r() < umno) { const h = UM.hod(S, P, 1, ruk); if (h && RUKA.on && P.svob && h.c.vlad !== 1) { let n = 0; for (const d of h.ist) n += strelRukoj(S, P, d, h.c); if (n) return T * (0.6 + r() * 0.8); } else if (h && UM.sdelat(S, P, h)) { S.sob.pop(); return T * (0.6 + r() * 0.8); } } return p(S, P); }; }
export const ROB = {};
for (const [im, T] of [['06', 0.6], ['12', 1.2], ['18', 1.8]]) { ROB['Z' + im] = s => umnyj(T, 1, 0.8, s); ROB['N' + im] = s => umnyj(T, 1, 0.8, s, false); ROB['B' + im] = s => umnyj(T, 1, 0.8, s, true, true); }
ROB.R = s => umnyj(1.6, 3, 0.8, s); ROB.RN = s => umnyj(1.6, 3, 0.8, s, false); ROB.RB = s => umnyj(1.6, 3, 0.8, s, true, true); // «как Роман»: касание раз в 1,6 с, до 3 планет за жест
ROB.D18 = s => umnyj(1.8, 1, 1.0, s); ROB.H06 = s => umnyj(0.6, 1, 0.3, s); // думает и не спешит / спешит и думает редко
ROB.Nic = () => () => 1e9; // не делает ничего
ROB.Raz = () => { let k = 0; return (S, P) => { if (!k++) { const m = S.doma.filter(d => d.vlad === 1).sort((a, b) => b.n - a.n)[0], c = m && S.doma.filter(d => d.vlad !== 1).sort((a, b) => mezhdu(a, m) - mezhdu(b, m))[0]; if (c) poslat(S, P, m.id, c.id); } return 1e9; }; }; // один залп в ближнюю чужую планету и больше ничего: проверка «партия кончается» (test_svob_konec)
ROB.Rom = s => umnyj(1.15, 3, 0.8, s); // рука Романа по журналам 21–22.12 (av4q9etw): пауза 1,2 с в середине, дрожь брать 8. Побед с первой попытки 77 % (у Романа в блоках 10–15 — 83 %)
