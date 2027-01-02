// Сторож ключа «Игр» (rezhimy/vhod.js; шаг 0 ступени 3, design/neon_svobodno/ocenka_2112/ariz_zvezda_bez_treh.md).
// Ошибка до правки: кнопка «Игры» читала число ★ с экрана (текст «★ N» вверху карты). Надпись меняется на лету и уйдёт с новым счётом боёв.
// Правило: кнопку открывает число из записи телефона, надпись на экране её не открывает и не прячет.
// Самопроверка: тот же vhod.js с возвращённым чтением с экрана обязан дать красное (кнопка открылась от надписи).
// Запуск: node proby/neon/svobodno/test_svob_igry_klyuch.mjs <адрес /neon/svobodno/>; PW — путь к playwright. ≈ 15 с.
import { readFileSync } from 'node:fs';
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/';
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), plokho = [], T0 = Date.now();
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const KOD = readFileSync(new URL('./rezhimy/vhod.js', import.meta.url), 'utf8'), NOVOE = 'n = zvezd ? zvezd() : 0;', STAROE = "n = parseInt((menu.querySelector('.schet b')?.textContent || '').replace(/\\D/g, '')) || 0;";
const SPISOK = { ...JSON.parse(readFileSync(new URL('./rezhimy/spisok.json', import.meta.url), 'utf8')), vhod_zvezd: 9, vhod_boev: 5 }, { vhod_zvezd: Z, vhod_boev: B } = SPISOK; // порог свой: в игре он 1, на нём «мало ★» и «надпись не открывает» не различить; само число здесь не проверяем
// Телефон: поход на узле 2.5 (много ★) или 2.2 (мало ★: взятый бой без записи — 1 ★), ★ боёв заданы. Надпись на экране подменяем рукой и смотрим кнопку.
async function proba(zv, nadpis, slomat, uroven = 4, odna = 'vykl') {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: 'block' }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(String(e)));
  if (slomat) await p.route('**/rezhimy/vhod.js*', r => r.fulfill({ contentType: 'text/javascript', body: KOD.replace(NOVOE, STAROE) }));
  await p.route('**/rezhimy/spisok.json*', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify(SPISOK) }));
  await ctx.addInitScript(([zv, uroven, odna]) => { const z = { neon_blok: { blok: 2, uroven, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: zv, neon_opyty: { sv_odna_zvezda: odna } }; for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); }, [zv, uroven, odna]);
  await p.goto(URL0 + '?test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on .schet b') && document.getElementById('igry'), null, { timeout: 30000 }); await p.waitForTimeout(800);
  const vid = () => p.evaluate(() => { const e = document.getElementById('igry'), m = document.getElementById('menu').classList; return { vidna: !e.hidden, ekran: ['on', 'dom', 'velk'].every(k => m.contains(k)) && !m.contains('drug'), schet: document.querySelector('#menu .schet b').textContent }; });
  const do_ = await vid(); await p.evaluate(t => { document.querySelector('#menu .schet b').textContent = t; }, nadpis); await p.waitForTimeout(400); const posle = await vid(); await ctx.close();
  return { do_, posle, osh };
}
const MNOGO = { '1.1': 3, '1.2': 3, '1.3': 3, '1.4': 3, '1.5': 3, '2.1': 1, '2.2': 1, '2.3': 1, '2.4': 1 }, MALO = { '1.1': 1 };
const a = await proba(MNOGO, '★ 0', false), c = await proba(MALO, '★ 40', false, 1), s = await proba(MALO, '★ 40', true, 1), o5 = await proba(MALO, '★ 0', false, 1, 'vkl'), o3 = await proba({}, '★ 40', false, 3, 'vkl');
await b.close();
console.log(`ПАСПОРТ: заказано 3 телефона, порог кнопки ${Z} ★; на деле: много ★ — счёт «${a.do_.schet}», кнопка ${a.do_.vidna ? 'видна' : 'скрыта'}, после надписи «★ 0» ${a.posle.vidna ? 'видна' : 'скрыта'}; мало ★ — счёт «${c.do_.schet}», кнопка ${c.do_.vidna ? 'видна' : 'скрыта'}, после надписи «★ 40» ${c.posle.vidna ? 'видна' : 'скрыта'}; сломанный пример после надписи «★ 40»: ${s.posle.vidna ? 'видна' : 'скрыта'}`);
nado(!a.osh.length && !c.osh.length, 'ошибок скрипта нет' + (a.osh[0] || c.osh[0] ? ': ' + (a.osh[0] || c.osh[0]) : ''));
nado(KOD.includes(NOVOE) && !KOD.includes('.schet'), 'vhod.js берёт число у функции и не читает счёт с экрана');
nado(a.do_.ekran && c.do_.ekran && s.do_.ekran, 'главный экран с картой открыт на всех трёх телефонах');
nado(parseInt(a.do_.schet.replace(/\D/g, '')) >= Z && a.do_.vidna, `★ в записи хватает (${a.do_.schet}, порог ${Z}): кнопка «Игры» видна`);
nado(a.posle.vidna, 'надпись на экране стала «★ 0»: кнопка осталась');
nado(parseInt(c.do_.schet.replace(/\D/g, '')) < Z && !c.do_.vidna, `★ в записи мало (${c.do_.schet}, порог ${Z}): кнопки нет`);
nado(!c.posle.vidna, 'надпись на экране стала «★ 40»: кнопка не появилась');
nado(!s.do_.vidna && s.posle.vidna, 'самопроверка: с чтением числа с экрана кнопка открывается от надписи — сторож это ловит');
nado(o5.do_.vidna && o5.posle.vidna, `одна звезда боя: взято 6 боёв, ★ ${o5.do_.schet} меньше порога — кнопку открывают бои (порог ${B} боёв)`);
nado(o3.do_.vidna, `одна звезда боя: ★ хватает (${o3.do_.schet}) — открытое не закрылось`);
const sek = ((Date.now() - T0) / 1000).toFixed(0);
console.log(plokho.length ? `test_svob_igry_klyuch: ${plokho.length} проверок красные (${sek} с)` : `test_svob_igry_klyuch: всё зелёное (${sek} с)`); process.exit(plokho.length ? 1 : 0);
