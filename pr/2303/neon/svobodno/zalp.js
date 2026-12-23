// Залп с нескольких планет и жест сбора в пробе «Свободный выстрел» — чистые функции без экрана (main.js только зовёт их).
// Роман 21.12: «При выборе нескольких - и выборе дальнейшей цели сбиваются прицелы… Чтобы и игровой момент был - но чтобы работало корректно и предсказуемо.»
// Роман 22.12: «Управление стало автоматически наводится что ли ? Это не правильно ! Авто наводка не должно быть- должен быть интуитивные но не авто. Пропадает тогда скил!»
// Причина и решение: design/neon_svobodno/bez_avtonavodki_2212/ariz_bez_avtonavodki.md (до него — design/neon_svobodno/pricel_2112/ariz_zalp_neskolkih_2112.md). Числа — neon.json → svob. Сторож — test_svob_zalp.mjs.
// Правило (svob.zalp_palec): каждая планета жеста целит в точку пальца. Ветер и промах настоящие у каждой, поправку на ветер берёт рука. Игра показывает правду и не наводит:
// ус каждой планеты идёт по её пути к пальцу, знак раскола — планета придёт не туда, куда первая (zalp.js → celVed: большая часть веера первой), «N✦» — искры, что придут в цель первой.
// Помощь осталась одна — пополнение своей планеты (палец на своей планете): каждая планета жеста сама берёт поправку на ветер (sim.js → pricel). Пополнение — не выстрел.
// zalp_palec false — прежняя автонаводка от 21.12 (zalp_vstrecha): палец вёл только первую планету, каждая другая сама целила в планету, куда придёт залп первой, со своей поправкой на ветер.
import { luch, pricel, svoyaVPustote, veer, rPop, zalp, zalpS, ryadKto, perezaryadVkl } from './sim.js?b=43bc2b8';
import { zalpPo, sbivayut } from './pricel_yadra.js?b=43bc2b8';

// Куда придут искры планеты d при точке tq — как sim.js → poslat: сначала «своя планета в пустоте», потом путь искр.
export function kuda(S, P, d, tq) { const q = svoyaVPustote(S, P, d, tq) || tq, L = luch(S, P, d, q.x, q.y, q.cel == null ? -1 : q.cel); return { dom: L.konec === 'dom' ? L.dom : -1, konec: L.konec, L, q }; }

// Прежняя «точка встречи» (до 21.12): конец пути первой планеты и svob.vglub вглубь цели, без поправки на ветер. В игре её нет (svob.zalp_palec).
// При zalp_palec false остаётся запасной точкой: путь первой ушёл мимо или в камень, pricel не нашёл пути (заслон, портал и зеркало с ветром), ключ svob.zalp_vstrecha выключен.
export function vstrecha(S, P, d0, tk) { const L = d0 && luch(S, P, d0, tk.x, tk.y, tk.cel), T = L && L.tochki; if (!T || T.length < 2) return tk;
  const e = T[T.length - 1], p = T[T.length - 2], l = Math.hypot(e.x - p.x, e.y - p.y) || 1, g = L.konec === 'dom' ? P.svob.vglub || 0.35 : 0;
  return { x: e.x + (e.x - p.x) / l * g, y: e.y + (e.y - p.y) / l * g, cel: tk.cel, dom: null, rb: tk.rb }; }

// Цель ведущей (первой) планеты жеста — планета, куда придёт её залп: id или −1 (мимо всех, в камень). От неё считаются знак раскола и число «N✦»;
// при zalp_palec false за ней шли и другие планеты жеста. Критик круга 2, НК1: ведомые шли за
// средней линией ведущей, а большая часть её веера приходила в соседнюю планету — первая попала, остальные ушли к соседке. Теперь цель —
// планета, куда придёт наибольшая доля лучей веера ведущей (sim.js → veer, тот же расчёт, что число «N✦»), если эта доля не меньше
// svob.zalp_veer_dolya; иначе, как прежде, — куда придёт средняя линия. w — ширина веера (нет её — берём tk.rb; нет и там — веера нет, средняя линия).
// Залп, севший в свою планету («пустота», пополнение), ведёт средняя линия: там веер сужен до самой планеты.
let pamyat = null; // один прошлый ответ: за кадр цель ведущей спрашивают все планеты жеста, ус, отзыв и число
export function celVed(S, P, d0, tk, w) { const os = kuda(S, P, d0, tk), por = P.svob.zalp_veer_dolya, n = P.svob.vid && P.svob.vid.veer_luchej || 7, rb = w == null ? tk.rb : w;
  if (!por || !rb || tk.dom || (os.q.cel != null && os.q.cel >= 0)) return os.dom;
  const kl = [d0.id, d0.vlad, tk.x, tk.y, rb, S.t, S.veter, por, n].join(); if (pamyat && pamyat.S === S && pamyat.kl === kl) return pamyat.v;
  const sch = {}; let b = -1, bk = 0; for (const L of veer(S, P, d0, os.q.x, os.q.y, -1, rb, n).luchi) if (L.konec === 'dom') { const k = sch[L.dom] = (sch[L.dom] || 0) + 1; if (k > bk || k === bk && L.dom === os.dom) { bk = k; b = L.dom; } }
  const v = bk / n >= por ? b : os.dom; pamyat = { S, kl, v }; return v; }

