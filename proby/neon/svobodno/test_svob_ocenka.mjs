// Сторож своей оценки партии, ступень 1 «Качание» (ocenka.js, neon.json → svob.ocenka, design/neon_svobodno/ocenka_2112/ariz_kachanie.md).
// node proby/neon/svobodno/test_svob_ocenka.mjs — без браузера, меньше 2 с.
// Роман 21.12: «разбор как ставится рейтинг… чтобы было понятно - точно логично - и предсказуемо».
// 1. Четыре партии Романа 21.12 из журналов (test_svob_ocenka_partii.json): итог оценки равен записанному.
// 2. Правило: яма без своего гребня не считается; ранние секунды не считаются; короткое поражение угля не даёт.
// 3. Настоящая партия на sim.js: счёт идёт от logi.js → sily, игрок, который стоит с первой секунды, венца не получает.
// 4. Крючки main.js, галочка, тексты. Самопроверка: каждое сломанное число по одному обязано дать красное.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import { sily } from './logi.js';
import * as OC from './ocenka.js';
const T0 = Date.now(), RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), FX = JSON.parse(readFileSync(new URL('./test_svob_ocenka_partii.json', import.meta.url))).partii;
const P = primenit(RAW, vybrat(RAW.opyty, {}, null)), K = P.svob && P.svob.ocenka;
let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } };
const hod = (Kx, ryad) => ryad.reduce((o, [t, a, b]) => OC.shag(o, Kx, t, a, b), OC.novaya());
const bezDol = r => { if (!r || Array.isArray(r)) return r; const { dol, ...q } = r; return q; }, ravno = (a, b) => JSON.stringify(bezDol(a)) === JSON.stringify(b);

function pravilo(Kx) { const bed = [], nado = (u, chto) => { if (!u) bed.push(chto); };
  for (const p of FX) { const r = OC.itog(hod(Kx, p.sily), Kx, p.itog === 1, p.dlit); nado(ravno(r, p.zhdem), `${p.ur} ${p.vremya} (${p.chto}): вышло ${JSON.stringify(r)}, ждали ${JSON.stringify(p.zhdem)}`); }
  const pob = ryad => OC.itog(hod(Kx, ryad), Kx, true, 60), por = (ryad, dlit) => OC.itog(hod(Kx, ryad), Kx, false, dlit);
  nado(pob([[12, 20, 60], [20, 30, 90], [40, 200, 10]]) === null, 'позади с начала и победил: венец дан без своего гребня');
  nado(ravno(pob([[12, 50, 38], [20, 30, 60], [40, 200, 10]]), { vid: 'venec', n: 30, shir: 2, greben: 12 }), 'вёл +12, упал на −30, победил: нужен средний венец 30');
  nado(pob([[12, 50, 41], [20, 30, 60], [40, 200, 10]]) === null, 'вёл только +9 (меньше порога): венец дан');
  nado(pob([[2, 50, 30], [6, 30, 70], [12, 60, 58], [40, 200, 10]]) === null, 'гребень и яма до 10-й секунды посчитаны');
  nado(pob([[12, 50, 30], [20, 40, 49], [40, 200, 10]]) === null, 'яма 9 (меньше порога) дала венец');
  nado(ravno(por([[12, 50, 30], [20, 40, 80], [34, 5, 90]], 34), { vid: 'ugol', n: 20 }), 'вёл +20 и проиграл на 34-й с: нужен уголь 20');
  nado(por([[12, 50, 38], [20, 40, 80], [34, 5, 90]], 34) === null, 'вёл только +12 и был разбит: уголь дан (нужен гребень от 15)');
  nado(Math.abs((por([[12, 60, 40], [34, 5, 90]], 34) || {}).dol - 0.6) < 1e-9, 'уголь не помнит долю сил в миг гребня (полоса поражения)');
  nado(OC.itog(hod(Kx, [[12, 50, 38], [20, 30, 60], [40, 200, 10]]), Kx, true, 60, true) === null, '«Продержись»: победа по таймеру дала «Отыгрался»');
  { const chasto = (n, v) => Array.from({ length: n }, (_, i) => v(12 + i * 0.5)).map((x, i) => [12 + i * 0.5, x[0], x[1]]); // замеры раз в 0,5 с, как в игре
    nado(pob([...chasto(8, () => [60, 40]), [16, 40, 55], ...chasto(8, () => [60, 40]).map(([t, a, b]) => [t + 4.5, a, b])]) === null, 'провал на один замер (залп в полёте) дал венец');
    nado(ravno(pob([...chasto(8, () => [60, 40]), ...chasto(8, () => [40, 55]).map(([t, a, b]) => [t + 4, a, b]), [40, 200, 10]]), { vid: 'venec', n: 15, shir: 1, greben: 20 }), 'яма −15, которая держалась 3,5 с после гребня +20, венца не дала'); }
  { const pol = [[12, 50, 38], [13, 50, 38], [20, 30, 60]], o1 = JSON.parse(JSON.stringify(hod(Kx, pol))), r = OC.itog([[21, 30, 60], [40, 200, 10]].reduce((o, [t, a, b]) => OC.shag(o, Kx, t, a, b), o1), Kx, true, 60);
    nado(ravno(r, { vid: 'venec', n: 30, shir: 2, greben: 12 }), 'счёт не пережил сохранение партии (JSON туда и обратно): ' + JSON.stringify(r)); }
  nado(por([[12, 50, 30], [20, 5, 90]], 22) === null, 'поражение на 22-й с дало уголь');
  nado(por([[12, 30, 50], [34, 5, 90]], 34) === null, 'поражение без гребня дало уголь');
  nado(ravno([9, 10, 24, 25, 49, 50].map(y => OC.shirina(Kx, y)), [0, 1, 1, 2, 2, 3]), 'ширина венца не по границам 10 / 25 / 50');
  return bed; }

