// test_svob_ssylki_set: ссылки другу, «Нет связи» и «Настройки рекламы» в приложении «Свободный выстрел» (АРИЗ design/obertka/ariz_ssylki_set.md).
// 1) Без браузера: ssylki.js → osnova на адресах сайта, пробы /pr/7/, приложения (window.Capacitor) и схемы capacitor: без плагина; ссылка
//    «Побей моё время» туда и обратно (pobejAdres, pobejImya); perenos.js → ssylka; храповик по исходникам копии: location.origin живёт только в ssylki.js и sw.js.
// 2) В браузере. Приложение — поддельный window.Capacitor с Plugins.AdMob; ответ neon.json подменён (ssylki.veb = адрес-метка, файл не трогаем):
//    ссылки «Позвать», «Добавить друга», «Побей моё время» начинаются с метки — адрес взят из данных; без Capacitor — с адреса страницы.
//    По ссылке ?pobej=…<текст> приложение показывает имя из набора по числу im или слово «Друг», чужой текст не выходит; браузер — текст, как раньше.
//    «Вдвоём» без сети: экран открыт, под именем строка «нет интернета» ru/en, главная кнопка заперта; с сетью строки нет.
//    Строка «Настройки рекламы»: браузер — нет; приложение без памяти — нет; с памятью sv_neon_rekl_nastr — есть, касание зовёт окно Google один раз;
//    окно упало — плашка, кнопка снова живая.
// Новый экран настроек (.dv.ns, body.glvk): строк ровно восемь (описание, 11_nastrojki, таблица 3а; коммиты a879baa93 и 65c8b6e43), строки рекламы среди них нет, потому что в версии 3.5 нет самих роликов и покупок (описание, 00_perechen, «Чего в готовой игре НЕТ»).
//    Проверяем взамен: девять строк во всех трёх случаях, рекламы нет и на итоге поражения, Google за всё это время не спрошен, память о согласии цела. Вернётся ролик на итог — тест покраснеет и потребует строку.
// Самопроверка: судьи бракуют старую osnova (адрес страницы в приложении), osnova «всегда сайт» (ломает пробы), исходник с location.origin,
// чужой текст в приложении, плашку с сетью и строку в браузере. Кадры: out/svob_net_svyazi.png, out/svob_rekl_nastr.png (402×874, ×2).
// Запуск: node proby/neon/svobodno/test_svob_ssylki_set.mjs [адрес /neon/svobodno/]; без адреса — только часть 1. PW — путь к playwright, CHROME — свой браузер.
import { readFileSync, readdirSync } from 'node:fs';
const TUT = new URL('./', import.meta.url), chit = f => readFileSync(new URL(f, TUT), 'utf8');
const D = JSON.parse(chit('neon.json')), EN = JSON.parse(chit('en.json'));
const SS = await import('./ssylki.js'), IM = await import('./imena.js');
const VEB = D.ssylki && D.ssylki.veb, METKA = 'https://metka.example/igra/';
const EKR = JSON.parse(chit('ekran_dvoih.json')), VNET_RU = EKR.ru.net_inet, VNET_EN = EKR.en.net_inet; // строка «нет интернета» на экране «Вдвоём»
const NET_RU = D.tekst.vdvoem.net_svyazi, NET_EN = EN.tekst.vdvoem.net_svyazi, STR_RU = D.tekst.dengi.rekl_nastr, STR_EN = EN.tekst.dengi.rekl_nastr, DRUG = D.tekst.vdvoem.drug;
const plokho = [], oshibki = []; let zamerov = 0;
const nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const okno = (href, cap) => { const u = new URL(href); return { location: { origin: u.protocol === 'capacitor:' ? 'capacitor://localhost' : u.origin, pathname: u.pathname, protocol: u.protocol }, ...(cap ? { Capacitor: {} } : {}), addEventListener() {} }; };

