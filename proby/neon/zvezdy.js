// Карта из звёзд (галочка sozv, design/neon_plan_fable/obertka.md, Роман 06.12: «Хороший план! Везде А… Реализовать!»).
// Победа рождает звезду: уровень блока — звезда, пять звёзд блока — созвездие, три созвездия упираются в стража
// (тёмный узел), за пятью стражами — Сердце. Карта не нарисована заранее: впереди темнота и одна светящаяся точка.
// model() и sost() — чистые (их проверяет test_zvezdy.mjs); zapusk() рисует на холсте размером с окно карты.
// Числа — neon.json → sozv. Партию модуль не трогает.

const TAU = Math.PI * 2;
const sl = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rgb = c => { const n = parseInt(c.slice(1), 16); return `${n >> 16},${n >> 8 & 255},${n & 255}`; };
export const klyuch = (blok, ur) => blok + '.' + (ur + 1);
export const klyuchStr = q => 'с' + q;
export const izKlyucha = k => k.includes('.') ? { blok: +k.split('.')[0], uroven: +k.split('.')[1] - 1, boss: 0 } : { blok: 3 * +k.slice(1) + 1, uroven: 0, boss: +k.slice(1) }; // ключ звезды → уровень блока или страж

// Расстановка: Z — neon.json → sozv. Координаты в точках карты шириной Z.shir; y растёт вниз, первый сектор внизу.
export function model(Z, sektorov = 5) {
  const zv = [], str = [], H = Z.verh + sektorov * Z.sektor_h + Z.niz, c = Z.shir / 2;
  for (let q = 1; q <= sektorov; q++) {
    const y0 = H - Z.niz - (q - 1) * Z.sektor_h;
    for (let i = 0; i < 3; i++) {
      const b = (q - 1) * 3 + i + 1, f = Z.figury[(b - 1) % Z.figury.length], cx = c + Z.sdvig[i] * (q % 2 ? 1 : -1), yb = y0 - i * Z.blok_h;
      f.t.forEach((p, u) => zv.push({ k: klyuch(b, u), blok: b, ur: u, sek: q, x: cx + p[0] * Z.fig_w, y: yb - p[1] * Z.fig_h }));
    }
    str.push({ k: klyuchStr(q), sek: q, x: c, y: y0 - 3 * Z.blok_h - Z.straz_dy });
  }
  return { zv, str, H, shir: Z.shir, serdce: { x: c, y: Z.verh * 0.45 }, po: k => zv.find(s => s.k === k) || str.find(s => s.k === k) };
}

// Вся сеть на одном экране: пять секторов лучами сходятся к Сердцу в середине; созвездия идут от края к стражу у Сердца.
export function modelSet(Z, vys, sektorov = 5, k = 1) { // k — точек экрана в единице карты: зазоры заданы в точках экрана
  const S = Z.set, zv = [], str = [], c = { x: Z.shir / 2, y: vys / 2 }, Rx = Z.shir / 2 - S.pole, Ry = Math.min(vys / 2 - S.pole, Rx * S.vytyanut), ug = q => (90 + (q - 1) * 360 / sektorov) * Math.PI / 180;
  for (let q = 1; q <= sektorov; q++) { const a = ug(q), ur = [Math.cos(a), Math.sin(a)], ut = [-ur[1], ur[0]];
    for (let i = 0; i < 3; i++) { const b = (q - 1) * 3 + i + 1, f = Z.figury[(b - 1) % Z.figury.length], cx = c.x + ur[0] * Rx * S.r[i], cy = c.y + ur[1] * Ry * S.r[i];
      f.t.forEach((p, u) => { const rr = -(p[1] - 0.5) * Z.fig_h * S.mel, tt = p[0] * Z.fig_w * S.mel; zv.push({ k: klyuch(b, u), blok: b, ur: u, sek: q, x: cx + ur[0] * rr + ut[0] * tt, y: cy + ur[1] * rr + ut[1] * tt }); }); }
    const sx0 = ur[0] * Rx * S.straz, sy0 = ur[1] * Ry * S.straz, sr = Math.max(Math.hypot(sx0, sy0), (S.straz_min / (2 * Math.sin(Math.PI / sektorov)) + 1) / k, (S.serdce_min + 1) / k), su = Math.atan2(sy0, sx0), sa = Math.round((su - Math.PI / 2) / (2 * Math.PI / sektorov)) * (2 * Math.PI / sektorov) + Math.PI / 2; /* стражи — правильным кругом: на вытянутом овале соседние слипались */
    str.push({ k: klyuchStr(q), sek: q, x: c.x + Math.cos(sa) * sr, y: c.y + Math.sin(sa) * sr }); }
  return { zv, str, H: vys, shir: Z.shir, serdce: c, set: true, po: k => zv.find(s => s.k === k) || str.find(s => s.k === k) };
}

// Что горит: blk — состояние блока (blok.js), zvezdy — neon_zvezdy { '4.2': 1..3, 'с1': 1..3 }.
// tek — ключ звезды, где сейчас бой (или стража); gorit — { ключ: яркость 1..3 }; strazhi — сколько стражей пройдено.
export function sost(blk, zvezdy = {}, vsego = 15) {
  const gorit = {}; if (!blk) return { gorit, tek: null, strazhi: 0, konec: false };
  const konec = !blk.boss && blk.blok > vsego, strazhi = blk.boss ? blk.boss - 1 : Math.min(5, Math.floor((blk.blok - 1) / 3));
  for (let b = 1; b <= vsego; b++) for (let u = 0; u < 5; u++) if (b < blk.blok || (b === blk.blok && !blk.boss && u < blk.uroven)) gorit[klyuch(b, u)] = Math.max(1, Math.min(3, zvezdy[klyuch(b, u)] || 1));
  for (let q = 1; q <= strazhi; q++) gorit[klyuchStr(q)] = Math.max(1, Math.min(3, zvezdy[klyuchStr(q)] || 1));
  return { gorit, tek: konec ? null : blk.boss ? klyuchStr(blk.boss) : klyuch(blk.blok, blk.uroven), strazhi, konec };
}
// Какая звезда родилась этой победой: blk — состояние уже после победы, chto — ответ blok.js (uroven, uzel, blok, boss).
export const rodilas = (blk, chto) => chto === 'boss' ? klyuchStr((blk.blok - 1) / 3) : chto === 'blok' ? klyuch(blk.blok - 1, 4) : chto === 'uroven' || chto === 'uzel' ? klyuch(blk.blok, blk.uroven - 1) : null;
export const vsegoZvezd = zvezdy => Object.entries(zvezdy || {}).reduce((a, [k, v]) => a + (/^(\d+\.\d|с\d)$/.test(k) ? v : 0), 0);

