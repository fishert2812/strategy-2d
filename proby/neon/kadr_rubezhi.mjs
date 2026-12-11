// Кадр режима «Рубежи» (iPhone 390×844): застава игрока, поставленная настоящим жестом пальца, застава соперника и долгая сшибка на поле.
// Режим включают галочки cena + rubezhi (neon_opyty, как в лаборатории): «Рубежи» действуют только вместе с «Ценой и Осадой» (opyty.js → primenit).
// Под ценой жест заставы платит искры Ядра; в конце палец держит свою планету — у Ядра видно «−N» (цена следующего жеста) и кольцо окна цены.
//   node proby/neon/kadr_rubezhi.mjs [--out out/kadr_rubezhi.png] [--dpr 2]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
const pwPut = process.env.PW || (() => { try { const g = path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs'); return fs.existsSync(g) ? g : 'playwright'; } catch (_) { return 'playwright'; } })();
const pw = await import(pwPut).then(m => m.default || m);
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const W = 390, H = 844, out = A.out || 'out/kadr_rubezhi.png', PROBY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(PROBY)) { r.writeHead(403); return r.end(); }
  if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const url = `http://127.0.0.1:${srv.address().port}/neon/`;
const zapis = { neon_prolet: 1, neon_blok: { blok: 2, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, neon_opyty: { cena: 'vkl', rubezhi: 'vkl' } };
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +(A.dpr || 2), hasTouch: true, isMobile: true });
const p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
await p.addInitScript(z => { if (sessionStorage.getItem('kadr')) return; sessionStorage.setItem('kadr', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zapis);
await p.goto(url + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(W / 2, H * 0.6);
await p.waitForFunction(() => window.__neon.S.t >= 2, null, { timeout: 30000 });
// Режим — из галочек (P.rubezhi и P.cena_osada есть в партии); соперник пока молчит, чтобы кадр был про заставы и сшибку.
const plan = await p.evaluate(() => { const N = window.__neon, S = N.S; if (!N.P.rubezhi || !N.P.cena_osada) return null; S.botT = 1e9; if (N.nt) N.nt.hodT = 1e9;
  for (const d of S.doma) if (d.vlad) d.n = Math.max(d.n, d.tip === 'hq' ? 20 : 14);
  const moya = S.doma.filter(d => d.vlad === 1 && d.tip !== 'hq').sort((a, b) => b.n - a.n)[0] || S.doma.find(d => d.vlad === 1);
  // пустое место над своей планетой, дальше 1,6 клетки от всех планет
  let luch = null; for (let x = -3; x <= 3; x += 0.25) for (let y = -4; y <= -0.5; y += 0.25) { const L = Math.min(...S.doma.map(d => Math.hypot(d.x - x, d.y - y))); if (L >= 1.6 && (!luch || Math.hypot(x - moya.x, y - moya.y) < luch.r)) luch = { x, y, r: Math.hypot(x - moya.x, y - moya.y) }; }
  const [ax, ay] = N.vPx(moya.x, moya.y), [bx, by] = N.vPx(luch.x, luch.y), hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); return { ax, ay, bx, by, tochka: luch, moya: moya.id, hq0: Math.floor(hq.n) }; });
if (!plan) { console.log('ПАСПОРТ кадра «Рубежи»: галочки cena + rubezhi не дали режим в партии — кадра нет'); await b.close(); srv.close(); process.exit(1); }
await p.mouse.move(plan.ax, plan.ay); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(plan.ax + (plan.bx - plan.ax) * i / 12, plan.ay + (plan.by - plan.ay) * i / 12); await p.waitForTimeout(16); } await p.mouse.up();
// Застава соперника (тот же посыл, что у компьютера) и долгая сшибка посреди поля, которую подкидывают обе стороны.
await p.evaluate(async () => { const N = window.__neon, S = N.S, RB = await import('./boj_rubezhi.js'); const ego = S.doma.filter(d => d.vlad === 2 && d.tip !== 'hq').sort((a, b) => b.n - a.n)[0] || S.doma.find(d => d.vlad === 2);
  for (let x = 2.5; x >= -2.5; x -= 0.25) for (let y = 3.5; y >= 1; y -= 0.25) if (S.doma.every(d => Math.hypot(d.x - x, d.y - y) >= 1.6) && RB.poslatZ(S, N.P, ego.id, x, y)) return; });
await p.waitForTimeout(2600);
const naKadr = await p.evaluate(async () => { const N = window.__neon, S = N.S, hq = k => S.doma.find(d => d.tip === 'hq' && d.vlad === k);
  let c = null; for (let x = -2.5; x <= 2.5 && !c; x += 0.25) for (let y = -0.5; y <= 0.5 && !c; y += 0.25) if (S.doma.every(d => Math.hypot(d.x - x, d.y - y) >= 1.4) && (S.zast || []).every(z => Math.hypot(z.x - x, z.y - y) >= 1.6)) c = { x, y };
  c = c || { x: 0, y: 0 }; const iskra = (k, dx, dy) => S.voiny.push({ id: S.sled++, vlad: k, x: c.x + dx, y: c.y + dy, v: hq(3 - k).id, bok: 0, iz: 'korzina', sk: N.P.voin.skorost });
  iskra(1, 0, -0.1); iskra(2, 0, 0.1); // сшибка завязалась; дальше искры влетают в неё по одной, как подмога с обеих сторон
  for (let j = 0; j < 14; j++) { await new Promise(ok => setTimeout(ok, 120)); iskra(j % 3 === 2 ? 2 : 1, (j % 5 - 2) * 0.06, j % 3 === 2 ? 0.35 : -0.35); }
  const hq1 = hq(1); return { zast: (S.zast || []).map(z => `${z.vlad === 1 ? 'игрока' : 'соперника'} ${z.n}`), uzly: S.uzly.map(u => `${u.kto[1].length}:${u.kto[2].length} R ${(u.R || 0).toFixed(2)}`), oplat: (hq1.cz || []).length, hq: hq1 }; });
// Палец держит свою планету: «−N» у Ядра — цена следующего жеста (main.js → cenaVid). Надпись живёт 1 с, а снимок 390×844 при dpr 2
// на этом поле идёт 0,6–0,9 с и надпись в него не попадает. Поэтому два файла: out — всё поле при dpr 2; out_minus — то же поле
// при dpr 1 снимком CDP (0,3 с), пока палец держит Ядро и «−N» на экране.
const hqXY = await p.evaluate(id => { const N = window.__neon, d = N.S.doma[id]; return N.vPx(d.x, d.y); }, naKadr.hq.id);
fs.mkdirSync(path.dirname(out), { recursive: true }); await p.screenshot({ path: out });
await p.waitForTimeout(2200); // окно цены закрылось — палец держит Ядро при базовой цене
const cdp = await ctx.newCDPSession(p), outM = out.replace(/\.png$/, '_minus.png');
await p.mouse.move(hqXY[0], hqXY[1]); await p.mouse.down(); await p.mouse.move(hqXY[0] + 6, hqXY[1] - 10); await p.waitForTimeout(80);
const minus = await p.evaluate(() => (document.querySelector('.vsplyv.vsv') || {}).textContent || ''), t0 = Date.now();
fs.writeFileSync(outM, Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64')); const snimokMs = Date.now() - t0;
const estMinus = await p.evaluate(() => !!document.querySelector('.vsplyv.vsv')); await p.mouse.up();
const ok = naKadr.zast.length >= 2 && naKadr.uzly.length >= 1 && naKadr.oplat >= 1 && !!minus && estMinus;
console.log(`ПАСПОРТ кадра «Рубежи»: заказано ${W}×${H}, застава игрока жестом в (${plan.tochka.x}, ${plan.tochka.y}), застава соперника, долгая сшибка; вышло: заставы ${naKadr.zast.join(', ') || 'нет'}; сшибки ${naKadr.uzly.join(', ') || 'нет'}; жестов с ценой в окне ${naKadr.oplat} (Ядро было ${plan.hq0}); у Ядра «${minus.trim() || 'нет'}» (снимок за ${snimokMs} мс, надпись на экране и после снимка: ${estMinus}, файл ${outM}); файл ${out}${osh.length ? '; ОШИБКИ: ' + osh.join(' | ') : ''}`);
await b.close(); srv.close(); if (osh.length || !ok) process.exit(1);
