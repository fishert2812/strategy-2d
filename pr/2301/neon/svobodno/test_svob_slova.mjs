// test_svob_slova: храповик «слова на поле» пробы «Свободный выстрел» (Роман: «делом, без слов» — надписей на поле не прибавлять).
// Партия с компьютером на уроке 1.5 «Ферма у ворот» (зеркала у края, чужая Ферма перед Ядром), подсказки-слова выключены
// (партия не из первых, подписи значков уже показаны). Четыре сцены: а — покой; б — палец тянет прицел на чужую Ферму и держит;
// в — прицел через зеркало (отскок от края, «N✦ ×1,5»); г — 1,0–1,8 с после залпа в чужую Ферму (на цели «−N»).
// В каждой сцене 8 замеров через 0,1 с: видимые (display, opacity ≥ 0,5) элементы контейнера надписей поля #metki с непустым
// текстом, кроме гарнизонов планет (div.metka — их создаёт vidDoma как v.metka). Число сцены — максимум по замерам, знаки — их длина.
// Храповик: tools/svob_slova.json → {sceny: {a,b,c,d}, predel}; больше записанного — красный; меньше — подсказка опустить число.
// Самопроверка: в покой нарочно кладётся лишняя надпись в #metki — сторож обязан увидеть рост и покраснеть; гарнизоны обязан видеть.
// Запуск: node proby/neon/svobodno/test_svob_slova.mjs [адрес /neon/svobodno/]; PW — путь к playwright, CHROME — браузер;
// SLOMAT=1 — лишняя надпись во всех сценах (тест обязан дать красное); ZAPISAT=1 — напечатать новые числа.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), KOREN = path.resolve(DIR, '../../..'), FAJL = path.join(KOREN, 'tools/svob_slova.json');
const ZAP = JSON.parse(fs.readFileSync(FAJL, 'utf8')), SLOMAT = !!process.env.SLOMAT, t00 = Date.now();
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
let srv = null, URL0 = process.argv[2];
if (!URL0) { // свой сервер, если адрес не дали (как design/neon_svobodno/palec/palec.mjs)
  const PROBY = path.join(KOREN, 'proby'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
  srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
}
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
// Бой 13.2 (blok 13, uroven 1; зеркало у края, от которого луч из Ядра входит в планету; до 18.12 вечера сцены шли на 1.4 «Отскок», до утра 18.12 — на 1.5; у новых 1.x зеркал нет, design/neon_svobodno/ariz_urovni_metodika_1812.md): без строки урока (svob.uroki_slova), партия 50-я — подсказок нет (podskazka.partij), значки уже подписаны.
const zap = { neon_opyty: { sv_glavnyj: 'vkl' }, neon_prolet: 1, neon_blok: { blok: 13, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, neon_partij: 50, neon_sv_znachki: { korzina: 1, korobok: 1, katushka: 1 } };
// Главный экран — новый (.dv.gv): «Играть» на нём начинает бой, прежнее меню лежит под ним закрытым.
const NOVYJ = () => { if (!localStorage.getItem('neon_opyty')) for (const pr of ['', 'sv_']) localStorage.setItem(pr + 'neon_opyty', '{"sv_glavnyj":"vkl"}'); };
const GL = '.dv.gv:not([hidden]) [data-k="glav"], .mn:not(.zanyat):not([style*="display: none"]) .gl.igrat', glavnyj = pg => pg.waitForFunction(q => window.__neon && window.__sv && document.querySelector(q) && !document.querySelector('#zagruzka'), GL, { timeout: 40000 }).then(() => pg.waitForTimeout(700));
const igrat = async pg => { await pg.locator(GL).tap(); await pg.waitForFunction(() => !document.querySelector('.dv:not([hidden]), #menu.on') && window.__neon.S.t > 0, null, { timeout: 20000 }); };
// строка под прежним переключателем режима: что в ней написано и видит ли её игрок (точка строки ничем не закрыта)
const strat = pg => pg.evaluate(() => { const e = document.getElementById('stratP'), vidna = () => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!r.width && !!t && (t === e || e.contains(t)); }; if (!e) return null; const tx = e.textContent.trim(), v = vidna(), g = document.querySelector('.dv.gv:not([hidden])'), css = e.style.cssText, mesto = e.nextSibling, dom = e.parentNode; document.body.append(e); e.style.cssText = 'position:fixed;left:20px;top:300px;width:300px;height:30px;z-index:9999;pointer-events:auto;display:block'; const poverh = vidna(); e.style.cssText = css; dom.insertBefore(e, mesto); return { tx, v, poverh, glav: (g || document.querySelector('.mn') || { innerText: '' }).innerText } /* при меню «вся сеть» прежнего главного нет: читаем слова меню */; });
await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
await p.goto(URL0 + '?seed=5&test=1&lab=1'); await glavnyj(p); const stratPozdno = await strat(p);
await igrat(p); await p.waitForTimeout(1200); await p.mouse.click(195, 30);
await p.waitForFunction(() => window.__neon.S && window.__neon.S.t >= 2, null, { timeout: 30000 });
const lishnyaya = () => p.evaluate(() => { const e = document.createElement('div'); e.className = 'vsplyv vsu lishnyaya'; e.textContent = 'Лишнее'; e.style.left = '195px'; e.style.top = '420px'; document.getElementById('metki').appendChild(e); });
if (SLOMAT) await lishnyaya();
const zamer = () => p.evaluate(() => { const vid = e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity >= 0.5 && r.width > 0 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; };
  const vse = [...document.getElementById('metki').children], nad = vse.filter(e => !e.classList.contains('metka') && e.textContent.trim() && vid(e));
  return { nad: nad.map(e => e.textContent.trim()), bez: nad.filter(e => !e.classList.contains('lishnyaya')).map(e => e.textContent.trim()), garn: vse.filter(e => e.classList.contains('metka') && vid(e)).length, planet: window.__neon.S.doma.length }; });
