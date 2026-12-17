// Живая проверка в браузере (17.12): урок 1.4, палец шлёт залпы только в ничьи планеты 26 с — соперник не целит в Ядро, поражения нет, ошибок страницы нет.
// node zhivaya.mjs — свой сервер, 390×844. Кадр: /tmp/uchenik_14.png.
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execSync } from 'node:child_process';
const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), PROBY = path.join(KOREN, 'proby'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
const b = await pw.chromium.launch({ args: ['--no-sandbox'] }), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
const zap = { neon_prolet: 1, neon_blok: { blok: 1, uroven: 3, proigr: 0, vBloke: 0, boss: 0 }, neon_partij: 3 };
await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
await p.goto(URL0 + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && window.__sv && document.querySelector('#menu.on'), null, { timeout: 60000 });
await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 30); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t >= 0.5, null, { timeout: 30000 });
let vYadro = null, t = 0, hodov = 0;
while (t < 26) { const q = await p.evaluate(() => { const S = window.__neon.S, P = window.__neon.P, E = window.__sv.vEkran; const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), moi = S.doma.filter(d => d.vlad === 1 && d.n >= 4).sort((a, b) => b.n - a.n)[0], ch = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq').sort((a, b) => a.n - b.n)[0];
    return { t: S.t, itog: S.itog, uch: P.uchenik, bil: !!S.bilYadro, vHq: S.voiny.some(w => w.vlad === 2 && w.cel === hq.id), a: moi && E(moi.x, moi.y), c: ch && E(ch.x, ch.y) }; });
  t = q.t; if (q.vHq && vYadro == null) vYadro = q.t; if (q.itog) { console.log('  партия кончилась на', q.t.toFixed(1), 'итог', q.itog); break; }
  if (q.uch == null) { console.log('  ПРОВАЛ: P.uchenik не задан на уроке 1.4'); break; }
  if (q.a && q.c && hodov * 2.2 < q.t) { hodov++; await p.mouse.move(q.a[0], q.a[1]); await p.mouse.down(); await p.mouse.move(q.c[0], q.c[1], { steps: 6 }); await p.waitForTimeout(250); await p.mouse.up(); }
  await p.waitForTimeout(300); }
await p.screenshot({ path: '/tmp/uchenik_14.png' }); const k = await p.evaluate(() => ({ t: window.__neon.S.t, itog: window.__neon.S.itog, uch: window.__neon.P.uchenik, bil: !!window.__neon.S.bilYadro }));
console.log(`паспорт: заказан урок 1.4, 26 с игры пальцем; вышло ${k.t.toFixed(1)} с, жестов ${hodov}, правило ${k.uch} с, итог ${k.itog}, соперник целил в Ядро: ${vYadro == null ? 'нет' : 'на ' + vYadro.toFixed(1) + ' с'}, игрок бил в Ядро: ${k.bil}, ошибок страницы ${osh.length}${osh.length ? ': ' + osh[0] : ''}`);
await b.close(); srv.close(); process.exit(k.itog === 2 || vYadro != null && !k.bil || osh.length || k.uch == null ? 1 : 0);
