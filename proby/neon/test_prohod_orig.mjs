// test_prohod_mehaniki: роботы-игроки проходят основные механики «Неона» настоящим пальцем по экрану, как Роман и Давид,
// и ловят ошибки чёрным ящиком (otlov.js). Два окна сразу: iPhone 390×844 и Android 412×915.
// iPhone, узел 4 (узлы 1–3 — уроки, там соперник спит): «Играть» → свой захват → сшибка → партия до конца → «Ещё раз» → свернул посреди партии, открыл снова → «Продолжить».
// Android: узел 8 похода (цель «Успей», с узла 5 — Червоточина): прыжок через Червоточину и партия с целью до конца.
// Что механика сработала, робот видит по журналу событий — тому же, что уходит в «Сообщить об ошибке». Любая ошибка скрипта —
// провал, и тест печатает отчёт с телефона. Самопроверка: нарочная ошибка обязана попасть в журнал.
// Запуск: node proby/neon/test_prohod.mjs <адрес /neon/>; PW — путь к playwright, CHROME — свой браузер.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = (process.argv[2] || 'http://127.0.0.1:8765/neon/') + '?skorost=2';
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const okno = async (w, h, zapis, sem = '') => { const ctx = await b.newContext(), p = await ctx.newPage(); await p.setViewportSize({ width: w, height: h }); p.oshibki = [];
  p.on('pageerror', e => p.oshibki.push(e.message)); if (zapis) await p.addInitScript(z => { if (!sessionStorage.getItem('proba')) { sessionStorage.setItem('proba', 1); for (const k in z) localStorage.setItem(k, JSON.stringify(z[k])); } }, zapis);
  await p.goto(URL0 + sem); await p.waitForFunction(() => window.__neon && window.__otlov && document.querySelector('#menu.on'), null, { timeout: 20000 }); return p; };
const zhurnal = p => p.evaluate(() => window.__otlov.spisok().map(e => e[1] + ' ' + e[2]));
const est = async (p, re) => (await zhurnal(p)).some(l => re.test(l));
// ход робота: от самой сильной своей планеты к цели (window.__cel — нарочная цель) или к самой лёгкой ближней чужой
const hod = async p => { const r = await p.evaluate(() => { const { S, vPx } = window.__neon; if (S.itog || document.querySelector('#menu.on')) return null; const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 3); if (!moi.length) return null;
    const ch = S.doma.find(d => d.tip === 'chervo' && d.vlad === 1 && d.n >= 3 && window.__cel != null); if (ch) return { a: vPx(ch.x, ch.y), b: vPx(S.doma[ch.para].x, S.doma[ch.para].y) }; // своя Червоточина — шлём в парную
    const c = S.doma.filter(d => d.vlad !== 1).map(c => ({ c, s: c.n + Math.min(...moi.map(m => Math.hypot(m.x - c.x, m.y - c.y))) * 3 - (window.__cel === c.tip ? 60 : 0) })).sort((a, q) => a.s - q.s)[0]; if (!c) return null;
    const iz = moi.sort((a, q) => q.n - a.n)[0]; return { a: vPx(iz.x, iz.y), b: vPx(c.c.x, c.c.y) }; });
  if (!r) return; await p.mouse.move(...r.a); await p.mouse.down(); await p.mouse.move(...r.b, { steps: 5 }); await p.mouse.up(); };
const igrat = async (p, poka, sek) => { const t0 = Date.now(); while (Date.now() - t0 < sek * 1000) { if (await poka()) return true; await hod(p); await p.waitForTimeout(350); } return poka(); };
const itog = p => p.evaluate(() => !!window.__neon.S.itog && !!document.querySelector('#konec.on, #menu.on')); // итог — экран конца или итог на карте похода
const dalshe = async p => { await p.waitForTimeout(2500); for (const s of ['#konec.on #esche', '#menu.on [data-m="dalshe"]', '#menu.on [data-k="dalshe"]', '#menu.on button.gl']) { const e = p.locator(s).first(); if (await e.isVisible().catch(() => false)) { await e.click({ timeout: 5000 }).catch(() => e.click({ force: true }).catch(() => {})); await p.waitForTimeout(600); if (!await p.evaluate(() => window.__neon.S.itog)) return s; } } return ''; };
const chisto = async (p, kto) => { const n = await p.evaluate(() => window.__otlov.oshibok()); nado(!n && !p.oshibki.length, `${kto}: ошибок скрипта нет` + (n || p.oshibki.length ? ':\n' + await p.evaluate(() => window.__otlov.tekst()) : '')); };

const [A, B] = await Promise.all([okno(390, 844, { neon_lestnica: { stupen: 4, podryad: 0, shchit: false, rekord: 4 } }, '&seed=' + (process.env.SEM || 5)), okno(412, 915, { neon_lestnica: { stupen: 8, podryad: 0, shchit: false, rekord: 8 }, neon_blok: { blok: 4, uroven: 4, proigr: 0, vBloke: 0, boss: 0 } }, '&seed=7')]); // семя в адресе: поле каждой партии своё, как до постоянных полей уровней (Неон 100) — раскладка ищет поле, где робот дотянется до Червоточины
await Promise.all([A, B].map(p => p.click('[data-m="dalshe"]')));

