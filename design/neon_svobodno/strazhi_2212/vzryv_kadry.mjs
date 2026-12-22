// Взрыв стража кадр за кадром (шаг 0,1 с): Ядро ставим на 1 искру. Робот — рука из zamer/rob.mjs, бьёт через sim.js игры.
// node vzryv_kadry.mjs <страж> <робот> <дрожь> <папка кадров> [попыток] [сколько кадров] [корень репозитория]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const [, , q, robot, drozh, out, pop = 6, kadr = 0, kor] = process.argv, ROOT = path.resolve(kor || new URL('../../../', import.meta.url).pathname);
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((a, r) => { let f = path.join(ROOT, decodeURIComponent(a.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }); await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
fs.mkdirSync(out, { recursive: true }); const b = await pw.chromium.launch({ args: ['--no-sandbox'] }), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await ctx.newPage(), osh = []; await p.clock.install(); p.on('pageerror', e => osh.push(e.message));
await ctx.route(u => u.hostname !== '127.0.0.1', r => r.abort());
let blok = { blok: 3 * q + 1, uroven: 0, boss: +q, faza: 0, proigr: 0 };
for (let n = 1; n <= pop; n++) {
  await p.goto(`http://127.0.0.1:${srv.address().port}/proby/neon/svobodno/?seed=5`); await p.evaluate(z => { localStorage.setItem('neon_blok', JSON.stringify(z)); localStorage.setItem('neon_prolet', '1'); localStorage.setItem('neon_partij', '60'); }, blok); await p.reload();
  await p.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 30000 }); await p.waitForTimeout(800); await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 30); await p.waitForFunction(() => window.__neon.S.t > 0.5, null, { timeout: 20000 });
  await p.evaluate(async ([robot, drozh, n]) => { globalThis.process = { env: {} }; const { ROB, RUKA } = await import('/design/neon_svobodno/zamer/rob.mjs'); Object.assign(RUKA, { on: true, um: false, drozh }); const rb = ROB[robot](n * 7 + 1), S0 = window.__neon.S; let zhdu = S0.t + 1; window.__rb = setInterval(() => { const S = window.__neon.S; if (S !== S0 || S.itog) return clearInterval(window.__rb); if (S.t >= zhdu) zhdu = S.t + rb(S, window.__neon.P); }, 30); }, [robot, +drozh, n]);
  // взрыв кадр за кадром: часы страницы стоят, шаг step_ms; Ядро стража ставим на 1 искру (для вида взрыва, не для замера)
  await p.waitForTimeout(5000); await p.clock.pauseAt(new Date(await p.evaluate(() => Date.now() + 1500))); let i = 0, bylo = false;
  for (let z = 0; z < 900 && i < +kadr; z++) { const v = await p.evaluate(b => { const S = window.__neon.S, h = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), v = window.__sv.strazhi().vzryv; if (!v && h) h.n = Math.min(h.n, 1); if (S.itog) return -1; return v; }, 0); if (v < 0) break; if (v || bylo) { bylo = true; await p.screenshot({ path: `${out}/v_${String(i++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 85 }); } await p.clock.runFor(bylo ? 100 : 50); }
  console.log('страж', q, 'кадров взрыва', i); if (i) break; }
console.log('ошибок страницы', osh.length, osh[0] || ''); await b.close(); srv.close();
