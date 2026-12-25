// Кнопка «Игры» без сети (22.12, нашёл тред проверки): игр ещё ни разу не открывали, сеть пропала — окно и бой обязаны открыться из запаса.
// Там же: каждая игра на новом телефоне стоит 8 секунд без касаний — ошибок страницы 0 (23.12 «Заговор» замирал на подсказке-пальце).
// Самопроверка: файл игр не дошёл — окна нет, кнопка говорит «Нет связи» и возвращает надпись.
// Запуск: PW=…/playwright/index.mjs node test_svob_igry_oflajn.mjs <адрес игры>
const pw = await import(process.env.PW), PL = pw.chromium || pw.default.chromium, URL0 = process.argv[2], plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const b = await PL.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ru-RU' }), p = await c.newPage();
const vZapase = () => p.evaluate(async () => (await (await caches.open('oflajn-1')).keys()).filter(r => /\/rezhimy\/(vybor|rezhim|boj|grozd|loza|zagovor|drug_hod|vid|zvuk|zhurnal)\.js$|rezhim\.css$|rezhimy\.json$|zerna\.json$/.test(r.url)).length);
// Кнопку «Игры» открывают ★ из записи телефона (надпись на экране её не открывает: сторож test_svob_igry_klyuch).
const zvezdy = () => { localStorage.setItem('sv_neon_zv_urovni', JSON.stringify({ '1.1': 3, '1.2': 3, '1.3': 3, '1.4': 3 })); };
const knopka = (p) => p.waitForFunction(() => { const e = document.getElementById('igry'); return e && !e.hidden; }, null, { timeout: 30000 });
await c.addInitScript(zvezdy);
const otkryt = async () => { await p.goto(URL0); await knopka(p); };
await otkryt(); let n = 0; for (let i = 0; i < 40 && n < 13; i++) { await p.waitForTimeout(500); n = await vZapase(); }
nado(n === 13, `игр не открывали, их файлы уже в запасе: ${n} из 13`);
await c.setOffline(true); await otkryt(); await p.evaluate(() => document.getElementById('igry').click());
nado(await p.waitForSelector('.rz-vybor .r-grozd', { timeout: 15000 }).then(() => true, () => false), 'без сети окно «Другие игры» открылось');
await p.evaluate(() => document.querySelector('.rz-vybor .r-grozd')?.click());
nado(await p.waitForFunction(() => window.rz && window.rz.S && window.rz.S.t > 0.2, null, { timeout: 30000 }).then(() => true, () => false), 'без сети бой «Грозди» идёт');
// самопроверка в чистом окне без воркера: файл игр не доходит
{ const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ru-RU', serviceWorkers: 'block' }), q = await c2.newPage(); await c2.addInitScript(zvezdy); await q.route('**/rezhimy/vybor.js*', r => r.abort()); await q.goto(URL0); await knopka(q); await q.evaluate(() => document.getElementById('igry').click());
  nado(await q.waitForFunction(() => document.querySelector('#igry small').textContent === 'Нет связи' && !document.querySelector('.rz-vybor'), null, { timeout: 15000 }).then(() => true, () => false), 'самопроверка: файла нет — окно не открылось, кнопка говорит «Нет связи»');
  nado(await q.waitForFunction(() => document.querySelector('#igry small').textContent === 'Игры' && !window.__rezhim, null, { timeout: 8000 }).then(() => true, () => false), 'надпись вернулась, главный экран жив'); }
// новый телефон, игрок думает: 8 секунд игры без касаний (время двигаем сами, рисуем каждый 12-й кадр), подсказка-палец не роняет кадр
const IGRY = (await (await fetch(new URL('rezhimy/spisok.json', URL0))).json()).rezhimy.map(r => r.k); let stoyat = 0;
{ const c3 = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'ru-RU', serviceWorkers: 'block' }); await Promise.all(IGRY.map(async k => { const q = await c3.newPage(); await q.goto(new URL('rezhimy/?seed=5&r=' + k, URL0).href); await q.waitForFunction(() => window.rz, null, { timeout: 60000 });
  const o = await q.evaluate(() => { const r = window.rz, e = []; r.stop(); let risoval = 0; const V = r.V, f = V.kadr; V.kadr = (...a) => { risoval++; if (risoval % 12 === 0) f.apply(V, a); }; for (let i = 0; i < 480; i++) try { r.takt(1 / 60); } catch (x) { e.push(x.message); } return { risoval, e: e.length, t: e[0] }; });
  if (o.e === 0 && o.risoval === 480) stoyat++; nado(o.e === 0 && o.risoval === 480, `«${k}»: 8 с без касаний, кадров ${o.risoval} из 480, ошибок ${o.e}${o.t ? ' — ' + o.t : ''}`); await q.close(); })); }
// «Бросок»: щит пробит — время не замирает (Роман 23.12: «Бросок лагает»; до починки каждое пробитие тормозило бой на четверть секунды)
{ const q = await b.newPage(); await q.goto(new URL('rezhimy/?seed=5&r=brosok', URL0).href); await q.waitForFunction(() => window.rz, null, { timeout: 60000 }); const d = await q.evaluate(() => { const r = window.rz, S = r.S; r.stop(); for (let i = 0; i < 60; i++) r.takt(1 / 60); const h = S.pl[1]; for (let i = 0; i < 4; i++) S.sob.push({ tip: 'udar', id: 1, x: h.x, y: h.y, vlad: 1, vx: 0, vy: 1, ves: 1 }); r.takt(1 / 60); const t = S.t; for (let i = 0; i < 12; i++) r.takt(1 / 60); return { d: S.t - t, razb: r.D[1].razb != null }; }); nado(d.razb && Math.abs(d.d - 0.2) < 0.001, `«Бросок»: щит пробит, бой идёт в полную скорость (${d.d.toFixed(3)} из 0.200 с)`); await q.close(); }
await b.close(); console.log(`ПАСПОРТ: заказано — запас 13 файлов, вход и бой без сети, отказ, покой ${IGRY.length} игр; вышло — запас ${n}, покой ${stoyat}, провалов ${plokho.length}`); console.log('svob_igry_oflajn: ' + (plokho.length ? 'ПРОВАЛ' : 'ок')); process.exit(plokho.length ? 1 : 0);
