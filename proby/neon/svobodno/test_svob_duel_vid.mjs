// test_svob_duel_vid: дуэль «Вдвоём» выглядит как поход, а поле у хозяина и друга одно (design/neon_svobodno/duel_krasota_2212/ariz_duel_krasota_2212.md).
// Настоящий браузер, связь вкладочная (?svyaz=vkladki). Вид проверяется по делу, а не по имени галочки (окно window.__neon.vidPohoda):
// лист фона-паутины в кадре, отрезки отростков ушли в рисование, у каждой планеты живое тело. Мерка — бой похода в третьей вкладке: дуэль не беднее его.
// Вид друга повёрнут: его планеты стоят зеркально планетам хозяина, свой цвет у обоих внизу. Поля совпадают такт в такт не меньше TAKTOV тактов (20 с игры);
// отпечатки тактов собираем по ходу партии, срок — по тактам игры, а не по часам: медленная машина ждёт дольше, но мерит то же.
// Старая версия у друга: третья пара — у хозяина новые числа, у друга прежний список vkl (как из памяти телефона): друг видит прежний плоский вид, а поле у пары обязано быть одним.
// Самопроверка: вторая пара вкладок получает числа с прежним списком onlajn.vkl (["delom"]) — проверки вида обязаны дать красное, а поля и там обязаны сойтись.
// Запуск: node proby/neon/svobodno/test_svob_duel_vid.mjs [адрес /neon/svobodno/]; PW — путь к playwright, CHROME — браузер; BEZ_SAMO=1 — без самопроверки.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), KOREN = path.resolve(DIR, '../../..'), t00 = Date.now(), TAKTOV = 620, PREZHNIJ = ['delom'];
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
let srv = null, URL0 = process.argv[2];
if (!URL0) { const PROBY = path.join(KOREN, 'proby'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
  srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`; }
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const vidPohoda = p => p.evaluate(() => window.__neon.vidPohoda());
// Мерка: бой похода с компьютером. Что в нём есть по делу, то и зовём «видом похода».
async function pohod() { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await ctx.newPage();
  await p.goto(URL0 + '?bot=1&seed=5'); await p.waitForFunction(() => window.__neon && window.__neon.S && window.__neon.S.t > 1.5 && window.__neon.vidPohoda().nitej > 0, null, { timeout: 60000 }).catch(() => {}); const v = await vidPohoda(p); await ctx.close(); return v; }
// Одна пара вкладок. prezhnij — кому подменить числа на прежний список vkl: 'oba' (самопроверка), 'drug' (старая версия у друга), false — никому. Возвращает список [ок, текст, ключ] и числа паспорта.
async function para(M, prezhnij, T = TAKTOV) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), osh = [], R = [], nado = (ok, t, klyuch) => R.push([!!ok, t, klyuch]); let podmen = 0;
  const podmena = async r => { const o = await r.fetch(), j = await o.json(); if (!Array.isArray(j.onlajn.vkl)) throw new Error('в neon.json нет списка onlajn.vkl — самопроверку надо обновить'); j.onlajn.vkl = PREZHNIJ; podmen++; await r.fulfill({ response: o, body: JSON.stringify(j) }); }; if (prezhnij === 'oba') await ctx.route('**/neon.json*', podmena);
  const A = await ctx.newPage(), B = await ctx.newPage(); if (prezhnij === 'drug') await B.route('**/neon.json*', podmena); /* у друга старые числа из памяти телефона, у хозяина новые */ const U = URL0 + (URL0.includes('?') ? '&' : '?') + 'svyaz=vkladki'; for (const [n, p] of [['хозяин', A], ['друг', B]]) p.on('pageerror', e => osh.push(n + ': ' + e.message));
  await A.goto(U + '&profil=a&polya=' + (process.env.POLE || 'karusel')); await A.waitForSelector('button[data-m="drug"]', { timeout: 60000 }); await A.click('button[data-m="drug"]'); await A.click('button[data-m="d_pozvat"]');
  await A.waitForFunction(() => window.__onlajn.sost().kod, null, { timeout: 15000 }); const kod = await A.evaluate(() => window.__onlajn.sost().kod); await B.goto(U + '&profil=b&drug=' + kod);
  const idet = await Promise.all([A, B].map(p => p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 8, null, { timeout: 40000 }))).then(() => true, () => false);
  nado(idet, 'друг вошёл по коду, партия идёт у обоих', 'vhod'); if (!idet) { await ctx.close(); return { R, osh, takty: 0, raz: 0, podmen }; }
  // руки-роботы: обе стороны шлют искры в слабую чужую планету, но не в Ядро — партия живая и не кончается раньше срока
  for (const p of [A, B]) await p.evaluate(() => { window.__bot = setInterval(() => { const s = window.__onlajn.sost(); if (!s.igra) return; const S = s.rol === 'g' ? s.V : s.K, moi = S.doma.filter(d => d.vlad === 1 && d.n >= 6), c = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq').sort((a, b) => a.n - b.n)[0];
    if (c && moi.length) { const d = moi.sort((a, b) => b.n - a.n)[0]; window.__onlajn.ON.poslat(S, null, d.id, -1, false, { x: c.x, y: c.y, cel: -1 }); } }, 800); });
  // отпечатки тактов копим по ходу: телефон помнит только последние 600 тактов
  const sled = [{}, {}], sobrat = async () => { const q = await Promise.all([A, B].map(p => p.evaluate(() => { const s = window.__onlajn.sost(); return { sled: s.sled, tc: s.tc, igra: s.igra, itog: s.itog }; }))); q.forEach((s, i) => { for (const k in s.sled) if (!(k in sled[i])) sled[i][k] = s.sled[k]; }); return q; };
  const obshih = () => Object.keys(sled[0]).filter(k => k in sled[1]); let q = await sobrat(), vidy = null, mesta = null; const t0 = Date.now();
  while (obshih().length < T && q.every(s => s.igra && !s.itog) && Date.now() - t0 < 240000) { await A.waitForFunction(t => window.__onlajn.sost().tc >= t || !window.__onlajn.sost().igra, Math.min(...q.map(s => s.tc)) + 60, { timeout: 60000 }).catch(() => {}); q = await sobrat();
    if (!vidy && Math.min(...q.map(s => s.tc)) > 200) { vidy = await Promise.all([A, B].map(vidPohoda)); /* середина боя: отростки выросли */ mesta = await Promise.all([A, B].map(p => p.evaluate(() => ({ doma: window.__neon.S.doma.map(d => [+d.x.toFixed(3), +d.y.toFixed(3), d.vlad, d.tip]), kamni: (window.__neon.S.kamni || []).map(k => [+k.cx.toFixed(3), +k.cy.toFixed(3)]), rol: window.__onlajn.sost().rol })))); } }
  for (const p of [A, B]) await p.evaluate(() => clearInterval(window.__bot)); const ob = obshih(), raz = ob.filter(k => sled[0][k] !== sled[1][k]).length;
  nado(ob.length >= T && raz === 0, `поля хозяина и друга совпадают такт в такт: общих тактов ${ob.length} (надо ${T}, это ${(T / 30).toFixed(1)} с игры), разных ${raz}`, 'pole');
  if (vidy) { const imya = ['хозяин', 'друг'];
    vidy.forEach((v, i) => nado(v.fon === M.fon && v.fon, `${imya[i]}: фон-паутина в кадре (${v.fon}; в походе ${M.fon})`, 'fon'));
    vidy.forEach((v, i) => nado(v.planet > 0 && v.tel === v.planet, `${imya[i]}: живое тело у каждой планеты — ${v.tel} из ${v.planet} (в походе ${M.tel} из ${M.planet})`, 'telo'));
    vidy.forEach((v, i) => nado(v.nitej / v.planet >= M.nitej / M.planet * 0.5, `${imya[i]}: отростки идут в рисование — ${v.nitej} отрезков на ${v.planet} планет (в походе ${M.nitej} на ${M.planet}; надо не меньше половины на планету)`, 'otrostki'));
    const [h, g] = mesta, zerk = h.doma.length === g.doma.length && h.doma.every((d, i) => Math.abs(d[0] + g.doma[i][0]) < 0.002 && Math.abs(d[1] + g.doma[i][1]) < 0.002 && d[3] === g.doma[i][3] && (d[2] ? 3 - d[2] : 0) === g.doma[i][2]) && h.kamni.every((k, i) => g.kamni[i] && Math.abs(k[0] + g.kamni[i][0]) < 0.002 && Math.abs(k[1] + g.kamni[i][1]) < 0.002);
    const niz = m => m.doma.find(d => d[3] === 'hq' && d[1] < 0), svoiVnizu = !!niz(h) && !!niz(g) && niz(h)[2] === 1 && niz(g)[2] === 1;
    nado(h.rol === 'h' && g.rol === 'g' && zerk, `вид друга повёрнут: ${h.doma.length} планет и ${h.kamni.length} камней стоят зеркально, цвета сторон поменяны`, 'zerkalo'); nado(svoiVnizu, 'своё Ядро внизу у обоих: холодная сторона паутины — своя на обоих экранах', 'niz'); }
  else nado(false, 'до середины боя партия не дошла — вид не снят', 'fon');
  nado(!osh.length, 'ошибок скрипта нет' + (osh.length ? ': ' + osh.slice(0, 3).join(' | ') : ''), 'oshibki'); await ctx.close(); return { R, osh, takty: ob.length, raz, podmen, vidy }; }
let provalov = 0; const M = await pohod();
console.log(`  мерка — бой похода: фон-паутина ${M.fon}, живых тел ${M.tel} из ${M.planet}, отрезков отростков ${M.nitej}`);
if (!(M.fon && M.tel === M.planet && M.nitej > 0)) { console.log('  ПРОВАЛ мерка: в походе нет вида, с которым сравнивать (фон, живые тела, отростки)'); provalov++; }
const q = await para(M, false); for (const [ok, t] of q.R) { console.log(`  ${ok ? 'ок' : 'ПРОВАЛ'} ${t}`); if (!ok) provalov++; }
const st = await para(M, 'drug'), stPole = st.R.find(r => r[2] === 'pole'), stH = st.vidy && st.vidy[0], stG = st.vidy && st.vidy[1];
{ const ok = st.podmen > 0 && stPole && stPole[0] && !st.osh.length && stH && stH.fon && stH.tel === stH.planet && stG && !stG.fon && !stG.tel; console.log(`  ${ok ? 'ок' : 'ПРОВАЛ'} у друга прежние числа, у хозяина новые: хозяин видит вид похода (${JSON.stringify(stH)}), друг — прежний (${JSON.stringify(stG)}), ошибок ${st.osh.length}; ${stPole ? stPole[1] : 'поле не сверено'}`); if (!ok) provalov++; }
let samo = 'пропущена (BEZ_SAMO=1)';
if (!process.env.BEZ_SAMO) { const s = await para(M, 'oba', 260) /* самопроверке хватит 9 с: полный срок уже сверен дважды */, kr = s.R.filter(r => !r[0]).map(r => r[2]), nuzhny = ['fon', 'telo', 'otrostki'], pole = s.R.find(r => r[2] === 'pole');
  const ok = s.podmen > 0 && nuzhny.every(k => kr.includes(k)) && pole && pole[0]; samo = ok ? `красная, как должна (прежний vkl ${JSON.stringify(PREZHNIJ)}: упали ${[...new Set(kr)].join(', ')}; поля сошлись и там — ${s.takty} тактов)` : 'НЕ красная';
  console.log(`  ${ok ? 'ок' : 'ПРОВАЛ'} самопроверка: с прежним списком vkl проверки вида красные (упали: ${[...new Set(kr)].join(', ') || 'ничего'}; подмен чисел ${s.podmen}), а поле у пары одно (${pole ? pole[1] : 'нет'})`); if (!ok) provalov++; }
console.log(`ПАСПОРТ: заказано бой похода и 3 пары вкладок (дуэль, друг с прежними числами, самопроверка), сверка ${TAKTOV} тактов; вышло: тактов сверено ${q.takty}, разных ${q.raz}; вид хозяина ${JSON.stringify(q.vidy && q.vidy[0])}, друга ${JSON.stringify(q.vidy && q.vidy[1])}; со старым другом тактов ${st.takty}, разных ${st.raz}; самопроверка: ${samo}; ${Math.round((Date.now() - t00) / 1000)} с`);
console.log(provalov ? `ИТОГ svob_duel_vid: ПРОВАЛ (${provalov})` : 'ИТОГ svob_duel_vid: ок');
await b.close(); if (srv) srv.close(); process.exit(provalov ? 1 : 0);
