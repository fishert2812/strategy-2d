// «Почерк» игрока: 7 чисел о том, как он играет, и уровень 0–100 (Роман 13.12: «чтобы он алгоритмически математически просчитывал какого уровня ты игрок»).
// Разбор по ТРИЗ — design/neon_zerkalo.md. Числа — neon.json → pocherk. Правил игры модуль не меняет: он только смотрит.
// Каждый жест игрока оценивается прогнозом планеты из um.js: защита (своя планета падёт), перелив (подмога своей), перехват и удар в пустую
// (ослабшая планета), захват; «расчёт» — хватило ли посланных искр; «зевок» — планету отняли, а подмоги ей не было.
import * as UM from './um.js?b=a6be508';

export const novyj = () => ({ t0: null, tPosl: null, zhestov: 0, pauz: 0, pauzS: 0, ruk: 0, zashchita: 0, pereliv: 0, udar: 0, zahvat: 0, atak: 0, hvatilo: 0, zevkov: 0, pomog: {}, znaet: new WeakSet() });

// Зовётся после каждого sim.shag, пока события кадра ещё в S.sob. kto — чей почерк пишем (1 — игрок). Вернёт вид нового жеста или null.
export function shag(Z, S, D, kto = 1) {
  const K = D.pocherk, U = D.um || K.um; let vid = null;
  let zev = 0; for (const e of S.sob) if (e.tip === 'zahvat' && e.byl === kto && e.vlad !== kto && !(S.t - (Z.pomog[e.dom] ?? -99) <= K.pomog_s)) zev++;
  Z.zevkov += zev; while (zev-- > 0) S.sob.push({ tip: 'p_zevok', vlad: kto });
  const nov = new Map(); // цель → планеты-источники нового жеста
  for (const d of S.doma) if (d.vlad === kto) for (const o of d.ochered) if (!Z.znaet.has(o)) { Z.znaet.add(o); if (o.v < 0 || o.pr || o.ry) continue; /* o.pr — порох вылетел сам, o.ry — планету поднял «Ряд»: не жест */ (nov.get(o.v) || nov.set(o.v, []).get(o.v)).push([d, o]); }
  if (!nov.size) return null;
  const novye = new Set(); for (const a of nov.values()) for (const p of a) novye.add(p[1]);
  const bez = { voiny: S.voiny, doma: S.doma.map(d => d.vlad === kto && d.ochered.some(o => novye.has(o)) ? { ...d, ochered: d.ochered.filter(o => !novye.has(o)) } : d) }; /* поле, как оно было до жеста */
  const Do = { ...D, um: U }, P0 = UM.potoki(bez, Do), P1 = UM.potoki(S, Do);
  for (const [cid, ist] of nov) { const c = S.doma[cid];
    const uh = Math.min(Math.max(0, Math.floor(c.n)), bez.doma[cid].ochered.reduce((s, q) => s + q.ost, 0)); /* искры, что уже уходят с цели: на ней их, считай, нет */
    if (c.vlad === kto) { const q = UM.prognoz(Do, c, P0[cid], U.vidit_s, uh); vid = q.vlad !== kto || q.pal >= 0 ? 'zashchita' : 'pereliv'; Z.pomog[cid] = S.t; }
    else { const dolet = Math.max(...(P1[cid] || []).filter(e => e.vlad === kto).map(e => e.t), 0), bylo = UM.prognoz(Do, c, P0[cid], dolet, uh), stalo = UM.prognoz(Do, c, P1[cid], dolet + U.zapas_s, uh);
      vid = c.vlad === 0 && (P0[cid] || []).some(e => e.vlad !== kto) || c.vlad !== 0 && bylo.n < c.n * U.pustaya ? 'udar' : 'zahvat'; Z.atak++; if (stalo.vlad === kto) Z.hvatilo++; }
    Z[vid]++; Z.ruk += ist.length; S.sob.push({ tip: 'p_' + vid, dom: +cid, vlad: kto }); } /* события p_<вид> идут счётом в лог партии (neon.json → logi.schitat) */
  if (Z.tPosl != null && S.t - Z.tPosl > K.pauza_ot_s) { Z.pauz++; Z.pauzS += Math.min(S.t - Z.tPosl, K.pauza_do_s); }
  Z.zhestov++; Z.tPosl = S.t; return vid;
}

const dol = (a, b, net) => b > 0 ? a / b : net;
// Почерк одной партии: 7 чисел. Жестов мало — вернёт null (партию не считаем).
export function itog(Z, K) {
  if (Z.zhestov < K.min_zhestov) return null; const hodov = Z.zashchita + Z.pereliv + Z.udar + Z.zahvat;
  return { temp: dol(Z.pauzS, Z.pauz, K.pauza_do_s), ruki: dol(Z.ruk, hodov, 1), zashchita: dol(Z.zashchita, Z.zashchita + Z.zevkov, K.net.zashchita), pereliv: dol(Z.pereliv + Z.zashchita, hodov, 0), udar: dol(Z.udar, Z.atak, 0), raschet: dol(Z.hvatilo, Z.atak, K.net.raschet), zevki: Z.zevkov, zhestov: Z.zhestov };
}
// Почерк копится потихоньку: новая партия сдвигает каждое число не больше чем на долю novoe; первые партии — простое среднее.
export function nakopit(sost, p, K) {
  if (!p) return sost || null; const s = sost && sost.n ? sost : { n: 0 }, w = Math.max(K.novoe, 1 / (s.n + 1)), n = { n: s.n + 1 };
  for (const k of ['temp', 'ruki', 'zashchita', 'pereliv', 'udar', 'raschet', 'zevki']) n[k] = s.n ? s[k] + w * (p[k] - s[k]) : p[k];
  return n;
}
const cl = (x, a, b) => Math.max(a, Math.min(b, x)), mezh = (x, [a, b]) => cl((x - a) / (b - a), 0, 1);
// Уровень 0–100: скорость (темп, руки) и ум (защита, перелив, удар в ослабшую, расчёт) с весами; зевки вычитаются.
export function uroven(p, K) {
  if (!p) return null; const L = K.uroven, V = L.ves;
  const skor = V.temp * mezh(p.temp, L.temp) + V.ruki * mezh(p.ruki, L.ruki), um = V.zashchita * mezh(p.zashchita, L.zashchita) + V.pereliv * mezh(p.pereliv, L.pereliv) + V.udar * mezh(p.udar, L.udar) + V.raschet * mezh(p.raschet, L.raschet);
  return Math.round(100 * cl((skor + um) / (V.temp + V.ruki + V.zashchita + V.pereliv + V.udar + V.raschet) - L.zevok * Math.min(p.zevki, L.zevok_do), 0, 1));
}
;(globalThis.__sb || (globalThis.__sb = {}))['a6be508'] = 1;
