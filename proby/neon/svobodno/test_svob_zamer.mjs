// test_svob_zamer: игра сама считает плавность на каждом своём экране и кладёт счёт в письма журнала (design/neon_nagrev/ariz_zamer_iphone_2312.md;
// Роман 21.12: «Почему так грееется ?»; в отчётах о версии 3.0 стояло «на живом iPhone не мерили»).
// Часть А, без браузера (часы и канал подставные): 1) каждый экран получает свою строку, первые vhod_s секунд — строку «экран>»;
// 2) нарочно вставленный рывок 120 мс виден на своём экране (корзина, самый долгий, список рывков) и не виден на чужом;
// 3) свёрнутая игра и разрыв дольше razryv_ms кадром не считаются, идут в счёт разрывов; 4) zabrat начинает новую порцию (k + 1), vzglyad — нет;
// 5) порция не длиннее znakov при любом числе экранов; экранов не больше ekranov; 6) память не растёт: миллион кадров — куча та же;
// 7) занятость главного потока меряется в каждом kazhdyj-м кадре; 8) разбор: порция из партии и та же из «выхода» считаются один раз, назван самый медленный экран,
// экран на 30 к/с помечен; 9) крючки в main.js и posylka.js на месте; цена tik в микросекундах.
// Часть Б, в браузере (адрес — первый параметр): дом, бой, рывок 120 мс в бою, сворачивание, письмо партии и запись «выход» несут поле zamer; робот без ?zamer=1 не считает.
// Самопроверка: выключенный замер (zamer.vkl = false) обязан дать красное по нормам 1 и «письмо несёт замер».
// Запуск: node proby/neon/svobodno/test_svob_zamer.mjs <адрес /neon/svobodno/>; PW — путь к playwright. Без адреса — только часть А.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import v8 from 'node:v8'; import vm from 'node:vm';
import { kodMain } from './kod_main.mjs';
import { sozdatZamer, korzina } from './zamer_ekranov.js';
import { prochitat, bezPovtorov, svodka, pechat } from '../zamer_razbor.mjs';
const D = JSON.parse(fs.readFileSync(new URL('./neon.json', import.meta.url))), K = D.zamer, plokho = [], pasport = {};
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); }, samo = (krasno, t) => { console.log((krasno ? '  ok  ' : '  ПРОВАЛ  ') + 'самопроверка: ' + t); if (!krasno) plokho.push('самопроверка: ' + t); };

