// test_svob_set_pary: «Решающая зовёт», шаг 1 — сет пары по номеру друга и «баг подсчёта» Давида 21.12 (АРИЗ design/neon_svobodno/reshayushchaya_2212/ariz_reshayushchaya_2212.md).
// Часть 1, без браузера: schet.js — сет до 2 закрывается на 2:0 и 2:1, следующая партия открывает 0:0, порченая запись не ломает счёт, гость берёт сет зеркалом.
// Часть 2, две вкладки (?svyaz=vkladki): партия 1 до итога; на итоге у обоих точки сета зеркально и «Всего»; хозяин зовёт заново НОВЫМ кодом —
//   у обоих счёт вечера 1:0 / 0:1, а не 0:0 (было 0:0 — «баг подсчёта»); хозяин с пустой памятью сета не стирает сет друга, а берёт его.
// Самопроверка: onlajn.js с прежним поиском счёта вечера (только по коду встречи) обязан дать красное на шаге «новый код».
// Запуск: node proby/neon/svobodno/test_svob_set_pary.mjs [адрес /neon/svobodno/]; PW — путь к playwright, CHROME — браузер; BEZ_SAMO=1 — без самопроверки.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { sozdat } from './schet.js';
const DIR = path.dirname(fileURLToPath(import.meta.url)), KOREN = path.resolve(DIR, '../../..'), t00 = Date.now(), R = [];
const nado = (ok, t, k = '') => R.push([!!ok, t, k]);
// ---- часть 1: модуль
{ const mem = new Map(), M = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) }, S = sozdat({}, { mem: M, klyuch: 'x', do_pobed: 2 }), st = id => JSON.stringify(S.set(id));
  S.dobavit('d', true); nado(st('d') === '{"s":[1,0],"zakryt":0}', 'сет после победы 1:0, идёт: ' + st('d'));
  S.dobavit('d', true); nado(st('d') === '{"s":[2,0],"zakryt":1}' && S.setOtkrytyj('d').join() === '0,0', 'сет 2:0 закрыт мой, следующий открывается 0:0: ' + st('d'));
  S.dobavit('d', false); S.dobavit('d', true); S.dobavit('d', false); nado(st('d') === '{"s":[1,2],"zakryt":2}', 'сет 1:2 закрыт его: ' + st('d'));
  nado(S.vzyat('d').join() === '3,2', 'счёт за всё время идёт рядом: ' + S.vzyat('d'));
  S.setPostavit('g', [1, 1]); nado(S.setOtkrytyj('g').join() === '1,1', 'гость кладёт сет хозяина: ' + S.setOtkrytyj('g'));
  S.setPostavit('g', [5, 0]); S.setPostavit('g', 'x'); nado(S.setOtkrytyj('g').join() === '1,1', 'чужой сет больше do_pobed и мусор не ложатся');
  mem.set('x', '{"set":7,"d":[1,1]}'); S.dobavit('d', true); nado(S.vzyat('d').join() === '2,1' && st('d') === '{"s":[1,0],"zakryt":0}', 'порченый сет в записи не ломает счёт: ' + st('d'));
  mem.set('x', 'не json'); nado(S.dobavit('d', true).join() === '1,0', 'порченая запись целиком — счёт с нуля'); }
