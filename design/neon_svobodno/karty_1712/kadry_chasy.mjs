// Шаг 5: кадры полей-часов 390×844 (deviceScaleFactor 2) по образцу ../polya_vdvoem/kadry.mjs: две вкладки (?svyaz=vkladki&polya=<ключ>), хозяин зовёт, друг входит.
// Хозяин: два кадра с разницей ~3,5 с (ворота повернулись). Поля берутся из proby/neon/svobodno/polya_vdvoem.json ЧЕРНОВОЙ копии (git worktree), основное дерево не трогаем.
// node kadry_chasy.mjs <корень копии> <папка кадров> [ключи…]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const { chromium } = await import(execSync('npm root -g').toString().trim() + '/playwright/index.mjs');
const KOR = path.resolve(process.argv[2]), PROBY = path.join(KOR, 'proby'), OUT = path.resolve(process.argv[3]); fs.mkdirSync(OUT, { recursive: true });
const PL = JSON.parse(fs.readFileSync(path.join(PROBY, 'neon/svobodno/polya_vdvoem.json'))), KL = process.argv.slice(4).length ? process.argv.slice(4) : ['mayak', 'karaul', 'turniket'];
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const b = await chromium.launch({ args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
let plokho = 0;
for (const k of KL) {
  const URL0 = `http://127.0.0.1:${srv.address().port}/neon/svobodno/?svyaz=vkladki&polya=${k}`;
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'ru-RU' });
  await ctx.addInitScript(() => { try { const o = JSON.parse(localStorage.getItem('neon_opyty') || '{}'); o.svob = 'vkl'; localStorage.setItem('neon_opyty', JSON.stringify(o)); } catch (_) {} });
  const A = await ctx.newPage(), B = await ctx.newPage(), osh = [];
  for (const p of [A, B]) { p.on('pageerror', e => osh.push(e.message)); p.on('console', m => { if (m.type() === 'error') osh.push('console: ' + m.text()); }); }
  await A.goto(URL0 + '&profil=a'); await A.waitForSelector('button[data-m="drug"]', { timeout: 20000 });
  await A.click('button[data-m="drug"]'); await A.click('button[data-m="d_pozvat"]');
  await A.waitForFunction(() => window.__onlajn.sost().kod, null, { timeout: 10000 }); const kod = await A.evaluate(() => window.__onlajn.sost().kod);
  await B.goto(URL0 + '&profil=b&drug=' + kod);
  await Promise.all([A, B].map(p => p.waitForFunction(() => window.__onlajn && window.__onlajn.sost().igra && window.__onlajn.sost().tik > 15, null, { timeout: 25000 })));
  await A.waitForTimeout(600);
  const sost = () => A.evaluate(() => { const K = window.__onlajn.sost().K; return { t: K.t, d: K.doma.length, k: (K.kamni || []).length }; });
  const pole = PL.spisok.find(p => p.k === k), ozhid = 2 + pole.doma.reduce((s, d) => s + (d[4] ? 2 : 1), 0);
  const s1 = await sost(); await A.screenshot({ path: `${OUT}/${k}_1.png` }); await A.waitForFunction(t0 => window.__onlajn.sost().K.t >= t0 + 3.5, s1.t, { timeout: 20000, polling: 'raf' }); const s2 = await sost(); await A.screenshot({ path: `${OUT}/${k}_2.png` });
  const ok = s1.d === ozhid && !osh.length;
  console.log((ok ? 'ok ' : 'ПРОВАЛ ') + k, 'планет', s1.d, '/', ozhid, 'камней', s1.k, 't кадров', s1.t?.toFixed?.(2), s2.t?.toFixed?.(2), osh.slice(0, 5).join('; ')); if (!ok) plokho++;
  await ctx.close();
}
await b.close(); srv.close(); process.exit(plokho ? 1 : 0);
