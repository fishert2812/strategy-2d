// «Ум» соперника для игры без сшибки (Роман 13.12: «Он не переливает жизни себе - если на него нападаешь… чтобы он подстраивался играл по умному»).
// Разбор по ТРИЗ и замеры — design/neon_um_bota.md. Числа — neon.json → um.
// Одна мысль: прогноз планеты. Бот видит, что летит и что стоит в очереди у обеих сторон, и знает, чьей будет планета и сколько на ней искр
// в миг, когда дойдут его искры. Из прогноза сами выходят четыре приёма:
//   защита — своя планета падёт: подмога должна прийти раньше;   перехват — игрок берёт ничью: бот приходит следом и берёт её ослабшей;
//   удар в пустую — игрок услал искры с планеты: она дешёвая;     увод — планету не удержать: её искры уходят в дело, а не гибнут.
// Сила ума — T.um (0..1): доля ходов, в которые бот смотрит прогноз. В остальные он ходит по-старому (natyag.hody). Правил игры модуль не меняет.
import { poslat, mnozhShchit } from './sim.js';
const licoK = (d, c) => { const l = mezhdu(d, c) || 1; return { lx: (c.x - d.x) / l, ly: (c.y - d.y) / l }; }; // куда посмотрит нить планеты d после посыла в c
const mezhdu = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const skor = (D, d) => { const T = D.doma[d.tip]; return D.voin.skorost * (D.sop && d.vlad === 2 ? Math.max(T.skorost || 1, D.sop.skorost) * Math.min(1, D.sop.skorost) : T.skorost || 1); };
const put = (D, d, c) => (d.tip === 'chervo' && d.para === c.id && D.chervo ? D.chervo.vyhod : Math.max(0, mezhdu(d, c) - D.voin.doshel)) / skor(D, d); // секунд лёта от d до c
const uhodit = d => Math.min(Math.max(0, Math.floor(d.n)), d.ochered.reduce((s, o) => s + o.ost, 0)); // искры, что уже стоят в очереди на выход: на планете их, считай, нет
export const polovina = (D, d) => Math.ceil((Math.floor(d.n) - d.ochered.reduce((s, o) => s + o.ost, 0)) * D.posyl.dolya);

