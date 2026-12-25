// test_svob_karta: главный экран с картой не греет телефон зря (Роман 17.12: «Почему так телефон нагревается ?», «без потери качества»).
// Пылевые завитки системы — 530 бледных пятен на кадр, половина работы кадра карты (замер 17.12). В покое они идут из запасной
// картинки (galaktika.js, zavK): её рисуют раз в vid.zavitki_kesh_kadrov кадров, между обновлениями доворачивают вместе с орбитами.
// Нормы: 1) в покое запасная картинка перерисовывается не чаще, чем раз в 3 кадра карты; 2) свежая запасная картинка даёт те же
// точки, что прямое рисование (разница не больше 2 ступеней яркости из 255); 3) отставшая картинка на экране отличается от
// свежей не больше чем на STARYJ ступеней. Самопроверки: без ярких ядер сгустков точки другие; с запасом на 0 кадров картинки нет.
// Нагрев 21.12 (design/neon_nagrev/ariz_nagrev_2112.md): 4) в покое на холсте карты нет вызовов рисования с итоговой яркостью ниже порога
// невидимого (galaktika.json → vid.nevidimo; раньше два листа рукава шли с яркостью 0 на весь экран); 5) порог меньше половины ступени
// из 255 — пропуск не меняет ни одной точки; 6) холст карты не больше ×1,5 точек окна (vid.chetkost). Самопроверка: порог 0 и чёткость 2.
// Запуск: node proby/neon/svobodno/test_svob_karta.mjs <адрес /neon/svobodno/>; PW — путь к playwright.
import { propustit } from './test_pom_galki.mjs';
propustit('карта-галактика на прежнем доме (galaktika.js)', { zamena: ['sv_glavnyj'] });
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/', STARYJ = 16, SEK = 4;
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), plokho = [];
const GJ = await (await fetch(URL0 + 'galaktika.json')).json(), NEV = GJ.vid.nevidimo, CHET = GJ.vid.chetkost, OKNO = 390, POLSTUP = 0.5 / 255, HOLST_MAX = 1.5;
// шпион: вызовы рисования на холсте карты с итоговой яркостью (globalAlpha × прозрачность цвета) ниже порога por
const shpion = por => { const P = CanvasRenderingContext2D.prototype, L = window.__ris = { on: false, vsego: 0, nizkih: 0, a: 1 }, al = s => { const m = typeof s === 'string' && s.match(/rgba\([^)]*,\s*([\d.]+)\)/); return m ? +m[1] : 1; };
  for (const k of ['drawImage', 'fillRect', 'fill', 'stroke']) { const o = P[k]; P[k] = function (...a) { if (L.on && this.canvas.className === 'gk') { const e = this.globalAlpha * (k === 'drawImage' ? 1 : al(k === 'stroke' ? this.strokeStyle : this.fillStyle)); L.vsego++; if (e < por) { L.nizkih++; L.a = Math.min(L.a, e); } } return o.apply(this, a); }; } };
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); }, samo = (krasno, t) => nado(krasno, 'самопроверка: ' + t);
async function zamer(podmena) { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block' }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(String(e))); await ctx.addInitScript(shpion, NEV);
  if (podmena) await ctx.route(/svobodno\/galaktika\.json/, async r => { const o = await r.fetch(); let n = await o.text(); for (const [bylo, stalo] of podmena) { const t = n; n = t.replace(bylo, stalo); if (n === t) throw new Error('подмена не легла: ' + bylo); } await r.fulfill({ response: o, body: n }); });
  await p.goto(URL0 + '?nebo=0'); await p.waitForFunction(() => window.__neon && window.__neon.gk && window.__neon.gk.kadrov() > 10, null, { timeout: 30000 }); await p.waitForTimeout(2500); /* влёт в систему кончился, карта в покое */
  const a = await p.evaluate(() => { window.__ris.on = true; return [window.__neon.gk.kadrov(), window.__neon.gk.zavitkov()]; }); await p.waitForTimeout(SEK * 1000); const z = await p.evaluate(() => { window.__ris.on = false; return [window.__neon.gk.kadrov(), window.__neon.gk.zavitkov()]; });
  const proby = []; for (let i = 0; i < 3; i++) { await p.waitForTimeout(300 + i * 170); proby.push(await p.evaluate(() => window.__neon.gk.zavProba())); } const bez = await p.evaluate(() => window.__neon.gk.zavProba(true));
  const vid = await p.evaluate(() => ({ ris: window.__ris, glub: window.__neon.gk.vid(), shir: (document.querySelector('canvas.gk') || {}).width || 0, menu: document.getElementById('menu').className, holst: (c => c ? c.width + '×' + c.height : 'нет')(document.querySelector('canvas.gk') || [...document.querySelectorAll('canvas')].find(c => c.id !== 'pole')) })); await ctx.close(); return { kadrov: z[0] - a[0], zap: z[1] - a[1], proby, bez, vid, osh }; }
