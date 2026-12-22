// Узнавание игрока по ходу партии (ступень 2, черновик: в игру не подключён). Только смотрит: ни поля, ни соперника не трогает, игроку ничего не показывает.
// const U = sozdat(); после каждого sim.shag: shag(U, S, P); раз в секунду: ocenka(U, S, P, V) — V из shans.json (uchit_shans.mjs).
// Пока видно мало, поля равны null: «не знаю», а не среднее.
export const OKNO = 15, MIN_ZHESTOV = 4, MIN_S = 6, POMOG = 6;
export const sozdat = () => ({ zh: [], ugr: [], pomog: {}, znaet: new WeakSet(), udary: [], ud: null });
// Удар в своё Ядро: летит не меньше UDAR от его крепости. Кончился, когда UDAR_KONEC секунд летит меньше. otvet — через сколько секунд игрок послал искры в Ядро (null — не послал), ustoyal — Ядро осталось его.
export const UDAR = 0.7, UDAR_KONEC = 1;
export function shag(U, S, P) { let n = null; const bronya = c => P.doma[c.tip].bronya || 1;
  for (const e of S.sob) if (e.tip === 'zahvat' && e.byl === 1 && e.vlad === 2) U.ugr.push([S.t, S.t - (U.pomog[e.dom] ?? -99) <= POMOG ? 1 : 0]);
  for (const d of S.doma) if (d.vlad === 1) for (const o of d.ochered) if (!U.znaet.has(o)) { U.znaet.add(o); if (o.pr || o.ry) continue; n = n || { t: S.t, zalpov: 0, mimo: 0, k: {} }; n.zalpov++; if (o.v < 0) n.mimo++; else n.k[o.v] = (n.k[o.v] || 0) + o.ost; }
  const Y = S.doma.find(d => d.tip === 'hq' && d.id === 0), moe = Y && Y.vlad === 1; let letit = 0; if (moe) for (const w of S.voiny) if (w.vlad === 2 && w.v === Y.id && !w.ubit) letit++;
  if (moe && letit >= 3 && letit >= UDAR * Y.n * bronya(Y)) { if (!U.ud) U.udary.push(U.ud = { t: S.t, otvet: null, ustoyal: null, bylo: 0 }); U.ud.bylo = S.t; }
  if (U.ud) { if (n && n.k[Y.id] && U.ud.otvet == null) U.ud.otvet = S.t - U.ud.t; if (!moe) { U.ud.ustoyal = false; U.ud = null; } else if (S.t - U.ud.bylo > UDAR_KONEC) { U.ud.ustoyal = true; U.ud = null; } }
  if (n) { let at = 0, hv = 0; for (const id in n.k) { const c = S.doma[id]; if (c.vlad === 1) U.pomog[id] = S.t; else { at++; if (n.k[id] >= c.n * bronya(c)) hv++; } } U.zh.push({ t: n.t, zalpov: n.zalpov, mimo: n.mimo, at, hv }); } }
const nakl = p => { const m = p.length, x = p.reduce((s, q) => s + q[0], 0) / m, y = p.reduce((s, q) => s + q[1], 0) / m; let a = 0, b = 1e-9; for (const [u, v] of p) { a += (u - x) * (v - y); b += (u - x) ** 2; } return a / b; };
export const PRIZ = ['всегда', 'перевес искр', 'перевес планет', 'крепость Ядер', 'перевес × время', 'удар в моё Ядро', 'удар в его Ядро'];
// Положение на поле одним взглядом; свои и чужие искры — вместе с летящими.
export function polozhenie(S, P) { let a = 0, b = 0, na = 0, nb = 0, h1 = 0, h2 = 0, k1 = 0, k2 = 0, l1 = 0, l2 = 0; for (const d of S.doma) { if (d.vlad === 1) { a += d.n; na++; } if (d.vlad === 2) { b += d.n; nb++; } if (d.tip === 'hq') { const k = d.n * (P.doma.hq.bronya || 1); if (d.vlad === 1) { h1 += k; k1 = d.id; } if (d.vlad === 2) { h2 += k; k2 = d.id; } } }
  for (const w of S.voiny) if (!w.ubit) { if (w.vlad === 1) { a++; if (w.v === k2) l1++; } if (w.vlad === 2) { b++; if (w.v === k1) l2++; } } const p = Math.log((a + 3) / (b + 3));
  return [1, p, Math.log((na + 0.5) / (nb + 0.5)), Math.log((h1 + 4) / (h2 + 4)), p * Math.min(1, S.t / 40), Math.min(2, l2 / (h1 + 4)), Math.min(2, l1 / (h2 + 4))]; }
const sigm = x => 1 / (1 + Math.exp(-x)), mul = (w, x) => w.reduce((s, q, i) => s + q * x[i], 0);
export function ocenka(U, S, P, V) { const z = U.zh.filter(q => q.t >= S.t - OKNO), znayu = z.length >= MIN_ZHESTOV && S.t >= MIN_S, s = k => z.reduce((q, r) => q + r[k], 0), pz = z.slice(1).map((q, i) => [q.t, q.t - z[i].t]), u = U.ugr.filter(q => q[0] >= S.t - OKNO), x = polozhenie(S, P);
  const v = V && S.t >= MIN_S ? V.ansambl.map(w => sigm(mul(w, x))).sort((a, b) => a - b) : null;
  const uz = U.udary.filter(q => q.ustoyal != null).at(-1);
  return { udar: uz ? { t: uz.t, otvet: uz.otvet, ustoyal: uz.ustoyal } : null, udarIdet: !!U.ud, // прошлый удар в Ядро; null — ещё не было
    zhestov: z.length, mimo: znayu ? s('mimo') / s('zalpov') : null, pauza: znayu ? pz.reduce((q, r) => q + r[1], 0) / pz.length : null, trend: pz.length >= 5 ? nakl(pz) : null, // секунд паузы на секунду боя: больше нуля — замедляется
    hvatilo: s('at') >= 3 ? s('hv') / s('at') : null, bezPomoshchi: u.length >= 2 ? u.filter(q => !q[1]).length / u.length : null, shans: v ? v.reduce((a, b) => a + b, 0) / v.length : null, ot: v ? v[Math.floor(v.length * 0.1)] : null, do: v ? v[Math.ceil(v.length * 0.9) - 1] : null }; }
