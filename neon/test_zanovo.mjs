// test_zanovo: «Заново» в паузе — то же поле, что шло (Роман 12.12 22:08: «перезапуск нажал карта сменилась»).
// Причина по логу партии y67p56ke 14:07 UTC: поход пройден (узел 54), свободная игра брала новый расклад и новый закон на каждую партию,
// а сдача после 5-й секунды ещё и роняла узел — «Заново» давало другое поле, другой закон и другого соперника.
// Сценарий 1 (как у Романа): поход пройден, узел 54, его галочки; партия идёт 6 с → пауза → «Заново» (с подтверждением) — поле, расклад, закон те же,
//   штраф остался (узел в телефоне 53). Ещё раз «Заново» до 5-й секунды — снова то же поле.
// Сценарий 2: уровень блока с одним поражением; «Заново» после 5-й секунды — второе поражение, Режиссёр дал бы мягкий вариант поля; поле то же.
// Сценарий 1б: поражение и «Ещё раз» в свободной игре — тоже то же поле, закон и соперник.
// Самопроверка: партия свободной игры после победы — другое поле; поражение на уровне блока и «ещё раз» — мягкий вариант, поле другое. Сравнение это видит.
// Запуск: node proby/neon/test_zanovo.mjs <адрес /neon/>; PW — путь к playwright, CHROME — свой браузер.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const okno = async zapis => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.err = []; p.on('pageerror', e => p.err.push(e.message));
  await p.addInitScript(z => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, zapis);
  await p.goto(URL0 + '?test=1'); await p.waitForSelector('#menu.on [data-m="dalshe"], #menu.on [data-m="lyubaya"]', { timeout: 20000 }); await p.waitForTimeout(600); return p; };
const vid = p => p.evaluate(() => { const n = window.__neon; return { pole: n.S.doma.map(d => d.tip + ':' + d.x.toFixed(2) + ',' + d.y.toFixed(2) + (d.vlad ? '' : '=' + Math.floor(d.n))).join(' ') /* у ничьих планет в отпечатке и число искр: варианты поля Режиссёра отличаются им */, zakon: n.zakon ? n.zakon.k : '', uzel: n.sop ? n.sop.st : 0, t: n.S.t, lest: JSON.parse(localStorage.getItem('neon_lestnica') || 'null'), blk: JSON.parse(localStorage.getItem('neon_blok') || 'null') }; });
const vBoj = async (p, t = 0.3) => { await p.waitForTimeout(500); if (await p.$('#sop.on')) await p.evaluate(() => document.querySelector('#sop.on').click()); await p.waitForFunction(q => window.__neon.S && window.__neon.S.t > q && !window.__neon.S.itog && !document.querySelector('#menu.on'), t, { timeout: 30000 }); };
const igrat = async (p, t) => { if (await p.$('#menu.on [data-m="dalshe"]')) await p.click('#menu.on [data-m="dalshe"]'); else await p.evaluate(() => { const k = document.createElement('button'); k.dataset.m = 'dalshe'; document.querySelector('#menu').appendChild(k); k.click(); k.remove(); }); /* поход пройден: на главном кнопки «Играть» нет, в свободную игру Роман попал кнопкой «Дальше» с экрана итога — жмём ту же команду меню */ await vBoj(p, t); };
const zanovo = async p => { await p.click('#pz'); await p.waitForSelector('#menu.on [data-m="novaya"]', { timeout: 10000 }); await p.click('#menu.on [data-m="novaya"]'); await p.waitForTimeout(300);
  if (await p.$('#menu.on [data-m="novaya"]')) await p.click('#menu.on [data-m="novaya"]'); /* после 5-й секунды кнопка спрашивает «точно?» */ await vBoj(p, 0.3); };
const konec = async (p, kto) => { await p.evaluate(k => window.__neon.konec(k), kto); await p.waitForFunction(() => document.querySelector('#menu.on [data-m="dalshe"], #konec.on'), null, { timeout: 20000 }); await p.waitForTimeout(1500); };
const odno = (a, b) => a.pole === b.pole && a.zakon === b.zakon && a.uzel === b.uzel;