// ---- часть 2: две вкладки
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
let srv = null, URL0 = process.argv[2];
if (!URL0) { const PROBY = path.join(KOREN, 'proby'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
  srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`; }
import { rukaV } from './most_ruka.mjs'; const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
rukaV(b); // мост включён: карту и «готов» жмёт рука
const LOM = 'q.kod === kod || drugId && q.drug === drugId'; // поиск счёта вечера по коду или другу; в самопроверке — только по коду (как до 22.12)
async function para(slomat) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', ...(slomat ? { serviceWorkers: 'block' } : {}) }), osh = [], Q = []; let podmen = 0;
  const nd = (ok, t, k) => Q.push([!!ok, t, k]);
  if (slomat) await ctx.route('**/onlajn.js*', async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(LOM)) throw new Error('в onlajn.js нет поиска счёта вечера по другу — самопроверку надо обновить'); podmen++; await r.fulfill({ response: o, body: t.replace(LOM, 'q.kod === kod') }); });
  const A = await ctx.newPage(), B = await ctx.newPage(), U = URL0 + (URL0.includes('?') ? '&' : '?') + 'svyaz=vkladki'; for (const [n, p] of [['хозяин', A], ['друг', B]]) p.on('pageerror', e => osh.push(n + ': ' + e.message));
  const zvat = async () => { await A.goto(U + '&profil=a&polya=karusel'); await A.waitForSelector('button[data-m="drug"]', { timeout: 60000 }); await A.click('button[data-m="drug"]'); { const kto = await A.$('#menu .glavd'); if (kto) await A.click('button[data-m="d_kto"]'); } await A.click('button[data-m="d_pozvat"]'); /* играли уже — новый зов за «Сменить» */
    await A.waitForFunction(() => window.__onlajn.sost().kod, null, { timeout: 15000 }); const kod = await A.evaluate(() => window.__onlajn.sost().kod); await B.goto(U + '&profil=b&drug=' + kod); return kod; };
  const idet = ms => Promise.all([A, B].map(p => p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 8 && !document.querySelector('#konec').classList.contains('on'), null, { timeout: ms }))).then(() => true, () => false);
  const kod1 = await zvat(); nd(await idet(40000), 'встреча 1: друг вошёл по коду, партия идёт', 'vhod');
  // рука хозяина бьёт в Ядро, когда хватает сил; рука друга сливает Ядро каплями — партия кончается быстро (как test_svob_dvoe)
  await A.evaluate(() => { window.__bot = setInterval(() => { const s = window.__onlajn.sost(); if (!s.igra) return; const S = s.K, P = window.__neon.P; if (s.tc > 900) for (const d of S.doma) if (d.vlad === 2) d.n = Math.min(d.n, 3); /* тест про счёт пары, а не про бой: после 30 с игры друг слабеет, и партия кончается на любой машине */ const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 4); if (!moi.length) return;
    const hq = S.doma.find(d => d.tip === 'hq' && d.vlad !== 1), sila = moi.reduce((a, d) => a + Math.floor(d.n / 2), 0), slat = (d, c) => window.__onlajn.ON.poslat(S, null, d.id, -1, false, { x: c.x, y: c.y, cel: -1 });
    if (hq && sila > (hq.n + 6) * (P.doma.hq.bronya || 1) * 1.4) { for (const d of moi) slat(d, hq); return; }
    const cel = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq').map(c => ({ c, L: Math.min(...moi.map(m => Math.hypot(m.x - c.x, m.y - c.y))) })).sort((p, q) => p.c.n + p.L * 2 - (q.c.n + q.L * 2))[0];
    if (cel) for (const d of moi.slice().sort((p, q) => Math.hypot(p.x - cel.c.x, p.y - cel.c.y) - Math.hypot(q.x - cel.c.x, q.y - cel.c.y)).slice(0, 3)) slat(d, cel.c); else if (hq) for (const d of moi) slat(d, hq); }, 300); });
  await B.evaluate(() => { window.__bot = setInterval(() => { const s = window.__onlajn.sost(); if (!s.igra) return; const S = s.V, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); if (!hq || hq.n < 2) return;
    const c = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq').sort((p, q) => Math.hypot(p.x - hq.x, p.y - hq.y) - Math.hypot(q.x - hq.x, q.y - hq.y))[0]; if (c) window.__onlajn.ON.poslat(S, null, hq.id, -1, false, { x: c.x, y: c.y, cel: -1 }); }, 350); });
  const t0 = Date.now(); let kon = null;
  let takt = -1, stoit = Date.now(); // срок — по тактам поля: 90 с игры или 40 с без единого такта. Настенные часы на занятой машине GitHub краснели при живой игре
  while (Date.now() - t0 < 330000) { const tc = await A.evaluate(() => window.__onlajn.sost().tc); if (tc !== takt) { takt = tc; stoit = Date.now(); } if (takt > 2700 || Date.now() - stoit > 40000) break; await A.waitForTimeout(500); const r = await Promise.all([A, B].map(p => p.evaluate(() => ({ on: document.querySelector('#konec').classList.contains('on'), kl: document.querySelector('#konec').className, set: (document.querySelector('#ktext .setp') || {}).textContent || '', vs: (document.querySelector('#ktext .vsego') || {}).textContent || '' })))); if (r[0].on && r[1].on) { kon = r; break; } }
  await Promise.all([A, B].map(p => p.evaluate(() => clearInterval(window.__bot)))); const dl1 = Math.round((Date.now() - t0) / 1000);
  const hPob = kon && /pobeda/.test(kon[0].kl), gPob = kon && /pobeda/.test(kon[1].kl); nd(kon && hPob !== gPob, kon ? `партия 1 за ${dl1} с, итог разный: хозяин «${kon[0].kl}», друг «${kon[1].kl}»` : `партия 1 не кончилась: такт ${takt}, прошло ${Math.round((Date.now() - t0) / 1000)} с`, 'itog');
  const ozh = hPob ? ['Сет: ●○ : ○○', 'Сет: ○○ : ●○'] : ['Сет: ○○ : ●○', 'Сет: ●○ : ○○'];
  if (kon && !slomat) { nd(kon[0].set === ozh[0] && kon[1].set === ozh[1], `точки сета на итоге зеркально: хозяин «${kon[0].set}», друг «${kon[1].set}»`, 'tochki');
    nd(kon[0].vs === (hPob ? 'Всего 1:0' : 'Всего 0:1') && kon[1].vs === (hPob ? 'Всего 0:1' : 'Всего 1:0'), `счёт за всё время мелко: «${kon[0].vs}» / «${kon[1].vs}»`, 'vsego'); }
  // встреча 2: хозяин открывает игру заново и зовёт новым кодом (как Роман и Давид на другой вечер)
  let kod2 = '', sch = null;
  if (kon) { if (!slomat) await A.evaluate(() => { const z = JSON.parse(localStorage.getItem('neon_scheta')); delete z.set; localStorage.setItem('neon_scheta', JSON.stringify(z)); }); /* телефон хозяина забыл сет (новый телефон): сет обязан вернуться с телефона друга */ kod2 = await zvat(); const v2 = await idet(40000); sch = v2 ? await Promise.all([A, B].map(p => p.evaluate(() => window.__onlajn.sost().schet.join(':')))) : null;
    const zh = hPob ? ['1:0', '0:1'] : ['0:1', '1:0'];
    nd(v2 && kod2 !== kod1 && sch && sch[0] === zh[0] && sch[1] === zh[1], `новая встреча новым кодом (${kod1} → ${kod2}): счёт вечера продолжается — хозяин ${sch ? sch[0] : '—'}, друг ${sch ? sch[1] : '—'} (ждали ${zh.join(' / ')})`, 'novyj_kod');
    if (v2 && !slomat) { await A.waitForTimeout(1500); const st = await Promise.all([A, B].map((p, i) => p.evaluate(pr => { try { const z = JSON.parse(localStorage.getItem('neon_schet' + pr)); return Object.entries(z.set || {}).map(([k, v]) => v.join(':')).join(','); } catch (_) { return '?'; } }, i ? 'b' : 'a')));
      nd(st[0] === (hPob ? '1:0' : '0:1') && st[1] === (hPob ? '0:1' : '1:0'), `хозяин забыл сет — сет вернулся с телефона друга, у обоих зеркально: хозяин ${st[0]}, друг ${st[1]}`, 'set_zerkalo'); } }
  nd(!osh.length, 'ошибок страниц нет' + (osh.length ? ': ' + [...new Set(osh)].slice(0, 2).join(' | ') : ''), 'oshibki'); await ctx.close(); return { Q, dl1, podmen }; }
const q = await para(false); R.push(...q.Q);
let samo = 'пропущена (BEZ_SAMO)', samoOk = true;
if (!process.env.BEZ_SAMO) { const s = await para(true), r = s.Q.find(x => x[2] === 'novyj_kod'), doR = s.Q.filter(x => x[2] === 'vhod' || x[2] === 'itog').every(x => x[0]); samoOk = s.podmen >= 1 && doR && r && !r[0];
  samo = samoOk ? `красная, как надо (подмен ${s.podmen}): ${r[1]}` : `НЕ сработала: подмен ${s.podmen}; ` + s.Q.map(x => (x[0] ? 'ok ' : 'ПРОВАЛ ') + x[1]).join(' | '); }
let provalov = samoOk ? 0 : 1; for (const [ok, t] of R) { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) provalov++; }
console.log(`ПАСПОРТ: заказано модуль schet.js + 2 пары вкладок (сет пары и самопроверка), по партии и новой встрече; вышло: проверок ${R.length}, партия 1 за ${q.dl1} с; самопроверка: ${samo}; ${Math.round((Date.now() - t00) / 1000)} с`);
console.log(provalov ? `svob_set_pary: ПРОВАЛОВ ${provalov}` : `svob_set_pary: ок, проверок ${R.length + (process.env.BEZ_SAMO ? 0 : 1)}`);
await b.close(); if (srv) srv.close(); process.exit(provalov ? 1 : 0);
