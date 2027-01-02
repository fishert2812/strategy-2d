// Место подписи у планеты (чистый расчёт, без DOM; проверка — test_svob_mesto.mjs).
// o: { w, h — размер подписи; px, py, r — центр планеты и отступ; W, H, M, T0 — экран, поле у края, верх под полосой сил;
//      planety: [{ x, y, r, svoya }] — все планеты в точках; zanyato: [[l, t, w, h]] — другие подписи кадра; palec: [l, t, r, b] | null; por — порядок сторон; ML, MR — поля слева и справа, если они не M (вырез телефона на боку); chuzhaya — цена места ближе к соседке; zakryto: [l, t, w, h] | null — непрозрачная плашка }
// Круг 6: подпись не встаёт ближе к чужой планете, чем к своей, — это правило, а не штраф (Турбо подписывали у Фермы +3).
export const STORONY = [[0, -1], [1, 0], [-1, 0], [0, 1], [0.7, -0.7], [-0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]];
export function blizheSvoej(l, t, w, h, px, py, planety) { const cx = l + w / 2, cy = t + h / 2, dd = Math.hypot(cx - px, cy - py); for (const q of planety) if (!q.svoya && Math.hypot(cx - q.x, cy - q.y) < dd) return false; return true; }
export function mesto(o) {
  const { w, h, px, py, r, W, H, M = 4, T0 = 60, planety = [], zanyato = [], palec = null, znaki = [], zakryto = null, ML = M, MR = M, chuzhaya = 1000 } = o; let best = null;
  const probuj = (ax, ay, k) => { let l = px + ax * r * k - w / 2 + ax * w / 2, t = py + ay * r * k - h / 2 + ay * h / 2; let pen = 3 * (Math.max(0, ML - l) + Math.max(0, l + w + MR - W) + Math.max(0, T0 - t) + Math.max(0, t + h + M - H)); l = Math.max(ML, Math.min(W - MR - w, l)); t = Math.max(T0, Math.min(H - M - h, t));
    for (const q of planety) { const ov = q.r * 1.05 - Math.hypot(Math.max(l, Math.min(l + w, q.x)) - q.x, Math.max(t, Math.min(t + h, q.y)) - q.y); if (ov > 0) pen += 10 + ov * (q.svoya ? 4 : 2); }
    for (const q of znaki) { const ov = q.r - Math.hypot(Math.max(l, Math.min(l + w, q.x)) - q.x, Math.max(t, Math.min(t + h, q.y)) - q.y); if (ov > 0) pen += 60 + ov * 2; } /* знак щита под подписью хуже, чем подпись под пальцем: оба знака решают удар */
    if (!blizheSvoej(l, t, w, h, px, py, planety)) pen += chuzhaya;
    if (palec) { const ox = Math.min(l + w, palec[2]) - Math.max(l, palec[0]), oy = Math.min(t + h, palec[3]) - Math.max(t, palec[1]); if (ox > 0 && oy > 0) pen += 30 + Math.min(ox, oy); }
    for (const z of zanyato) { const ox = Math.min(l + w, z[0] + z[2]) - Math.max(l, z[0]), oy = Math.min(t + h, z[1] + z[3]) - Math.max(t, z[1]); if (ox > 0 && oy > 0) pen += 10 + Math.min(ox, oy); }
    if (zakryto) { const z = zakryto, ox = Math.min(l + w, z[0] + z[2]) - Math.max(l, z[0]), oy = Math.min(t + h, z[1] + z[3]) - Math.max(t, z[1]); if (ox > 0 && oy > 0) pen += 1200; } /* под непрозрачной плашкой числа нет совсем: лучше рядом с порталом (бой 53, 375×667) */
    if (!best || pen < best.pen) best = { l, t, pen }; };
  for (const [ax, ay] of o.por || STORONY) { probuj(ax, ay, 1); if (best.pen === 0) break; }
  if (best.pen >= 1000) for (const [ax, ay] of STORONY) probuj(ax, ay, 0.6); /* всюду ближе к соседке — прижимаем подпись к своей планете */
  return best;
}
// Откуда растёт подпись, когда подпрыгивает в k раз: доля ширины (0 — левый край, 1 — правый), чтобы и в прыжке она не вышла за экран шириной W.
// Обычно середина; у края опора сдвигается к нему, и число растёт внутрь поля (бой 9.4: «−3» у правого края срезало прыжком).
export function opora(l, w, W, k, M = 2) { const z = (k - 1) * w; if (!(z > 0)) return 0.5; return Math.max(0, Math.min(1, (l - M) / z, Math.max(0.5, 1 - (W - M - l - w) / z))); }
// Порядок сторон для «−N»: сперва дальняя от залпа, чтобы число не легло на искры. x, y — центр планеты, iskry — искры, что летят в неё; ось y поля вверх, у экрана вниз. Искр нет — null, порядок обычный.
export function protivZalpa(x, y, iskry) { let ux = 0, uy = 0; for (const w of iskry) { const L = Math.hypot(w.x - x, w.y - y) || 1; ux += (w.x - x) / L; uy -= (w.y - y) / L; } const L = Math.hypot(ux, uy); if (L < 1e-6) return null; const u = ([a, b]) => (a * ux + b * uy) / Math.hypot(a, b); return STORONY.slice().sort((p, q) => u(p) - u(q)); }
