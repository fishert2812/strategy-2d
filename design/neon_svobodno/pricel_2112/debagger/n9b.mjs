// Н9б (критик после починки 1): число «N✦» на своей цели против веера sim.js → veer (тот же tq, rb и veer_k, что на выстреле).
// n9_pop.mjs меряет прежний путь drag.pop; этот скрипт — долю веера, как её считает кадр (zalp.js → dolya). Запуск: node n9b.mjs <папка писем>
import { stend, cfg, polozheniya, pisma, SIM, ZL } from './stend.mjs';
const pis = pisma(process.argv[2] || '/tmp/logi'); let n = 0, ne = 0, pravNe = 0; const prich = {};
for (const p of pis) { const P = cfg(p); for (const { S, t } of polozheniya(p, P)) { const moi = S.doma.filter(d => d.vlad === 1);
  for (const A of moi) for (const C of moi) if (A !== C) { const T = stend(S, P), api = T.api; const ux = C.x - A.x, uy = C.y - A.y, L = Math.hypot(ux, uy); const mx = A.x - uy / L * 2.5, my = A.y + ux / L * 2.5;
    if (Math.abs(mx) > P.pole.shir / 2 || Math.abs(my) > P.pole.vys / 2) continue;
    T.down(A.x, A.y); for (const [x1, y1, k] of [[mx, my, 12], [C.x, C.y, 12]]) { const g0 = api.drag, x0 = g0.x, y0 = g0.y; for (let j = 1; j <= k; j++) { T.move(x0 + (x1 - x0) * j / k, y0 + (y1 - y0) * j / k); T.zhdat(0.016); } }
    const g = api.drag; if (!g || !g.tk || g.tk.cel !== C.id || [...g.ist].some(i => i !== A.id && i !== C.id)) { T.up(C.x, C.y); continue; } n++;
    const w = api.svFok(g), Ch = api.svChto(g.ist, A.id, g.tk, tq => ZL.dolya(S, P, A, tq, w, C.id, 7));
    // правда: что сделает sim.js на выстреле — тот же tq, rb как в отрыве (svFok), веер 7 лучей
    const tq = api.svTochka(g.ist, A.id, g.tk), q = SIM.svoyaVPustote(S, P, A, tq) || tq; const Sv = P.svob.svoya; let rb = w; if (Sv && Sv.veer_k) rb = Math.min(rb, Sv.veer_k * SIM.rPop(P, C) / Math.hypot(C.x - A.x, C.y - A.y));
    const vr = SIM.veer(S, P, A, q.x, q.y, q.cel, rb, 7), dol = vr.luchi.filter(l => l.dom === C.id).length / 7, prav = Math.round(SIM.zalpS(S, P, A) * dol);
    if (Ch.kDo !== prav) { ne++; } if (Ch.kDo !== SIM.zalpS(S, P, A)) { const k = dol === 0 ? 'веер не доходит до C (настоящий 0)' : dol < 1 ? 'часть веера мимо C' : 'весь веер в C'; prich[k] = (prich[k] || 0) + 1; }
    T.up(C.x, C.y); } } }
console.log({ n, ne_ravno_vееру_sim: ne, prich });