// Судья основы: fn(S, w) — как osnova. Адрес страницы в вебе (сайт, проба, свой сервер) остаётся собой; в приложении — S.veb; без данных — адрес страницы.
const SLUCHAI = [
  ['сайт', 'https://fishert2812.github.io/strategy-2d/neon/svobodno/?v=abc', 0, 'https://fishert2812.github.io/strategy-2d/neon/svobodno/'],
  ['проба /pr/7/', 'https://fishert2812.github.io/strategy-2d/pr/7/neon/svobodno/', 0, 'https://fishert2812.github.io/strategy-2d/pr/7/neon/svobodno/'],
  ['свой сервер', 'http://127.0.0.1:8765/neon/svobodno/', 0, 'http://127.0.0.1:8765/neon/svobodno/'],
  ['приложение (Capacitor)', 'capacitor://localhost/', 1, METKA],
  ['приложение, index.html', 'capacitor://localhost/index.html?drug=12345', 1, METKA],
  ['схема capacitor: без плагина', 'capacitor://localhost/', 0, METKA],
  ['Capacitor на http (проба в браузере)', 'http://127.0.0.1:8765/neon/svobodno/', 1, METKA]];
const sudOsnova = fn => { const z = []; for (const [imya, href, cap, nuzhno] of SLUCHAI) { const r = fn({ veb: METKA }, okno(href, cap)); if (r !== nuzhno) z.push(`${imya}: «${r}», а надо «${nuzhno}»`); }
  const bez = fn(undefined, okno('capacitor://localhost/', 1)); if (bez !== 'capacitor://localhost/') z.push(`нет раздела ssylki: «${bez}»`); return z; };
// Судья исходника: адрес страницы для ссылки собирают только ворота.
const sudIshodnik = (imya, tekst) => /location\.(origin|host\b|hostname \+|href \+)/.test(tekst) ? [`${imya}: адрес собран из location мимо ssylki.js`] : [];
// Судья имени из ссылки: в приложении на экране нет чужого текста, есть имя из набора (im годное) или слово игры; в браузере — текст.
const sudImya = (app, im, chuzhoe, vidno) => { const z = []; if (app && vidno.includes(chuzhoe)) z.push(`чужой текст «${chuzhoe}» на экране приложения`);
  if (app && im != null && !vidno.includes(IM.imya(D.imena, im))) z.push(`нет имени по числу ${im} («${IM.imya(D.imena, im)}»): «${vidno}»`);
  if (app && im == null && !vidno.includes(DRUG)) z.push(`без числа нет слова «${DRUG}»: «${vidno}»`); if (!app && !vidno.includes(chuzhoe)) z.push(`в браузере имя из ссылки пропало: «${vidno}»`); return z; };
const sudPlashka = (bezSeti, r, tekst) => { const z = []; if (!r.okno) z.push('окно «Вдвоём» не открылось'); if (bezSeti && !r.zaperta) z.push('без сети главная кнопка берёт касания'); if (bezSeti && r.pl !== tekst) z.push(`без сети плашка «${r.pl}», а надо «${tekst}»`); if (!bezSeti && r.pl) z.push(`с сетью плашка «${r.pl}»`); return z; };
const sudStroka = (app, pamyat, st) => { const z = []; if (!app && st.est) z.push(`строка «${st.t}» в браузере`); if (app && pamyat && !st.est) z.push('память есть, а строки нет'); if (app && !pamyat && st.est) z.push(`строка «${st.t}» без памяти`); return z; };

