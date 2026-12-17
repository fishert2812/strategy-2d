// «Порох» в браузере (18.12): уровень 2.2, галочка sv_poroh. В чужую планету кладём порох игрока, палец берёт её — порох летит в планету за ней. node poroh_brauzer.mjs [адрес] — свой сервер, 390×844.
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
let otzD = null; const zhest = async (a, c, derzh = 250, kadr = null) => { await p.mouse.move(a[0], a[1]); await p.mouse.down(); await p.mouse.move(c[0], c[1], { steps: 6 }); await p.waitForTimeout(derzh); if (kadr) { await p.screenshot({ path: kadr }); otzD = await p.evaluate(() => window.__sv.pricel().otz); } await p.mouse.up(); };
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
nado(await p.evaluate(() => window.__neon.P.svob.poroh.vkl === true), 'галочка sv_poroh включила правило');
// сцена: моя планета M, чужая E на прямой, за ней по той же прямой планета T; в E лежит мой порох
const sc = await p.evaluate(() => { const S = window.__neon.S, P = window.__neon.P, E = window.__sv.vEkran; S.botT = 1e9; const dm = S.doma.filter(d => d.tip !== 'hq');
  for (const M of dm) for (const T of dm) for (const C of dm) { if (M === C || C === T || M === T) continue; const Lmt = Math.hypot(T.x - M.x, T.y - M.y); if (Lmt < 5) continue; const x0 = C.x, y0 = C.y, v0 = [M.vlad, C.vlad, T.vlad]; M.vlad = 1; C.vlad = 2; T.vlad = 2; C.x = (M.x + T.x) / 2; C.y = (M.y + T.y) / 2; /* проба ставит планету на прямую: на поле 2.2 тройки на одной прямой нет */
    const L = window.__sv.luch(M.id, C.x, C.y); if (!L || L.dom !== C.id || S.doma.some(d => d !== C && d !== M && d !== T && Math.hypot(d.x - C.x, d.y - C.y) < 1.3)) { C.x = x0; C.y = y0; M.vlad = v0[0]; C.vlad = v0[1]; T.vlad = v0[2]; continue; }
    M.vlad = 1; M.n = 30; C.vlad = 2; C.n = 6; T.vlad = 2; T.n = 9; C.por = [0, 3, 2]; return { M: { id: M.id, e: E(M.x, M.y) }, C: { id: C.id, e: E(C.x, C.y) }, T: { id: T.id, n: T.n } }; } return { net: dm.map(d => [d.id, d.tip, d.vlad, +d.x.toFixed(1), +d.y.toFixed(1)]) }; });
if (sc && sc.net) { console.log(JSON.stringify(sc.net)); } nado(!!sc && !sc.net, 'на поле есть тройка планет на одной прямой'); if (!sc || sc.net) { await b.close(); srv.close(); process.exit(1); }
await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/poroh_1.png' }); // мало пороха: угольки тусклые
await p.evaluate(id => { window.__neon.S.doma[id].por = [0, 14, 10]; }, sc.C.id); await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/poroh_2.png' }); // порох готов: угольки горят
await zhest(sc.M.e, sc.C.e, 900, '/tmp/poroh_3.png'); // прицел: планета T отзывается
const otz = otzD; nado(otz && otz[sc.T.id] && otz[sc.T.id][0] > 0, 'пока палец держит прицел, планета за целью отзывается: порох полетит в неё');
let por = 0, kadr = 0; for (let i = 0; i < 50; i++) { await p.waitForTimeout(100); const k = await p.evaluate(() => window.__neon.S.voiny.filter(w => w.pr).length); por = Math.max(por, k); if (k >= 4 && !kadr) { kadr = 1; console.log('  в полёте: ' + await p.evaluate(() => JSON.stringify(window.__neon.S.voiny.reduce((a, w) => { const k = (w.pr ? 'порох' : 'залп') + '→' + w.v; a[k] = (a[k] || 0) + 1; return a; }, {})))); await p.screenshot({ path: '/tmp/poroh_4.png' }); } }
const pos = await p.evaluate(s => { const S = window.__neon.S; return { c: S.doma[s.C.id].vlad, por: S.doma[s.C.id].por, t: S.doma[s.T.id].vlad, tn: S.doma[s.T.id].n }; }, sc);
nado(pos.c === 1, 'залп пальцем взял планету с порохом'); nado(por >= 4, 'порох вылетел: в полёте разом было до ' + por + ' искр пороха'); nado(pos.por && pos.por[1] + pos.por[2] === 0, "порох израсходован");
nado(pos.t === 1 || pos.tn < sc.T.n, `планета за ней получила удар: было ${sc.T.n.toFixed(0)}, стало ${pos.tn.toFixed(1)} у стороны ${pos.t}`);
await p.screenshot({ path: '/tmp/poroh_5.png' }); nado(!osh.length, 'ошибок страницы нет' + (osh.length ? ': ' + osh[0] : ''));
console.log('паспорт: заказан уровень 2.2 с галочкой «Порох», 1 сцена пальцем, 5 кадров /tmp/poroh_N.png; отзыв прицела: ' + JSON.stringify(otz) + '; провалов ' + plokho.length);
await b.close(); srv.close(); process.exit(plokho.length ? 1 : 0);
