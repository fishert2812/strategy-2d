// Н9 (П4): число искр на своей планете-цели до отрыва. drag.pop пересчитывается только когда цель — точка (main.js:973–974),
// а svChto(…, drag.pop) (main.js:964) умножает на него залп и при пополнении своей. Жест: A → пустая точка (палец там 0,3 с) → своя C.
// Запуск: node n9_pop.mjs <папка писем>
import { stend, cfg, polozheniya, pisma, SIM, ZL } from './stend.mjs';
const papka = process.argv[2] || '/tmp/logi', pis = pisma(papka); let polozh = 0, n = 0, nol = 0, nevern = 0, primer = null;
for (const p of pis) { const P = cfg(p); for (const { S, t } of polozheniya(p, P)) { polozh++; const moi = S.doma.filter(d => d.vlad === 1);
  for (const A of moi) for (const C of moi) if (A !== C) { const T = stend(S, P), api = T.api; const ux = C.x - A.x, uy = C.y - A.y, L = Math.hypot(ux, uy); const mx = A.x - uy / L * 2.5, my = A.y + ux / L * 2.5; // точка вбок от линии A→C
    if (Math.abs(mx) > P.pole.shir / 2 || Math.abs(my) > P.pole.vys / 2) continue;
    T.down(A.x, A.y); for (const [x1, y1, k] of [[mx, my, 12], [C.x, C.y, 12]]) { const g0 = api.drag, x0 = g0.x, y0 = g0.y; for (let j = 1; j <= k; j++) { T.move(x0 + (x1 - x0) * j / k, y0 + (y1 - y0) * j / k); T.zhdat(0.016);
      const g = api.drag; if (g && g.tk && g.tk.cel < 0) g.pop = SIM.veer(S, P, S.doma[[...g.ist][0]], g.tk.x, g.tk.y, g.tk.cel, api.svFok(g), P.svob.vid.veer_luchej || 7).pop; } } // кадр: main.js:973–974
    const g = api.drag; if (!g || !g.tk || g.tk.cel !== C.id || [...g.ist].some(i => i !== A.id && i !== C.id)) { T.up(C.x, C.y); continue; } n++;
    const Ch = api.svChto(g.ist, A.id, g.tk, tq => ZL.dolya(S, P, A, tq, api.svFok(g), g.tk.dom ? g.tk.dom.id : -1, P.svob.vid.veer_luchej || 7)), pravda = SIM.zalpS(S, P, A); if (Ch.kDo === 0) nol++; if (Ch.kDo !== pravda) { nevern++; if (!primer) primer = { pis: p._f, ur: p.ur, t, A: A.id, C: C.id, cherez: [+mx.toFixed(2), +my.toFixed(2)], pop: g.pop, pokazano: Ch.kDo, ujdet: pravda }; } T.up(C.x, C.y); } } }
console.log(`ПАСПОРТ: заказано — письма «${papka}», жест A → точка вбок 2,5 клетки → своя C. Вышло — писем ${pis.length}, положений ${polozh}, жестов ${n}.`);
console.log(`Число на C до отрыва не равно залпу A: ${nevern} из ${n}; из них показан ноль (число не видно): ${nol}.`); console.log('Пример:', JSON.stringify(primer)); if (!n) process.exit(1);
