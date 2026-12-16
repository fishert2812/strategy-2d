// Вдвоём (две вкладки, ?svyaz=vkladki): галочки законов идут от хозяина в письме «старт» (onlajn.js, ключ zk). Вход — как proverka_vdvoem.mjs.
// Хозяин грузится со своими галочками, потом в общее хранилище кладутся галочки друга и грузится друг (main.js читает neon_opyty один раз при загрузке).
// node vdvoem2.mjs '<галочки хозяина JSON>' '<галочки друга JSON>'
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const { chromium } = await import(execSync('npm root -g').toString().trim() + '/playwright/index.mjs');
const PROBY = path.resolve(new URL('../../../proby', import.meta.url).pathname), GH = JSON.parse(process.argv[2]), GG = JSON.parse(process.argv[3]);
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/?svyaz=vkladki`;
const b = await chromium.launch({ args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU' });
const A = await ctx.newPage(), B = await ctx.newPage(), osh = [];
for (const [n, p] of [['хозяин', A], ['друг', B]]) p.on('pageerror', e => osh.push(n + ': ' + e.message));
const klad = g => { localStorage.setItem('sv_neon_opyty', JSON.stringify(g)); };
await A.addInitScript(klad, GH); await A.goto(URL0 + '&profil=a'); await A.waitForSelector('button[data-m="drug"]', { timeout: 20000 });
const svoiA = await A.evaluate(() => localStorage.getItem('neon_opyty'));
await A.click('button[data-m="drug"]'); await A.click('button[data-m="d_pozvat"]');
await A.waitForFunction(() => window.__onlajn.sost().kod, null, { timeout: 10000 }); const kod = await A.evaluate(() => window.__onlajn.sost().kod);
await B.addInitScript(klad, GG); await B.goto(URL0 + '&profil=b&drug=' + kod);
await Promise.all([A, B].map(p => p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 15, null, { timeout: 30000 })));
const svoiB = await B.evaluate(() => localStorage.getItem('neon_opyty'));
const sost = p => p.evaluate(() => { const P = window.__neon.P, s = window.__onlajn.sost(); return { rol: s.rol, svob: !!P.svob, promah: !!(P.svob && P.svob.promah && P.svob.promah.vkl), tetiva: !!(P.svob && P.svob.tetiva && P.svob.tetiva.vkl), t: +window.__neon.S.t.toFixed(1) }; });
const r = { galki_hozyaina: svoiA, galki_druga: svoiB, hozyain: await sost(A), drug: await sost(B), osh };
console.log(JSON.stringify(r)); await b.close(); srv.close();