// ── Часть А: без браузера ──
// Подставной телефон: часы идут сами, канал отдаёт сообщение по команде, документ сворачивается.
function telefon(Kz = K) { const T = { now: 1000, ekran: 'dom', ochered: [], zanyat: 3, dok: { hidden: false, sl: [], addEventListener(_, f) { this.sl.push(f); } } };
  T.kanal = { port1: {}, port2: { postMessage() { T.ochered.push(1); } } }; T.Z = sozdatZamer(Kz, () => T.ekran, { chasy: () => T.now + T.zanyat, kanal: T.kanal, dok: T.dok });
  T.kadr = (ms = 16.7) => { T.now += ms; T.Z.tik(T.now); while (T.ochered.length) { T.ochered.pop(); T.kanal.port1.onmessage(); } }; T.kadrov = (n, ms) => { for (let i = 0; i < n; i++) T.kadr(ms); };
  T.svernut = da => { T.dok.hidden = da; for (const f of T.dok.sl) f(); }; return T; }
{ const T = telefon(); T.Z.tik(T.now); T.kadrov(200); T.ekran = 'boj'; T.kadrov(300); T.ekran = 'itog'; T.kadrov(30); const z = T.Z.vzglyad(), vhod = Math.ceil(K.vhod_s * 1000 / 16.7);
  nado(z && ['dom', 'dom>', 'boj', 'boj>', 'itog>'].every(k => z.e[k]) && !z.e.itog, `1. у каждого экрана своя строка, первые ${K.vhod_s} с — строка «экран>»: ${Object.keys(z.e).join(', ')}`);
  nado(z.e['boj>'][0] === vhod && z.e.boj[0] === 300 - vhod && z.e.dom[0] + z.e['dom>'][0] === 200, `1. счёт кадров сходится: бой ${z.e.boj[0]} + вход ${z.e['boj>'][0]} = 300, дом ${z.e.dom[0] + z.e['dom>'][0]} = 200`);
  nado(z.e.boj[3][korzina(K.korziny, 16.7)] === z.e.boj[0] && Math.abs(z.e.boj[1] - z.e.boj[0] * 16.7) < 2, `1. кадры 16,7 мс лежат в корзине ≤${K.korziny[korzina(K.korziny, 16.7)]} мс, сумма мс ${z.e.boj[1]}`);
  // 2. Рывок 120 мс в бою
  T.ekran = 'boj'; T.kadrov(120); const do2 = T.Z.vzglyad(); T.kadr(120); T.kadrov(5); const z2 = T.Z.vzglyad(), posl = K.korziny.length, ry = z2.r.filter(r => r[2] === 120);
  nado((z2.e.boj[3][posl] || 0) === (do2.e.boj[3][posl] || 0) + 1 && z2.e.boj[2] === 120, `2. рывок 120 мс в бою: в корзине «>${K.korziny[posl - 1]}» боя стало ${z2.e.boj[3][posl]}, самый долгий ${z2.e.boj[2]} мс`);
  nado(ry.length === 1 && ry[0][1] === 'boj' && ry[0][3] > K.vhod_s * 1000, `2. рывок в списке со своим экраном и временем от смены экрана: ${JSON.stringify(ry[0])}`);
  nado(z2.e.dom[2] < 20 && !(z2.e.dom[3][posl]) && !z2.r.some(r => r[1].startsWith('dom')), '2. на чужом экране (дом) рывка нет');
  pasport.ryvok = JSON.stringify(ry[0]);
  // 3. Свернули и разрыв
  const k3 = z2.e.boj[0]; T.svernut(true); T.now += 300; T.svernut(false); T.kadr(); const z3 = T.Z.vzglyad(); T.kadr(5000); const z3b = T.Z.vzglyad();
  nado(z3.rz === 1 && z3.e.boj[0] === k3 && z3b.rz === 2 && z3b.e.boj[0] === k3 && z3b.e.boj[2] === 120, `3. свёрнутая на 0,3 с игра и разрыв 5 с кадром не считаются: кадров боя ${z3b.e.boj[0]} (было ${k3}), разрывов ${z3b.rz}`);
  // 4. zabrat и vzglyad
  const a = T.Z.vzglyad(), b = T.Z.zabrat(), c = T.Z.vzglyad(); T.kadrov(10); const d = T.Z.zabrat();
  nado(JSON.stringify(a) === JSON.stringify(b) && b.k === 1 && c === null && d.k === 2 && d.e.boj[0] === 10 && !d.r.length && d.rz === 0, `4. vzglyad счёт не сбрасывает, zabrat начинает новую порцию: k ${b.k} → ${d.k}, в новой ${d.e.boj[0]} кадров`);
  // 7. Занятость главного потока: каждый kazhdyj-й кадр, подставной поток занят 3 мс
  const n7 = Object.values(b.e).reduce((s, x) => s + x[4].reduce((p, q) => p + q, 0), 0), k7 = Object.values(b.e).reduce((s, x) => s + x[0], 0), i7 = korzina(K.korziny_rab, 3);
  nado(Math.abs(n7 - k7 / K.kazhdyj) <= 2 && Object.values(b.e).every(x => x[4].every((q, i) => i === i7 || !q)), `7. занятость главного потока меряется в каждом ${K.kazhdyj}-м кадре: ${n7} замеров на ${k7} кадров, все в корзине ≤${K.korziny_rab[i7]} мс`); }
{ // 5. Предел знаков и экранов; минуты
  const T = telefon(); T.ekran = 'ekran_dlinnyj_0'; T.Z.tik(T.now); for (let m = 0; m < 30; m++) for (let e = 0; e < 40; e++) { T.ekran = 'ekran_dlinnyj_' + e; T.kadrov(100, 16.7); T.kadr(60 + e + m); } const z = T.Z.vzglyad(), dl = JSON.stringify(z).length, imen = new Set(Object.keys(z.e).map(k => k.replace('>', '')));
  nado(dl <= K.znakov && z.net > 0 && z.m.length === K.minut && z.r.length <= K.ryvkov, `5. 40 экранов, 30 минут, 1200 рывков: порция ${dl} знаков при пределе ${K.znakov}, минут ${z.m.length}, рывков ${z.r.length}, строк не влезло ${z.net}`);
  const Kb = { ...K, znakov: 1e6 }, T2 = telefon(Kb); T2.ekran = 'e0'; T2.Z.tik(T2.now); for (let e = 0; e < 40; e++) { T2.ekran = 'e' + e; T2.kadrov(200); } const z2 = T2.Z.vzglyad(), im2 = new Set(Object.keys(z2.e).map(k => k.replace('>', '')));
  nado(im2.size === K.ekranov + 1 && im2.has('prochee') && imen.size <= K.ekranov + 1, `5. экранов в счёте не больше ${K.ekranov}, лишние — в «prochee» (${im2.size - 1} + prochee)`);
  nado(z.m.every(x => x.length === 5 && x[2] > 0 && x[3] > 10 && x[3] < 40) && z.m.at(-1)[0] === z.m[0][0] + K.minut - 1, `5. минуты захода: [минута, экран, кадров, средняя мс, долгих] — последняя ${JSON.stringify(z.m.at(-1))}`);
  pasport.znakov = dl; }
{ // 6. Память не растёт; цена tik
  v8.setFlagsFromString('--expose-gc'); const gc = vm.runInNewContext('gc'), T = telefon(), ek = ['dom', 'boj', 'itog', 'pauza']; let now = 1000; T.Z.tik(now);
  const gon = n => { for (let i = 0; i < n; i++) { now += 16.7; if (i % 997 === 0) { T.ekran = ek[(i / 997) % 4 | 0]; now += 70; } T.Z.tik(now); T.ochered.length = 0; } };
  gon(200000); gc(); const h0 = process.memoryUsage().heapUsed; gon(1000000); gc(); const rost = process.memoryUsage().heapUsed - h0;
  nado(rost < 100000, `6. память не растёт: миллион кадров (4,6 часа игры) — куча ${rost > 0 ? '+' : ''}${Math.round(rost / 1024)} КБ, порция ${JSON.stringify(T.Z.vzglyad()).length} знаков`);
  const N = 3e6, t0 = performance.now(); gon(N); const mks = (performance.now() - t0) / N * 1000; pasport.tik_node = mks.toFixed(3);
  nado(mks < 2, `цена tik без браузера: ${mks.toFixed(3)} мкс на кадр (кадр — 16 700 мкс)`);
  const V = sozdatZamer({ ...K, vkl: false }, () => 'boj'); V.tik(1); V.tik(18); nado(V.zabrat() === null && V.vzglyad() === null && sozdatZamer(false, () => '').vkl === false, 'выключенный замер — пустышка: tik ничего не считает, zabrat и vzglyad отдают null'); }
{ // 8. Разбор: одна порция из партии и из «выхода» — один раз; медленный экран; пометка 30 к/с
  const T = telefon(); T.Z.tik(T.now); T.ekran = 'boj'; T.kadrov(2000, 16.7); T.ekran = 'karta_gal'; T.kadrov(1500, 33.3); T.kadr(140); T.ekran = 'dom'; T.kadrov(1000, 18);
  const p1 = T.Z.zabrat(); T.kadrov(400, 16.7); const v1 = T.Z.vzglyad(); T.kadrov(200, 16.7); const p2 = T.Z.zabrat(); // «выход» записан посреди второй порции
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'zamer-')), d = path.join(tmp, 'abc'); fs.mkdirSync(d); fs.mkdirSync(path.join(tmp, 'drugoj'));
  fs.writeFileSync(path.join(d, '1766000000001.json'), JSON.stringify({ zahod: 4, zamer: p1 })); fs.writeFileSync(path.join(d, '1766000000002_vyhod.json'), JSON.stringify({ n: 4, zamer: v1 })); fs.writeFileSync(path.join(d, '1766000000003.json'), JSON.stringify({ zahod: 4, zamer: p2 })); fs.writeFileSync(path.join(d, '1766000000004.json'), JSON.stringify({ zahod: 4 }));
  fs.writeFileSync(path.join(tmp, 'drugoj', '1766000000005.json'), JSON.stringify({ zahod: 1, zamer: p1 }));
  const vse = prochitat(tmp, 'abc'), odin = bezPovtorov(vse), S = svodka(odin, K), vsego = S.ekrany.reduce((a, e) => a + e.kadrov, 0), tx = pechat(S), kg = S.ekrany.find(e => e.ekran === 'karta_gal');
  nado(vse.length === 3 && odin.length === 2 && vsego === 2000 + 1501 + 1000 + 600, `8. разбор: писем с замером ${vse.length}, порций после сверки номеров ${odin.length}, кадров ${vsego} — «выход» посреди порции дважды не посчитан`);
  nado(S.medl && S.medl.ekran === 'karta_gal' && Math.abs(S.medl.k_s - 30) < 1 && kg.derzhit30 && !S.ekrany.find(e => e.ekran === 'boj').derzhit30 && /самый медленный экран: karta_gal .*телефон держит 30/.test(tx), `8. самый медленный экран назван (${S.medl && S.medl.ekran}, ${S.medl && S.medl.k_s} к/с), экран на 30 к/с помечен «телефон держит 30»`);
  nado(S.ryvki[0].ms === 140 && S.ryvki[0].ekran === 'karta_gal' && prochitat(tmp, null, 1766000000003).length === 2 && prochitat(tmp).length === 4, `8. худший рывок назван (${S.ryvki[0].ms} мс, ${S.ryvki[0].ekran}); --igrok и --s отбирают письма`);
  pasport.razbor = tx.split('\n').at(-1); fs.rmSync(tmp, { recursive: true }); }
{ // 9. Крючки
  const kod = kodMain(), ps = fs.readFileSync(new URL('./posylka.js', import.meta.url), 'utf8'), ih = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  nado(/function kadr\(now\) \{ ZM\.tik\(now\); if \(window\.__rezhim\)/.test(kod), '9. main.js: ZM.tik(now) — первая строка кадра, до ранних выходов (режим, потолок кадров)');
  nado(/sozdatZamer\(\(PS\.mozhno \|\| Q\.get\('zamer'\) === '1'\) && D\.zamer, zmEkran\)/.test(kod) && !/zmEkran = [^\n]*querySelector/.test(kod), '9. main.js: замер выключен целиком, если журнал слать нельзя и нет ?zamer=1; имя экрана — без querySelector');
  nado(/ZM\(\)\.zabrat\(\); if \(z\) p\.zamer = z/.test(ps) && /ZM\(\)\.vzglyad\(\); if \(z\) m\.zamer = z/.test(ps), '9. posylka.js: письмо партии забирает порцию, запись «выход» — смотрит без сброса');
  nado(/const S = '[^']* zamer_ekranov\.js /.test(ih), '9. index.html: zamer_ekranov.js в списке заранее скачанных файлов'); }

