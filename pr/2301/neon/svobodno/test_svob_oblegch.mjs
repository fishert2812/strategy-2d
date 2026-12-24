// test_svob_oblegch: «Легче после поражений» (галочка sv_oblegch, АРИЗ design/neon_svobodno/ariz_oblegch_2412.md).
//  1. без поражений и без галочки рост соперника прежний;  2. за каждое поражение подряд он медленнее на k, не больше max в счёт;
//  3. победа обнуляет счёт (blok.js), рост возвращается;  4. искр за 4 секунды у планет соперника меньше ровно на столько, у игрока столько же.  5. с «Часами» не складывается.  Самопроверка: число k = 0 обязано дать красное.
import { readFileSync } from 'node:fs'; import * as SIM from './sim.js'; import * as BL from './blok.js'; import { igra } from '../../../design/neon_svobodno/robot_igrok_2312/igra.mjs';
let bed = 0; const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) bed++; };
const G = await igra(), O = G.D.opyty.find(o => o.k === 'sv_oblegch').pravka.svob.oblegch, mesto = n => ({ blok: 8, uroven: 0, proigr: n, vBloke: n, boss: 0, faza: 0 });
G.DJ.chasy_vkl = 0; // правила 17 декабря: «Часов соперника» нет
const hod = (n, vkl = true, k = O.k) => { const bylo = O.k; O.k = k; const q = G.sobrat(mesto(n), G.telefon(), { galki: vkl ? { sv_oblegch: 'vkl' } : {} }); O.k = bylo; return q; }, x = q => q.S.hod2 ?? 1;
nado(x(hod(0)) === 1 && x(hod(3, false)) === 1, `1. без поражений множитель ${x(hod(0))}, без галочки после трёх ${x(hod(3, false))}`);
const lest = k => [1, 2, 3, 4, 9].every(n => Math.abs(x(hod(n, true, k)) - (1 - O.k * Math.min(O.max, n))) < 1e-9);
nado(O.k > 0 && lest(O.k), `2. после 1, 2, 3 и 9 поражений: ${[1, 2, 3, 9].map(n => x(hod(n)).toFixed(2)).join(', ')}`);
const dalshe = BL.posle(mesto(3), true).sost; nado(!dalshe.proigr && BL.posle(mesto(2), false).sost.proigr === 3, `3. после победы поражений в счёте ${dalshe.proigr}`);
// Рост меряем на поле без ходов: соперник не стреляет, поражений не видно ни в чём, кроме скорости роста.
const rost = q => { const S = q.S; S.botT = Infinity; const s = v => S.doma.filter(d => d.vlad === v).reduce((a, d) => a + d.n, 0), a = [s(1), s(2)]; for (let i = 0; i < 240; i++) SIM.shag(S, q.P, 1 / 60); return [s(1) - a[0], s(2) - a[1]]; };
{ const mnozh = 1 - 3 * O.k, a = hod(3), b = hod(3); delete b.S.hod2; const A = rost(a), B = rost(b); nado(Math.abs(A[0] - B[0]) < 1e-6 && Math.abs(A[1] / B[1] - mnozh) < 0.01, `4. рост соперника ${(A[1] / B[1]).toFixed(3)} от прежнего (заказано ${mnozh.toFixed(2)}), у игрока ${(A[0] / B[0]).toFixed(3)}`); }
G.DJ.chasy_vkl = 1; nado(x(hod(3)) === 1, '5. с «Часами соперника» не складывается: у них свой множитель'); G.DJ.chasy_vkl = 0;
nado(!lest(0), 'самопроверка: k = 0, поражения не облегчают — проверка 2 красная');
console.log(`ПАСПОРТ svob_oblegch: k ${O.k}, в счёт до ${O.max}, расхождений ${bed}`); console.log(bed ? 'svob_oblegch: ПРОВАЛ' : 'svob_oblegch: ок'); process.exit(bed ? 1 : 0);
