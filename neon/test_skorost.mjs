// test_skorost: ровно на старом телефоне (Ш15 плана выпуска). Три мерки на тяжёлом поле (20 планет, 200 искр),
// процессор замедлен вчетверо, как у старого телефона:
// 1) наш код на кадр (без работы видеокарты: в облаке она программная и о телефоне не говорит) — укладывается в кадр 60 Гц;
// 2) вызовов рисования на кадр — не больше потолка (видеокарта телефона упирается в их число). Число читается в первую секунду после сборки поля,
//    пока все 200 искр в полёте: середина кадров, три замера. В счёт идёт наименьший из трёх: вспышки ударов и рождение звёзд число только
//    прибавляют (в одном прогоне из восьми замер подскочил на 49), а лишняя работа на каждый кадр поднимет все три. Разброс замеров печатается как шум;
// 3) 30 партий подряд — память и элементы страницы не растут (нет утечек).
// Самопроверки: нарочно тяжёлый кадр, нарочно лишние искры и нарочная утечка обязаны дать красное.
// Запуск: node proby/neon/test_skorost.mjs <адрес /neon/>; PW — путь к playwright.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/', ZAMED = 4, POROG_MS = 16, VYZOVOV = 280, LISHNIH = 200, PLANET_MNOGO = 45, /* все искры в полёте — одна пачка, один вызов рисования (Неон 185; до него каждая искра — свой вызов, поле давало 409–423). Поле 20 планет и 200 искр даёт 224–231 (наименьший из трёх замеров в трёх прогонах, разброс замеров 22–31, его дают вспышки и следы), потолок = наибольшее + 49; лишние 200 искр вызовов не прибавляют (допуск — половина лишних искр). Самопроверка: нарочно 45 планет дают 468–493 — мерка краснеет. У Романа на iPhone 60 кадров/с, дольше 50 мс 0 % (логи 12–13.12, 69 партий) */ KUCHA_MB = 3, UZLOV_DOM = 20;
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const ctx = await b.newContext({ viewport: { width: 390, height: 664 } }), p = await ctx.newPage(), oshibki = []; p.on('pageerror', e => oshibki.push(String(e)));
await p.goto(URL0 + '?bot=1'); await p.waitForFunction(() => window.__neon && window.__neon.S && window.__neon.info, null, { timeout: 20000 });
const cdp = await ctx.newCDPSession(p);
const tyazhko = (iskr = 200, planet = 20) => p.evaluate(([iskr, planet]) => { // тяжёлое поле: копия партии, догруженная до 20 планет и 200 искр, ставится как сохранённая. Поле каждый раз одно и то же (свой счётчик случайных чисел)
  let zerno = 12345; const sluch = () => (zerno = (zerno * 1103515245 + 12345) % 2147483648) / 2147483648; const N = window.__neon, S = JSON.parse(JSON.stringify({ ...N.S, r: 0 })), sl = (a, c) => a + sluch() * (c - a); S.r = N.S.r;
  while (S.doma.length < planet) S.doma.push({ id: S.doma.length, x: sl(-3.5, 3.5), y: sl(-6, 6), tip: ['korzina', 'korobok', 'katushka'][S.doma.length % 3], vlad: S.doma.length % 3, n: 20, ochered: [], strel: 0, udar: 0 });
  while (S.voiny.length < iskr) { const v = Math.floor(sluch() * planet), d = S.doma[(v + 7) % planet]; S.voiny.push({ id: S.sled++, vlad: 1 + S.voiny.length % 2, x: d.x, y: d.y, v, bok: 0, iz: d.tip, sk: 0.3 }); }
  N.novaya({ semya: 1, stupen: 0, zakon: '', stol: '', ur: 0, sohrS: S }); return [window.__neon.S.doma.length, window.__neon.S.voiny.length]; }, [iskr, planet]);