// Сцена: 8 замеров через 0,1 с; число — максимум по замерам (при равенстве — больше знаков). bez — тот же счёт без лишней надписи самопроверки.
async function scena() { const luch = { nad: [] }, bez = { nad: [] }, luchshe = (a, b) => b.length > a.length || b.length === a.length && b.join('').length > a.join('').length; let garn = 99, planet = 0;
  for (let i = 0; i < 8; i++) { const z = await zamer(); if (luchshe(luch.nad, z.nad)) luch.nad = z.nad; if (luchshe(bez.nad, z.bez)) bez.nad = z.bez; garn = Math.min(garn, z.garn); planet = z.planet; await p.waitForTimeout(100); }
  const o = x => ({ n: x.nad.length, zn: x.nad.join('').length, nad: x.nad, garn, planet }); return { ...o(luch), bez: o(bez) }; }
const ekr = (x, y) => p.evaluate(([x, y]) => window.__sv.vEkran(x, y), [x, y]);
const vedi = async (a, c) => { for (let i = 1; i <= 3; i++) await p.mouse.move(a[0] + (c[0] - a[0]) * i / 3, a[1] + (c[1] - a[1]) * i / 3); };
const pole = await p.evaluate(() => { const S = window.__neon.S, ya = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); return { ya: ya && { id: ya.id, x: ya.x, y: ya.y }, chuzh: S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq').map(d => ({ id: d.id, x: d.x, y: d.y })), zerk: (S.zerkala || []).length }; });
nado(pole.ya && pole.chuzh.length && pole.zerk > 0, `поле боя 13.2: своё Ядро ${pole.ya ? 'есть' : 'нет'}, чужих планет (не Ядро) ${pole.chuzh.length}, зеркал ${pole.zerk}`);
const S = {}, cel = pole.chuzh[0] || { id: 1, x: 0, y: 5.6 }, ZK = await p.evaluate(() => { const S = window.__neon.S, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); for (const z of S.zerkala || []) for (let y = z.y0 + 0.1; y < z.y1; y += 0.1) { const x = z.s * 4.3, l = window.__sv.luch(hq.id, x, y); if (l && l.w && l.w.otsk >= 1 && l.konec === 'dom') return [x, y]; } return [4.3, 0]; }); // точка на зеркале, от которой луч из Ядра отскоком входит в планету
S.a = await scena();
const A = await ekr(pole.ya.x, pole.ya.y), B = await ekr(cel.x, cel.y), C = await ekr(...ZK);
await p.mouse.move(...A); await p.mouse.down(); await vedi(A, B); await p.waitForTimeout(400);
const zhB = await p.evaluate(() => window.__sv.zhest()); S.b = await scena();
await vedi(B, C); await p.waitForTimeout(400);
const snC = () => p.evaluate(z => ({ zh: window.__sv.zhest(), l: window.__sv.luch(window.__neon.S.doma.find(d => d.tip === 'hq' && d.vlad === 1).id, z[0], z[1]) }), ZK); let zhC = await snC(); for (let i = 0; i < 30 && !(zhC.l && zhC.l.konec === 'dom'); i++) { await p.waitForTimeout(200); zhC = await snC(); } /* дуло портала кружит, и конец луча меняется каждые полсекунды: ждём миг, когда он снова смотрит в планету */; S.c = await scena();
await vedi(C, B); await p.waitForTimeout(300); const n0 = await p.evaluate(id => window.__neon.S.doma[id].n, cel.id); await p.mouse.up(); await p.waitForTimeout(2600); /* с 18.12 чужая планета боя 1.5 дальше от Ядра: залп летит до 2,5 с */
S.d = await scena(); const n1 = await p.evaluate(id => window.__neon.S.doma[id].n, cel.id), vzyata = await p.evaluate(id => window.__neon.S.doma[id].vlad === 1, cel.id);
nado(zhB && zhB.tk && Math.hypot(zhB.tk.x - cel.x, zhB.tk.y - cel.y) < 0.6, `сцена б: прицел держит чужую Ферму (${zhB && zhB.tk ? zhB.tk.x.toFixed(1) + ',' + zhB.tk.y.toFixed(1) : '—'})`);
nado(zhC.zh && zhC.l && (zhC.l.w && zhC.l.w.otsk >= 1) && zhC.l.konec === 'dom', `сцена в: прицел через зеркало — отскоков ${zhC.l && zhC.l.w ? zhC.l.w.otsk : 0}, луч входит в планету ${zhC.l ? zhC.l.dom : '—'}`);
nado(S.d.nad.some(t => /^[−-]\d/.test(t)) || n1 < n0 || vzyata, `сцена г: залп дошёл — на цели «−N» (${S.d.nad.filter(t => /^[−-]\d/.test(t)).join(' ') || 'нет'}), гарнизон ${Math.floor(n0)} → ${Math.floor(n1)}${vzyata ? ', планета взята' : ''}`);
for (const k of 'abcd') nado(S[k].garn === S[k].planet, `сцена ${k}: гарнизоны видны на всех планетах (${S[k].garn} из ${S[k].planet}) — их сторож не считает, но видит`);
// Храповик: сцена и максимум по сценам не больше записанного в tools/svob_slova.json.
const proverit = (sc, Z = ZAP) => { const bed = []; for (const k of 'abcd') { const z = Z.sceny[k]; if (z == null || sc[k].n > z) bed.push(`сцена ${k}: надписей ${sc[k].n} при записанных ${z ?? '—'} (${sc[k].nad.join(' | ')})`); } const m = Math.max(...'abcd'.split('').map(k => sc[k].n)); if (m > Z.predel) bed.push(`максимум ${m} при пределе ${Z.predel}`); return bed; };
const bed = proverit(S); for (const t of bed) nado(false, 'надписей на поле прибавилось — ' + t + '. Роман: «делом, без слов»');
if (!bed.length) nado(true, `надписей на поле не больше записанного (${'abcd'.split('').map(k => `${k} ${S[k].n}/${ZAP.sceny[k]}`).join(', ')}; предел ${ZAP.predel})`);
const nizhe = 'abcd'.split('').filter(k => S[k].n < ZAP.sceny[k]); if (nizhe.length) console.log(`  подсказка: надписей стало меньше (${nizhe.map(k => `${k}: ${S[k].n} < ${ZAP.sceny[k]}`).join(', ')}) — опусти числа в tools/svob_slova.json`);
// Самопроверка: лишняя надпись в #metki (в покое, отпустив палец) — сторож обязан увидеть рост и покраснеть. «До» — тот же счёт
// без лишней надписи в тех же замерах, чтобы живая партия между замерами не путала рост.
if (!SLOMAT) { await p.waitForTimeout(600); await lishnyaya(); const posle = await scena(), do0 = posle.bez; await p.evaluate(() => document.querySelectorAll('#metki .lishnyaya').forEach(e => e.remove()));
  const rost = posle.n === do0.n + 1 && posle.nad.includes('Лишнее'), Z = { sceny: { a: do0.n, b: S.b.n, c: S.c.n, d: S.d.n } }; Z.predel = Math.max(...Object.values(Z.sceny));
  const krasnoe = proverit({ ...S, a: posle }, Z).length > 0 && proverit({ ...S, a: do0 }, Z).length === 0; // тот же храповик: на нынешнем числе зелёный, с лишней надписью — красный
  nado(rost && krasnoe, `самопроверка: лишняя надпись в #metki — до ${do0.n}, после ${posle.n} («Лишнее» ${posle.nad.includes('Лишнее') ? 'видна' : 'не видна'}), храповик ${krasnoe ? 'краснеет' : 'не краснеет — слеп'}`); }
// Строка под переключателем режима (#stratP, Роман 13.12: слова-подсказки только в первые партии) осталась в прежнем меню: на новом главном экране игрок её не видит ни в 3-ю партию, ни в 50-ю.
// Совет поражения (.svsov) снят вместе с прежним итогом: на новом итоге одна строка причины, и она есть всегда, не только в первые партии (main.js → svPochemu, ekran_itog.js → pochemu).
// Проверяем её: одна строка из списка причин, прежнего совета рядом нет. Самопроверка: бой без единого события причины не знает — строка обычная.
const PRICH = Object.entries(JSON.parse(fs.readFileSync(path.join(DIR, 'ekran_itog.json'), 'utf8')).ru).filter(([k]) => k.startsWith('p_')).map(q => q[1]);
const porazh = async pg => { await pg.evaluate(() => window.__neon.konec(2)); await pg.waitForSelector('.dv.it.bere:not([hidden]) .gl', { timeout: 20000 }); return pg.evaluate(() => ({ strok: [...document.querySelectorAll('.dv.it:not([hidden]) .itp')].map(e => e.textContent.trim()), sovet: [...document.querySelectorAll('.svsov')].filter(e => e.getClientRects().length).length })); };
const sovPozdno = await porazh(p);
const p2 = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(); p2.on('pageerror', e => osh.push(e.message));
await p2.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, { ...zap, neon_partij: 2 });
await p2.goto(URL0 + '?seed=5&test=1&lab=1'); await glavnyj(p2); const stratRano = await strat(p2);
await igrat(p2); await p2.waitForTimeout(1200); await p2.mouse.click(195, 30); await p2.waitForFunction(() => window.__neon.S && window.__neon.S.t >= 2, null, { timeout: 30000 });
await p2.mouse.move(...A); await p2.mouse.down(); for (let i = 1; i <= 3; i++) await p2.mouse.move(A[0] + (B[0] - A[0]) * i / 3, A[1] + (B[1] - A[1]) * i / 3); await p2.waitForTimeout(300); await p2.mouse.up(); await p2.waitForTimeout(1200); // залп: журнал причин поражения заводится с первым событием
const sovRano = await porazh(p2);
const sPrich = q => q.strok.length === 1 && PRICH.includes(q.strok[0]) && !q.sovet;
nado(stratPozdno && stratRano && !stratPozdno.v && !stratRano.v && !/Стреляешь/.test(stratPozdno.glav + stratRano.glav) && !!stratRano.tx && !stratPozdno.tx, `строки под переключателем режима на новом главном экране нет: партия 50-я «${stratPozdno && stratPozdno.tx}», 3-я «${stratRano && stratRano.tx}» — под экраном`);
nado(stratRano && stratRano.poverh, 'самопроверка: та же строка, положенная поверх экрана, замечена');
nado(sPrich(sovPozdno) && sPrich(sovRano), `на поражении одна строка причины, прежнего совета нет: партия 50-я «${sovPozdno.strok.join(' | ')}», 3-я «${sovRano.strok.join(' | ')}»`);
{ const pn = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(); pn.on('pageerror', e => osh.push(e.message)); await pn.addInitScript(z => { for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap); await pn.goto(URL0 + '?seed=5&test=1&lab=1'); await glavnyj(pn); await igrat(pn); const q = await porazh(pn); await pn.context().close(); nado(q.strok.length === 1 && !!q.strok[0] && !sPrich(q), `самопроверка: бой без событий — причины нет, строка обычная («${q.strok.join(' | ')}»)`); }
// Счёт партий (17.12, находка игрока-агента): партия идёт в счёт neon_partij с первого приказа игрока, а не с открытия поля — иначе открытия игры съедают подсказки первых partij партий.
{ const p3 = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(); p3.on('pageerror', e => osh.push(e.message)); await p3.addInitScript(NOVYJ); const sch = () => p3.evaluate(() => +(localStorage.getItem('neon_partij') || 0));
  for (let i = 0; i < 3; i++) { await p3.goto(URL0 + '?seed=5&test=1&pristrel=0'); await p3.waitForFunction(() => window.__neon && window.__sv, null, { timeout: 60000 }); await p3.waitForTimeout(1200); } const otkr = await sch();
  if (await p3.evaluate(() => !!document.querySelector('#menu.on'))) { await glavnyj(p3); await igrat(p3); await p3.waitForTimeout(1200); await p3.mouse.click(195, 30); }
  await p3.waitForFunction(() => window.__neon.S && window.__neon.S.doma && window.__neon.S.doma.length > 2, null, { timeout: 30000 }); await p3.waitForTimeout(1500);
  const g = await p3.evaluate(() => { const S = window.__neon.S, E = window.__sv.vEkran, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), c = S.doma.filter(d => !d.vlad)[0] || S.doma.find(d => d.tip === 'hq' && d.vlad === 2) /* бой 1.1 с 18.12 без ничьих планет: приказ идёт в Ядро соперника */; return { a: E(hq.x, hq.y), c: E(c.x, c.y) }; }), k = [];
  for (let i = 0; i < 2; i++) { await p3.mouse.move(g.a[0], g.a[1]); await p3.mouse.down(); await p3.mouse.move(g.c[0], g.c[1], { steps: 6 }); await p3.waitForTimeout(300); await p3.mouse.up(); await p3.waitForTimeout(2600); k.push(await sch()); }
  nado(otkr === 0 && k[0] === 1 && k[1] === 1, `счёт партий: после трёх открытий игры ${otkr} (надо 0), после первого приказа ${k[0]} (надо 1), после второго ${k[1]} (надо 1)`); }