ok(!!(K && K.vkl), 'в neon.json нет svob.ocenka или галочка sv_ocenka выключена');
if (K) { for (const b of pravilo(K)) ok(false, b);
  // Настоящая партия: игрок стоит с первой секунды, компьютер играет. Яма есть, своего гребня нет — оценки «венец» быть не может.
  { const S = novayaPartiya(P, 7); const o = OC.novaya(); let kadrov = 0, yamaSyraya = 0; while (!S.itog && S.t < 120) { shag(S, P, 0.1); S.sob.length = 0; const [a, b] = sily(S); OC.shag(o, K, S.t, a, b); if (S.t >= K.ne_ranshe_s) yamaSyraya = Math.max(yamaSyraya, b - a); kadrov++; }
    ok(kadrov > 50 && yamaSyraya >= K.porog, `партия со стоящим игроком не дала ямы (кадров ${kadrov}, яма ${yamaSyraya}) — проверка пустая`);
    ok(o.yama === 0 || o.grebenDo >= K.porog, `стоящий игрок получил яму ${o.yama} без своего гребня`);
    console.log(`  партия на sim.js: ${kadrov} кадров, ${S.t.toFixed(0)} с игры, итог ${S.itog || 'не кончилась'}, сырая яма ${yamaSyraya}, засчитанная ${o.yama}`); }
  // Без галочки оценки нет
  ok(OC.itog(hod(null, FX[1].sily), null, true, 60) === null, 'без чисел svob.ocenka оценка всё равно выдана');
  { const Pv = primenit(RAW, vybrat(RAW.opyty, { sv_ocenka: 'vykl' }, null)); ok(Pv.svob.ocenka && Pv.svob.ocenka.vkl === false, 'галочка sv_ocenka выключена, а svob.ocenka.vkl не false'); }
  // Крючки main.js, тексты, вид
  const MJ = readFileSync(new URL('./main.js', import.meta.url), 'utf8'), HT = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  for (const k of ["import('./ocenka.js", 'LG.kadr(S); ocKadr();', 'ocenka: OC.vZhurnal(S.oc)', "svOcHtml('small')", "svOcHtml('p')", '!ON.idet() ? P.svob.ocenka', 'S.itog === 1, S.t, !!S.uderzhal)', "(ocItog() || {}).dol || dol"]) ok(MJ.includes(k), 'в main.js нет крючка ' + k);
  ok(HT.includes('.svoc'), 'в index.html нет вида строки .svoc');
  const T = RAW.tekst.ocenka || {}; ok(/\{n\}/.test(T.venec || '') && /\{n\}/.test(T.ugol || ''), 'в tekst.ocenka нет строк venec и ugol с числом {n}');
  ok(RAW.opyty.some(q => q.k === 'sv_ocenka' && q.vyklyuchatel === 'svob.ocenka'), 'нет галочки sv_ocenka с выключателем svob.ocenka');
  // Самопроверка: яма без гребня (porog 0) и венец с 1 искры обязаны дать красное
  const slom = { porog: 0, ne_ranshe_s: 0, ugol_s: 0, ugol_porog: 0, derzhit_s: 0, venec: [1, 2, 3] }; let pojmano = 0;
  for (const k in slom) { const n = pravilo({ ...K, [k]: slom[k] }).length; if (n) pojmano++; ok(n > 0, `самопроверка: сломано число ${k}, а проверки зелёные`); }
  { const bylo = OC.itog; ok(OC.itog(hod(K, FX[1].sily), K, true, 60, true) === null && OC.itog(null, K, true, 60) === null && bylo === OC.itog, 'itog падает без состояния или даёт венец за «Продержись»'); }
  console.log(`  ПАСПОРТ: заказано партий Романа ${FX.length}, сломанных чисел ${Object.keys(slom).length}; вышло партий ${FX.length}, сломанных чисел поймано ${pojmano}`); }
const s = ((Date.now() - T0) / 1000).toFixed(1); ok(+s <= 10, `сторож шёл ${s} с — дольше 10`);
console.log(oshibok ? `test_svob_ocenka: ${oshibok} из ${shagov} проверок красные (${s} с)` : `test_svob_ocenka: все ${shagov} проверок зелёные (${s} с)`); process.exit(oshibok ? 1 : 0);