const Z = await zamer(), P = Z.proby.filter(Boolean), mx = k => Math.max(...P.map(q => q[k].mx));
console.log(`ПАСПОРТ: заказано ${SEK} с покоя на главном экране 390×844 ×2 и 3 пробы завитков; на деле меню «${Z.vid.menu}», холст карты ${Z.vid.holst}, кадров карты ${Z.kadrov}, перерисовок запасной картинки ${Z.zap}, проб ${P.length}, светлых точек завитков ${P[0] ? P[0].svet : 0} из ${P[0] ? P[0].tochek : 0}`);
nado(!Z.osh.length, 'ошибок скрипта нет' + (Z.osh.length ? ': ' + Z.osh[0] : ''));
nado(Z.kadrov >= 8 && P.length === 3 && P[0].svet > 20000, `карта рисовалась, завитки видны (${Z.kadrov} кадров, светлых точек ${P[0] ? P[0].svet : 0})`);
nado(Z.zap >= 1 && Z.zap <= Z.kadrov / 3, `запасная картинка завитков перерисована ${Z.zap} раз за ${Z.kadrov} кадров — не чаще раза в 3 кадра`);
nado(P.length && mx('svezhij') <= 2, `свежая запасная картинка даёт те же точки, что прямое рисование (наибольшая разница ${P.length ? mx('svezhij') : '-'} из 255, не больше 2)`);
nado(P.length && mx('staryj') <= STARYJ, `картинка на экране отстаёт от свежей не больше чем на ${P.length ? mx('staryj') : '-'} из 255 (порог ${STARYJ})`);
samo(Z.bez && Z.bez.svezhij.mx > 20, `без ярких ядер сгустков разница ${Z.bez ? Z.bez.svezhij.mx : '-'} из 255 — мерка точек краснеет`);
nado(Z.vid.glub === 'sis' && Z.vid.ris.vsego > 50 * Z.kadrov && Z.vid.ris.nizkih === 0, `в покое (глубина «${Z.vid.glub}») невидимое не рисуется: вызовов с яркостью ниже порога ${NEV} — ${Z.vid.ris.nizkih} из ${Z.vid.ris.vsego}`);
nado(NEV > 0 && NEV < POLSTUP, `порог невидимого ${NEV} — больше 0 и меньше половины ступени из 255 (${POLSTUP.toFixed(5)}): пропущенный лист не меняет ни одной точки`);
nado(CHET <= HOLST_MAX && Z.vid.shir > 0 && Z.vid.shir <= Math.ceil(OKNO * HOLST_MAX), `холст карты ${Z.vid.holst} — не больше ×${HOLST_MAX} точек окна (${OKNO} пт, чёткость в числах ${CHET})`);
{ const N = await zamer([['"zavitki_kesh_kadrov": 5', '"zavitki_kesh_kadrov": 0'], ['"nevidimo": ' + NEV, '"nevidimo": 0'], ['"chetkost": ' + CHET, '"chetkost": 2']]);
  samo(N.vid.ris.nizkih > 0, `порог невидимого 0 — в покое ${N.vid.ris.nizkih} вызовов с яркостью ниже порога (наименьшая ${N.vid.ris.a}), мерка невидимого краснеет`);
  samo(N.vid.shir > Math.ceil(OKNO * HOLST_MAX), `чёткость 2 — холст карты ${N.vid.holst} шире ×${HOLST_MAX}, мерка холста краснеет`);
  samo(N.zap === 0 && N.kadrov >= 8, `запас на 0 кадров — картинка не строится (${N.zap} за ${N.kadrov} кадров), мерка перерисовок краснеет`); }
await b.close(); console.log(plokho.length ? `ИТОГ: ПРОВАЛ (${plokho.length})` : 'ИТОГ: зелёное'); process.exit(plokho.length ? 1 : 0);
