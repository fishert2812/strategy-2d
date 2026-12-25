// holst_ekranov.js — один живой холст на все экраны вокруг боя: клетки (kletka.js) и поле (pole.js). Экран открылся — холст переезжает к нему,
// поэтому клетки не гаснут между экранами, а перелетают со старых мест на новые (описание игры, 01_obshchee, «Движение»).
import { sozdat as sozdatKletki } from './kletka.js?b=5cd0183';
import { sozdatPole } from './pole.js?b=5cd0183';
import { risunok } from './znaki_nabor.js?b=5cd0183';
// PLOT — плотность холста, как у боя: на 2 экран весит вдвое больше, а глаз разницы не видит. SON_S — столько секунд после касания или перемены экран рисует каждый кадр, потом через один (30 в секунду).
const PLOT = 1.5, SON_S = 1.2;
// Отклик на палец один на все экраны: кнопка остаётся нажатой ещё 0,16 с после пальца (.nzh, вид в ekran_dvoih.css) — короткое касание видно, пока следующий экран догружается
if (typeof document !== 'undefined' && !document.documentElement.dataset.nzh) { document.documentElement.dataset.nzh = '1'; let b = null, t = 0; const snyat = () => { const e = b; b = null; if (e) t = setTimeout(() => e.classList.remove('nzh'), 160); };
  addEventListener('pointerdown', e => { const k = e.target.closest && e.target.closest('.dv button'); clearTimeout(t); document.querySelectorAll('.dv button.nzh').forEach(q => q.classList.remove('nzh')); if (k && !k.disabled) { b = k; k.classList.add('nzh'); } }, true); addEventListener('pointerup', snyat, true); addEventListener('pointercancel', snyat, true); }
let H = null; const mz = (a, b, q) => a + (b - a) * q, pl = v => (v = Math.max(0, Math.min(1, v)), v * v * (3 - 2 * v));
export function holst() { if (H) return H; const cv = document.createElement('canvas'), G = sozdatKletki(cv); if (!G) return null; const P = sozdatPole(cv, { risunok }); let posl = null, ot = null, t0 = -9, bodr = 0, chet = 0, razm = [innerWidth, innerHeight]; const sejchas = () => performance.now() / 1000, budi = (s = SON_S) => { bodr = Math.max(bodr, sejchas() + s); };
  // Телефон отнял видеочип: без preventDefault браузер контекст не вернёт. Вернулся — шейдеры и ветви собираем заново в тот же G (поле собирает себя само).
  cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => { Object.assign(G, sozdatKletki(cv)); H.razmer(razm[0], razm[1]); });
  for (const k of ['pointerdown', 'pointermove', 'pointerup']) addEventListener(k, () => budi(), { passive: true, capture: true });
  return H = { cv, G, P, budi, propusk: () => sejchas() >= bodr && !!(chet ^= 1), /* в покое рисуем через кадр: жизнь та же, работы вдвое меньше */ razmer(w, h) { razm = [w, h]; budi(); const d = Math.min(PLOT, devicePixelRatio || 1); G.razmer(w, h, d); P.razmer(w, h, d); P.zabyt(); },
    otkryt(kor, t) { if (kor.parentNode === document.body && kor !== document.body.lastElementChild) document.body.append(kor); /* открытый последним лежит сверху */ kor.prepend(cv); budi(2.5); ot = posl && t - posl.t < .3 ? posl : null; t0 = t; }, // открылся экран: откуда лететь клеткам
    // холст один: пока он у другого открытого экрана, нижний не рисует; верхний закрылся — нижний забирает холст назад
    moj(kor, t) { const p = cv.parentNode; if (p === kor) return true; if (p && !p.hidden && p.isConnected) return false; this.otkryt(kor, t); P.zabyt(); return true; },
    otkuda: () => ot, // откуда летят клетки открытого экрана (для проверок)
    zapomnit(ya, drug, t) { const q = ot ? pl((t - t0) / .35) : 1; if (q < 1) for (const [k, o] of [[ya, ot.ya], [drug, ot.drug]]) { k.x = mz(o.x, k.x, q); k.y = mz(o.y, k.y, q); k.r = mz(o.r, k.r, q); k.rost *= .3 + .7 * q; } posl = { ya: { x: ya.x, y: ya.y, r: ya.r }, drug: { x: drug.x, y: drug.y, r: drug.r }, t }; } }; }
;(globalThis.__sb || (globalThis.__sb = {}))['5cd0183'] = 1;
