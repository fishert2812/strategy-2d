// «Ряд» в браузере (18.12): бой 4.2, галочка sv_ryad. Две свои планеты ставим в ряд с ничьей, палец тянет от задней сквозь переднюю.
// node ryad_brauzer.mjs — свой сервер, 390×844. Кадры /tmp/ryad_0_vkl.png и /tmp/ryad_0_vykl.png (прицел до выстрела), /tmp/ryad_1.png (ряд выстрелил).
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execSync } from 'node:child_process';
const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), PROBY = path.join(KOREN, 'proby'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
const b = await pw.chromium.launch({ args: ['--no-sandbox'] }), p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'ru-RU' })).newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
for (const gal of ['vkl', 'vykl']) {
  await p.addInitScript(z => { for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, { neon_prolet: 1, neon_blok: { blok: 4, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, neon_partij: 30, sv_neon_opyty: { sv_ryad: gal } });
  await p.goto(URL0 + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && window.__sv && document.querySelector('#menu.on'), null, { timeout: 60000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 30); await p.waitForFunction(() => window.__neon.S && window.__neon.S.t >= 0.5, null, { timeout: 30000 });
  const sc = await p.evaluate(() => { const S = window.__neon.S, E = window.__sv.vEkran; S.botT = 1e9; const nich = S.doma.filter(d => !d.vlad && d.tip !== 'hq' && d.y < 0).sort((a, c) => a.y - c.y); const a = nich[0], c = nich.filter(d => d !== a).sort((u, v) => Math.hypot(u.x - a.x, u.y - a.y) - Math.hypot(v.x - a.x, v.y - a.y))[0];
    const ux = c.x - a.x, uy = c.y - a.y; a.vlad = 1; a.n = 8; c.vlad = 1; c.n = 8; return { vkl: window.__neon.P.svob.ryad.vkl, a: { id: a.id, e: E(a.x, a.y) }, c: { id: c.id, e: E(c.x, c.y) }, tk: E(c.x + ux * 0.8, c.y + uy * 0.8) }; });
  nado(sc.vkl === (gal === 'vkl'), `галочка sv_ryad ${gal}: правило ${sc.vkl ? 'включено' : 'выключено'}`); await p.waitForTimeout(400);
  await p.mouse.move(sc.a.e[0], sc.a.e[1]); await p.mouse.down(); await p.mouse.move(sc.tk[0], sc.tk[1], { steps: 8 }); await p.waitForTimeout(700); await p.screenshot({ path: `/tmp/ryad_0_${gal}.png` }); /* прицел до выстрела: с галочкой передняя планета отзывается */ await p.mouse.up(); await p.waitForTimeout(250);
  const q = await p.evaluate(([ia, ic]) => { const S = window.__neon.S, o = d => d.n + d.ochered.reduce((s, x) => s + x.ost, 0) * 0; return { a: S.doma[ia].n, c: S.doma[ic].n, t: S.t }; }, [sc.a.id, sc.c.id]); if (gal === 'vkl') await p.screenshot({ path: '/tmp/ryad_1.png' });
  await p.waitForTimeout(900); const q2 = await p.evaluate(([ia, ic]) => { const S = window.__neon.S; return { a: S.doma[ia].n, c: S.doma[ic].n }; }, [sc.a.id, sc.c.id]);
  console.log(`  ${gal}: задняя планета ${q2.a.toFixed(1)}, передняя ${q2.c.toFixed(1)} (обе были 8)`);
  if (gal === 'vkl') nado(q2.a < 7 && q2.c < 6, 'с галочкой выстрелили обе планеты ряда'); else nado(q2.a < 7 && q2.c >= 7.5, 'самопроверка: без галочки передняя планета не стреляет');
}
console.log(`паспорт: заказан бой 4.2, жест от задней своей планеты сквозь переднюю, с галочкой sv_ryad и без; вышло: ошибок страницы ${osh.length}${osh.length ? ' ' + osh.slice(0, 2).join(' | ') : ''}; ` + (plokho.length || osh.length ? `ryad_brauzer: ПРОВАЛОВ ${plokho.length + osh.length}` : 'ryad_brauzer: ок')); await b.close(); srv.close(); process.exit(plokho.length || osh.length ? 1 : 0);
