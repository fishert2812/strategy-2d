// «С якоря» (svob.yakor, галочка sv_yakor, выключена; адрес ?zakon_novyj=1; АРИЗ design/neon_svobodno/ariz_yakor_2212.md).
// Якорь держит планету, пока в ней меньше polno искр. Набрала — переполнена и снимается с якоря (растёт дальше, как росла). Жест с неё в ПУСТОЕ место поля бросает не искры, а саму планету:
// она уходит туда целиком, со всеми искрами. По пути чужая планета. Слабее катящейся — берётся с одного удара: в ней остаётся ostavit искр, шар катится дальше, к точке пальца.
// Сильнее — шар упёрся: его искры уходят в неё по одной раз в tar_s, как обычный залп, и он встаёт пустой у её края. Ядро с места не сбить: шар встаёт у него со всеми искрами, добивает его обычный залп — уже в упор.
// Жест в планету — обычный залп, как всегда. Сама планета не летит никогда. Правило одно для обеих сторон, случая и часов в нём нет.
import { rPop, kamenXY, bronya, poslat } from './sim.js';

export const est = D => { const Y = D.svob && D.svob.yakor; return Y && Y.vkl ? Y : null; };
const mozhet = d => d.tip !== 'hq' && d.tip !== 'chervo' && d.tip !== 'zvezda'; // Ядро и парные планеты стоят всегда
export const polna = (D, d) => { const Y = est(D); return !!(Y && d.vlad && !d.let && mozhet(d) && d.n >= Y.polno - 0.01); };
export const svobodna = (D, d) => !!(d.let || polna(D, d)); // без якоря: полна или летит
// Бросит ли жест в точку (x, y) саму планету: планета полна, а палец — в пустом месте (не ближе zapas клеток к краю любой планеты).
export const brosok = (S, D, d, x, y) => polna(D, d) && !d.ochered.length && S.doma.every(c => Math.hypot(c.x - x, c.y - y) > rPop(D, c) + est(D).zapas);

const vPole = (D, d, x, y) => { const r = rPop(D, d) + est(D).kraj, a = D.pole.shir / 2 - r, b = D.pole.vys / 2 - r; return [Math.max(-a, Math.min(a, x)), Math.max(-b, Math.min(b, y))]; };
// Шаг полёта: сдвигает q { x, y, let } и вернёт 0 — летит, 'mesto' — доехала, 'kamen', чужую планету — упёрлась в неё. Свои планеты (и взятые в этом броске, vz) она проходит насквозь, как их проходят свои искры.
function shazhok(S, D, d, q, dt, t, vz) { const Y = est(D), dx = q.let.x - q.x, dy = q.let.y - q.y, L = Math.hypot(dx, dy), v = Math.min(Y.v, Y.v_min + L * Y.tormoz) * dt; if (L <= v || L < 1e-6) { q.x = q.let.x; q.y = q.let.y; return 'mesto'; }
  const ux = dx / L, uy = dy / L, x = q.x + ux * v, y = q.y + uy * v, r = rPop(D, d), vstr = (cx, cy, R) => (cx - q.x) * ux + (cy - q.y) * uy > 0 && Math.hypot(cx - x, cy - y) < R; // задело только то, что впереди: из касания можно уйти прочь
  for (const c of S.doma) if (c.id !== d.id && c.vlad !== d.vlad && !(vz && vz.includes(c.id)) && vstr(c.x, c.y, r + rPop(D, c))) return c;
  for (const k of S.kamni || []) { const p = kamenXY(k, t); if (vstr(p.x, p.y, r + k.r)) return 'kamen'; }
  q.x = x; q.y = y; return 0; }
// Встала — не на чужом месте: сдвигается на ближайшее свободное, с просветом zazor.
function vstat(S, D, d, q) { const Y = est(D), r = rPop(D, d), pusto = (x, y) => S.doma.every(c => c.id === d.id || Math.hypot(c.x - x, c.y - y) >= r + rPop(D, c) + Y.zazor - 1e-6), x0 = q.x, y0 = q.y;
  for (let k = 0; k < 24; k++) for (let i = 0; i < (k ? 16 : 1); i++) { const a = i * Math.PI / 8, z = Math.sign(y0) || 1, [x, y] = vPole(D, d, x0 + z * Math.cos(a) * k * 0.15, y0 - z * Math.sin(a) * k * 0.15); if (pusto(x, y)) { q.x = x; q.y = y; return; } } } // кругами от места: ближайшее свободное; для верхней и нижней половины поля обход зеркальный
const nado = (S, D, d, c, t) => Math.floor((c.n + (c.vlad ? D.doma[c.tip].rost * t : 0)) * bronya(S, D, c)) + 1; // сколько искр взяли бы c через t секунд: больше ли шар
// Чем кончится бросок в (x, y): { x, y — где встанет, vz — планеты, которые возьмёт по дороге, dom — в какой остановится (−1 — ни в какой), n — сколько искр останется }. Прицел и компьютер считают тем же шагом, что бой.
export function kuda(S, D, d, x, y) { const [a, b] = vPole(D, d, x, y), q = { x: d.x, y: d.y, let: { x: a, y: b } }, vz = []; let n = Math.floor(d.n), dom = -1;
  for (let i = 0; i < 500; i++) { const e = shazhok(S, D, d, q, 1 / 20, S.t + i / 20, vz); if (!e) continue; if (!e.tip || e.tip === 'hq') { vstat(S, D, d, q); break; } const k = nado(S, D, d, e, i / 20); if (n - 1 < k) { dom = e.id; n = 1; vstat(S, D, d, q); break; } vz.push(e.id); n -= 1 + Math.min(est(D).ostavit, Math.max(0, n - 2)); n = Math.max(1, n); }
  return { x: q.x, y: q.y, vz, dom, n }; }