const iphone = (async () => {
  nado(await igrat(A, () => est(A, /^захват .* цвет 1/), 60), 'iPhone: робот захватил планету — «захват» в журнале');
  await igrat(A, async () => await est(A, /^сшибка/) || await itog(A), 240); // сшибка ловится всю партию: раньше окно в 90 с кончалось раньше встречи отрядов
  nado(await est(A, /^сшибка/), 'iPhone: сшибка на дороге');
  nado(await igrat(A, () => itog(A), 240), 'iPhone: партия дошла до конца, экран итога');
  console.log('DIAG2', await A.evaluate(() => window.__neon.S.t.toFixed(1) + ' итог ' + window.__neon.S.itog));
  nado(await est(A, /^конец (победа|поражение)/), 'iPhone: конец партии в журнале');
  const kn = await dalshe(A); if (await A.evaluate(() => !!document.querySelector('#menu.on [data-m="dalshe"]'))) await A.click('#menu [data-m="dalshe"]');
  nado(await A.evaluate(() => !window.__neon.S.itog && window.__neon.S.t < 5), `«Дальше» после итога (${kn || 'кнопки нет'}) — новая партия`);
  await igrat(A, () => A.evaluate(() => window.__neon.S.t > 8), 30); const t0 = await A.evaluate(() => window.__neon.S.t), sem = await A.evaluate(() => window.__neon.S.doma.map(d => d.tip).join());
  await A.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); // свернул игру посреди партии
  await A.reload(); await A.waitForFunction(() => window.__neon && document.querySelector('#menu.on [data-m="dalshe"]'), null, { timeout: 20000 });
  nado(/Продолжить/.test(await A.textContent('#menu [data-m="dalshe"]')), 'открыл игру снова — на главном «Продолжить»'); await A.click('#menu [data-m="dalshe"]');
  const t1 = await A.evaluate(() => window.__neon.S.t), sem1 = await A.evaluate(() => window.__neon.S.doma.map(d => d.tip).join());
  nado(t1 >= t0 - 1 && sem1 === sem && await est(A, /продолжена после выхода/), `«Продолжить» — та же партия с ${t0.toFixed(1)} с (стало ${t1.toFixed(1)} с)`);
  nado(/Прошлый запуск/.test(await A.evaluate(() => window.__otlov.tekst())), 'в отчёте есть прошлый запуск — то, что было до вылета');
  await chisto(A, 'iPhone'); })();

const android = (async () => {
  const kladi = async () => { let ch = false; for (let i = 0; i < 30 && !ch; i++) { ch = await B.evaluate(() => window.__neon.S.doma.some(d => d.tip === 'chervo')); if (!ch) await B.evaluate(() => window.__neon.novaya()); } return ch; }; // Червоточина встаёт с шансом — раскладываем, пока не встанет
  const ch = await kladi(), cel = await B.evaluate(() => window.__neon.P.cel && window.__neon.P.cel.tip);
  nado(ch && cel === 'uspej', `Android: узел 8 — цель «Успей» (${cel}), на поле Червоточина (${ch ? 'есть' : 'нет'})`);
  await B.evaluate(() => { window.__cel = 'chervo'; }); const prygnul = () => est(B, /^прыжок через червоточину .* цвет 1/);
  nado(await igrat(B, async () => await itog(B), 240), 'Android: партия с целью дошла до конца');
  let ok = await prygnul(); for (let i = 0; i < 3 && !ok; i++) { await dalshe(B); await B.evaluate(() => { localStorage.setItem('neon_blok', JSON.stringify({ blok: 4, uroven: 4, proigr: 0, vBloke: 0, boss: 0 })); window.__neon.novaya(); }); await kladi(); await igrat(B, async () => await prygnul() || await itog(B), 150); ok = await prygnul(); } // партия кончилась раньше прыжка — снова узел 8: поле уровня блока постоянное (Неон 100), после победы следующий уровень мог быть без Червоточины, и раскладка её не находила
  nado(ok, 'Android: робот взял Червоточину, искры прыгнули в парную'); await B.evaluate(() => { window.__cel = null; });
  await B.evaluate(() => setTimeout(() => { throw new Error('проба отлова'); })); await B.waitForTimeout(300);
  nado(await est(B, /^ОШИБКА .*проба отлова/) && await B.evaluate(() => window.__otlov.oshibok()) === 1, 'самопроверка: нарочная ошибка попала в журнал');
  await B.evaluate(() => { window.__otlov.oshibok = () => 0; }); B.oshibki = B.oshibki.filter(e => !/проба отлова/.test(e)); await chisto(B, 'Android'); })();

await Promise.all([iphone, android]);
for (const [p, n] of [[A, 'iphone'], [B, 'android']]) await p.screenshot({ path: `out/prohod_${n}.png` }).catch(() => {});
const zh = (await zhurnal(A)).concat(await zhurnal(B));
console.log(`паспорт: заказано — 2 окна, 9 механик; на деле — событий в журналах ${zh.length}, захватов ${zh.filter(l => /^захват/.test(l)).length}, сшибок ${zh.filter(l => /^сшибка/.test(l)).length}, прыжков ${zh.filter(l => /^прыжок/.test(l)).length}, партий ${zh.filter(l => /^партия/.test(l)).length}`);
await b.close();
if (plokho.length) { console.log('test_prohod_mehaniki: ПРОВАЛ — ' + plokho.join('; ')); process.exit(1); }
console.log('test_prohod_mehaniki: ok');
