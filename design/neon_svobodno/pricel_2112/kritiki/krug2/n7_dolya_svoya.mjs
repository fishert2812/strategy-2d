// Критик сборки 2: число «N✦» на своей цели пополнения против того, что придёт на деле.
// Для каждой пары своих A→C: показ (svChto с долей ZL.dolya, как main.js) и правда — 7 лучей sim.js → veer по точке и ширине, что даст poslat.
// node n7_dolya_svoya.mjs /tmp/logi
import { stend, cfg, polozheniya, pisma, SIM, ZL } from '../../debagger/stend.mjs';
const pis = pisma(process.argv[2] || '/tmp/logi'); let n = 0, pokaz0 = 0, pravda0 = 0, oba0 = 0, raznica = 0, prim = null; const vet = { da: [0, 0], net: [0, 0] };
for (const p of pis) { const P = cfg(p); for (const { S } of polozheniya(p, P)) { const moi = S.doma.filter(d => d.vlad === 1);
  for (const A of moi) for (const C of moi) if (A !== C) { const T = stend(S, P), api = T.api;
    T.down(A.x, A.y); const k = 16; for (let j = 1; j <= k; j++) { T.move(A.x + (C.x - A.x) * j / k, A.y + (C.y - A.y) * j / k); T.zhdat(0.016); }
    const g = api.drag; if (!g || !g.tk || g.tk.cel !== C.id || [...g.ist].some(i => i !== A.id && i !== C.id)) { T.up(C.x, C.y); continue; } n++;
    const w = api.svFok(g), Ch = api.svChto(g.ist, A.id, g.tk, tq => ZL.dolya(S, P, A, tq, w, C.id, 7)), full = SIM.zalpS(S, P, A);
    // правда: точка, которую получит poslat (svTochka), веер с шириной, какую возьмёт sim (rb из точки; у пополнения rb нет → берём ширину sim)
    const tq = api.svTochka(g.ist, A.id, g.tk), q = SIM.svoyaVPustote(S, P, A, tq) || tq, Lc = SIM.luch(S, P, A, q.x, q.y, q.cel);
    const pr = Lc.dom === C.id; const v = P.veter ? 'da' : 'net'; vet[v][0]++; if (!pr) vet[v][1]++;
    const pok0 = Ch.kDo === 0; if (pok0) pokaz0++; if (!pr) pravda0++; if (pok0 && !pr) oba0++; if (pok0 !== !pr) { raznica++; if (!prim) prim = { f: p._f, ur: p.ur, A: A.id, C: C.id, veter: !!P.veter, kDo: Ch.kDo, full, srednyaya_v_C: pr, tq: { x: +tq.x.toFixed(2), y: +tq.y.toFixed(2), cel: tq.cel } }; }
    T.up(C.x, C.y); } } }
console.log(`ПАСПОРТ: писем ${pis.length}, жестов A→C (пополнение) ${n}.`);
console.log(`Показ «0✦» (число не видно): ${pokaz0}; средняя линия pricel не приходит в C: ${pravda0}; оба: ${oba0}; показ и средняя линия расходятся: ${raznica}.`);
console.log(`Средняя линия мимо C: с ветром ${vet.da[1]} из ${vet.da[0]}, без ветра ${vet.net[1]} из ${vet.net[0]}.`); console.log('Пример:', JSON.stringify(prim));
