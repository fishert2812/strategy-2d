// test_svob_ostalos: сколько боёв до конца похода и верный счёт звёзд в финале (АРИЗ design/neon_dom/ariz_ostalos_2212.md).
// Самопроверка: main.js со старым вызовом ZV.model(P.sozv) обязан дать красное («из 0»).
// Запуск: node proby/neon/svobodno/test_svob_ostalos.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер.
import { pochemu } from './test_pom_galki.mjs';
import path from 'node:path'; import { execSync } from 'node:child_process'; import { ostalos } from './put.js';
const pw = await import(process.env.PW || path.join(execSync('npm root -g').toString().trim(), 'playwright/index.mjs')).then(m => m.default || m), U = process.argv[2]; if (!U) { console.log('нужен адрес'); process.exit(2); }
let n = 0, plohih = 0; const ok = (u, t) => { n++; console.log((u ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!u) plohih++; };
const B = (blok, uroven, boss = 0, faza = 0) => ({ blok, uroven, boss, faza, proigr: 0 });
for (const [b, zhdu, im] of [[B(1, 0), 80, '1.1'], [B(15, 3), 3, '15.4'], [B(16, 0, 5), 1, 'последний страж'], [B(16, 0), 0, 'поход пройден']]) ok(ostalos(b) === zhdu, `${im}: осталось ${ostalos(b)}, жду ${zhdu}`);
{ const t = pochemu('счёт «осталось N» на карте и прежний финал со звёздами', { zamena: ['sv_glavnyj'] }); if (t) { console.log('  ' + t); console.log(plohih ? 'svob_ostalos: ПРОВАЛ' : `svob_ostalos: ок, проверок ${n} (счёт боёв без браузера)`); process.exit(plohih ? 1 : 0); } }
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), BYLO = 'Mm = ZV.model();', STAROE = 'Mm = ZV.model(P.sozv);'; let stranic = 0;
async function str(blk, slomat) { stranic++; const zu = {}, ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }); let podmen = 0;
  for (let q = 1; q <= Math.min(15, blk.blok); q++) for (let u = 0; u < (q < blk.blok ? 5 : blk.uroven); u++) zu[q + '.' + (u + 1)] = 2;
  await ctx.addInitScript(([blk, zu]) => { for (const [k, v] of Object.entries({ neon_blok: blk, neon_zv_urovni: zu, neon_partij: 300 })) if (!localStorage.getItem('sv_' + k)) localStorage.setItem('sv_' + k, JSON.stringify(v)); }, [blk, zu]);
  if (slomat) await ctx.route('**/main.js*', async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(BYLO)) throw new Error('в main.js нет счёта финала — обнови самопроверку'); podmen++; await r.fulfill({ response: o, body: t.replace(BYLO, STAROE) }); });
  const p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message)); await p.goto(U + '?test=1&nebo=0'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on.dom'), null, { timeout: 60000 });
  return { p, ctx, osh, podmen: () => podmen, stroka: () => p.evaluate(() => { const e = document.querySelector('#menu .ostalos'); return e && e.checkVisibility() ? e.textContent : ''; }) }; }
const final = async s => { await s.p.click('#menu [data-m="dalshe"]'); await s.p.waitForFunction(() => window.__neon.konec && !document.querySelector('#menu.on'), null, { timeout: 20000 }); await s.p.evaluate(() => window.__neon.konec(1)); return s.p.waitForSelector('#menu .finz', { timeout: 20000 }).then(e => e.textContent(), () => 'финала нет'); };
await Promise.all([
  (async () => { const s = await str(B(15, 3)), t = await s.stroka(); ok(/: 3$/.test(t), `карта на 15.4 говорит: «${t}»`); ok(!s.osh.length, 'ошибок страницы нет' + (s.osh[0] || '')); await s.ctx.close(); })(),
  (async () => { const s = await str(B(7, 2)), t = await s.stroka(); ok(t === '', `на 7.3 строки нет («${t}»)`); await s.ctx.close(); })(),
  (async () => { const s = await str(B(16, 0, 5, 1)), t = await s.stroka(), f = await final(s); ok(/Последний/.test(t), `перед последним стражем: «${t}»`); ok(/ из 240$/.test(f), `финал: «${f}»`); await s.ctx.close(); })(),
  (async () => { const s = await str(B(16, 0, 5, 1), true), f = await final(s); ok(s.podmen() >= 1 && / из 0$/.test(f), `самопроверка: старый счёт пойман («${f}»)`); await s.ctx.close(); })() ]);
await b.close(); console.log(`ПАСПОРТ: заказано 4 счёта и 4 страницы 390×844; вышло: проверок ${n}, страниц ${stranic}, провалов ${plohih}`); console.log(plohih ? 'svob_ostalos: ПРОВАЛ' : `svob_ostalos: ок, проверок ${n}`); process.exit(plohih ? 1 : 0);
