// Сторож «Затмения» (ocenka.js, ступень 2; galaktika.js → venec; design/neon_svobodno/ocenka_2112/ariz_venec.md).
// Роман 21.12: «эти 3 звезды уже всех заебали нужно что то свое крутое». Звезду уровня, взятую победой из ямы, закрывает тёмный диск: затмение.
// Браузер, 390×844: в телефон записаны ямы трёх побед (частное, глубокое, полное затмение) и одна звезда без ямы. Берём точки холста карты
// в квадрате вокруг каждой звезды и мерим три вещи (медиана 5 замеров через 0,7 с): площадь тьмы (точек темнее TMA в круге 9 точек окна), сдвиг центра тьмы от центра звезды
// (фаза: диск заходит сбоку → сдвиг велик; полное → сдвиг около нуля) и свет короны (средняя яркость кольца 8–13 точек против той же звезды без записи).
// Самопроверки: яма ниже порога и выключенная галочка затмения не дают; без записи карта прежняя. Сброс прогресса и стражей держит test_svob_ocenka.mjs.
// Вторая часть — путь целиком: настоящая партия с победой из ямы → строка итога → запись → тёмный диск на итоге и на карте.
// Запуск: node proby/neon/svobodno/test_svob_venec.mjs <адрес /neon/svobodno/>; PW — путь к playwright. ≈ 95 с.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/';
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), plokho = [], T0 = Date.now();
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const NJ = await (await fetch(URL0 + 'neon.json')).json(), GJ = await (await fetch(URL0 + 'galaktika.json')).json(), K = NJ.svob.ocenka, [g1, g2, g3] = K.venec, ZV = ['2.1', '2.2', '2.3', '2.4'], TMA = 30;
// Тьма: точки темнее TMA в круге 9 точек окна вокруг звезды (шаг 1 точка окна). Сдвиг — расстояние от центра звезды до центра тьмы. Корона — средняя яркость кольца 8–13.
async function zamer(oc, opyty) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block' }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(String(e)));
  await ctx.addInitScript(([oc, opyty]) => { const z = { neon_blok: { blok: 2, uroven: 4, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: { '1.1': 3, '1.2': 2, '1.3': 3, '1.4': 1, '1.5': 2, '2.1': 1, '2.2': 1, '2.3': 1, '2.4': 1 }, neon_oc_urovni: oc, neon_opyty: opyty }; for (const k in z) if (z[k]) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); }, [oc, opyty]);
  await p.goto(URL0 + '?test=1&nebo=0'); await p.waitForFunction(() => window.__neon && window.__neon.gk && window.__neon.gk.kadrov() > 10, null, { timeout: 30000 }); await p.waitForTimeout(3000);
  const odin = () => p.evaluate(([ZV, TMA]) => { const cv = document.querySelector('canvas.gk'), g = cv.getContext('2d'), k = cv.width / cv.getBoundingClientRect().width, o = {}, N = 14;
    for (const z of ZV) { const q = window.__neon.gk.tochka(z); if (!q) { o[z] = null; continue; } const d = g.getImageData(Math.round((q.x - N) * k), Math.round((q.y - N) * k), Math.round(2 * N * k) + 1, Math.round(2 * N * k) + 1), W = d.width; let n = 0, sx = 0, sy = 0, kor = 0, kn = 0;
      for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) { const i = 4 * (Math.round((y + N) * k) * W + Math.round((x + N) * k)), ya = 0.3 * d.data[i] + 0.59 * d.data[i + 1] + 0.11 * d.data[i + 2], rr = Math.hypot(x, y); if (rr <= 9 && ya <= TMA) { n++; sx += x; sy += y; } if (rr >= 8 && rr <= 13) { kor += ya; kn++; } }
      o[z] = { tma: n, sdvig: n ? +Math.hypot(sx / n, sy / n).toFixed(1) : 0, kor: Math.round(kor / kn) }; } return o; }, [ZV, TMA]);
  // Спутники, лучи и блик движутся: один миг может солгать. Берём 5 замеров через 0,7 с и медиану каждой меры.
  const zam = []; for (let i = 0; i < 5; i++) { if (i) await p.waitForTimeout(700); zam.push(await odin()); } const med = a => a.slice().sort((x, y) => x - y)[2], r = {};
  for (const z of ZV) r[z] = zam[0][z] ? { tma: med(zam.map(q => q[z].tma)), sdvig: med(zam.map(q => q[z].sdvig)), kor: med(zam.map(q => q[z].kor)) } : null;
  await ctx.close(); return { r, osh }; }
