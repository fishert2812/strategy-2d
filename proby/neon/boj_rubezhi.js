// Режим боя «Рубежи» (галочка rubezhi, числа neon.json → rubezhi; замысел design/neon_rezhimy/rezhimy.md §1.2, А3.3).
// Долгая сшибка: живёт, пока в неё влетают; застава: отряд, посланный в пустую точку поля, стоит там кольцом и ловит чужие искры.
// Весь модуль зовётся только при P.rubezhi (зацепки в sim.js, main.js, natyag.js). Состояние — в самой партии: S.zast, S.zastId, S.zastBylo.
// Модуль не берёт ничего из sim.js: посыл (poslat) и рождение звезды (rodit) приходят аргументом — так нет второй копии sim.js.
// «Рубежи» действуют только вместе с «Ценой и Осадой» (opyty.js → primenit): вес искры и цену жеста берём из boj_cena.js.
import * as BC from './boj_cena.js';

const mezhdu = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Вес искры в сшибке: искра заставы несёт вес ves (средний вес искр, что вошли в заставу), летящая — вес пройденного пути (boj_cena.js → vesPuti).
const vesI = (D, w) => w.ves != null ? w.ves : BC.vesPuti(D, w.put || 0);
// Сила стороны в сшибке: под ценой — сумма весов искр (как BC.vesStorony), без цены — число искр.
export const sily = (D, u, k) => D.cena_osada ? u.kto[k].reduce((q, w) => q + vesI(D, w), 0) : u.kto[k].length;
export const zast = S => S.zast || (S.zast = []);
const bylo = S => S.zastBylo || (S.zastBylo = {});
// Куда летит искра заставы: живая застава, стёртая (искры долетают до её места и гаснут) или центр, если не нашли.
export const celZ = (S, id) => zast(S).find(z => z.id === id) || bylo(S)[id] || { x: 0, y: 0 };
const ubrat = (S, z) => { z.mertv = true; bylo(S)[z.id] = z; S.zast = zast(S).filter(q => q !== z); };

// Посыл в пустую точку (x, y): половина свободных искр планеты летит и встаёт заставой. Ближе min_ot_planety к любой планете — 0, ничего не уходит.
export function poslatZ(S, D, izId, x, y) {
  const Q = D.rubezhi.zastava, iz = S.doma[izId];
  if (!iz || !iz.vlad || S.itog || S.doma.some(d => Math.hypot(d.x - x, d.y - y) < Q.min_ot_planety)) return 0;
  const k = Math.ceil((Math.floor(iz.n) - iz.ochered.reduce((s, o) => s + o.ost, 0)) * D.posyl.dolya); if (k < 1) return 0;
  let z = zast(S).find(q => q.vlad === iz.vlad && Math.hypot(q.x - x, q.y - y) < Q.ta_zhe); // в ту же точку — та же застава
  if (!z) { const svoi = zast(S).filter(q => q.vlad === iz.vlad);
    if (svoi.length >= Q.max) { const st = svoi.filter(q => !q.uzel).sort((a, b) => a.rozhd - b.rozhd)[0]; if (!st) return 0; ubrat(S, st); S.sob.push({ tip: 'zast_sterta', vlad: iz.vlad, x: st.x, y: st.y }); } // новая стирает самую старую
    S.zastId = (S.zastId || 0) + 1; z = { id: S.zastId, vlad: iz.vlad, x, y, n: 0, ves: 1, vPuti: 0, rozhd: S.t, taet: Q.taet_s, uzel: null }; S.zast.push(z); }
  iz.ochered.push({ v: -1, z: z.id, ost: k, t: 0, dar: 0 }); z.vPuti += k;
  if (iz.vlad === 1) { S.poslano++; S.poslT = S.t; }
  S.sob.push({ tip: 'zast_posyl', vlad: iz.vlad, k, x, y }); return k;
}