const vyzovy = async (iskr, planet) => { await tyazhko(iskr, planet); return p.evaluate(() => new Promise(r => { const a = [], t0 = performance.now(), f = () => { a.push(window.__neon.info.render.calls); if (performance.now() - t0 < 1000) requestAnimationFrame(f); else r(a.sort((x, y) => x - y)[a.length >> 1]); }; requestAnimationFrame(f); })); }; // вызовов рисования на кадр: середина кадров первой секунды, пока искры в полёте
const kadrov = ms => p.evaluate(ms => new Promise(r => { let n = 0; const t0 = performance.now(), f = () => { n++; if (performance.now() - t0 < ms) requestAnimationFrame(f); else r(n); }; requestAnimationFrame(f); }), ms);
async function nashKod() { // мс нашего кода на кадр: выборка профилировщика без «(program)» и «(idle)» — это ожидание видеокарты и простой
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
  const n = await kadrov(3000), { profile: pr } = await cdp.send('Profiler.stop'), sam = {}; pr.timeDeltas.forEach((d, i) => { sam[pr.samples[i]] = (sam[pr.samples[i]] || 0) + d; });
  let us = 0; for (const u of pr.nodes) if (!/^\((program|idle)\)$/.test(u.callFrame.functionName)) us += sam[u.id] || 0; return us / 1000 / n; }
await cdp.send('Performance.enable');