const S = await zamer({ '2.1': g1 + 1, '2.2': g2 + 1, '2.3': g3 + 5 }), P = await zamer(null), f = q => q ? `тьма ${q.tma}, сдвиг ${q.sdvig}, кольцо ${q.kor}` : 'нет';
console.log(`ПАСПОРТ: заказано 4 звезды системы 2 на карте 390×844 ×2 (ямы ${g1 + 1}, ${g2 + 1}, ${g3 + 5} и без ямы); на деле (точки окна): ${ZV.map(z => z + ' — ' + f(S.r[z])).join('; ')}; без записи: ${ZV.map(z => z + ' — ' + f(P.r[z])).join('; ')}`);
nado(!S.osh.length && !P.osh.length, 'ошибок скрипта нет' + (S.osh[0] ? ': ' + S.osh[0] : ''));
nado(ZV.every(z => S.r[z] && P.r[z]), 'все четыре звезды системы 2 есть на карте');
if (ZV.every(z => S.r[z] && P.r[z])) { const s = S.r, p0 = P.r, D = 12;
  nado(ZV.every(z => p0[z].tma <= 4), `без записи тёмного диска нет (тьма ${ZV.map(z => p0[z].tma).join(', ')}; допуск 4 точки)`);
  nado(s['2.4'].tma <= 4, `звезда 2.4 без ямы — без затмения (тьма ${s['2.4'].tma})`);
  nado(['2.1', '2.2', '2.3'].every(z => s[z].tma >= D), `тёмный диск виден у всех трёх: ${s['2.1'].tma}, ${s['2.2'].tma}, ${s['2.3'].tma} точек (нужно от ${D})`);
  // Три фазы на ОДНОЙ звезде 2.3 (малая): разные звёзды сравнивать нечестно, часть разницы даёт их размер.
  const F1 = (await zamer({ '2.3': g1 + 1 })).r['2.3'], F2 = (await zamer({ '2.3': g2 + 1 })).r['2.3'], F3 = s['2.3'];
  console.log(`ПАСПОРТ фаз: заказаны 3 фазы на звезде 2.3 (ямы ${g1 + 1}, ${g2 + 1}, ${g3 + 5}); на деле: частное — ${f(F1)}; глубокое — ${f(F2)}; полное — ${f(F3)}`);
  nado(F2.tma >= F1.tma * 1.5 && F2.tma >= F1.tma + 10, `на одной звезде частное и глубокое различимы по площади тьмы: ${F1.tma} и ${F2.tma} точек (глубокое больше в 1,5 раза и на 10 точек)`);
  nado(F1.sdvig >= 1.2 && F1.sdvig > F2.sdvig && F2.sdvig >= F3.sdvig + 0.3, `диск заходит сбоку и встаёт по центру: сдвиг ${F1.sdvig}, ${F2.sdvig}, ${F3.sdvig} (частное от 1,2; каждая фаза ближе к центру; глубокое дальше полного на 0,3)`);
  nado(F3.kor - F2.kor >= 12, `полное отличает корона: кольцо 8–13 ярче, чем у глубокого, на ${F3.kor - F2.kor} (нужно от 12)`);
  nado(s['2.3'].sdvig <= 1.5, `полное затмение: диск стоит по центру звезды (сдвиг ${s['2.3'].sdvig}, нужно до 1.5)`);
  nado(s['2.3'].kor - p0['2.3'].kor >= 12, `у полного затмения корона: кольцо 8–13 ярче, чем у той же звезды без записи, на ${s['2.3'].kor - p0['2.3'].kor} (нужно от 12)`);
  // самопроверки
  const M = await zamer({ '2.1': g1 - 1, '2.2': 0 }); nado(M.r['2.1'].tma <= 4 && M.r['2.2'].tma <= 4, `самопроверка: яма ниже порога (${g1 - 1}) затмения не даёт (тьма ${M.r['2.1'].tma})`);
  const V = await zamer({ '2.1': g3 + 5, '2.2': g3 + 5 }, { sv_ocenka: 'vykl' }); nado(V.r['2.1'].tma <= 4 && V.r['2.2'].tma <= 4, `самопроверка: галочка «Оценка» выключена — затмений нет (тьма ${V.r['2.1'].tma})`); }
