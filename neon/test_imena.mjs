// test_imena: имя игрока из набора слов (imena.js). Только в приложении (window.Capacitor или ?imena=nabor; правило Apple 1.2):
// там ввода имени нет — у «Ты:» кнопка «другое имя», чужой текст имени из сети на экран не попадает. В браузере имя по-прежнему вводят руками.
// Имя по числу всегда «слово слово число» из своих списков; одно число — одно имя; негодное число — имя по номеру игрока (hesh);
// списки ru (neon.json → imena) и en (en.json → dannye.imena) одной длины, без повторов и пустых.
// druzya.js: поле ввода и кнопка стоят в ветках `nabor ? … : …`; imya(s) в приложении ничего не делает; pokaz в приложении не берёт q.imya —
// проверяем текстом файла и прямым вызовом sozdatDruzej с подставными window/localStorage/document (в обоих режимах).
// Самопроверки: сломанные списки — красное; druzya.js без ветки nabor (как до приложения) судья текста бракует.
// Запуск: node proby/neon/test_imena.mjs (без браузера).
import { readFileSync } from 'node:fs';
import { imya, hesh, chislo, godno, sluchajnoe } from './imena.js';
const tekst = p => readFileSync(new URL(p, import.meta.url), 'utf8'), json = p => JSON.parse(tekst(p));
const RU = json('./neon.json').imena, EN = { ...RU, ...json('./en.json').dannye.imena }; // английские слова наложены на русские, как в игре (числа общие)
let ploho = 0; const nado = (u, t) => { if (!u) ploho++; console.log((u ? '  ok  ' : '  ПРОВАЛ  ') + t); };

// 1. Имя по числу — «слово слово число» из своих списков, на обоих языках
const ZAMER = [0, 1, 23, 24, 575, 576, 51839, 51840, 0x7FFFFFFF, 0xFFFFFFFF, ...Array.from({ length: 2000 }, () => sluchajnoe())];
const izNabora = (I, t) => { const m = /^(\S+) (\S+) (\d+)$/.exec(t); return !!m && I.pervoe.includes(m[1]) && I.vtoroe.includes(m[2]) && +m[3] >= I.chislo_ot && +m[3] <= I.chislo_do; };
for (const [y, I] of [['ru', RU], ['en', EN]]) { const plohie = ZAMER.filter(n => !izNabora(I, imya(I, n)));
  nado(!plohie.length, `${y}: имя по ${ZAMER.length} числам — всегда «слово слово число» из набора (пример: ${imya(I, 12345)})${plohie.length ? '; не так: ' + plohie.slice(0, 3).map(n => n + ' → ' + imya(I, n)).join(', ') : ''}`); }
// 2. Одно число — одно имя; разные числа дают разные имена (в пределах 24·24·90)
nado(ZAMER.every(n => imya(RU, n) === imya(RU, n) && imya(EN, n) === imya(EN, n)), 'одинаковое число — одинаковое имя');
{ const vse = RU.pervoe.length * RU.vtoroe.length * (RU.chislo_do - RU.chislo_ot + 1), s = new Set(); for (let n = 0; n < vse; n++) s.add(imya(RU, n)); nado(s.size === vse, `числа 0…${vse - 1} дают ${s.size} разных имён (нужно ${vse})`); }
// 3. Число вне диапазона или не число — имя по номеру игрока
{ const id = 'abc123xyz', h = hesh(id), bad = [null, undefined, -1, 2 ** 32, 1.5, NaN, Infinity, '42', {}, [7]];
  nado(Number.isInteger(h) && h >= 0 && h <= 0xFFFFFFFF && hesh(id) === h && hesh('drugoj') !== h, `hesh(id) — одно и то же число 0…2³²−1 для одного номера (${h})`);
  const ne = bad.filter(x => godno(x) || chislo(x, id) !== h); nado(!ne.length, 'негодное im (вне диапазона, дробь, строка, не число) — берётся hesh(id)' + (ne.length ? ': не так у ' + ne.map(String).join(', ') : ''));
  nado(chislo(0, id) === 0 && chislo(0xFFFFFFFF, id) === 0xFFFFFFFF && chislo(777, id) === 777, 'годное im (0, 777, 2³²−1) остаётся как есть'); }
// 4. Списки ru и en: одной длины (по 24), без повторов, без пустых
const sudyaSpiskov = (ru, en) => { const o = []; for (const k of ['pervoe', 'vtoroe']) { const a = ru[k] || [], b = en[k] || [];
  if (a.length !== 24 || b.length !== 24) o.push(`${k}: длины ${a.length} и ${b.length}, нужно по 24`);
  for (const [y, s] of [['ru', a], ['en', b]]) { if (new Set(s).size !== s.length) o.push(`${k} ${y}: есть повтор`); if (s.some(w => typeof w !== 'string' || !w.trim() || /\s/.test(w))) o.push(`${k} ${y}: пустое слово или слово с пробелом`); } }
  if (!(Number.isInteger(ru.chislo_ot) && ru.chislo_do > ru.chislo_ot)) o.push('chislo_ot…chislo_do не годится'); return o; };
{ const o = sudyaSpiskov(RU, json('./en.json').dannye.imena); nado(!o.length, 'списки имён ru и en: по 24 слова, без повторов и пустых' + (o.length ? ': ' + o.join('; ') : '')); }
// 5. Самопроверка: сломанные списки судья бракует
{ const lom = { ...RU, pervoe: RU.pervoe.slice(0, 23), vtoroe: [...RU.vtoroe.slice(0, 23), RU.vtoroe[0]] }, o = sudyaSpiskov(lom, EN);
  nado(o.length >= 2, 'самопроверка: списки разной длины и с повтором — судья даёт красное: ' + o.join('; ')); }