// 1–2. скорость на тяжёлом поле
const pole = await tyazhko(); await cdp.send('Emulation.setCPUThrottlingRate', { rate: ZAMED }); await kadrov(1000);
const zamery = []; for (let i = 0; i < 5; i++) zamery.push(await nashKod()); zamery.sort((a, c) => a - c); // пять мерок: середина и разброс средних трёх (крайние — помехи соседей по машине)
const med = zamery[2], shum = zamery[3] - zamery[1], vz = []; for (let i = 0; i < 3; i++) vz.push(await vyzovy()); vz.sort((a, c) => a - c); const vMin = vz[0], vShum = vz[2] - vz[0], info = await p.evaluate(() => ({ ...window.__neon.info.render }));
console.log(`ПАСПОРТ: заказано поле 20 планет и 200 искр, процессор ×${ZAMED}; на деле планет ${pole[0]}, искр ${pole[1]}; наш код на кадр ${zamery.map(z => z.toFixed(2)).join(' / ')} мс (середина ${med.toFixed(2)}, шум ${shum.toFixed(2)}), вызовов рисования ${vz.join(' / ')} (наименьший ${vMin}, шум ${vShum}), треугольников ${info.triangles}`);
nado(pole[0] >= 20 && pole[1] >= 150, 'тяжёлое поле собралось');
nado(POROG_MS > shum, `порог ${POROG_MS} мс больше шума мерки ${shum.toFixed(2)} мс`);
nado(med <= POROG_MS, `наш код на кадр ${med.toFixed(2)} мс при замедлении ×${ZAMED} — укладывается в кадр 60 Гц (${POROG_MS} мс)`);
nado(vMin > 0 && vMin <= VYZOVOV, `вызовов рисования ${vMin} (наименьший из трёх замеров, шум ${vShum}) — не больше ${VYZOVOV}`);
{ const bolshe = await vyzovy(200 + LISHNIH); nado(bolshe - vMin <= LISHNIH / 2, `лишние ${LISHNIH} искр вызовов не прибавляют: ${vMin} и ${bolshe}`); }
{ await tyazhko(); await kadrov(300); const pk = await p.evaluate(() => ({ p: window.__neon.pachka(), proba: window.__neon.pachkaProba() })); nado(pk.p && pk.p.dinam && pk.p.vidna && pk.p.mest >= 200, `пачка искр помечена видеочипу как меняющаяся каждый кадр (мест ${pk.p && pk.p.mest}): iPhone не заводит новую копию данных на каждый кадр`);
  console.log((!pk.proba.dinam ? '  ok  ' : '  ПРОВАЛ  ') + 'самопроверка: пачка без пометки — мерка краснеет'); if (pk.proba.dinam) plokho.push('самопроверка пометки пачки'); }
{ const mnogo = await vyzovy(200, PLANET_MNOGO); console.log((mnogo > VYZOVOV ? '  ok  ' : '  ПРОВАЛ  ') + `самопроверка: нарочно ${PLANET_MNOGO} планет — вызовов ${mnogo}, мерка краснеет`); if (mnogo <= VYZOVOV) plokho.push('самопроверка вызовов рисования'); }
{ const c2 = await b.newContext({ viewport: { width: 390, height: 664 }, deviceScaleFactor: 2 }), pv = await c2.newPage(); await pv.goto(URL0 + "?bot=1&volna=1&puls=1"); await pv.waitForFunction(() => window.__neon && window.__neon.S && window.__neon.volna, null, { timeout: 20000 }); /* волна рывков: поле рисуется в меньше точек до конца партии */
  const v = await pv.evaluate(() => { const N = window.__neon; N.volnaSbros(); const a = N.volna(); N.volnaProba(16, 2); const rovno = N.volna(); N.volnaProba(45, 40); const nash = N.volna(); N.volnaProba(45, 2); const b = N.volna(), put = []; for (let i = 0; i < 4; i++) { N.volnaProba(45, 2, 240); put.push(N.volna()); } N.volnaSbros(); return { a, rovno, nash, b, put, c: N.volna() }; }); await c2.close();
  const [p1, p2, p3, p4] = v.put, r = p4.zap.r;
  nado(v.a.k === 2 && v.b.rezh === 'ch' && v.b.k === 1.5 && Math.abs(v.b.shir / v.a.shir - 0.75) < 0.02 && p1.rezh === 'bl' && !p1.blur && p1.shir === v.a.shir && p2.rezh === 'p2' && p2.p2 && p2.blur && p3.rezh === 'kak' && !p3.p2 && p4.rezh === 'ch' && ['ch', 'bl', 'p2', 'kak'].every(k => r[k] && r[k][0] >= 200 && r[k][1] > 0) && v.c.k === 2 && v.c.shir === v.a.shir && v.c.rezh === '' && v.c.blur && !v.c.p2,
    `волна рывков при коротком нашем коде: способы рисовать идут по очереди ${[v.b.rezh, p1.rezh, p2.rezh, p3.rezh, p4.rezh].join(' → ')}, поле ${v.a.shir} → ${v.b.shir} → ${p1.shir} точек, письмо несёт счёт каждого способа (${JSON.stringify(r)}); новая партия — всё как обычно`);
  const ok = v.rovno.k === 2 && v.nash.k === 2; console.log((ok ? "  ok  " : "  ПРОВАЛ  ") + "самопроверка: ровные кадры и долгие кадры по вине нашего кода чёткость не трогают"); if (!ok) plokho.push("самопроверка волны рывков"); }
// самопроверка: кадр с лишней работой в полтора порога мерка обязана увидеть (полпорога давало красное через раз:
// лишнее ждёт по настоящим часам, замедление процессора его не растягивает, и 8 мс + быстрый кадр облака не дотягивали до 16;
// целый порог на быстрой машине GitHub дал 15,97 мс при пороге 16 — тоже через раз, 13.12)
await tyazhko(); await p.evaluate(ms => { const f = () => { const t = performance.now(); while (performance.now() - t < ms); requestAnimationFrame(f); }; requestAnimationFrame(f); }, POROG_MS * 1.5);
const lishnee = await nashKod(); console.log((lishnee > POROG_MS ? '  ok  ' : '  ПРОВАЛ  ') + `самопроверка: нарочно тяжёлый кадр — ${lishnee.toFixed(2)} мс, мерка краснеет`); if (lishnee <= POROG_MS) plokho.push('самопроверка скорости');
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });

