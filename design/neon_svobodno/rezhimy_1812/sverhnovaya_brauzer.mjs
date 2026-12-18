// «Сверхновая» в браузере (18.12): кадры iPhone 390×844 ×2 — Звезда дрожит, взрыв, газ; вызовов рисования на кадр с режимом и без; ошибок страницы нет.
// node design/neon_svobodno/rezhimy_1812/sverhnovaya_brauzer.mjs [адрес сайта] — кадры в design/neon_svobodno/rezhimy_1812/kadry/
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const KOREN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), PROBY = path.join(KOREN, 'proby'), KADRY = path.join(KOREN, 'design/neon_svobodno/rezhimy_1812/kadry'), TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const pw = createRequire(import.meta.url)('playwright');
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const URL0 = process.argv[2] || `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
const b = await pw.chromium.launch({ args: ['--no-sandbox'] }), plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
async function boj(sn, seed) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, locale: 'ru-RU' })).newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, { neon_prolet: 1, neon_partij: 30, sv_neon_partij: 30, neon_blok: { blok: 3, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, sv_neon_blok: { blok: 3, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, neon_opyty: sn ? { sv_sverhnovaya: 'vkl' } : {}, sv_neon_opyty: sn ? { sv_sverhnovaya: 'vkl' } : {} });
  await p.goto(URL0 + `?bot=1&seed=${seed}&test=1`); await p.waitForFunction(() => window.__neon && window.__neon.S && window.__neon.info && window.__neon.S.t > 0.5, null, { timeout: 60000 });
  return { p, osh };
}
const vyzovy = p => p.evaluate(async () => { const I = window.__neon.info, a = []; for (let i = 0; i < 30; i++) { await new Promise(r => requestAnimationFrame(r)); a.push(I.render.calls); } a.sort((x, y) => x - y); return a[15]; });
const zv = p => p.evaluate(() => { const c = window.__neon.S.doma.find(d => d.tip === 'zvezda'); return c ? { m: +c.m.toFixed(1), q: c.q, gaz: c.gaz, t: +window.__neon.S.t.toFixed(1), itog: window.__neon.S.itog } : null; });
const bez = await boj(false, 7), vBez = await vyzovy(bez.p), zBez = await zv(bez.p); await bez.p.close();
let { p, osh } = await boj(true, 7); const z0 = await zv(p), vS = await vyzovy(p);
nado(!zBez && !!z0, `галочка выключена — Звезды нет; включена — Звезда в середине (масса ${z0 && z0.m})`);
nado(vS - vBez <= 8, `вызовов рисования на кадр: без режима ${vBez}, с режимом ${vS} (прибавка не больше одной планеты, 8)`);
let drozh = null, vzr = null, gaz = null, posl = null, oshVse = [];
for (const seed of [7, 11, 13, 17, 23]) { if (seed !== 7) { oshVse.push(...osh); await p.close(); ({ p, osh } = await boj(true, seed)); } drozh = vzr = gaz = null; for (let i = 0; i < 1500 && !(drozh && vzr && gaz); i++) { await p.waitForTimeout(100); const z = await zv(p); posl = z; if (!z || z.itog) break; if (!vzr && z.gaz < 0 && z.t > 3 && z.m < 24) await p.evaluate(() => { const c = window.__neon.S.doma.find(d => d.tip === 'zvezda'); c.m = 27; c.q = 4; }); /* ждать роста 40 с долго: бой кончается раньше. Звезду делаем дрожащей с зарядом игрока, взрывает её ум бота сам */
  if (!drozh && z.gaz < 0 && z.m >= 24) { drozh = z; await p.screenshot({ path: path.join(KADRY, 'sn_1_drozhit.png') }); }
  if (drozh && !vzr && z.gaz >= 0) { vzr = z; await p.waitForTimeout(80); await p.screenshot({ path: path.join(KADRY, 'sn_2_vzryv.png') }); }
  if (vzr && !gaz && z.gaz >= 0 && z.t > vzr.t + 2) { gaz = z; await p.screenshot({ path: path.join(KADRY, 'sn_3_gaz.png') }); } } if (drozh && vzr && gaz) break; } osh.push(...oshVse);
console.log("  последнее состояние", JSON.stringify(posl)); nado(!!drozh, `Звезда задрожала (масса ${drozh && drozh.m}, заряд ${drozh && drozh.q}, ${drozh && drozh.t} с)`);
nado(!!vzr, `Звезда взорвалась (${vzr && vzr.t} с)`); nado(!!gaz, 'газ после взрыва виден кольцом');
const kvadrat = await p.evaluate(() => { const v = [...document.querySelectorAll('#metki .metka')].filter(e => e.style.display !== 'none' && /9999/.test(e.textContent)); return v.length; });
nado(kvadrat === 0, 'у Звезды нет числа 9999');
nado(!osh.length, 'ошибок страницы нет' + (osh.length ? ': ' + osh[0] : ''));
console.log(`паспорт: заказано 2 боя бот против бота (seed 7, без режима и с ним), 30 кадров замера, кадры дрожи/взрыва/газа; на деле вызовов ${vBez} → ${vS}, дрожь ${drozh ? drozh.t + ' с' : 'нет'}, взрыв ${vzr ? vzr.t + ' с' : 'нет'}, газ ${gaz ? gaz.t + ' с' : 'нет'}; провалов ${plokho.length}`);
await b.close(); srv.close(); process.exit(plokho.length ? 1 : 0);
