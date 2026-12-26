// Путь похода (put.js): ключи уровней, что пройдено, что родилось победой. Чистые функции, без браузера: node proby/neon/test_put.mjs
// Самопроверка: прежняя ошибка «страж считается пройденным до победы» на тех же сверках даёт красное.
import * as P from './put.js';
let bed = 0, n = 0; const prov = (imya, ok, chto) => { n++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + imya + ': ' + chto); if (!ok) bed++; };
const M = P.model();
prov('П1 путь: 75 уровней в 15 блоках и 5 стражей', M.zv.length === 75 && M.str.length === 5 && new Set(M.zv.map(s => s.blok)).size === 15 && M.po('8.3').sek === 3 && M.po('с4').sek === 4, `уровней ${M.zv.length}, стражей ${M.str.length}, 8.3 в секторе ${M.po('8.3').sek}`);
const S = P.sost({ blok: 8, uroven: 2, boss: 0 }, { '1.1': 3, '8.2': 2 });
prov('П2 середина похода: своё место 8.3, пройдено 37 уровней и 2 стража, звёзды из памяти', S.tek === '8.3' && Object.keys(S.gorit).length === 39 && S.gorit['1.1'] === 3 && S.gorit['8.2'] === 2 && S.gorit['2.1'] === 1 && S.strazhi === 2 && !S.gorit['8.3'], JSON.stringify({ tek: S.tek, n: Object.keys(S.gorit).length, str: S.strazhi }));
const B = P.sost({ blok: 7, uroven: 0, boss: 2 }), strazhProyden = s => !!s.gorit['с2'];
prov('П3 у стража: своё место — страж 2, он ещё не пройден', B.tek === 'с2' && !strazhProyden(B) && B.strazhi === 1, JSON.stringify({ tek: B.tek, str: B.strazhi }));
prov('самопроверка П3: состояние «страж 2 уже пройден» та же сверка отличает', strazhProyden(P.sost({ blok: 7, uroven: 0, boss: 0 })), 'после победы над стражем с2 горит');
const K = P.sost({ blok: 16, uroven: 0, boss: 0 });
prov('П4 поход пройден: места нет, горят все 80', K.konec && K.tek === null && Object.keys(K.gorit).length === 80, `горит ${Object.keys(K.gorit).length}`);
prov('П5 ключи туда и обратно', P.klyuch(8, 2) === '8.3' && P.klyuchStr(3) === 'с3' && JSON.stringify(P.izKlyucha('8.3')) === '{"blok":8,"uroven":2,"boss":0}' && P.izKlyucha('с3').boss === 3 && P.izKlyucha('с3').blok === 10, P.klyuch(8, 2) + ' ' + P.klyuchStr(3));
prov('П6 что родилось победой', P.rodilas({ blok: 8, uroven: 3 }, 'uroven') === '8.3' && P.rodilas({ blok: 9, uroven: 0 }, 'blok') === '8.5' && P.rodilas({ blok: 10, uroven: 0 }, 'boss') === 'с3' && P.rodilas({ blok: 8, uroven: 3 }, 'porazh') === null, [P.rodilas({ blok: 8, uroven: 3 }, 'uroven'), P.rodilas({ blok: 9, uroven: 0 }, 'blok'), P.rodilas({ blok: 10, uroven: 0 }, 'boss')].join(' '));
prov('П7 счёт звёзд берёт только уровни и стражей', P.vsegoZvezd({ '1.1': 3, 'с1': 2, 'мусор': 9, '2.3': 1 }) === 6, String(P.vsegoZvezd({ '1.1': 3, 'с1': 2, 'мусор': 9, '2.3': 1 })));
prov('П8 звёзд в блоке: пройденный уровень без записи — 1 ★, с записью — запись', P.zvBloka({ blok: 2, uroven: 0 }, { '1.5': 3 }, 1) === 7 && P.zvBloka({ blok: 1, uroven: 2 }, { '1.1': 3 }, 1) === 4 && P.zvBloka({ blok: 1, uroven: 0 }, {}, 1) === 0, [P.zvBloka({ blok: 2, uroven: 0 }, { '1.5': 3 }, 1), P.zvBloka({ blok: 1, uroven: 2 }, { '1.1': 3 }, 1)].join(' '));
prov('П9 плашка всего: с местом игрока пройденное без записи даёт 1 ★, записи не теряются', P.vsegoZvezd({ '1.5': 3 }, { blok: 2, uroven: 0 }) === 7 && P.vsegoZvezd({ '1.1': 3, 'с1': 2 }, { blok: 4, uroven: 0 }) === 3 + 14 + 2 && P.vsegoZvezd({}, { blok: 1, uroven: 0 }) === 0, String(P.vsegoZvezd({ '1.5': 3 }, { blok: 2, uroven: 0 })));
console.log(`ПАСПОРТ test_put: заказано 9 проверок и 1 самопроверка; вышло проверок ${n}, провалов ${bed}`); process.exit(bed || n !== 10 ? 1 : 0);
