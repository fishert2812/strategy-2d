// Вид прицела «Свободного выстрела» без экрана (числа — neon.json → svob.vid.us). Роман 16.12: прицел ярче выстрела, лишние круги,
// жёлтый выбор — убрать; направление — короткой линией. Решение: прицела нет, его работу делают предметы поля.
// us — короткий «ус» от края планеты по пути искр; otzyvy — какие планеты отзовутся и как сильно; bliki — где путь касается края.
// main.js только рисует то, что вернули эти функции; сторож test_svob_pricel.mjs проверяет их без браузера.

// Ус: ряды поперёк пути искр. T — ломаная пути (sim.js → luch.tochki, от центра планеты), r0 — радиус планеты,
// w — ширина веера (доля расстояния вбок), q — фокус 0..1 (0 — веер, 1 — игла), K — svob.vid.us.
// Ряд: { x, y, nx, ny, h, a } — точка оси, нормаль, полуширина (клетки), яркость 0..1. Ус тает к концу и не длиннее K.dlina.
export function us(T, r0, w, q, K) {
  const ryady = [], N = K.ryadov, A = K.yarko[0] + (K.yarko[1] - K.yarko[0]) * q; let put = 0;
  for (let k = 1; k < T.length; k++) { if (T[k].razryv) break; put += Math.hypot(T[k].x - T[k - 1].x, T[k].y - T[k - 1].y); }
  const dl = Math.min(K.dlina, put - r0 - K.do_celi); if (dl <= 0.05) return ryady;
  for (let i = 0; i <= N; i++) { const u = i / N, s = r0 + dl * u, p = naPuti(T, s); if (!p) break;
    ryady.push({ x: p.x, y: p.y, nx: -p.uy, ny: p.ux, h: Math.max(K.tolsh / 2, w * s), a: A * Math.pow(1 - u, K.spad) * Math.min(1, u * N) }); }
  return ryady;
}
// Ус после зеркала: зеркало дальше, чем достаёт ус, — от точки касания идёт второй короткий ус по отражённому пути (K.otskok: [длина, доля яркости, потолок полуширины]).
// Так отскок можно целить, а линии до цели по-прежнему нет. Зеркало ближе длины уса — первый ус сам гнётся на нём, второго нет. pol — половина ширины поля.
export function usOtskok(T, r0, w, q, K, pol) {
  const ryady = [], O = K.otskok, N = K.ryadov; if (!O) return ryady; let s0 = 0, k0 = -1, put = 0;
  for (let k = 1; k < T.length; k++) { if (T[k].razryv) break; put += Math.hypot(T[k].x - T[k - 1].x, T[k].y - T[k - 1].y); if (k0 < 0 && k < T.length - 1 && Math.abs(Math.abs(T[k].x) - pol) < 0.15) { k0 = k; s0 = put; } }
  if (k0 < 0 || s0 <= r0 + K.dlina) return ryady; const dl = Math.min(O[0], put - s0 - K.do_celi), A = (K.yarko[0] + (K.yarko[1] - K.yarko[0]) * q) * O[1]; if (dl <= 0.05) return ryady;
  for (let i = 0; i <= N; i++) { const u = i / N, s = s0 + dl * u, p = naPuti(T, s); if (!p) break;
    ryady.push({ x: p.x, y: p.y, nx: -p.uy, ny: p.ux, h: Math.max(K.tolsh / 2, Math.min(w * s, O[2])), a: A * Math.pow(1 - u, K.spad) * Math.min(1, u * N) }); }
  return ryady;
}
// Точка на ломаной на расстоянии s от её начала и направление в ней; за разрывом (портал) пути нет.
function naPuti(T, s) { for (let k = 1; k < T.length; k++) { if (T[k].razryv) return null; const dx = T[k].x - T[k - 1].x, dy = T[k].y - T[k - 1].y, l = Math.hypot(dx, dy); if (!l) continue; if (s <= l || k === T.length - 1) { const f = Math.min(1, s / l); return { x: T[k - 1].x + dx * f, y: T[k - 1].y + dy * f, ux: dx / l, uy: dy / l }; } s -= l; } return null; }
// Длина уса в клетках и его «свет» (сумма яркость × площадь): мерки сторожа.
export const dlinaUsa = R => { let d = 0; for (let i = 1; i < R.length; i++) d += Math.hypot(R[i].x - R[i - 1].x, R[i].y - R[i - 1].y); return d; };
export const svetUsa = R => { let s = 0; for (let i = 1; i < R.length; i++) s += Math.hypot(R[i].x - R[i - 1].x, R[i].y - R[i - 1].y) * (R[i].h + R[i - 1].h) * (R[i].a + R[i - 1].a) / 2; return s; };