// Путь целиком: настоящая партия уровня 2.3 (счёт ямы ведёт игра; скрипт только двигает владение планет: повёл, упал, отыгрался, победил) →
// строка на итоге → запись в телефоне → тёмный диск на карте итога (карта там притушена: диск обязан остаться тёмным) → после перезагрузки затмение на карте.
{ const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(String(e)));
  await ctx.addInitScript(() => { if (sessionStorage.getItem('raz')) return; sessionStorage.setItem('raz', 1); const z = { neon_blok: { blok: 2, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: { '1.1': 3, '1.2': 2, '1.3': 3, '1.4': 1, '1.5': 2, '2.1': 1, '2.2': 2 } }; for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); });
  await p.goto(URL0 + '?seed=5&test=1&nebo=0'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 30000 }); await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 500);
  const oc = await p.evaluate(() => new Promise(ok => { const N = window.__neon; let shag = 0;
    const tik = () => { const S = N.S; if (!S || S.t < 0.1) return requestAnimationFrame(tik); const ya = S.doma.find(d => d.vlad === 1 && d.tip === 'hq') || S.doma.find(d => d.vlad === 1);
      if (shag === 0 && S.t > 10.2) { for (const d of S.doma) if (d.vlad === 2 && d.tip !== 'hq') d.vlad = 1; shag = 1; }
      if (shag === 1 && S.t >= 13) { for (const d of S.doma) if (d !== ya && d.vlad === 1) { d.vlad = 2; d.n = Math.max(d.n, 14); } shag = 2; }
      if (shag === 2 && S.t >= 16) { for (const d of S.doma) if (d.tip !== 'hq') d.vlad = 1; shag = 3; }
      if (S.t >= 19 && !S.itog) N.konec(1, 1); if (S.itog) return ok({ greben: S.oc.grebenDo, yama: S.oc.yama }); requestAnimationFrame(tik); }; tik(); }));
  await p.waitForTimeout(4500);
  const tma = () => p.evaluate(TMA => { const cv = document.querySelector('canvas.gk'), q = window.__neon.gk.tochka('2.3'); if (!cv || !q) return null; const g = cv.getContext('2d'), k = cv.width / cv.getBoundingClientRect().width, N = 9, d = g.getImageData(Math.round((q.x - N) * k), Math.round((q.y - N) * k), Math.round(2 * N * k) + 1, Math.round(2 * N * k) + 1); let n = 0, mn = 255;
    for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) { if (Math.hypot(x, y) > N) continue; const i = 4 * (Math.round((y + N) * k) * d.width + Math.round((x + N) * k)), ya = 0.3 * d.data[i] + 0.59 * d.data[i + 1] + 0.11 * d.data[i + 2]; mn = Math.min(mn, ya); if (ya <= TMA) n++; } return { n, mn: Math.round(mn) }; }, TMA);
  const it = await tma(), zap = await p.evaluate(() => [localStorage.getItem('neon_oc_urovni'), [...document.querySelectorAll('.svoc')].map(e => e.textContent).filter(Boolean), localStorage.getItem('neon_sled_urovni')]);
  await p.reload(); await p.waitForFunction(() => window.__neon && window.__neon.gk && window.__neon.gk.kadrov() > 10, null, { timeout: 30000 }); await p.waitForTimeout(3000); const ka = await tma(); await ctx.close();
  const z = JSON.parse(zap[0] || '{}'), f = q => q ? `${q.n} тёмных точек, темнее всего ${q.mn}` : 'звезды нет';
  console.log(`ПАСПОРТ пути: заказана 1 партия уровня 2.3 с победой из ямы; на деле гребень до ямы ${oc.greben}, яма ${oc.yama}; строка итога «${zap[1][0] || ''}»; запись ${zap[0]}; диск на итоге: ${f(it)}; на карте после перезагрузки: ${f(ka)}`);
  nado(!osh.length, 'путь: ошибок скрипта нет' + (osh[0] ? ': ' + osh[0] : ''));
  nado(oc.yama >= g1 && oc.greben >= K.porog, `путь: игра сама насчитала гребень ${oc.greben} и яму ${oc.yama} (нужно от ${K.porog} и от ${g1})`);
  { const sl = (JSON.parse(zap[2] || '{}'))['2.3']; nado(!!sl && sl.s.length === 12 && sl.y === oc.yama && sl.s.some(v => v < 0) && sl.s.some(v => v > 0), `путь: след боя записан: 12 частей, яма ${sl && sl.y}, части ${sl && sl.s} (шаг 0 ступени 3)`); }
  nado(zap[1].some(t => t.includes(String(oc.yama))), `путь: на итоге строка с ямой ${oc.yama} («${zap[1][0] || 'нет'}»)`);
  nado(z['2.3'] === oc.yama, `путь: в телефон записана яма уровня 2.3 (${z['2.3']})`);
  nado(it && it.n >= 20, `путь: на итоге партии диск тёмный, не серый (${f(it)}; нужно от 20 точек темнее ${TMA})`);
  nado(ka && ka.n >= 20, `путь: после перезагрузки звезда 2.3 в затмении (${f(ka)})`); }
await b.close(); const sek = ((Date.now() - T0) / 1000).toFixed(0);
console.log(plokho.length ? `test_svob_venec: ${plokho.length} проверок красные (${sek} с)` : `test_svob_venec: всё зелёное (${sek} с)`); process.exit(plokho.length ? 1 : 0);
