// test_svob_final_proshedshij: игрок прошёл поход до версии с концом похода (метки neon_final_zalp нет). Первое «Играть» с главного показывает сцену «Залп из восьмидесяти», один раз;
// после входа в зовущее поле метка стоит, идёт бой, и следующее «Играть» сцену не показывает. Тот же путь доигрывает сцену, закрытую посреди. АРИЗ: design/neon_dom/ariz_ekran_dvoih_2312.md
// Ждущий бой на случайном поле сцена не перебивает: сначала «Продолжить». Самопроверка: с меткой «сцена показана» первое «Играть» сцену показать не должно. Запуск: node test_svob_final_proshedshij.mjs <адрес /neon/svobodno/>; PW — путь к playwright.
const { chromium } = await import(process.env.PW), ADRES = process.argv[2], b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
let plohih = 0, n = 0; const nado = (da, t, chto) => { n++; if (!da) plohih++; console.log(`  ${da ? 'ok ' : 'ПРОВАЛ'}  ${t}${da || chto === undefined ? '' : ' — ' + JSON.stringify(chto)}`); };
const GALKI = ['sv_pravila17', 'sv_yasno_vid', 'sv_znaki', 'sv_glavnyj'];
async function otkryt(videl) { const c = await b.newContext({ viewport: { width: 440, height: 956 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' });
  await c.route(/\/neon\.json/, async r => { const o = await r.fetch(); let t = await o.text(); for (const k of GALKI) t = t.replace(new RegExp(`("k":"${k}","gruppa":"[a-z]+",)"vykl":true,`), '$1'); await r.fulfill({ response: o, body: t }); });
  await c.addInitScript(videl => { const zv = {}; for (let q = 1; q <= 15; q++) for (let w = 1; w <= 5; w++) zv[q + '.' + w] = 1; for (let q = 1; q <= 5; q++) zv['с' + q] = 1;
    const z = { sv__gotovo: '1', sv_neon_zahodov: 30, sv_neon_partij: 30, sv_neon_prolet: 1, sv_neon_blok: { blok: 16, uroven: 0, boss: 0 }, sv_neon_zv_urovni: zv, sv_neon_final: 1, ...(videl ? { sv_neon_final_zalp: 1 } : {}) };
    if (!localStorage.getItem('sv__gotovo')) for (const k in z) localStorage.setItem(k, typeof z[k] === 'string' ? z[k] : JSON.stringify(z[k])); }, videl);
  const p = await c.newPage(), osh = []; p.on('pageerror', e => osh.push(String(e).slice(0, 200))); await p.goto(ADRES); await p.waitForSelector('.gv [data-k="glav"]', { timeout: 30000 }); await p.waitForTimeout(2500); return { c, p, osh }; }
const scena = p => p.evaluate(() => { const f = window.__neon.final && window.__neon.final.sost(); return f ? { faza: f.faza, zov: f.zov, yadro: f.yadro } : null; });
const zhdat = async (p, da, s = 30) => { for (let i = 0; i < s * 4; i++) { const q = await scena(p); if (da(q)) return q; await p.waitForTimeout(250); } return scena(p); };
{ const { c, p, osh } = await otkryt(false);
  nado((await p.locator('.gv [data-k="glav"]').textContent()).trim() === 'Играть', 'прошедший поход до сцены: на главном «Играть»');
  await p.tap('.gv [data-k="glav"]'); let q = await zhdat(p, q => !!q, 8); nado(!!q, 'первое «Играть» показывает конец похода', q);
  q = await zhdat(p, q => q && q.faza === 'zhdyot'); nado(q && q.faza === 'zhdyot', 'сцена дошла до своего залпа', q && q.faza);
  if (q && q.yadro) { await p.mouse.move(q.yadro.x, q.yadro.y); await p.mouse.down(); for (let k = 1; k <= 8; k++) { await p.mouse.move(q.yadro.x, q.yadro.y + k * 18); await p.waitForTimeout(30); } await p.mouse.up(); }
  q = await zhdat(p, q => q && q.faza === 'zovyot'); nado(q && q.faza === 'zovyot', 'после залпа зовёт дальнее поле', q && q.faza);
  if (q && q.zov) await p.mouse.click(q.zov.x, q.zov.y); await zhdat(p, q => !q, 10); await p.waitForTimeout(1500);
  const s = await p.evaluate(() => ({ metka: localStorage.getItem('neon_final_zalp'), boj: !!(window.__neon.S && window.__neon.S.doma.length), fin: !!document.querySelector('.fin2') }));
  nado(!!s.metka && s.metka !== 'null', 'метка «сцена показана» стоит', s); nado(s.boj && !s.fin, 'после сцены идёт бой', s); nado(!osh.length, 'ошибок на странице нет', osh);
  await p.reload(); await p.waitForSelector('.gv [data-k="glav"]', { timeout: 30000 }); await p.waitForTimeout(2500); await p.tap('.gv [data-k="glav"]'); await p.waitForTimeout(2500); nado(!(await scena(p)), 'после перезапуска «Играть» сцену не повторяет'); await c.close(); }
{ const { c, p } = await otkryt(true); await p.tap('.gv [data-k="glav"]'); await p.waitForTimeout(3000); nado(!(await scena(p)), 'самопроверка: с меткой «сцена показана» первое «Играть» сцену не показывает'); await c.close(); }
{ const { c, p, osh } = await otkryt(true); await p.tap('.gv [data-k="glav"]'); await p.waitForTimeout(4000); await p.tap('#pz'); await p.waitForTimeout(900); await p.locator('[data-m="dom"]').first().tap(); await p.waitForTimeout(3000);
  await p.evaluate(() => localStorage.removeItem('neon_final_zalp')); /* бой на случайном поле ждёт, а сцену игрок ещё не видел */ const kn = (await p.locator('.gv [data-k="glav"]').textContent()).trim(); nado(kn === 'Продолжить', 'ждёт бой на случайном поле: на главном «Продолжить»', kn);
  await p.tap('.gv [data-k="glav"]'); await p.waitForTimeout(3500); const s = await p.evaluate(() => ({ t: window.__neon.S.t, itog: window.__neon.S.itog, n: window.__neon.S.doma.length })); nado(!(await scena(p)) && s.n > 0 && !s.itog, '«Продолжить» возвращает в ждущий бой, сцена его не перебивает', s); nado(!osh.length, 'ошибок на странице нет (ждущий бой)', osh); await c.close(); }
await b.close(); console.log(`прошедший поход и конец похода: проверок ${n}, плохо ${plohih}`); process.exit(plohih ? 1 : 0);
