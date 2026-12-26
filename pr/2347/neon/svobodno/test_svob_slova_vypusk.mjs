// Слова перед выпуском (АРИЗ design/vypusk_2612/ariz_slova.md; находки /mnt/project-files/neon/proverka_2512, раздел Г): три поломки слов, которые могут вернуться.
// 1) у каждого из первых пяти боёв своя строка над полем на двух языках, и «Как играть» повторяет её слово в слово (бой 5 после поражения учил вести палец);
// 2) заголовок окна настроек целый на узких iPhone («Конфиденциальн…» на 375–393); 3) в английской игре подписи для VoiceOver не русские (menyu/razmetka.js).
// Самопроверка: убранная строка боя 5, расхождение с «Как играть», заголовок прежнего размера и русская подпись в английской игре обязаны дать красное.
// PW=…/playwright/index.mjs node test_svob_slova_vypusk.mjs http://127.0.0.1:PORT/neon/svobodno/
import fs from 'node:fs';
const D = new URL('./', import.meta.url), chitat = f => JSON.parse(fs.readFileSync(new URL(f, D), 'utf8'));
let plokho = 0, vsego = 0; const ok = (t, v, q = '') => { vsego++; if (!v) plokho++; console.log(`  ${v ? 'ок ' : 'ПЛОХО'} ${t}${v || q === '' ? '' : ' — ' + JSON.stringify(q)}`); };

// 1. Строки первых пяти боёв: бой 1 — uzly.1.slovo, бои 2–5 — slova['1.N']; «Как играть» — neon.json → svob.uroki
export function porokiStrok(F, N) { const P = [], boj = { ru: n => n === 1 ? (F.uzly['1'] || {}).slovo : F.slova['1.' + n], en: n => n === 1 ? F.uzly_en['1'] : F.slova_en['1.' + n] };
  for (const y of ['ru', 'en']) for (let n = 1; n <= 5; n++) { const s = boj[y](n), u = ((N.svob.uroki || {})[y] || [])[n - 1];
    if (typeof s !== 'string' || s.trim().length < 8) P.push(`${y}: у боя ${n} нет своей строки`); else if (s !== u) P.push(`${y}: бой ${n} говорит «${s}», а «Как играть» — «${u}»`);
    if (y === 'en' && /[а-яё]/i.test(s || '')) P.push(`en: строка боя ${n} по-русски`); }
  return P; }
const F = chitat('urovni_17.json'), N = chitat('neon.json'), P1 = porokiStrok(F, N); ok('у боёв 1–5 своя строка на двух языках, «Как играть» повторяет её', !P1.length, P1);
{ const f = structuredClone(F); delete f.slova['1.5']; ok('самопроверка: у боя 5 убрали строку — красное', porokiStrok(f, N).some(p => p.includes('у боя 5 нет')));
  const n = structuredClone(N); n.svob.uroki.ru[3] = 'Серый камень гасит искры. Бей в светлый край'; ok('самопроверка: «Как играть» разошлось с боем 4 — красное', porokiStrok(F, n).some(p => p.includes('бой 4 говорит'))); }

const U = process.argv[2]; if (!U) { console.log('  адрес игры не дан: экраны не проверены'); process.exit(1); }
const pw = await import(process.env.PW), PL = pw.chromium || pw.default.chromium;
const b = await PL.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const podmena = async (c, fajl, [a, z]) => c.route(q => q.pathname.endsWith('/' + fajl), async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(a)) console.log('    слом не вышел: в ' + fajl + ' нет строки ' + a); /* самопроверка тогда не покраснеет и сама даст ПЛОХО */ await r.fulfill({ response: o, body: t.replace(a, z) }); });

