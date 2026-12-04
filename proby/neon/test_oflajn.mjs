// test_oflajn: игра открывается без сети (Ш14 плана выпуска). Открываем игру с сетью, сервис-воркер кладёт файлы в кэш;
// выключаем сеть, открываем заново — должна встать карта с кнопкой «Играть» и начаться партия.
// Самопроверка: стёрли кэш — без сети игра встать не должна (иначе проверка ничего не проверяет).
// Запуск: node proby/neon/test_oflajn.mjs <адрес /neon/>; PW — путь к playwright.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const vstala = async p => { try { await p.waitForFunction(() => window.__neon && document.querySelector('#menu button[data-m="dalshe"]'), null, { timeout: 15000 }); return true; } catch (_) { return false; } };
const ctx = await b.newContext({ viewport: { width: 390, height: 664 } }), p = await ctx.newPage();
await p.goto(URL0); await vstala(p); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await vstala(p); // вторая загрузка уже через воркер: в кэше всё
const fajlov = await p.evaluate(async () => (await (await caches.open('oflajn-1')).keys()).length);
await (await ctx.newCDPSession(p)).send('Network.clearBrowserCache'); // кэш браузера не в счёт: держать игру должен сам воркер
await ctx.setOffline(true); await p.reload().catch(() => {});
nado(await vstala(p), `без сети игра открылась (файлов в кэше ${fajlov})`);
if (!plokho.length) { await p.click('#menu button[data-m="dalshe"]'); await p.waitForTimeout(1500); nado(await p.evaluate(() => window.__neon.S && window.__neon.S.doma.length > 2 && !document.querySelector('#menu').classList.contains('on')), 'без сети партия началась'); }
// самопроверка: новый телефон без кэша и без сети — игра встать не должна
const ctx2 = await b.newContext({ viewport: { width: 390, height: 664 } }), p2 = await ctx2.newPage(); await ctx2.setOffline(true); await p2.goto(URL0).catch(() => {});
const bezKesha = await vstala(p2); console.log((bezKesha ? '  ПРОВАЛ  ' : '  ok  ') + 'самопроверка: без кэша и без сети игра не встала'); if (bezKesha) plokho.push('самопроверка');
await b.close();
console.log(plokho.length ? `test_oflajn: ПРОВАЛ — ${plokho.join('; ')}` : 'test_oflajn: всё зелёное'); process.exit(plokho.length ? 1 : 0);
