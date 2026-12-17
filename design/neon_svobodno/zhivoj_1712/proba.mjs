// Проба «Живого соперника» в браузере (390×844): галочка sv_zhiv_david стоит, партия с компьютером на уровне 2.3, 30 с игры без касаний.
// Смотрит: в журнале есть строка «живой соперник david», соперник стреляет (жесты стороны 2), ошибок страницы нет. Кадр — out/zhivoj_proba.png.
// node proba.mjs [кто=david] [секунд=30]. Не шаг CI — инструмент.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const { chromium } = await import(process.env.PW || execSync('npm root -g').toString().trim() + '/playwright/index.mjs');
const KOREN = path.resolve(new URL('../../..', import.meta.url).pathname), PROBY = path.join(KOREN, 'proby'), kto = process.argv[2] || 'david', sek = +(process.argv[3] || 30);
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const b = await chromium.launch({ args: ['--no-sandbox'] }), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'ru-RU' });
await ctx.addInitScript(k => { localStorage.setItem('sv_neon_opyty', JSON.stringify({ ['sv_zhiv_' + k]: 'vkl' })); localStorage.setItem('sv_neon_partij', '30'); localStorage.setItem('sv_neon_blok', JSON.stringify({ blok: 2, uroven: 2, proigr: 0, vBloke: 0, boss: 0 })); }, kto);
const p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/version\.txt|Failed to load resource/.test(m.text())) osh.push('console: ' + m.text()); });
await p.goto(`http://127.0.0.1:${srv.address().port}/neon/svobodno/?test=1&seed=5`); await p.waitForSelector('button[data-m="dalshe"]', { timeout: 30000 }); await p.click('button[data-m="dalshe"]');
await p.waitForFunction(() => window.__neon && window.__neon.S && window.__neon.S.t > 0.5, null, { timeout: 30000 });
const zhesty = []; let videl = 0;
for (let i = 0; i < sek * 4; i++) { await p.waitForTimeout(250); const r = await p.evaluate(() => { const S = window.__neon.S; return { t: S.t, itog: S.itog, n: S.doma.filter(d => d.vlad === 2).reduce((s, d) => s + d.ochered.filter(o => o.tx != null).length, 0) + S.voiny.filter(w => w.vlad === 2).length, moih: S.doma.filter(d => d.vlad === 1).length, ego: S.doma.filter(d => d.vlad === 2).length }; });
  if (r.n > videl) zhesty.push(+r.t.toFixed(1)); videl = r.n; if (i === sek * 2) await p.screenshot({ path: path.join(KOREN, 'out/zhivoj_proba.png') }); if (r.itog) { console.log('партия кончилась на', r.t.toFixed(1), 'с, итог', r.itog); break; } }
const zh = await p.evaluate(() => window.__otlov.spisok().filter(s => /живой соперник|партия/.test(s[1])).map(s => s[1] + ' ' + s[2]));
console.log('журнал:', zh.join(' | ')); console.log('выстрелы соперника замечены на секундах:', zhesty.join(', ')); console.log('ошибок страницы:', osh.length, osh.slice(0, 3).join(' ; '));
await b.close(); srv.close(); process.exit(osh.length || !zh.some(s => s.includes('живой соперник ' + kto)) || zhesty.length < 3 ? 1 : 0);
