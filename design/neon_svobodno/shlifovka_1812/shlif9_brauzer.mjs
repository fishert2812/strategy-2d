// Шлифовка 9 (18.12) в браузере: блики поля (угольки пороха) одной пачкой. node shlif9_brauzer.mjs [адрес сайта]
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execSync } from 'node:child_process';
const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), PROBY = path.join(KOREN, 'proby'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const URL0 = process.argv[2] || `http://127.0.0.1:${srv.address().port}/neon/svobodno/`; // node final_brauzer.mjs [адрес сайта]
const b = await pw.chromium.launch({ args: ['--no-sandbox'] }), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
const zap = { neon_prolet: 1, neon_blok: { blok: 2, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, neon_partij: 30, sv_neon_opyty: { sv_poroh: 'vkl' } };
await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
await p.goto(URL0 + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && window.__sv && document.querySelector('#menu.on'), null, { timeout: 60000 });
await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 30); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t >= 0.5, null, { timeout: 30000 });
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const zamer = por => p.evaluate(async por => { const S = window.__neon.S, I = window.__neon.info; S.botT = 1e9; let pl = 0; for (const d of S.doma) if (d.tip !== 'hq') { d.por = por ? [0, 20, 20] : [0, 0, 0]; pl++; } const a = []; for (let i = 0; i < 30; i++) { await new Promise(r => requestAnimationFrame(r)); a.push(I.render.calls); } a.sort((x, y) => x - y); return { pl, v: a[15], bl: window.__sv.pricel().bliki || { n: window.__sv.pricel().blik } }; }, por);
const bez = await zamer(0), s = await zamer(1); await p.screenshot({ path: '/tmp/shlif9_poroh.png' }); const bez2 = await zamer(0);
nado(s.pl >= 3 && s.bl.n >= s.pl * 6, `порох лежит на ${s.pl} планетах, угольков в кадре ${s.bl.n}`);
nado(s.v - bez.v <= 2, `вызовов рисования на кадр без пороха ${bez.v}, с порохом ${s.v}: прибавка не больше 2`);
nado(s.bl.dinam && s.bl.vidna && s.bl.mest >= s.bl.n, `пачка бликов: мест ${s.bl.mest}, росла ${s.bl.rosla} раз, данные помечены как меняющиеся`);
nado(bez2.bl.n === 0 && !bez2.bl.vidna, `порох убран — пачка пуста и не рисуется (бликов ${bez2.bl.n})`);
nado(!osh.length, 'ошибок страницы нет' + (osh.length ? ': ' + osh[0] : ''));
console.log(`паспорт: заказано 3 замера по 30 кадров (без пороха, порох на всех планетах, снова без), уровень 2.1; на деле планет ${s.pl}, угольков ${s.bl.n}, вызовов ${bez.v} → ${s.v}; провалов ${plokho.length}`);
await b.close(); srv.close(); process.exit(plokho.length ? 1 : 0);
