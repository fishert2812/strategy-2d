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
// Урок 1.5 (blok 1, uroven 4): без строки урока (svob.uroki_slova), партия 50-я — подсказок нет (podskazka.partij), значки уже подписаны.
const zap = { neon_prolet: 1, neon_blok: { blok: 1, uroven: 4, proigr: 0, vBloke: 0, boss: 0 }, neon_partij: 50, neon_sv_znachki: { korzina: 1, korobok: 1, katushka: 1 } };
await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
await p.goto(URL0 + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && window.__sv && document.querySelector('#menu.on'), null, { timeout: 20000 });
const stratPozdno = await p.evaluate(() => { const e = document.getElementById('stratP'); return e ? e.textContent.trim() : null; });
await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 30);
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
const pole = await p.evaluate(() => { const S = window.__neon.S, ya = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); return { ya: ya && { id: ya.id, x: ya.x, y: ya.y }, chuzh: S.doma.filter(d => d.vlad === 2 && d.tip !== 'hq').map(d => ({ id: d.id, x: d.x, y: d.y })), zerk: (S.zerkala || []).length }; });
nado(pole.ya && pole.chuzh.length && pole.zerk > 0, `поле урока 1.5: своё Ядро ${pole.ya ? 'есть' : 'нет'}, чужих планет (не Ядро) ${pole.chuzh.length}, зеркал ${pole.zerk}`);
const S = {}, cel = pole.chuzh[0] || { id: 1, x: 0, y: 5.6 }, ZK = [4.3, -3.1]; // точка у правого края на зеркале: отскок в Ферму слева
S.a = await scena();
const A = await ekr(pole.ya.x, pole.ya.y), B = await ekr(cel.x, cel.y), C = await ekr(...ZK);
await p.mouse.move(...A); await p.mouse.down(); await vedi(A, B); await p.waitForTimeout(400);
const zhB = await p.evaluate(() => window.__sv.zhest()); S.b = await scena();
await vedi(B, C); await p.waitForTimeout(400);
const zhC = await p.evaluate(z => ({ zh: window.__sv.zhest(), l: window.__sv.luch(window.__neon.S.doma.find(d => d.tip === 'hq' && d.vlad === 1).id, z[0], z[1]) }), ZK); S.c = await scena();
await vedi(C, B); await p.waitForTimeout(300); const n0 = await p.evaluate(id => window.__neon.S.doma[id].n, cel.id); await p.mouse.up(); await p.waitForTimeout(1000);
S.d = await scena(); const n1 = await p.evaluate(id => window.__neon.S.doma[id].n, cel.id);
nado(zhB && zhB.tk && Math.hypot(zhB.tk.x - cel.x, zhB.tk.y - cel.y) < 0.6, `сцена б: прицел держит чужую Ферму (${zhB && zhB.tk ? zhB.tk.x.toFixed(1) + ',' + zhB.tk.y.toFixed(1) : '—'})`);
nado(zhC.zh && zhC.l && (zhC.l.w && zhC.l.w.otsk >= 1) && zhC.l.konec === 'dom', `сцена в: прицел через зеркало — отскоков ${zhC.l && zhC.l.w ? zhC.l.w.otsk : 0}, луч входит в планету ${zhC.l ? zhC.l.dom : '—'}`);
nado(S.d.nad.some(t => /^[−-]\d/.test(t)) || n1 < n0, `сцена г: залп дошёл — на цели «−N» (${S.d.nad.filter(t => /^[−-]\d/.test(t)).join(' ') || 'нет'}), гарнизон ${Math.floor(n0)} → ${Math.floor(n1)}`);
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
// Подсказки-слова только в первые podskazka.partij партий (Роман 13.12): строка под переключателем режима (#stratP) и совет
// на экране поражения (.svsov). Партия 50-я — их нет; самопроверка: у новичка (партия 3-я) обе есть, иначе проверка слепа.
const porazh = async pg => { await pg.evaluate(() => window.__neon.konec(2)); await pg.waitForFunction(() => document.querySelector('#ktext .ffpod'), null, { timeout: 20000 }); return pg.evaluate(() => { const e = document.querySelector('.svsov'); return e ? e.textContent.trim() : ''; }); }; // .ffpod — экран поражения показан
const sovPozdno = await porazh(p);
const p2 = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(); p2.on('pageerror', e => osh.push(e.message));
await p2.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, { ...zap, neon_partij: 2 });
await p2.goto(URL0 + '?seed=5&test=1'); await p2.waitForFunction(() => window.__neon && window.__sv && document.querySelector('#menu.on'), null, { timeout: 20000 });
const stratRano = await p2.evaluate(() => { const e = document.getElementById('stratP'); return e ? e.textContent.trim() : null; });
await p2.click('[data-m="dalshe"]'); await p2.waitForTimeout(1200); await p2.mouse.click(195, 30); await p2.waitForFunction(() => window.__neon.S && window.__neon.S.t >= 2, null, { timeout: 30000 });
await p2.mouse.move(...A); await p2.mouse.down(); for (let i = 1; i <= 3; i++) await p2.mouse.move(A[0] + (B[0] - A[0]) * i / 3, A[1] + (B[1] - A[1]) * i / 3); await p2.waitForTimeout(300); await p2.mouse.up(); await p2.waitForTimeout(1200); // залп: журнал причин поражения заводится с первым событием
const sovRano = await porazh(p2);
nado(stratPozdno === '' && sovPozdno === '', `партия 50-я: строки под переключателем режима нет («${stratPozdno}»), совета на поражении нет («${sovPozdno}»)`);
nado(!!stratRano && !!sovRano, `самопроверка: партия 3-я — строка под переключателем есть («${stratRano}»), совет на поражении есть («${sovRano}»)`);
// Счёт партий (17.12, находка игрока-агента): партия идёт в счёт neon_partij с первого приказа игрока, а не с открытия поля — иначе открытия игры съедают подсказки первых partij партий.
{ const p3 = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(); p3.on('pageerror', e => osh.push(e.message)); const sch = () => p3.evaluate(() => +(localStorage.getItem('neon_partij') || 0));
  for (let i = 0; i < 3; i++) { await p3.goto(URL0 + '?seed=5&test=1&pristrel=0'); await p3.waitForFunction(() => window.__neon && window.__sv, null, { timeout: 60000 }); await p3.waitForTimeout(1200); } const otkr = await sch();
  if (await p3.evaluate(() => !!document.querySelector('#menu.on'))) { await p3.click('[data-m="dalshe"]').catch(() => {}); await p3.waitForTimeout(1200); await p3.mouse.click(195, 30); }
  await p3.waitForFunction(() => window.__neon.S && window.__neon.S.doma && window.__neon.S.doma.length > 2, null, { timeout: 30000 }); await p3.waitForTimeout(1500);
  const g = await p3.evaluate(() => { const S = window.__neon.S, E = window.__sv.vEkran, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), c = S.doma.filter(d => !d.vlad)[0] || S.doma.find(d => d.tip === 'hq' && d.vlad === 2) /* бой 1.1 с 18.12 без ничьих планет: приказ идёт в Ядро соперника */; return { a: E(hq.x, hq.y), c: E(c.x, c.y) }; }), k = [];
  for (let i = 0; i < 2; i++) { await p3.mouse.move(g.a[0], g.a[1]); await p3.mouse.down(); await p3.mouse.move(g.c[0], g.c[1], { steps: 6 }); await p3.waitForTimeout(300); await p3.mouse.up(); await p3.waitForTimeout(2600); k.push(await sch()); }
  nado(otkr === 0 && k[0] === 1 && k[1] === 1, `счёт партий: после трёх открытий игры ${otkr} (надо 0), после первого приказа ${k[0]} (надо 1), после второго ${k[1]} (надо 1)`); }
nado(!osh.length, 'ошибок страницы нет' + (osh.length ? ': ' + osh.slice(0, 3).join(' | ') : ''));
await b.close(); if (srv) srv.close();
if (process.env.ZAPISAT) console.log('новые числа: ' + JSON.stringify({ sceny: Object.fromEntries('abcd'.split('').map(k => [k, S[k].n])), predel: Math.max(...'abcd'.split('').map(k => S[k].n)) }));
console.log(`паспорт: заказано сцен 4 (покой, прицел, через зеркало, после залпа)${SLOMAT ? ' с нарочно лишней надписью' : ''}; вышло надписей ${'abcd'.split('').map(k => `${k} ${S[k].n} (${S[k].zn} зн.: ${S[k].nad.join(' | ')})`).join(', ')}; предел ${ZAP.predel}; ${((Date.now() - t00) / 1000).toFixed(0)} с; провалов ${plokho.length}`);
process.exit(plokho.length ? 1 : 0);
