// Взятое Ядро лопается на холсте боя (АРИЗ design/neon_svobodno/itog_2312/ariz_yadro_lopaet_2312.md).
// Не рисует ничего своего: на миг ведёт радиус и цвет настоящего тела Ядра и зовёт искры самой игры.
// 0 … vzdut_s: Ядро ещё цвета прежнего хозяина, вздувается и белеет. Потом тела нет, искры его цвета летят во все стороны, и Ядро нового хозяина вырастает из точки с перелётом.
// K — ekran_itog.json → lopaet: { vzdut — на сколько вздувается, vzdut_s, bel — насколько белеет, iskr и sila — искры игры, rost_s — за сколько вырастает новое, perelet — насколько перелетает свой размер }
export function sozdat(K) {
  let L = null; // { id, t0, vzryv, cvet, lop }
  return {
    // миг взятия: d — Ядро, chas — часы кадра игры, vzryv(x, y, цвет, искр, сила) — искры игры, cvet — цвет прежнего хозяина
    nachat(d, chas, vzryv, cvet) { L = { id: d.id, t0: chas, vzryv, cvet, lop: false }; },
    idet: d => !!L && (!d || L.id === d.id),
    // множитель радиуса тела в этом кадре
    r(d, chas) { if (!L || L.id !== d.id) return 1; const t = chas - L.t0; if (t < 0) { L = null; return 1; } if (t < K.vzdut_s) return 1 + K.vzdut * (t / K.vzdut_s) ** 2;
      if (!L.lop) { L.lop = true; L.vzryv(d.x, d.y, L.cvet, K.iskr, K.sila); } const v = (t - K.vzdut_s) / K.rost_s; if (v >= 1) { L = null; return 1; } return Math.max(.02, 1 - (1 - v) ** 3 + K.perelet * Math.sin(Math.PI * v)); },
    // цвет тела, пока оно вздувается: { c — цвет прежнего хозяина, bel — доля белого }; потом null — цвет ставит игра
    cvet(d, chas) { if (!L || L.id !== d.id || L.lop) return null; const t = chas - L.t0; return t < K.vzdut_s ? { c: L.cvet, bel: K.bel * (t / K.vzdut_s) } : null; },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['682ad16'] = 1;
