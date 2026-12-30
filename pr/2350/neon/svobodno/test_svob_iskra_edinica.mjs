// test_svob_iskra_edinica: «Искра — единица» (галочка sv_iskra_edinica, design/neon_svobodno/ariz_iskra_edinica_2312.md; Роман 23.12 14:58: «есть какие то скрытые правила»).
//  1. залп в Ядро, чужое и своё: сколько искр прилетело, на столько упало число;  2. 55-я секунда боя: то же;
//  3. галочка снята — броня прежняя, «Догон» не тронут.
// Самопроверка: с прежней бронёй случай 1 обязан не сойтись.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, pricel } from './sim.js';
import { vybrat, primenit } from './opyty.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const nabor = (r, rost) => { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, r, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; if (!rost) for (const t in P.doma) P.doma[t].rost = 0; return P; };
const P = nabor({ sv_iskra_edinica: 'vkl' }), P0 = nabor({});
// 0 моё Ядро внизу, 1 чужое вверху; пары стоят зеркально: 2 рядом со мной сбоку, 3 рядом с соперником; 4 и 5 по центру
const POLE = { doma: [[3, 0.5, 'korzina', 9, 0, 0], [-3, 1.5, 'korzina', 9, 0, 0]] };
const pole = (P, vl, t = 6) => { const S = novayaPartiya({ ...P, ur: POLE }, 1); S.kamni = []; S.portaly = []; S.zerkala = []; S.botT = 1e9; S.t = t; S.doma.forEach((d, i) => { d.vlad = vl[i][0]; d.n = vl[i][1]; }); return S; };
const igrat = (S, P, iz, v) => { const o = { udary: {} }, t = S.t; poslat(S, P, iz, v, false, { ...pricel(S, P, S.doma[iz], S.doma[v]), rb: 0.01 }); S.sob.length = 0; for (let i = 0; i < 600 && (i < 5 || S.voiny.length || S.doma.some(d => d.ochered.length)); i++) { shag(S, P, 1 / 60); S.t = t; for (const e of S.sob) if (e.tip === 'udar') o.udary[e.dom] = (o.udary[e.dom] || 0) + 1; S.sob.length = 0; } return o; };
const vYadro = (P, iz, v, vl, t) => { const S = pole(P, vl, t), n0 = S.doma[v].n, o = igrat(S, P, iz, v), k = o.udary[v] || 0; return { k, minus: +(n0 - S.doma[v].n).toFixed(2) }; };
const V1 = [[1, 50], [2, 50], [1, 40], [0, 3], [1, 5], [2, 5]], a = vYadro(P, 2, 1, V1), V2 = [[1, 50], [2, 50], [2, 40], [0, 3], [1, 5], [2, 5]], b = vYadro(P, 2, 0, V2);
nado(a.k > 5 && a.minus === a.k && b.k > 5 && b.minus === b.k, `1. в чужое Ядро прилетело ${a.k}, упало на ${a.minus}; в своё прилетело ${b.k}, упало на ${b.minus}`);
{ const c = vYadro(P, 2, 1, V1, 55); nado(c.k > 5 && c.minus === c.k, `2. 55-я секунда: прилетело ${c.k}, упало на ${c.minus}`); }
nado(P0.doma.hq.bronya === RAW.svob.bronya_hq && JSON.stringify(P0.svob.dogon) === JSON.stringify(P.svob.dogon) && nabor({ sv_iskra_edinica: 'vkl' }, true).doma.hq.rost > nabor({}, true).doma.hq.rost, '3. галочка снята: броня прежняя; «Догон» один и тот же');
{ const q = vYadro(P0, 2, 1, V1); console.log((q.minus < q.k - 3 ? '  ok  ' : '  ПРОВАЛ  ') + `самопроверка: с бронёй прилетело ${q.k}, упало на ${q.minus}`); if (q.minus >= q.k - 3) plokho.push('самопроверка молчит'); }
console.log(`ПАСПОРТ svob_iskra_edinica: заказано — счёт искр у двух Ядер; вышло — расхождений ${plokho.length}`);
if (plokho.length) { console.log('ПРОВАЛ: svob_iskra_edinica — ' + plokho.join('; ')); process.exit(1); }
console.log('svob_iskra_edinica: ок');