// Пятно света: заранее нарисованный круг-градиент, дальше только drawImage (быстро на телефоне).
const pyatna = {};
function pyatno(col) {
  if (pyatna[col]) return pyatna[col];
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  q.addColorStop(0, `rgba(${col},1)`); q.addColorStop(0.25, `rgba(${col},0.55)`); q.addColorStop(0.6, `rgba(${col},0.14)`); q.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = q; g.fillRect(0, 0, 128, 128); return pyatna[col] = c;
}
const svet = (g, x, y, r, col, a) => { if (a <= 0 || r <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(pyatno(col), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };

// Точка на нити от a к b (изгиб в сторону, свой у каждой пары), t — 0..1.
function naNiti(a, b, t, izg) { const mx = (a.x + b.x) / 2 + (b.y - a.y) * izg, my = (a.y + b.y) / 2 - (b.x - a.x) * izg, u = 1 - t; return { x: u * u * a.x + 2 * u * t * mx + t * t * b.x, y: u * u * a.y + 2 * u * t * my + t * t * b.y }; }
function nit(g, a, b, col, al, w, part = 1, izg = 0.12) {
  if (part <= 0 || al <= 0) return null; w *= nit.k; al *= nit.a; const n = 18, k = Math.max(1, Math.round(n * Math.min(1, part))); let p = a;
  for (const [ww, aa] of [[w * 4.5, al * 0.16], [w, al]]) { g.strokeStyle = `rgba(${col},${aa})`; g.lineWidth = ww; g.beginPath(); g.moveTo(a.x, a.y); for (let i = 1; i <= k; i++) { p = naNiti(a, b, Math.min(part, i / n), izg); g.lineTo(p.x, p.y); } g.stroke(); }
  return p;
}

// Малое поле уровня внутри точки: те же планеты, что в партии (urovni.json → doma: [x, y, тип, гарнизон, зеркально, хозяин]).
nit.k = 1; nit.a = 1;
function malPole(g, u, x, y, r, C, a = 1) {
  const sx = r / 5.2, sy = r / 8.4, t = (px, py, col, rr) => svet(g, x + px * sx, y - py * sy, rr, col, a);
  t(0, -5.6, C.moj, r * 0.2); t(0, 5.6, C.vrag, r * 0.2);
  for (const d of (u && u.doma) || [[0, -2.6, '', 0, false, 0], [0, 0, '', 0, false, 0], [0, 2.6, '', 0, false, 0]]) { const col = d[5] === 1 ? C.moj : d[5] === 2 ? C.vrag : C.nich; t(d[0], d[1], col, r * 0.13); if (d[4]) t(-d[0], -d[1], col, r * 0.13); }
}

// Препятствия Всей сети для подписей: звёзды, точки на нитях (с их изгибом), стражи, Сердце. [x, y, радиус] в единицах карты.
export function pregrady(M, Z) { const P = [], S = Z.set; for (const s of M.zv) P.push([s.x, s.y, S.zvezda_r]); for (const s of M.str) P.push([s.x, s.y, S.straz_r]); P.push([M.serdce.x, M.serdce.y, S.serdce_r]);
  const nitka = (a, b) => { for (let i = 1; i < 8; i++) { const p = naNiti(a, b, i / 8, 0.12); P.push([p.x, p.y, 1]); } };
  for (let i = 0; i + 1 < M.zv.length; i++) { const a = M.zv[i], b = M.zv[i + 1]; if (a.sek === b.sek) nitka(a, b); }
  for (let b = 1; b <= M.zv.length / 5; b++) { const zs = M.zv.filter(s => s.blok === b), f = Z.figury[(b - 1) % Z.figury.length]; for (const e of f.e || []) nitka(zs[e[0]], zs[e[1]]); }
  for (const s of M.str) { const zs = M.zv.filter(q => q.sek === s.sek); nitka(zs[zs.length - 1], s); } return P; }
// Зазор рамки {x, y, w, h} (центр и размер) до ближайшего препятствия, в единицах карты; меньше нуля — налезла.
export function zazorRamki(r, P) { let m = 1e9; for (const p of P) { const dx = Math.max(0, Math.abs(p[0] - r.x) - r.w / 2), dy = Math.max(0, Math.abs(p[1] - r.y) - r.h / 2); m = Math.min(m, Math.hypot(dx, dy) - p[2]); } return m; }
// Ставит подписи секторов: ближайшее к внешнему созвездию место, где рамка с запасом zazor не касается звёзд, нитей, стражей, других подписей и края.
export function podpisiMesta(M, Z, razm, zazor, dop = []) { const S = Z.set, P = [...pregrady(M, Z), ...dop], out = [];
  razm.forEach((rz, i) => { const zs = M.zv.filter(s => s.sek === i + 1 && s.blok === i * 3 + 1), cx = zs.reduce((a, s) => a + s.x, 0) / zs.length, cy = zs.reduce((a, s) => a + s.y, 0) / zs.length; let best = null, bz = -1e9, gotov = false;
    for (let ro = 24; ro <= 170 && !gotov; ro += 6) for (let n = 0; n < 24; n++) { const a = n * Math.PI / 12, r = { x: cx + Math.cos(a) * ro, y: cy + Math.sin(a) * ro, w: rz.w, h: rz.h };
      if (r.x - r.w / 2 < S.podpis_kraj || r.x + r.w / 2 > M.shir - S.podpis_kraj || r.y - r.h / 2 < S.podpis_verh || r.y + r.h / 2 > M.H - S.podpis_kraj) continue;
      let zz = zazorRamki(r, P); for (const q of out) zz = Math.min(zz, Math.max(Math.abs(q.x - r.x) - (q.w + r.w) / 2, Math.abs(q.y - r.y) - (q.h + r.h) / 2));
      if (zz > bz) { bz = zz; best = r; } if (zz >= zazor) { best = r; gotov = true; break; } }
    out.push(best || { x: cx, y: cy, w: rz.w, h: rz.h }); }); return out; }

// Рисует один кадр. V — вид: { M, S, Z, C, U (urovni.json), W, Hv, skroll, masht, t, rozhd, pod }.
function kadr(g, V) {
  const { M, S, Z, C, t } = V, k = V.W / M.shir * V.masht, lit = s => S.gorit[s.k] || 0;
  g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); g.clearRect(0, 0, V.W, V.Hv);
  g.setTransform(V.dpr * k, 0, 0, V.dpr * k, V.dpr * V.dx, V.dpr * (V.dy - V.skroll * k));
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; nit.k = M.set ? Z.set.nit : 1; nit.a = M.set ? Z.set.nit_a : 1;
  if (M.set) for (const s of M.str) { const z0 = M.zv.find(q => q.sek === s.sek && q.ur === 2 && q.blok % 3 === 2); svet(g, z0.x, z0.y, Z.set.tuman, C.sek[s.sek - 1], s.sek <= S.strazhi + 1 ? Z.set.tuman_a : Z.set.tuman_a * 0.45); }
  const y0 = (V.skroll * k - V.dy) / k - 140, y1 = y0 + V.Hv / k + 280, vid = s => s.y > y0 && s.y < y1;
  const tek = S.tek ? M.po(S.tek) : null, tekBlok = tek && tek.blok ? tek.blok : 0, R = V.rozhd, puls = 0.5 + 0.5 * Math.sin(t * Z.puls);
  // облака созвездий: свои — голубые, тёмное впереди — едва цветом сектора
  for (let b = 1; b <= M.zv.length / 5; b++) { const z = M.zv.filter(s => s.blok === b), cx = z.reduce((a, s) => a + s.x, 0) / 5, cy = z.reduce((a, s) => a + s.y, 0) / 5; if (!vid({ y: cy })) continue; const n = z.filter(lit).length; if (n) svet(g, cx, cy, Z.oblako, C.moj, Z.oblako_a * (0.4 + 0.12 * n)); else if (z[0].sek <= S.strazhi + 1) svet(g, cx, cy, Z.oblako * 0.8, C.sek[z[0].sek - 1], Z.oblako_a * 0.5); }
  // нити
  for (let i = 0; i < M.zv.length; i++) {
    const a = M.zv[i], b = M.zv[i + 1], f = Z.figury[(a.blok - 1) % Z.figury.length]; if (!vid(a) && !(b && vid(b))) continue;
    if (b && b.blok === a.blok && lit(a)) { const nov = R && R.k === b.k; if (lit(b)) { nit(g, a, b, C.moj, 0.9, 2.2, nov ? R.nit : 1); if (!nov && Z.iskry && (i * 7 + Math.floor(t * Z.iskry.chastota)) % Z.iskry.rezhe === 0) { const p = naNiti(a, b, (t * Z.iskry.chastota) % 1, 0.12); svet(g, p.x, p.y, Z.iskry.r * (M.set ? 0.5 : 1), '255,255,255', 0.9); } } else if (S.tek === b.k) { const dl = R && R.k === a.k ? R.rost * Z.rost : Z.rost + 0.04 * puls; nit(g, a, b, C.moj, 0.85, 2.2, dl); nit(g, a, b, C.moj, 0.22, 1.2, 1); for (let q = 0; q < 2; q++) { const p = naNiti(a, b, (t * 0.7 + q * 0.5) % 1, 0.12); svet(g, p.x, p.y, 8, '255,255,255', 0.85); } } } // нить дотянута не до конца, искры бегут по ней в точку
    if (a.ur === 4 && lit(a)) { // созвездие собрано: фигура замыкается, длинная нить уходит к следующему блоку или стражу
      const z5 = M.zv.slice(i - 4, i + 1), zam = R && R.zamok != null && R.blok === a.blok ? R.zamok : 1; for (const [p, q] of f.e || []) nit(g, z5[p], z5[q], C.moj, 0.5 * zam, 1.3, 1, 0.05);
      const kuda = a.blok % 3 === 0 ? M.str[a.sek - 1] : b, per = R && R.blok === a.blok ? R.perelet : 1; if (kuda) nit(g, a, kuda, C.moj, a.blok % 3 === 0 ? 0.8 : 0.35, a.blok % 3 === 0 ? 2 : 1.2, (a.blok % 3 === 0 && !S.gorit[kuda.k] ? Z.upor : 1) * per, 0.08); }
  }
  for (const s of M.str) if (S.gorit[s.k] && vid(s)) { const d = !M.set && M.zv.find(z => z.sek === s.sek + 1 && z.ur === 0); nit(g, s, d || M.serdce, C.moj, 0.5, 1.5, R && R.k === s.k ? R.nit : 1, 0.06); }
  // звёзды
  for (const s of M.zv) {
    if (!vid(s)) continue; const b = lit(s), nov = R && R.k === s.k;
    if (b && !(nov && R.sila <= 0)) { const sila = nov ? R.sila : 1, r = Z.r[b - 1] * (nov ? (0.4 + 0.6 * sila) * (1 + Z.rozhd_k * (1 - R.rost)) : 1) * (V.pod === s.k ? 1.25 : 1); const col = b === 3 ? C.zoloto : C.moj, ya = Z.yarko[b - 1] * sila, mig = 1 + 0.06 * Math.sin(t * 1.7 + s.x); svet(g, s.x, s.y, r * 2.6 * mig, col, 0.55 * ya); svet(g, s.x, s.y, r, C.moj, ya); svet(g, s.x, s.y, r * 0.55, '255,255,255', ya); if (b > 1) luchi(g, s.x, s.y, r * (b === 3 ? 2.6 : 1.7) * mig, col, 0.7 * ya); if (nov && R.vsp > 0) { const cv = R.n === 3 ? C.zoloto : '255,255,255', rv = Z.vspyshka_r * (0.3 + 0.7 * R.vsp); svet(g, s.x, s.y, rv, cv, 0.85 * (1 - R.vsp)); luchi(g, s.x, s.y, rv * 1.5, cv, 0.9 * (1 - R.vsp)); } }
    else if (S.tek === s.k) proto(g, s, Z, C, t, puls, V.U && V.U.bloki[s.blok - 1] && V.U.bloki[s.blok - 1].urovni[s.ur], M.set ? Z.set.zvezda : 1);
    else if (s.blok === tekBlok) svet(g, s.x, s.y, 7, C.nich, 0.3); // пустые места своего созвездия: его трудно бросить недособранным
    else if (M.set && s.blok > tekBlok && !lit(s)) { svet(g, s.x, s.y, Z.set.siluet_r, C.sek[s.sek - 1], Z.set.siluet_a * 1.6); const sl = M.zv[M.zv.indexOf(s) + 1]; if (sl && sl.blok === s.blok) nit(g, s, sl, C.sek[s.sek - 1], Z.set.siluet_a, 1.6, 1); if (s.ur === 0) for (const e of (Z.figury[(s.blok - 1) % Z.figury.length].e || [])) { const zs = M.zv.filter(q => q.blok === s.blok); nit(g, zs[e[0]], zs[e[1]], C.sek[s.sek - 1], Z.set.siluet_a * 0.7, 1.2, 1); } } // Вся сеть: будущее созвездие — тусклый силуэт цветом сектора
    else if (s.ur === 2 && s.blok > tekBlok && !lit(M.zv.find(q => q.blok === s.blok && q.ur === 0))) { const blizko = tekBlok && s.blok <= tekBlok + Z.kokonov && s.sek === (tek ? tek.sek : 0); g.globalAlpha = blizko ? 1 : Z.dalnie_a; kokon(g, s, Z, C, t, R && R.kokon === s.blok ? R.raskr : 0); g.globalAlpha = 1; } // будущие созвездия — коконы: ближние ясно, дальние едва
  }
  if (!M.set && V.metki && Z.drug_metka) { const K = Z.drug_metka; for (const kl in V.metki) { const s = M.po(kl); if (!s || !S.gorit[kl] || !vid(s)) continue; svet(g, s.x, s.y, K.oreol, K.cvet, K.oreol_a * (0.8 + 0.2 * Math.sin(t * K.puls))); for (let n = K.hvost; n >= 0; n--) { const u = t * K.puls - n * 0.22, x = s.x + Math.cos(u) * K.orbita, y = s.y + Math.sin(u) * K.orbita, q = 1 - n / (K.hvost + 1); svet(g, x, y, K.r * 2.6 * q, K.cvet, 0.9 * q); if (!n) svet(g, x, y, K.r, '255,255,255', 1); } } } // метка-искра: на этом уровне друг быстрее тебя
  if (V.tyag) { nit(g, V.tyag.ot, V.tyag, C.moj, 0.95, 2.6, 1, 0.04); svet(g, V.tyag.x, V.tyag.y, 16, '255,255,255', 0.9); } // жест «потяни»: нить за пальцем от последней звезды к своей точке
  // стражи: тёмный узел, пока не пройден; дальше проход
  for (const s of M.str) { if (!vid(s)) continue; straz(g, s, Z, C, t, !!S.gorit[s.k], S.tek === s.k, R && R.k === s.k ? R.sila : 1, R && R.k === s.k && R.zamok != null ? Math.sin(Math.min(1, R.zamok) * Math.PI) : 0, !!V.faza && S.tek === s.k); if (R && R.k === s.k && R.zamok > 0 && R.zamok < 1) { const p = R.zamok, rr = Z.straz_r * (1 + Z.volna * p); svet(g, s.x, s.y, rr * 1.6, C.moj, 0.8 * (1 - p)); svet(g, s.x, s.y - rr * 0.5, rr, C.sek[Math.min(4, s.sek)], 0.5 * (1 - p)); svet(g, s.x, s.y, rr * 0.6, '255,255,255', 0.6 * (1 - p)); } } // прорыв: волна света уходит в следующий сектор
  if (S.strazhi >= 5 || M.set) { const s = M.serdce, m = M.set ? Z.serdce_set : 1, b = 0.6 + 0.4 * Math.sin(t * (1.2 + 0.5 * S.strazhi)); svet(g, s.x, s.y, (110 + 20 * b) * m, '255,154,60', 0.2 + 0.08 * S.strazhi); svet(g, s.x, s.y, (34 + 6 * b) * m, '255,224,160', 0.5 + 0.1 * S.strazhi); svet(g, s.x, s.y, 12 * m, '255,255,255', 1); } // Сердце бьётся сильнее с каждым пройденным стражем
  if (V.vstr != null && Z.vstrecha) { const W = Z.vstrecha, sv = M.zv.filter(lit).slice(-W.zvezd), w = V.vstr * (sv.length - 1); /* волна кончается на последней звезде */ g.globalCompositeOperation = 'lighter'; sv.forEach((s, i) => { const a = Math.max(0, 1 - Math.abs(i - w) / W.shir); if (a > 0) svet(g, s.x, s.y, W.r, '255,255,255', a * W.yarko); }); }
  if (!M.set && V.bloki) { g.globalCompositeOperation = 'source-over'; g.textBaseline = 'middle'; g.shadowColor = '#000'; g.shadowBlur = 8; const P = Z.podpis_bl;
    V.bloki.forEach((tx, i) => { const zs = M.zv.filter(s => s.blok === i + 1); if (!tx || !zs.length || !tx[1] || i + 1 === tekBlok) return; const x0 = Math.min(...zs.map(s => s.x)), x1 = Math.max(...zs.map(s => s.x)), y0 = Math.min(...zs.map(s => s.y)), sleva = (x0 + x1) / 2 > M.shir / 2, ye = (y0 + P.dy - V.skroll) * k + V.dy, sh = P.shrift / V.masht; if (ye < P.verh || ye > V.Hv - P.niz) return; // подпись целиком или никак: не под кнопками сверху и не в тени нижней карточки
      g.textAlign = sleva ? 'right' : 'left'; g.font = `800 ${sh}px Inter, system-ui, sans-serif`; g.fillStyle = 'rgba(234,255,255,0.95)'; const x = sleva ? Math.max(P.kraj + 86, x0 - P.otstup) : Math.min(M.shir - P.kraj - 86, x1 + P.otstup), y = y0 + P.dy; for (let n = 0; n < 2; n++) g.fillText(tx[0], x, y); g.font = `700 ${sh - 1 / V.masht}px Inter, system-ui, sans-serif`; g.fillStyle = 'rgba(255,214,90,0.95)'; g.fillText(tx[1], x, y + sh + 4 / V.masht); });
    const tk = S.tek && M.po(S.tek); if (tk && V.ty) { g.textAlign = 'center'; g.font = `800 ${P.shrift}px Inter, system-ui, sans-serif`; g.fillStyle = '#eaffff'; for (let n = 0; n < 2; n++) g.fillText(V.ty, tk.x, tk.y + P.ty_dy); } g.shadowBlur = 0; }
  if (M.set && V.imena) { g.globalCompositeOperation = 'source-over'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#000'; g.shadowBlur = 8;
    const f1 = `800 ${Z.set.shrift}px Inter, system-ui, sans-serif`, f2 = `700 ${Z.set.shrift - 1}px Inter, system-ui, sans-serif`, tkS = S.tek && M.po(S.tek), sh = Z.set.shrift, klyuchR = V.imena.map(q => q.i + q.p).join('|') + M.H;
    if (V.ramkiK !== klyuchR) { const razm = V.imena.map(im => { g.font = f1; const w1 = g.measureText((im.i || '').toUpperCase()).width; g.font = f2; return { w: Math.max(w1, g.measureText(im.p || '').width), h: sh * 2 + 3 }; }); V.ramki = podpisiMesta(M, Z, razm, Z.set.podpis_zazor / V.kk, tkS ? [[tkS.x, tkS.y, Z.set.tochka_r]] : []); V.ramkiK = klyuchR; }
    V.ramki.forEach((r, i) => { const im = V.imena[i] || {}; g.font = f1; g.fillStyle = `rgba(${C.sek[i]},${im.zakr ? 0.55 : 1})`; for (let n = 0; n < 2; n++) g.fillText((im.i || '').toUpperCase(), r.x, r.y - (sh + 3) / 2); if (im.p) { g.font = f2; g.fillStyle = im.zakr ? 'rgba(200,205,235,0.6)' : 'rgba(255,214,90,0.95)'; g.fillText(im.p, r.x, r.y + (sh + 3) / 2); } });
    g.shadowBlur = 0; }
  g.globalCompositeOperation = 'source-over'; g.setTransform(1, 0, 0, 1, 0, 0);
  if (V.sled && Z.kometa && !M.set) { const K = Z.kometa, dp = V.dpr, x = K.sled[0] * dp, y = K.sled[1] * dp; g.globalCompositeOperation = 'lighter'; svet(g, x, y, K.r * 2.2 * dp, K.cvet_hv, 0.6 + 0.15 * Math.sin(t * 2)); svet(g, x, y, K.r * 0.8 * dp, '255,255,255', 1); g.globalCompositeOperation = 'source-over'; g.font = `700 ${13 * dp}px Inter, system-ui, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = `rgba(${K.cvet_hv},0.95)`; g.fillText(V.sled, x + 14 * dp, y); } // комета дня поймана: её искра и время остаются на небе до завтра
  V.kometaXY = null; if (V.kometa && Z.kometa) { const K = Z.kometa, f = (t / K.period) % 1; if (f < K.dolya) { const q = f / K.dolya, dp = V.dpr, x = V.W * (-0.2 + 1.4 * q), y = V.Hv * (K.y[0] + (K.y[1] - K.y[0]) * q) + Math.sin(q * Math.PI) * -K.duga, vx = 1.4 * V.W, vy = V.Hv * (K.y[1] - K.y[0]) - Math.cos(q * Math.PI) * Math.PI * K.duga, vl = Math.hypot(vx, vy), a = Math.sin(q * Math.PI) ** 0.5;
      g.globalCompositeOperation = 'lighter'; const hx = (x - vx / vl * K.hvost) * dp, hy = (y - vy / vl * K.hvost) * dp, gr = g.createLinearGradient(x * dp, y * dp, hx, hy); gr.addColorStop(0, `rgba(${K.cvet_hv},${0.85 * a})`); gr.addColorStop(1, `rgba(${K.cvet_hv},0)`); g.lineCap = 'round'; for (const [w, al] of [[K.r * 1.5, 0.35], [K.r * 0.55, 1]]) { g.globalAlpha = al; g.strokeStyle = gr; g.lineWidth = w * dp; g.beginPath(); g.moveTo(x * dp, y * dp); g.lineTo(hx, hy); g.stroke(); } g.globalAlpha = 1; svet(g, x * dp, y * dp, K.r * 3.2 * dp, K.cvet_hv, a * 0.7); svet(g, x * dp, y * dp, K.r * 1.3 * dp, '255,255,255', a); g.globalCompositeOperation = 'source-over'; V.kometaXY = { x, y }; if (V.drug) { g.font = `700 ${K.drug_shrift * dp}px Inter, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(V.drug).width / dp / 2 + 8, tx = Math.max(w, Math.min(V.W - w, x)); const ah = Math.min(1, a * 1.4), ph = K.drug_shrift * 0.95; g.beginPath(); g.roundRect((tx - w + 2) * dp, (y + K.drug_dy - ph) * dp, (w - 2) * 2 * dp, ph * 2 * dp, ph * dp); g.fillStyle = `rgba(${K.drug_fon},${0.86 * ah})`; g.fill(); g.lineWidth = dp; g.strokeStyle = `rgba(${K.cvet_hv},${0.55 * ah})`; g.stroke(); g.fillStyle = `rgba(${K.cvet_hv},${ah})`; g.fillText(V.drug, tx * dp, (y + K.drug_dy + 1) * dp); V.drugXY = { x: tx, y: y + K.drug_dy, a }; } /* время друга летит под кометой и не уходит за край экрана */ } }
}
// Твоя точка — протозвезда: звезда, которая ещё не родилась. Мягкое тело без обводки, вокруг кружат волокна света, искры по спирали
// падают внутрь, наружу расходится дыхание; внутри — поле уровня: твоё Ядро внизу, Ядро соперника наверху, планеты между ними.
function proto(g, s, Z, C, t, puls, u, mel) {
  const T = Z.proto, r = Z.tochka * (1 + 0.05 * puls), x = s.x, y = s.y;
  svet(g, x, y, r * 4.2, C.moj, 0.3 + 0.12 * puls); svet(g, x, y - r * 0.9, r * 2.2, C.vrag, 0.16); svet(g, x, y + r * 0.9, r * 2.2, C.moj, 0.22); // тёплое сверху — соперник, холодное снизу — ты
  for (let i = 0; i < T.dyhanie; i++) { const p = ((t * T.dyh_skorost + i / T.dyhanie) % 1), q = g.createRadialGradient(x, y, r * (1 + p * 1.5) * 0.86, x, y, r * (1 + p * 1.5)); q.addColorStop(0, `rgba(${C.moj},0)`); q.addColorStop(0.7, `rgba(${C.moj},${0.3 * (1 - p)})`); q.addColorStop(1, `rgba(${C.moj},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * (1 + p * 1.5), 0, TAU); g.fill(); }
  { const q = g.createRadialGradient(x, y, r * 0.2, x, y, r * 1.12); q.addColorStop(0, 'rgba(6,10,30,0.0)'); q.addColorStop(0.72, `rgba(${C.moj},0.10)`); q.addColorStop(0.92, `rgba(${C.moj},${0.5 + 0.2 * puls})`); q.addColorStop(1, `rgba(${C.moj},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 1.12, 0, TAU); g.fill(); } // оболочка светом, без линии
  for (let i = 0; i < T.volokon; i++) { const a0 = sl(i * 3.1) * TAU + t * (0.25 + sl(i) * 0.5) * (i % 2 ? 1 : -1), rx = r * (1.05 + sl(i * 5) * 0.55), ry = rx * (0.35 + sl(i * 7) * 0.5), nak = sl(i * 11) * Math.PI, dl = 0.9 + sl(i * 13) * 1.6;
    for (let j = 0; j < 5; j++) { g.strokeStyle = `rgba(${i % 3 ? C.moj : '255,255,255'},${(0.07 + 0.09 * j) * (0.6 + 0.4 * sl(i * 17))})`; g.lineWidth = 0.7 + j * 0.25; g.beginPath(); g.ellipse(x, y, rx, ry, nak, a0 + dl * j / 5, a0 + dl * (j + 1.15) / 5); g.stroke(); } } // хвост волокна тает
  for (let i = 0; i < T.iskr; i++) { const p = (t * T.iskr_skorost + sl(i * 19)) % 1, a = sl(i * 23) * TAU + p * 5 + t * 0.3, rr = r * (2.3 - 1.5 * p); svet(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.9, (5 - 2.5 * p) * mel, i % 4 ? C.moj : '255,255,255', Math.sin(p * Math.PI) * 0.9); }
  const R = r * 0.74, sx = R / 4.6, sy = R / 6.6, pl = [[0, -5.6, 1, 30], [0, 5.6, 2, 30]]; for (const d of (u && u.doma) || [[0, -2.6, '', 8, false, 0], [0, 0, '', 8, false, 0], [0, 2.6, '', 8, false, 0]]) { pl.push([d[0], d[1], d[5] || 0, d[3] || 8]); if (d[4]) pl.push([-d[0], -d[1], d[5] === 1 ? 2 : d[5] === 2 ? 1 : 0, d[3] || 8]); }
  const px = d => x + d[0] * sx, py = d => y - d[1] * sy; g.lineWidth = 0.6;
  for (let i = 0; i < pl.length; i++) { let b = -1, bd = 1e9; for (let j = 0; j < pl.length; j++) if (j !== i) { const q = Math.hypot(pl[i][0] - pl[j][0], pl[i][1] - pl[j][1]); if (q < bd && (pl[j][1] > pl[i][1] || i === 1)) { bd = q; b = j; } } if (b >= 0) { g.strokeStyle = `rgba(${C.nich},0.28)`; g.beginPath(); g.moveTo(px(pl[i]), py(pl[i])); g.lineTo(px(pl[b]), py(pl[b])); g.stroke(); } } // нити поля, как в партии
  pl.forEach((d, i) => { const col = d[2] === 1 ? C.moj : d[2] === 2 ? C.vrag : '225,230,255', yad = i < 2, rr = (yad ? 0.2 : 0.09 + Math.min(0.06, d[3] / 400)) * r * (yad ? 1 + 0.12 * Math.sin(t * 3 + i * 3) : 1); svet(g, px(d), py(d), rr * 2.6, col, yad ? 0.75 : 0.5); svet(g, px(d), py(d), rr, '255,255,255', yad ? 1 : 0.8); });
}
function luchi(g, x, y, r, col, a) { for (const [dx, dy] of [[1, 0], [0, 1]]) { const q = g.createLinearGradient(x - dx * r, y - dy * r, x + dx * r, y + dy * r); q.addColorStop(0, `rgba(${col},0)`); q.addColorStop(0.5, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); g.strokeStyle = q; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - dx * r, y - dy * r); g.lineTo(x + dx * r, y + dy * r); g.stroke(); } }
function kokon(g, s, Z, C, t, raskr) {
  const r = Z.kokon * (1 + raskr * 1.6), a = 1 - raskr; svet(g, s.x, s.y, r * 1.5, C.nich, 0.14 * a);
  for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(${C.nich},${0.34 * a})`; g.lineWidth = 0.8; g.beginPath(); g.ellipse(s.x, s.y, r * (0.5 + sl(s.blok * 9 + i) * 0.5), r * (0.25 + sl(s.blok * 7 + i) * 0.4), sl(s.blok + i * 3) * 3.1 + t * 0.05 * (i % 2 ? 1 : -1), 0, TAU); g.stroke(); }
}
function straz(g, s, Z, C, t, proyden, tut, sila, volna = 0, ranen = false) { // ranen — страж побит на первом поле и отступил: он сжался, половина колец разорвана, с твоей стороны в него бьёт твой свет
  const r = Z.straz_r * (ranen ? Z.straz_ranen.r : 1); g.globalCompositeOperation = 'source-over';
  if (!proyden || sila < 1) { const q = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, r * 1.7); q.addColorStop(0, 'rgba(1,1,5,0.96)'); q.addColorStop(0.6, 'rgba(1,1,5,0.85)'); q.addColorStop(1, 'rgba(1,1,5,0)'); g.fillStyle = q; g.globalAlpha = proyden ? 1 - sila : 1; g.beginPath(); g.arc(s.x, s.y, r * 1.7, 0, TAU); g.fill(); g.globalAlpha = 1; }
  g.globalCompositeOperation = 'lighter'; const raz = proyden ? 1 + sila * 0.9 + volna * 2.2 : 1;
  if (!(proyden && Z.serdce_set && sila >= 1 && !volna)) /* во Всей сети у пройденного стража остаётся только свет: кольца шумели поверх созвездий */ for (let i = 0; i < 20; i++) { if (ranen && i % 2) continue; g.strokeStyle = `rgba(150,120,170,${(0.16 + sl(i * 3 + s.sek) * 0.2) * (proyden ? 0.5 : 1)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(s.x, s.y, r * raz * (0.55 + sl(i + s.sek * 5) * 0.5), r * raz * (0.2 + sl(i * 2 + s.sek) * 0.5), sl(i * 7 + s.sek) * 3.1 + t * 0.04 * (i % 2 ? 1 : -1), 0, proyden || ranen ? 4.2 : TAU); g.stroke(); }
  if (ranen && !proyden) { svet(g, s.x, s.y + r * 1.1, r * Z.straz_ranen.svet_r, C.moj, Z.straz_ranen.svet_a * (0.8 + 0.2 * Math.sin(t * 2))); svet(g, s.x, s.y + r * 1.1, r * 0.25, '255,255,255', 0.5); }
  if (proyden) { svet(g, s.x, s.y, r * 0.9, C.moj, 0.5 * sila); svet(g, s.x, s.y, r * 0.3, '255,255,255', 0.9 * sila); return; }
  const p = tut ? 0.75 + 0.25 * Math.sin(t * 3) : 0.55; svet(g, s.x, s.y, r * 0.55, C.vrag, 0.4 * p); svet(g, s.x, s.y, r * 0.2, C.vrag, 0.95); svet(g, s.x, s.y, r * 0.08, '255,255,255', 1);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 0.2; g.strokeStyle = `rgba(${C.vrag},${0.6 * p})`; g.lineWidth = 1; g.beginPath(); g.moveTo(s.x + Math.cos(a) * r * 0.22, s.y + Math.sin(a) * r * 0.22); g.lineTo(s.x + Math.cos(a) * r * 0.34, s.y + Math.sin(a) * r * 0.34); g.stroke(); }
}

