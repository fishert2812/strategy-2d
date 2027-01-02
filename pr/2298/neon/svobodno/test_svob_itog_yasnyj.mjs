// Сторож ясного итога (itog_yasnyj.js; АРИЗ design/neon_svobodno/itog_2312/ariz_itog_yasnyj.md). Без браузера, меньше 1 с.
// Правило экрана: один заголовок, не больше одной строки «что я сделал» и одной «что выросло», ровно одна главная кнопка, «Домой» есть всегда,
// вызов другу — только малой ссылкой после кнопок и только у победы. Проверяются поход, игры и случайный бой, победа и поражение, оба языка.
// Самопроверка: разметка с двумя главными кнопками и итог без «Домой» должны быть пойманы.
// Запуск: node proby/neon/svobodno/test_svob_itog_yasnyj.mjs
import { readFileSync } from 'node:fs'; import { itogYasnyj, razmetka } from './itog_yasnyj.js';
const D = new URL('.', import.meta.url), N = JSON.parse(readFileSync(new URL('neon.json', D), 'utf8')), EN = JSON.parse(readFileSync(new URL('en.json', D), 'utf8')), V = N.svob.itog2, plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const S = []; for (const vid of ['pohod', 'igra', 'sluchaj']) for (const pobeda of [true, false]) for (const znak of ['venec', 'vel_ves', 'vyrval', 'boj', '']) for (const novyj of [true, false]) for (const drug of [true, false])
  S.push({ vid, pobeda, znak, yama: 24, vremya: 37, imya: vid === 'pohod' ? '' : 'Маяк', boev: 8, iz: 80, novyj, luchshe: !novyj && drug, pobed: 3, dalshe: true, prichina: drug ? 'yadro' : '', sled: novyj ? 9 : 0, drug, pochti: pobeda ? '' : 'В чужом Ядре оставалось 3 искры' });
// Что не так с экраном: пустой список — экран ясный
const beda = (I, h) => { const n = (re) => (h.match(re) || []).length, b = [];
  if (n(/class="ity-gl"/g) !== 1) b.push('главных кнопок не одна'); if (!I.vtor.some(x => x.k === 'domoj')) b.push('нет «Домой»'); if (I.vtor.some(x => x.k === I.gl.k)) b.push('малая кнопка повторяет главную');
  if (n(/<h1>/g) !== 1 || !I.titul) b.push('заголовок не один'); if (n(/class="ity-sd"/g) > 1 || n(/class="ity-vyr"/g) > 1) b.push('строк больше одной');
  if (I.drug && (!I.pobeda || h.indexOf('ity-drug') < h.indexOf('ity-gl'))) b.push('вызов другу не на месте'); if (/itog2\.|undefined|\{\w+\}/.test(h)) b.push('в словах дыра'); if (I.vtor.length > 2) b.push('малых кнопок больше двух');
  if ([I.titul, I.sdelal, I.vyroslo].some(x => x.length > 34)) b.push('строка длиннее 34 знаков: в три секунды не читается'); return b; };
let bed = 0, primer = ''; for (const T of [N.tekst, EN.tekst]) for (const o of S) { const I = itogYasnyj(o, T), b = beda(I, razmetka(I, V)); if (b.length) { bed++; primer ||= `${o.vid} ${o.pobeda} ${o.znak}: ${b.join('; ')}`; } }
console.log(`ПАСПОРТ: заказано состояний ${S.length} на двух языках; проверено ${S.length * 2}; с бедой ${bed}${primer ? ' (' + primer + ')' : ''}`);
nado(S.length === 120 && bed === 0, 'каждый итог: один заголовок, по одной строке, одна главная кнопка, «Домой», слова без дыр');
const I = o => itogYasnyj(o, N.tekst), p = { vid: 'pohod', pobeda: true, znak: 'vel_ves', vremya: 37, boev: 8, iz: 80, novyj: true, dalshe: true, drug: true };
nado(I({ ...p, sled: 9 }).gl.t.includes('9') && I(p).gl.t === N.tekst.itog2.dalshe && I(p).gl.k === 'dalshe' && I({ ...p, dalshe: false }).gl.k === 'esche' && I({ ...p, pobeda: false }).gl.k === 'esche' && I({ ...p, vid: 'sluchaj' }).gl.k === 'novaya' && I({ ...p, vid: 'igra' }).gl.k === 'esche', 'главная кнопка: победа в походе — «Дальше» или «Бой 9», если номер известен, поражение — «Ещё раз», случайный бой — «Новая карта», игра — новая партия');
nado(I({ ...p, znak: '', prichina: 'yadro' }).sdelal.includes('★') && I({ ...p, pobeda: false, prichina: 'yadro' }).sdelal.includes('★') && I({ ...p, prichina: 'yadro' }).sdelal === I(p).sdelal, 'причина конца боя: взято Ядро — строка называет, чьё, со значком ★; у победы со знаком боя стоит знак');
nado(I({ ...p, sdelal: 'Взял за 7 ходов' }).sdelal === 'Взял за 7 ходов' && I(p).sdelal.includes('0:37') && I(p).vyroslo.includes('8') && I({ ...p, novyj: false }).vyroslo === '' && I({ ...p, novyj: false, luchshe: true }).vyroslo !== '' && I({ ...p, pobeda: false }).vyroslo === '' && I({ ...p, pobeda: false }).drug === null, '«что выросло» есть только когда выросло: первый раз — счёт боёв, переигровка лучше прежней — своя строка, иначе и при поражении пусто');
nado(V.malaya_pt >= 44 && V.knopka_pt >= 44 && V.vkl === true, 'кнопки не меньше 44 точек; галочка itog2 включена: экран зовёт дом «Сеть» (dom_itog.js)');
{ const X = I(p), dve = razmetka(X, V).replace('class="ity-m"', 'class="ity-gl"'), bez = { ...X, vtor: X.vtor.filter(x => x.k !== 'domoj') };
  nado(beda(X, dve).includes('главных кнопок не одна') && beda(bez, razmetka(bez, V)).includes('нет «Домой»') && beda({ ...X, sdelal: 'x'.repeat(40) }, razmetka(X, V)).length === 1, 'самопроверка: две главные кнопки, итог без «Домой» и длинная строка пойманы'); }
console.log(plokho.length ? `test_svob_itog_yasnyj: ПРОВАЛОВ ${plokho.length}` : 'test_svob_itog_yasnyj: всё зелёное'); process.exit(plokho.length ? 1 : 0);
