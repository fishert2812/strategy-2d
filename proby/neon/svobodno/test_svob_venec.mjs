// Сторож «Затмения» (ocenka.js, ступень 2; galaktika.js → venec; design/neon_svobodno/ocenka_2112/ariz_venec.md).
// Роман 21.12: «эти 3 звезды уже всех заебали нужно что то свое крутое». Звезду уровня, взятую победой из ямы, закрывает тёмный диск: затмение.
// Браузер, 390×844: в телефон записаны ямы трёх побед (частное, глубокое, полное затмение) и одна звезда без ямы. Берём точки холста карты
// в квадрате вокруг каждой звезды и мерим три вещи (медиана 5 замеров через 0,7 с): площадь тьмы (точек темнее TMA в круге 9 точек окна), сдвиг центра тьмы от центра звезды
// (фаза: диск заходит сбоку → сдвиг велик; полное → сдвиг около нуля) и свет короны (средняя яркость кольца 8–13 точек против той же звезды без записи).
// Самопроверки: яма ниже порога и выключенная галочка затмения не дают; без записи карта прежняя. Сброс прогресса и стражей держит test_svob_ocenka.mjs.
// Вторая часть — путь целиком: настоящая партия с победой из ямы → строка итога → запись → тёмный диск на итоге и на карте.
// 23.12, новый главный и новый итог (sv_glavnyj): карты звёзд, а с ней и затмения, в них нет нарочно (main.js, naKartu; glavnyj_igry.js), строки «Отыгрался» на новом итоге тоже нет (ekran_itog.js, slovaItoga).
// Прежний дом с картой живёт под выключенной галочкой: первые две части идут с неё. Третья часть — та же победа из ямы на новых экранах, Ядро взято настоящими выстрелами пальца: игра сама считает гребень и яму,
// пишет яму и след в телефон (галочку вернут — затмение встанет), новый итог и новый главный говорят номер боя, старая карта не появляется. Самопроверка: с выключенной «Оценкой» та же победа записи не оставляет.
// Все части идут при любых галочках сборки. Запуск: node proby/neon/svobodno/test_svob_venec.mjs <адрес /neon/svobodno/>; PW — путь к playwright. ≈ 95 с.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/';
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), plokho = [], T0 = Date.now();
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const NJ = await (await fetch(URL0 + 'neon.json')).json(), GJ = await (await fetch(URL0 + 'galaktika.json')).json(), K = NJ.svob.ocenka, [g1, g2, g3] = K.venec, ZV = ['2.1', '2.2', '2.3', '2.4'], TMA = 30;
// Тьма: точки темнее TMA в круге 9 точек окна вокруг звезды (шаг 1 точка окна). Сдвиг — расстояние от центра звезды до центра тьмы. Корона — средняя яркость кольца 8–13.
async function zamer(oc, opyty) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block' }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(String(e)));
  await ctx.addInitScript(([oc, opyty]) => { const z = { neon_blok: { blok: 2, uroven: 4, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: { '1.1': 3, '1.2': 2, '1.3': 3, '1.4': 1, '1.5': 2, '2.1': 1, '2.2': 1, '2.3': 1, '2.4': 1 }, neon_oc_urovni: oc, neon_opyty: { sv_glavnyj: 'vykl', ...opyty } }; for (const k in z) if (z[k]) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); }, [oc, opyty]);
  await p.goto(URL0 + '?test=1&nebo=0'); await p.waitForFunction(() => window.__neon && window.__neon.gk && window.__neon.gk.kadrov() > 10, null, { timeout: 30000 }); await p.waitForTimeout(3000);
  const odin = () => p.evaluate(([ZV, TMA]) => { const cv = document.querySelector('canvas.gk'), g = cv.getContext('2d'), k = cv.width / cv.getBoundingClientRect().width, o = {}, N = 14;
    for (const z of ZV) { const q = window.__neon.gk.tochka(z); if (!q) { o[z] = null; continue; } const d = g.getImageData(Math.round((q.x - N) * k), Math.round((q.y - N) * k), Math.round(2 * N * k) + 1, Math.round(2 * N * k) + 1), W = d.width; let n = 0, sx = 0, sy = 0, kor = 0, kn = 0;
      for (let y = -N; y <= N; y++) for (let x = -N; x <= N; x++) { const i = 4 * (Math.round((y + N) * k) * W + Math.round((x + N) * k)), ya = 0.3 * d.data[i] + 0.59 * d.data[i + 1] + 0.11 * d.data[i + 2], rr = Math.hypot(x, y); if (rr <= 9 && ya <= TMA) { n++; sx += x; sy += y; } if (rr >= 8 && rr <= 13) { kor += ya; kn++; } }
      o[z] = { tma: n, sdvig: n ? +Math.hypot(sx / n, sy / n).toFixed(1) : 0, kor: Math.round(kor / kn) }; } return o; }, [ZV, TMA]);
  // Спутники, лучи и блик движутся: один миг может солгать. Берём 5 замеров через 0,7 с и медиану каждой меры.
  const zam = []; for (let i = 0; i < 5; i++) { if (i) await p.waitForTimeout(700); zam.push(await odin()); } const med = a => a.slice().sort((x, y) => x - y)[2], r = {};
  for (const z of ZV) r[z] = zam[0][z] ? { tma: med(zam.map(q => q[z].tma)), sdvig: med(zam.map(q => q[z].sdvig)), kor: med(zam.map(q => q[z].kor)) } : null;
  await ctx.close(); return { r, osh }; }