// Рождение звезды по времени: ts — секунд от начала показа. Вспышек столько, сколько звёзд за уровень.
export function rozhdenie(Z, ts, n, chto) {
  ts -= Z.anim.zhdat || 0; if (ts < 0) ts = 0; const A = Z.anim, sila = Math.min(1, ts / A.poyavl), i = Math.floor((ts - A.poyavl) / A.vspyshka), vsp = ts < A.poyavl || i >= n ? 0 : ((ts - A.poyavl) % A.vspyshka) / A.vspyshka, t1 = A.poyavl + n * A.vspyshka;
  const o = { sila, vsp: vsp > 0 ? vsp : 0, n: Math.min(n, Math.max(0, i + 1)), nit: Math.min(1, ts / A.poyavl), rost: Math.max(0, Math.min(1, (ts - t1) / A.rost)), zamok: null, perelet: 1, kokon: 0, raskr: 0, konec: t1 + A.rost };
  if (chto === 'blok' || chto === 'boss') { o.zamok = Math.max(0, Math.min(1, (ts - t1) / A.zamok)); o.perelet = Math.max(0, Math.min(1, (ts - t1 - A.zamok) / A.perelet)); o.raskr = Math.max(0, Math.min(1, (ts - t1 - A.zamok - A.perelet) / A.kokon)); o.konec = t1 + A.zamok + A.perelet + A.kokon; }
  o.konec += A.zhdat || 0; return o;
}