// Подсказка простоя «Возьми розовое Ядро…» молчит, когда бить нечем (podskazka.iskr_min, шлифовка 18.12: горела при 1 искре у игрока). Самопроверка: искры вернулись — строка приходит.
{ const p4 = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(); p4.on('pageerror', e => osh.push(e.message)); await p4.addInitScript(NOVYJ);
  await p4.goto(URL0 + '?seed=5&test=1&pristrel=0'); await p4.waitForFunction(() => window.__neon && window.__sv, null, { timeout: 60000 }); await p4.waitForTimeout(1200);
  if (await p4.evaluate(() => !!document.querySelector('#menu.on'))) { await glavnyj(p4); await igrat(p4); await p4.waitForTimeout(1200); await p4.mouse.click(195, 30); }
  await p4.waitForFunction(() => window.__neon.S && window.__neon.S.doma && window.__neon.S.doma.length > 2, null, { timeout: 30000 }); await p4.waitForTimeout(1500);
  const g = await p4.evaluate(() => { const S = window.__neon.S, E = window.__sv.vEkran, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), c = S.doma.filter(d => d.tip !== 'hq' && d.vlad !== 2).sort((a, b) => (b.vlad === 1) - (a.vlad === 1) || Math.hypot(a.x - hq.x, a.y - hq.y) - Math.hypot(b.x - hq.x, b.y - hq.y))[0]; return { a: E(hq.x, hq.y), c: E(c.x, c.y) }; });
  await p4.mouse.move(g.a[0], g.a[1]); await p4.mouse.down(); await p4.mouse.move(g.c[0], g.c[1], { steps: 6 }); await p4.waitForTimeout(300); await p4.mouse.up(); /* первый приказ: перелив в свою планету, а нет её (бой 1.1: у игрока одно Ядро) — залп в ближнюю ничью; бой не кончается */
  const derzhat = n => p4.evaluate(n => { clearInterval(window.__dz); window.__dz = setInterval(() => { for (const d of window.__neon.S.doma) if (d.vlad === 1) d.n = n; }, 50); }, n), stroka = () => p4.evaluate(() => { const pd = document.querySelector('#podskazka'); return pd.style.opacity === '0' ? '' : pd.textContent; });
  await derzhat(1); await p4.waitForTimeout(9000); const pusto = await stroka(); await derzhat(20); await p4.waitForTimeout(2500); const est = await stroka(); await p4.evaluate(() => clearInterval(window.__dz));
  nado(!/Ядро/.test(pusto), `у игрока по 1 искре, простой 9 с: строка «${pusto}» — про Ядро молчит`); nado(/Ядро/.test(est), `самопроверка: искры вернулись (по 20) — строка простоя пришла («${est}»)`); }
