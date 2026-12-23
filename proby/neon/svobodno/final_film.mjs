// final_film.mjs — запись финала настоящими касаниями. node final_film.mjs [адрес пробы] [имя] [ширина] [высота]
import fs from 'node:fs';
const { chromium } = await import('/opt/node-tools/node_modules/playwright/index.mjs');
const U = process.argv[2] || 'http://127.0.0.1:8972/neon/svobodno/final_proba.html?v=1', imya = process.argv[3] || 'fin2v', w = +(process.argv[4] || 440), h = +(process.argv[5] || 956), dir = '/tmp/s/film/' + imya;
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ args: ['--no-sandbox'] }), c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, recordVideo: { dir, size: { width: w, height: h } } });
const p = await c.newPage(), T0 = Date.now(), osh = []; p.on('pageerror', e => osh.push(e.message)); p.on('console', m => { if (m.type() === 'error') osh.push(m.text()); });
const cdp = await c.newCDPSession(p), zhd = ms => new Promise(r => setTimeout(r, ms)), tch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y, id: 1 })) });
const vedi = async (x0, y0, x1, y1, ms = 420, n = 14) => { await tch('touchStart', [[x0, y0]]); for (let i = 1; i <= n; i++) { await zhd(ms / n); await tch('touchMove', [[x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]]); } await zhd(120); await tch('touchEnd', []); return (Date.now() - T0) / 1000; };
await p.goto(U); await p.waitForFunction(() => window.__gotovo, null, { timeout: 20000 }); const tPokaz = (Date.now() - T0) / 1000;
const G = await p.evaluate(() => { const g = __final.geom(); return g; }), k = G.L / 200;
await zhd(1100); await p.evaluate(() => { __ves.n = 0; __ves.ms = 0; }); await zhd(700); const vesPokoj = await p.evaluate(() => ({ kadrov_v_s: +(__ves.n / .7).toFixed(1), ms_na_kadr: +(__ves.ms / Math.max(1, __ves.n)).toFixed(2) })); // вес моего холста в покое
const t1 = await vedi(G.x - 150 * k, G.y - 14 * k, G.x - 110 * k, G.y + 146 * k); // поперёк двух левых ветвей
const s1 = await p.evaluate(() => __final.sost()); await zhd(3200);
const t2 = await vedi(G.x, G.y, G.x, G.y + 80, 380); // с тела вниз на 80 точек
const s2 = await p.evaluate(() => { __ves.n = 0; __ves.ms = 0; return __final.sost(); }); await zhd(1500); const vesZalp = await p.evaluate(() => ({ kadrov_v_s: +(__ves.n / 1.5).toFixed(1), ms_na_kadr: +(__ves.ms / Math.max(1, __ves.n)).toFixed(2) })); await zhd(1700);
await tch('touchStart', [[w / 2, h * .4]]); await zhd(40); await tch('touchEnd', []); const t3 = (Date.now() - T0) / 1000; await zhd(1900); const s3 = await p.evaluate(() => __final.sost());
const sob = await p.evaluate(() => [window.__sob, document.body.dataset.konec]);
await c.close(); await b.close(); const v = fs.readdirSync(dir).find(f => f.endsWith('.webm')); fs.renameSync(dir + '/' + v, dir + '/v.webm');
fs.writeFileSync(dir + '/t.txt', JSON.stringify({ tPokaz, t1, t2, t3 }));
console.log(JSON.stringify({ tPokaz, t1, t2, t3, vesPokoj, vesZalp, s1: s1.vypushcheno, s2: s2.vypushcheno, iskr: [s1.iskr, s2.iskr], konec: s3.konec, sob: sob[0].filter(q => q[0] !== 'ton'), osh }));