const [S, P] = await Promise.all([zamer({ '2.1': g1 + 1, '2.2': g2 + 1, '2.3': g3 + 5 }), zamer(null)]) /* карты меряем парами: замер — медиана по точкам холста, от скорости кадров не зависит, а шаг укладывается в срок */, f = q => q ? `тьма ${q.tma}, сдвиг ${q.sdvig}, кольцо ${q.kor}` : 'нет';
console.log(`ПАСПОРТ: заказано 4 звезды системы 2 на карте 390×844 ×2 (ямы ${g1 + 1}, ${g2 + 1}, ${g3 + 5} и без ямы); на деле (точки окна): ${ZV.map(z => z + ' — ' + f(S.r[z])).join('; ')}; без записи: ${ZV.map(z => z + ' — ' + f(P.r[z])).join('; ')}`);
nado(!S.osh.length && !P.osh.length, 'ошибок скрипта нет' + (S.osh[0] ? ': ' + S.osh[0] : ''));
nado(ZV.every(z => S.r[z] && P.r[z]), 'все четыре звезды системы 2 есть на карте');
if (ZV.every(z => S.r[z] && P.r[z])) { const s = S.r, p0 = P.r, D = 12;
  nado(ZV.every(z => p0[z].tma <= 4), `без записи тёмного диска нет (тьма ${ZV.map(z => p0[z].tma).join(', ')}; допуск 4 точки)`);
  nado(s['2.4'].tma <= 4, `звезда 2.4 без ямы — без затмения (тьма ${s['2.4'].tma})`);
  nado(['2.1', '2.2', '2.3'].every(z => s[z].tma >= D), `тёмный диск виден у всех трёх: ${s['2.1'].tma}, ${s['2.2'].tma}, ${s['2.3'].tma} точек (нужно от ${D})`);
  // Три фазы на ОДНОЙ звезде 2.3 (малая): разные звёзды сравнивать нечестно, часть разницы даёт их размер.
  const [F1, F2] = (await Promise.all([g1, g2].map(g => zamer({ '2.3': g + 1 })))).map(q => q.r['2.3']), F3 = s['2.3'];
  console.log(`ПАСПОРТ фаз: заказаны 3 фазы на звезде 2.3 (ямы ${g1 + 1}, ${g2 + 1}, ${g3 + 5}); на деле: частное — ${f(F1)}; глубокое — ${f(F2)}; полное — ${f(F3)}`);
  nado(F2.tma >= F1.tma * 1.5 && F2.tma >= F1.tma + 10, `на одной звезде частное и глубокое различимы по площади тьмы: ${F1.tma} и ${F2.tma} точек (глубокое больше в 1,5 раза и на 10 точек)`);
  nado(F1.sdvig >= 1.2 && F1.sdvig > F2.sdvig && F2.sdvig >= F3.sdvig + 0.3, `диск заходит сбоку и встаёт по центру: сдвиг ${F1.sdvig}, ${F2.sdvig}, ${F3.sdvig} (частное от 1,2; каждая фаза ближе к центру; глубокое дальше полного на 0,3)`);
  nado(F3.kor - F2.kor >= 12, `полное отличает корона: кольцо 8–13 ярче, чем у глубокого, на ${F3.kor - F2.kor} (нужно от 12)`);
  nado(s['2.3'].sdvig <= 1.5, `полное затмение: диск стоит по центру звезды (сдвиг ${s['2.3'].sdvig}, нужно до 1.5)`);
  nado(s['2.3'].kor - p0['2.3'].kor >= 12, `у полного затмения корона: кольцо 8–13 ярче, чем у той же звезды без записи, на ${s['2.3'].kor - p0['2.3'].kor} (нужно от 12)`);
  // самопроверки
  const [M, V] = await Promise.all([zamer({ '2.1': g1 - 1, '2.2': 0 }), zamer({ '2.1': g3 + 5, '2.2': g3 + 5 }, { sv_ocenka: 'vykl' })]); nado(M.r['2.1'].tma <= 4 && M.r['2.2'].tma <= 4, `самопроверка: яма ниже порога (${g1 - 1}) затмения не даёт (тьма ${M.r['2.1'].tma})`);
  nado(V.r['2.1'].tma <= 4 && V.r['2.2'].tma <= 4, `самопроверка: галочка «Оценка» выключена — затмений нет (тьма ${V.r['2.1'].tma})`); }
