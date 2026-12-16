// Жест пальцем по пробе «Свободный выстрел» и кадры посреди жеста.
// node palec.mjs '<сценарий json>' out_prefix [w h]
// сценарий: {"blok":{...}, "sek":2, "shagi":[{"iz":"hq"|id, "k":[x,y] (мир) | "kId":id, "dolya":0.5 (доля пути до цели), "derzhi_ms":300, "kadr":"имя", "otpusti":true}]}
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const SC = JSON.parse(process.argv[2] || '{}'), OUT = process.argv[3] || '/tmp/palec', W = +(process.argv[4] || 390), H = +(process.argv[5] || 844);
const PROBY = path.resolve(new URL('../../../proby', import.meta.url).pathname); // своя копия репозитория (worktree тоже)
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
const b = await pw.chromium.launch({ args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +(SC.dpr || 1), hasTouch: true, locale: 'ru-RU' });
const p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
const zap = { neon_prolet: 1, ...(SC.zapis || {}) }; if (SC.blok) zap.neon_blok = SC.blok;
await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zap);
await p.goto(url + '?seed=' + (SC.seed || 5) + '&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(W / 2, 30);
await p.waitForFunction(s => window.__neon.S.t >= s, SC.sek || 1, { timeout: 30000 }).catch(() => {});
const ekr = (x, y) => p.evaluate(([x, y]) => window.__sv.vEkran(x, y), [x, y]);
const dom = id => p.evaluate(id => { const S = window.__neon.S; const d = id === 'hq' ? S.doma.find(q => q.vlad === 1 && q.tip === 'hq') : id === 'hq2' ? S.doma.find(q => q.vlad === 2 && q.tip === 'hq') : S.doma[id]; return d && { x: d.x, y: d.y, id: d.id }; }, id);
if (SC.moi) await p.evaluate(ids => { for (const id of ids) { const d = window.__neon.S.doma[id]; d.vlad = 1; d.n = 15; } }, SC.moi);
const info = await p.evaluate(() => window.__neon.S.doma.map(d => ({ id: d.id, x: +d.x.toFixed(2), y: +d.y.toFixed(2), vlad: d.vlad, n: Math.floor(d.n), tip: d.tip })));
console.log(JSON.stringify(info));
for (const sh of SC.shagi || []) {
  const a = await dom(sh.iz ?? 'hq'); const [ax, ay] = await ekr(a.x, a.y);
  let tx, ty; if (sh.kId != null) { const c = await dom(sh.kId); const d = sh.dolya ?? 1; tx = a.x + (c.x - a.x) * d; ty = a.y + (c.y - a.y) * d; if (sh.vbok) { const L = Math.hypot(c.x - a.x, c.y - a.y); tx += -(c.y - a.y) / L * sh.vbok; ty += (c.x - a.x) / L * sh.vbok; } } else [tx, ty] = sh.k;
  const [bx, by] = await ekr(tx, ty);
  await p.mouse.move(ax, ay); await p.mouse.down(); if (sh.cherez != null) { const c = await dom(sh.cherez), [cx, cy] = await ekr(c.x, c.y); for (let i = 1; i <= 3; i++) await p.mouse.move(ax + (cx - ax) * i / 3, ay + (cy - ay) * i / 3); } const N = 3, t0 = Date.now(); for (let i = 1; i <= N; i++) await p.mouse.move(ax + (bx - ax) * i / N, ay + (by - ay) * i / N); console.log("ведение мс", Date.now() - t0);
  await p.waitForTimeout(sh.derzhi_ms ?? 200);
  if (sh.fokus != null) { await p.evaluate(c => window.__sv.fokusT(c), sh.fokus); await p.waitForTimeout(60); }
  console.log("жест", sh.kadr, JSON.stringify(await p.evaluate(() => window.__sv.zhest()))); if (sh.kadr) await p.screenshot({ path: OUT + '_' + sh.kadr + '.png' });
  if (sh.otpusti !== false) await p.mouse.up();
  if (sh.posle_ms) { await p.waitForTimeout(sh.posle_ms); if (sh.kadr2) await p.screenshot({ path: OUT + '_' + sh.kadr2 + '.png' }); }
}
if (SC.itog) console.log('итог', JSON.stringify(await p.evaluate(() => window.__neon.S.doma.map(d => ({ id: d.id, vlad: d.vlad, n: Math.floor(d.n), plan: d.plan ? [+d.plan.x.toFixed(2), +d.plan.y.toFixed(2), d.plan.cel] : null, zar: d.zar || 0, vystT: d.vystT == null ? null : +d.vystT.toFixed(2) }))))); // "itog":true — планеты после жестов: гарнизон, отложенный приказ, перезарядка
console.log('ошибки:', osh.length ? osh : 'нет');
await b.close(); srv.close();
