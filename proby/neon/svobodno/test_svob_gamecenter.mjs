// test_svob_gamecenter: Game Center в приложении App Store для «Свободного выстрела» (svobodno/gamecenter.js; main.js → gcZv, GC.stroki, строка «tablica» в настройках).
// Перенос сторожа старой игры test_gamecenter.mjs (PR 2043) на копию, которую собирает приложение (доска, строка 23; АРИЗ design/obertka/ariz_imena_tablica.md).
// Память копии — с приставкой sv_ (proba.js): поддельный плагин и замеры читают её через ту же приставку.
// Приложение — поддельный window.Capacitor с Plugins.GameCenter: vojti → {voshel}, otpravit({tablica, ochki}), pokazat({tablica}).
// Каждый вызов плагина пишется в window.__gc и в localStorage «__gc» (чтобы считать вызовы и после перезагрузки страницы).
// Проверки: браузер без Capacitor; не вошёл; вошёл — в таблицу уходит ровно число «★ N» с карты, один раз, повтор — только когда выросло;
// otpravit падает; строка «Таблица игроков» / «Leaderboard» и pokazat; vojti падает или молчит; gamecenter.vkl: false (подмена ответа
// neon.json, файл не трогаем); новый игрок с 0 звёзд. Самопроверка: судьи бракуют двойную отправку и строку без входа.
// Два вида игры, тест сам видит, какой перед ним: прежняя карта (#menu) и новые экраны (sv_glavnyj: меню «вся сеть» .mn или главный .dv.gv, «Настройки» .dv.ns, итог .dv.it).
// Строки таблицы в новых «Настройках» пока нет в самой игре (ekran_nastrojki.js): тест печатает «НАХОДКА» и не молчит. Появится строка в коде — проверка д) и з) станет обязательной сама.
// Кадры: out/svob_gamecenter_nastr.png (402×874, ×2, настройки), out/svob_imena_druzya.png («С кем играть» в приложении).
// Запуск: node proby/neon/svobodno/test_svob_gamecenter.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — свой браузер.
import { readFileSync } from 'node:fs';
import { EK, SET, vdvoem } from './most_ruka.mjs';
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = (process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/') + '?seed=5&test=1';
const OUT = new URL('../../../out/', import.meta.url).pathname;
const D = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url), 'utf8')), TABL = D.gamecenter && D.gamecenter.tablica;
const b = await (await import('../rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const plokho = [], oshibki = [], nahodki = new Set(); let zamerov = 0;
const nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const blok = (bl, ur = 0) => ({ blok: bl, uroven: ur, proigr: 0, vBloke: 0, boss: 0 });
const vse = n => { const z = {}; for (let q = 1; q <= n; q++) for (let u = 1; u <= 5; u++) z[q + '.' + u] = 2; for (let s = 1; s <= Math.floor(n / 3); s++) z['с' + s] = 2; return z; };
const B4 = blok(4, 0), ZV3 = vse(3);
// Новые экраны: где что лежит. Прежние — в #menu.
const MN = '.mn.gotovo', GV = '.dv.gv:not([hidden])', NS = '.dv.ns:not([hidden])', IT = '.dv.it:not([hidden])', SK = '.dv.sk:not([hidden])';
const V_KODE = ['ekran_nastrojki.js', 'nastrojki_igry.js'].some(q => /tablica/.test(readFileSync(new URL('./' + q, import.meta.url), 'utf8'))); // новые «Настройки» знают строку таблицы
const novyj = p => p.evaluate(() => document.body.classList.contains('glvk'));
// Первая из кнопок, до которой палец правда достаёт: видна и ничем не закрыта. Нажать настоящим касанием мыши.
const podPalcem = (p, sel, ms = 15000) => p.waitForFunction(sel => sel.find(s => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return false; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!t && (t === e || e.contains(t)); }) || false, sel, { timeout: ms }).then(h => h.jsonValue());
const nazhat = async (p, sel, ms) => { const k = await podPalcem(p, sel, ms); await p.click(k, { timeout: 10000 }); return k; };

// Окно игры. o: { gc: undefined (браузер) | 'da' | 'net' | 'pada' | 'molchit', otpr: 'pada', pok: 'pada', vykl, blok, zv, yazyk, w, h, dsf }
async function otkryt(o) {
  const ctx = await b.newContext({ viewport: { width: o.w || 390, height: o.h || 844 }, deviceScaleFactor: o.dsf || 1, serviceWorkers: 'block' /* иначе neon.json идёт через sw.js, и Playwright 1.56 (он в CI) подмену не видит */ }), p = await ctx.newPage(); p.osh = [];
  p.on('pageerror', e => { p.osh.push(e.message); oshibki.push(e.message); });
  await ctx.route(/\/svobodno\/neon\.json/, async r => { const resp = await r.fetch(), j = await resp.json(); j.gamecenter.vkl = !o.vykl; /* в файле выключено до аккаунта Apple: тест включает сам */ await r.fulfill({ response: resp, json: j }); });
  await p.addInitScript(o => {
    if (!sessionStorage.getItem('gc')) { sessionStorage.setItem('gc', 1); if (o.blok) localStorage.setItem('neon_blok', JSON.stringify(o.blok)); if (o.zv) localStorage.setItem('neon_zv_urovni', JSON.stringify(o.zv)); if (o.yazyk) localStorage.setItem('neon_yazyk', JSON.stringify(o.yazyk)); for (const k in o.ls || {}) localStorage.setItem(k, JSON.stringify(o.ls[k])); }
    if (!o.gc) return;
    const Z = window.__gc = [], zap = (m, a) => { Z.push({ m, a }); const v = JSON.parse(localStorage.getItem('__gc') || '[]'); v.push({ m, a }); localStorage.setItem('__gc', JSON.stringify(v)); };
    window.Capacitor = { Plugins: { GameCenter: {
      vojti: async () => { zap('vojti'); await new Promise(r => setTimeout(r, 150)); if (o.gc === 'pada') throw new Error('vojti упал'); if (o.gc === 'molchit') return new Promise(() => {}); return { voshel: o.gc === 'da', imya: 'Тест' }; },
      otpravit: async a => { zap('otpravit', a); await new Promise(r => setTimeout(r, 100)); if (o.otpr === 'pada') throw new Error('нет сети'); return {}; },
      pokazat: async a => { zap('pokazat', a); if (o.pok === 'pada') throw new Error('Apple не открыла'); return {}; } } } };
  }, o);
  await p.goto(URL0 + (o.q || '')); await zhdatKartu(p).catch(async e => { nado(false, `карта не открылась: ${p.osh.join(' | ') || e.message.split('\n')[0]}`); await b.close(); console.log('ПРОВАЛ: ' + plokho.length); process.exit(1); });
  p.zakryt = () => ctx.close(); return p;
}
const zhdatKartu = async p => { await p.waitForFunction(() => window.__neon && (document.body.classList.contains('glvk') || document.querySelector('#menu.on [data-m="dalshe"], #menu.on [data-m="lyubaya"]')), null, { timeout: 20000 }); if (await novyj(p)) await podPalcem(p, [MN + ' .igrat', GV + ' [data-k="glav"]'], 20000); await p.waitForTimeout(1200); };
const perezagr = async p => { await p.reload(); await zhdatKartu(p); };
// Что на экране и в телефоне: число «★ N» игры (карта #menu; под новыми экранами она живёт без вида и считает то же), vidno — число взятых боёв, которое игрок видит на новых экранах (счёт меню «вся сеть», «Бой N+1» на новом главном), вызовы плагина (за всё время), память neon_gc_zvezdy.
const chitat = p => p.evaluate(() => { const nov = document.body.classList.contains('glvk'), vid = e => e && e.getClientRects().length > 0, mn = document.querySelector('.mn.gotovo'), gv = document.querySelector('.dv.gv:not([hidden]) .bv'), s = document.querySelector('#menu .schet b'), m = s && /★\s*(\d+)/.exec(s.innerText);
  const nol = vid(mn) && mn.classList.contains('nol') && vid(mn.querySelector('.nachalo')); /* у новичка вместо счёта слова «Первая твоя» */ const w = !nov ? null : vid(mn) ? nol ? [0, 0] : vid(mn.querySelector('.schet b')) && /^(\d+)$/.exec(mn.querySelector('.schet b').textContent.trim()) : vid(gv) && (q => q && [0, q[1] - 1])(/(\d+)/.exec(gv.textContent));
  return { zv: m ? +m[1] : null, vidno: w ? +w[1] : null, zovy: JSON.parse(localStorage.getItem('__gc') || '[]'), pam: localStorage.getItem('neon_gc_zvezdy'), klyuchi: Object.keys(localStorage).filter(k => k.includes('gc_zvezdy')).join(','), cap: !!window.Capacitor }; });
const otpr = s => s.zovy.filter(z => z.m === 'otpravit');
// Открыть настройки и прочитать строку «Таблица игроков» (текст, высота, целиком ли в окне).
async function nastr(p) { const nov = await novyj(p); if (nov) { await nazhat(p, [MN + ' .shest', GV + ' [data-k="nastrojki"]']); await p.waitForSelector(NS + ' [data-k="yazyk"]', { timeout: 10000 }); } else { await p.click('#menu [data-m="nastr"]'); await p.waitForSelector('#menu [data-m="yazyk"]', { timeout: 10000 }); } await p.waitForTimeout(500);
  return p.evaluate(([nov, NS]) => { const e = nov ? [...document.querySelectorAll(NS + ' button')].find(q => q.dataset.k === 'tablica' || /Таблица игроков|Leaderboard/.test(q.innerText)) /* ищем и по словам: строка под другим ключом мимо не пройдёт */ : document.querySelector('#menu [data-m="tablica"]'); if (!e) return { nov, est: false, t: '' }; e.dataset.stroka = 'gc'; const q = e.getBoundingClientRect();
    return { nov, est: true, t: e.innerText.split('\n')[0].trim(), h: q.height, vOkne: q.top >= -0.5 && q.left >= -0.5 && q.bottom <= innerHeight + 0.5 && q.right <= innerWidth + 0.5 }; }, [nov, NS]); }
// Закрыть настройки, как закрывает игрок: «Готово» в прежних, «Назад» в новых.
const zakrytNastr = async p => { if (await novyj(p)) { await nazhat(p, [NS + ' [data-k="nazad"]']); await p.waitForSelector(NS, { state: 'detached', timeout: 5000 }).catch(() => {}); await podPalcem(p, [MN + ' .igrat', GV + ' [data-k="glav"]']); } else { await p.click('#menu .gotovo').catch(() => {}); await p.waitForSelector('#menu .shtorka', { state: 'detached', timeout: 5000 }).catch(() => {}); } };
// «Играть» на главном или «Дальше» на итоге — та кнопка, что сейчас под пальцем.
const igraet = async p => { if (await novyj(p)) await nazhat(p, [IT + ' [data-k="glav"]', MN + ' .igrat', GV + ' [data-k="glav"]']).catch(() => {}); else await p.click('#menu [data-m="dalshe"]'); return p.waitForFunction(() => !document.querySelector('#menu.on') && window.__neon.S && !window.__neon.S.itog && window.__neon.S.t > 0.3, null, { timeout: 10000 }).then(() => true, () => false); };
// Вошёл, а строки нет: в прежних настройках это ошибка; в новых — ошибка, как только строка есть в коде игры, а пока её там нет — находка.
const bezStroki = st => st.nov && !st.est && !V_KODE; const nahodka = t => { if (!nahodki.has(t)) console.log('  НАХОДКА  ' + t); nahodki.add(t); }, NET_STROKI = 'в новых «Настройках» нет строки «Таблица игроков»: ekran_nastrojki.js и nastrojki_igry.js её не знают (в прежних — main.js, dengiStroki → GC.stroki), открыть таблицу Apple из игры нельзя';

// Судья отправки: ровно ozhid вызовов otpravit, все с таблицей из neon.json; последний — с числом n.
const sudOtpr = (zovy, ozhid, n) => { const z = [], o = zovy.filter(q => q.m === 'otpravit');
  if (o.length !== ozhid) z.push(`otpravit зван ${o.length} раз, а надо ${ozhid}`);
  if (o.some(q => !q.a || q.a.tablica !== TABL)) z.push('таблица не из neon.json: ' + o.map(q => q.a && q.a.tablica).join(','));
  if (ozhid && o.length && o[o.length - 1].a.ochki !== n) z.push(`ochki ${o[o.length - 1].a.ochki}, а на карте ★ ${n}`);
  for (let i = 1; i < o.length; i++) if (o[i].a.ochki <= o[i - 1].a.ochki) z.push(`повтор без роста: ${o[i - 1].a.ochki} → ${o[i].a.ochki}`);
  return z; };
// Судья строки: строка есть тогда и только тогда, когда игрок вошёл.
const sudStroka = (voshel, st) => { const z = []; if (voshel && !st.est) z.push('вошёл, а строки нет'); if (!voshel && st.est) z.push(`строка «${st.t}» без входа`); return z; };
const pasp = {};

console.log('а) браузер без Capacitor');
{ const p = await otkryt({ blok: B4, zv: ZV3 }); const s = await chitat(p), st = await nastr(p); const z = sudStroka(false, st);
  nado(!s.cap && !z.length && !p.osh.length, `браузер: игра открылась (★ ${s.zv}), строки «Таблица игроков» нет, ошибок нет${z.concat(p.osh).length ? ' — ' + z.concat(p.osh).join(', ') : ''}`); await p.zakryt(); }

console.log('б) приложение, vojti → {voshel: false}');
{ const p = await otkryt({ gc: 'net', blok: B4, zv: ZV3 }); const s = await chitat(p), st = await nastr(p); const z = sudStroka(false, st).concat(sudOtpr(s.zovy, 0));
  nado(s.zovy.some(q => q.m === 'vojti') && !z.length, `не вошёл: vojti зван, строки нет, otpravit не зван${z.length ? ' — ' + z.join(', ') : ''}`); await p.zakryt(); }

console.log('в) вошёл, у игрока звёзды');
let ZOVY_V = null;
{ const p = await otkryt({ gc: 'da', blok: B4, zv: ZV3 }); await p.waitForTimeout(800); const s = await chitat(p); ZOVY_V = s.zovy; const z = sudOtpr(s.zovy, 1, s.zv);
  nado(s.zv > 0 && !z.length && s.pam === String(s.zv), `на карте ★ ${s.zv}: otpravit один раз ${JSON.stringify(otpr(s)[0] && otpr(s)[0].a)}, neon_gc_zvezdy = ${s.pam}${z.length ? ' — ' + z.join(', ') : ''}`);
  nado(s.klyuchi === 'sv_neon_gc_zvezdy', `память копии — с приставкой sv_: в телефоне лежит ключ ${s.klyuchi}`);
  if (await novyj(p)) { nado(s.vidno > 0, `на новом экране игрок видит взятые бои: ${s.vidno}`); if (s.vidno !== s.zv) nahodka(`игрок видит на экране «${s.vidno}» (взятые бои), а в таблицу Apple уходит ${s.zv} — сумма звёзд, которых на новых экранах нет: main.js, gcZv при выключенной sv_odna_zvezda`); }
  pasp.zv = s.zv; pasp.vojti = s.zovy.filter(q => q.m === 'vojti').length;
  await perezagr(p); await p.waitForTimeout(800); const s2 = await chitat(p); const z2 = sudOtpr(s2.zovy, 1, s.zv);
  nado(!z2.length && s2.zv === s.zv, `перезагрузка, карта снова (★ ${s2.zv}): второго вызова нет${z2.length ? ' — ' + z2.join(', ') : ''}`);
  await nastr(p); await zakrytNastr(p); await p.waitForTimeout(800);
  const s3 = await chitat(p); nado(!sudOtpr(s3.zovy, 1, s.zv).length, `настройки → карта (menu('dom') ещё раз): второго вызова нет (${otpr(s3).length})`);
  await p.evaluate(() => { const z = JSON.parse(localStorage.getItem('neon_zv_urovni')); z['4.1'] = 3; z['4.2'] = 3; localStorage.setItem('neon_zv_urovni', JSON.stringify(z)); localStorage.setItem('neon_blok', JSON.stringify({ blok: 4, uroven: 2, proigr: 0, vBloke: 0, boss: 0 })); });
  await perezagr(p); await p.waitForTimeout(800); const s4 = await chitat(p); const z4 = sudOtpr(s4.zovy, 2, s4.zv);
  nado(s4.zv > s.zv && !z4.length && s4.pam === String(s4.zv), `звёзд больше (★ ${s.zv} → ★ ${s4.zv}): новый вызов с ${otpr(s4).slice(-1).map(q => q.a.ochki)}, neon_gc_zvezdy = ${s4.pam}${z4.length ? ' — ' + z4.join(', ') : ''}`);
  pasp.zv2 = s4.zv;
  const vo = s4.zovy.filter(q => q.m === 'vojti').length; nado(vo === 3, `vojti — один раз на запуск: 3 открытия страницы, ${vo} вызова`);
  nado(!p.osh.length, `ошибок нет${p.osh.length ? ': ' + p.osh.join(' | ') : ''}`); await p.zakryt(); }

console.log('г) otpravit падает');
{ const p = await otkryt({ gc: 'da', otpr: 'pada', blok: B4, zv: ZV3 }); await p.waitForTimeout(800); const s = await chitat(p); const da = await igraet(p);
  const n1 = otpr(s).length; /* копия открывает дом при запуске не один раз: упавшую отправку каждое открытие дома пробует снова — это и есть «отправим в следующий раз» */
  nado(n1 >= 1 && otpr(s).every(q => q.a.ochki === s.zv) && s.pam === null && da, `отправка упала (попыток ${n1}, все с ★ ${s.zv}): neon_gc_zvezdy не записан (${s.pam}), «Играть» начинает партию (${da})`);
  await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 0.4, null, { timeout: 15000 }).catch(() => {}); await p.evaluate(() => window.__neon.konec(1, 3));
  await p.waitForSelector(`#menu.on.itog [data-m="dalshe"], ${IT} [data-k="glav"]`, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1200); const vtor = await igraet(p);
  const vo = (await chitat(p)).zovy.filter(q => q.m === 'vojti').length; nado(vtor && vo === 1, `победа → «Дальше» → вторая партия идёт (${vtor}), в Game Center заново не входит: vojti за запуск ${vo} раз`);
  await perezagr(p); await p.waitForTimeout(800); const s2 = await chitat(p);
  nado(otpr(s2).length > n1 && otpr(s2).slice(-1)[0].a.ochki === s2.zv && s2.pam === null, `следующее открытие карты — новая попытка (было ${n1}, стало ${otpr(s2).length}, ochki ${otpr(s2).slice(-1).map(q => q.a.ochki)})`);
  nado(!p.osh.length, `ошибок нет${p.osh.length ? ': ' + p.osh.join(' | ') : ''}`); await p.zakryt(); }