const novye = Promise.all([novyj(true), novyj(false)]); // третья часть идёт рядом со второй: партии ждут своих секунд, а не машину
// Путь целиком: настоящая партия уровня 2.3 (счёт ямы ведёт игра; скрипт только двигает владение планет: повёл, упал, отыгрался, победил) →
// строка на итоге → запись в телефоне → тёмный диск на карте итога (карта там притушена: диск обязан остаться тёмным) → после перезагрузки затмение на карте.
{ const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(String(e)));
  await ctx.addInitScript(() => { if (sessionStorage.getItem('raz')) return; sessionStorage.setItem('raz', 1); const z = { neon_blok: { blok: 2, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: { '1.1': 3, '1.2': 2, '1.3': 3, '1.4': 1, '1.5': 2, '2.1': 1, '2.2': 2 }, neon_opyty: { sv_glavnyj: 'vykl' } }; for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); });
  await p.goto(URL0 + '?seed=5&test=1&nebo=0'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 30000 }); await p.click('[data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 500);
  const oc = await p.evaluate(() => new Promise(ok => { const N = window.__neon; let shag = 0;
    const tik = () => { const S = N.S; if (!S || S.t < 0.1) return requestAnimationFrame(tik); const ya = S.doma.find(d => d.vlad === 1 && d.tip === 'hq') || S.doma.find(d => d.vlad === 1);
      if (shag === 0 && S.t > 10.2) { for (const d of S.doma) if (d.tip !== 'hq') { d.vlad = 1; d.n = Math.max(d.n, 14); } /* все планеты: на поле 17 декабря у соперника к этой секунде своих почти нет, от одних его планет перевеса не выходит */ shag = 1; }
      if (shag === 1 && S.t >= 13) { for (const d of S.doma) if (d !== ya && d.vlad === 1) { d.vlad = 2; d.n = Math.max(d.n, 14); } shag = 2; }
      if (shag === 2 && S.t >= 16) { for (const d of S.doma) if (d.tip !== 'hq') d.vlad = 1; shag = 3; }
      if (S.t >= 19 && !S.itog) N.konec(1, 1); if (S.itog) return ok({ greben: S.oc.grebenDo, yama: S.oc.yama }); requestAnimationFrame(tik); }; tik(); }));
  await p.waitForFunction(() => { const c = document.querySelector('#menu.itog canvas.gk'); return !!c && c.getBoundingClientRect().width > 0; }, null, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(4500); // сначала карта итога на экране, потом её вступление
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
// Третья часть: новый главный → «Играть» → победа из ямы → новый итог → домой → перезагрузка
async function novyj(ocenka) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(String(e)));
  await ctx.addInitScript(oc => { if (sessionStorage.getItem('raz')) return; sessionStorage.setItem('raz', 1); const z = { neon_blok: { blok: 2, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: { '1.1': 3, '1.2': 2, '1.3': 3, '1.4': 1, '1.5': 2, '2.1': 1, '2.2': 2 }, neon_opyty: { sv_glavnyj: 'vkl', sv_ocenka: oc ? 'vkl' : 'vykl' } }; for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); }, ocenka);
  const GL = '.dv.gv:not([hidden]) [data-k=glav]', IT = '.dv.it.bere:not([hidden])', slova = q => p.evaluate(q => { const e = document.querySelector(q); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }, q), kart = () => p.evaluate(() => document.querySelectorAll('canvas.gk').length);
  await p.goto(URL0 + '?seed=5&test=1'); await p.waitForSelector(GL, { timeout: 30000 }); await p.waitForTimeout(800); await p.locator(GL).tap(); await p.waitForFunction(() => !document.querySelector('#menu.on, .dv:not([hidden])') && window.__neon.S.t > 0.1, null, { timeout: 20000 });
  await p.evaluate(() => new Promise(ok => { let shag = 0; const tik = () => { const S = window.__neon.S, ya = S.doma.find(d => d.vlad === 1 && d.tip === 'hq'); if (S.itog) return ok(); // владение двигаем как в прежнем пути: повёл, упал, отыгрался; бой кончает палец
    if (shag === 0 && S.t > 10.2) { for (const d of S.doma) if (d.tip !== 'hq') { d.vlad = 1; d.n = Math.max(d.n, 14); } /* все планеты: на поле 17 декабря у соперника к этой секунде своих почти нет, от одних его планет перевеса не выходит */ shag = 1; } if (shag === 1 && S.t >= 13) { for (const d of S.doma) if (d !== ya && d.vlad === 1) { d.vlad = 2; d.n = Math.max(d.n, 14); } shag = 2; } if (shag === 2 && S.t >= 16) { for (const d of S.doma) if (d.tip !== 'hq') d.vlad = 1; return ok(); } requestAnimationFrame(tik); }; tik(); }));
  await p.waitForFunction(() => window.__neon.S.t >= 18 || window.__neon.S.itog, null, { timeout: 20000 }); let vystrelov = 0;
  for (; vystrelov < 14 && !await p.evaluate(() => window.__neon.S.itog); vystrelov++) { const g = await p.evaluate(i => { const N = window.__neon, D = N.S.doma, h = D.find(q => q.tip === 'hq' && q.vlad === 2); if (!h) return null; const r = D.filter(q => q.vlad === 1 && q.tip !== 'hq').sort((x, y) => Math.hypot(x.x - h.x, x.y - h.y) - Math.hypot(y.x - h.x, y.y - h.y)), a = r[i % Math.min(3, r.length)]; /* с ближней к его Ядру планеты: середину поля 17 декабря закрывают камни */ if (!a) return null; h.n = 0; a.n = Math.max(a.n, 40); return [N.vPx(a.x, a.y), N.vPx(h.x, h.y)]; }, vystrelov); if (!g) break;
    await p.mouse.move(...g[0]); await p.mouse.down(); await p.mouse.move((g[0][0] + g[1][0]) / 2, (g[0][1] + g[1][1]) / 2, { steps: 4 }); await p.mouse.move(...g[1], { steps: 4 }); await p.waitForTimeout(250); await p.mouse.up(); await p.waitForTimeout(700); }
  const oc = await p.evaluate(() => { const S = window.__neon.S, o = S.oc || {}; return { itog: S.itog, greben: o.grebenDo, yama: o.yama }; }), est = await p.waitForSelector(IT, { timeout: 40000 }).then(() => true, () => false), itog = await slova(IT), k1 = await kart(), zap = () => p.evaluate(() => [localStorage.getItem('neon_oc_urovni'), localStorage.getItem('neon_sled_urovni')].map(q => JSON.parse(q || '{}')['2.3'])); if (process.env.KADR && ocenka) await p.screenshot({ path: process.env.KADR + '_itog.png' });
  await p.waitForTimeout(1200); await p.locator(IT + ' [data-k=domoj]').tap().catch(() => {}); await p.waitForSelector(GL, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(2500); const dom = await slova('.dv.gv:not([hidden]) [data-k=projdennye]'), k2 = await kart(); await p.reload(); await p.waitForSelector(GL, { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(800); const dom2 = await slova('.dv.gv:not([hidden]) [data-k=projdennye]'), [yama, sled] = await zap(); await ctx.close(); return { oc, est, itog, dom, dom2, yama, sled, kart: k1 + k2, vystrelov, osh }; }
{ const [q, v] = await novye;
  console.log(`ПАСПОРТ новых экранов: заказано 2 победы в бою 8 (уровень 2.3) из ямы, с «Оценкой» и без; на деле исходы ${q.oc.itog} и ${v.oc.itog}, выстрелов в Ядро ${q.vystrelov} и ${v.vystrelov}, гребень ${q.oc.greben}, яма ${q.oc.yama}; итог «${q.itog}»; дома «${q.dom}», после перезагрузки «${q.dom2}»; запись: яма ${q.yama}, без «Оценки» ${v.yama}`);
  nado(!q.osh.length && !v.osh.length, 'новые экраны: ошибок скрипта нет' + (q.osh[0] || v.osh[0] ? ': ' + (q.osh[0] || v.osh[0]) : ''));
  nado(q.oc.itog === 1 && q.vystrelov > 0 && q.oc.yama >= g1 && q.oc.greben >= K.porog, `новые экраны: Ядро взято выстрелом, игра сама насчитала гребень ${q.oc.greben} и яму ${q.oc.yama} (нужно от ${K.porog} и от ${g1})`);
  nado(q.est && /Победа/.test(q.itog) && /Бой 8 из 80 твой/.test(q.itog) && /Бой 9/.test(q.itog) && !/★|✦/.test(q.itog), `новый итог: победа, «Бой 8 из 80 твой», дальше бой 9, ★ нет («${q.itog}»)`);
  nado(q.yama === q.oc.yama && !!q.sled && q.sled.s.length === 12 && q.sled.y === q.oc.yama && q.sled.s.some(x => x < 0) && q.sled.s.some(x => x > 0), `новые экраны: в телефон записаны яма ${q.yama} и след боя из 12 частей (${q.sled && q.sled.s})`);
  nado(q.dom === 'Бой 9 из 80' && q.dom2 === q.dom && q.kart === 0, `новый главный: «${q.dom}», после перезагрузки тоже, прежней карты нет (холстов ${q.kart})`);
  nado(v.oc.itog === 1 && v.est && v.yama === undefined && v.sled === undefined, `самопроверка: галочка «Оценка» выключена — та же победа записи не оставляет (яма ${v.yama})`); }
await b.close(); const sek = ((Date.now() - T0) / 1000).toFixed(0);
console.log(plokho.length ? `test_svob_venec: ${plokho.length} проверок красные (${sek} с)` : `test_svob_venec: всё зелёное (${sek} с)`); process.exit(plokho.length ? 1 : 0);
