// Кадры начала боёв 1.1–2.5 (18.12 вечер, методика «Момент руки»): node kadry.mjs [корень копии=этот репозиторий] [папка кадров=/mnt/project-files/neon/svobodno/urovni_1812/]
// Копия — git worktree, где urovni.json / neon.json / merka.json заменены кандидатами (kandidaty.json). Профиль нового игрока: пустое хранилище, для 1.N — neon_blok на уровне N и neon_partij = N−1.
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { execSync } from 'node:child_process';
const KOREN = process.argv[2] || new URL('../../../..', import.meta.url).pathname, OUT = process.argv[3] || '/mnt/project-files/neon/svobodno/urovni_1812/', PROBY = path.join(KOREN, 'proby');
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const pw = await import(path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m);
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/`;
const NOL = process.env.NOL === '1'; // NOL=1 — кадр в 0 с: ?skorost=0 (main.js: шагов правил за кадр 0), числа на кадре — числа начала боя (проверка кадров 7–9: кадр через секунды не сверить с таблицей)
const b = await pw.chromium.launch({ args: ['--no-sandbox'] });
const SP = process.env.SPISOK ? process.env.SPISOK.split(',').map(k => /^с\d/.test(k) ? [3 * +k[1] + 1, 0, +k[1], k.endsWith('.2') ? 1 : 0] : k.split('.').map((x, i) => +x - i)) : [[1,0],[1,1],[1,2],[1,3],[1,4],[2,0],[2,1],[2,2],[2,3],[2,4]]; // env SPISOK=3.1,3.2,с1,с3.2 — другие бои; сN — страж N (поле 1), сN.2 — его поле 2
for (const [bl, u, boss = 0, faza = 0] of SP) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, locale: 'ru-RU' }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  if (bl > 1 || u) await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const q in z) localStorage.setItem(q, JSON.stringify(z[q])); }, { neon_prolet: 1, neon_blok: { blok: bl, uroven: u, proigr: 0, vBloke: u, boss, ...(boss ? { faza } : {}) }, neon_partij: (bl - 1) * 5 + u, ...(bl > 1 ? { neon_sv_znachki: { korzina: 1, korobok: 1, katushka: 1 } } : {}) }); // со 2-го блока подписи значков «+ Ферма…» игрок уже видел в 1.1–1.5 (svZnachki, main.js): на кадре их нет, как в игре
  await p.goto(URL0 + '?seed=5' + (NOL ? '&skorost=0' : '')); await p.waitForFunction(() => window.__neon, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  const menu = await p.evaluate(() => !!document.querySelector('#menu.on')); if (menu) { const d = await p.$('[data-m="dalshe"]'); if (d) await d.click(); await p.waitForTimeout(1200); }
  if (NOL) await p.waitForTimeout(2500); else { await p.waitForFunction(() => window.__neon.S && window.__neon.S.t >= 0.3, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(900); }
  const info = await p.evaluate(() => { const S = window.__neon.S; return S ? { t: +S.t.toFixed(1), doma: S.doma.map(d => [d.tip, d.vlad, Math.floor(d.n), d.x, d.y]), kamni: (S.kamni || []).length } : null; });
  const f = path.join(OUT, boss ? `strazh_${boss}${faza ? '_2' : ''}.png` : `boi_${bl}_${u + 1}.png`); await p.screenshot({ path: f }); console.log(`${bl}.${u + 1}: меню ${menu}; ${f}; ${JSON.stringify(info)}; ошибок ${osh.length} ${osh.slice(0, 2).join('; ')}`); await ctx.close(); }
await b.close(); srv.close();
