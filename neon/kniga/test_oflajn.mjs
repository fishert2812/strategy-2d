// test_oflajn: игра открывается без сети (Ш14 плана выпуска). Открываем игру с сетью ОДИН раз, сервис-воркер кладёт файлы в кэш;
// выключаем сеть, открываем заново — должна встать карта с кнопкой «Играть» и начаться партия.
// Самопроверка: стёрли кэш — без сети игра встать не должна (иначе проверка ничего не проверяет).
// Запуск: node proby/neon/test_oflajn.mjs <адрес /neon/>; PW — путь к playwright.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const vstala = async p => { try { await p.waitForFunction(() => window.__neon && document.querySelector('#menu button[data-m="dalshe"]'), null, { timeout: 15000 }); return true; } catch (_) { return false; } };
const ctx = await b.newContext({ viewport: { width: 390, height: 664 } }), p = await ctx.newPage();
await p.goto(URL0); await vstala(p); await p.evaluate(() => navigator.serviceWorker.ready); // только ПЕРВЫЙ заход (проверка по блокам 05.12: раньше без сети вставало лишь со второго)
const vKeshe = () => p.evaluate(async () => { const k = (await (await caches.open('oflajn-1')).keys()).map(r => r.url); return ['/main.js', '/three.module.min.js', '/neon.json', '/en.json', '/yazyk.js'].every(f => k.some(u => u.endsWith(f))); });
for (let i = 0; i < 40 && !await vKeshe(); i++) await p.waitForTimeout(500); // воркер докладывает файлы, присланные страницей
const fajlov = await p.evaluate(async () => (await (await caches.open('oflajn-1')).keys()).length);
await (await ctx.newCDPSession(p)).send('Network.clearBrowserCache'); // кэш браузера не в счёт: держать игру должен сам воркер
await ctx.setOffline(true); await p.reload().catch(() => {});
nado(await vstala(p), `без сети игра открылась (файлов в кэше ${fajlov})`);
if (!plokho.length) { await p.click('#menu button[data-m="dalshe"]'); await p.waitForTimeout(1500); nado(await p.evaluate(() => window.__neon.S && window.__neon.S.doma.length > 2 && !document.querySelector('#menu').classList.contains('on')), 'без сети партия началась'); }
// самопроверка: новый телефон без кэша и без сети — игра встать не должна
const ctx2 = await b.newContext({ viewport: { width: 390, height: 664 } }), p2 = await ctx2.newPage(); await ctx2.setOffline(true); await p2.goto(URL0).catch(() => {});
const bezKesha = await vstala(p2); console.log((bezKesha ? '  ПРОВАЛ  ' : '  ok  ') + 'самопроверка: без кэша и без сети игра не встала'); if (bezKesha) plokho.push('самопроверка');
// экран загрузки (проверка по блокам 05.12, блок 6): пока main.js не пришёл, игрок видит «НЕОН», а не пустое поле с ⏸ и ⚙; игра встала — экрана нет.
// Самопроверка: в той же точке без экрана загрузки сверху лежало бы поле с кнопками.
const ctx3 = await b.newContext({ viewport: { width: 390, height: 844 } }), p3 = await ctx3.newPage();
await p3.route(/main\.js/, async r => { await new Promise(t => setTimeout(t, 2500)); await r.continue(); }); await p3.goto(URL0); await p3.waitForTimeout(800);
const sverhu = await p3.evaluate(() => { const e = document.elementFromPoint(30, 30); return e && (e.closest('#zagruzka') ? 'zagruzka' : e.id || e.tagName); });
nado(sverhu === 'zagruzka' && /НЕОН/.test(await p3.textContent('#zagruzka')), `пока грузится — экран загрузки «НЕОН» сверху (в углу ⏸: ${sverhu})`);
await vstala(p3); await p3.waitForTimeout(600); nado(await p3.evaluate(() => { const z = document.getElementById('zagruzka'); return !z || z.classList.contains('ushla'); }), 'игра встала — экран загрузки ушёл');
await b.close();
console.log(plokho.length ? `test_oflajn: ПРОВАЛ — ${plokho.join('; ')}` : 'test_oflajn: всё зелёное'); process.exit(plokho.length ? 1 : 0);