console.log('д) настройки: строка «Таблица игроков»');
for (const [yaz, w, h, dsf, kadr, pok, slovo] of [['ru', 402, 874, 2, 'svob_gamecenter_nastr.png', '', 'Таблица игроков'], ['ru', 375, 667, 1, '', 'pada', 'Таблица игроков'], ['en', 375, 667, 1, '', '', 'Leaderboard']]) {
  const p = await otkryt({ gc: 'da', pok, blok: B4, zv: ZV3, yazyk: yaz, w, h, dsf }); const st = await nastr(p); if (kadr) await p.screenshot({ path: OUT + kadr });
  if (bezStroki(st)) { nahodka(NET_STROKI); await zakrytNastr(p); const da = await igraet(p); nado(da && !p.osh.length, `${yaz} ${w}×${h}: новые «Настройки» открылись и закрылись, «Играть» → партия идёт (${da}); строки нет в самой игре — см. находку`); await p.zakryt(); continue; }
  nado(st.est && st.t === slovo && st.h >= 44 && st.vOkne, `${yaz} ${w}×${h}: строка «${st.t}», высота ${Math.round(st.h)} pt, целиком в окне ${st.vOkne}${kadr ? ' → out/' + kadr : ''}`);
  if (st.est) { await p.click(st.nov ? NS + ' [data-stroka="gc"]' : '#menu [data-m="tablica"]'); await p.waitForTimeout(500); }
  const s = await chitat(p), pk = s.zovy.filter(q => q.m === 'pokazat');
  nado(pk.length === 1 && pk[0].a && pk[0].a.tablica === TABL, `касание зовёт pokazat({tablica: ${pk[0] && pk[0].a && pk[0].a.tablica}})${pok ? ' (pokazat падает)' : ''}`);
  if (pok) { const ost = await p.evaluate(s => !!document.querySelector(s), st.nov ? NS + ' [data-k="yazyk"]' : '#menu [data-m="yazyk"]'); await zakrytNastr(p); await p.waitForTimeout(600); const da = await igraet(p);
    nado(ost && da && !p.osh.length, `pokazat упал: настройки на месте, «Готово» → «Играть» → партия идёт, ошибок нет${p.osh.length ? ': ' + p.osh.join(' | ') : ''}`); }
  if (yaz === 'en') pasp.en = st.t; await p.zakryt(); }

