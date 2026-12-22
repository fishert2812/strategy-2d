// Сторож «Затмения» (ocenka.js, ступень 2; galaktika.js → venec; design/neon_svobodno/ocenka_2112/ariz_venec.md).
// Роман 21.12: «эти 3 звезды уже всех заебали нужно что то свое крутое». Звезда уровня, взятая победой из ямы, носит на карте тёмный венец.
// Браузер, 390×844: в телефон записаны ямы трёх побед (узкий, средний, широкий венец) и одна звезда без ямы. Мерим точки холста карты
// по кольцам вокруг каждой звезды (радиусы 3–26 точек окна, шаг 1) и считаем ширину тёмной полосы: у звезды без венца её нет,
// у узкого, среднего и широкого венца она растёт.
// Самопроверки: яма ниже порога и выключенная галочка венца не дают; без записи карта прежняя.
// Запуск: node proby/neon/svobodno/test_svob_venec.mjs <адрес /neon/svobodno/>; PW — путь к playwright. ≈ 25 с.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/';
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), plokho = [], T0 = Date.now();
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const NJ = await (await fetch(URL0 + 'neon.json')).json(), GJ = await (await fetch(URL0 + 'galaktika.json')).json(), K = NJ.svob.ocenka, [g1, g2, g3] = K.venec, ZV = ['2.1', '2.2', '2.3', '2.4'], TMA = 30;
// Ширина тёмной полосы: сколько колец подряд (шаг 1 точка окна) темнее TMA. Яркость кольца — медиана по 24 точкам: спутник или блик её не сдвигают.
async function zamer(oc, opyty) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block' }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(String(e)));
  await ctx.addInitScript(([oc, opyty]) => { const z = { neon_blok: { blok: 2, uroven: 4, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: { '1.1': 3, '1.2': 2, '1.3': 3, '1.4': 1, '1.5': 2, '2.1': 1, '2.2': 1, '2.3': 1, '2.4': 1 }, neon_oc_urovni: oc, neon_opyty: opyty }; for (const k in z) if (z[k]) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); }, [oc, opyty]);
  await p.goto(URL0 + '?test=1'); await p.waitForFunction(() => window.__neon && window.__neon.gk && window.__neon.gk.kadrov() > 10, null, { timeout: 30000 }); await p.waitForTimeout(3000);
  const r = await p.evaluate(([ZV, TMA]) => { const cv = document.querySelector('canvas.gk'), g = cv.getContext('2d'), k = cv.width / cv.getBoundingClientRect().width, o = {};
    for (const z of ZV) { const q = window.__neon.gk.tochka(z); if (!q) { o[z] = null; continue; } const pr = []; for (let rad = 3; rad <= 26; rad++) { const v = []; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, d = g.getImageData(Math.round((q.x + rad * Math.cos(a)) * k), Math.round((q.y + rad * Math.sin(a)) * k), 1, 1).data; v.push(0.3 * d[0] + 0.59 * d[1] + 0.11 * d[2]); } v.sort((x, y) => x - y); pr.push(Math.round(v[12])); }
      let luch = 0, tek = 0; for (const y of pr) { tek = y <= TMA ? tek + 1 : 0; luch = Math.max(luch, tek); } o[z] = { shir: luch, min: Math.min(...pr) }; } return o; }, [ZV, TMA]);
  await ctx.close(); return { r, osh }; }
const S = await zamer({ '2.1': g1 + 1, '2.2': g2 + 1, '2.3': g3 + 5 }), P = await zamer(null), f = q => q ? `${q.shir} (темнее всего ${q.min})` : 'нет';
console.log(`ПАСПОРТ: заказано 4 звезды системы 2 на карте 390×844 ×2 (ямы ${g1 + 1}, ${g2 + 1}, ${g3 + 5} и без ямы); на деле ширина тёмной полосы в точках окна: ${ZV.map(z => z + ' — ' + f(S.r[z])).join(', ')}; без записи: ${ZV.map(z => z + ' — ' + f(P.r[z])).join(', ')}`);
nado(!S.osh.length && !P.osh.length, 'ошибок скрипта нет' + (S.osh[0] ? ': ' + S.osh[0] : ''));
nado(ZV.every(z => S.r[z] && P.r[z]), 'все четыре звезды системы 2 есть на карте');
if (ZV.every(z => S.r[z] && P.r[z])) { const s = S.r, p0 = P.r;
  nado(ZV.every(z => p0[z].shir === 0), `без записи тёмных полос нет (${ZV.map(z => p0[z].shir).join(', ')})`);
  nado(s['2.4'].shir === 0, `звезда 2.4 без ямы — без венца (полоса ${s['2.4'].shir})`);
  nado(s['2.1'].shir >= 2, `узкий венец виден: тёмная полоса ${s['2.1'].shir} точки (нужно от 2)`);
  nado(s['2.2'].shir >= s['2.1'].shir + 2 && s['2.3'].shir >= s['2.2'].shir + 2, `венцы различимы: узкий ${s['2.1'].shir}, средний ${s['2.2'].shir}, широкий ${s['2.3'].shir} (шаг не меньше 2 точек)`);
  // самопроверки
  const M = await zamer({ '2.1': g1 - 1, '2.2': 0 }); nado(M.r['2.1'].shir === 0 && M.r['2.2'].shir === 0, `самопроверка: яма ниже порога (${g1 - 1}) венца не даёт (полоса ${M.r['2.1'].shir})`);
  const V = await zamer({ '2.1': g3 + 5, '2.2': g3 + 5 }, { sv_ocenka: 'vykl' }); nado(V.r['2.1'].shir === 0 && V.r['2.2'].shir === 0, `самопроверка: галочка «Оценка» выключена — венцов нет (полоса ${V.r['2.1'].shir})`); }
await b.close(); const sek = ((Date.now() - T0) / 1000).toFixed(0);
console.log(plokho.length ? `test_svob_venec: ${plokho.length} проверок красные (${sek} с)` : `test_svob_venec: всё зелёное (${sek} с)`); process.exit(plokho.length ? 1 : 0);