// Точка, в которую целит планета id жеста ist при точке пальца tk { x, y, cel, dom, rb }. При svob.zalp_palec это сама точка пальца — тот же объект tk, для каждой планеты жеста
// (и для планеты, что лежит на пути первой: она просто стреляет в палец). Исключение одно — пополнение своей планеты. Правило одно для обеих сторон: «своя» — планета того же цвета, что стрелок.
// При zalp_palec false (прежняя автонаводка): null — планета этим жестом не стреляет (путь первой пришёл в неё саму: она цель, а не стрелок).
export function tochka(S, P, ist, id, tk, w) { const d = S.doma[id];
  if (tk && tk.dom && tk.cel >= 0 && d && tk.dom.vlad === d.vlad && tk.dom.id !== id) { const q = pricel(S, P, d, tk.dom); return q ? { ...tk, x: q.x, y: q.y } : tk; } // пополнение своей планеты: каждая сама берёт поправку на ветер
  const id0 = [...ist][0]; if (!tk || P.svob.zalp_palec || id === id0 || tk.dom) return tk; // каждая планета жеста целит в точку пальца: автонаводки нет (Роман 22.12). Ниже — прежняя автонаводка, только при zalp_palec false: первую планету ведёт палец
  const d0 = S.doma[id0], st = vstrecha(S, P, d0, tk); if (!P.svob.zalp_vstrecha || !d0 || !d) return st;
  const c0 = celVed(S, P, d0, tk, w), c = c0 >= 0 ? S.doma[c0] : null; if (!c) return st; // первая мимо всех или в камень: знак раскола покажет main.js
  if (c === d) return null;
  const q = pricel(S, P, d, c); if (!q) return st;
  return c.vlad === d.vlad ? { x: q.x, y: q.y, cel: c.id, dom: null, rb: tk.rb } : { x: q.x, y: q.y, cel: tk.cel, dom: null, rb: tk.rb }; } // своя C — с cel: без него искры пройдут её насквозь

// Раскол: планета жеста придёт не туда, куда первая. dom0 — планета, куда придёт первая (−1 — мимо всех или в камень), dom — эта планета.
// Первая мимо — раскол у каждой другой, чей путь приходит в планету: залп первой не поддержит никто, и игрок видит это до отрыва.
export const raskol = (dom0, dom) => dom0 >= 0 ? dom !== dom0 : dom >= 0;
// Раскол по вееру: средняя линия планеты смотрит в цель первой (dom0), а в цель придёт меньше porog её веера (dol — zalp.js → dolya) —
// искры уйдут в соседнюю планету. Знак тот же, что у раскола по линии; действует и для самой первой планеты (робот 21.12, Н2: Попкорн, круг 0,41 клетки).
export const raskolV = (dom0, dol, porog) => dom0 >= 0 && dol < porog;
// Порог доли веера для знака раскола (K — svob.vid.us). ved — это ведущая планета жеста из нескольких планет: её порог выше (raskol_dolya_ved),
// потому что её искры летят веером без поправки, а за её целью идут все остальные (критик круга 2, НК2: расколы без знака при доле 0,57–0,71).
export const porogRaskola = (K, ved) => ved && K.raskol_dolya_ved != null ? K.raskol_dolya_ved : K.raskol_dolya;