// Ставит карту на холст и ведёт её кадры, пока холст на странице. o: { Z, C, U, blk, zvezdy, rozhd: { k, n, chto } | null, obzor, naKas(ключ) }.
export function zapusk(cv, o) {
  const d = cv.closest('#doroga'); if (!d) return null; const mel = o.obzor ? o.Z.set.mel : 1, Z = o.obzor ? { ...o.Z, r: o.Z.r.map(x => x * o.Z.set.zvezda), tochka: o.Z.tochka * o.Z.set.zvezda, kokon: o.Z.kokon * mel * 1.6, straz_r: o.Z.straz_r * o.Z.set.zvezda * o.Z.set.straz_k, oblako: o.Z.oblako * mel * 1.3, serdce_set: o.Z.set.serdce } : o.Z, M = o.obzor ? modelSet(o.Z, d.clientHeight * o.Z.shir / d.clientWidth, 5, d.clientWidth / o.Z.shir) : model(Z), S = sost(o.blk, o.zvezdy), g = cv.getContext('2d'); if (!g) return null;
  const C = { moj: rgb(o.C.moj), vrag: rgb(o.C.vrag), nich: '170,180,210', zoloto: '255,214,130', sek: o.C.sektora.map(rgb) };
  const V = { sled: o.sled, drug: o.drug || '', metki: o.metki || null, faza: o.faza || 0, kk: d.clientWidth / o.Z.shir, kometa: o.kometa, imena: o.imena, ty: o.ty, bloki: o.bloki, M, S, Z, C, U: o.U, t: 0, rozhd: null, pod: null, masht: 1, dx: 0, dy: 0, skroll: 0, dpr: Math.min(2, devicePixelRatio || 1) }, kv = cv.parentElement, t0 = performance.now();
  const razmer = () => { V.W = d.clientWidth; V.Hv = d.clientHeight; cv.width = Math.round(V.W * V.dpr); cv.height = Math.round(V.Hv * V.dpr); cv.style.width = V.W + 'px'; cv.style.height = V.Hv + 'px'; const k = V.W / M.shir;
    if (o.obzor) { V.masht = 1; V.dx = V.dy = 0; kv.style.height = V.Hv + 'px'; } else { V.masht = 1; V.dx = V.dy = 0; d.classList.remove('sekc'); kv.style.height = Math.round(M.H * k) + 'px'; } return k; };
  const k = razmer(), cel = S.tek ? M.po(S.tek) : M.zv[M.zv.length - 1], kGde = o.rozhd && M.po(o.rozhd.k) || cel;
  if (!o.obzor && o.skroll !== false) d.scrollTop = Math.max(0, kGde.y * k - d.clientHeight * (o.rozhd ? 0.5 : Z.skroll));
  const sx = (x, y) => ({ x: x * k * V.masht + V.dx, y: (y - (o.obzor ? 0 : d.scrollTop / k)) * k * V.masht + V.dy }); // точка карты → точка окна карты
  const pod = e => { const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top; let best = null, bd = Z.kasanie; for (const s of [...M.zv, ...M.str]) { if (!S.gorit[s.k] && S.tek !== s.k) continue; const p = sx(s.x, s.y), q = Math.hypot(p.x - px, p.y - py); if (q < bd) { bd = q; best = s; } } return best; };
  cv.addEventListener('click', e => { if (V.kometaXY && o.naKometa) { const r = cv.getBoundingClientRect(); if (Math.hypot(e.clientX - r.left - V.kometaXY.x, e.clientY - r.top - V.kometaXY.y) < Z.kometa.kas) { o.naKometa(); return; } } const s = pod(e); if (o.obzor) { const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top; let b = null, bd = 1e9; for (const q of [...M.zv, ...M.str]) { const p = sx(q.x, q.y), dd = Math.hypot(p.x - px, p.y - py); if (dd < bd) { bd = dd; b = q; } } if (b && o.naObzor) o.naObzor(b.sek); return; } if (s && o.naKas) { V.pod = s.k; setTimeout(() => { V.pod = null; }, 250); o.naKas(s.k, s); } });
  if (!o.obzor && o.naTyag && S.tek) { let ot = null; const pr = M.zv[M.zv.findIndex(s => s.k === S.tek) - 1], src = M.po(S.tek).blok && pr && S.gorit[pr.k] ? pr : null, gd = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('pointerdown', e => { const q = gd(e), a = src && sx(src.x, src.y); ot = a && Math.hypot(a.x - q.x, a.y - q.y) < Z.kasanie ? q : null; if (ot) { V.tyag = { ot: src, x: src.x, y: src.y }; e.preventDefault(); } });
    cv.addEventListener('pointermove', e => { if (!ot) return; const q = gd(e), sk = o.obzor ? 0 : d.scrollTop / k; V.tyag.x = (q.x - V.dx) / (k * V.masht); V.tyag.y = (q.y - V.dy) / (k * V.masht) + sk; });
    const konec = e => { if (!ot) return; const q = gd(e), c = sx(M.po(S.tek).x, M.po(S.tek).y), popal = Math.hypot(c.x - q.x, c.y - q.y) < Z.kasanie * 1.3; const stoyal = Math.hypot(ot.x - q.x, ot.y - q.y) < 10; ot = null; V.tyag = null; if (popal) o.naTyag(); else if (stoyal && e.pointerType === 'touch' && o.naKas) o.naKas(src.k, src); }; cv.addEventListener('pointerup', konec); cv.addEventListener('pointercancel', () => { ot = null; V.tyag = null; }); cv.addEventListener('touchstart', e => { const t = e.touches[0], r = cv.getBoundingClientRect(), a = src && sx(src.x, src.y); if (a && e.touches.length === 1 && Math.hypot(a.x - (t.clientX - r.left), a.y - (t.clientY - r.top)) < Z.kasanie) e.preventDefault(); }, { passive: false }); } // палец на последней звезде не листает карту, а тянет нить
  let vstr = null; if (o.vstrecha && Z.vstrecha && !o.obzor && !o.rozhd && o.skroll !== false) { const y = d.scrollTop, put = Math.min(Z.vstrecha.put * k, d.scrollHeight - d.clientHeight - y); if (put > 40) { vstr = { y, put }; d.scrollTop = y + put; const stop = () => { vstr = null; V.vstr = null; }; d.addEventListener('touchstart', stop, { passive: true, once: true }); d.addEventListener('wheel', stop, { passive: true, once: true }); } } // встреча: карта пробегает светом пройденный путь и садится на точку
  const zamery = ramki => { const kk = V.kk, P = [...pregrady(M, Z)], R = ramki || V.ramki || []; let pod = 1e9; R.forEach((r, i) => { pod = Math.min(pod, zazorRamki(r, P)); R.forEach((q, n) => { if (n > i) pod = Math.min(pod, Math.max(Math.abs(q.x - r.x) - (q.w + r.w) / 2, Math.abs(q.y - r.y) - (q.h + r.h) / 2)); }); }); let st = 1e9, se = 1e9; M.str.forEach((a, i) => { se = Math.min(se, Math.hypot(a.x - M.serdce.x, a.y - M.serdce.y)); M.str.forEach((b, n) => { if (n > i) st = Math.min(st, Math.hypot(a.x - b.x, a.y - b.y)); }); }); const kraj = R.every(r => r.x - r.w / 2 >= 0 && r.x + r.w / 2 <= M.shir && r.y - r.h / 2 >= 0 && r.y + r.h / 2 <= M.H); return { podpis: pod * kk, strazhi: st * kk, serdce: se * kk, kraj, ramki: R.map(r => ({ ...r })) }; }; // замеры Всей сети в точках экрана: зазор подписей, стражи между собой и до Сердца
  const vstr0 = vstr && { ...vstr };
  const api = { letit: () => !!vstr, vstrechaNa: ms => { if (vstr0) vstr = { ...vstr0, el: ms, stoj: true }; return !!vstr0; }, /* для кадров приёмки: встреча замирает на этом миге */ zamery, vstrecha: vstr ? vstr.put : 0, sekVid: () => { const y = (d.scrollTop + (d.clientHeight / 2 - V.dy) / V.masht) / k; let b = null, bd = 1e9; for (const s of M.zv) { const dd = Math.abs(s.y - y); if (dd < bd) { bd = dd; b = s; } } return b ? b.sek : 0; }, kSektoru: q => { const s = M.zv.find(w => w.sek === q && w.blok % 3 === 2 && w.ur === 2), SV = Z.sektor_vid, ss = SV ? [...M.zv, ...M.str].filter(w => w.sek === q) : []; if (ss.length) { const y0 = Math.min(...ss.map(w => w.y)) - SV.pole, y1 = Math.max(...ss.map(w => w.y)) + SV.pole; V.masht = Math.max(SV.masht_min, Math.min(1, (V.Hv - SV.verh - SV.niz) / ((y1 - y0) * k))); V.dx = V.W * (1 - V.masht) / 2; const nado = y0 * k - SV.verh / V.masht; d.scrollTop = Math.max(0, nado); V.dy = (d.scrollTop - nado) * V.masht; V.sekc = q; d.classList.toggle('sekc', V.masht < 1); } else if (s) d.scrollTop = Math.max(0, s.y * k - d.clientHeight * 0.5); }, kuda: () => { const s = S.tek && M.po(S.tek); if (!s || o.obzor) return 0; const y = sx(s.x, s.y).y; return y < -20 ? -1 : y > d.clientHeight + 20 ? 1 : 0; }, vidna: () => { const s = S.tek && M.po(S.tek); if (!s || o.obzor) return true; const y = sx(s.x, s.y).y; return y > -20 && y < d.clientHeight + 20; }, M, S, V, gde: key => { const s = M.po(key); return s ? sx(s.x, s.y) : null; }, kUzlu: (key, plavno) => { const s = M.po(key); if (s && V.masht !== 1) { const yc = d.scrollTop + (V.Hv / 2 - V.dy) / V.masht; V.masht = 1; V.dx = V.dy = 0; V.sekc = 0; d.classList.remove('sekc'); d.scrollTop = Math.max(0, yc - V.Hv / 2); } if (s) d.scrollTo({ top: Math.max(0, s.y * k - d.clientHeight * Z.skroll), behavior: plavno ? 'smooth' : 'auto' }); }, gotovo: !o.rozhd };
  let plyl = false, pred = 0; const shag = now => { if (!cv.isConnected || !d.offsetWidth) return; // меню закрыто или перерисовано — карта не тратит кадры партии
    const ts = Math.max(0, (now - t0) / 1000); V.t = ts; if (vstr) { if (!vstr.stoj) vstr.el = (vstr.el || 0) + Math.min(pred ? now - pred : 0, Z.vstrecha.shag_ms); /* часы встречи идут не быстрее shag_ms за кадр: пока игра догружается, кадр может стоять секунду, и полёт не должен в неё провалиться */ const q = Math.min(1, vstr.el / Z.vstrecha.ms), e = 1 - Math.pow(1 - q, 3); d.scrollTop = vstr.y + vstr.put * (1 - e); V.vstr = q; if (q >= 1 && !vstr.stoj) { vstr = null; V.vstr = null; } } pred = now; V.skroll = o.obzor ? 0 : d.scrollTop / k;
    if (o.rozhd) { V.rozhd = { ...rozhdenie(Z, ts, o.rozhd.n, o.rozhd.chto), k: o.rozhd.k, blok: o.rozhd.blok, kokon: o.rozhd.kokon }; if (!plyl && V.rozhd.zamok === 1 && S.tek) { plyl = true; api.kUzlu(S.tek, true); } if (ts > V.rozhd.konec && !api.gotovo) { api.gotovo = true; o.naGotovo && o.naGotovo(); } }
    kadr(g, V); requestAnimationFrame(shag); };
  requestAnimationFrame(shag); addEventListener('resize', () => { if (cv.isConnected) razmer(); }, { passive: true });
  return api;
}