console.log('1) без браузера');
{ const z = sudOsnova(SS.osnova); nado(!z.length, `osnova: ${SLUCHAI.length} адресов и данные без ssylki${z.length ? ' — ' + z.join('; ') : ''}`);
  nado(/^https:\/\/[^?#]+\/neon\/svobodno\/$/.test(VEB || ''), `neon.json → ssylki.veb = «${VEB}»: https, кончается на /neon/svobodno/, без вопроса`);
  const Q = s => new URLSearchParams(s), ya = { imya: 'Синий Кит 42', im: 7 }, u = { blok: 3, uroven: 2 };
  const a = SS.pobejAdres({ veb: METKA }, u, 41, ya, okno('capacitor://localhost/', 1)), b = SS.pobejAdres({ veb: METKA }, u, 41, { imya: 'Рома' }, okno('https://x.example/pr/7/neon/svobodno/', 0));
  nado(a === METKA + '?pobej=3.2.41.' + encodeURIComponent('Синий Кит 42') + '&im=7' && b === 'https://x.example/pr/7/neon/svobodno/?pobej=3.2.41.' + encodeURIComponent('Рома'), `pobejAdres: приложение «${a}», проба без числа «${b}»`);
  const m = /^(\d+)\.(\d)\.(\d+)\.(.+)$/.exec(new URL(a).searchParams.get('pobej')); nado(!!m && m[4] === 'Синий Кит 42' && new URL(a).searchParams.get('im') === '7', 'ссылка читается обратно прежним разбором main.js: уровень, время, имя текстом, число отдельно');
  const P = (q, t) => SS.pobejImya(D, Q(q), t, DRUG), zlo = 'ZLODEJ';
  const r = [P('imena=nabor&im=7', zlo), P('imena=nabor', zlo), P('imena=nabor&im=-1', zlo), P('imena=nabor&im=99999999999', zlo), P('imena=nabor&im=7abc', zlo), P('im=7', zlo)];
  nado(r[0] === IM.imya(D.imena, 7) && r.slice(1, 5).every(x => x === DRUG) && r[5] === zlo, `pobejImya: приложение с числом «${r[0]}», без числа и с негодным числом «${r.slice(1, 5).join('», «')}», браузер «${r[5]}»`);
  const z1 = sudImya(true, 7, zlo, r[0]).concat(sudImya(true, null, zlo, r[1]), sudImya(false, 7, zlo, r[5])); nado(!z1.length, `судья имени на трёх ответах: чисто${z1.length ? ' — ' + z1.join('; ') : ''}`);
  // perenos.js целиком в node: память и окно подставные
  const byl = { w: globalThis.window, l: globalThis.localStorage, loc: globalThis.location }; let kop = '', kopBr = '';
  try { const mem = {}; globalThis.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
    const PE = await import('./perenos.js'); for (const [cap, href] of [[1, 'capacitor://localhost/'], [0, 'https://x.example/pr/7/neon/svobodno/']]) { globalThis.window = okno(href, cap); globalThis.location = globalThis.window.location;
      const s = PE.sozdat({ D: { ...D, ssylki: { veb: METKA } }, vkl: () => true }).ssylka(); if (cap) kop = s; else kopBr = s; }
  } catch (e) { kop = 'ошибка: ' + e.message; } finally { globalThis.window = byl.w; globalThis.localStorage = byl.l; globalThis.location = byl.loc; }
  nado(/^https:\/\/metka\.example\/igra\/\?perenos=1#perenos=1\./.test(kop) && kopBr.startsWith('https://x.example/pr/7/neon/svobodno/?perenos=1#perenos=1.'), `perenos.js → ssylka: приложение «${kop.slice(0, 50)}», проба «${kopBr.slice(0, 60)}»`);
  const fajly = readdirSync(TUT).filter(f => /\.js$/.test(f) && !/^test_/.test(f) && f !== 'ssylki.js' && f !== 'sw.js'), z2 = fajly.flatMap(f => sudIshodnik(f, chit(f)));
  nado(fajly.length > 50 && !z2.length, `храповик: в ${fajly.length} файлах копии адрес из location не собирают${z2.length ? ' — ' + z2.join('; ') : ''}`);
  const mj = chit('main.js'), zovy = ['SS.pobejAdres(D.ssylki', 'SS.pobejImya(D, Q', 'u: SS.osnova(D.ssylki)', 'DN.strokiReklamy(TX(\'dengi.rekl_nastr\'))', 'DN.nastrKasanie(b'].filter(s => !mj.includes(s));
  nado(!zovy.length, `main.js зовёт ворота: ссылка и имя «Побей моё время», «Поделиться» вызовом дня, строка и касание рекламы${zovy.length ? ' — нет: ' + zovy.join(', ') : ''}`);
  nado(STR_RU && STR_EN && STR_RU !== STR_EN, `тексты строки: «${STR_RU}» / «${STR_EN}»`);
  // самопроверка судей на сломанных примерах
  const staraya = (S, w) => `${w.location.origin}${w.location.pathname}`, vsegdaSajt = S => (S && S.veb) || '', bezPlagina = (S, w) => (w.Capacitor && S && S.veb ? S.veb : staraya(S, w));
  const s1 = sudOsnova(staraya), s2 = sudOsnova(vsegdaSajt), s3 = sudOsnova(bezPlagina), s4 = sudIshodnik('primer.js', 'const ssylka = () => `${location.origin}${location.pathname}?drug=${kod}`;'), s5 = sudIshodnik('primer.js', 'fetch(location.pathname, { cache: \'reload\' }); location.reload();');
  nado(s1.length >= 4 && s2.length >= 3 && s3.length === 1 && s4.length === 1 && !s5.length, `самопроверка: старая osnova — ${s1.length} промахов («${s1[0]}»), «всегда сайт» — ${s2.length} («${s2[0]}»), без второй приметы — ${s3.length}; исходник с location.origin пойман, перезагрузка по location.pathname не тронута`);
  const s6 = sudImya(true, 7, zlo, zlo + ' 0:42'), s7 = sudImya(true, null, zlo, ''), s8 = sudImya(false, 7, zlo, 'Друг');
  nado(s6.length && s7.length && s8.length, `самопроверка: судья имени бракует чужой текст в приложении («${s6[0]}»), пустое имя, пропавший текст в браузере`); }

const ADRES = process.argv[2];
if (ADRES) {
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = ADRES + '?seed=5&test=1', OUT = new URL('../../../out/', import.meta.url).pathname;
const b = await (await import('../rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const B4 = { blok: 4, uroven: 0, proigr: 0, vBloke: 0, boss: 0 };
// Окно игры. o: { app: 1 — поддельный Capacitor с AdMob, pam: '1' — память neon_rekl_nastr (копия кладёт её под sv_), forma: 'pada', metka: 1 — подмена ssylki.veb,
// yazyk, q — хвост адреса, bezKarty — не ждать главный экран, dsf }
async function otkryt(o) {
  const ctx = await b.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: o.dsf || 1, hasTouch: NOV, serviceWorkers: 'block' /* иначе neon.json идёт через sw.js, и Playwright 1.56 (он в CI) подмену не видит */ }), p = await ctx.newPage(); p.osh = []; p.ctx = ctx;
  p.on('pageerror', e => { p.osh.push(e.message); oshibki.push(e.message); });
  if (o.metka) await ctx.route(/\/svobodno\/neon\.json/, async r => { const resp = await r.fetch(), j = await resp.json(); j.ssylki.veb = 'https://metka.example/igra/'; await r.fulfill({ response: resp, json: j }); });
  await p.addInitScript(o => {
    if (!sessionStorage.getItem('ss')) { sessionStorage.setItem('ss', 1); localStorage.setItem('neon_blok', JSON.stringify(o.blok)); if (o.pam) localStorage.setItem('neon_rekl_nastr', o.pam); if (o.yazyk) localStorage.setItem('neon_yazyk', JSON.stringify(o.yazyk)); }
    window.__del = []; navigator.share = async q => { window.__del.push(q); }; // окно «Поделиться»: что игра отдала бы другу
    if (!o.app) return;
    const Z = window.__rk = [], zap = m => Z.push(m); let okno = false;
    window.Capacitor = { Plugins: { AdMob: {
      requestConsentInfo: async () => { zap('requestConsentInfo'); return { canRequestAds: true, isConsentFormAvailable: true, privacyOptionsRequirementStatus: okno ? 'NOT_REQUIRED' : 'REQUIRED' }; },
      showPrivacyOptionsForm: async () => { zap('showPrivacyOptionsForm'); await new Promise(r => setTimeout(r, 150)); if (o.forma === 'pada') throw new Error('форма не открылась'); okno = true; } } } };
  }, { blok: B4, ...o });
  await p.goto(URL0 + (o.q || '')); if (!o.bezKarty) await zhdatKartu(p).catch(async e => { nado(false, `карта не открылась: ${p.osh.join(' | ') || e.message.split('\n')[0]}`); await b.close(); console.log('ПРОВАЛ: ' + plokho.length); process.exit(1); });
  p.zakryt = () => ctx.close(); return p;
}
const zhdatKartu = async p => { await p.waitForFunction(() => window.__neon && window.__onlajn && document.querySelector('#menu.on [data-m="dalshe"], #menu.on [data-m="lyubaya"]'), null, { timeout: 20000 }); await p.waitForTimeout(800); };
const plashkaT = p => p.evaluate(() => { const e = document.querySelector('#mgplashka.on'); return e ? e.textContent : ''; });
const { vdvoem: otkrVdv } = await import('./most_ruka.mjs'); // «Вдвоём» настоящим касанием: и с нового главного экрана, и с прежнего дома
const vdvoem = async (p, bezSeti) => { if (bezSeti) { await p.waitForSelector('#menu canvas', { timeout: 15000 }).catch(() => {}); await p.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {}); await p.waitForTimeout(1200); /* экран «Вдвоём» берёт тексты через 1,5 с после запуска; карта-галактика догружается лениво: в тесте service worker выключен, и без сети её взять негде */ await p.ctx.setOffline(true); } await otkrVdv(p); await p.waitForTimeout(500);
  return p.evaluate(() => ({ pl: (t => 'B6' === (window.__onlajn.LB.sost().vid || {}).s ? t : '')((document.querySelector('.dv:not(.gv):not([hidden]) .im span') || {}).textContent || ''), okno: !!document.querySelector('.dv:not(.gv):not(.sk):not([hidden]) [data-k="glav"]'), zaperta: !!document.querySelector('.dv:not(.gv):not([hidden]) [data-k="glav"]:disabled'), onLine: navigator.onLine })); };
// «Отправить ссылку» на экране «Вдвоём» (dvoih.js) → окно «Поделиться» телефона
const soSsylkoj = async p => { await p.click('.dv:not(.gv):not(.sk):not([hidden]) [data-k="glav"]'); await p.waitForFunction(() => window.__del.length && window.__onlajn.ssylka, null, { timeout: 15000 }); return p.evaluate(() => window.__onlajn.ssylka || ''); };
async function nastr(p) { await p.click('#menu [data-m="nastr"]'); await p.waitForSelector('#menu [data-m="yazyk"]', { timeout: 10000 }); await p.waitForTimeout(500);
  return p.evaluate(() => { const e = document.querySelector('#menu [data-m="rekl_nastr"]'); if (!e) return { est: false, t: '' }; const q = e.getBoundingClientRect();
    return { est: true, t: e.innerText.split('\n')[0].trim(), h: q.height, vOkne: q.top >= -0.5 && q.left >= -0.5 && q.bottom <= innerHeight + 0.5 && q.right <= innerWidth + 0.5 }; }); }
// Новые настройки: по знаку с главного. Строки по порядку, все ли на экране или в списке, что листается, и что ещё можно нажать
const D_ = await import('./dom_ruka.mjs'), STROKI = 'zvuk,drozh,yazyk,yazyk,kak,napisat,perenos,konf,versiya,sbros';
const nastrN = async p => { await D_.zhat(p, await p.evaluate(() => !!document.querySelector('.mn:not([style*="display: none"]) .shest')) ? '.mn .shest' /* меню «вся сеть»: настройки за шестерёнкой */ : D_.GV + ' [data-k="nastrojki"]'); await D_.vidno(p, D_.NS + ' .sr'); await p.waitForTimeout(500); return p.evaluate(q => { const L = [...document.querySelectorAll(q + ' button[data-k]:not([data-k=nazad])')]; /* все дела экрана: клетки, язык, строки, служебное, сброс */ return { k: L.map(e => e.dataset.k).join(), t: document.querySelector(q).innerText, h: Math.min(...L.map(e => e.getBoundingClientRect().height)), pravo: Math.max(...L.map(e => e.getBoundingClientRect().right)) }; }, D_.NS); };
const sudNastr = (st, t) => { const z = []; if (st.k !== STROKI) z.push('строки ' + st.k); if (st.t.includes(t)) z.push(`строка «${t}» на экране`); if (!(st.h >= 44)) z.push('строка ниже 44'); if (st.pravo > 402) z.push('строка за краем'); return z; };
const NOV = await D_.novyj(b, ADRES);
const STR = ADRES.split('?')[0]; // адрес страницы без вопроса: с него ссылки в браузере
const pasp = {};

console.log('2) приложение: ссылки начинаются с адреса из данных');
{ const p = await otkryt({ app: 1, metka: 1 }); const dr = await p.evaluate(() => window.__onlajn.DR.ssylka()), r = await vdvoem(p, false), z = sudPlashka(false, r, VNET_RU);
  nado(dr.startsWith(METKA + '?drug_id=') && /&im=\d+/.test(dr), `«Добавить друга»: ${dr.slice(0, 70)}…`);
  nado(!z.length, `с сетью (navigator.onLine ${r.onLine}): окно «Вдвоём» открыто, плашки нет${z.length ? ' — ' + z.join(', ') : ''}`);
  const vOkne = await soSsylkoj(p);
  const del = await p.evaluate(() => window.__del[0] || {});
  nado(new RegExp('^' + METKA.replace(/[.]/g, '\\.') + '\\?drug=\\d{5}&z=\\d{12}(&b=\\d)?&i=[a-z0-9]+$').test(vOkne) && del.url === vOkne && String(del.text).includes(vOkne) && !/capacitor:|127\.0\.0\.1/.test(vOkne + del.text), `«Отправить ссылку» на «Вдвоём»: ссылка «${vOkne}», в письме другу «${del.text}»`);
  pasp.pozvat = vOkne; nado(!p.osh.length, `ошибок нет${p.osh.length ? ': ' + p.osh.join(' | ') : ''}`); await p.zakryt(); }
{ const p = await otkryt({ app: 1, metka: 1 }); await p.click(await p.evaluate(() => document.body.classList.contains('glvk') ? '.dv.gv:not([hidden]) [data-k="glav"], .mn:not(.zanyat):not([style*="display: none"]) .gl.igrat' : '#menu [data-m="dalshe"]')); /* «Играть»: на новом главном экране своя кнопка, она же зовёт прежнюю */ await p.waitForFunction(() => !document.querySelector('#menu.on') && window.__neon.S && !window.__neon.S.itog && window.__neon.S.t > 0.4, null, { timeout: 15000 });
  await p.evaluate(() => window.__neon.konec(1, 2)); const KNI = NOV ? D_.IT + ' button' : '#menu.itog button, #konec.on button'; await p.waitForSelector(KNI, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500);
  const r = await p.evaluate(q => ({ knopok: document.querySelectorAll(q).length, drugu: document.querySelectorAll('[data-m="pobej"]').length + [...document.querySelectorAll(q)].filter(e => /друг(у|ом)/i.test(e.textContent)).length }), KNI);
  nado(r.knopok > 0 && r.drugu === 0, `после победы кнопок ${r.knopok}, «Отправить уровень другу» нет (описание игры, 06_itog): ${r.drugu}`); await p.zakryt(); }

console.log('3) браузер: ссылки с адреса страницы, даже когда в данных есть ssylki.veb');
{ const p = await otkryt({ metka: 1, pam: '1' }); const cap = await p.evaluate(() => !!window.Capacitor), dr = await p.evaluate(() => window.__onlajn.DR.ssylka()); await vdvoem(p, false);
  const vOkne = await soSsylkoj(p);
  nado(!cap && dr.startsWith(STR + '?drug_id=') && vOkne.startsWith(STR + '?drug=') && !(dr + vOkne).includes('metka'), `браузер: «Добавить друга» ${dr.slice(0, 60)}…, «Позвать» ${vOkne}`); pasp.brauzer = vOkne; await p.zakryt(); }

console.log('4) ссылка «Побей моё время» с чужим текстом');
for (const [app, im, chto] of [[1, 5, 'приложение, число 5'], [1, null, 'приложение, числа нет'], [0, 5, 'браузер']]) {
  const p = await otkryt({ app, bezKarty: 1, q: '&pobej=1.1.42.ZLODEJ' + (im != null ? '&im=' + im : '') }); await p.waitForSelector('.pbj', { timeout: 20000 }).catch(() => {});
  const t = await p.evaluate(() => (document.querySelector('.pbj') || {}).textContent || ''), vse = await p.evaluate(() => document.body.innerText), z = sudImya(!!app, im, 'ZLODEJ', t).concat(app && vse.includes('ZLODEJ') ? ['чужой текст где-то на странице'] : []);
  nado(!!t && !z.length && !p.osh.length, `${chto}: на экране «${t}»${z.concat(p.osh).length ? ' — ' + z.concat(p.osh).join(', ') : ''}`); if (app && im != null) pasp.imya = t; await p.zakryt(); }

console.log('5) «Вдвоём» без сети');
let RV = null;
for (const [app, yaz, tekst, kadr] of [[1, 'ru', VNET_RU, 'svob_net_svyazi.png'], [0, 'en', VNET_EN, '']]) {
  const p = await otkryt({ app, yazyk: yaz, dsf: kadr ? 2 : 1 }); const r = await vdvoem(p, true); if (kadr) await p.screenshot({ path: OUT + kadr }); const z = sudPlashka(true, r, tekst); if (kadr) RV = r;
  nado(!z.length && !p.osh.length, `${app ? 'приложение' : 'браузер'}, ${yaz}, без сети (navigator.onLine ${r.onLine}): окно «Вдвоём» открыто (${r.okno}), плашка «${r.pl}»${kadr ? ' → out/' + kadr : ''}${z.concat(p.osh).length ? ' — ' + z.concat(p.osh).join(', ') : ''}`);
  if (yaz === 'en') pasp.enNet = r.pl; await p.zakryt(); }

console.log('6) строка «Настройки рекламы»');
if (NOV) { for (const [app, pam, yaz, t] of [[0, '1', 'ru', STR_RU], [1, '', 'ru', STR_RU], [1, '1', 'ru', STR_RU], [1, '1', 'en', STR_EN]]) { const im = `${app ? 'приложение' : 'браузер'} ${pam ? 'с памятью' : 'без памяти'}, ${yaz}`, p = await otkryt({ app, pam, yazyk: yaz, dsf: app && pam && yaz === 'ru' ? 2 : 1 }); await D_.glavnyj(p); const st = await nastrN(p), z = sudNastr(st, t); if (app && pam && yaz === 'ru') { await p.screenshot({ path: OUT + 'svob_rekl_nastr.png' }); const dr = await p.evaluate(() => window.__onlajn.DR.ssylka()); nado(dr.startsWith(VEB + '?drug_id='), `настоящие данные: ссылка из приложения начинается с ${VEB}`); }
    nado(!z.length, `${im}: в настройках девять строк, строки рекламы нет${z.length ? ' — ' + z.join(', ') : ''}`); if (!app) { await p.zakryt(); continue; }
    await D_.zhat(p, D_.NS + ' .nz'); await D_.glavnyj(p); await D_.zhat(p, D_.GL); const igra = await D_.vBoyu(p); let kn = []; for (let i = 0; i < 3; i++) { if (i) { await D_.zhat(p, D_.IT + ' .gl'); await D_.vBoyu(p); } await D_.konec(p, 2); await p.waitForTimeout(400); kn.push(await p.evaluate(() => [...document.querySelectorAll('button')].filter(e => { const r = e.getBoundingClientRect(), t = r.width && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return t && (t === e || e.contains(t)); }).map(e => e.dataset.k || e.dataset.m || e.id).sort().join())); }
    const rk = await p.evaluate(() => [window.__rk.slice(), localStorage.getItem('neon_rekl_nastr')]); nado(igra && kn.join('|') === 'domoj,eshche|domoj,eshche|domoj,drugoe,eshche' && !rk[0].length && rk[1] === (pam || null) && !p.osh.length, `${im}: три поражения подряд — ролика на итоге нет (${kn.join(' | ')}), Google не спрошен (${rk[0].join(',') || 'вызовов нет'}), память о согласии ${rk[1]}${p.osh.length ? ' — ' + p.osh.join(' | ') : ''}`); if (yaz === 'ru' && pam) pasp.put = 'рекламы в новых экранах нет'; await p.zakryt(); }
  const o = { k: STROKI, t: 'Звук', h: 54, pravo: 402 }; nado(!sudNastr(o, STR_RU).length && sudNastr({ ...o, k: STROKI + ',rekl_nastr', t: STR_RU }, STR_RU).length === 2 && sudNastr({ ...o, h: 30 }, STR_RU).length === 1, 'самопроверка: судья восьми строк бракует лишнюю строку, строку рекламы и низкую строку'); }
else {
{ const p = await otkryt({ pam: '1' }); const st = await nastr(p), z = sudStroka(false, '1', st); nado(!z.length, `браузер с памятью: строки нет${z.length ? ' — ' + z.join(', ') : ''}`); await p.zakryt(); }
{ const p = await otkryt({ app: 1 }); const zv = await p.evaluate(() => window.__rk.slice()), st = await nastr(p), z = sudStroka(true, '', st); nado(!z.length && !zv.length, `приложение без памяти: строки нет, Google при запуске не спрошен (${zv.join(',') || 'вызовов нет'})${z.length ? ' — ' + z.join(', ') : ''}`); await p.zakryt(); }
{ const p = await otkryt({ app: 1, pam: '1', dsf: 2 }); const kl = await p.evaluate(() => Object.keys(localStorage).filter(k => k.includes('rekl_nastr')).join(',')), dr = await p.evaluate(() => window.__onlajn.DR.ssylka()), st = await nastr(p), z = sudStroka(true, '1', st);
  await p.screenshot({ path: OUT + 'svob_rekl_nastr.png' });
  nado(dr.startsWith(VEB + '?drug_id='), `настоящие данные: ссылка из приложения начинается с ${VEB}`);
  nado(!z.length && st.t === STR_RU && st.h >= 44 && st.vOkne && kl.split(',').includes('sv_neon_rekl_nastr'), `приложение с памятью (ключ ${kl}): строка «${st.t}», высота ${Math.round(st.h)} pt, целиком в окне ${st.vOkne} → out/svob_rekl_nastr.png${z.length ? ' — ' + z.join(', ') : ''}`);
  if (st.est) { await p.click('#menu [data-m="rekl_nastr"]'); await p.waitForFunction(() => window.__rk.filter(q => q === 'requestConsentInfo').length >= 2, null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(200); }
  const zv = await p.evaluate(() => window.__rk.slice()), n = zv.filter(q => q === 'showPrivacyOptionsForm').length, pl = await plashkaT(p), pam = await p.evaluate(() => localStorage.getItem('neon_rekl_nastr'));
  nado(zv[0] === 'requestConsentInfo' && n === 1 && !pl && pam === null, `касание: ${zv.join(' → ')}; окно Google ${n} раз, плашки нет; Google ответил NOT_REQUIRED — память стёрта (${pam})`); pasp.put = zv.join('→');
  nado(!p.osh.length, `ошибок нет${p.osh.length ? ': ' + p.osh.join(' | ') : ''}`); await p.zakryt(); }
{ const p = await otkryt({ app: 1, pam: '1', forma: 'pada', yazyk: 'en' }); const st = await nastr(p); await p.click('#menu [data-m="rekl_nastr"]'); await p.waitForTimeout(60);
  const zanyat = await p.evaluate(() => { const e = document.querySelector('#menu [data-m="rekl_nastr"]'); return !!e && e.disabled; }); await p.waitForFunction(() => document.querySelector('#mgplashka.on'), null, { timeout: 8000 }).catch(() => {});
  const pl = await plashkaT(p), zhiv = await p.evaluate(() => { const e = document.querySelector('#menu [data-m="rekl_nastr"]'); return !!e && !e.disabled; });
  nado(st.t === STR_EN && zanyat && pl === NET_EN && zhiv && !p.osh.length, `en, окно Google падает: строка «${st.t}», пока ждём кнопка заперта (${zanyat}), плашка «${pl}», кнопка снова живая (${zhiv})`); await p.zakryt(); }
}

console.log('7) самопроверка судей экрана');
{ const r = RV || { okno: true, zaperta: true, pl: VNET_RU }, a = sudPlashka(true, { ...r, pl: '' }, VNET_RU), c = sudPlashka(false, r, VNET_RU), d = sudPlashka(true, { ...r, okno: false }, VNET_RU), e = sudStroka(false, '1', { est: true, t: STR_RU }), f = sudStroka(true, '', { est: true, t: STR_RU }), g = sudStroka(true, '1', { est: false });
  nado(a.length && c.length && d.length && e.length && f.length && g.length && !sudPlashka(true, r, VNET_RU).length, `судьи бракуют: нет плашки без сети («${a[0]}»), плашку с сетью, закрытое окно, строку в браузере («${e[0]}»), строку без памяти, нет строки при памяти; хорошее пропускают`); }
nado(!oshibki.length, `ошибок скрипта на страницах нет${oshibki.length ? ': ' + [...new Set(oshibki)].join(' | ') : ''}`);
await b.close();
console.log(`ПАСПОРТ экрана: «Позвать» из приложения «${pasp.pozvat}», из браузера «${pasp.brauzer}»; имя по ссылке «${pasp.imya}»; en без сети «${pasp.enNet}»; путь окна Google ${pasp.put}`);
}
console.log(`ПАСПОРТ: заказано замеров ${zamerov} (${ADRES ? 'обе части: ворота адреса, храповик, экран приложения и браузера' : 'только часть 1 без браузера'}), вышло ${zamerov - plokho.length} ok`);
if (plokho.length) { console.log('ПРОВАЛ: ' + plokho.length); process.exit(1); }
console.log('test_svob_ssylki_set: ok');
