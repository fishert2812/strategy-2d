// Режим боя «Дальний корень» (галочка koren, design/neon_rezhimy/rezhimy.md §1.3, А3.4; перенос опыта 9 — sim9.diff и planirovshik из zamer9.mjs).
// Только случайный «Попкорн» вне похода. Весь код зовётся при P.koren; без него игра не меняется.
// Цепь: своя мелкая планета в цепи, если до планеты цепи ≤ r (до своего Ядра ≤ r_hq). Вес корня растёт с расстоянием до своего Ядра.
// Ядро растёт на k × сумма весов корней; мелкие растут в mel раз от прежнего. Ходы соперника делает планировщик: одна цель раз в plan_s.
import { poslat, botHod } from './sim.js';
const mezhdu = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), hqKto = (S, kto) => S.doma.find(d => d.tip === 'hq' && d.vlad === kto);
export const ves = (K, hq, b) => Math.min(K.wmax, Math.max(K.wmin, Math.pow(mezhdu(hq, b) / K.r_hq, K.dal))); // вес корня
const shagCepi = (K, a, b) => mezhdu(a, b) <= (a.tip === 'hq' || b.tip === 'hq' ? K.r_hq : K.r);

// Числа партии: Ядро koren.hq поверх popkorn.hq, рост мелких × mel. Зовётся один раз на свежую копию P (после opyty.primenit).
export function prim(P) { const K = P.koren; Object.assign(P.doma.hq, K.hq); for (const t in P.doma) if (t !== 'hq') P.doma[t].rost *= K.mel; return P; }

// Цепь сторон: d.koren — в цепи, d.korenOt — от какой планеты цепи нить, d.korenVes — вес; hq.korni — сумма весов; d.korenMax — самый дальний корень стороны.
// Обрыв (АРИЗ Р-3): планеты, что были в цепи и остались у того же хозяина, но выпали из неё, — событие obryv { vlad, ids }.
export function svyazat(S, K) { const byl = S.doma.map(d => d.koren && d.tip !== 'hq' ? d.korenVlad : 0); // хозяин в прошлой цепи
  for (const d of S.doma) { d.koren = false; d.korenOt = -1; d.korenVes = 0; d.korenMax = false; }
  for (const kto of [1, 2]) { const hq = hqKto(S, kto); if (!hq) continue; hq.koren = true; const och = [hq]; let sum = 0, max = null;
    while (och.length) { const a = och.pop(); for (const b of S.doma) if (!b.koren && b.vlad === kto && shagCepi(K, a, b)) { b.koren = true; b.korenVlad = kto; b.korenOt = a.id; b.korenVes = ves(K, hq, b); sum += b.korenVes; if (!max || b.korenVes > max.korenVes) max = b; och.push(b); } }
    hq.korni = sum; if (max) max.korenMax = true; const ids = S.doma.filter((d, i) => byl[i] === kto && d.vlad === kto && !d.koren).map(d => d.id); if (ids.length && S.sob) S.sob.push({ tip: 'obryv', vlad: kto, ids }); } }

// Зацепка в sim.shag: пересчёт цепи раз в svyaz_s и рост Ядра порциями (АРИЗ Р-1): у каждого корня копилка k × вес × dt;
// полная копилка (≥ 1) отдаёт Ядру +1 и событие koren (вспышка пути), не чаще раза в vid.vsp_pauza с на сторону. На потолке копилка не выше 1.
export function kornShag(S, D, dt) { const K = D.koren, pot = D.doma.hq.potolok;
  if (S.t >= (S.svyazT || 0)) { S.svyazT = S.t + K.svyaz_s; svyazat(S, K); }
  for (const b of S.doma) { if (!b.koren || b.tip === 'hq' || !b.vlad) { b.nak = 0; continue; } const hq = hqKto(S, b.vlad); if (!hq) continue;
    b.nak = (b.nak || 0) + K.k * b.korenVes * dt; if (hq.n >= pot) { b.nak = Math.min(b.nak, 1); continue; }
    if (b.nak >= 1 && S.t >= (hq.korenT || 0)) { b.nak -= 1; hq.n = Math.min(pot, hq.n + 1); hq.korenT = S.t + K.vid.vsp_pauza; S.sob.push({ tip: 'koren', dom: b.id, vlad: b.vlad, ves: b.korenVes }); } } }