// Вид (main.js → kudaOtpustit, призрак у пальца): сколько искр ушло бы в заставу в (x, y) с планет ist — тот же счёт, что в poslatZ, без посыла. Ближе min_ot_planety к планете — 0.
export const skolkoZ = (S, D, ist, x, y) => S.doma.some(d => Math.hypot(d.x - x, d.y - y) < D.rubezhi.zastava.min_ot_planety) ? 0 : [...ist].reduce((q, id) => { const iz = S.doma[id], k = iz && iz.vlad ? Math.ceil((Math.floor(iz.n) - iz.ochered.reduce((s, o) => s + o.ost, 0)) * D.posyl.dolya) : 0; return q + (k >= 1 ? k : 0); }, 0);

// Искра долетела до своей заставы: застава в бою — искра входит в бой; стёрта — гаснет; иначе застава +1.
// Застава помнит средний вес вошедших искр (z.ves): под ценой дальняя застава слабее ближней, как и отряд.
export function prishelZ(S, D, w) {
  const z = zast(S).find(q => q.id === w.z); if (!z) { S.zastPoteryano = (S.zastPoteryano || 0) + 1; return; }
  const v = BC.vesPuti(D, w.put || 0);
  if (z.uzel) { const u = S.uzly.find(q => q.id === z.uzel); if (u) { u.kto[z.vlad].push({ id: S.sled++, vlad: z.vlad, zast: z.id, v: -1, x: z.x, y: z.y, ves: v }); u.tish = 0; return; } }
  z.ves = ((z.ves ?? 1) * z.n + v) / (z.n + 1); z.n += 1;
}

// Каждый шаг: сколько искр ещё летит в заставу; застава тает на 1 искру раз в taet_s; без искр и без летящих — пропадает.
export function zastavy(S, D, dt) {
  const Q = D.rubezhi.zastava; if (!zast(S).length) return;
  const vp = {}, plus = (id, n) => { if (id != null) vp[id] = (vp[id] || 0) + n; };
  for (const w of S.voiny) if (!w.ubit) plus(w.z, 1);
  for (const d of S.doma) for (const o of d.ochered) plus(o.z, o.ost);
  for (const u of S.uzly) for (const k of [1, 2]) for (const w of u.kto[k]) if (!w.zast) plus(w.z, 1);
  for (const z of S.zast.slice()) { z.vPuti = vp[z.id] || 0; if (z.uzel) continue;
    if (z.n >= 1) { z.taet -= dt; if (z.taet <= 0) { z.taet += Q.taet_s; z.n -= 1; S.sob.push({ tip: 'zast_taet', vlad: z.vlad, x: z.x, y: z.y }); } } else z.taet = Q.taet_s;
    if (z.n < 1 && !z.vPuti) ubrat(S, z); }
}

