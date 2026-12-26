// Карта-галактика в движке Safari (WebKit): node proby/neon/safari_karta.mjs <адрес /neon/> <webkit|chromium> <папка кадров>.
// Запускает tools/web/check_neon.sh в workflow web (образ Playwright с WebKit); локально идёт в Chromium.
// Роман играет в Safari, а все сторожа «Неона» идут в Chromium: этот прогон открывает главный экран в размере iPhone,
// проходит три глубины карты настоящими касаниями, снимает кадр каждой и начинает партию.
// Провал: ошибка страницы, холста карты нет, холст пустой или залит одним цветом, знак «ты здесь» за экраном,
// касание не меняет глубину, партия не началась. PW — путь к playwright (в облаке он стоит не в папке проекта).
import fs from 'node:fs';
const pw = (await import(process.env.PW || 'playwright')).default, [URL0, B = 'webkit', OUT = 'out/neon_safari'] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
let prov = 0, bad = 0; const nado = (ok, t) => { prov++; if (!ok) bad++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); };
const b = await pw[B].launch(B === 'chromium' ? { ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] } : {});
const c = await b.newContext({ ...pw.devices['iPhone 13'], deviceScaleFactor: 2, locale: 'ru-RU' }), p = await c.newPage(), err = [];
p.on('pageerror', e => err.push(e.message));
await p.addInitScript(() => { if (sessionStorage.getItem('t')) return; sessionStorage.setItem('t', 1); localStorage.setItem('neon_blok', JSON.stringify({ blok: 3, uroven: 2, proigr: 0, vBloke: 0, boss: 0 })); localStorage.setItem('neon_prolet', '1'); });
await p.goto(URL0 + '?seed=5&test=1', { timeout: 60000 });
const est = await p.waitForFunction(() => window.__neon && window.__neon.gk && document.querySelector('canvas.gk'), null, { timeout: 30000 }).then(() => true, () => false);
nado(est, 'главный экран открылся, холст карты на месте' + (err.length ? ' · ' + err.join(' | ') : ''));
// Мерка картины: доля светлых точек и число разных цветов. Пустой или залитый холст даёт 0 % или 1 цвет.
const merka = pusto => p.evaluate(pusto => { let cv = document.querySelector('canvas.gk'); if (pusto) { const n = document.createElement('canvas'); n.width = cv.width; n.height = cv.height; cv = n; }
  const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, cveta = new Set(); let svet = 0;
  for (let i = 0; i < d.length; i += 16) { if (Math.max(d[i], d[i + 1], d[i + 2]) > 40) svet++; cveta.add((d[i] >> 4) << 8 | (d[i + 1] >> 4) << 4 | d[i + 2] >> 4); }
  return { svet: svet / (d.length / 16) * 100, cvetov: cveta.size, w: cv.width, h: cv.height }; }, pusto);
const horosh = m => m.w >= 300 && m.h >= 300 && m.svet >= 0.5 && m.svet <= 95 && m.cvetov >= 30;
const sost = () => p.evaluate(() => { const g = window.__neon.gk, r = document.querySelector('canvas.gk').getBoundingClientRect(), t = g.ty(); return { vid: g.vid(), ty: t && { x: r.left + t.x, y: r.top + t.y }, w: innerWidth, h: innerHeight }; });
const glubina = async (vid, imya) => { await p.waitForFunction(v => window.__neon.gk.vid() === v, vid, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(1600);
  const s = await sost(), m = await merka(false); await p.screenshot({ path: `${OUT}/${imya}.png` });
  nado(s.vid === vid, `глубина «${imya}»: карта показывает ${s.vid}, ждали ${vid}`);
  nado(horosh(m), `глубина «${imya}»: картина живая — холст ${m.w}×${m.h}, светлых точек ${m.svet.toFixed(1)} %, разных цветов ${m.cvetov}`);
  nado(!!s.ty && s.ty.x > 8 && s.ty.x < s.w - 8 && s.ty.y > 8 && s.ty.y < s.h - 8, `глубина «${imya}»: знак «ты здесь» на экране (${s.ty ? Math.round(s.ty.x) + ', ' + Math.round(s.ty.y) : 'нет'})`); };
if (est) {
  await glubina('sis', 'zvezda');
  const pu = await merka(true); nado(!horosh(pu), `самопроверка: пустой холст того же размера мерка бракует (светлых ${pu.svet.toFixed(1)} %, цветов ${pu.cvetov})`);
  await p.tap('#menu [data-m="obzor"]'); await glubina('sek', 'sektor');
  await p.tap('#menu [data-m="obzor"]'); await glubina('gal', 'set');
  const q = await p.evaluate(() => { const r = document.querySelector('canvas.gk').getBoundingClientRect(), t = window.__neon.gk.tochka('с3'); return t && { x: r.left + t.x, y: r.top + t.y }; });
  if (q) await p.touchscreen.tap(q.x, q.y); await p.waitForFunction(() => window.__neon.gk.vid() === 'sek', null, { timeout: 8000 }).catch(() => {});
  nado((await sost()).vid === 'sek', 'касание стража своего сектора во всей сети открывает сектор');
  await p.tap('#menu [data-m="dalshe"]'); const boj = await p.waitForFunction(() => window.__neon.S.t > 1 && !document.querySelector('#menu.on'), null, { timeout: 30000 }).then(() => true, () => false);
  await p.screenshot({ path: `${OUT}/partiya.png` }); nado(boj, '«Играть» с карты начинает партию, время партии идёт');
  nado(!err.length, 'ошибок скрипта нет ' + err.join(' | '));
}
await b.close();
console.log(`ПАСПОРТ safari_karta: движок ${B}, окно iPhone 13, заказано 3 глубины карты, касание стража, партия и 1 самопроверка; вышло проверок ${prov}, красных ${bad}; кадры в ${OUT}`);
process.exit(bad || prov < 13 ? 1 : 0);