console.log('е) vojti падает или молчит');
for (const gc of ['pada', 'molchit']) {
  const p = await otkryt({ gc, blok: B4, zv: ZV3 }); if (gc === 'molchit') await p.waitForTimeout(3000); const st = await nastr(p); await zakrytNastr(p); await p.waitForTimeout(600); const da = await igraet(p), s = await chitat(p);
  nado(da && !st.est && !otpr(s).length && !p.osh.length, `vojti ${gc === 'pada' ? 'бросил исключение' : 'молчит 3 с'}: игра открылась, первая партия стартовала (${da}), строки нет, otpravit не зван${p.osh.length ? ' — ' + p.osh.join(' | ') : ''}`); await p.zakryt(); }

console.log('ж) neon.json → gamecenter.vkl: false');
{ const p = await otkryt({ gc: 'da', vykl: 1, blok: B4, zv: ZV3 }); await p.waitForTimeout(800); const s = await chitat(p), st = await nastr(p);
  nado(!s.zovy.length && !st.est, `vkl false: плагин не зван ни разу (${s.zovy.map(q => q.m).join(',') || 'пусто'}), строки нет`); await p.zakryt(); }

console.log('з) новый игрок, 0 звёзд');
{ const p = await otkryt({ gc: 'da' }); await p.waitForTimeout(800); const s = await chitat(p), st = await nastr(p);
  if (bezStroki(st)) nahodka(NET_STROKI); nado(s.zv === 0 && !s.vidno && s.zovy.some(q => q.m === 'vojti') && !otpr(s).length && (st.est || bezStroki(st)), `★ ${s.zv} на карте: вошёл, otpravit не зван, ${st.est ? 'строка есть' : 'строки нет в самой игре — см. находку'}`); pasp.nol = s.zv; await p.zakryt(); }

