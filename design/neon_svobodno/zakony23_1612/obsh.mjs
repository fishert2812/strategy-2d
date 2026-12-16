// Общее для браузерных проб: сервер proby/, Chromium 390×844 dpr 2 с касаниями, вход в партию уровня 1.3 (как ../zakon_promah_1612/kas_zaryad.mjs).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
export const PROBY = path.resolve(new URL('../../../proby', import.meta.url).pathname), W = 390, H = 844, KADRY = path.join(path.dirname(new URL(import.meta.url).pathname), 'kadry');
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
export async function zapusk(galki, { seed = 5, urov = [1, 2], args = [] } = {}) {
  const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const url = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
  const b = await pw.chromium.launch({ args: ['--no-sandbox', ...args] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'ru-RU' });
  const p = await ctx.newPage(), osh = [], konsol = []; p.on('pageerror', e => osh.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') konsol.push(m.type() + ': ' + m.text().slice(0, 200)); });
  const zap = { neon_prolet: 1, neon_blok: { blok: urov[0], uroven: urov[1], proigr: 0, vBloke: 0, boss: 0 }, neon_opyty: galki };
  await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); }, zap);
  await p.goto(url + `?seed=${seed}&test=1`); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 30000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(W / 2, 30);
  const cdp = await ctx.newCDPSession(p);
  const ev = (f, a) => p.evaluate(f, a), zhdi = ms => p.waitForTimeout(ms);
  const tach = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y, id: 1, radiusX: 8, radiusY: 8, force: 1 })) });
  const ekr = (x, y) => ev(([x, y]) => window.__sv.vEkran(x, y), [x, y]);
  const tap = async (x, y) => { const [a, c] = await ekr(x, y); await tach('touchStart', [[a, c]]); await zhdi(60); await tach('touchEnd', []); };
  async function zhdatT(t) { const w = Date.now(); while (Date.now() - w < 90000) { const q = await ev(() => [window.__neon.S.t, window.__neon.S.itog]); if (q[1] || q[0] >= t) return q[0]; await zhdi(40); } }
  const kadr = async im => { fs.mkdirSync(KADRY, { recursive: true }); const f = path.join(KADRY, im + '.png'); await p.screenshot({ path: f }); return Math.round(fs.statSync(f).size / 1024) + ' КБ'; };
  // следующая партия — как кнопка «ещё» на экране итога (#esche)
  async function esche() { // проигрыш: #esche «Ещё раз» на окне итога; победа: окно итога в меню, главная кнопка [data-m=dalshe] «Дальше»
    let sel = null; for (let i = 0; i < 300 && !sel; i++) { await zhdi(100); sel = await ev(() => { const e = document.querySelector('#esche'); if (e && e.offsetParent && document.querySelector('#konec.on')) return '#esche'; const m = document.querySelector('#menu.on.itog [data-m="dalshe"]'); return m && m.offsetParent ? '#menu.on.itog [data-m="dalshe"]' : null; }); }
    await zhdi(700); const bb = await p.locator(sel).first().boundingBox(); await tach('touchStart', [[bb.x + bb.width / 2, bb.y + bb.height / 2]]); await zhdi(60); await tach('touchEnd', []); await zhdi(500);
    if (await ev(() => !!document.querySelector('#menu.on'))) { await p.click('#menu.on [data-m="dalshe"]').catch(() => {}); await zhdi(800); }
    await p.waitForFunction(() => window.__neon.S && !window.__neon.S.itog && window.__neon.S.t > 0.05 && window.__neon.S.t < 3, null, { timeout: 30000 }); return sel; }
  return { b, srv, ctx, p, cdp, ev, zhdi, tach, ekr, tap, zhdatT, kadr, esche, osh, konsol, url, zakryt: async () => { await b.close(); srv.close(); } };
}