// Слова не врут: крепость Ядра в «Как играть» равна числу игры (svob.bronya_hq), совет о промахах не называет камней — они есть не в каждом бою.
{ const J = f => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')), D = J('neon.json'), E = J('en.json'), k = D.svob.bronya_hq;
  const krepost = t => { const m = /(?:Ядро крепче в|Core is) ([\d.,]+)/.exec(t.join(' ')); return m ? +m[1].replace(',', '.') : null; }, kamni = t => /камн|rock/i.test(t);
  for (const [gde, t] of [['ru', D.svob.kak_igrat], ['ru, меню', D.kak_igrat], ['en', E.dannye.svob.kak_igrat], ['en, меню', E.dannye.kak_igrat]]) nado(krepost(t) === k, `«Как играть» (${gde}): Ядро крепче в ${krepost(t)}, в игре ${k}`);
  for (const t of [D.tekst.sozv.sovet_mimo, E.tekst.sozv.sovet_mimo]) nado(!kamni(t), `совет о промахах без камней: «${t}»`);
  nado(krepost(['Ядро вдвое крепче.']) !== k && kamni('Искры уходили мимо и в камни'), 'самопроверка: прежние строки сторож не пропускает'); }
// Карточка «Страж»: плашка «Откроет сектор …» есть, только когда ей есть что сказать. За последним стражем сектора нет — нет и плашки.
{ const plashka = async (boss, novyj = false) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' }), q = await c.newPage(); q.on('pageerror', e => osh.push(e.message));
    await q.addInitScript(z => { for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, { neon_opyty: { sv_glavnyj: novyj ? 'vkl' : 'vykl' }, neon_prolet: 1, neon_blok: { blok: boss * 3 + 1, uroven: 0, proigr: 0, vBloke: 0, boss, faza: 0 }, neon_partij: 50 });
    await q.goto(URL0 + '?seed=5&test=1&lab=1'); if (novyj) { await glavnyj(q); await q.locator(GL).tap(); await q.waitForSelector('#rnd.on', { timeout: 10000 }); const z = await q.evaluate(() => [document.querySelectorAll('#rnd i').length, document.querySelectorAll('#rnd i.tek').length, document.querySelector('#rnd').innerText.trim(), document.querySelector('#sop').classList.contains('on')]); await c.close(); return z; }
    await q.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 20000 }); await q.click('[data-m="dalshe"]'); await q.waitForSelector('#sop.on em', { timeout: 10000 });
    const t = await q.evaluate(() => [...document.querySelectorAll('#sop .otkr')].map(e => e.textContent.trim())); await c.close(); return t; };
  // С нового главного экрана карточки нет: перед боем стража два круга без слов, первый раунд текущий.
  const z4 = await plashka(4, true); nado(z4[0] === 2 && z4[1] === 1 && z4[2] === '' && !z4[3], `страж 4 с нового главного: кругов ${z4[0]}, текущих ${z4[1]}, слов «${z4[2]}», карточка ${z4[3]}`);
  const p4 = await plashka(4), p5 = await plashka(5); nado(p4.length === 1 && /сектор/.test(p4[0]), `страж 4: плашка «${p4.join('|')}»`); nado(p5.length === 0, `страж 5: сектора за ним нет, плашек ${p5.length} (жду 0)`); }
nado(!osh.length, 'ошибок страницы нет' + (osh.length ? ': ' + osh.slice(0, 3).join(' | ') : ''));
await b.close(); if (srv) srv.close();
if (process.env.ZAPISAT) console.log('новые числа: ' + JSON.stringify({ sceny: Object.fromEntries('abcd'.split('').map(k => [k, S[k].n])), predel: Math.max(...'abcd'.split('').map(k => S[k].n)) }));
console.log(`паспорт: заказано сцен 4 (покой, прицел, через зеркало, после залпа)${SLOMAT ? ' с нарочно лишней надписью' : ''}; вышло надписей ${'abcd'.split('').map(k => `${k} ${S[k].n} (${S[k].zn} зн.: ${S[k].nad.join(' | ')})`).join(', ')}; предел ${ZAP.predel}; ${((Date.now() - t00) / 1000).toFixed(0)} с; провалов ${plokho.length}`);
process.exit(plokho.length ? 1 : 0);