console.log('к) ?imena=nabor: имя из набора на экране «С кем играть» (ekran_s_kem.js, druzya.js)');
{ const VRED = '<b>ПЛОХОЕ СЛОВО</b>', DRUZYA = [{ id: 'vrag1', imya: VRED }, { id: 'drug2', im: 777, imya: 'Борис' }], I = D.imena, izN = t => { const m = /^(\S+) (\S+) (\d+)$/.exec(t || ''); return !!m && I.pervoe.includes(m[1]) && I.vtoroe.includes(m[2]) && +m[3] >= I.chislo_ot && +m[3] <= I.chislo_do; };
  // Путь игрока: главный → «Вдвоём» → имя друга → «С кем играть»; по дороге копим все слова, что были на экране.
  const okno = async (q, kadr) => { const p = await otkryt({ blok: B4, zv: ZV3, ls: { neon_druzya: DRUZYA }, q: '&svyaz=vkladki' + q, w: 402, h: 874, dsf: kadr ? 2 : 1 }), slova = [], ekran = async () => { slova.push(await p.evaluate(() => document.body.innerText)); };
    if (await p.$(MN)) { await nazhat(p, [SET]); await p.waitForTimeout(600); await ekran(); } await vdvoem(p); await p.waitForTimeout(600); await ekran(); await nazhat(p, [EK + ' [data-k="imya"]']); await p.waitForSelector(SK + ' .mim', { timeout: 10000 }); await p.waitForTimeout(600); await ekran(); if (kadr) await p.screenshot({ path: OUT + kadr });
    // pole — всё, куда можно набрать буквы; fokus — где стоит курсор; ekr — какой экран открыт
    const chit = () => p.evaluate(SK => { const k = document.querySelector(SK), e = k && k.querySelector('.mim'); if (!e) return { tag: 'нет', t: '', imena: [], ekr: '' }; const f = document.activeElement; return { tag: e.tagName, t: (e.value ?? e.innerText).trim().replace(/^Моё имя:\s*/, ''), slovo: /^Моё имя:/.test((e.value ?? e.innerText).trim()), pole: k.querySelectorAll('input, textarea, [contenteditable]').length, fokus: /^(INPUT|TEXTAREA)$/.test(f.tagName) || f.isContentEditable, h: Math.round(e.getBoundingClientRect().height), imena: [...k.querySelectorAll('.dr[data-k="drug"] b')].map(q => q.innerText.trim()), ekr: window.__onlajn.LB.sost().ekr, okon: document.querySelectorAll('.dv:not([hidden])').length }; }, SK); return { p, chit, slova }; };
  const kosnut = async p => { await p.click(SK + ' .mim'); await p.waitForTimeout(400); };
  // Судья приложения: имя — текст из набора, букв набрать негде, чужих слов не видно; касание имени (r2) ничего не открыло и не сменило.
  const sud = (r, slova, r2) => { const z = []; if (/^(INPUT|TEXTAREA)$/.test(r.tag) || r.pole) z.push(`есть поле для букв (${r.tag}, полей ${r.pole})`); if (!r.slovo || !izN(r.t)) z.push(`своё имя «${r.t}» не из набора`); if (r.imena.length !== DRUZYA.length || !r.imena.every(izN)) z.push('друзья не из набора: ' + r.imena.join(', ')); if (slova.some(t => /ПЛОХОЕ|Борис/i.test(t))) z.push('чужой текст на экране'); if (r2 && (r2.fokus || r2.pole)) z.push('касание имени просит буквы'); if (r2 && (r2.ekr !== r.ekr || r2.okon !== r.okon || r2.t !== r.t)) z.push(`касание имени что-то открыло или сменило: ${r.ekr} «${r.t}» → ${r2.ekr} «${r2.t}»`); return z; };
  const { p, chit, slova } = await okno('&imena=nabor', 'svob_imena_druzya.png'), r = await chit(); await kosnut(p); const r2 = await chit(), z = sud(r, slova, r2);
  nado(!z.length && !p.osh.length, `приложение (?imena=nabor): «Моё имя: ${r.t}» — текст (${r.tag}), касание ничего не открыло и букв не просит, друзья с текстом ${VRED} и «Борис» показаны как «${r.imena.join('», «')}» → out/svob_imena_druzya.png${z.concat(p.osh).length ? ' — ' + z.concat(p.osh).join(', ') : ''}`); pasp.imya = r.t; await p.zakryt();
  const b2 = await okno('', ''), rb = await b2.chit(); await kosnut(b2.p); const rk = await b2.chit(), zb = sud(rb, b2.slova, rk);
  await b2.p.keyboard.type('Соня'); await b2.p.evaluate(() => document.activeElement.blur()); await b2.p.waitForTimeout(400); const rs = await b2.chit(), pam = await b2.p.evaluate(() => window.__onlajn.DR.ya().imya);
  nado(rb.tag === 'INPUT' && rk.fokus && rs.t === 'Соня' && pam === 'Соня', `браузер: поле имени (${rb.tag}), касание ставит курсор (${rk.fokus}), набрал «Соня» — на экране «${rs.t}», в игре «${pam}»`);
  nado(rb.imena.some(t => /ПЛОХОЕ СЛОВО/.test(t)) && rb.imena.includes('Борис') && ['поле для букв', 'не из набора', 'чужой текст', 'просит буквы'].every(t => zb.some(q => q.includes(t))), `браузер: друзья под своими именами («${rb.imena.join('», «')}»); самопроверка: судья приложения этот экран бракует (${zb.length} причин: ${zb.join('; ')})`); await b2.p.zakryt(); }