// Плавный ус (23.12, design/neon_svobodno/miganie_pricela_2312): перемены уса идут долями секунды, а не за кадр. Точность и путь искр не трогает.
// Z — память жеста по планетам, id — планета, cel — { dl — длина, ya — множитель яркости (мимо, раскол), w — ширина веера этого кадра, q — его фокус }, t — секунды, K — svob.vid.us.
// Длина и множитель тянутся к цели за K.plavno.s. Ширина честная сразу: веер раскрылся — новый широкий ус проступает, а прежний узкий гаснет за ten_s.
// Вернёт усы на рисование: [{ dl, ya, w, q }]; первый — честный, второй — гаснущий, пока он есть.
export function plavno(Z, id, cel, t, K) {
  const L = K.plavno, z = Z[id]; if (!L || !z || t < z.t || t - z.t > L.zabyt_s) { Z[id] = { ...cel, t, ten: null }; return [cel]; }
  const dt = t - z.t, k = 1 - Math.exp(-dt / L.s); if (z.ten && ((z.ten.a -= dt / L.ten_s) <= 0 || cel.w <= z.ten.w)) z.ten = null;
  if (cel.w - z.w > L.skachok && !z.ten) z.ten = { w: z.w, q: z.q, a: Math.max(0, 1 - dt / L.ten_s) };
  z.t = t; z.w = cel.w; z.q = cel.q; z.dl += (cel.dl - z.dl) * k; z.ya += (cel.ya - z.ya) * k; const a = z.ten ? z.ten.a : 0, u = { dl: z.dl, ya: z.ya * (1 - a), w: cel.w, q: cel.q };
  return a > 0 ? [u, { dl: z.dl, ya: z.ya * a, w: z.ten.w, q: z.ten.q }] : [u]; }
// Какой длины ус встанет на этом пути: не длиннее dlina и не дальше цели.
export const dlinaPuti = (T, r0, dlina, K) => { let put = 0; for (let k = 1; k < T.length; k++) { if (T[k].razryv) break; put += Math.hypot(T[k].x - T[k - 1].x, T[k].y - T[k - 1].y); } return Math.max(0, Math.min(dlina, put - r0 - K.do_celi)); };

// Отзыв планет: luchi — лучи веера (sim.js → veer.luchi, у луча dom — куда войдёт), glav — планета оси залпа (−1 — мимо),
// dalshe — куда пролетит прошивка (−1 — нет). Сила 0..1: главная цель — K.otzyv[0] и до 1 по доле лучей в неё;
// планета, что ловит край веера, — K.otzyv[1] × (0,4 + 0,6 × её доля): видно и при одном луче; прошивка — K.otzyv[2]. Мимо — пусто: никто не отозвался.
export function otzyvy(luchi, glav, dalshe, K) {
  const o = {}, n = luchi.length || 1, schet = {}; for (const L of luchi) if (L.dom >= 0) schet[L.dom] = (schet[L.dom] || 0) + 1;
  for (const id in schet) { const dolya = schet[id] / n; o[id] = +id === glav ? K.otzyv[0] + (1 - K.otzyv[0]) * dolya : K.otzyv[1] * (0.4 + 0.6 * dolya); }
  if (glav >= 0 && !(glav in o)) o[glav] = K.otzyv[0];
  if (dalshe >= 0) o[dalshe] = Math.max(o[dalshe] || 0, K.otzyv[2]);
  return o;
}
// Блики: точки ломаной на боковом крае поля (|x| = pol) — здесь путь касается зеркала. Конец пути не блик.
export function bliki(T, pol) { const b = []; for (let k = 1; k < T.length - 1; k++) if (!T[k].razryv && Math.abs(Math.abs(T[k].x) - pol) < 0.15) b.push({ x: T[k].x, y: T[k].y }); return b; }

// Цель под пальцем: своя (vlad 1) планета, если палец на её круге или в зоне запаса zapas за её краем (или ближе magnitSvoj) — она цель перелива;
// иначе ближайшая планета не дальше magnit. Вернёт { x, y, cel, dom }: cel — id своей планеты или −1.
// Роман 16.12: «своих пополнять нельзя, переливать не получается» — цель-своя ловилась в 0,5 клетки от центра, а источником
// планета становилась ближе 0,6 радиуса (0,44–0,59): попасть в щель между ними пальцем было нельзя.
// zapas — запас под палец вокруг своей планеты (клетки): отпустил на пару точек за краем — всё равно в неё.
export function celPalca(doma, x, y, magnit, magnitSvoj, radius, zapas = 0) { let b = null, best = Infinity; // Ядро крупнее magnit: своя планета ловит палец по своему кругу
  let kr = Infinity, chuzh = false; for (const d of doma) { const L = Math.hypot(d.x - x, d.y - y) - radius(d); if (d.vlad !== 1) { if (L < 0) chuzh = true; } else if (L < zapas && L < kr) { kr = L; b = d; } }
  if (b && (kr < 0 || !chuzh)) return { x: b.x, y: b.y, cel: b.id, dom: b }; // одно правило (21.12, Н9 и критик О2): палец в круге своей планеты или в её зоне запаса (край + zapas) — цель она, это пополнение, даже если чужая планета ближе magnit. Зон две — ближе та своя, чей край ближе. То же правило у планет жеста в main.js (pointermove, nad_)
  b = null; /* палец в круге чужой или ничьей планеты и не в круге своей — это касание той планеты: зона запаса своей сюда не достаёт, цель не своя. Одно правило с касанием (zalp.js → svoyaPod; критик круга 2, НК3: касание давало чужую, отрыв — свою) */
  for (const d of doma) { if (chuzh && d.vlad === 1) continue; const L = Math.hypot(d.x - x, d.y - y); if (L < best && L < (d.vlad === 1 ? Math.max(magnitSvoj, radius(d) + zapas) : magnit)) { best = L; b = d; } }
  return b ? { x: b.x, y: b.y, cel: b.vlad === 1 ? b.id : -1, dom: b } : { x, y, cel: -1, dom: null }; }
;(globalThis.__sb || (globalThis.__sb = {}))['0a00508'] = 1;