// 3. 30 партий подряд: память не растёт
const p2 = await ctx.newPage(); await p2.goto(URL0 + '?bot=1'); await p2.waitForFunction(() => window.__neon && window.__neon.S, null, { timeout: 20000 }); await p.close();
const cdp2 = await ctx.newCDPSession(p2); await cdp2.send('Performance.enable');
const pam2 = async () => { await cdp2.send('HeapProfiler.collectGarbage'); const m = Object.fromEntries((await cdp2.send('Performance.getMetrics')).metrics.map(q => [q.name, q.value])); return { mb: m.JSHeapUsedSize / 1e6, uzly: m.Nodes }; };
const igrat2 = async (n, utechka) => { for (let i = 0; i < n; i++) { await p2.evaluate(u => { window.__neon.novaya(); if (u) (window.__utechka = window.__utechka || []).push(new Array(2e5).fill(1)); }, utechka); await p2.waitForTimeout(150); } };
await igrat2(5); const a = await pam2(), ga = await p2.evaluate(() => ({ ...window.__neon.info.memory })); await igrat2(30); const z = await pam2(), gz = await p2.evaluate(() => ({ ...window.__neon.info.memory }));
console.log(`ПАСПОРТ: 30 партий подряд — память ${a.mb.toFixed(2)} → ${z.mb.toFixed(2)} МБ, элементов страницы ${a.uzly} → ${z.uzly}, видеопамять (форм/текстур) ${ga.geometries}/${ga.textures} → ${gz.geometries}/${gz.textures}`);
{ let rost = z.mb - a.mb, vtoroe = null; if (rost > KUCHA_MB) { await igrat2(30); const z2 = await pam2(); vtoroe = z2.mb - z.mb; console.log(`  первые 30 партий дали +${rost.toFixed(2)} МБ (порог ${KUCHA_MB}); вторые 30 — +${vtoroe.toFixed(2)} МБ`); rost = Math.min(rost, vtoroe); } /* утечка растёт в каждом окне, разовый запас (кэш, сборка кода) — только в первом: при превышении играем ещё 30 партий и судим по меньшему окну (17.12: +3,08 МБ при пороге 3 прошло с повтора — порог тот же, шаткость ушла) */
  nado(rost <= KUCHA_MB, `память за 30 партий выросла на ${rost.toFixed(2)} МБ — не больше ${KUCHA_MB}` + (vtoroe == null ? '' : ' (меньшее из двух окон по 30 партий)')); }
nado(z.uzly - a.uzly <= UZLOV_DOM, `элементов страницы прибавилось ${z.uzly - a.uzly} — не больше ${UZLOV_DOM}`);
nado(gz.geometries <= ga.geometries + 2 && gz.textures <= ga.textures + 2, 'формы и текстуры в видеопамяти не копятся');
const z0 = await pam2(); await igrat2(5, true); const u = await pam2(); await igrat2(5, true); const u2 = await pam2(); const krasno = Math.min(u.mb - z0.mb, u2.mb - u.mb) > KUCHA_MB; /* нарочная утечка растёт в обоих окнах — правило «меньшее из двух» её видит */
console.log((krasno ? '  ok  ' : '  ПРОВАЛ  ') + `самопроверка: нарочная утечка, два окна по 5 партий — +${(u.mb - z0.mb).toFixed(2)} и +${(u2.mb - u.mb).toFixed(2)} МБ, мерка краснеет`); if (!krasno) plokho.push('самопроверка утечки');
nado(!oshibki.length, 'ошибок скрипта нет' + (oshibki.length ? ': ' + oshibki.slice(0, 3).join(' | ') : ''));
await b.close();
console.log(plokho.length ? `test_skorost: ПРОВАЛ — ${plokho.join('; ')}` : 'test_skorost: всё зелёное'); process.exit(plokho.length ? 1 : 0);
