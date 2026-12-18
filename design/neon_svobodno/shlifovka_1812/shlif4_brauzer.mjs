// Шлифовка 4 (18.12) в браузере: ответ на непринятый жест. node shlif4_brauzer.mjs [адрес сайта]
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execSync } from 'node:child_process';
const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), PROBY = path.join(KOREN, 'proby'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const URL0 = process.argv[2] || `http://127.0.0.1:${srv.address().port}/neon/svobodno/`; // node final_brauzer.mjs [адрес сайта]
const b = await pw.chromium.launch({ args: ['--no-sandbox'] }), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
const zap = { neon_prolet: 1, neon_blok: { blok: 2, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, neon_partij: 30, sv_neon_opyty: {} };
await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
await p.goto(URL0 + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && window.__sv && document.querySelector('#menu.on'), null, { timeout: 60000 });
await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 30); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t >= 0.5, null, { timeout: 30000 });
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const sc = await p.evaluate(() => { const S = window.__neon.S, E = window.__sv.vEkran; S.botT = 1e9; const h = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); h.n = 40; let pust = null; for (let x = -4; x <= 4 && !pust; x += 0.5) for (let y = -6; y <= 6 && !pust; y += 0.5) if (S.doma.every(d => Math.hypot(d.x - x, d.y - y) > 2.6)) pust = [x, y]; return { h: E(h.x, h.y), h2: E(h.x + 0.6, h.y), pust: E(pust[0], pust[1]) }; });
const sost = () => p.evaluate(() => { const S = window.__neon.S, h = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); return { n: Math.round(h.n), v: S.voiny.filter(w => w.vlad === 1).length + h.ochered.length }; });
// 1. тянул внутри своей планеты и отпустил на ней — отмена; следующий тычок в пустое место залпа не шлёт
await p.mouse.move(sc.h[0], sc.h[1]); await p.mouse.down(); await p.mouse.move(sc.h2[0], sc.h2[1], { steps: 5 }); await p.waitForTimeout(250); await p.mouse.up(); await p.waitForTimeout(800);
const a0 = await sost(); await p.mouse.move(sc.pust[0], sc.pust[1]); await p.mouse.down(); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(800); const a1 = await sost();
nado(a1.v === 0 && a1.n >= a0.n, `тяга внутри своей планеты — отмена: тычок в пустое место после неё залпа не дал (в Ядре ${a0.n} → ${a1.n}, искр ${a1.v})`);
// 2. чистый тычок по своей планете по-прежнему выбирает её: второй тычок в пустое место шлёт залп
await p.waitForTimeout(700); await p.mouse.move(sc.h[0], sc.h[1]); await p.mouse.down(); await p.waitForTimeout(120); await p.mouse.up(); await p.waitForTimeout(800);
const b0 = await sost(); await p.mouse.move(sc.pust[0], sc.pust[1]); await p.mouse.down(); await p.waitForTimeout(300); await p.mouse.up(); await p.waitForTimeout(500); const b1 = await sost();
nado(b1.v > 0 || b1.n < b0.n - 5, `чистый тычок выбирает планету, как раньше: второй тычок дал залп (в Ядре ${b0.n} → ${b1.n}, искр ${b1.v})`);
// 3. тычок в пустое место без выбора: ошибок нет, залпа нет
await p.waitForTimeout(2500); const c0 = await sost(); await p.mouse.move(sc.pust[0], sc.pust[1]); await p.mouse.down(); await p.waitForTimeout(100); await p.mouse.up(); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/shlif4_pusto.png' }); const c1 = await sost();
nado(c1.n >= c0.n - 1, `тычок в пустое место без выбора залпа не шлёт (в Ядре ${c0.n} → ${c1.n})`); nado(!osh.length, 'ошибок страницы нет' + (osh.length ? ': ' + osh[0] : ''));
console.log('паспорт: заказано 3 сцены жестов (отмена тягой, выбор тычком, пустое место), уровень 2.1, партий в памяти 30 (подсказки молчат); провалов ' + plokho.length); await b.close(); srv.close(); process.exit(plokho.length ? 1 : 0);
