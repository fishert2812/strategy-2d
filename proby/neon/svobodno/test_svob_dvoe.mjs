// test_svob_dvoe: дуэль в двух вкладках пробы «Свободный выстрел» (доска, строка 6). Настоящий браузер, связь вкладочная (?svyaz=vkladki).
// Хозяин зовёт, друг входит по коду. Партия 1: руки-роботы, хозяин сильнее; итог у обоих (у одного победа, у другого нет).
// Реванш в одно касание: «Реванш» жмёт только друг; у обоих идёт новая партия с начала, поля совпадают такт в такт; счёт вечера 1:0 у обоих.
// Друг перезагружает страницу — возвращается в партию, счёт цел. Друг сдаётся — у хозяина «Реванш» стал «Позвать снова», касание зовёт заново.
// «Колода законов дуэли» (галочка sv_koloda у хозяина): карта и законы сторон одни у обоих; «Сменить закон» видит только проигравший; после его касания реванш идёт с новой парой.
// Самопроверка: вторая пара вкладок получает onlajn.js с нарочно сломанным реваншем (письмо «ещё» не читается) — проверка «реванш начался» обязана дать красное.
// Запуск: node proby/neon/svobodno/test_svob_dvoe.mjs [адрес /neon/svobodno/]; PW — путь к playwright, CHROME — браузер; BEZ_SAMO=1 — без самопроверки.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const DIR = path.dirname(fileURLToPath(import.meta.url)), KOREN = path.resolve(DIR, '../../..'), t00 = Date.now();
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
let srv = null, URL0 = process.argv[2];
if (!URL0) { const PROBY = path.join(KOREN, 'proby'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
  srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`; }
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const LOM = "if (m.t === 'esche') {"; // строка onlajn.js, которая читает письмо «ещё»; в самопроверке её ломаем
// Одна пара вкладок: партия, итог, реванш. Возвращает список [ок, текст] и числа паспорта.
async function para(slomat) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', ...(slomat ? { serviceWorkers: 'block' } : {}) }), osh = []; let podmen = 0; /* в самопроверке сервис-воркер закрыт: файл, который он отдаёт сам, подменить нельзя (так самопроверка упала в CI) */ const R = [], nado = (ok, t, klyuch) => R.push([!!ok, t, klyuch]);
  if (slomat) await ctx.route('**/onlajn.js*', async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(LOM)) throw new Error('в onlajn.js нет строки чтения письма «ещё» — самопроверку надо обновить'); podmen++; await r.fulfill({ response: o, body: t.replace(LOM, "if (m.t === 'esche_slomano') {") }); });
  if (!slomat) await ctx.addInitScript(() => { try { localStorage.setItem('sv_neon_opyty', JSON.stringify({ sv_koloda: 'vkl' })); } catch (_) {} }); /* «Колода законов дуэли» (доска, строка 11): галочка хозяина идёт другу */
  const A = await ctx.newPage(), B = await ctx.newPage(), U = URL0 + (URL0.includes('?') ? '&' : '?') + 'svyaz=vkladki'; for (const [n, p] of [['хозяин', A], ['друг', B]]) p.on('pageerror', e => osh.push(n + ': ' + e.message));
  await A.goto(U + '&profil=a&polya=' + (process.env.POLE || 'karusel')); /* поле задано: длина партии 1 не гуляет */ await A.waitForSelector('button[data-m="drug"]', { timeout: 60000 }); await A.click('button[data-m="drug"]'); await A.click('button[data-m="d_pozvat"]');
  await A.waitForFunction(() => window.__onlajn.sost().kod, null, { timeout: 15000 }); const kod = await A.evaluate(() => window.__onlajn.sost().kod); await B.goto(U + '&profil=b&drug=' + kod);
  const idet = ms => Promise.all([A, B].map(p => p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 8 && !document.querySelector('#konec').classList.contains('on'), null, { timeout: ms }))).then(() => true, () => false);
  nado(await idet(40000), 'друг вошёл по коду, партия идёт у обоих', 'vhod');
  const bot = (p, sil, kazhdye) => p.evaluate(([sil, kazhdye]) => { window.__bot = setInterval(() => { const s = window.__onlajn.sost(); if (!s.igra) return; const S = s.rol === 'g' ? s.V : s.K, moi = S.doma.filter(d => d.vlad === 1); if (!moi.length) return;
    const cely = S.doma.filter(d => d.vlad !== 1).map(c => ({ c, L: Math.min(...moi.map(m => Math.hypot(m.x - c.x, m.y - c.y))) })).sort((p, q) => p.c.n + p.L * 2 - (q.c.n + q.L * 2));
    for (const { c } of cely.slice(0, 2)) { let k = 0; for (const d of moi.slice().sort((p, q) => Math.hypot(p.x - c.x, p.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y)).slice(0, sil)) if (d.n >= 4) k += window.__onlajn.ON.poslat(S, null, d.id, -1, false, { x: c.x, y: c.y, cel: -1 }); if (k) break; } }, kazhdye); }, [sil, kazhdye]);
  // рука хозяина в партии 1: берёт ближние планеты, а когда половин его планет хватает на Ядро друга с бронёй — бьёт в Ядро со всех планет разом
  const shturm = p => p.evaluate(() => { window.__bot = setInterval(() => { const s = window.__onlajn.sost(); if (!s.igra) return; const S = s.rol === 'g' ? s.V : s.K, P = window.__neon.P, moi = S.doma.filter(d => d.vlad === 1 && d.n >= 4); if (!moi.length) return;
    const hq = S.doma.find(d => d.tip === 'hq' && d.vlad !== 1), sila = moi.reduce((a, d) => a + Math.floor(d.n / 2), 0), slat = (d, c) => window.__onlajn.ON.poslat(S, null, d.id, -1, false, { x: c.x, y: c.y, cel: -1 });
    if (hq && sila > (hq.n + 6) * (P.doma.hq.bronya || 1) * 1.4) { for (const d of moi) slat(d, hq); return; }
    const cel = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq').map(c => ({ c, L: Math.min(...moi.map(m => Math.hypot(m.x - c.x, m.y - c.y))) })).sort((p, q) => p.c.n + p.L * 2 - (q.c.n + q.L * 2))[0];
    if (cel) for (const d of moi.slice().sort((p, q) => Math.hypot(p.x - cel.c.x, p.y - cel.c.y) - Math.hypot(q.x - cel.c.x, q.y - cel.c.y)).slice(0, 3)) slat(d, cel.c); else if (hq) for (const d of moi) slat(d, hq); }, 300); });
  // рука друга в партии 1: сливает своё Ядро каплями в ближнюю чужую планету (так проигрывал живой новичок 14.12) — Ядро пустое, хозяин берёт его быстро
  const sliv = p => p.evaluate(() => { window.__bot = setInterval(() => { const s = window.__onlajn.sost(); if (!s.igra) return; const S = s.rol === 'g' ? s.V : s.K, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); if (!hq || hq.n < 2) return;
    const c = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq').sort((p, q) => Math.hypot(p.x - hq.x, p.y - hq.y) - Math.hypot(q.x - hq.x, q.y - hq.y))[0]; if (c) window.__onlajn.ON.poslat(S, null, hq.id, -1, false, { x: c.x, y: c.y, cel: -1 }); }, 350); });
  const stop = () => Promise.all([A, B].map(p => p.evaluate(() => clearInterval(window.__bot))));
  await shturm(A); await sliv(B); /* друг в партии 1 не ходит: хозяин берёт поле быстро */ const t0 = Date.now(); let kon = null;
  while (Date.now() - t0 < 150000) { await A.waitForTimeout(500); const r = await Promise.all([A, B].map(p => p.evaluate(() => ({ on: document.querySelector('#konec').classList.contains('on'), kl: document.querySelector('#konec').className, schet: document.querySelector('#ktext').textContent })))); if (r[0].on && r[1].on) { kon = r; break; } }
  await stop(); const dl1 = Math.round((Date.now() - t0) / 1000);
  nado(kon && /pobeda/.test(kon[0].kl) !== /pobeda/.test(kon[1].kl), kon ? `партия 1 кончилась за ${dl1} с, итог у обоих и он разный: хозяин «${kon[0].kl}», друг «${kon[1].kl}»` : 'партия 1 не кончилась за 150 с', 'itog');
  const karta = () => Promise.all([A, B].map(p => p.evaluate(() => ({ kz: window.__onlajn.sost().kz, z: window.__sv.zakony(), sm: !!document.querySelector('#ktext .kzsm') })))); let k1 = null;
  if (kon && !slomat) { k1 = await karta(); const [a, g] = k1;
    nado(a.kz && g.kz && a.kz.join() === g.kz.join() && a.z && g.z && a.z.join() === g.z.join() && a.z[0] !== a.z[1], `колода: карта и законы сторон одни у обоих: хозяин ${JSON.stringify(a.kz)} ${a.z}, друг ${JSON.stringify(g.kz)} ${g.z}`, 'karta');
    nado(g.sm && !a.sm, `«Сменить закон» видит только проигравший: друг ${g.sm}, хозяин ${a.sm}`, 'smena_vid');
    if (g.sm) { await B.evaluate(() => document.querySelector('#ktext .kzsm').click()); await A.waitForTimeout(700); } }
  if (kon) await B.evaluate(() => document.getElementById('esche').click()); // реванш в одно касание: жмёт только друг, хозяин не трогает экран
  const rev = !!kon && await idet(slomat ? 8000 : 25000); nado(rev, 'реванш в одно касание: «Реванш» нажал только друг — у обоих идёт новая партия', 'revansh');
  let takty = 0, raz = 0, tNov = null;
  if (rev && k1) { const [a, g] = await karta(); nado(a.kz && g.kz && a.kz.join() === g.kz.join() && a.kz[0] >> 1 !== k1[0].kz[0] >> 1 && a.kz[1] === 4 && a.z.join() === g.z.join(), `проигравший сменил закон: новая карта у обоих ${JSON.stringify(a.kz)} / ${JSON.stringify(g.kz)}, законы ${a.z} (были ${k1[0].z})`, 'smena'); }
  if (rev) { tNov = await Promise.all([A, B].map(p => p.evaluate(() => +window.__onlajn.sost().K.t.toFixed(1)))); nado(tNov[0] < 15 && tNov[1] < 15, `партия реванша начата с начала: время поля ${tNov[0]} / ${tNov[1]} с`, 'snachala');
    await bot(A, 2, 700); await bot(B, 2, 700); await A.waitForTimeout(6000); await stop();
    const [sa, sg] = await Promise.all([A, B].map(p => p.evaluate(() => window.__onlajn.sost().sled))); for (const k in sa) if (sg[k]) { takty++; if (sa[k] !== sg[k]) raz++; }
    nado(takty > 20 && raz === 0, `поля реванша у хозяина и друга совпадают: общих тактов ${takty}, разных ${raz}`, 'pole'); }
  if (rev && !slomat) { const sch = () => Promise.all([A, B].map(p => p.evaluate(() => window.__onlajn.sost().schet))); let [sa, sb] = await sch();
    nado(sa[0] === 1 && sa[1] === 0 && sb[0] === 0 && sb[1] === 1, `счёт вечера у обоих: хозяин ${sa.join(':')}, друг ${sb.join(':')}`, 'schet');
    await B.reload(); const vern = await B.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 8, null, { timeout: 40000 }).then(() => true, () => false); sb = vern ? await B.evaluate(() => window.__onlajn.sost().schet) : [-1, -1];
    const dg = vern ? '' : ' ' + JSON.stringify(await Promise.all([A, B].map(p => p.evaluate(() => { const s = window.__onlajn.sost(); return { rol: s.rol, igra: s.igra, tik: s.tik, vozvrat: s.vozvrat, kod: s.kod, konec: document.querySelector('#konec').className, menu: document.querySelector('#menu').className, zap: localStorage.getItem('neon_drug') }; }))));
    if (vern && k1) { const [a, g] = await karta(); nado(g.kz && a.kz.join() === g.kz.join() && g.z && a.z.join() === g.z.join(), `после перезагрузки друга карта и законы целы: ${JSON.stringify(g.kz)} ${g.z}`, 'karta_vozvrat'); }
    nado(vern && sb[0] === 0 && sb[1] === 1, `друг перезагрузил страницу посреди реванша: вернулся в партию, счёт вечера цел (${sb.join(':')})${dg}`, 'perezagruzka');
    // друг сдаётся: пауза, «Сдаться», «Точно?» — у хозяина итог, «Реванш» стал «Позвать снова», касание ведёт к зову со своим кодом
    let sdal = false; for (let i = 0; i < 5 && !sdal; i++) { await B.waitForTimeout(600); await B.evaluate(() => document.getElementById('pz').click()); sdal = await B.waitForSelector('[data-m="d_sdatsya"]', { timeout: 2500 }).then(() => true, () => false); } /* сразу после возврата пауза может не открыться с первого касания */
    if (sdal) { await B.click('[data-m="d_sdatsya"]'); await B.waitForTimeout(900); await B.click('[data-m="d_sdatsya"]'); }
    const kn = await A.waitForFunction(() => document.querySelector('#konec').classList.contains('on') && window.__onlajn.sost().ushel, null, { timeout: 15000 }).then(() => A.evaluate(() => document.getElementById('esche').textContent), () => null);
    nado(kn === 'Позвать снова', `друг сдался: у хозяина итог и кнопка «${kn}»`, 'pozvat');
    if (kn) { await A.evaluate(() => document.getElementById('esche').click()); const z = await A.waitForFunction(() => { const s = window.__onlajn.sost(); return s.rol === 'h' && s.kod && !s.igra; }, null, { timeout: 15000 }).then(() => true, () => false); const k2 = z ? await A.evaluate(() => window.__onlajn.sost().kod) : ''; nado(z && k2 !== kod, `«Позвать снова»: хозяин зовёт заново, код новый (${k2})`, 'snova'); } }
  nado(!osh.length, 'ошибок страниц нет' + (osh.length ? ': ' + [...new Set(osh)].slice(0, 2).join(' | ') : ''), 'oshibki'); await ctx.close(); return { R, dl1, takty, raz, podmen }; }
let provalov = 0; const q = await para(false); for (const [ok, t] of q.R) { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) provalov++; }
let samo = 'пропущена (BEZ_SAMO)';
if (!process.env.BEZ_SAMO) { const s = await para(true), r = s.R.find(x => x[2] === 'revansh'), doRev = s.R.filter(x => x[2] === 'vhod' || x[2] === 'itog').every(x => x[0]); const ok = s.podmen >= 2 && doRev && r && !r[0]; if (!ok) console.log(`    самопроверка подробно: подмен onlajn.js ${s.podmen} (надо 2), партия 1 за ${s.dl1} с; ` + s.R.map(x => (x[0] ? 'ok ' : 'ПРОВАЛ ') + x[2]).join(', ')); samo = ok ? 'сломанный реванш — красное' : 'сломанный реванш НЕ дал красного'; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + 'самопроверка: письмо «ещё» не читается — партия 1 проходит, проверка «реванш начался» красная'); if (!ok) provalov++; }
console.log(`ПАСПОРТ: заказано 2 пары вкладок (дуэль с реваншем и самопроверка), по партии и реваншу; вышло: партия 1 за ${q.dl1} с, тактов реванша сверено ${q.takty}, разных ${q.raz}; самопроверка: ${samo}; ${Math.round((Date.now() - t00) / 1000)} с`);
console.log(provalov ? `svob_dvoe: ПРОВАЛОВ ${provalov}` : `svob_dvoe: ок, проверок ${q.R.length + (process.env.BEZ_SAMO ? 0 : 1)}`);
await b.close(); if (srv) srv.close(); process.exit(provalov ? 1 : 0);
