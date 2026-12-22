// Сторож «Затмения» (ocenka.js, ступень 2; galaktika.js → venec; design/neon_svobodno/ocenka_2112/ariz_venec.md).
// Роман 21.12: «эти 3 звезды уже всех заебали нужно что то свое крутое». Звезду уровня, взятую победой из ямы, закрывает тёмный диск: затмение.
// Браузер, 390×844: в телефон записаны ямы трёх побед (частное, глубокое, полное затмение) и одна звезда без ямы. Берём точки холста карты
// в квадрате вокруг каждой звезды и мерим три вещи: площадь тьмы (точек темнее TMA в круге 9 точек окна), сдвиг центра тьмы от центра звезды
// (фаза: диск заходит сбоку → сдвиг велик; полное → сдвиг около нуля) и свет короны (средняя яркость кольца 8–13 точек против той же звезды без записи).
// Самопроверки: яма ниже порога и выключенная галочка затмения не дают; без записи карта прежняя. Сброс прогресса и стражей держит test_svob_ocenka.mjs.
// Запуск: node proby/neon/svobodno/test_svob_venec.mjs <адрес /neon/svobodno/>; PW — путь к playwright. ≈ 30 с.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/';
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), plokho = [], T0 = Date.now();
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const NJ = await (await fetch(URL0 + 'neon.json')).json(), GJ = await (await fetch(URL0 + 'galaktika.json')).json(), K = NJ.svob.ocenka, [g1, g2, g3] = K.venec, ZV = ['2.1', '2.2', '2.3', '2.4'], TMA = 30;
// Тьма: точки темнее TMA в круге 9 точек окна вокруг звезды (шаг 1 точка окна). Сдвиг — расстояние от центра звезды до центра тьмы. Корона — средняя яркость кольца 8–13.
async function zamer(oc, opyty) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block' }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(String(e)));
  await ctx.addInitScript(([oc, opyty]) => { const z = { neon_blok: { blok: 2, uroven: 4, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: { '1.1': 3, '1.2': 2, '1.3': 3, '1.4': 1, '1.5': 2, '2.1': 1, '2.2': 1, '2.3': 1, '2.4': 1 }, neon_oc_urovni: oc, neon_opyty: opyty }; for (const k in z) if (z[k]) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); }, [oc, opyty]);
  await p.goto(URL0 + '?test=1'); await p.waitForFunction(() => window.__neon && window.__neon.gk && window.__neon.gk.kadrov() > 10, null, { timeout: 30000 }); await p.waitForTimeout(3000);
  const r = await p.evaluate(([ZV, TMA]) => { const cv = document.querySelector('canvas.gk'), g = cv.getContext('2d'), k = cv.width / cv.getBoundingClientRect().width, o = {}, N = 14;
    for (const z of ZV) { const q = window.__neon.gk.tochka(z); if (!q) { o[z] = null; continue; } const d = g.getImageData(Math.round((q.x - N) * k), Math.round((q.y - N) * k), Math.round(2 * N * k) + 1, Math.round(2 * N * k) + 1), W = d.width; let n = 0, sx = 0, sy = 0, kor = 0, kn = 0;
      for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) { const i = 4 * (Math.round((y + N) * k) * W + Math.round((x + N) * k)), ya = 0.3 * d.data[i] + 0.59 * d.data[i + 1] + 0.11 * d.data[i + 2], rr = Math.hypot(x, y); if (rr <= 9 && ya <= TMA) { n++; sx += x; sy += y; } if (rr >= 8 && rr <= 13) { kor += ya; kn++; } }
      o[z] = { tma: n, sdvig: n ? +Math.hypot(sx / n, sy / n).toFixed(1) : 0, kor: Math.round(kor / kn) }; } return o; }, [ZV, TMA]);
  await ctx.close(); return { r, osh }; }
const S = await zamer({ '2.1': g1 + 1, '2.2': g2 + 1, '2.3': g3 + 5 }), P = await zamer(null), f = q => q ? `тьма ${q.tma}, сдвиг ${q.sdvig}, кольцо ${q.kor}` : 'нет';
console.log(`ПАСПОРТ: заказано 4 звезды системы 2 на карте 390×844 ×2 (ямы ${g1 + 1}, ${g2 + 1}, ${g3 + 5} и без ямы); на деле (точки окна): ${ZV.map(z => z + ' — ' + f(S.r[z])).join('; ')}; без записи: ${ZV.map(z => z + ' — ' + f(P.r[z])).join('; ')}`);
nado(!S.osh.length && !P.osh.length, 'ошибок скрипта нет' + (S.osh[0] ? ': ' + S.osh[0] : ''));
nado(ZV.every(z => S.r[z] && P.r[z]), 'все четыре звезды системы 2 есть на карте');
if (ZV.every(z => S.r[z] && P.r[z])) { const s = S.r, p0 = P.r, D = 40;
  nado(ZV.every(z => p0[z].tma <= 4), `без записи тёмного диска нет (тьма ${ZV.map(z => p0[z].tma).join(', ')}; допуск 4 точки)`);
  nado(s['2.4'].tma <= 4, `звезда 2.4 без ямы — без затмения (тьма ${s['2.4'].tma})`);
  nado(['2.1', '2.2', '2.3'].every(z => s[z].tma >= D), `тёмный диск виден у всех трёх: ${s['2.1'].tma}, ${s['2.2'].tma}, ${s['2.3'].tma} точек (нужно от ${D})`);
  nado(s['2.1'].sdvig >= s['2.2'].sdvig + 1 && s['2.2'].sdvig >= s['2.3'].sdvig + 1, `фазы различимы по сдвигу диска: частное ${s['2.1'].sdvig}, глубокое ${s['2.2'].sdvig}, полное ${s['2.3'].sdvig} (шаг не меньше 1 точки)`);
  nado(s['2.3'].sdvig <= 1.5, `полное затмение: диск стоит по центру звезды (сдвиг ${s['2.3'].sdvig}, нужно до 1.5)`);
  nado(s['2.3'].kor - p0['2.3'].kor >= 12, `у полного затмения корона: кольцо 8–13 ярче, чем у той же звезды без записи, на ${s['2.3'].kor - p0['2.3'].kor} (нужно от 12)`);
  // самопроверки
  const M = await zamer({ '2.1': g1 - 1, '2.2': 0 }); nado(M.r['2.1'].tma <= 4 && M.r['2.2'].tma <= 4, `самопроверка: яма ниже порога (${g1 - 1}) затмения не даёт (тьма ${M.r['2.1'].tma})`);
  const V = await zamer({ '2.1': g3 + 5, '2.2': g3 + 5 }, { sv_ocenka: 'vykl' }); nado(V.r['2.1'].tma <= 4 && V.r['2.2'].tma <= 4, `самопроверка: галочка «Оценка» выключена — затмений нет (тьма ${V.r['2.1'].tma})`); }
await b.close(); const sek = ((Date.now() - T0) / 1000).toFixed(0);
console.log(plokho.length ? `test_svob_venec: ${plokho.length} проверок красные (${sek} с)` : `test_svob_venec: всё зелёное (${sek} с)`); process.exit(plokho.length ? 1 : 0);
