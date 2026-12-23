// Сторож «Сбросить прогресс» (main.js → sbrosit; design/neon_svobodno/sbros_2212/ariz_sbros.md).
// Ошибка до правки: сброс не стирал ★ боёв (neon_zv_urovni) — после сброса при повторном проходе возвращались старые ★.
// Браузер: в телефон записан поход (узел, ★ боёв, затмения, счёт ★). 1) Без нажатия «Сбросить» перезагрузка ничего не теряет.
// 2) Два нажатия «Сбросить прогресс» стирают поход, ★ боёв и затмения. 3) После перезагрузки старое не возвращается.
// Самопроверка: одно нажатие (без подтверждения) ничего не стирает.
// Запуск: node proby/neon/svobodno/test_svob_sbros.mjs <адрес /neon/svobodno/>; PW — путь к playwright. ≈ 15 с.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m), URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/';
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), plokho = [], T0 = Date.now();
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const KL = ['neon_blok', 'neon_zv_urovni', 'neon_oc_urovni', 'neon_zvezdy', 'neon_set_boi', 'neon_dalshe', 'neon_iskra'];
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: 'block' }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(String(e)));
await ctx.addInitScript(() => { if (sessionStorage.getItem('raz')) return; sessionStorage.setItem('raz', 1); const z = { neon_blok: { blok: 2, uroven: 4, proigr: 0, vBloke: 0, boss: 0 }, neon_zv_urovni: { '1.1': 3, '1.2': 2, '1.3': 3, '1.4': 1, '1.5': 2, '2.1': 1, '2.2': 2, '2.3': 3 }, neon_oc_urovni: { '2.1': 12, '2.3': 40 }, neon_zvezdy: 17, neon_set_boi: { '1.1': { t: 41 }, '2.3': { t: 63 } }, neon_iskra: { k: '2.4', x: 0.5, y: 1.2 }, neon_dalshe: { L: { p1: 40 } } }; for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); });
const gotova = () => p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 30000 });
const est = () => p.evaluate(KL => KL.filter(k => localStorage.getItem(k) != null), KL), nazhat = () => p.evaluate(() => document.getElementById('osbros').click());
await p.goto(URL0 + '?test=1'); await gotova(); const e0 = await est();
await p.reload(); await gotova(); const e1 = await est();
await nazhat(); await p.waitForTimeout(300); const e2 = await est();
await nazhat(); await p.waitForTimeout(300); const e3 = await est();
await p.reload(); await gotova(); await p.waitForTimeout(1500); const e4 = await est(), zv = await p.evaluate(() => [localStorage.getItem('neon_zv_urovni'), localStorage.getItem('neon_oc_urovni')]);
await b.close();
console.log(`ПАСПОРТ: заказано ${KL.length} записей похода (${KL.join(', ')}); на деле: в начале ${e0.length}, после перезагрузки без сброса ${e1.length}, после одного нажатия ${e2.length}, после двух нажатий осталось [${e3.join(', ')}], после сброса и перезагрузки ★ боёв ${zv[0]}, затмения ${zv[1]}`);
nado(!osh.length, 'ошибок скрипта нет' + (osh[0] ? ': ' + osh[0] : ''));
nado(e0.length === KL.length && e1.length === KL.length, `без нажатия «Сбросить» прогресс цел: ${e0.length} и ${e1.length} записей из ${KL.length}`);
nado(e2.length === KL.length, `самопроверка: одно нажатие без подтверждения ничего не стирает (${e2.length} из ${KL.length})`);
nado(!e3.includes('neon_zv_urovni'), 'два нажатия стирают ★ боёв (neon_zv_urovni)');
nado(!e3.includes('neon_oc_urovni'), 'два нажатия стирают затмения (neon_oc_urovni)');
nado(!e3.includes('neon_blok') && !e3.includes('neon_zvezdy'), `два нажатия стирают поход и счёт ★ (осталось: ${e3.join(', ') || 'ничего'})`);
nado(!e3.includes('neon_set_boi') && !e4.includes('neon_set_boi'), 'клетки сети не помнят прежние бои: новая победа в том же бою начнёт свою строку (neon_set_boi, 23.12)'); nado(!e3.includes('neon_iskra'), 'брошенная искра не переживает сброс (neon_iskra)');  nado(!e3.includes('neon_dalshe') && !e4.includes('neon_dalshe'), 'бои после похода стёрты (neon_dalshe)');
nado(zv[0] == null && zv[1] == null, `после сброса и перезагрузки старые ★ боёв и затмения не вернулись (${zv[0]}, ${zv[1]})`);
const sek = ((Date.now() - T0) / 1000).toFixed(0);
console.log(plokho.length ? `test_svob_sbros: ${plokho.length} проверок красные (${sek} с)` : `test_svob_sbros: всё зелёное (${sek} с)`); process.exit(plokho.length ? 1 : 0);