// 6. druzya.js: свободное имя — только в браузере, в приложении — кнопка и имена из набора
const sudyaDruzej = t => { const o = [];
  if (!/nabor \? `<button id="drimya"[^`]*data-m="dr_imya"[\s\S]*?` : `<input id="drimya"/.test(t)) o.push('поле ввода и кнопка имени не в ветках nabor ? кнопка : поле');
  if (!/imya\(s\) \{ if \(nabor\) return;/.test(t)) o.push('imya(s) в приложении не выходит сразу (нет if (nabor) return)');
  const pk = /const pokaz = q => ([^;]*);/.exec(t); if (!pk || !/^nabor \? nm\(q\) : /.test(pk[1]) || /q\.imya/.test(pk[1].split(' : ')[0])) o.push('pokaz в приложении берёт не только имя из набора');
  if (!/const nabor = !!window\.Capacitor \|\| c\.Q\.get\('imena'\) === 'nabor'/.test(t)) o.push('режим nabor включается не по window.Capacitor / ?imena=nabor'); return o; };
{ const o = sudyaDruzej(tekst('./druzya.js')); nado(!o.length, 'druzya.js текстом: поле и кнопка в ветках nabor, imya(s) в приложении молчит, pokaz в приложении без q.imya' + (o.length ? ': ' + o.join('; ') : '')); }
{ const lom = tekst('./druzya.js').replace(/nabor \? `<button id="drimya"[^`]*`/, '`').replace('if (nabor) return; ', '').replace(/const pokaz = q => nabor \? nm\(q\) : /, 'const pokaz = q => '); const o = sudyaDruzej(lom);
  nado(o.length >= 3, 'самопроверка: druzya.js без ветки приложения (одно поле ввода, imya и pokaz как раньше) судья бракует: ' + o.join('; ')); }
// 7. Прямой вызов sozdatDruzej: подставные window, localStorage, document; ?bot=1 — без связи
{ const D = json('./neon.json'), LS = new Map(), sl = () => {};
  Object.assign(globalThis, { window: globalThis, localStorage: { getItem: k => LS.has(k) ? LS.get(k) : null, setItem: (k, v) => LS.set(k, String(v)), removeItem: k => LS.delete(k) }, document: { hidden: false, addEventListener: sl }, location: { origin: 'http://x', pathname: '/neon/' } });
  const setI = globalThis.setInterval; globalThis.setInterval = () => 0; const { sozdatDruzej } = await import('./druzya.js');
  const dr = (q, cap = false) => { if (cap) globalThis.Capacitor = {}; else delete globalThis.Capacitor; return sozdatDruzej({ D, $: () => null, Q: new URLSearchParams('bot=1&' + q), zovut: sl, obnovit: sl }); };
  const izN = t => { const m = /^(\S+) (\S+) (\d+)$/.exec(t || ''); return !!m && RU.pervoe.includes(m[1]) && RU.vtoroe.includes(m[2]) && +m[3] >= RU.chislo_ot && +m[3] <= RU.chislo_do; };
  const VRED = '<b>ПЛОХОЕ СЛОВО</b>';
  for (const [kak, q, cap] of [['?imena=nabor', 'imena=nabor&profil=n', false], ['window.Capacitor', 'profil=c', true]]) { const N = dr(q, cap), ya0 = N.ya().imya; N.imya('Соня'); N.dobavit({ id: 'q1', imya: VRED }); N.dobavit({ id: 'q2', im: 777, imya: 'Борис' });
    const h = N.html(), sp = N.spisok(), ss = decodeURIComponent(N.ssylka()), nov = N.drugoeImya();
    const o = []; if (!/<button id="drimya"[^>]*data-m="dr_imya"/.test(h) || /<input id="drimya"/.test(h)) o.push('нет кнопки или есть поле ввода'); if (!izN(ya0) || N.ya().imya !== nov || !izN(nov)) o.push('своё имя не из набора: ' + ya0 + ' / ' + nov);
    if (/Соня/.test(h + JSON.stringify(N.ya()))) o.push('imya("Соня") сработало'); if (/ПЛОХОЕ|Борис/.test(h)) o.push('чужой текст в html');
    if (sp.find(d => d.id === 'q1')?.imya !== imya(RU, hesh('q1')) || sp.find(d => d.id === 'q2')?.imya !== imya(RU, 777)) o.push('имена друзей не из набора: ' + sp.map(d => d.imya).join(', '));
    if (!ss.includes('im=') || /Соня/.test(ss)) o.push('ссылка без числа im: ' + ss);
    nado(!o.length, `sozdatDruzej (${kak}): у «Ты:» кнопка, поля нет; своё имя «${ya0}» из набора, ввод «Соня» не принят; друзья с текстом ${VRED} и «Борис» — «${sp.map(d => d.imya).join('», «')}»` + (o.length ? ': ' + o.join('; ') : '')); }
  { const B = dr('profil=b'); B.imya('Соня'); B.dobavit({ id: 'q2', im: 777, imya: 'Борис' }); const h = B.html(), sp = B.spisok();
    nado(/<input id="drimya"[^>]*value="Соня"/.test(h) && !/<button id="drimya"/.test(h) && B.ya().imya === 'Соня' && sp[0].imya === 'Борис', `sozdatDruzej (браузер): поле ввода, своё имя «${B.ya().imya}», друг «${sp[0] && sp[0].imya}» — свободные имена как раньше`); }
  globalThis.setInterval = setI; }

if (ploho) { console.log(`test_imena: ПРОВАЛ — ${ploho}`); process.exit(1); }
console.log('test_imena: ok');
