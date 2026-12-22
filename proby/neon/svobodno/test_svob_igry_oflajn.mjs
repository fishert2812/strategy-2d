// Кнопка «Игры» без сети (22.12, нашёл тред проверки): игр ещё ни разу не открывали, сеть пропала — окно и бой обязаны открыться из запаса.
// Самопроверка: файл игр не дошёл — окна нет, кнопка говорит «Нет связи» и возвращает надпись.
// Запуск: PW=…/playwright/index.mjs node test_svob_igry_oflajn.mjs <адрес игры>
const pw = await import(process.env.PW), PL = pw.chromium || pw.default.chromium, URL0 = process.argv[2], plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const b = await PL.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ru-RU' }), p = await c.newPage();
const vZapase = () => p.evaluate(async () => (await (await caches.open('oflajn-1')).keys()).filter(r => /\/rezhimy\/(vybor|rezhim|boj|grozd|zagovor|vid|zvuk)\.js$|rezhim\.css$|rezhimy\.json$/.test(r.url)).length);
const knopka = (p) => p.waitForFunction(() => { const e = document.getElementById('igry'), z = document.querySelector('.schet b'); if (z && e && e.hidden) z.textContent = '★ 40'; return e && !e.hidden; }, null, { timeout: 30000 });
const otkryt = async () => { await p.goto(URL0); await knopka(p); };
await otkryt(); let n = 0; for (let i = 0; i < 40 && n < 9; i++) { await p.waitForTimeout(500); n = await vZapase(); }
nado(n === 9, `игр не открывали, их файлы уже в запасе: ${n} из 9`);
await c.setOffline(true); await otkryt(); await p.evaluate(() => document.getElementById('igry').click());
nado(await p.waitForSelector('.rz-vybor .r-grozd', { timeout: 15000 }).then(() => true, () => false), 'без сети окно «Другие игры» открылось');
await p.evaluate(() => document.querySelector('.rz-vybor .r-grozd')?.click());
nado(await p.waitForFunction(() => window.rz && window.rz.S && window.rz.S.t > 0.2, null, { timeout: 30000 }).then(() => true, () => false), 'без сети бой «Грозди» идёт');
// самопроверка в чистом окне без воркера: файл игр не доходит
{ const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ru-RU', serviceWorkers: 'block' }), q = await c2.newPage(); await q.route('**/rezhimy/vybor.js*', r => r.abort()); await q.goto(URL0); await knopka(q); await q.evaluate(() => document.getElementById('igry').click());
  nado(await q.waitForFunction(() => document.querySelector('#igry small').textContent === 'Нет связи' && !document.querySelector('.rz-vybor'), null, { timeout: 15000 }).then(() => true, () => false), 'самопроверка: файла нет — окно не открылось, кнопка говорит «Нет связи»');
  nado(await q.waitForFunction(() => document.querySelector('#igry small').textContent === 'Игры' && !window.__rezhim, null, { timeout: 8000 }).then(() => true, () => false), 'надпись вернулась, главный экран жив'); }
await b.close(); console.log(`ПАСПОРТ: заказано — запас 9 файлов, вход и бой без сети, отказ; вышло — запас ${n}, провалов ${plokho.length}`); console.log('svob_igry_oflajn: ' + (plokho.length ? 'ПРОВАЛ' : 'ок')); process.exit(plokho.length ? 1 : 0);
