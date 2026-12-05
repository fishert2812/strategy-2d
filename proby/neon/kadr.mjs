// Кадр «Неона» в размере iPhone одной командой (для исполнителей: README_DLYA_ISPOLNITELYA.md, раздел «Кадр»).
// Сам поднимает сервер на папке proby/ (three.js берётся из ../zaplyv/), кладёт в телефон нужное состояние, снимает PNG.
//   node proby/neon/kadr.mjs                                   — главный экран (карта), 390×844, out/kadr.png
//   node proby/neon/kadr.mjs --ekran pole --sek 4               — партия: жмёт «Играть», ждёт 4 с игрового времени
//   node proby/neon/kadr.mjs --blok '{"blok":5,"uroven":2,"proigr":0,"vBloke":0,"boss":0}' --ekran pole
//   node proby/neon/kadr.mjs --stupen 10 --opyty '{"bezslov":"vykl"}' --w 375 --h 667 --out out/kadr_375.png
// --ekran dom|pole; --stupen N — узел (neon_lestnica); --blok — состояние neon_blok; --opyty — ручные галочки (neon_opyty);
// --zapis '{"ключ":значение}' — любые другие ключи localStorage; --seed (по умолчанию 5); --dpr 2 для кадра Роману, 1 для себя.
// Печатает паспорт: что заказано и что вышло (экран, узел, блок, игровое время). Код игры не трогает.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
const pwPut = process.env.PW || (() => { try { const g = path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs'); return fs.existsSync(g) ? g : 'playwright'; } catch (_) { return 'playwright'; } })(); // как в шагах проверки: PW, иначе глобальный
const pw = await import(pwPut).then(m => m.default || m);
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const ekran = A.ekran || 'dom', W = +(A.w || 390), H = +(A.h || 844), sek = +(A.sek || 3), out = A.out || 'out/kadr.png';
const PROBY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
let url = A.url, srv = null;
if (!url) {
  srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(PROBY)) { r.writeHead(403); return r.end(); }
    if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); url = `http://127.0.0.1:${srv.address().port}/neon/`;
}
const zapis = { ...(A.zapis ? JSON.parse(A.zapis) : {}) };
if (A.stupen) zapis.neon_lestnica = { stupen: +A.stupen, podryad: 0, shchit: false, rekord: +A.stupen };
if (A.blok) zapis.neon_blok = JSON.parse(A.blok);
if (A.opyty) zapis.neon_opyty = JSON.parse(A.opyty);
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +(A.dpr || 2), hasTouch: true, isMobile: true });
const p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
await p.addInitScript(z => { if (sessionStorage.getItem('kadr')) return; sessionStorage.setItem('kadr', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zapis);
await p.goto(url + '?seed=' + (A.seed || 5)); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
if (ekran === 'pole') {
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(W / 2, H * 0.6); // заставка перед боем ждёт касания
  await p.waitForFunction(s => window.__neon.S.t >= s || window.__neon.S.itog, sek, { timeout: 60000 }).catch(() => {});
} else await p.waitForTimeout(1500);
fs.mkdirSync(path.dirname(out), { recursive: true }); await p.screenshot({ path: out });
const v = await p.evaluate(() => { const n = window.__neon; return { t: Math.round(n.S.t * 10) / 10, uzel: n.lest && n.lest.stupen, blok: n.blk ? JSON.stringify(n.blk) : '—', menu: !!document.querySelector('#menu.on'), versiya: n.D.versiya }; });
console.log(`ПАСПОРТ кадра: заказано экран ${ekran}, ${W}×${H}${A.stupen ? ', узел ' + A.stupen : ''}${A.blok ? ', блок ' + A.blok : ''}; вышло: ${v.menu ? 'меню открыто' : 'поле'}, узел ${v.uzel}, блок ${v.blok}, игровое время ${v.t} с, Неон ${v.versiya}; файл ${out}${osh.length ? '; ОШИБКИ: ' + osh.join(' | ') : ''}`);
await b.close(); if (srv) srv.close(); if (osh.length || (ekran === 'pole' && v.menu)) process.exit(1);