// Долгая сшибка вместо обычной (sim.js → sshibki при P.rubezhi). Радиус влёта растёт с числом искр; тишина tishina_s — конец; не дольше max_s.
// Застава ловит чужую искру ближе r_lov: все её искры идут в бой в её точке; бой у заставы один на один — проходят |a − b|.
export function sshibki(S, D, dt, rodit) {
  const Z = D.sshibka, G = D.rubezhi, Q = G.zastava, zh = S.voiny.filter(w => !w.ubit);
  for (const u of S.uzly) u.R = Math.max(u.zast != null ? Q.r_lov : 0, Math.min(G.vlet_max, Math.max(G.vlet_min, G.vlet_k * Math.sqrt(u.kto[1].length + u.kto[2].length))));
  for (const w of zh) for (const u of S.uzly) if (mezhdu(w, u) <= u.R) { w.ubit = true; u.kto[w.vlad].push(w); u.tish = 0; break; }
  for (const z of zast(S)) { if (z.n < 1 || z.uzel) continue;
    const w = zh.find(w => !w.ubit && w.vlad !== z.vlad && mezhdu(w, z) < Q.r_lov); if (!w) continue;
    w.ubit = true; const u = { id: S.sled++, x: z.x, y: z.y, kto: [null, [], []], tish: 0, zhizn: 0, zast: z.id, R: Q.r_lov };
    for (let i = 0; i < z.n; i++) u.kto[z.vlad].push({ id: S.sled++, vlad: z.vlad, zast: z.id, v: -1, x: z.x, y: z.y, ves: z.ves ?? 1 });
    u.kto[w.vlad].push(w); z.n = 0; z.uzel = u.id; S.uzly.push(u); S.sob.push({ tip: 'uzel', x: u.x, y: u.y, zast: true }); }
  const A = zh.filter(w => !w.ubit && w.vlad === 1), B = zh.filter(w => !w.ubit && w.vlad === 2);
  for (const a of A) for (const b of B) { if (a.ubit) break; if (b.ubit || mezhdu(a, b) > Z.radius) continue;
    a.ubit = b.ubit = true; const u = { id: S.sled++, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, kto: [null, [a], [b]], tish: 0, zhizn: 0 }; S.uzly.push(u); S.sob.push({ tip: 'uzel', x: u.x, y: u.y }); }
  for (const u of S.uzly) { u.tish += dt; u.zhizn += dt; if (u.tish < G.tishina_s && u.zhizn < G.max_s) continue; u.vse = true;
    // Исход: побеждает большая сила; остаток силы |a − b| у заставы, √(a² − b²) в дороге. Под ценой сила — веса: остаток делим на средний вес искры победителя (как BC.ishodSshibki).
    const a = sily(D, u, 1), b = sily(D, u, 2), n = u.kto[1].length + u.kto[2].length, pob = a > b + 1e-9 ? 1 : b > a + 1e-9 ? 2 : 0, my = pob ? u.kto[pob] : [];
    const ost = pob ? (u.zast != null ? Math.abs(a - b) : Math.sqrt(Math.abs(a * a - b * b))) : 0, k = pob ? Math.min(my.length, Math.round(ost / ((pob === 1 ? a : b) / my.length))) : 0;
    const z = u.zast != null ? zast(S).find(q => q.id === u.zast) : null; let vZast = 0, vesZ = 0;
    if (pob) my.slice(0, k).forEach((w, i) => { if (w.zast) { vZast++; vesZ += w.ves ?? 1; return; } const f = i * 2.4, r = Math.min(0.45, 0.08 * Math.sqrt(i)); w.ubit = false; w.x = u.x + Math.cos(f) * r; w.y = u.y + Math.sin(f) * r; S.voiny.push(w); });
    if (z) { z.uzel = null; z.n = vZast; z.ves = vZast ? vesZ / vZast : 1; z.taet = Q.taet_s; if (vZast < 1 && !z.vPuti) ubrat(S, z); } // выжившие искры заставы остаются заставой
    S.sshibok = (S.sshibok || 0) + 1; S.sob.push({ tip: 'sshibka', x: u.x, y: u.y, a: u.kto[1].length, b: u.kto[2].length, vlad: pob, proshlo: k, bolshaya: n > Z.bolshoj, zhizn: u.zhizn, zast: u.zast != null });
    if (D.rozhd && (D.rost || 'sshibka') === 'sshibka') rodit(S, D, u.x, u.y, n); }
  if (S.uzly.some(u => u.vse)) S.uzly = S.uzly.filter(u => !u.vse);
}

