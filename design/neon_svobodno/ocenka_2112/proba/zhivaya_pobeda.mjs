// Партия в браузере, счёт идёт своим ходом (тестовой руки ocenka нет). Игрок не ходит. На 16-й с скрипт отдаёт его планеты
// сопернику (яма), на 24-й возвращает (перевес), на 32-й сам кончает партию победой (__neon.konec). Строка итога обязана совпасть с ходом сил, снятым снаружи.
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const PROBY = '/home/user/strategy-2d/proby', MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const url = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'ru-RU' }), p = await c.newPage(); const osh = []; p.on('pageerror', e => osh.push(String(e)));
await p.goto(url + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 30000 });
await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 500);
const r = await p.evaluate(() => new Promise(ok => { const N = window.__neon, ryad = []; let dal = false, zabral = false, pik = 0;
  const tik = () => { const S = N.S; if (!S) return requestAnimationFrame(tik); const ya = S.doma.find(d => d.vlad === 1 && d.tip === 'hq') || S.doma.find(d => d.vlad === 1);
    const on = S.doma.find(d => d.vlad === 2); if (S.t >= 11 && !dal && ya) { ya.n += 30; dal = true; } if (S.t >= 16 && !zabral) { ya.n = 2; N.__nich = S.doma.filter(d => d !== ya && d.vlad !== 2); for (const d of N.__nich) { d.vlad = 2; d.n = Math.max(d.n, 12); } zabral = true; } if (S.t >= 24 && !pik) { for (const d of N.__nich) d.vlad = 1; pik = 1; }
    let a = 0, e = 0; for (const d of S.doma) { if (d.vlad === 1) a += Math.floor(d.n); if (d.vlad === 2) e += Math.floor(d.n); } for (const w of S.voiny) if (!w.ubit) { if (w.vlad === 1) a++; if (w.vlad === 2) e++; }
    if (S.t >= 10 && !S.itog) { ryad.push([+S.t.toFixed(2), a - e]); }
    if (S.t >= 32 && !S.itog) N.konec(1, 1); if (S.itog || S.t > 150) return ok({ itog: S.itog, t: S.t, oc: S.oc && { greben: S.oc.greben, grebenDo: S.oc.grebenDo, yama: S.oc.yama, yamaT: S.oc.yamaT }, kadrov: ryad.length, ryad }); requestAnimationFrame(tik); }; tik(); }));
// гребень снаружи: самый большой перевес, который держался 1 с
let g = 0; for (let i = 0; i < r.ryad.length; i++) { let m = Infinity, j = i; while (j >= 0 && r.ryad[j][0] > r.ryad[i][0] - 1) m = Math.min(m, r.ryad[j--][1]); if (j >= 0) g = Math.max(g, Math.min(m, r.ryad[j][1])); }
await p.waitForTimeout(3500); await p.screenshot({ path: '/tmp/kadr/zhivaya_pobeda.png' });
const stroka = await p.evaluate(() => [...document.querySelectorAll('.svoc')].map(e => e.textContent));
console.log(JSON.stringify(r.ryad.filter((q, i) => i % 25 === 0).map(q => q.join(':')))); console.log(JSON.stringify({ itog: r.itog, dlit: +r.t.toFixed(1), kadrov: r.kadrov, 'кадров/с': +(r.kadrov / (r.t - 10)).toFixed(1), schetIgry: r.oc, grebenSnaruzhi: g, stroka, osh }));
await b.close(); srv.close();
