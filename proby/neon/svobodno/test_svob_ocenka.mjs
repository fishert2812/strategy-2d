// Сторож своей оценки партии, ступень 1 «Качание» (ocenka.js, neon.json → svob.ocenka, design/neon_svobodno/ocenka_2112/ariz_kachanie.md).
// node proby/neon/svobodno/test_svob_ocenka.mjs — без браузера, меньше 2 с.
// Роман 21.12: «разбор как ставится рейтинг… чтобы было понятно - точно логично - и предсказуемо».
// 1. Четыре партии Романа 21.12 из журналов (test_svob_ocenka_partii.json): итог оценки равен записанному.
// 2. Правило: яма без своего гребня не считается; ранние секунды не считаются; короткое поражение угля не даёт.
// 3. Настоящая партия на sim.js: счёт идёт от logi.js → sily, игрок, который стоит с первой секунды, венца не получает.
// 4. Часы живой игры: один ход сил на шести частотах кадров даёт один итог (счёт идёт через OC.kadr, как в main.js).
// 5. Крючки main.js, галочка, тексты. Самопроверка: каждое сломанное число по одному обязано дать красное.
import { kodMain } from './kod_main.mjs';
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
  for (const p of FX) { const Kz = { ...Kx, derzhit_s: 0 }, r = OC.itog(hod(Kz, p.sily), Kz, p.itog === 1, p.dlit); /* журнал пишет силы раз в 2 с: удержание 1 с по нему не проверить, оно выключено явно */ nado(ravno(r, p.zhdem), `${p.ur} ${p.vremya} (${p.chto}): вышло ${JSON.stringify(r)}, ждали ${JSON.stringify(p.zhdem)}`); }
  // Ряд «ступеньками»: [с какой секунды, искр игрока, искр соперника]. Замеры идут раз в 0,5 с, как в игре.
  const stup = (ryad, konec) => { const z = []; for (let t = 0; t <= konec + 1e-9; t += 0.5) { const q = ryad.filter(x => x[0] <= t + 1e-9).pop(); if (q) z.push([t, q[1], q[2]]); } return z; };
  const pob = (ryad, konec = 60) => OC.itog(hod(Kx, stup(ryad, konec)), Kx, true, konec), por = (ryad, dlit) => OC.itog(hod(Kx, stup(ryad, dlit)), Kx, false, dlit);
  nado(pob([[12, 20, 60], [20, 30, 90], [40, 200, 10]]) === null, 'позади с начала и победил: венец дан без своего гребня');
  nado(ravno(pob([[12, 50, 38], [20, 30, 60], [40, 200, 10]]), { vid: 'venec', n: 30, shir: 3, greben: 12 }), 'вёл +12, упал на −30, победил: нужно полное затмение 30');
  nado(pob([[12, 50, 41], [20, 30, 60], [40, 200, 10]]) === null, 'вёл только +9 (меньше порога): венец дан');
  nado(pob([[2, 50, 30], [6, 30, 70], [9.5, 60, 58], [40, 200, 10]]) === null, 'гребень и яма до 10-й секунды посчитаны');
  nado(pob([[12, 50, 30], [20, 40, 49], [40, 200, 10]]) === null, 'яма 9 (меньше порога) дала венец');
  nado(ravno(por([[12, 50, 30], [20, 40, 80], [34, 5, 90]], 34), { vid: 'ugol', n: 20 }), 'вёл +20 и проиграл на 34-й с: нужен уголь 20');
  nado(por([[12, 50, 38], [20, 40, 80], [34, 5, 90]], 34) === null, 'вёл только +12 и был разбит: уголь дан (нужен гребень от 15)');
  nado(Math.abs((por([[12, 60, 40], [34, 5, 90]], 34) || {}).dol - 0.6) < 1e-9, 'уголь не помнит долю сил в миг гребня (полоса поражения)');
  nado(ravno(pob([[12, 60, 40], [20, 30, 60]], 40), { vid: 'venec', n: 30, shir: 3, greben: 20 }), 'вёл +20, упал на −30 и взял Ядро из отставания: строки «Отыгрался с −30» нет');
  nado(OC.itog(hod(Kx, stup([[12, 60, 40], [20, 30, 80]], 40)), Kx, true, 40, true) === null, '«Успей»: победа по числу планет в яме дала «Отыгрался»');
  { const z = OC.vZhurnal(hod(Kx, stup([[12, 60, 40], [20, 30, 60]], 40))); nado(z.greben === 20 && z.yama === 30 && z.grebenT >= 12 && z.grebenT <= 13.5 && z.yamaT >= 20 && z.yamaT <= 21.5, 'в журнал партии ушли не те гребень и яма: ' + JSON.stringify(z)); }
  nado(OC.itog(hod(Kx, stup([[12, 50, 38], [20, 30, 60], [40, 200, 10]], 60)), Kx, true, 60, true) === null, '«Продержись»: победа по таймеру дала «Отыгрался»');
  nado(pob([[12, 60, 40], [16, 40, 55], [16.5, 60, 40], [40, 200, 10]]) === null, 'провал на один замер (залп в полёте) дал венец');
  nado(por([[10, 70, 40], [10.5, 40, 40], [34, 5, 90]], 34) === null, 'перевес на первом же замере (залп в полёте на 10-й с) дал уголь без удержания');
  nado(ravno(pob([[12, 60, 40], [16, 40, 55], [19.5, 200, 10]]), { vid: 'venec', n: 15, shir: 1, greben: 20 }), 'яма −15, которая держалась 3,5 с после гребня +20, венца не дала');
  // Часы живой игры: один и тот же ход сил на разных частотах кадров обязан дать один итог (счёт идёт через OC.kadr, как в main.js)
  { const sil = t => t < 20 ? [60, 40] : t < 30 ? [40, 62] : [200, 10], chasy = { '60 Гц': () => 1 / 60, '60 Гц с дрожью': i => 1 / 60 + ((i * 7919) % 13 - 6) * 1e-4, '16/17 мс': i => i % 3 ? 0.017 : 0.016, '30 Гц': () => 1 / 30, '120 Гц': () => 1 / 120, 'рывки 0,2 с': i => i % 50 ? 1 / 60 : 0.2 };
    for (const imya in chasy) { const o = OC.novaya(); let t = 0; for (let i = 0; t < 40; i++) { t += chasy[imya](i); OC.kadr(o, Kx, t, () => sil(t)); } const r = OC.itog(o, Kx, true, 40);
      nado(ravno(r, { vid: 'venec', n: 22, shir: 2, greben: 20 }), `часы «${imya}»: вёл +20, яма −22, победа — вышло ${JSON.stringify(bezDol(r))}`); } }
  { const o1 = JSON.parse(JSON.stringify(hod(Kx, stup([[12, 50, 38], [20, 30, 60]], 20.5)))), r = OC.itog(stup([[21, 30, 60], [40, 200, 10]], 60).reduce((o, [t, a, b]) => OC.shag(o, Kx, t, a, b), o1), Kx, true, 60);
    nado(ravno(r, { vid: 'venec', n: 30, shir: 3, greben: 12 }), 'счёт не пережил сохранение партии (JSON туда и обратно): ' + JSON.stringify(r)); }
  nado(por([[12, 50, 30], [20, 5, 90]], 22) === null, 'поражение на 22-й с дало уголь');
  nado(por([[12, 30, 50], [34, 5, 90]], 34) === null, 'поражение без гребня дало уголь');
  nado(ravno([9, 10, 17, 18, 25, 26].map(y => OC.shirina(Kx, y)), [0, 1, 1, 2, 2, 3]), 'фаза затмения не по границам 10 / 18 / 26');
  return bed; }

