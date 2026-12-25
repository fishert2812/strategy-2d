// test_svob_imena: имя игрока из набора слов в «Свободном выстреле» (svobodno/imena.js; доска design/doska.md, строка 23;
// АРИЗ design/obertka/ariz_imena_tablica.md). Перенос сторожа старой игры test_imena.mjs (PR 2036) на копию, которую собирает приложение.
// Сверх него: списки копии равны спискам старой игры слово в слово (порядок слов — это имена всех игроков); чужой текст из сети
// (зов друга, доска игроков) и из памяти (звезда друга на доме, dom.js) в приложении на экран не выходит — письма идут настоящим путём druzya.js.
// Только в приложении (window.Capacitor или ?imena=nabor; правило Apple 1.2):
// там ввода имени нет, чужой текст имени из сети на экран не попадает. В браузере имя по-прежнему вводят руками.
// Имя по числу всегда «слово слово число» из своих списков; одно число — одно имя; негодное число — имя по номеру игрока (hesh);
// списки ru (neon.json → imena) и en (en.json → dannye.imena) одной длины, без повторов и пустых.
// druzya.js экранов не рисует: imya(s) в приложении ничего не делает, pokaz не берёт q.imya, bezImeni() писать имя не зовёт — проверяем текстом файла
// и прямым вызовом sozdatDruzej с подставными window/localStorage/document (в обоих режимах). Поле имени — на экране «С кем играть» (ekran_s_kem.js).
// Самопроверки: сломанные списки — красное; druzya.js без ветки nabor (как до приложения) судья текста бракует.
// Запуск: node proby/neon/svobodno/test_svob_imena.mjs (без браузера).
import { readFileSync } from 'node:fs';
import { imya, hesh, chislo, godno, sluchajnoe, vNabore } from './imena.js';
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
// 5а. Списки копии — те же, что в старой игре, в том же порядке: одно число даёт одно имя в обеих играх
{ const sudya = (a, b) => ['pervoe', 'vtoroe'].filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])).concat(a.chislo_ot === b.chislo_ot && a.chislo_do === b.chislo_do ? [] : ['chislo']);
  const SR = json('../neon.json').imena, SE = json('../en.json').dannye.imena, o = sudya(RU, SR).map(k => 'ru ' + k).concat(sudya({ ...RU, ...json('./en.json').dannye.imena }, { ...SR, ...SE }).map(k => 'en ' + k));
  nado(!o.length, 'списки имён копии равны спискам старой игры слово в слово, порядок тот же' + (o.length ? ': не так ' + o.join(', ') : ''));
  const lom = { ...RU, pervoe: [RU.pervoe[1], RU.pervoe[0], ...RU.pervoe.slice(2)] }; nado(sudya(lom, SR).length === 1, 'самопроверка: два слова поменяли местами — судья порядка даёт красное'); }
