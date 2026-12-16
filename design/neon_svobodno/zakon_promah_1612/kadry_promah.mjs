// Копия varianty_1612/kadry2.mjs для закона «Промах заряжает» (16.12): все жесты — в боковую стену (раз в 1 с, чередуя края, держит 150 мс), остальное как там. Было: 7-й аргумент — галочки JSON (напр. '{"sv_shlang":"vkl"}'); жесты чередуются: в чужую/ничью и (каждый второй) в свою с удержанием 600 мс; в итоге медиана и худший кадр.
// Задание В: длительности кадров партии с выстрелами каждые ~1,5 с. node kadry.mjs <папка proby> <итог.json> [сек=20] [замедление=4] [dpr=3]
// Кадр = промежуток между вызовами requestAnimationFrame; «наш код» = сколько шли все колбэки rAF этого кадра (JS игры, вызовы WebGL).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const PROBY = path.resolve(process.argv[2]), OUT = process.argv[3], SEK = +(process.argv[4] || 20), THR = +(process.argv[5] || 4), DPR = +(process.argv[6] || 3), OPY = JSON.parse(process.argv[7] || '{}');
const W = 390, H = 844, BLOK = { blok: 2, uroven: 1, proigr: 0, vBloke: 0, boss: 0 };
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
const b = await pw.chromium.launch({ args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, hasTouch: true, isMobile: true, locale: 'ru-RU' });
const p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
await p.addInitScript(z => { if (!sessionStorage.getItem('k')) { sessionStorage.setItem('k', 1); for (const k in z) { localStorage.setItem('sv_' + k, JSON.stringify(z[k])); localStorage.setItem(k, JSON.stringify(z[k])); } }
  // часы кадров: оборачиваем rAF до загрузки игры
  const K = window.__K = { on: false, kadry: [], sob: [], metki: [] }; const raf0 = window.requestAnimationFrame.bind(window); let ochered = [], zapl = false, prev = 0;
  function tik(ts) { const t0 = performance.now(), cb = ochered; ochered = []; zapl = false; for (const f of cb) { try { f(ts); } catch (e) { setTimeout(() => { throw e; }); } } const t1 = performance.now();
    if (K.on) { const S = window.__neon && window.__neon.S; K.kadry.push({ t: +t0.toFixed(1), dt: prev ? +(t0 - prev).toFixed(1) : 0, kod: +(t1 - t0).toFixed(1), voiny: S ? S.voiny.length : 0, sob: K.sob.splice(0), metki: K.metki.splice(0) }); }
    prev = t0; if (S0()) hook(); }
  const S0 = () => window.__neon && window.__neon.S;
  function hook() { const S = S0(); if (S.sob && !S.sob.__k) { const s = S.sob; s.__k = 1; const p0 = s.push; s.push = function (...a) { if (K.on) for (const e of a) K.sob.push(e.tip); return p0.apply(this, a); }; } }
  window.requestAnimationFrame = f => { ochered.push(f); if (!zapl) { zapl = true; raf0(tik); } return 1; };
}, { neon_prolet: 1, neon_blok: BLOK, neon_opyty: OPY });
await p.goto(url + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 60000 });
await p.click('[data-m="dalshe"]'); await p.waitForTimeout(300); console.log('варианты', JSON.stringify(await p.evaluate(() => { const s = window.__neon.P.svob; return { promah: !!(s.promah && s.promah.vkl) }; }))); await p.waitForTimeout(1200); await p.mouse.click(W / 2, 30);
await p.waitForFunction(() => window.__neon.S.t >= 0.5, null, { timeout: 60000 }).catch(() => {});
const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: THR });
const tach = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y, id: 1, radiusX: 8, radiusY: 8, force: 1 })) });
const metka = m => p.evaluate(m => window.__K.metki.push(m), m);
await p.evaluate(() => { window.__K.on = true; });
const T0 = Date.now(); let n = 0;
while (Date.now() - T0 < SEK * 1000) {
  const pl = await p.evaluate(() => { const S = window.__neon.S; if (S.itog) return null; for (const d of S.doma) if (d.vlad === 1 && d.tip === 'hq') d.n = Math.max(d.n, 40); /* партия не кончается: своё Ядро не ниже 40 */ const moi = S.doma.filter(d => d.vlad === 1).sort((a, b) => b.n - a.n), chuzh = S.doma.filter(d => d.vlad !== 1); if (!moi.length || !chuzh.length) return null; const a = moi[0]; const svoi = moi.slice(1).sort((x, y) => Math.hypot(x.x - a.x, x.y - a.y) - Math.hypot(y.x - a.x, y.y - a.y)); const st = (window.__strana = -(window.__strana || -1)), P = window.__neon.P, X = st * (P.pole.shir / 2 - 0.2), Y = Math.max(-6, Math.min(6, a.y + 2.5)), c = { x: X, y: Y, vlad: 0 }; return { a: window.__sv.vEkran(a.x, a.y), c: window.__sv.vEkran(c.x, c.y), svoya: c.vlad === 1 }; });
  if (pl) { n++; await metka('палец вниз'); await tach('touchStart', [pl.a]); for (let i = 1; i <= 5; i++) await tach('touchMove', [[pl.a[0] + (pl.c[0] - pl.a[0]) * i / 5, pl.a[1] + (pl.c[1] - pl.a[1]) * i / 5]]); await p.waitForTimeout(pl.svoya ? 600 : 150); await metka('палец вверх'); await tach('touchEnd', []); }
  const zhd = 1000 - ((Date.now() - T0) % 1000); await p.waitForTimeout(zhd);
}
await p.evaluate(() => { window.__K.on = false; });
const K = await p.evaluate(() => window.__K.kadry); const St = await p.evaluate(() => ({ t: window.__neon.S.t, itog: window.__neon.S.itog }));
const dts = K.map(k => k.dt).filter(x => x > 0).sort((a, b) => a - b), kods = K.map(k => k.kod).sort((a, b) => a - b);
const sr = a => a.reduce((s, x) => s + x, 0) / a.length, pc = (a, q) => a[Math.min(a.length - 1, Math.floor(a.length * q))];
const okolo = i => { const s = new Set(); for (let j = Math.max(0, i - 2); j <= Math.min(K.length - 1, i + 1); j++) { for (const e of K[j].sob) s.add(e); for (const m of K[j].metki) s.add(m); } return [...s].join(','); };
const top = K.map((k, i) => ({ i, ...k })).filter(k => k.dt > 0).sort((a, b) => b.dt - a.dt).slice(0, 5).map(k => ({ dt: k.dt, kod: k.kod, voiny: k.voiny, ryadom: okolo(k.i) || '—' }));
const med = pc(dts, 0.5), hud = dts[dts.length - 1]; const itog = { opyty: OPY, med, hud, sborka: PROBY, kadrov: dts.length, sred: +sr(dts).toFixed(1), p95: pc(dts, 0.95), dolya34: +(dts.filter(x => x > 34).length / dts.length).toFixed(3), dolya50: +(dts.filter(x => x > 50).length / dts.length).toFixed(3), kod_sred: +sr(kods).toFixed(1), kod_p95: pc(kods, 0.95), zhestov: n, S_t: +St.t.toFixed(1), itog: St.itog, top, osh };
console.log(JSON.stringify(itog)); fs.writeFileSync(OUT, JSON.stringify({ itog, K }));
await b.close(); srv.close();
