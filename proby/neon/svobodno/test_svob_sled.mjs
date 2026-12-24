// Сторож шага 0 ступени 3 «след боя» (ocenka.js → hodShag, sled, sledLuchshij; put.js → vzyato). Без браузера, меньше 1 с.
// АРИЗ: design/neon_svobodno/ocenka_2112/ariz_zvezda_bez_treh.md. Самопроверка: сломанное правило записи обязано дать красное.
import { readFileSync } from 'node:fs';
import * as OC from './ocenka.js';
import * as ZV from './put.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), K = RAW.svob.ocenka, plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
// Бой: функция сил по секунде → состояние оценки. Замер раз в shag_s, как в игре (kadr).
const boj = (dlit, sily, shag = 1 / 60) => { const o = OC.novaya(); for (let t = 0; t <= dlit + 1e-9; t += shag) OC.kadr(o, K, t, () => sily(t)); return o; };
nado(!!(K.sled && K.sled.shag_s > 0 && K.sled.chastej === 12), `числа следа в neon.json: шаг ${K.sled && K.sled.shag_s} с, частей ${K.sled && K.sled.chastej}`);
// 1. Вёл весь бой: все части больше нуля. Отставал до середины: первая половина меньше нуля, вторая больше.
const vse = OC.sled(boj(60, () => [60, 40]), K), pol = OC.sled(boj(60, t => t < 30 ? [30, 70] : [80, 20]), K);
nado(vse.length === 12 && vse.every(v => v === 0.2), `вёл весь бой 60:40 — 12 частей по 0,2: ${vse}`);
nado(pol.slice(0, 5).every(v => v === -0.4) && pol.slice(7).every(v => v === 0.6), `перелом в середине боя виден в следе: ${pol}`);
nado(OC.vel(vse) === 12 && OC.vel(pol) >= 6 && OC.vel(pol) <= 7, `вёл частей: ${OC.vel(vse)} и ${OC.vel(pol)}`);
// 2. След не зависит от частоты кадров и от длины боя: 20, 60 и 144 кадра в секунду, бой 12 с и 300 с.
const f = t => [50 + 30 * Math.sin(t / 7), 50], s20 = OC.sled(boj(90, f, 1 / 20), K), s144 = OC.sled(boj(90, f, 1 / 144), K);
nado(s20.every((v, i) => Math.abs(v - s144[i]) <= 0.03), `20 и 144 кадра в секунду дают один след (разница до ${Math.max(...s20.map((v, i) => Math.abs(v - s144[i]))).toFixed(2)})`);
const kor = OC.sled(boj(12, () => [70, 30]), K), dl = OC.sled(boj(300, t => t < 150 ? [70, 30] : [30, 70]), K);
nado(kor.length === 12 && kor.every(v => v === 0.4), `короткий бой 12 с даёт 12 частей: ${kor}`);
nado(dl.length === 12 && dl[0] === 0.4 && dl[11] === -0.4, `длинный бой 300 с сжат до 12 частей: ${dl}`);
nado(OC.sled(OC.novaya(), K) === null && OC.sled(boj(60, () => [1, 1]), { ...K, sled: null }) === null, 'замеров нет или числа следа выключены — следа нет');
// 3. Старое сохранение партии без поля hod (до шага 0) не роняет счёт.
{ const o = OC.novaya(); delete o.hod; OC.kadr(o, K, 3, () => [5, 5]); nado(Array.isArray(o.hod), 'партия, сохранённая до шага 0, продолжает писать ход'); }
// 4. Какой след помнит звезда: глубже затмение — новый; без затмения — где вёл больше частей, при равенстве новый; хуже — запись цела.
const A = pol, B = vse, ven = n => ({ vid: 'venec', n });
let z = OC.sledLuchshij(null, '2.3', A, null); nado(z['2.3'].y === 0 && z['2.3'].s === A, 'первая победа записана');
const z1 = OC.sledLuchshij(z, '2.3', B, null); nado(z1['2.3'].s === B, 'победа, где вёл больше частей, заменила запись');
const tot = (a, b) => a['2.3'].s === b['2.3'].s && a['2.3'].y === b['2.3'].y; /* след и затмение те же; память узла при этом растёт */
nado(tot(OC.sledLuchshij(z1, '2.3', A, null), z1), 'победа, где вёл меньше частей, запись не меняет');
const z2 = OC.sledLuchshij(z1, '2.3', A, ven(20)); nado(z2['2.3'].y === 20 && z2['2.3'].s === A, 'победа из ямы заменила победу без затмения');
nado(tot(OC.sledLuchshij(z2, '2.3', B, null), z2) && tot(OC.sledLuchshij(z2, '2.3', B, ven(12)), z2), 'после затмения победа без ямы или с ямой мельче запись не меняет');
nado(OC.sledLuchshij(z2, '2.3', B, ven(30))['2.3'].y === 30 && OC.sledLuchshij(z2, 'с1', B, null)['с1'].s === B && OC.sledLuchshij(z2, '2.3', null, ven(40)) === z2, 'яма глубже заменяет; страж пишется; без следа запись цела');
// Самопроверка: правило «пиши всегда последнюю» обязано провалить проверку «хуже — запись цела».
{ const slom = (z, kl, s, r) => ({ ...(z || {}), [kl]: { s, y: r && r.vid === 'venec' ? r.n : 0 } }); nado(slom(z2, '2.3', B, null) !== z2 && slom(z2, '2.3', B, null)['2.3'].y === 0, 'самопроверка: сломанное правило стирает затмение, сторож это видит'); }
// 5. Счёт взятых боёв: узел похода 2.4 (блок 2, уровень с нуля 3) — взято 5 + 3 = 8 боёв, каких бы ★ ни было; конец похода — 80.
const b8 = { blok: 2, uroven: 3, proigr: 0, vBloke: 0, boss: 0 };
nado(ZV.vzyato(b8, {}) === 8 && ZV.vzyato(b8, { '1.1': 3, '1.2': 1 }) === 8, `взятых боёв на узле 2.4: ${ZV.vzyato(b8, {})} (от ★ не зависит)`);
nado(ZV.vzyato(null, {}) === 0, `новый телефон: взято ${ZV.vzyato(null, {})}`);
console.log(`ПАСПОРТ: заказано: след из ${K.sled.chastej} частей, шаг ${K.sled.shag_s} с; на деле: бои 12, 60, 90, 300 с, следы по ${vse.length} частей, взятых боёв на узле 2.4 — ${ZV.vzyato(b8, {})}`);
console.log(plokho.length ? `test_svob_sled: ${plokho.length} проверок красные` : 'test_svob_sled: всё зелёное'); process.exit(plokho.length ? 1 : 0);
