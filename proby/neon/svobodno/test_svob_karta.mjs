// test_svob_karta: главный экран с картой не греет телефон зря (Роман 17.12: «Почему так телефон нагревается ?», «без потери качества»).
// Пылевые завитки системы — 530 бледных пятен на кадр, половина работы кадра карты (замер 17.12). В покое они идут из запасной
// картинки (galaktika.js, zavK): её рисуют раз в vid.zavitki_kesh_kadrov кадров, между обновлениями доворачивают вместе с орбитами.
// Нормы: 1) в покое запасная картинка перерисовывается не чаще, чем раз в 3 кадра карты; 2) свежая запасная картинка даёт те же
// точки, что прямое рисование (разница не больше 2 ступеней яркости из 255); 3) отставшая картинка на экране отличается от
// свежей не больше чем на STARYJ ступеней. Самопроверки: без ярких ядер сгустков точки другие; с запасом на 0 кадров картинки нет.
// Запуск: node proby/neon/svobodno/test_svob_karta.mjs <адрес /neon/svobodno/>; PW — путь к playwright.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/', STARYJ = 16, SEK = 4;
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); }, samo = (krasno, t) => nado(krasno, 'самопроверка: ' + t);
async function zamer(podmena) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block' }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(String(e)));
  if (podmena) await ctx.route(/svobodno\/galaktika\.json/, async r => { const o = await r.fetch(), t = await o.text(), n = t.replace(podmena[0], podmena[1]); if (n === t) throw new Error('подмена не легла'); await r.fulfill({ response: o, body: n }); });
  await p.goto(URL0); await p.waitForFunction(() => window.__neon && window.__neon.gk && window.__neon.gk.kadrov() > 10, null, { timeout: 30000 }); await p.waitForTimeout(2500); /* влёт в систему кончился, карта в покое */
  const a = await p.evaluate(() => [window.__neon.gk.kadrov(), window.__neon.gk.zavitkov()]); await p.waitForTimeout(SEK * 1000); const z = await p.evaluate(() => [window.__neon.gk.kadrov(), window.__neon.gk.zavitkov()]);
  const proby = []; for (let i = 0; i < 3; i++) { await p.waitForTimeout(300 + i * 170); proby.push(await p.evaluate(() => window.__neon.gk.zavProba())); } const bez = await p.evaluate(() => window.__neon.gk.zavProba(true));
  const vid = await p.evaluate(() => ({ menu: document.getElementById('menu').className, holst: (c => c ? c.width + '×' + c.height : 'нет')(document.querySelector('canvas.gk') || [...document.querySelectorAll('canvas')].find(c => c.id !== 'pole')) })); await ctx.close(); return { kadrov: z[0] - a[0], zap: z[1] - a[1], proby, bez, vid, osh }; }
const Z = await zamer(), P = Z.proby.filter(Boolean), mx = k => Math.max(...P.map(q => q[k].mx));
console.log(`ПАСПОРТ: заказано ${SEK} с покоя на главном экране 390×844 ×2 и 3 пробы завитков; на деле меню «${Z.vid.menu}», холст карты ${Z.vid.holst}, кадров карты ${Z.kadrov}, перерисовок запасной картинки ${Z.zap}, проб ${P.length}, светлых точек завитков ${P[0] ? P[0].svet : 0} из ${P[0] ? P[0].tochek : 0}`);
nado(!Z.osh.length, 'ошибок скрипта нет' + (Z.osh.length ? ': ' + Z.osh[0] : ''));
nado(Z.kadrov >= 8 && P.length === 3 && P[0].svet > 20000, `карта рисовалась, завитки видны (${Z.kadrov} кадров, светлых точек ${P[0] ? P[0].svet : 0})`);
nado(Z.zap >= 1 && Z.zap <= Z.kadrov / 3, `запасная картинка завитков перерисована ${Z.zap} раз за ${Z.kadrov} кадров — не чаще раза в 3 кадра`);
nado(P.length && mx('svezhij') <= 2, `свежая запасная картинка даёт те же точки, что прямое рисование (наибольшая разница ${P.length ? mx('svezhij') : '-'} из 255, не больше 2)`);
nado(P.length && mx('staryj') <= STARYJ, `картинка на экране отстаёт от свежей не больше чем на ${P.length ? mx('staryj') : '-'} из 255 (порог ${STARYJ})`);
samo(Z.bez && Z.bez.svezhij.mx > 20, `без ярких ядер сгустков разница ${Z.bez ? Z.bez.svezhij.mx : '-'} из 255 — мерка точек краснеет`);
{ const N = await zamer(['"zavitki_kesh_kadrov": 5', '"zavitki_kesh_kadrov": 0']); samo(N.zap === 0 && N.kadrov >= 8, `запас на 0 кадров — картинка не строится (${N.zap} за ${N.kadrov} кадров), мерка перерисовок краснеет`); }
await b.close(); console.log(plokho.length ? `ИТОГ: ПРОВАЛ (${plokho.length})` : 'ИТОГ: зелёное'); process.exit(plokho.length ? 1 : 0);