// Доля веера планеты d, которая придёт в планету c0, при точке tq и ширине веера w — тот же расчёт, что sim.js → poslat и veer
// (веер пополнения своей планеты не шире svob.svoya.veer_k её радиуса). Из долей складывается число «N✦» над целью залпа.
export function dolya(S, P, d, tq, w, c0, n = 7) { if (c0 < 0 || !tq) return 0; const q = svoyaVPustote(S, P, d, tq) || tq, cel = q.cel == null ? -1 : q.cel, c = S.doma[cel], Sv = P.svob.svoya; let rb = w, k = 0;
  if (Sv && Sv.veer_k && !q.pust && c && c.vlad === d.vlad && c !== d) rb = Math.min(rb == null ? 0 : rb, Sv.veer_k * rPop(P, c) / (Math.hypot(c.x - d.x, c.y - d.y) || 1));
  for (const L of veer(S, P, d, q.x, q.y, cel, rb, n).luchi) if (L.dom === c0) k++; return k / n; }

// Сколько искр вылетит из планеты d, когда палец отпустит жест: «N✦» у цели обязано показывать это же число.
// zan — кто в этом жесте уже выстрелил (id → сколько искр): сам или его поднял «Ряд». Полный залп у планеты один; второй приказ того же жеста
// по «Приказ не ждёт» (svob.tetiva) отдаёт долю min от остатка, без тетивы ждёт зарядки и в число не входит. Правило то же, что sim.js → poslat.
export function zalpZhesta(S, P, d, zan) { if (!zan.has(d.id) || !perezaryadVkl(P)) return zalpS(S, P, d); const Tt = P.svob.tetiva; if (!Tt || !Tt.vkl) return 0;
  const ost = Math.floor(d.n) - d.ochered.reduce((s, o) => s + o.ost, 0) - zan.get(d.id); return Math.max(0, Math.ceil(Math.ceil(ost * P.posyl.dolya) * Tt.min)); }
// «Ряд»: кого поднимет выстрел планеты d жеста и сколько искр каждый даст. Кто уже выстрелил в этом жесте, второй раз не поднимается. Отмечает поднятых в zan.
export function ryadZhesta(S, P, d, tq, zan) { const L = Math.hypot(tq.x - d.x, tq.y - d.y) || 1, ux = (tq.x - d.x) / L, uy = (tq.y - d.y) / L;
  return ryadKto(S, P, d, tq, zan).map(id => { const c = S.doma[id], k = Math.ceil(zalp(P, c) * P.svob.ryad.sila); zan.set(id, k); return { d: c, k, tq: { ...tq, x: c.x + ux * 20, y: c.y + uy * 20, cel: -1 } }; }); }

// Сколько из k искр планеты d дойдёт до планеты c0 (число «N✦»). Пробные искры уходят так же, как настоящие: по всему вееру w, с тем же боковым разбросом и по всему времени выхода залпа,
// поэтому кружащий камень, ветер, портал и зеркало уже внутри счёта. Вернёт залп для chisloZhesta: k — сколько дойдёт в среднем, vsego — сколько уйдёт, pushki — чужие Пушки у пути.
export function dojdet(S, P, d, tq, w, c0, k, L) { const c = S.doma[c0], C = P.svob, n = C.vid.dojdet.luchej; if (!c || !tq || !(k > 0)) return null;
  const q = svoyaVPustote(S, P, d, tq) || tq; if (q.cel >= 0) return null; /* залп сядет в свою планету */ const R = Math.hypot(q.x - d.x, q.y - d.y) || 1, ux = (q.x - d.x) / R, uy = (q.y - d.y) / R, dl = (k - 1) * Math.min(P.voin.vyhod_s, (C.zalp_s || 99) / k); let pop = 0;
  for (let j = 0; j < n; j++) { const ug = (w || 0) * ((2 * j + 1) / n - 1), t = dl * ((j * 0.618034) % 1), un = Math.hypot(1, ug), vx = (ux - uy * ug) / un, vy = (uy + ux * ug) / un, b = C.razbros * (2 * ((0.5 + j * 0.754878) % 1) - 1), x = d.x - vy * b, y = d.y + vx * b; if (luch(S, P, { ...d, x, y }, x + vx * R, y + vy * R, -1, null, t).dom === c0) pop++; }
  if (!pop) return null; const kE = k * pop / n; return { k: kE, vsego: k, pushki: zalpPo(S, P, d, c, L || luch(S, P, d, q.x, q.y, -1), kE, w || 0).pushki }; }
// Число жеста: все залпы вместе минус сбитое чужими Пушками и минус sigma разбросов — веер случаен, и лишнего прицел не обещает.
export function chisloZhesta(P, zalpy) { let k = 0, d2 = 0; const sb = sbivayut(P, zalpy); for (const z of zalpy) { const p = Math.min(1, z.k / z.vsego); k += z.k - (sb.get(z) || 0); d2 += z.vsego * p * (1 - p); }
  return Math.max(0, Math.round(k - P.svob.vid.dojdet.sigma * Math.sqrt(d2))); }