// Сумма весов цепи стороны kto, если планета bezId выпала, а sId стала своей (для цены цели).
function cepPosle(S, K, kto, bezId, sId) { const hq = hqKto(S, kto); if (!hq) return 0; const vis = new Set([hq.id]), och = [hq]; let n = 0;
  while (och.length) { const a = och.pop(); for (const b of S.doma) if (!vis.has(b.id) && b.id !== bezId && (b.vlad === kto || b.id === sId) && shagCepi(K, a, b)) { vis.add(b.id); n += ves(K, hq, b); och.push(b); } } return n; }
// Цена цели c для стороны kto: насколько вырастет своя цепь + сколько чужой цепи оборвём (× rez).
export function cennost(S, P, kto, c, ja0 = cepPosle(S, P.koren, kto, -1, -1), on0 = cepPosle(S, P.koren, 3 - kto, -1, -1)) { const K = P.koren, Z = K.plan_k, g = cepPosle(S, K, kto, -1, c.id) - ja0;
  const rez = c.vlad === 3 - kto ? on0 - cepPosle(S, K, 3 - kto, c.id, -1) - Z.sam : 0; return (g > 0 ? g : Z.pusto) + Math.max(0, rez) * Z.rez; }
export const pol = (d, P) => Math.ceil(Math.floor(d.n) * P.posyl.dolya); // сколько искр уйдёт в посыл
export const br = (P, c) => P.doma[c.tip].bronya || 1;
export const nado = (P, d, c, plyus) => (c.n + (c.vlad ? P.doma[c.tip].rost * mezhdu(d, c) / P.voin.skorost : 0)) * br(P, c) + plyus; // искр на захват с учётом роста в пути

// Один ход планировщика за сторону kto: удар в Ядро со всех планет при запасе plan_zapas, иначе лучшая цель по цене / (нужно + путь × 2).
export function plan(S, P, kto) { const K = P.koren, Z = K.plan_k, moi = S.doma.filter(d => d.vlad === kto && d.n >= 2); if (!moi.length) return;
  const ja0 = cepPosle(S, K, kto, -1, -1), on0 = cepPosle(S, K, 3 - kto, -1, -1); let luch = null;
  for (const c of S.doma) { if (c.vlad === kto) continue;
    if (c.tip === 'hq') { if (moi.reduce((a, d) => a + pol(d, P), 0) >= (c.n + Z.hq) * br(P, c) * (1 + K.plan_zapas)) { for (const d of moi) poslat(S, P, d.id, c.id); return; } continue; }
    let cen = null; for (const d of moi) { const nd = nado(P, d, c, Z.nado); if (pol(d, P) < nd) continue; if (cen == null) cen = cennost(S, P, kto, c, ja0, on0);
      const v = cen / (nd + mezhdu(d, c) / P.voin.skorost * 2); if (!luch || v > luch.v) luch = { d, c, v }; } }
  if (!luch) { botHod(S, P, kto, 0); return; } poslat(S, P, luch.d.id, luch.c.id); }

// Партия игры: встроенный бот и подстройки молчат, ходит планировщик (main.js → novaya, kadr).
export function nachalo(S, P) { S.botT = Infinity; if (P.rezh) P.rezh.vkl = false; if (S.planT == null) S.planT = P.bot.pervyj_hod_s; svyazat(S, P.koren); }
export function hod(S, P, dt) { if (S.itog) return; const K = P.koren; S.botT = Infinity; if ((S.planT -= dt) > 0) return;
  S.planT = K.plan_s * (1 - K.plan_razbros + S.r() * 2 * K.plan_razbros); plan(S, P, 2); }
// Режим только в случайной партии: не в уровне похода и у стража (ub), не на дикой ветви, не вдвоём, не на уроке и не с целью узла.
export const mozhno = o => !(o.ub || o.dk || o.vdvoem || o.urok || o.ur || o.cel);
