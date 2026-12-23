// holst_ekranov.js — один живой холст на все экраны вокруг боя: клетки (kletka.js) и поле (pole.js). Экран открылся — холст переезжает к нему,
// поэтому клетки не гаснут между экранами, а перелетают со старых мест на новые (описание игры, 01_obshchee, «Движение»).
import { sozdat as sozdatKletki } from './kletka.js?b=6dce283';
import { sozdatPole } from './pole.js?b=6dce283';
import { risunok } from './znaki_nabor.js?b=6dce283';
let H = null; const mz = (a, b, q) => a + (b - a) * q, pl = v => (v = Math.max(0, Math.min(1, v)), v * v * (3 - 2 * v));
export function holst() { if (H) return H; const cv = document.createElement('canvas'), G = sozdatKletki(cv); if (!G) return null; const P = sozdatPole(cv, { risunok }); let posl = null, ot = null, t0 = -9;
  return H = { cv, G, P, razmer(w, h) { const d = Math.min(2, devicePixelRatio || 1); G.razmer(w, h, d); P.razmer(w, h, d); P.zabyt(); },
    otkryt(kor, t) { if (kor.parentNode === document.body && kor !== document.body.lastElementChild) document.body.append(kor); /* открытый последним лежит сверху */ kor.prepend(cv); ot = posl && t - posl.t < .3 ? posl : null; t0 = t; }, // открылся экран: откуда лететь клеткам
    // холст один: пока он у другого открытого экрана, нижний не рисует; верхний закрылся — нижний забирает холст назад
    moj(kor, t) { const p = cv.parentNode; if (p === kor) return true; if (p && !p.hidden && p.isConnected) return false; this.otkryt(kor, t); P.zabyt(); return true; },
    zapomnit(ya, drug, t) { const q = ot ? pl((t - t0) / .35) : 1; if (q < 1) for (const [k, o] of [[ya, ot.ya], [drug, ot.drug]]) { k.x = mz(o.x, k.x, q); k.y = mz(o.y, k.y, q); k.r = mz(o.r, k.r, q); k.rost *= .3 + .7 * q; } posl = { ya: { x: ya.x, y: ya.y, r: ya.r }, drug: { x: drug.x, y: drug.y, r: drug.r }, t }; } }; }
;(globalThis.__sb || (globalThis.__sb = {}))['6dce283'] = 1;
