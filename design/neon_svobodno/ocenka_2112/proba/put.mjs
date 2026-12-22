// Путь целиком в браузере: партия уровня 2.5 (счёт идёт сам) → победа после качания → запись в телефоне → венец на карте и строка в шторке звезды.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const PROBY = '/home/user/strategy-2d/proby', MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const url = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'ru-RU' }), p = await c.newPage(); const osh = []; p.on('pageerror', e => osh.push(String(e)));
await c.addInitScript(() => { if (sessionStorage.getItem('raz')) return; sessionStorage.setItem('raz', 1); const z = { neon_blok: { blok: 2, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: { '1.1': 3, '1.2': 2, '1.3': 3, '1.4': 1, '1.5': 2, '2.1': 1, '2.2': 2 } }; for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); });
await p.goto(url + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 30000 });
await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 500);
const r = await p.evaluate(() => new Promise(ok => { const N = window.__neon; let zabral = false, pik = 0, nich = [];
  const tik = () => { const S = N.S; if (!S || S.t < 0.1) return requestAnimationFrame(tik); const ya = S.doma.find(d => d.vlad === 1 && d.tip === 'hq') || S.doma.find(d => d.vlad === 1);
    if (!pik && S.t < 16 && S.t > 9) { for (const d of S.doma) if (d.vlad === 2 && d.tip !== 'hq') { d.vlad = 1; nich.push(d); } pik = 1; } /* игрок ведёт */
    if (S.t >= 16 && !zabral) { for (const d of S.doma) if (d !== ya && d.vlad === 1) { d.vlad = 2; d.n = Math.max(d.n, 14); } zabral = true; } /* яма */
    if (S.t >= 24 && pik === 1) { for (const d of S.doma) if (d.tip !== 'hq') d.vlad = 1; pik = 2; } /* вышел вперёд */
    if (S.t >= 30 && !S.itog) N.konec(1, 1); if (S.itog) return ok({ t: S.t, oc: { greben: S.oc.greben, grebenDo: S.oc.grebenDo, yama: S.oc.yama } }); requestAnimationFrame(tik); }; tik(); }));
await p.waitForTimeout(4500); await p.screenshot({ path: '/tmp/kadr/put_itog.png' });
const zap = await p.evaluate(() => [localStorage.getItem('neon_oc_urovni'), [...document.querySelectorAll('.svoc')].map(e => e.textContent)]);
await p.reload(); await p.waitForFunction(() => window.__neon && window.__neon.gk && window.__neon.gk.kadrov() > 10, null, { timeout: 30000 }); await p.waitForTimeout(3500); await p.screenshot({ path: '/tmp/kadr/put_karta.png' });
const q = await p.evaluate(() => window.__neon.gk.tochka('2.3')); let kart = null; if (q) { const rc = await p.evaluate(() => { const r = document.querySelector('canvas.gk').getBoundingClientRect(); return [r.left, r.top]; }); await p.mouse.click(rc[0] + q.x, rc[1] + q.y); await p.waitForTimeout(1500); await p.screenshot({ path: '/tmp/kadr/put_vybor.png' }); kart = await p.evaluate(() => [...document.querySelectorAll('.svoc')].map(e => e.textContent)); await p.mouse.click(195, 790); await p.waitForTimeout(1200); kart = await p.evaluate(() => [...document.querySelectorAll('.svoc')].map(e => e.textContent)); await p.screenshot({ path: '/tmp/kadr/put_shtorka.png' }); }
console.log(JSON.stringify({ schet: r, zapis: zap, tochka: q && [Math.round(q.x), Math.round(q.y)], shtorka: kart, osh }));
await b.close(); srv.close();