// ── Часть Б: в браузере ──
const URL0 = process.argv[2];
if (URL0) {
  const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
  const yashchik = () => { try { localStorage.setItem('neon_hod1', '1'); } catch (_) {} window.WebSocket = class { constructor() { this.readyState = 0; } send() {} close() {} }; }; // ящик подставной: в сеть тест не ходит
  async function okno(q, vkl = true) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), p = await ctx.newPage(); p.osh = []; p.on('pageerror', e => p.osh.push(String(e))); await ctx.addInitScript(yashchik);
    if (!vkl) await p.route(/svobodno\/neon\.json/, async r => { const o = await r.fetch(), j = await o.json(); j.zamer.vkl = false; await r.fulfill({ response: o, body: JSON.stringify(j) }); });
    await p.goto(URL0 + q); await p.waitForFunction(() => window.__neon && window.__neon.S && window.__zamer && window.__posylka, null, { timeout: 20000 }); return p; }
  const vz = p => p.evaluate(() => window.__zamer.vzglyad()), posl = K.korziny.length, KN = '#menu.on [data-m="dalshe"], #konec.on #esche';
  const ryvok = p => p.evaluate(() => new Promise(ok => requestAnimationFrame(() => { const t = performance.now(); while (performance.now() - t < 120); requestAnimationFrame(() => requestAnimationFrame(ok)); }))); // главный поток занят 120 мс внутри кадра
  async function igrok(vkl) { // живой заход: дом → бой → рывок → свернул
    const p = await okno('?posylka=test&seed=5', vkl), r = { osh: p.osh }; await p.waitForTimeout(2600); r.dom = await vz(p); r.ekranDom = await p.evaluate(() => window.__zamer.ekran && window.__zamer.ekran());
    await p.click('#menu.on [data-m="dalshe"]'); await p.waitForFunction(() => !document.getElementById('menu').classList.contains('on') && !window.__neon.S.itog, null, { timeout: 20000 }); await p.waitForFunction(() => window.__zamer.ekran() === 'boj', null, { timeout: 20000 }); await p.waitForTimeout(2400);
    r.do = await vz(p); await ryvok(p); r.posle = await vz(p);
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); r.vyhod = await p.evaluate(() => window.__posylka.vyhody().at(-1));
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(700); r.vernulsya = await vz(p); r.ekranPosle = await p.evaluate(() => window.__zamer.ekran());
    r.cena = await p.evaluate(async Kz => { const { sozdatZamer } = await import('./zamer_ekranov.js'), Z = sozdatZamer(Kz, window.__zamer.ekran, { kanal: null, dok: {} }), N = 400000; let now = 1000; Z.tik(now); const t0 = performance.now(); for (let i = 0; i < N; i++) { now += 16.7; Z.tik(now); } return (performance.now() - t0) / N * 1000; }, K);
    await p.context().close(); return r; }
  async function robot(vkl) { // робот играет партию: письмо партии несёт порцию
    const p = await okno('?bot=1&seed=5&skorost=8&posylka=test', vkl); await p.waitForFunction(k => window.__neon.S.itog && document.querySelector(k) && window.__posylka.zapas().length, KN, { timeout: 60000 });
    const r = await p.evaluate(() => ({ pismo: window.__posylka.zapas().at(-1)[1], dalshe: window.__zamer.vzglyad() })); r.osh = p.osh; await p.context().close(); return r; }
  const boj = z => z && z.e && z.e.boj || [0, 0, 0, [], []], dolgih = z => boj(z)[3][posl] || 0;
  { const r = await igrok(true), d = r.dom;
    nado(d && d.e.dom && d.e['dom>'] && r.ekranDom === 'dom', `Б1. главный экран: строки «dom» (${d && d.e.dom && d.e.dom[0]} кадров) и «dom>» (${d && d.e['dom>'] && d.e['dom>'][0]})`);
    nado(boj(r.do)[0] > 20 && r.do.e['boj>'], `Б1. бой получил свои строки: «boj» ${boj(r.do)[0]} кадров, «boj>» ${r.do.e['boj>'] && r.do.e['boj>'][0]}; экраны: ${Object.keys(r.do.e).join(', ')}`);
    nado(dolgih(r.posle) === dolgih(r.do) + 1 && boj(r.posle)[2] >= 110 && r.posle.r.some(x => x[1] === 'boj' && x[2] >= 110) && (r.posle.e.dom[3][posl] || 0) === (r.do.e.dom[3][posl] || 0), `Б2. рывок 120 мс в бою виден на экране боя: корзина «>${K.korziny[posl - 1]}» ${dolgih(r.do)} → ${dolgih(r.posle)}, самый долгий ${boj(r.posle)[2]} мс, в рывках ${JSON.stringify(r.posle.r.find(x => x[1] === 'boj' && x[2] >= 110))}`);
    nado(r.vyhod && r.vyhod.zamer && r.vyhod.zamer.k === r.posle.k && r.vyhod.zamer.e.boj && JSON.stringify(r.vyhod.zamer).length <= K.znakov, `Б3. запись «выход» несёт замер: порция ${r.vyhod && r.vyhod.zamer && r.vyhod.zamer.k}, ${r.vyhod && r.vyhod.zamer ? JSON.stringify(r.vyhod.zamer).length : 0} знаков`);
    nado(r.vernulsya && r.vernulsya.rz === r.posle.rz + 1 && r.vernulsya.k === r.posle.k, `Б4. свернули и вернулись: разрывов ${r.posle.rz} → ${r.vernulsya && r.vernulsya.rz}, порция та же (экран после возврата: ${r.ekranPosle})`);
    const rab = Object.values(r.posle.e).reduce((s, x) => s + x[4].reduce((a, c) => a + c, 0), 0); nado(rab > 5, `Б5. занятость главного потока измерена ${rab} раз`);
    nado(r.cena < 5, `цена tik в браузере (с настоящим именем экрана): ${r.cena.toFixed(3)} мкс на кадр — ${(r.cena / 16700 * 100).toFixed(4)} % кадра`); pasport.tik_brauzer = r.cena.toFixed(3);
    nado(!r.osh.length, 'ошибок скрипта нет' + (r.osh.length ? ': ' + r.osh[0] : '')); }
  { const r = await robot(true), z = r.pismo.zamer;
    nado(z && z.k === 1 && z.e.boj && z.m.length && JSON.stringify(z).length <= K.znakov, `Б6. письмо партии несёт замер: порция ${z && z.k}, экраны ${z ? Object.keys(z.e).join(', ') : '—'}, ${z ? JSON.stringify(z).length : 0} знаков`);
    nado(!r.dalshe || r.dalshe.k === 2, `Б6. после письма идёт новая порция (k ${r.dalshe ? r.dalshe.k : 'ещё пусто'})`); nado(!r.osh.length, 'ошибок скрипта нет' + (r.osh.length ? ': ' + r.osh[0] : '')); pasport.pismo = JSON.stringify(z); }
  { const p = await okno('?bot=1&seed=5&skorost=8'), vkl = await p.evaluate(() => window.__zamer.vkl); await p.context().close(); const p2 = await okno('?bot=1&seed=5&skorost=8&zamer=1'), vkl2 = await p2.evaluate(() => window.__zamer.vkl); await p2.context().close();
    nado(vkl === false && vkl2 === true, 'Б7. робот проверки не считает (замер — пустышка); ?zamer=1 включает'); }
  { const r = await igrok(false), q = await robot(false); // самопроверка: замер выключен
    samo(!r.dom && !r.posle && !(r.vyhod && r.vyhod.zamer), 'zamer.vkl = false — строк экранов нет, рывок не виден, «выход» без замера: нормы Б1–Б3 красные');
    samo(!q.pismo.zamer, 'zamer.vkl = false — письмо партии без замера: норма Б6 красная'); }
  await b.close();
} else console.log('  адрес не дан — часть Б (браузер) пропущена');
console.log(`ПАСПОРТ test_svob_zamer: заказано — счёт кадров по экранам в письмах журнала, не больше ${K.znakov} знаков, цена кадра в микросекундах; получено — порция ${pasport.znakov} знаков на 40 экранах, tik ${pasport.tik_node} мкс без браузера${pasport.tik_brauzer ? `, ${pasport.tik_brauzer} мкс в браузере` : ''}; рывок ${pasport.ryvok}; разбор: ${pasport.razbor}`);
if (pasport.pismo) console.log('  поле zamer из письма партии робота: ' + pasport.pismo);
console.log(plokho.length ? `ИТОГ: ПРОВАЛ (${plokho.length})` : 'ИТОГ: зелёное'); process.exit(plokho.length ? 1 : 0);
