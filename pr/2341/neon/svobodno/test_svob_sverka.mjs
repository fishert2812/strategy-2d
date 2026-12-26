// Сторож сверки пересчёта в игре вдвоём (sverka.js, 19.12). Роман 18.12: «некоторые выстрелы не регистрируются когда… подмогу отправляешь».
// Без браузера: выдуманные события захватов идут в модуль так же, как их даёт onlajn.js (обычный шаг и откат). Пять случаев:
// 1 захват появился только в пересчёте — показан один раз; 2 подмога лишь отложила захват — «отбито» нет и захват не показан второй раз;
// 3 подмога отбила планету — «отбито» ровно одно, цвет защитника и кто брал верные; 4 захват сдвинулся на 2 такта — тот же, ничего нового;
// 5 два отката подряд по одному захвату — «отбито» одно. Самопроверка: модуль без ожидания (zhdat_taktov 0) обязан провалить случай 2.
import { readFileSync } from 'fs';
import { sozdat } from './sverka.js';
const O = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))).onlajn.otbito;
const Z = (dom, vlad, byl, T) => ({ tip: 'zahvat', dom, vlad, byl, _T: T });
function sluchai(O) { const osh = [], zh = (s, f) => f.filter(e => e.tip === s);
  { const S = sozdat(O); S.shag([], 10); const pok = S.otkat(5, [Z(3, 1, 0, 8)], 10), pos = S.shag([], 11);
    if (pok.length !== 1 || pok[0].dom !== 3 || zh('zahvat', pos).length) osh.push('1 новый захват пересчёта показан ' + pok.length + ' раз'); }
  { const S = sozdat(O); const v = S.shag([Z(4, 1, 2, 20)], 20); if (v.length !== 1) osh.push('2 обычный захват не показан');
    const pok = S.otkat(15, [], 22); let vse = [...pok]; for (let T = 23; T < 23 + O.zhdat_taktov + 5; T++) vse.push(...S.shag(T === 27 ? [Z(4, 1, 2, 27)] : [], T));
    if (zh('otbito', vse).length) osh.push('2 захват только отложен, а показано «отбито»'); if (zh('zahvat', vse).length) osh.push('2 отложенный захват показан второй раз'); }
  { const S = sozdat(O); S.shag([Z(5, 2, 1, 30)], 30); S.otkat(25, [], 32); let vse = []; for (let T = 33; T < 33 + O.zhdat_taktov + 2; T++) vse.push(...S.shag([], T));
    const ot = zh('otbito', vse); if (ot.length !== 1) osh.push('3 «отбито» ' + ot.length + ' раз, ждали 1'); else if (ot[0].vlad !== 1 || ot[0].kto !== 2 || ot[0].dom !== 5) osh.push('3 «отбито» с чужими цветами ' + JSON.stringify(ot[0])); }
  { const S = sozdat(O); S.shag([Z(6, 1, 0, 40)], 40); const pok = S.otkat(35, [Z(6, 1, 0, 42)], 44); let vse = [...pok]; for (let T = 45; T < 45 + O.zhdat_taktov + 2; T++) vse.push(...S.shag([], T));
    if (vse.length) osh.push('4 захват сдвинут на 2 такта, а показано ' + vse.map(e => e.tip).join(',')); }
  { const S = sozdat(O); S.shag([Z(7, 1, 0, 50)], 50); S.otkat(45, [], 52); S.otkat(46, [], 53); let vse = []; for (let T = 54; T < 54 + O.zhdat_taktov + 2; T++) vse.push(...S.shag([], T));
    if (zh('otbito', vse).length !== 1) osh.push('5 два отката подряд дали «отбито» ' + zh('otbito', vse).length + ' раз'); }
  return osh; }
const osh = sluchai(O); if (osh.length) { console.log('svob_sverka: ПРОВАЛ —', osh.join('; ')); process.exit(1); }
const sam = sluchai({ ...O, zhdat_taktov: 0 }); if (!sam.some(s => s.startsWith('2 '))) { console.log('svob_sverka: ПРОВАЛ самопроверки — модуль без ожидания не пойман'); process.exit(1); }
console.log('svob_sverka: ок, случаев 5; ждём «отбито»', O.zhdat_taktov, 'тактов (' + (O.zhdat_taktov / 30).toFixed(2) + ' с); самопроверка без ожидания: красное (' + sam[0] + ')');