// 6. druzya.js: свободное имя — только в браузере, в приложении — кнопка и имена из набора
const sudyaDruzej = t => { const o = [];
  if (!/imya\(s\) \{ if \(nabor\) return;/.test(t)) o.push('imya(s) в приложении не выходит сразу (нет if (nabor) return)');
  const pk = /const pokaz = q => ([^;]*);/.exec(t); if (!pk || !/^nabor \? nm\(q\) : /.test(pk[1]) || /q\.imya/.test(pk[1].split(' : ')[0])) o.push('pokaz в приложении берёт не только имя из набора');
  if (!/const nabor = !!window\.Capacitor \|\| c\.Q\.get\('imena'\) === 'nabor'/.test(t)) o.push('режим nabor включается не по window.Capacitor / ?imena=nabor'); if (!/bezImeni: \(\) => !nabor && /.test(t)) o.push('bezImeni() в приложении зовёт писать имя'); return o; };
// Поле имени живёт на экране «С кем играть» (ekran_s_kem.js), druzya.js экранов больше не рисует. В приложении поля быть не должно: оно стоит под условием, а не всегда.
const sudyaPolya = t => { const m = [...t.matchAll(/([^\s`]*)\s*`<input class="mim"/g)]; return !m.length && /<input[^>]*mim/.test(t) ? 'поле имени стоит без условия' : m.some(q => !/^(\?|:|&&)$/.test(q[1])) ? 'поле имени стоит без условия' : ''; };
// dom.js читает друзей из памяти сам: имя друга обязано идти через ворота imDr, не напрямую
const sudyaDoma = t => { const o = []; if (/imya: dr\.imya/.test(t)) o.push('дом берёт имя друга прямо из памяти (imya: dr.imya)'); if (!/imya: imDr\(dr\)/.test(t) || !/DR\.pokaz \? DR\.pokaz\(q\) : vNabore\(c\.Q\) \? '' : q\.imya/.test(t)) o.push('нет ворот imDr: DR.pokaz, иначе в приложении пусто'); return o; };
{ const t = tekst('./dom.js'), o = sudyaDoma(t), l = sudyaDoma(t.replace('imya: imDr(dr)', 'imya: dr.imya')); nado(!o.length && l.length >= 2, 'dom.js текстом: имя друга на доме идёт через ворота druzya.js; самопроверка: прямое чтение из памяти судья бракует' + (o.length ? ': ' + o.join('; ') : '')); }
{ const o = sudyaDruzej(tekst('./druzya.js')); nado(!o.length, 'druzya.js текстом: imya(s) в приложении молчит, pokaz в приложении без q.imya, писать имя приложение не зовёт' + (o.length ? ': ' + o.join('; ') : '')); }
{ const lom = tekst('./druzya.js').replace('if (nabor) return; ', '').replace(/const pokaz = q => nabor \? nm\(q\) : /, 'const pokaz = q => ').replace('=> !nabor && ', '=> '); const o = sudyaDruzej(lom);
  nado(o.length >= 3, 'самопроверка: druzya.js без ветки приложения (imya, pokaz и bezImeni как в браузере) судья бракует: ' + o.join('; ')); }
{ const t = tekst('./ekran_s_kem.js'), o = sudyaPolya(t); nado(!o, 'ekran_s_kem.js: в приложении на экране «С кем играть» поля ввода имени нет (правило Apple 1.2)' + (o ? ': ' + o + ', оно видно и в приложении; набранное там druzya.js не принимает' : ''));
  nado(!!sudyaPolya('sl.innerHTML = a + `<input class="mim">`') && !sudyaPolya('sl.innerHTML = a + (st.nabor ? b : `<input class="mim">`)'), 'самопроверка: поле без условия судья бракует, поле под условием принимает'); }
// 7. Прямой вызов sozdatDruzej: подставные window, localStorage, document; ?bot=1 — без связи
{ const D = json('./neon.json'), LS = new Map(), sl = () => {};
  Object.assign(globalThis, { window: globalThis, localStorage: { getItem: k => LS.has(k) ? LS.get(k) : null, setItem: (k, v) => LS.set(k, String(v)), removeItem: k => LS.delete(k) }, document: { hidden: false, addEventListener: sl }, addEventListener: sl, removeEventListener: sl, location: { origin: 'http://x', pathname: '/neon/svobodno/', search: '' } });
  const setI = globalThis.setInterval; globalThis.setInterval = () => 0; const { sozdatDruzej } = await import('./druzya.js');
  const dr = (q, cap = false, zovut = sl) => { if (cap) globalThis.Capacitor = {}; else delete globalThis.Capacitor; return sozdatDruzej({ D, $: () => null, Q: new URLSearchParams((zovut === sl ? 'bot=1&' : 'svyaz=vkladki&') + q), zovut, obnovit: sl }); };
  const izN = t => { const m = /^(\S+) (\S+) (\d+)$/.exec(t || ''); return !!m && RU.pervoe.includes(m[1]) && RU.vtoroe.includes(m[2]) && +m[3] >= RU.chislo_ot && +m[3] <= RU.chislo_do; };
  const VRED = '<b>ПЛОХОЕ СЛОВО</b>', VIDNO = '‹b›ПЛОХОЕ СЛОВО‹/b›'; // VIDNO — то же имя на экране: скобки похожие, разметкой оно не станет (АРИЗ chuzhoj_tekst_2312)
  for (const [kak, q, cap] of [['?imena=nabor', 'imena=nabor&profil=n', false], ['window.Capacitor', 'profil=c', true]]) { const N = dr(q, cap), ya0 = N.ya().imya; N.imya('Соня'); N.dobavit({ id: 'q1', imya: VRED }); N.dobavit({ id: 'q2', im: 777, imya: 'Борис' });
    const sp = N.spisok(), h = JSON.stringify([sp.map(d => d.imya), N.pokaz({ id: 'q2', im: 777, imya: 'Борис' })]), ss = decodeURIComponent(N.ssylka()), nov = N.drugoeImya();
    const o = []; if (N.bezImeni()) o.push('приложение зовёт писать имя'); if (!izN(ya0) || N.ya().imya !== nov || !izN(nov)) o.push('своё имя не из набора: ' + ya0 + ' / ' + nov);
    if (/Соня/.test(h + JSON.stringify(N.ya()))) o.push('imya("Соня") сработало'); if (/ПЛОХОЕ|Борис/.test(h)) o.push('чужой текст в списке друзей');
    if (sp.find(d => d.id === 'q1')?.imya !== imya(RU, hesh('q1')) || sp.find(d => d.id === 'q2')?.imya !== imya(RU, 777)) o.push('имена друзей не из набора: ' + sp.map(d => d.imya).join(', '));
    if (!ss.includes('im=') || /Соня/.test(ss)) o.push('ссылка без числа im: ' + ss);
    nado(!o.length, `sozdatDruzej (${kak}): писать имя не зовёт; своё имя «${ya0}» из набора, ввод «Соня» не принят; друзья с текстом ${VRED} и «Борис» — «${sp.map(d => d.imya).join('», «')}»` + (o.length ? ': ' + o.join('; ') : '')); }
  { const B = dr('profil=b'), zval = B.bezImeni(); B.imya('Соня'); B.dobavit({ id: 'q2', im: 777, imya: 'Борис' }); const sp = B.spisok();
    nado(zval && !B.bezImeni() && B.ya().imya === 'Соня' && sp[0].imya === 'Борис', `sozdatDruzej (браузер): имени ещё нет — зовёт написать, написал — не зовёт; своё имя «${B.ya().imya}», друг «${sp[0] && sp[0].imya}» — свободные имена как раньше`); }
  // 8. Чужой текст из сети настоящим путём писем (связь вкладочная, BroadcastChannel): зов друга (доски игроков в игре больше нет)
  { const zhdat = ms => new Promise(r => setTimeout(r, ms)), kanal = new BroadcastChannel('s2d-neon'), itog = [];
    for (const [kak, q, cap] of [['?imena=nabor', 'imena=nabor&profil=zn', false], ['window.Capacitor', 'profil=zc', true], ['браузер', 'profil=zb', false]]) { const zovy = [], N = dr(q, cap, m => zovy.push(m)); N.ssylka(); /* без друзей и без отданной ссылки связь не держится: зовут того, кто ссылку дал */ await zhdat(120);
      kanal.postMessage({ t: `s2d-neon/u/${N.ya().id}/zov`, m: { ot: { id: 'vrag1', imya: VRED }, kod: '12345', t: Date.now() } }); await zhdat(550);
      itog.push({ kak, prilozh: kak !== 'браузер', zov: zovy[0] && zovy[0].ot && zovy[0].ot.imya, spisok: JSON.stringify(N.spisok().map(d => d.imya)), drug: (N.spisok().find(d => d.id === 'vrag1') || {}).imya }); }
    const sudya = r => { const o = []; if (!r.zov) o.push('зов не дошёл'); else if (r.prilozh && (!izN(r.zov) || !izN(r.drug) || /ПЛОХОЕ/.test(r.spisok))) o.push(`чужой текст на экране: зов «${r.zov}», друг «${r.drug}»`); else if (!r.prilozh && (r.zov !== VIDNO.slice(0, 24) || !r.spisok.includes(VIDNO.slice(0, 24)))) o.push(`в браузере имя друга не то или с живыми скобками: «${r.zov}»`); return o; };
    for (const r of itog) { const o = sudya(r); nado(!o.length, `письма (${r.kak}): зов от игрока с текстом ${VRED} пришёл как «${r.zov}», список друзей ${r.prilozh ? 'без чужого текста' : 'с его текстом, как раньше'}` + (o.length ? ': ' + o.join('; ') : '')); }
    nado(sudya({ ...itog[0], zov: VRED, drug: VRED }).length === 1 && sudya({ ...itog[2], zov: 'Синий Кит 42' }).length === 1, 'самопроверка: чужой текст в зове приложения и имя из набора в браузере судья бракует'); kanal.close();
    // 9. Звезда друга на доме (dom.js читает neon_druzya сам): в приложении имя из набора, без ворот — пусто, в браузере — прежнее
    const { opcii } = await import('./dom.js'), GJ = json('./galaktika.json'), el = () => new Proxy(function () {}, { get: (_, k) => k === 'style' || k === 'dataset' || k === 'classList' ? el() : k === Symbol.toPrimitive ? () => '' : el(), apply: () => el(), set: () => true });
    const dom = (q, cap, DR) => { if (cap) globalThis.Capacitor = {}; else delete globalThis.Capacitor; const mem = { getItem: k => k === 'neon_druzya' ? JSON.stringify([{ id: 'vrag1', im: 777, imya: VRED }]) : null, setItem: sl };
      const o = opcii({ Q: new URLSearchParams(q), vkl: true, V: GJ.dom, T: GJ.tekst, mem, dok: { defaultView: DR ? { __onlajn: { DR } } : {}, querySelector: () => null, getElementById: () => null, createElement: el, body: el() } }); return o.dannye().drug.imya; };
    const naborDR = dr('imena=nabor&profil=dn'), brDR = dr('profil=db'), a = dom('imena=nabor', false, naborDR), b = dom('', true, null), v = dom('imena=nabor', false, null), g = dom('', false, brDR), d = dom('', false, null);
    nado(a === imya(RU, 777) && b === '' && v === '' && g === VIDNO.slice(0, 24) && d === VRED, `дом: друг с текстом ${VRED} в приложении зовётся «${a}», без ворот — пусто («${b}», «${v}»); в браузере — прежний текст`);
    nado(vNabore(new URLSearchParams('imena=nabor')) && !vNabore(new URLSearchParams('')), 'vNabore: ?imena=nabor — режим приложения, пустой адрес — браузер'); delete globalThis.Capacitor; }
  globalThis.setInterval = setI; }

console.log(`ПАСПОРТ: заказано — имена из набора в приложении (числа, списки, друзья, письма, дом) и прежние имена в браузере; вышло — провалов ${ploho}`);
if (ploho) { console.log(`test_svob_imena: ПРОВАЛ — ${ploho}`); process.exit(1); }
console.log('test_svob_imena: ok'); process.exit(0);