// Своя планета под пальцем. Палец в её круге — она. Иначе палец в круге другой планеты — касание той планеты, своей нет.
// Иначе ближайшая своя, чей край не дальше kas клеток. Зона своей планеты одна и та же при живом выборе и без него: один палец — один ход.
export function svoyaPod(doma, x, y, radius, kas, vlad = 1) { let b = null, best = Infinity, chuzh = false;
  for (const d of doma) { const L = Math.hypot(d.x - x, d.y - y) - radius(d); if (d.vlad !== vlad) { if (L < 0) chuzh = true; continue; } if (L < best && L < kas) { best = L; b = d; } }
  return b && (best < 0 || !chuzh) ? b : null; }

// Сбор планет жеста: свои планеты, по кругу которых (r(d) — радиус сбора) прошёл путь пальца put [[x, y], …]. uzhe — кто уже в жесте.
export function sbor(doma, put, r, uzhe, vlad = 1) { const o = [];
  for (let i = 1; i < put.length; i++) { const [px, py] = put[i - 1], ax = put[i][0] - px, ay = put[i][1] - py, l2 = ax * ax + ay * ay;
    for (const q of doma) { if (q.vlad !== vlad || uzhe.has(q.id) || o.includes(q.id)) continue; const f = l2 ? Math.max(0, Math.min(1, ((q.x - px) * ax + (q.y - py) * ay) / l2)) : 0; if (Math.hypot(px + ax * f - q.x, py + ay * f - q.y) < r(q)) o.push(q.id); } }
  return o; }

// Планета жеста, над которой палец: первая ловит его до края × vyhod (отмена), другая собранная — до края + zapas (перелив в неё).
// Палец в круге планеты вне жеста — это касание той планеты: запас своей туда не достаёт. То же правило, что pricel.js → celPalca и svoyaPod.
export function nad(doma, ist, x, y, radius, vyhod, zapas) { const id0 = [...ist][0], L = q => Math.hypot(q.x - x, q.y - y), chuzh = doma.some(q => !ist.has(q.id) && L(q) < radius(q)); let b = null;
  for (const id of ist) { const q = doma[id], r = radius(q); if (L(q) < (id === id0 ? r * (chuzh ? 1 : vyhod) : r + (chuzh ? 0 : zapas)) && (!b || L(q) < L(b))) b = q; }
  return b; }

// Планеты, которые отняли посреди жеста, уходят из него. Последнюю оставляем: отрыв ответит, что стрелять нечем (main.js → otpustil). Вернёт, сколько ушло.
export function poteri(doma, ist, vlad = 1) { const u = [...ist].filter(id => doma[id].vlad !== vlad); if (u.length === ist.size) u.shift(); for (const id of u) ist.delete(id); return u.length; }

// Кривая Катмулла — Рома между точками b и c (a и d — соседи), точки через shag клеток. Быстрый палец даёт редкие точки, и на повороте
// прямые отрезки срезают угол мимо планеты; кривая идёт там, где шёл палец. Делить прямой отрезок бесполезно — точки лягут на него же.
export function splajn(a, b, c, d, shag) { const n = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / shag)), o = [b];
  for (let i = 1; i <= n; i++) { const t = i / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); }
  return o; }

// Знак ведущей планеты: короткая дуга-полумесяц у её края со стороны пальца (не кольцо — кольцом отмечен выбор). Ряды того же вида, что у уса
// (pricel.js → us): { x, y, nx, ny, h, a }. r — радиус планеты, yarko — svob.vid.vedushchaya, V — svob.vid.vedushchaya_vid [радиус дуги в радиусах планеты, полуугол в радианах, полутолщина в клетках], n — рядов.
export function duga(d, r, tk, yarko, V, n) { const u0 = Math.atan2(tk.y - d.y, tk.x - d.x), o = [];
  for (let i = 0; i <= n; i++) { const k = 2 * i / n - 1, u = u0 + k * V[1], s = 1 - k * k; o.push({ x: d.x + Math.cos(u) * r * V[0], y: d.y + Math.sin(u) * r * V[0], nx: Math.cos(u), ny: Math.sin(u), h: Math.max(0.01, V[2] * s), a: yarko * s }); }
  return o; }
;(globalThis.__sb || (globalThis.__sb = {}))['43bc2b8'] = 1;
