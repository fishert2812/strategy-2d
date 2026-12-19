// Замер плавности экранов Неона (блок 2 «Тормоза вне боя»). Сравнивает экраны МЕЖДУ СОБОЙ, не с 60 к/с:
// машина проверки рисует программно. Каждый экран: длительности кадров за SEK секунд без замедления и с
// замедлением процессора ×4 (CDP Emulation.setCPUThrottlingRate), плюс счёт вызовов рисования по холстам.
//   node proby/neon/zamer_plavnost.mjs                 — таблица всех экранов
//   EKRANY=dom,pole14 SEK=6 node proby/neon/zamer_plavnost.mjs
//   ROOT=/путь/к/proby — мерить другую копию (было/стало); JSON=файл — записать числа
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execSync } from 'node:child_process';
const { chromium } = await import(execSync('npm root -g').toString().trim() + '/playwright/index.mjs').then(m => m.default || m);
const TUT = path.dirname(fileURLToPath(import.meta.url)), ROOT = process.env.ROOT || path.dirname(TUT), SEK = +(process.env.SEK || 8), W = 390, H = 844;
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const URL0 = `http://127.0.0.1:${srv.address().port}/neon/?seed=5&test=1&posylka=test`, b = await chromium.launch({ args: ['--no-sandbox'] });
const proshel = n => { const z = {}; for (let q = 1; q < n; q++) for (let u = 1; u <= 5; u++) z[q + '.' + u] = 2; return z; };
const hod = (blok, uroven, dop = {}) => ({ neon_blok: { blok, uroven, proigr: 0, vBloke: 0, boss: 0, ...dop }, neon_zv_urovni: proshel(blok), neon_prolet: '1', neon_lestnica: { stupen: 40, podryad: 0, shchit: false, rekord: 40 } });
const vBoj = async p => { await p.click('#menu [data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(W / 2, H * 0.6); await p.waitForFunction(() => window.__neon.S.t > 1.5, null, { timeout: 30000 }); };
// экран: что положить в память телефона и как до него дойти; posle — что сделать сразу после начала замера
const EKRANY = {
  pusto: { pusto: true },
  dom: { hran: hod(8, 2), do: async p => p.waitForTimeout(2500) },
  dom_set: { hran: hod(8, 2), do: async p => { await p.waitForTimeout(2500); await p.evaluate(() => { const g = window.__neon.gk; g.vverh(); g.vverh(); }); await p.waitForTimeout(2500); } },
  pole1: { hran: hod(1, 2), do: vBoj },
  pole14: { hran: hod(14, 2), do: vBoj },
  pauza: { hran: hod(8, 2), do: async p => { await vBoj(p); await p.click('#pz'); await p.waitForTimeout(800); } },
  pobeda: { hran: hod(8, 2), do: vBoj, posle: p => p.evaluate(() => window.__neon.konec(1, 3)), sek: 6 },
  straz: { hran: hod(4, 1, { boss: 1, faza: 1 }), do: vBoj, posle: p => p.evaluate(() => window.__neon.konec(1, 3)), sek: 6 },
};
const SCHET = () => { // счёт вызовов рисования по холстам: 2D-холсты и WebGL
  const S = window.__schet = {}, imya = c => c.id || c.className || (c.parentNode && c.parentNode.id ? c.parentNode.id + '>canvas' : c.isConnected ? 'холст' : 'вне страницы');
  const P2 = CanvasRenderingContext2D.prototype; for (const m of ['fill', 'stroke', 'fillRect', 'strokeRect', 'drawImage', 'fillText', 'strokeText', 'clearRect']) { const f = P2[m]; P2[m] = function (...a) { const k = imya(this.canvas); S[k] = (S[k] || 0) + 1; return f.apply(this, a); }; }
  for (const G of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) if (G) for (const m of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) { const f = G.prototype[m]; if (f) G.prototype[m] = function (...a) { const k = imya(this.canvas) + ' (gl)'; S[k] = (S[k] || 0) + 1; return f.apply(this, a); }; }
};
const kadry = (p, ms) => p.evaluate(ms => new Promise(r => { let pr = 0, t0 = 0; const d = []; const f = t => { if (!t0) { t0 = pr = t; requestAnimationFrame(f); return; } d.push(t - pr); pr = t; if (t - t0 > ms) { d.sort((a, b) => a - b); const n = d.length; r({ ks: +(n / ((t - t0) / 1000)).toFixed(1), sr: +((t - t0) / n).toFixed(1), p95: Math.round(d[Math.floor(n * 0.95)]), hud: Math.round(d[n - 1]), b50: Math.round(100 * d.filter(x => x > 50).length / n), b100: d.filter(x => x > 100).length }); } else requestAnimationFrame(f); }; requestAnimationFrame(f); }), ms);
async function zamer(imya, zamedl, schet) {
  const E = EKRANY[imya], c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message.slice(0, 140)));
  if (schet) await p.addInitScript(SCHET);
  if (E.pusto) await p.setContent('<body style="background:#07061a"></body>'); else {
    await p.addInitScript(h => { if (sessionStorage.getItem('zamer')) return; sessionStorage.setItem('zamer', 1); for (const k in h) localStorage.setItem(k, typeof h[k] === 'string' ? h[k] : JSON.stringify(h[k])); }, E.hran);
    await p.goto(URL0); await p.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 20000 });
  }
  const cdp = await c.newCDPSession(p); if (zamedl > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: zamedl });
  if (E.do) await E.do(p);
  const ms = (schet ? 3 : E.sek || SEK) * 1000; if (schet) await p.evaluate(() => { for (const k in window.__schet) delete window.__schet[k]; });
  const z = kadry(p, ms); if (E.posle) await E.posle(p); const r = await z;
  if (schet) { const s = await p.evaluate(() => window.__schet); r.vyzovy = Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Math.round(v / (ms / 1000))])); }
  if (process.env.KADR && zamedl === 1 && !schet) await p.screenshot({ path: path.join(process.env.KADR, imya + '.png') });
  r.osh = osh; await c.close(); return r;
}
const spisok = (process.env.EKRANY || Object.keys(EKRANY).join(',')).split(','), itog = {};
for (const e of spisok) {
  const x1 = await zamer(e, 1), x4 = await zamer(e, 4), sc = e === 'pusto' ? {} : await zamer(e, 1, true); itog[e] = { x1, x4, vyzovy: sc.vyzovy || {} };
  console.log(`${e.padEnd(8)} ×1: ${x1.ks} к/с, кадр ${x1.sr} мс, p95 ${x1.p95}, худший ${x1.hud}, >100 мс: ${x1.b100} | ×4: ${x4.ks} к/с, кадр ${x4.sr} мс, p95 ${x4.p95}, худший ${x4.hud}, >50 мс: ${x4.b50} % | вызовов/с: ${JSON.stringify(sc.vyzovy || {})}${x1.osh.length ? ' | ОШИБКИ: ' + x1.osh.join('; ') : ''}`);
}
if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(itog, null, 1));
await b.close(); srv.close();
