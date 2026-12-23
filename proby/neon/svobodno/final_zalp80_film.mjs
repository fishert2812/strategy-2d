// final_zalp80_film.mjs — запись «Залпа из восьмидесяти» настоящими касаниями. node final_zalp80_film.mjs [адрес] [имя] [ширина] [высота]
import fs from 'node:fs';
const { chromium } = await import('/opt/node-tools/node_modules/playwright/index.mjs');
const U = process.argv[2] || 'http://127.0.0.1:8979/neon/svobodno/final_zalp80_proba.html', imya = process.argv[3] || 'z9v', w = +(process.argv[4] || 440), h = +(process.argv[5] || 956), dir = '/tmp/s/film/' + imya;
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ args: ['--no-sandbox'] }), c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, recordVideo: { dir, size: { width: w, height: h } } });
const p = await c.newPage(), T0 = Date.now(), osh = [], sek = () => +((Date.now() - T0) / 1000).toFixed(2); p.on('pageerror', e => osh.push(e.message)); p.on('console', m => { if (m.type() === 'error') osh.push(m.text()); });
const cdp = await c.newCDPSession(p), zhd = ms => new Promise(r => setTimeout(r, ms)), tch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y, id: 1 })) });
const vedi = async (x0, y0, x1, y1, ms = 420, n = 14) => { await tch('touchStart', [[x0, y0]]); for (let i = 1; i <= n; i++) { await zhd(ms / n); await tch('touchMove', [[x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]]); } await zhd(140); await tch('touchEnd', []); return sek(); };
const ves = async ms => { await p.evaluate(() => { __ves.n = 0; __ves.ms = 0; }); await zhd(ms); return p.evaluate(ms => ({ kadrov_v_s: +(__ves.n / (ms / 1000)).toFixed(1), ms_na_kadr: +(__ves.ms / Math.max(1, __ves.n)).toFixed(2) }), ms); };
await p.goto(U); await p.waitForFunction(() => window.__gotovo, null, { timeout: 20000 }); const tPokaz = sek();
await zhd(2500); const vesKopit = await ves(1500);
await p.waitForFunction(() => __final.sost().faza === 'zhdyot', null, { timeout: 20000 }); const tZhdyot = sek(); const vesPokoj = await ves(1000);
const G = (await p.evaluate(() => __final.sost())).yadro;
let tSlabo = null, sSlabo = null; if (process.env.SLABO) { tSlabo = await vedi(G.x, G.y, G.x + 4, G.y + 20, 200, 6); await zhd(500); sSlabo = await p.evaluate(() => { const s = __final.sost(); return [s.faza, s.slabo]; }); }
const tZalp = await vedi(G.x, G.y, G.x, G.y + 110, 420); // жест боя: из Ядра вниз на 110 точек и отпустить
await p.waitForFunction(() => __final.sost().faza === 'uhod', null, { timeout: 20000 }); const tRazlom = sek(); const vesZalp = await ves(1500);
await p.waitForFunction(() => __final.sost().faza === 'zovyot', null, { timeout: 20000 }); const tZovyot = sek(), s2 = await p.evaluate(() => __final.sost()); const vesZov = await ves(1300);
await tch('touchStart', [[s2.zov.x, s2.zov.y]]); await zhd(40); await tch('touchEnd', []); const tVhod = sek(); await zhd(1700); const s3 = await p.evaluate(() => __final.sost());
const sob = await p.evaluate(() => [window.__sob, document.body.dataset.konec]);
await c.close(); await b.close(); const v = fs.readdirSync(dir).find(f => f.endsWith('.webm')); fs.renameSync(dir + '/' + v, dir + '/v.webm');
const T = { tPokaz, tZhdyot, tSlabo, tZalp, tRazlom, tZovyot, tVhod, vsego: sek() }; fs.writeFileSync(dir + '/t.txt', JSON.stringify(T));
console.log(JSON.stringify({ ...T, vesKopit, vesPokoj, vesZalp, vesZov, sSlabo, dalnih: s2.dalnih, zazhzheno: s2.zazhzheno, konec: s3.konec, faza: s3.faza, tonov: sob[0].filter(q => q[0] === 'ton').length, sob: sob[0].filter(q => q[0] !== 'ton'), osh }));