// Сценарий 1: свободная игра после похода, галочки Романа из лога.
const roman = { slava: 'vykl', delom: 'vkl', lestnica: 'vykl', sshibka: 'vykl', cep: 'vykl', rezh: 'vkl', kombo: 'vykl', kom: 'vkl', razgon: 'vkl', veter: 'vkl', popkorn: 'vkl', golos: 'vykl', myagkoe: 'vkl', put: 'vkl', pesnya: 'vykl', takt: 'vykl', natyag: 'vkl', myag_sop: 'vykl', myag_tron: 'vykl', myag_lest: 'vykl', seriya_moya: 'vykl', shag: 'vkl', svita: 'vykl', syurpriz: 'vkl', kipyatok: 'vkl', obmen: 'vkl', nemoe: 'vkl', galaktika: 'vkl' };
const p = await okno({ neon_blok: { blok: 16, uroven: 0, proigr: 0, vBloke: 0, boss: 0 }, neon_lestnica: { stupen: 54, podryad: 0, shchit: false, rekord: 54 }, neon_opyty: roman, neon_partij: 890 });
await igrat(p, 6); const A = await vid(p);
await zanovo(p); const B = await vid(p);
nado(A.uzel === 54 && odno(A, B) && B.t < 5, `свободная игра, узел 54: «Заново» после 5-й секунды — то же поле, тот же закон, тот же соперник: ${JSON.stringify({ pole: A.pole === B.pole, zakon: [A.zakon, B.zakon], uzel: [A.uzel, B.uzel] })}`);
nado(B.lest && B.lest.stupen === 53, 'сдача после 5-й секунды по-прежнему стоит узла: в телефоне узел ' + (B.lest && B.lest.stupen));
await zanovo(p); const C = await vid(p);
nado(odno(A, C) && C.lest.stupen === 53, `«Заново» до 5-й секунды — снова то же поле, узел не тронут: ${JSON.stringify({ pole: A.pole === C.pole, zakon: C.zakon, lest: C.lest.stupen })}`);
await konec(p, 2); await igrat(p, 0.3); const Dn = await vid(p);
nado(odno(A, Dn) && Dn.t < 5, `поражение и «Ещё раз» в свободной игре — то же поле, закон и соперник: ${JSON.stringify({ pole: A.pole === Dn.pole, zakon: [A.zakon, Dn.zakon], uzel: [A.uzel, Dn.uzel], lest: Dn.lest.stupen })}`);
await konec(p, 1); await igrat(p, 0.3); const Dp = await vid(p);
nado(Dp.pole !== A.pole, 'самопроверка: после победы следующая партия свободной игры — новое поле, сравнение это видит');
nado(!p.err.length, 'ошибок скрипта нет ' + p.err.join('; ')); await p.context().close();

// Сценарий 2: уровень блока, одно поражение уже есть; «Заново» — второе поражение, но поле то же (вариант Режиссёра не меняется).
const blok = { neon_blok: { blok: 5, uroven: 2, proigr: 1, vBloke: 1, boss: 0 }, neon_lestnica: { stupen: 9, podryad: 0, shchit: false, rekord: 9 }, neon_vetki: { 2: 's' } };
const q = await okno(blok); await igrat(q, 6); const E = await vid(q); await zanovo(q); const F = await vid(q);
nado(odno(E, F) && F.blk && F.blk.blok === 5 && F.blk.uroven === 2 && F.blk.proigr === 2, `уровень блока 5.3: «Заново» после 5-й секунды — то же поле, поражение записано: ${JSON.stringify({ pole: E.pole === F.pole, blk: F.blk })}`);
nado(!q.err.length, 'ошибок скрипта нет ' + q.err.join('; ')); await q.context().close();
const r = await okno(blok); await igrat(r, 0.3); const G = await vid(r); await konec(r, 2); await igrat(r, 0.3); const H = await vid(r); await r.context().close();
nado(G.pole === E.pole && H.pole !== G.pole, `самопроверка: поражение и «ещё раз» на 5.3 — мягкий вариант, поле другое (без починки «Заново» давало его же): ${JSON.stringify({ to_zhe_nachalo: G.pole === E.pole, drugoe: H.pole !== G.pole })}`);
await b.close();
console.log(`ПАСПОРТ zanovo: заказано — окно 390×844, свободная игра узел 54 и уровень блока 5.3, «Заново» после и до 5-й секунды; вышло — узел ${A.uzel}, закон «${A.zakon || 'нет'}», планет ${A.pole.split(' ').length}, партия шла ${A.t.toFixed(1)} с, блок ${F.blk && F.blk.blok}.${F.blk && F.blk.uroven + 1}, провалов ${plokho.length}`);
if (plokho.length) { console.log('ПРОВАЛ test_zanovo: ' + plokho.join(' | ')); process.exit(1); }
console.log('ok test_zanovo');
