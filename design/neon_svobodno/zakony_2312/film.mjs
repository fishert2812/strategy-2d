// Запись партии пробы «Двойник»: робот водит пальцем, часы страницы идут по кадру. node film.mjs <папка кадров> <порт> [секунд = 40] [зерно карты]
import { createRequire } from 'node:module'; import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { mkdirSync } from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), [out, port, sek = 40, zerno = ''] = process.argv.slice(2), FPS = 24; mkdirSync(out, { recursive: true });
const KOR = new URL('../../../proby', import.meta.url).pathname, T = { js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', html: 'text/html', css: 'text/css', svg: 'image/svg+xml', png: 'image/png' };
const srv = http.createServer(async (q, r) => { try { const p = decodeURIComponent(q.url.split('?')[0]), f = KOR + (p.endsWith('/') ? p + 'index.html' : p), b = await readFile(f); r.setHeader('content-type', T[f.split('.').pop()] || 'application/octet-stream'); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(+port);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await (await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, locale: 'ru-RU' })).newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
await p.addInitScript(() => { let q = [], id = 0, vr = null; const raf = requestAnimationFrame.bind(window), now = performance.now.bind(performance); performance.now = () => vr ?? now(); window.requestAnimationFrame = f => { if (vr == null) return raf(f); q.push(f); return ++id; }; window.__shagFilma = ms => { if (vr == null) vr = now(); vr += ms; const z = q; q = []; for (const f of z) f(vr); }; });
if (zerno) await p.addInitScript(z => { for (const k of ['neon_karta_boj', 'sv_neon_karta_boj']) localStorage.setItem(k, z); }, zerno); // недоигранная карта: игра откроет её сама
await p.goto(`http://localhost:${port}/neon/svobodno/?zakon_novyj=dvojnik&test=1`); await p.waitForFunction(() => window.__neon && window.__karty, null, { timeout: 60000 }); await p.waitForTimeout(2500);
await p.evaluate(async () => { window.UM = await import(performance.getEntriesByType('resource').map(e => e.name).find(x => x.includes('/svobodno/um.js'))); __shagFilma(0); }); await p.waitForTimeout(200);
let n = 0, itog = 0, zhest = null, pauza = FPS * 2;
const kadr = async () => { await p.evaluate(ms => __shagFilma(ms), 1000 / FPS); await p.screenshot({ path: `${out}/${String(n++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 85 }); };
while (n < sek * FPS && itog < FPS * 3) {
  if (zhest) { const { a, b: c, k } = zhest, s = Math.min(1, k / 8); await p.mouse.move(a[0] + (c[0] - a[0]) * s, a[1] + (c[1] - a[1]) * s); if (++zhest.k > 12) { await p.mouse.up(); zhest = null; pauza = 6; } }
  else if (--pauza <= 0) { const h = await p.evaluate(() => { const S = __neon.S, P = __neon.P; if (S.itog) return null; const h = UM.hod(S, P, 1, 2, false, false, false); return h && { a: __neon.vPx(h.ist[0].x, h.ist[0].y), b: __neon.vPx(h.c.x, h.c.y) }; }); if (h) { zhest = { ...h, k: 0 }; await p.mouse.move(...h.a); await p.mouse.down(); } else pauza = 4; }
  if (await p.evaluate(() => !!__neon.S.itog)) itog++; await kadr(); }
console.log('кадров', n, 'итог', await p.evaluate(() => [__neon.S.itog, __neon.S.t]), 'ошибки', osh); await b.close(); srv.close();
