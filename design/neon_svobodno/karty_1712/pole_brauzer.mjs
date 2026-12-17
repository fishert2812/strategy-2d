// Проба полей-часов с компьютером пальцем (18.12): адрес ?polya=<ключ> ставит поле в партию без друга. 390×844.
// node pole_brauzer.mjs [адрес] — без адреса поднимает свой сервер на папке proby. Жест Ядро → богатая планета раз в 1,3 с, 14 с партии. Кадры: /tmp/pole_<ключ>.png.
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execSync } from 'node:child_process';
const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), PROBY = path.join(KOREN, 'proby'), ADR = process.argv[2];
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const URL0 = ADR || `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
const b = await pw.chromium.launch({ args: ['--no-sandbox'] }), plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const ZHDU = { mayak: [7, 10], turniket: [8, 5] }; // планет, камней
for (const k of Object.keys(ZHDU)) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const q in z) localStorage.setItem(q, JSON.stringify(z[q])); }, { neon_prolet: 1, neon_blok: { blok: 2, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, neon_partij: 30 });
  await p.goto(URL0 + `?seed=5&test=1&polya=${k}`); await p.waitForFunction(() => window.__neon && window.__sv && document.querySelector('#menu.on'), null, { timeout: 60000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 30); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t >= 0.5, null, { timeout: 30000 });
  const pole = await p.evaluate(() => { const S = window.__neon.S, E = window.__sv.vEkran, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), c = S.doma.filter(d => d.tip !== 'hq').sort((a, q) => q.n - a.n)[0]; return { d: S.doma.length, k: (S.kamni || []).length, a: E(hq.x, hq.y), ce: E(c.x, c.y), c: c.id, n0: c.n }; });
  { const st = await p.evaluate(() => window.__sv.vid().steny); nado(st === (k === 'mayak' ? 1 : 0), `${k}: колец-стен на экране ${st}`); }
  nado(pole.d === ZHDU[k][0] && pole.k === ZHDU[k][1], `${k}: с компьютером стоит поле автора — планет ${pole.d}, камней ${pole.k}`);
  for (let i = 0; i < 10; i++) { await p.mouse.move(pole.a[0], pole.a[1]); await p.mouse.down(); await p.mouse.move(pole.ce[0], pole.ce[1], { steps: 4 }); await p.waitForTimeout(250); await p.mouse.up(); await p.waitForTimeout(1050); if (i === 4) await p.screenshot({ path: `/tmp/pole_${k}.png` }); }
  const kon = await p.evaluate(id => { const S = window.__neon.S, c = S.doma[id]; return { t: +S.t.toFixed(1), vlad: c.vlad, n: Math.floor(c.n), moih: S.doma.filter(d => d.vlad === 1).length, ego: S.doma.filter(d => d.vlad === 2).length, itog: S.itog }; }, pole.c);
  console.log(`  ${k}: за ${kon.t} с — богатая планета у стороны ${kon.vlad}, искр ${kon.n} (было ${pole.n0}); планет моих ${kon.moih}, соперника ${kon.ego}, итог ${kon.itog}`);
  nado(kon.t > 8 && kon.ego >= 1, `${k}: партия идёт, соперник ходит`); nado(!osh.length, `${k}: ошибок страницы нет ${osh.slice(0, 2).join('; ')}`); await ctx.close();
}
await b.close(); srv.close(); console.log(plokho.length ? `pole_brauzer: ПРОВАЛОВ ${plokho.length}` : 'pole_brauzer: ок'); process.exit(plokho.length ? 1 : 0);