// 2. Заголовок окна настроек: сам экран, без игры, как в test_svob_ekran_nastrojki
async function zagolovki(slom) { const plohie = [];
  for (const [w, h] of [[320, 568], [375, 667], [390, 844], [393, 852], [440, 956]]) { const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await c.newPage(); if (slom) await podmena(c, 'ekran_nastrojki.css', slom);
    await p.goto(new URL('privacy.html', U).href); await p.setContent('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0">');
    await p.evaluate(async U => { for (const f of ['shrift/inter-cyr.woff2', 'shrift/inter-lat.woff2']) { const s = new FontFace('Inter', `url(${U + f})`, { weight: '100 900' }); document.fonts.add(await s.load()); } /* шрифт игры: по нему мерили поломку */
      const { sozdat } = await import(U + 'ekran_nastrojki.js'); window.K = await (await fetch(U + 'ekran_nastrojki.json')).json(); window.F = {}; for (const y of ['ru', 'en']) F[y] = () => sozdat({ K, yaz: y, chas: () => 100, kasanie: () => {} }); }, U);
    for (const y of ['ru', 'en']) for (const okno of ['', 'kak', 'napisat', 'konf']) { const q = await p.evaluate(async ([y, okno]) => { document.querySelectorAll('.dv').forEach(e => e.remove()); const f = F[y](); f.vid({ zvuk: 1, drozh: 0, yazyk: y === 'ru' ? 'Русский' : 'English', versiya: 195, vers: 'obnovit', sbros: 'mozhno', okno, tekst: '<p>…</p>', uroki: [] });
        for (let i = 0; i < 100 && ![...document.styleSheets].some(q => (q.href || '').includes('ekran_nastrojki.css')); i++) await new Promise(g => setTimeout(g, 50)); await document.fonts.ready; await new Promise(g => setTimeout(g, 60));
        const e = [...document.querySelectorAll('.ns h1')].pop(); return e ? { t: e.textContent, nado: e.scrollWidth, est: e.clientWidth, shrift: getComputedStyle(e).fontFamily.includes('Inter') && document.fonts.check('650 24px Inter', e.textContent) } : null; }, [y, okno]);
      if (!q || !q.shrift || q.nado > q.est) plohie.push(`${w} ${y} «${q ? q.t : okno}» ${q ? q.nado + '>' + q.est : 'нет заголовка'}${q && !q.shrift ? ' шрифт не тот' : ''}`); }
    await c.close(); }
  return plohie; }
const Z = await zagolovki(); ok('заголовки настроек целые на 320–440, по-русски и по-английски', !Z.length, Z);
{ const z = await zagolovki(['.ns h1 { font-size: min(24px, 5.6vw); }', '']).catch(e => [String(e)]); ok('самопроверка: заголовок прежнего размера обрезан на 375 — красное', z.some(q => /^375 ru «Конфиденциальность»/.test(q)), z); }

// 3. Английская игра: главный экран и настройки, подписи для чтения вслух без кириллицы
async function vsluh(yaz, slom) { const c = await b.newContext({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true, locale: yaz, serviceWorkers: 'block' }), p = await c.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message)); if (slom) await podmena(c, 'menyu/razmetka.js', slom);
  await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); await c.addInitScript(() => { if (!localStorage.getItem('sv__gotovo')) { const z = { neon_zahodov: 30, neon_partij: 30, neon_prolet: 1, neon_blok: { blok: 2, uroven: 0, boss: 0 }, neon_zv_urovni: { '1.1': 1, '1.2': 1, '1.3': 1, '1.4': 1, '1.5': 1 } }; for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); localStorage.setItem('sv__gotovo', '1'); } });
  await p.goto(U + '?posylka=net', { waitUntil: 'commit', timeout: 60000 }); const doma = () => p.waitForFunction(() => { const m = document.querySelector('.mn'); return !!m && m.classList.contains('gotovo') && !m.classList.contains('zanyat') && +getComputedStyle(m).opacity > .95 && !document.getElementById('zagruzka'); }, null, { timeout: 90000, polling: 100 }); await doma();
  const podpisi = () => p.evaluate(() => { const o = []; for (const e of document.querySelectorAll('body *')) for (const a of ['aria-label', 'placeholder', 'title', 'alt']) { const s = e.getAttribute(a); if (s && e.getClientRects().length) o.push(s); } return o; });
  const dom = await podpisi(); await p.locator('.mn .shest').tap(); await p.waitForFunction(() => [...document.querySelectorAll('.dv.ns:not([hidden]) [data-k=konf]')].some(e => e.getClientRects().length), null, { timeout: 30000 }); await p.waitForTimeout(700); const nastr = await podpisi();
  await c.close(); return { dom, nastr, osh }; }
const E = await vsluh('en-US'), rus = s => /[а-яё]/i.test(s), kir = [...E.dom, ...E.nastr].filter(rus);
ok('английская игра: на главном и в настройках нет русских подписей для VoiceOver', !kir.length && E.dom.includes('Settings') && E.dom.includes('To my battle') && !E.osh.length, [kir, E.dom, E.osh]);
const R = await vsluh('ru-RU'); ok('русская игра: те же кнопки подписаны по-русски', R.dom.includes('Настройки') && R.dom.includes('К моему бою') && !R.osh.length, [R.dom, R.osh]);
{ const s = await vsluh('en-US', ['VSLUH[yaz] || VSLUH.ru', 'VSLUH.ru']).catch(e => ({ dom: [String(e)], nastr: [] })); ok('самопроверка: подписи меню снова только русские — красное', [...s.dom, ...s.nastr].some(rus), s.dom); }
await b.close(); console.log(`ПАСПОРТ: заказано строки пяти боёв, заголовки на пяти ширинах, подписи вслух на двух языках и четыре самопроверки; вышло проверок ${vsego}, плохо ${plokho}`); process.exit(plokho ? 1 : 0);
