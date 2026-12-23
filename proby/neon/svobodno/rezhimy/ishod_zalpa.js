// «Бросок» и «Сверхновая»: чем кончится залп, если отпустить палец сейчас. Пробные искры летят по настоящим правилам boj.js, счёт — общий с походом (../schet_zalpa.js).
// Руку не ведёт и линию не рисует: только говорит, каким станет число на каждой планете, куда искры придут, — и на тех, что съедят их по дороге. АРИЗ: design/rezhimy_2212/ariz_ishod_zalpa_2312.md
import { probnaya, tverdo } from '../schet_zalpa.js';
import { shag, iskra, vZalpe, gotovaZv, cvetZv, bronya, brosokChisla, zazhat, dal } from './boj.js';

// Кто и куда бросает: один расчёт для броска и для прогноза. o — ответ руки (zhest.js): ist, kuda, d, vx, vy, sk; p — палец.
// «Бросок»: собранное сбегается в последнюю планету и летит одной горстью точно по руке. В «Сверхновой» каждая планета бьёт в точку пальца, как в походе.
export function vystrely(K, k, o, p) { const sv = o.kuda, ist = o.ist, br = k === 'brosok', R = K.brosok.ruka, skoro = br && o.sk >= R[0], f = zazhat((o.sk - R[0]) / (R[1] - R[0])), mimo = ist.length > 1 ? ist.map(d => d.id) : undefined, v0 = ist.at(-1), gorst = br && !sv, bros = br ? brosokChisla(K, sv ? Math.max(f, 0.4) : f) : {}, ruk = gorst && skoro ? { ux: o.vx, uy: o.vy } : { ux: p.x - (v0 || o.d).x, uy: p.y - (v0 || o.d).y }, ven = [];
  for (const d of ist) { const kuda = sv || (gorst ? v0 : p), l = gorst && d === v0, ux = l ? ruk.ux : kuda.x - d.x, uy = l ? ruk.uy : kuda.y - d.y; if (Math.hypot(ux, uy) < 0.2) continue; ven.push({ id: d.id, ux, uy, o: gorst && !l ? { ...bros, sk: K.ruka.gorst_skor, shir: 0.03, mimo, gorst: { id: v0.id, ...ruk, sk: bros.sk, shir: bros.shir } } : { ...bros, mimo } }); }
  return ven; }

// Поле для пробы: те же планеты на тех же местах, но их нельзя взять, — видно, кто какую искру поймал. Случай заменён ровными точками; sdvig меняет, какая искра долетит первой.
function pole(S, n, sdvig) { let c = 0, z = null; const r = () => { const j = Math.floor(c / 4), m = c++ % 4; if (!m) z = probnaya((j + sdvig) % n, n); if (m === 2) return (z.b + 1) / 2; if (m === 3) return 0.5; return z.u < 0 ? Math.sqrt(1 + z.u) / 2 : 1 - Math.sqrt(1 - z.u) / 2; };
  return { K: S.K, R: S.R, r: () => zazhat(r()), t: S.t, pl: S.pl.map(d => ({ ...d, n: 1e6, potolok: 1e9, rost: 0, och: [], vzyal: null })), iskry: [], sob: [], itog: 0, nomer: 1, bezBota: true, zv: S.zv && { ...S.zv, och: null }, luch: { 1: 0, 2: 0 }, zamahi: [] }; }
function proba(S, v, n, sdvig) { const d = S.pl[v.id], Z = S.K.zalp, o = v.o || {}, L = Math.hypot(v.ux, v.uy) || 1, T = pole(S, n, sdvig), z = { nomer: 1, vlad: d.vlad, ux: v.ux / L, uy: v.uy / L, sk: o.sk ?? Z.skor, shir: o.shir ?? Z.shir, ves: 1, sila: 0, mimo: o.mimo, gorst: o.gorst, zv: !!S.zv && gotovaZv(S) && cvetZv(S) === d.vlad, iz: d.id };
  for (let j = 0; j < n; j++) { const w = iskra(T, z, d.x, d.y, 0.22); if (!j) { w.x += w.vx / 60; w.y += w.vy / 60; } T.iskry.push(w); }
  const zalp = {}, vzryv = {}; let t = 0, vz = 0; for (; t < 300 && (T.iskry.length || T.zv && T.zv.och); t++) { shag(T, 1 / 60); for (const e of T.sob) { if (e.tip === 'vzryv') vz = e.k; if (e.tip !== 'udar' && e.tip !== 'svoj') continue; const m = e.vz ? vzryv : zalp, q = m[e.id] || (m[e.id] = { k: 0, t: t / 60 }); q.k++; } T.sob.length = 0; }
  return { zalp, vzryv, vz }; }

// vys — выстрелы из vystrely. Вернёт массив по планетам: null или { n, vlad, k } — каким станет число, чья она будет, сколько искр в неё придёт (не меньше).
export function ishod(S, vys) { const C = S.K.ishod, K = new Map(), plus = (id, k, d2, t) => { const q = K.get(id) || { k: 0, d2: 0, t }; q.k += k; q.d2 += d2; q.t = Math.max(q.t, t); K.set(id, q); }; let bylVzryv = false;
  for (const v of vys) { const d = S.pl[v.id], k = vZalpe(S, d); if (!d.vlad || k < 1) continue; const M = S.zv && gotovaZv(S) && cvetZv(S) === 1 && !bylVzryv ? C.vzryvov : 1, P = Array.from({ length: M }, (_, i) => proba(S, v, C.luchej, Math.round(i * C.luchej / M))), sr = {}, vz = {};
    for (const p of P) { for (const id in p.zalp) (sr[id] || (sr[id] = [])).push(p.zalp[id]); for (const id in p.vzryv) (vz[id] || (vz[id] = [])).push(p.vzryv[id]); }
    for (const id in sr) { const p = sr[id].reduce((s, q) => s + q.k, 0) / (M * C.luchej); plus(+id, k * p, k * p * (1 - p), sr[id][0].t); }
    for (const id in vz) { const e = vz[id].map(q => q.k).concat(Array(M - vz[id].length).fill(0)), m = e.reduce((a, b) => a + b, 0) / M; plus(+id, m, e.reduce((s, q) => s + (q - m) ** 2, 0) / M, vz[id][0].t); } /* луч Звезды узкий, а поворачивает его первая искра: разброс — между пробами */
    if (P.some(p => p.vz)) bylVzryv = true; }
  const ven = S.pl.map(() => null); for (const [id, q] of K) { const d = S.pl[id], k = tverdo(q.k, q.d2, C.sigma); if (k < 1) continue; if (d.vlad === 1) { ven[id] = { n: Math.floor(d.n) + k, vlad: 1, k }; continue; }
    const n = Math.min(Math.max(d.potolok, d.n), d.n + (d.vlad ? d.rost * (q.t + S.K.zalp.za_s) : 0)), u = k / bronya(S, d); ven[id] = u > n ? { n: Math.max(1, Math.floor(u - n)), vlad: 1, k } : { n: Math.ceil(n - u), vlad: d.vlad, k }; }
  return ven; }