// Компьютер: в свой ход сначала кормит свою сшибку, потом ставит заставу против угрозы Ядру. Сделал жест — true, ход занят.
// Под ценой: оба жеста платят цену (BC.zhest), отряд не меньше bot_min (BC.botNado), компьютер ждёт, пока жест не подешевеет (BC.botZhdet).
export const bot = (S, D, kto, poslat) => !BC.botZhdet(S, D, kto) && (kormit(S, D, kto, poslat) || postavit(S, D, kto));
const pol = (d, D) => Math.ceil(Math.floor(d.n) * D.posyl.dolya) - d.ochered.reduce((s, o) => s + o.ost, 0);
const skor = (D, d) => D.voin.skorost * (D.doma[d.tip].skorost || 1);
// Кормить: своя сторона в сшибке проигрывает, но не больше чем в korm_do раза; подмога долетит, пока сшибка жива.
// Отряд идёт на свою же цель (или на чужую планету) так, чтобы сшибка лежала на его пути: искры влетят в неё по дороге.
function kormit(S, D, kto, poslat) {
  const G = D.rubezhi, K = G.komp;
  for (const u of S.uzly) { if (u.zast != null) continue;
    const my = sily(D, u, kto), ich = sily(D, u, 3 - kto); if (!my || ich < my || ich >= K.korm_do * my || (u.korm || 0) + my > ich) continue;
    const R = u.R || G.vlet_min; let luch = null;
    const celi = [...new Set(u.kto[kto].map(w => w.v).filter(v => v >= 0))].map(i => S.doma[i]).concat(S.doma.filter(c => c.vlad !== kto));
    for (const d of S.doma) { if (d.vlad !== kto || d.tip === 'hq') continue; const k = pol(d, D); if (k < BC.botNado(D, 2) || k + my <= ich) continue;
      const t = mezhdu(d, u) / skor(D, d); if (t > G.max_s - u.zhizn - 0.1) continue;
      for (const c of celi) { if (!c || c === d) continue; const L = mezhdu(d, c), ex = (c.x - d.x) / L, ey = (c.y - d.y) / L, pr = (u.x - d.x) * ex + (u.y - d.y) * ey;
        if (pr < 0.3 || pr > L - 0.6 || Math.abs((u.x - d.x) * ey - (u.y - d.y) * ex) > R * 0.7) continue;
        if (!luch || t < luch.t) luch = { d, c, t, k }; } }
    if (luch && BC.zhest(S, D, kto, () => poslat(S, D, luch.d.id, luch.c.id)) > 0) { u.korm = (u.korm || 0) + luch.k; return true; }
  }
  return false;
}
// Застава против угрозы Ядру: к своему Ядру летят ugroza чужих искр и больше — застава на их пути, в tochki клетках от Ядра.
function postavit(S, D, kto) {
  const G = D.rubezhi, K = G.komp, Q = G.zastava, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === kto); if (!hq) return false;
  const idut = S.voiny.filter(w => !w.ubit && w.vlad !== kto && w.v === hq.id); if (idut.length < K.ugroza) return false;
  const ug = { x: idut.reduce((s, w) => s + w.x, 0) / idut.length, y: idut.reduce((s, w) => s + w.y, 0) / idut.length }, L = mezhdu(ug, hq) || 1, tUg = Math.max(0, L - 1) / D.voin.skorost;
  let tochka = null;
  for (const r of K.tochki) { if (r >= L - 0.5) continue; const x = hq.x + (ug.x - hq.x) / L * r, y = hq.y + (ug.y - hq.y) / L * r; if (S.doma.every(d => Math.hypot(d.x - x, d.y - y) >= Q.min_ot_planety)) { tochka = { x, y }; break; } }
  if (!tochka) return false;
  const est = zast(S).filter(z => z.vlad === kto && mezhdu(z, tochka) < Q.r_lov).reduce((s, z) => s + z.n + z.vPuti + (z.uzel ? 99 : 0), 0);
  if (est >= idut.length) return false;
  let luch = null;
  for (const d of S.doma) { if (d.vlad !== kto || d.tip === 'hq') continue; const k = pol(d, D); if (k < BC.botNado(D, K.min_otryad)) continue; // Ядро не пустеет ради заставы
    if (mezhdu(d, tochka) / skor(D, d) + k * D.voin.vyhod_s * 0.5 > tUg) continue; if (!luch || k > luch.k) luch = { d, k }; }
  return !!luch && BC.zhest(S, D, kto, () => poslatZ(S, D, luch.d.id, tochka.x, tochka.y)) > 0;
}
