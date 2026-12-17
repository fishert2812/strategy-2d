// Проба «Полей того вечера» в браузере (390×844): галочки sv_zhiv_david и sv_zhiv_vecher стоят.
// Смотрит: первая партия идёт на раскладе самой быстрой победы Давида (zhivye.json → vecher.david[0]), соперник стреляет,
// после победы следующая партия — на втором раскладе, после поражения — на том же; поход (sv_neon_blok) не двигается; ошибок страницы нет.
// node proba_vecher.mjs. Не шаг CI — инструмент. Кадр — out/revansh_proba.png.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execSync } from 'node:child_process';
const { chromium } = await import(process.env.PW || execSync('npm root -g').toString().trim() + '/playwright/index.mjs');
const KOREN = path.resolve(new URL('../../..', import.meta.url).pathname), PROBY = path.join(KOREN, 'proby'), VE = JSON.parse(fs.readFileSync(path.join(PROBY, 'neon/svobodno/zhivye.json'), 'utf8')).vecher.david;
const TIP = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const srv = http.createServer((q, r) => { let f = path.join(PROBY, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const BLOK = JSON.stringify({ blok: 2, uroven: 2, proigr: 0, vBloke: 0, boss: 0 });
const b = await chromium.launch({ args: ['--no-sandbox'] }), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'ru-RU' });
await ctx.addInitScript(bl => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.setItem('sv_neon_opyty', JSON.stringify({ sv_zhiv_david: 'vkl', sv_zhiv_vecher: 'vkl' })); localStorage.setItem('sv_neon_partij', '30'); localStorage.setItem('sv_neon_blok', bl); }, BLOK);
const p = await ctx.newPage(), osh = [], plokho = []; p.on('pageerror', e => osh.push('pageerror: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/version\.txt|Failed to load resource/.test(m.text())) osh.push('console: ' + m.text()); });
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const rasklad = () => p.evaluate(() => { const s = window.__otlov.spisok().filter(q => q[1] === 'партия').pop(); return s ? +(/расклад (\d+)/.exec(s[2]) || [])[1] : 0; });
const vBoj = async () => { const k = 'button[data-m="dalshe"]:visible, #esche:visible'; await p.waitForSelector(k, { timeout: 30000 }); await p.waitForTimeout(500); await p.click(k, { force: true }); await p.waitForFunction(() => window.__neon && window.__neon.S && !window.__neon.S.itog && window.__neon.S.t > 0.5 && window.__neon.S.t < 5, null, { timeout: 30000 }); };
await p.goto(`http://127.0.0.1:${srv.address().port}/neon/svobodno/?test=1`); await vBoj();
const s1 = await p.evaluate(() => ({ pl: window.__neon.S.doma.length, hq2: window.__neon.S.doma.find(d => d.tip === 'hq' && d.vlad === 2).n })); nado(await rasklad() === VE[0], `партия 1 идёт на первом поле вечера (расклад ${await rasklad()}, ждём ${VE[0]}), планет ${s1.pl}`);
let videl = 0, zhestov = 0; for (let i = 0; i < 48; i++) { await p.waitForTimeout(250); const n = await p.evaluate(() => { const S = window.__neon.S; return S.itog ? -1 : S.voiny.filter(w => w.vlad === 2).length; }); if (n < 0) break; if (n > videl) zhestov++; videl = n; if (i === 24) await p.screenshot({ path: path.join(KOREN, 'out/revansh_proba.png') }); }
nado(zhestov >= 2, `соперник стреляет: замечено волн искр ${zhestov}`);
await p.evaluate(() => window.__neon.konec(1)); await p.waitForTimeout(4500); if (process.env.DUMP) { console.log(await p.evaluate(() => [...document.querySelectorAll("button")].filter(q => q.getClientRects().length).map(q => (q.dataset.m || q.dataset.k || q.id) + ":" + q.textContent.trim().slice(0, 14)).join(" | "))); await p.screenshot({ path: "out/revansh_itog.png" }); } await vBoj(); nado(await rasklad() === VE[1], `после победы — второе поле (расклад ${await rasklad()}, ждём ${VE[1]})`);
await p.evaluate(() => window.__neon.konec(2)); await p.waitForTimeout(4500); await vBoj(); nado(await rasklad() === VE[1], `после поражения — то же поле (расклад ${await rasklad()}, ждём ${VE[1]})`);
const pam = await p.evaluate(() => ({ blok: localStorage.getItem('neon_blok'), n: localStorage.getItem('neon_zhiv_vecher') })); nado(pam.blok === BLOK, 'поход не сдвинулся: ' + pam.blok); nado(pam.n === '{"david":1}', 'пройденные поля в памяти: ' + pam.n);
const zh = await p.evaluate(() => window.__otlov.spisok().filter(s => /живой соперник/.test(s[1])).length); nado(zh === 3, `строк «живой соперник» в журнале: ${zh} (ждём 3)`);
nado(!osh.length, 'ошибок страницы нет: ' + osh.slice(0, 3).join(' ; '));
await b.close(); srv.close(); process.exit(plokho.length ? 1 : 0);