// Всё, что уже идёт к планетам: { id планеты: [{ t, vlad, k }] } — искры в полёте и очереди на выход.
export function potoki(S, D) {
  const P = {}, v = (id, e) => (P[id] || (P[id] = [])).push(e);
  for (const w of S.voiny) if (!w.ubit) { const c = S.doma[w.v]; v(w.v, { t: Math.max(0, Math.hypot(c.x - w.x, c.y - w.y) - D.voin.doshel) / w.sk, vlad: w.vlad, k: 1, ox: w.ox ?? w.x, oy: w.oy ?? w.y }); }
  for (const d of S.doma) { let zhdat = 0; for (const o of d.ochered) { const n = Math.min(o.ost, Math.max(0, Math.floor(d.n))) + (o.dar || 0); const p = put(D, d, S.doma[o.v]); for (let i = 0; i < n; i++) v(o.v, { t: zhdat + i * D.voin.vyhod_s + p, vlad: d.vlad, k: 1, ox: d.x, oy: d.y }); zhdat += o.ost * D.voin.vyhod_s; } /* искры выходят по одной: встречные потоки у планеты съедают друг друга по искре */ }
  if (D.nit) for (const d of S.doma) if (d.vlad && d.nit != null) { const r = D.doma[d.tip].rost * D.nit.dolya, c = S.doma[d.nit], p = put(D, d, c), do_ = Math.min(d.nitDo - S.t, D.um.vidit_s); for (let i = 1; i / r <= do_; i++) v(d.nit, { t: i / r + p, vlad: d.vlad, k: 1, ox: d.x, oy: d.y }); } // «Нить»: рост планеты ещё уйдёт по живой нити
  return P;
}
// Прогноз планеты c: её хозяин и искры через T секунд. sob — что к ней идёт (potoki + пробные посылы), minus — сколько искр с неё сейчас уйдёт.
// Вернёт { vlad, n, pal } — pal: секунда, когда нынешний хозяин её потеряет (или -1).
export function prognoz(D, c, sob, T, minus = 0, lico = null) { // lico — пробная нить планеты ({ lx, ly }): как она устоит, если пошлёт туда
  const R0 = D.doma[c.tip], E = D.etazhi && c.et ? D.etazhi : null, R = E ? { ...R0, rost: R0.rost * Math.pow(E.rost_k, c.et), potolok: R0.potolok + E.potolok_plus * c.et } : R0, br = R.bronya || 1; let vlad = c.vlad, n = c.n - minus, t = 0, pal = -1;
  let lx = lico ? lico.lx : c.lx, ly = lico ? lico.ly : c.ly; const zn = D.nit && D.nit.shchit, cq = { x: c.x, y: c.y, tip: c.tip, vlad: 1 };
  for (const e of (sob || []).slice().sort((a, b) => a.t - b.t)) { if (e.t > T) break;
    if (vlad && n < R.potolok) n = Math.min(R.potolok, n + R.rost * (e.t - t)); t = e.t;
    if (e.vlad === vlad) n += e.k; else { n -= e.k * (zn && vlad && e.ox != null ? mnozhShchit(D, cq, e.ox, e.oy, lx, ly) : 1) / br; if (n < 0) { if (pal < 0 && vlad === c.vlad) pal = t; n = 1; vlad = e.vlad; lx = ly = null; } } }
  if (vlad && n < R.potolok) n = Math.min(R.potolok, n + R.rost * (T - t));
  return { vlad, n, pal };
}
// Лучший ход бота kto с прогнозом. ruk — с каких ближних планет можно слать за ход; bezHq — Ядро игрока не цель; tolkoSvoi — только защита и Ядро (бот не уходит вперёд по планетам).
// Вернёт { c, ist, vid, ves } или null. vid: 'zashchita' | 'perehvat' | 'pustaya' | 'zahvat'.
export function hod(S, D, kto, ruk = 0, bezHq = false, tolkoSvoi = false) {
  const B = D.bot, U = D.um, moi = S.doma.filter(d => d.vlad === kto); if (!moi.length || !U) return null;
  const P = potoki(S, D), svob = new Map(); // сколько искр планета может отдать, не погибнув: вся половина, если ей ничто не грозит или её уже не спасти
  for (const d of moi) { const k = polovina(D, d); if (k < 2) continue; const tak = prognoz(D, d, P[d.id], U.vidit_s, uhodit(d)), bez = prognoz(D, d, P[d.id], U.vidit_s, uhodit(d) + k); svob.set(d.id, tak.vlad !== kto ? { k, uvod: true } : bez.vlad === kto ? { k } : null); }
  let luch = null;
  for (const c of S.doma) {
    if (bezHq && c.tip === 'hq' && c.vlad !== kto) continue;
    const ist = [], proba = (P[c.id] || []).slice(); let tPosl = 0, poslano = 0, itog = null;
    const blizh = moi.filter(d => d !== c && svob.get(d.id)).sort((a, b) => put(D, a, c) - put(D, b, c)).slice(0, ruk || B.istochnikov); if (!blizh.length) continue;
    const moya = c.vlad === kto, t0 = moya ? U.vidit_s : put(D, blizh[0], c) + U.zapas_s, bylo = prognoz(D, c, P[c.id], t0, uhodit(c));
    if (bylo.vlad === kto && bylo.pal < 0) continue; // и так моя (или уже берётся тем, что летит)
    for (const d of blizh) { const k = svob.get(d.id).k, t = k * D.voin.vyhod_s + put(D, d, c); if (c.vlad === kto && bylo.pal >= 0 && t > bylo.pal + U.otbit_s) continue; // подмога, что опоздает надолго, — не подмога
      if (D.nit && D.nit.shchit && !svob.get(d.id).uvod && prognoz(D, d, P[d.id], U.vidit_s, uhodit(d) + k, licoK(d, c)).vlad !== kto) continue; // нить повернёт щит к цели: спина откроется, и планета падёт — не слать
      ist.push(d); poslano += k; tPosl = Math.max(tPosl, t); for (let i = 0; i < k; i++) proba.push({ t: i * D.voin.vyhod_s + put(D, d, c), vlad: kto, k: 1, ox: d.x, oy: d.y });
      const q = prognoz(D, c, proba, (moya ? Math.max(tPosl, U.vidit_s) : tPosl) + U.zapas_s, uhodit(c)); if (q.vlad === kto && q.n >= B.zapas && (!moya || q.pal < 0 || U.otbit_s > 0)) { itog = q; break; } }
    if (!itog) continue;
    const nado = Math.max(1, poslano - itog.n + B.zapas), vid = moya ? 'zashchita' : c.vlad === 0 && (P[c.id] || []).some(e => e.vlad !== kto) ? 'perehvat' : c.vlad && bylo.n < c.n * U.pustaya ? 'pustaya' : 'zahvat';
    if (tolkoSvoi && !moya && c.tip !== 'hq') continue;
    const ves = (B.cena[c.tip] ?? D.doma[c.tip].cena) * (U.ves[vid] || 1) / (nado + tPosl * 2);
    if (!luch || ves > luch.ves) luch = { c, ist, vid, ves };
  }
  if (D.nit && D.nit.shchit) for (const d of moi) { if (d.tip === 'hq') continue; const k = polovina(D, d); if (k < 1) continue; if (prognoz(D, d, P[d.id], U.vidit_s, uhodit(d)).vlad === kto) continue; // «разворот»: планета падёт, но устоит, если пошлёт навстречу удару и закроется щитом
    let lc = null; for (const c of S.doma) { if (c === d || (bezHq && c.tip === 'hq' && c.vlad !== kto)) continue; const q = prognoz(D, d, P[d.id], U.vidit_s, uhodit(d) + k, licoK(d, c)); if (q.vlad === kto && q.pal < 0 && (!lc || (c.vlad !== kto) > lc.chuzh || (c.vlad !== kto) === lc.chuzh && q.n > lc.n)) lc = { c, n: q.n, chuzh: c.vlad !== kto }; }
    if (lc) { const ves = (B.cena[d.tip] ?? D.doma[d.tip].cena) * (U.ves.zashchita || 1) / 3; if (!luch || ves > luch.ves) luch = { c: lc.c, ist: [d], vid: 'razvorot', ves }; } }
  return luch;
}
export function sdelat(S, D, h) { let n = 0; for (const d of h.ist) n += poslat(S, D, d.id, h.c.id); if (n) S.sob.push({ tip: 'um_' + h.vid, dom: h.c.id, n, vlad: h.ist[0].vlad }); return n; } // событие um_<приём> идёт счётом в лог партии (neon.json → logi.schitat)
