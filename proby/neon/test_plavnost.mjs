// Сторож плавности вне боя (блок 2, Роман 12.12: «куча лагов из за этой карты», «Все проверяйте плавность удобство!!»).
// Считает не время (оно на машине проверки шумит), а работу: сколько раз за окно рисуется каждый холст и как часто будит телефон таймер песни.
// Дано: игрок в середине похода. Делаю: стою на главном экране, иду в бой, ставлю паузу, побеждаю.
// Вижу: под картой и на долгой паузе поле WebGL не рисуется; скрытых холстов никто не рисует; на паузе нет таймера чаще 100 мс; в бою поле рисуется.
// Самопроверка: тот же счёт на игре с выключенным сном поля и частыми часами песни (подмена neon.json: risovanie.son_ms убран, muz.tiho_ms = 25) обязан дать красное.
import path from 'node:path'; import { execSync } from 'node:child_process'; import fs from 'node:fs';
const url = process.argv[2]; if (!url) { console.log('нужен адрес /neon/'); process.exit(1); }
const pwPut = process.env.PW || (() => { try { const g = path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs'); return fs.existsSync(g) ? g : 'playwright'; } catch (_) { return 'playwright'; } })();
const pw = await import(pwPut).then(m => m.default || m);
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
let bed = 0, vsego = 0; const prov = (imya, ok, chto) => { vsego++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + imya + ': ' + chto); if (!ok) bed++; };
const ZV = {}; for (let q = 1; q <= 7; q++) for (let u = 1; u <= 5; u++) ZV[q + '.' + u] = 2;
const SCHET = () => { // счёт вызовов рисования по холстам и коротких таймеров
  const S = window.__schet = { gl: 0, skryt: 0, taimer: 0 };
  const P2 = CanvasRenderingContext2D.prototype; for (const m of ['fill', 'stroke', 'fillRect', 'drawImage', 'fillText']) { const f = P2[m]; P2[m] = function (...a) { const c = this.canvas; if (c.isConnected && !c.getClientRects().length) S.skryt++; return f.apply(this, a); }; }
  for (const G of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) if (G) for (const m of ['drawArrays', 'drawElements']) { const f = G.prototype[m]; G.prototype[m] = function (...a) { S.gl++; return f.apply(this, a); }; }
  for (const m of ['setTimeout', 'setInterval']) { const f = window[m]; window[m] = function (fn, ms, ...a) { const kor = (ms || 0) < 100 && typeof fn === 'function'; return f.call(window, kor ? function (...q) { if (window.__schetT) S.taimer++; return fn.apply(this, q); } : fn, ms, ...a); }; } // считаем срабатывания коротких таймеров, а не их заводку: частый setInterval заводится один раз до окна счёта
};
const okno = async slom => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  if (slom) await p.route('**/neon.json*', async r => { const o = await r.fetch(), j = await o.json(); delete j.risovanie.son_ms; j.muz.tiho_ms = 25; await r.fulfill({ response: o, json: j }); });
  await p.addInitScript(SCHET); await p.addInitScript(z => { if (sessionStorage.getItem('t')) return; sessionStorage.setItem('t', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); }, { neon_prolet: 1, neon_blok: { blok: 8, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: ZV });
  await p.goto(url + '?seed=5&test=1&posylka=test'); await p.waitForFunction(() => window.__neon && window.__neon.gk && document.querySelector('#menu.on [data-m="dalshe"]'), null, { timeout: 20000 }); return { p, ctx, osh }; };
const schet = async (p, ms) => { await p.evaluate(() => { const S = window.__schet; S.gl = S.skryt = S.taimer = 0; window.__schetT = 1; }); await p.waitForTimeout(ms); return p.evaluate(() => { window.__schetT = 0; return { ...window.__schet }; }); };
const vBoj = async p => { await p.click('#menu [data-m="dalshe"]'); await p.waitForTimeout(1200); await p.mouse.click(195, 500); await p.waitForFunction(() => window.__neon.S.t > 1, null, { timeout: 30000 }); };
for (const slom of [false, true]) { const { p, ctx, osh } = await okno(slom), pas = [];
  await p.waitForTimeout(1500); const dom = await schet(p, 2000);
  await vBoj(p); const boj = await schet(p, 1500);
  await p.click('#pz'); await p.waitForTimeout(3500); const pauza = await schet(p, 2000); const vPauze = await p.evaluate(() => !!document.querySelector('#menu.on.pauza'));
  await p.evaluate(() => { const k = document.querySelector('#menu [data-m="prod"], #menu [data-m="dalshe"]'); if (k) k.click(); }); await p.waitForTimeout(600); await p.evaluate(() => window.__neon.konec(1, 3)); await p.waitForSelector('#menu.on.itog', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(2500); const itog = await schet(p, 2000);
  if (!slom) {
    prov('П1 главный экран: поле под картой не рисуется', dom.gl === 0, `вызовов WebGL за 2 с: ${dom.gl}`);
    prov('П2 главный экран: скрытые холсты не рисуются', dom.skryt === 0, `вызовов на скрытых холстах за 2 с: ${dom.skryt}`);
    prov('П3 бой: поле рисуется (счёт видит работу)', boj.gl > 50, `вызовов WebGL за 1,5 с боя: ${boj.gl}`);
    prov('П4 долгая пауза: поле стоит', vPauze && pauza.gl === 0, `пауза на экране: ${vPauze}; вызовов WebGL за 2 с: ${pauza.gl}`);
    prov('П5 долгая пауза: нет таймера чаще 100 мс', pauza.taimer <= 4, `коротких таймеров за 2 с: ${pauza.taimer}`);
    prov('П6 итог победы: поле под картой не рисуется, скрытые холсты молчат', itog.gl === 0 && itog.skryt === 0, `WebGL ${itog.gl}, скрытых ${itog.skryt}`);
    prov('П7 ошибок страницы нет', !osh.length, osh.join(' | ') || 'чисто');
  } else prov('самопроверка П1 и П4: сон поля выключен — тот же счёт видит рисование под картой и на паузе', dom.gl > 0 && pauza.gl > 0, `главный экран ${dom.gl}, пауза ${pauza.gl}`); if (slom) prov('самопроверка П5: часы песни снова частые — тот же счёт таймеров даёт красное', pauza.taimer > 20, `срабатываний коротких таймеров за 2 с паузы: ${pauza.taimer}`);
  await ctx.close(); }
await b.close();
console.log(`ПАСПОРТ test_plavnost: заказано 7 проверок и 2 самопроверки на 390×844 (главный экран, бой, пауза, итог); вышло проверок ${vsego}, провалов ${bed}`);
process.exit(bed || vsego !== 9 ? 1 : 0);
