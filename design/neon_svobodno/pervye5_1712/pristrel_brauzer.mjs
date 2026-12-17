// «Пристрелка» в браузере (17.12): чистый телефон, урок 1.1, ?pristrel=1|0. Палец делает первый залп в серую планету; через несколько секунд соперник бьёт малым залпом в Ядро игрока:
// Ядро цело, на нём «−N». node pristrel_brauzer.mjs [1|0] — свой сервер, 390×844. Кадр /tmp/pristrel_<1|0>.png.
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execSync } from 'node:child_process';
const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), PROBY = path.join(KOREN, 'proby'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const URL0 = process.argv[3] || `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
const b = await pw.chromium.launch({ args: ['--no-sandbox'] }), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
const VKL = process.argv[2] !== '0';
await p.goto(URL0 + '?seed=5&test=1&pristrel=' + (VKL ? 1 : 0)); await p.waitForFunction(() => window.__neon && window.__sv, null, { timeout: 60000 }); await p.waitForTimeout(1500);
if (await p.evaluate(() => !!document.querySelector('#menu.on'))) { await p.click('[data-m="dalshe"]').catch(() => {}); await p.waitForTimeout(1200); await p.mouse.click(195, 30); }
await p.waitForFunction(() => window.__neon.S && window.__neon.S.doma && window.__neon.S.doma.length > 2, null, { timeout: 30000 }); await p.waitForTimeout(1500);
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const g = await p.evaluate(() => { const S = window.__neon.S, P = window.__neon.P, E = window.__sv.vEkran, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), c = S.doma.filter(d => !d.vlad).sort((a, b) => Math.hypot(a.x - hq.x, a.y - hq.y) - Math.hypot(b.x - hq.x, b.y - hq.y))[0]; return { ur: window.__neon.meta ? window.__neon.meta().ur : null, uch: P.uchenik, pr: P.pristrel || null, hq: hq.id, n0: hq.n, a: E(hq.x, hq.y), c: E(c.x, c.y) }; });
nado(g.uch != null && !!g.pr === VKL, `урок под защитой (${g.uch} с), «Пристрелка» ${g.pr ? JSON.stringify(g.pr) : 'выключена'} — заказано ${VKL ? 'вкл' : 'выкл'}`);
await p.mouse.move(g.a[0], g.a[1]); await p.mouse.down(); await p.mouse.move(g.c[0], g.c[1], { steps: 6 }); await p.waitForTimeout(250); await p.mouse.up();
let letelo = 0, tPr = null, minN = 99, kadr = false; for (let i = 0; i < 130; i++) { await p.waitForTimeout(100); const r = await p.evaluate(id => { const S = window.__neon.S; return { t: S.t, l: S.voiny.filter(w => w.vlad === 2 && w.cel === id).length, n: S.doma[id].n, vlad: S.doma[id].vlad, itog: S.itog }; }, g.hq); if (r.l && tPr == null) tPr = r.t; letelo = Math.max(letelo, r.l); minN = Math.min(minN, r.n); if (tPr != null && r.t > tPr + 1.2 && !kadr) { kadr = true; await p.screenshot({ path: `/tmp/pristrel_${VKL ? 1 : 0}.png` }); } if (r.itog) break; }
const k = await p.evaluate(id => ({ vlad: window.__neon.S.doma[id].vlad, itog: window.__neon.S.itog, t: window.__neon.S.t }), g.hq);
if (VKL) nado(tPr != null && letelo >= 1 && letelo <= g.pr.iskr && k.vlad === 1 && !k.itog, `соперник пристрелялся на ${tPr && tPr.toFixed(1)}-й секунде: в Ядро летело до ${letelo} искр (не больше ${g.pr.iskr}), Ядро цело, партия идёт`);
else nado(tPr == null && k.vlad === 1 && !k.itog, `без «Пристрелки» за ${k.t.toFixed(0)} с в Ядро игрока ничего не летело`);
nado(!osh.length, 'ошибок страницы нет' + (osh.length ? ': ' + osh[0] : ''));
console.log(`паспорт: заказан чистый телефон, урок 1.1, «Пристрелка» ${VKL ? 'вкл' : 'выкл'}; провалов ${plokho.length}`);
await b.close(); srv.close(); process.exit(plokho.length ? 1 : 0);
