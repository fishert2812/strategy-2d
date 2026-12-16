// Кадры полей «Вдвоём» 390×844: две вкладки (?svyaz=vkladki&polya=<ключ>), хозяин зовёт, друг входит; кадр у обоих и сверка поля.
// node design/neon_svobodno/polya_vdvoem/kadry.mjs [папка=out/polya] [ключи…]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const { chromium } = await import(execSync('npm root -g').toString().trim() + '/playwright/index.mjs');
const KOR = path.resolve(new URL('../../..', import.meta.url).pathname), PROBY = path.join(KOR, 'proby'), OUT = path.resolve(process.argv[2] || path.join(KOR, 'out/polya')); fs.mkdirSync(OUT, { recursive: true });
const PL = JSON.parse(fs.readFileSync(path.join(PROBY, 'neon/svobodno/polya_vdvoem.json'))), KL = process.argv.slice(3).length ? process.argv.slice(3) : PL.spisok.map(p => p.k);
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const b = await chromium.launch({ args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
let plokho = 0;
for (const k of KL) {
  const URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/?svyaz=vkladki&polya=${k}`;
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU' });
  await ctx.addInitScript(() => { try { const o = JSON.parse(localStorage.getItem('neon_opyty') || '{}'); o.svob = 'vkl'; localStorage.setItem('neon_opyty', JSON.stringify(o)); } catch (_) {} });
  const A = await ctx.newPage(), B = await ctx.newPage(), osh = [];
  for (const p of [A, B]) { p.on('pageerror', e => osh.push(e.message)); }
  await A.goto(URL0 + '&profil=a'); await A.waitForSelector('button[data-m="drug"]', { timeout: 20000 });
  await A.click('button[data-m="drug"]'); await A.click('button[data-m="d_pozvat"]');
  await A.waitForFunction(() => window.__onlajn.sost().kod, null, { timeout: 10000 }); const kod = await A.evaluate(() => window.__onlajn.sost().kod);
  await B.goto(URL0 + '&profil=b&drug=' + kod);
  await Promise.all([A, B].map(p => p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 15, null, { timeout: 25000 })));
  await A.waitForTimeout(600);
  const pv = await Promise.all([A, B].map(p => p.evaluate(() => { const K = window.__onlajn.sost().K; return { d: K.doma.map(d => [d.x, d.y, d.tip, d.vlad]), k: (K.kamni || []).length, p: (K.portaly || []).length, z: (K.zerkala || []).length }; })));
  const pole = PL.spisok.find(p => p.k === k), ozhid = 2 + pole.doma.reduce((s, d) => s + (d[4] ? 2 : 1), 0), J = JSON.stringify;
  const ok = J(pv[0]) === J(pv[1]) && pv[0].d.length === ozhid && !osh.length;
  console.log((ok ? 'ok ' : 'ПРОВАЛ ') + k, 'планет', pv[0].d.length, '/', ozhid, 'камней', pv[0].k, 'порталов', pv[0].p, 'зеркал', pv[0].z, osh.join('; ')); if (!ok) plokho++;
  await A.screenshot({ path: `${OUT}/${k}.png` }); await B.screenshot({ path: `${OUT}/${k}_drug.png` });
  await ctx.close();
}
await b.close(); srv.close(); process.exit(plokho ? 1 : 0);
