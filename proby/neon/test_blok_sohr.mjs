// test_blok_sohr: уровень блока держит своё поле и свой прогресс (Роман 05.12: «в блоке меняются карты ! Не сохраняются… бросает так же на новую карту!
// Продолжить - передвижение никак не фиксируется»). Окно iPhone 390×844, блок 1, уровень 2:
// повтор после поражения — то же поле и поражение записано; пауза → карта → перезагрузка — «Продолжить» с той же партией и в блоке;
// победа после «Продолжить» двигает уровень; перезагрузка — тот же уровень и то же поле. Самопроверка: без блоков поле каждый раз новое — сравнение это видит.
// Запуск: node proby/neon/test_blok_sohr.mjs <адрес /neon/>; PW — путь к playwright, CHROME — свой браузер.
const { zhdatIgru } = await import('./zhdat.mjs');
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const okno = async (zapis) => { const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.err = []; p.on('pageerror', e => p.err.push(e.message));
  await p.addInitScript(z => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); for (const k in z) localStorage.setItem(k, typeof z[k] === 'string' ? z[k] : JSON.stringify(z[k]));  { const og = JSON.parse(localStorage.getItem('neon_opyty') || '{}'); if (!og.galaktika) { og.galaktika = 'vykl'; localStorage.setItem('neon_opyty', JSON.stringify(og)); } } /* тест карты из звёзд: галактику (карта по умолчанию) выключаем */ }, zapis);
  await p.goto(URL0); await p.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 20000 }); await p.waitForTimeout(300); return p; };
const pole = p => p.evaluate(() => window.__neon.S.doma.map(d => d.tip + ':' + d.x.toFixed(2) + ',' + d.y.toFixed(2)).join(' '));
const sost = p => p.evaluate(() => ({ gl: (document.querySelector('#menu.on [data-m="dalshe"]') || {}).textContent || '', kn2: (document.querySelector('#menu .kn2 b') || {}).textContent || '', blk: window.__neon.blk, hran: JSON.parse(localStorage.getItem('neon_blok') || 'null'), t: window.__neon.S.t }));
const igrat = async p => { await p.click('#menu [data-m="dalshe"]'); await p.waitForFunction(() => window.__neon.S.t > 0.3 && !document.querySelector('#menu.on'), null, { timeout: 15000 }); };
const konec = async (p, kto) => { await p.evaluate(k => { const S = window.__neon.S; S.itog = 1; S.sob.push({ tip: 'konec', kto: k }); }, kto); await p.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 15000 }); await p.waitForTimeout(300); };