export function brosit(S, D, d, x, y) { if (!brosok(S, D, d, x, y)) return 0; const [a, b] = vPole(D, d, x, y), k = Math.floor(d.n), L = Math.hypot(a - d.x, b - d.y) || 1;
  (S.yaN = S.yaN || [0, 0, 0])[d.vlad]++; d.plan = null; d.kor = null; d.let = { x: a, y: b, vl: d.vlad, ux: (a - d.x) / L, uy: (b - d.y) / L }; S.sob.push({ tip: 'yakor', dom: d.id, vlad: d.vlad, ux: d.let.ux, uy: d.let.uy, k }); return k; }

export function shag(S, D, dt, prishel) { const Y = est(D); if (!Y) return;
  for (const d of S.doma) { const l = d.let; if (!l || S.itog) continue; if (l.vl !== d.vlad) { d.let = null; vstat(S, D, d, d); continue; } // сбили в полёте — встала там, где взяли
    if (l.cel != null) { const c = S.doma[l.cel]; l.t += dt; // удар: сильнее — первая же искра берёт планету; слабее — искры перетекают, пока свои не кончатся
      while (l.t >= Y.tar_s) { l.t -= Y.tar_s; if (c.vlad === d.vlad) { const o = Math.min(Y.ostavit, Math.max(0, Math.floor(d.n) - 1)); d.n -= o; c.n += o; l.cel = null; break; } if (d.n < 2) { d.let = null; vstat(S, D, d, d); break; }
        d.n -= 1; prishel(S, D, { vlad: d.vlad, x: (d.x + c.x) / 2, y: (d.y + c.y) / 2, ux: l.ux, uy: l.uy, izId: d.id, iz: d.tip, v: c.id, sv: true, ...(l.silnee ? { usil: (c.n + 1) * bronya(S, D, c), zp: 1 } : {}) }, c); if (S.itog) return; if (c.vlad === d.vlad) l.t += Y.tar_s; }
      continue; }
    const e = shazhok(S, D, d, d, dt, S.t); if (!e) continue;
    if (e.tip && e.tip !== 'hq') { l.silnee = d.n - 1 >= nado(S, D, d, e, 0) ? 1 : 0; l.cel = e.id; l.t = -Y.upor_s; S.sob.push({ tip: 'yakor_udar', dom: d.id, vlad: d.vlad, v: e.id, x: d.x + l.ux * rPop(D, d), y: d.y + l.uy * rPop(D, d) }); } else { d.let = null; vstat(S, D, d, d); S.sob.push({ tip: 'yakor_stal', dom: d.id, vlad: d.vlad }); } } }

// Ход компьютера (и робота, что пользуется законом): прямая, на которой полная планета возьмёт больше всего, — палец в пустое место на этой прямой. Нет такой — null.
export function hod(S, D, kto, nichi) { const Y = est(D); let b = null; if (!Y) return b; const V = D.pole.vys / 2, W = D.pole.shir / 2;
  for (const d of S.doma) { if (d.vlad !== kto || !polna(D, d)) continue;
    for (const c of S.doma) { if (c.vlad === kto || !mozhet(c)) continue; const L = Math.hypot(c.x - d.x, c.y - d.y), ux = (c.x - d.x) / L, uy = (c.y - d.y) / L;
      for (let z = L + rPop(D, c) + Y.zapas + 0.1; z < L + 9; z += 0.7) { const x = d.x + ux * z, y = d.y + uy * z; if (Math.abs(x) > W || Math.abs(y) > V + 0.3) break; if (!brosok(S, D, d, x, y)) continue; const q = kuda(S, D, d, x, y); if (!q.vz.length || q.dom >= 0 || nichi && q.vz.some(id => S.doma[id].vlad)) continue;
        const ves = q.vz.reduce((s, id) => { const e = S.doma[id]; return s + (D.bot.cena[e.tip] || 1) * (e.vlad ? 2 : 1) * (8 + e.n); }, 0) + q.n * 0.5 - Math.hypot(q.x - d.x, q.y - d.y) * 0.5; if (!b || ves > b.ves) b = { d, x, y, vz: q.vz, ves }; } } }
  return b; }
// Компьютер бросает не чаще раза в bot_s секунд и не больше чем на pokaz бросков впереди игрока: сам он закон только показывает — на ничьих планетах, не на чужих, — дальше отвечает броском на бросок. Кто закона не заметил, не наказан.
export function hodBota(S, D, kto) { const Y = est(D); S.yaN = S.yaN || [0, 0, 0]; if (kto === 2 && (S.yaN[2] >= S.yaN[1] + Y.pokaz || S.yaBotT != null && S.t - S.yaBotT < Y.bot_s)) return false; const h = hod(S, D, kto, kto === 2 && S.yaN[2] >= S.yaN[1]); if (!h || !poslat(S, D, h.d.id, -1, false, { x: h.x, y: h.y, cel: -1 })) return false; if (kto === 2) S.yaBotT = S.t; return true; }