console.log('и) самопроверка судей');
{ const odin = ZOVY_V || [], dvazhdy = odin.concat(odin.filter(q => q.m === 'otpravit')), n = pasp.zv;
  const a = sudOtpr(odin, 1, n), bz = sudOtpr(dvazhdy, 1, n), drugoe = sudOtpr(odin.map(q => q.m === 'otpravit' ? { ...q, a: { ...q.a, ochki: n + 1 } } : q), 1, n), bezVhoda = sudStroka(false, { est: true, t: 'Таблица игроков' });
  nado(!a.length && bz.length > 0 && drugoe.length > 0 && bezVhoda.length > 0, `судьи бракуют: otpravit дважды с одним числом (${bz.join('; ')}), не то число (${drugoe.join('; ')}), строка без входа (${bezVhoda.join('; ')})`); }

nado(!oshibki.length, `ошибок скрипта на страницах нет${oshibki.length ? ': ' + [...new Set(oshibki)].join(' | ') : ''}`);
await b.close();
console.log(`ПАСПОРТ: заказано замеров ${zamerov} (браузер, не вошёл, вошёл ★ ${pasp.zv} → ★ ${pasp.zv2} с перезагрузками, otpravit падает, строка ru/en и pokazat, vojti падает/молчит, vkl false, новичок ★ ${pasp.nol}, имя, самопроверка), вышло ${zamerov - plokho.length} ok; таблица ${TABL}; en «${pasp.en || 'строки нет'}»; имя из набора «${pasp.imya}»; находок ${nahodki.size}`);
if (plokho.length) { console.log('ПРОВАЛ: ' + plokho.length); process.exit(1); }
for (const t of nahodki) console.log('НАХОДКА: ' + t);
console.log('test_svob_gamecenter: ok');