const p = await okno({ neon_blok: { blok: 1, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, neon_lestnica: { stupen: 1, podryad: 0, shchit: false, rekord: 1 } });
await igrat(p); const A = await pole(p); await konec(p, 2); await igrat(p); const B = await pole(p), s1 = await sost(p);
nado(A === B && s1.blk && s1.blk.uroven === 1 && s1.blk.proigr === 1, 'повтор уровня после поражения — то же поле, поражение записано: ' + JSON.stringify({ odno: A === B, blk: s1.blk }));
await p.waitForTimeout(3000); await p.click('#pz'); await p.waitForTimeout(400); await p.click('#menu [data-m="dom"]'); await p.waitForTimeout(500);
await p.reload(); await p.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 20000 }); await p.waitForTimeout(300); const s2 = await sost(p);
nado(/Продолжить/.test(s2.gl) && s2.kn2 === 'Блок 1 · уровень 2 из 5' && s2.blk && s2.blk.uroven === 1, 'пауза → карта → перезагрузка: «Продолжить», внизу «Блок 1 · уровень 2 из 5»: ' + JSON.stringify(s2));
await igrat(p); const s3 = await sost(p), C = await pole(p);
nado(s3.t >= 2.5 && C === A && s3.blk && s3.blk.uroven === 1, `«Продолжить» — та же партия того же уровня (с ${s3.t.toFixed(1)} с, поле то же: ${C === A})`);
await konec(p, 1); const s4 = await sost(p);
nado(s4.hran && s4.hran.uroven === 2 && s4.hran.proigr === 0, 'победа после «Продолжить» двигает уровень и пишется в телефон: ' + JSON.stringify(s4.hran));
await p.reload(); await p.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 20000 }); await p.waitForTimeout(300); const s5 = await sost(p); await igrat(p); const E = await pole(p);
await p.reload(); await p.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 20000 }); await p.evaluate(() => localStorage.removeItem('neon_sohr')); await p.reload(); await p.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 20000 }); await igrat(p); const F = await pole(p);
nado(s5.kn2 === 'Блок 1 · уровень 3 из 5' && E === F && E !== A, 'перезагрузка — тот же уровень 3, его поле одно и то же и не как у уровня 2: ' + JSON.stringify({ kn2: s5.kn2, odno: E === F, drugoe: E !== A }));
nado(!p.err.length, 'ошибок скрипта нет ' + p.err.join('; '));
// test_bez_zastavki: обычный уровень блока — партия сразу, без заставки (Роман 05.12: «необходимость какая этого?»); страж — заставка, «Коснись» не на круге «ты», без названия погоды.
const zp = await okno({ neon_blok: { blok: 4, uroven: 1, proigr: 0, vBloke: 0, boss: 0 }, neon_lestnica: { stupen: 7, podryad: 0, shchit: false, rekord: 7 }, neon_vetki: { 2: 's' } }); await zp.click('#menu [data-m="dalshe"]'); const doshlo = await zhdatIgru(zp, 0.6, 15000); /* ждём игровое время, а не часы (книга, Г15.1); влёт в точку идёт до старта партии */ nado(await zhdatIgru(zp, 0, 2000) && !(await zhdatIgru(zp, 1e9, 300)), 'самопроверка zhdatIgru: достижимое время дождалось, недостижимое — нет');
const zast = await zp.evaluate(() => ({ on: !!document.querySelector('#sop.on'), t: window.__neon.S.t, uzel: window.__neon.sop && window.__neon.sop.st })); await zp.context().close();
nado(doshlo && !zast.on && zast.t > 0.5, 'обычный уровень блока (блок 4, уровень 2): заставки нет, партия идёт сразу: ' + JSON.stringify({ doshlo, ...zast }));
for (const [w, h] of [[390, 844], [375, 667]]) { const c = await b.newContext({ viewport: { width: w, height: h } }), s = await c.newPage();
  await s.addInitScript(() => { if (sessionStorage.getItem('x')) return; sessionStorage.setItem('x', 1); localStorage.setItem('neon_blok', JSON.stringify({ blok: 7, uroven: 0, proigr: 0, vBloke: 0, boss: 2 })); localStorage.setItem('neon_lestnica', JSON.stringify({ stupen: 12, podryad: 0, shchit: false, rekord: 12 })); localStorage.setItem('neon_vetki', '{"2":"s"}');  { const og = JSON.parse(localStorage.getItem('neon_opyty') || '{}'); if (!og.galaktika) { og.galaktika = 'vykl'; localStorage.setItem('neon_opyty', JSON.stringify(og)); } } /* тест карты из звёзд: галактику (карта по умолчанию) выключаем */ });
  await s.goto(URL0); await s.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 20000 }); await s.click('#menu [data-m="dalshe"]'); await s.waitForTimeout(400);
  const z = await s.evaluate(() => { const e = document.querySelector('#sop.on'), k = e && e.querySelector('.kas'), ty = e && e.querySelector('.yakol.ty'); if (!k) return null; const r = k.getBoundingClientRect(), t = ty && { top: ty.offsetTop - 34, bottom: ty.offsetTop + ty.offsetHeight }; return { kTop: Math.round(r.top), kBot: Math.round(r.bottom), vh: innerHeight, ty: t, nalez: !!(t && r.bottom > t.top && r.top < t.bottom), pog: !!e.querySelector('.pog'), otkr: (e.querySelector('.otkr') || {}).textContent || '' }; });
  nado(z && !z.nalez && z.kBot <= z.vh && z.kTop > z.vh / 2 && !z.pog && !/·/.test(z.otkr), `страж на ${w}×${h}: «Коснись» внизу и не на круге твоего Ядра, погода словами не названа: ` + JSON.stringify(z)); await c.close(); }
const q = await okno({ neon_opyty: '{"blok5":"vykl"}', neon_lestnica: { stupen: 4, podryad: 0, shchit: false, rekord: 4 } }); await igrat(q); const G = await pole(q); await konec(q, 2); await igrat(q); const H = await pole(q);
nado(G !== H, 'самопроверка: без блоков поле каждый раз новое — сравнение полей это видит');
console.log(`паспорт: заказано — блок 1, уровень 2: поражение, повтор, перезагрузка, «Продолжить», победа, уровень 3 дважды; на деле — полей сравнено 6, уровень в телефоне ${s4.hran && s4.hran.uroven + 1}; провалов ${plokho.length}`);
await b.close(); if (plokho.length) { console.log('test_blok_sohr: ПРОВАЛ — ' + plokho.join('; ')); process.exit(1); } console.log('test_blok_sohr: ok');
