// test_zapis: записанные звуки вместо синтеза (neon.json → zapis). Когда Роман выберет звуки на странице /neon/zvuki/, номера ложатся
// в zapis, и игра играет эти файлы. Окно iPhone 390×844, узел 4, робот тянет пальцем 20 с: с заполненным zapis грузятся и играют
// файлы zvuki/<событие>_<номер>.mp3 (захват, отряд); с пустым zapis не грузится ни один файл — звучит синтез, как было (самопроверка).
// Сторож вибрации приложения (otklik.js): с поддельным window.Capacitor.Plugins.Haptics захват планеты зовёт impact; во второй партии
// «Дрожь экрана» выключена — impact не зовётся ни разу (самопроверка: сторож видит разницу).
// Запуск: node proby/neon/test_zapis.mjs <адрес /neon/>; PW — путь к playwright.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = (process.argv[2] || 'http://127.0.0.1:8765/neon/') + '?skorost=2&seed=5';
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const VSE = { zahvat: 2, poterya: 1, otryad: 1, vystrel: 3, sshibka: 1, zvezda: 1, pobeda: 1, porazhenie: 1 };
async function partiya(zapis, bezDrozhi) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), osh = [], fajly = new Set(); p.on('pageerror', e => osh.push(e.message));
  p.on('requestfinished', async r => { const m = r.url().match(/\/zvuki\/(\w+_\d)\.mp3/); if (m) { const o = await r.response(); if (o && o.ok()) fajly.add(m[1]); } });
  await p.addInitScript(() => { if (sessionStorage.getItem('pr')) return; sessionStorage.setItem('pr', 1); localStorage.setItem('neon_lestnica', JSON.stringify({ stupen: 4, podryad: 0, shchit: false, rekord: 4 })); });
  await p.addInitScript(bez => { window.__udary = []; window.Capacitor = { Plugins: { Haptics: { impact: o => { window.__udary.push(o && o.style); return Promise.resolve(); } } } }; if (bez) localStorage.setItem('neon_bez_drozhi', 'true'); }, !!bezDrozhi);
  await p.goto(URL0); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 60000 }).catch(async e => { // игра не открылась: печатаем причину, а не один «Timeout»
    console.log('  игра не открылась за 60 с. Ошибки страницы: ' + (osh.join(' | ') || 'нет') + '. Браузер: ' + await p.evaluate(() => navigator.userAgent + '; WebGL2 ' + !!document.createElement('canvas').getContext('webgl2') + '; WebGL ' + !!document.createElement('canvas').getContext('webgl')).catch(x => x.message)); throw e; });
  await p.evaluate(z => { const N = window.__neon; for (const o of [N.D, N.P]) o.zapis = { ...z }; }, zapis);
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(300); await p.evaluate(z => { window.__neon.P.zapis = { ...z }; }, zapis);
  const t0 = Date.now();
  while (Date.now() - t0 < 20000) {
    const r = await p.evaluate(() => { const { S, vPx } = window.__neon; if (S.itog) return null; const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 3); if (!moi.length) return {};
      const c = S.doma.filter(d => d.vlad !== 1).map(c => ({ c, s: c.n + Math.min(...moi.map(m => Math.hypot(m.x - c.x, m.y - c.y))) * 3 })).sort((a, q) => a.s - q.s)[0]; if (!c) return null;
      const iz = moi.sort((a, q) => q.n - a.n)[0]; return { a: vPx(iz.x, iz.y), b: vPx(c.c.x, c.c.y) }; });
    if (!r) break; if (r.a) { await p.mouse.move(...r.a); await p.mouse.down(); await p.mouse.move(...r.b, { steps: 5 }); await p.mouse.up(); }
    await p.waitForTimeout(400);
  }
  const igralo = await p.evaluate(() => window.__neon.zapisIgralo()), udary = await p.evaluate(() => ({ u: window.__udary, zahv: window.__neon.S.doma.filter(d => d.vlad === 1).length })); await ctx.close();
  return { fajly: [...fajly].sort(), igralo, osh, udary };
}
const a = await partiya(VSE);
nado(a.fajly.includes('zahvat_2') && a.fajly.includes('otryad_1'), `с выбранными звуками грузятся файлы захвата и отряда (${a.fajly.join(', ') || '—'})`);
nado(a.igralo >= 3, `записанные звуки играли (${a.igralo} раз)`);
nado(a.fajly.every(f => VSE[f.split('_')[0]] === +f.split('_')[1]), 'грузятся только выбранные номера');
nado(!a.osh.length, 'ошибок скрипта нет ' + a.osh.join(' | '));
nado(a.udary.u.includes('LIGHT') && a.udary.u.every(x => ['LIGHT', 'MEDIUM', 'HEAVY'].includes(x)), `вибрация приложения: захват планеты зовёт Haptics.impact (ударов ${a.udary.u.length}: ${[...new Set(a.udary.u)].join(', ') || '—'})`);
const s = await partiya({}, true);
nado(s.udary.zahv > 1 && !s.udary.u.length, `самопроверка вибрации: «Дрожь экрана» выключена — планеты взяты (моих ${s.udary.zahv}), ударов нет (${s.udary.u.length})`);
nado(!s.fajly.length && !s.igralo, `самопроверка: пустой выбор — файлы не грузятся, звучит синтез (файлов ${s.fajly.length}, играло ${s.igralo})`);
console.log(`паспорт: заказано 2 партии по 20 с на узле 4 (выбор из 8 звуков и пустой); на деле файлов ${a.fajly.length}, сыграно ${a.igralo}; в самопроверке ${s.fajly.length}; вибрация: ударов ${a.udary.u.length}, без дрожи ${s.udary.u.length}; провалов ${plokho.length}`);
await b.close(); if (plokho.length) { console.log('ПРОВАЛ: ' + plokho.length); process.exit(1); }