ok(!!(K && K.vkl), 'в neon.json нет svob.ocenka или галочка sv_ocenka выключена');
if (K) { for (const b of pravilo(K)) ok(false, b);
  // Настоящая партия: игрок стоит с первой секунды, компьютер играет. Яма есть, своего гребня нет — оценки «венец» быть не может.
  { const S = novayaPartiya(P, 7); const o = OC.novaya(); let kadrov = 0, yamaSyraya = 0; while (!S.itog && S.t < 120) { shag(S, P, 1 / 60); S.sob.length = 0; const [a, b] = sily(S); OC.kadr(o, K, S.t, () => [a, b]); if (S.t >= K.ne_ranshe_s) yamaSyraya = Math.max(yamaSyraya, b - a); kadrov++; }
    ok(kadrov > 50 && yamaSyraya >= K.porog, `партия со стоящим игроком не дала ямы (кадров ${kadrov}, яма ${yamaSyraya}) — проверка пустая`);
    ok(o.yama === 0 || o.grebenDo >= K.porog, `стоящий игрок получил яму ${o.yama} без своего гребня`);
    { const o2 = OC.novaya(), S2 = novayaPartiya(P, 7), K0 = { ...K, porog: 0 }; while (!S2.itog && S2.t < 120) { shag(S2, P, 1 / 60); S2.sob.length = 0; OC.kadr(o2, K0, S2.t, () => sily(S2)); } ok(o2.yama >= yamaSyraya * 0.8, `счёт на часах 60 Гц не видит яму: сырая ${yamaSyraya}, засчитана ${o2.yama} (порог гребня снят для пробы)`); }
    console.log(`  партия на sim.js: ${kadrov} кадров, ${S.t.toFixed(0)} с игры, итог ${S.itog || 'не кончилась'}, сырая яма ${yamaSyraya}, засчитанная ${o.yama}`); }
  // Ступень 2 «Затмение»: запись лучшей ямы уровня и ширины венцов для карты
  { const v = n => ({ vid: 'venec', n }), L = OC.luchshaya; let z = L(null, '7.2', v(21)); ok(z['7.2'] === 21, 'победа из ямы 21 не записала венец уровня');
    z = L(z, '7.2', null); ok(z['7.2'] === 21, 'ровная победа стёрла венец уровня'); z = L(z, '7.2', v(12)); ok(z['7.2'] === 21, 'яма мельче прежней сузила венец');
    z = L(z, '7.2', v(40)); ok(z['7.2'] === 40, 'яма глубже прежней не расширила венец'); z = L(z, '7.2', { vid: 'ugol', n: 99 }); ok(z['7.2'] === 40, 'поражение с углём тронуло венец');
    z = L(z, '7.3', null); ok(!('7.3' in z), 'ровная победа завела запись венца'); const [g1, g2, g3] = K.venec;
    ok(JSON.stringify(OC.vency(K, { a: g1 - 1, b: g1, c: g2, d: g3, e: 0 })) === JSON.stringify({ b: 1, c: 2, d: 3 }), 'ширины венцов для карты не по границам: ' + JSON.stringify(OC.vency(K, { a: g1 - 1, b: g1, c: g2, d: g3, e: 0 })));
    ok(JSON.stringify(OC.vency(null, { a: 99 })) === '{}' && JSON.stringify(OC.vency(K, null)) === '{}', 'без чисел или без записи венцы всё равно есть'); }
  // Без галочки оценки нет
  ok(OC.itog(hod(null, FX[1].sily), null, true, 60) === null, 'без чисел svob.ocenka оценка всё равно выдана');
  { const Pv = primenit(RAW, vybrat(RAW.opyty, { sv_ocenka: 'vykl' }, null)); ok(Pv.svob.ocenka && Pv.svob.ocenka.vkl === false, 'галочка sv_ocenka выключена, а svob.ocenka.vkl не false'); }
  // Крючки main.js, тексты, вид
  const MJ = kodMain(), HT = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  for (const k of ["import('./ocenka.js", "'neon_zhiv_vecher', 'neon_oc_urovni', 'neon_zv_urovni', 'neon_set_boi', 'neon_dalshe', 'neon_iskra']) localStorage.removeItem(k)", "if (ocK() && /^\\d/.test(kl))", "hran('neon_sled_urovni', OC.sledLuchshij(", "'neon_vremya_urovni', 'neon_sled_urovni',", 'LG.kadr(S); ocKadr();', 'OC.kadr(S.oc || (S.oc = OC.novaya()), K, S.t, () => ocSily(S))', 'ocenka: OC.vZhurnal(S.oc)', "svOcHtml('small')", "svOcHtml('p')", '!ON.idet() ? P.svob.ocenka', "S.itog === 1, S.t, !!(S.uderzhal || P.cel && P.cel.tip === 'uspej' && (S.zahvatov || 0) >= P.cel.n))", "(ocItog() || {}).dol || dol", "hran('neon_zv_urovni', zu2); ocZapisat(kl);", "hran('neon_zv_urovni', luchshe(zu, kl, novZv.n)); ocZapisat(kl);", 'venec: ocVenec(), venecTx: ocKartTx,', 'ocKart(zvKl)', "ocK() && !ocItog() ? 'ocenka.konec' : 'sozv.porazh_luch'"]) ok(MJ.includes(k), 'в main.js нет крючка ' + k);
  ok(HT.includes('.svoc'), 'в index.html нет вида строки .svoc');
  const T = RAW.tekst.ocenka || {}; ok(/\{n\}/.test(T.venec || '') && /\{n\}/.test(T.ugol || '') && !!T.konec, 'в tekst.ocenka нет строк venec и ugol с числом {n}');
  ok(RAW.opyty.some(q => q.k === 'sv_ocenka' && q.vyklyuchatel === 'svob.ocenka'), 'нет галочки sv_ocenka с выключателем svob.ocenka');
  // Самопроверка: яма без гребня (porog 0) и венец с 1 искры обязаны дать красное
  const slom = { porog: 0, ne_ranshe_s: 0, ugol_s: 0, ugol_porog: 0, derzhit_s: 0, venec: [1, 2, 3] }; let pojmano = 0;
  for (const k in slom) { const n = pravilo({ ...K, [k]: slom[k] }).length; if (n) pojmano++; ok(n > 0, `самопроверка: сломано число ${k}, а проверки зелёные`); }
  { const bylo = OC.itog; ok(OC.itog(hod(K, FX[1].sily), K, true, 60, true) === null && OC.itog(null, K, true, 60) === null && bylo === OC.itog, 'itog падает без состояния или даёт венец за «Продержись»'); }
  console.log(`  ПАСПОРТ: заказано партий Романа ${FX.length}, сломанных чисел ${Object.keys(slom).length}; вышло партий ${FX.length}, сломанных чисел поймано ${pojmano}`); }
const s = ((Date.now() - T0) / 1000).toFixed(1); ok(+s <= 10, `сторож шёл ${s} с — дольше 10`);
console.log(oshibok ? `test_svob_ocenka: ${oshibok} из ${shagov} проверок красные (${s} с)` : `test_svob_ocenka: все ${shagov} проверок зелёные (${s} с)`); process.exit(oshibok ? 1 : 0);
