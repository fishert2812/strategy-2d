// test_chetkost: поле рисуется не чётче ×2 даже на экране ×3 (Роман 05.12: «на телефоне у меня начало опять подрагивать»).
// iPhone даёт плотность ×3: поле со сглаживанием рисовало 2,25 раза больше точек, чем при ×2, а на глаз разницы нет.
// Окно iPhone 390×844 с плотностью 3: холст поля шириной не больше 2 × 390. Паспорт — медиана кадра в облаке (программная видеокарта, только для сравнения).
// Самопроверка: потолок 3 в данных (neon.json → risovanie.chetkost_max) обязан дать красное.
// Запуск: node proby/neon/test_chetkost.mjs <адрес /neon/>; PW — путь к playwright, CHROME — свой браузер.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const plokho = [];
async function zamer(potolok) { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, serviceWorkers: 'block' }), p = await c.newPage(), err = []; p.on('pageerror', e => err.push(e.message));
  if (potolok) await p.route(/neon\.json/, async r => { const res = await r.fetch(), j = await res.json(); j.risovanie.chetkost_max = potolok; await r.fulfill({ response: res, json: j }); });
  await p.goto(URL0); await p.waitForSelector('#menu.on [data-m="dalshe"]', { timeout: 20000 }); await p.click('#menu [data-m="dalshe"]'); await p.waitForTimeout(1200); if (await p.$('#sop.on')) await p.click('#sop');
  const r = await p.evaluate(() => new Promise(res => { const d = []; let t0 = performance.now(), last = t0; const f = t => { d.push(t - last); last = t; if (t - t0 < 4000) requestAnimationFrame(f); else { d.sort((a, b) => a - b); const c = document.getElementById('pole'); res({ w: c.width, h: c.height, css: innerWidth, med: d[d.length >> 1] }); } }; requestAnimationFrame(f); }));
  await c.close(); return { ...r, err }; }
const a = await zamer(0), s = await zamer(3);
const ok = (q, t) => { console.log((q ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!q) plokho.push(t); };
const goden = z => z.w <= 2 * z.css + 1;
ok(goden(a) && !a.err.length, `iPhone ×3: холст поля ${a.w}×${a.h} при ширине экрана ${a.css} — не чётче ×2` + (a.err.length ? '; ошибки: ' + a.err.join('; ') : ''));
ok(!goden(s), `самопроверка: потолок 3 в данных — холст ${s.w}×${s.h}, сторож это видит`);
console.log(`паспорт: заказано 2 окна iPhone 390×844 ×3 (как есть и с потолком 3); на деле холст ${a.w}×${a.h} и ${s.w}×${s.h}; медиана кадра в облаке ${a.med.toFixed(1)} и ${s.med.toFixed(1)} мс; провалов ${plokho.length}`);
await b.close(); if (plokho.length) { console.log('test_chetkost: ПРОВАЛ — ' + plokho.join('; ')); process.exit(1); } console.log('test_chetkost: ok');
