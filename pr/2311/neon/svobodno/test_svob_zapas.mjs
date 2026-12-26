// svob_zapas, test_L173: выкладка и запас браузера. 23.12 на iPhone Романа новый sim.js встретился со старым strazhi.js — ошибка в каждом кадре боя.
// Сайт как у GitHub: файл живёт в запасе 10 минут. Старая и новая выкладки отличаются одной функцией: новый sim.js зовёт её из нового strazhi.js, как было с chasy.
// Запуск: PW=<playwright> node test_svob_zapas.mjs <пустая папка>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const T = process.argv[2], ZD = path.dirname(fileURLToPath(import.meta.url)), KOR = path.join(ZD, '../../..'), VID = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const sobrat = (imya, novaya, pechat) => { const d = path.join(T, imya), s = path.join(d, 'neon/svobodno'); fs.mkdirSync(path.join(d, 'zaplyv'), { recursive: true });
  fs.cpSync(ZD, s, { recursive: true, filter: f => !/test_|menu3|proba3/.test(path.relative(ZD, f)) }); fs.copyFileSync(path.join(KOR, 'proby/zaplyv/three.module.min.js'), path.join(d, 'zaplyv/three.module.min.js'));
  if (novaya) { fs.appendFileSync(path.join(s, 'strazhi.js'), '\nexport const novoeSlovo = () => 1;\n'); fs.appendFileSync(path.join(s, 'sim.js'), '\n(globalThis.__slovo = globalThis.__slovo || []).push(typeof STR.novoeSlovo);\n'); }
  if (pechat) execFileSync('python3', [path.join(KOR, 'tools/web/svob_zapas.py'), s, pechat], { stdio: 'pipe' }); return d; };
let papka = '', podmena = null, obrasheno = new Set();
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], p = u.endsWith('/') ? u + 'index.html' : u; obrasheno.add(q.url);
  const f = path.join(podmena && podmena(q.url) || papka, p); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': VID[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' }); r.end(b); }); });
await new Promise(o => srv.listen(0, '127.0.0.1', o)); const U = `http://localhost:${srv.address().port}/neon/svobodno/?posylka=test`;
const pw = await import(process.env.PW), br = await (pw.chromium || pw.default.chromium).launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
const telefon = async () => { const c = await br.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, locale: 'ru-RU' });
  await c.addInitScript(() => { for (const [k, v] of Object.entries({ sv_neon_blok: { blok: 3, uroven: 3, boss: 0 }, sv_neon_prolet: 1, sv_neon_zahodov: 90, sv_neon_partij: 90 })) if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(v)); }); return c; };
// Один заход: дом, потом бой. Ждём, пока страница встанет (и сама откроется заново, если нашла смесь).
const zahod = async (c, { zhdat = 0 } = {}) => { const p = await c.newPage(), osh = []; let otkr = 0; p.on('pageerror', e => osh.push(e.message)); p.on('domcontentloaded', () => otkr++); obrasheno = new Set(); await p.goto(U);
  const dom = () => p.waitForFunction(() => window.__neon && document.querySelector('#menu.on [data-m="dalshe"]'), null, { timeout: 60000 }); await dom();
  if (zhdat) { const t = Date.now(); while (otkr < 2 && Date.now() - t < zhdat) await p.waitForTimeout(250); await dom(); }
  const sost = await p.evaluate(() => ({ slovo: window.__slovo || [], pechati: Object.keys(window.__sb || {}), fajly: performance.getEntriesByType('resource').map(r => r.name).filter(x => /\.(js|json|css)(\?|$)/.test(x) && !/three\.module/.test(x)) }));
  await p.evaluate(() => document.querySelector('#menu.on [data-m="dalshe"]').click()); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 1, null, { timeout: 40000 });
  sost.zapas = sost.fajly.filter(x => !obrasheno.has(x.replace(/^https?:\/\/[^/]+/, ''))).map(x => x.replace(/.*svobodno\//, '')); sost.osh = osh; sost.otkr = otkr; await p.close(); return sost; };
let plokho = 0; const ok = (u, t) => { console.log(`  ${u ? 'ок' : 'ПРОВАЛ'} ${t}`); if (!u) plokho++; }, smes = s => s.slovo.length === 0 || s.slovo.some(x => x !== 'function') || s.pechati.length !== 1;
const A = sobrat('a', false, 'aaaaaaa'), B = sobrat('b', true, 'bbbbbbb'), A0 = sobrat('a0', false, ''), B0 = sobrat('b0', true, '');
{ const c = await telefon(); papka = A; const s1 = await zahod(c); papka = B; const s2 = await zahod(c); await c.close();
  ok(s1.pechati.join() === 'aaaaaaa' && !s1.osh.length, `старая выкладка: печать ${s1.pechati}, ошибок ${s1.osh.length}`);
  ok(!smes(s2) && s2.pechati[0] === 'bbbbbbb' && !s2.osh.length && s2.fajly.length > 60, `сразу после выкладки: файлов игры ${s2.fajly.length}, печать ${s2.pechati}, новая функция видна ${s2.slovo.join('/')}, ошибок ${s2.osh.length}`);
  ok(!s2.zapas.length, `из старого запаса взято файлов: ${s2.zapas.length} ${s2.zapas.slice(0, 5).join(' ')}`); }
{ // Открыл ровно в минуту выкладки: склад сайта ещё отдаёт один старый файл по новому адресу. Страница обязана заметить и открыться заново.
  const c = await telefon(); papka = B; let raz = 0; podmena = u => /svobodno\/strazhi\.js\?b=/.test(u) && raz++ < 1 ? A : null; const s = await zahod(c, { zhdat: 30000 }); podmena = null; await c.close();
  ok(raz >= 2 && s.otkr >= 2 && !smes(s), `один старый файл в минуту выкладки: страница открылась ${s.otkr} раза, печать ${s.pechati}, новая функция видна ${s.slovo.join('/')}`); }
{ // Самопроверка: та же выкладка без печатей обязана дать смесь.
  const c = await telefon(); papka = A0; await zahod(c); papka = B0; const s = await zahod(c); await c.close();
  ok(s.slovo.includes('undefined') && s.zapas.length > 5, `самопроверка: без svob_zapas.py новая функция ${s.slovo.join('/')}, из старого запаса ${s.zapas.length} файлов`); }
await br.close(); srv.close(); console.log(plokho ? `svob_zapas: ПРОВАЛ, ${plokho}` : 'svob_zapas: ок'); process.exit(plokho ? 1 : 0);
