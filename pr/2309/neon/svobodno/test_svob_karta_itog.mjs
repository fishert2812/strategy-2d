// test_svob_karta_itog: случайная карта доигрывается до итога, и из него есть ход дальше (АРИЗ design/neon_svobodno/karty_sluchaj_2312/ariz_karty_sluchaj_2312.md).
// 23.12: после конца боя на случайной карте игра застывала навсегда: счёт поражений вне похода искал у карты уровень (urBlk), которого у неё нет.
// 1. Победа и 2. поражение: первый выстрел пальцем, конец боя, итог на экране, ошибок нет, главная кнопка нового итога («Новое поле» или «Ещё раз») ставит поле. 3. Поход не тронут.
// Самопроверка: main.js, где счёт снова берёт уровень без спроса, обязан дать красное.
// Запуск: node test_svob_karta_itog.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер.
const t00 = Date.now(), URL0 = process.argv[2], pw = await import(process.env.PW).then(m => m.default || m), b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const ZAMOK = 'if (mkVne && partiya.urBlk)', BLOK = JSON.stringify({ blok: 5, uroven: 1, boss: 0 });
async function boj(kto, slomat) {
  const ctx = await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), osh = [];
  await ctx.addInitScript(z => { if (localStorage.getItem('sv_neon_blok')) return; localStorage.setItem('sv_neon_blok', z); localStorage.setItem('sv_neon_prolet', '1'); localStorage.setItem('sv_neon_zahodov', '20'); localStorage.setItem('sv_neon_opyty', '{"sv_glavnyj":"vkl"}'); }, BLOK);
  if (slomat) await ctx.route(/\/svobodno\/main\.js/, async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(ZAMOK)) throw new Error('в main.js нет строки schetVne — самопроверку надо обновить'); await r.fulfill({ response: o, body: t.replace(ZAMOK, 'if (mkVne)') }); });
  const p = await ctx.newPage(); p.on('pageerror', e => osh.push(e.message)); const zhdi = (f, ms = 20000) => p.waitForFunction(f, null, { timeout: ms, polling: 50 }).then(() => true, () => false);
  await p.goto(URL0 + '?karty=1&posylka=test'); await p.waitForSelector('#peremeshat.on', { timeout: 40000 }); await p.waitForTimeout(500);
  // первый выстрел пальцем: от своего Ядра к ближайшей чужой планете
  const [A, C] = await p.evaluate(() => { const S = window.__neon.S, a = S.doma.find(d => d.vlad === 1), c = S.doma.filter(d => d.vlad !== 1).sort((x, y) => Math.hypot(x.x - a.x, x.y - a.y) - Math.hypot(y.x - a.x, y.y - a.y))[0]; return [a, c].map(d => window.__sv.vEkran(d.x, d.y)); });
  const cdp = await ctx.newCDPSession(p), T = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1] }] : [] });
  await T('touchStart', A); for (let i = 1; i <= 6; i++) { await T('touchMove', [A[0] + (C[0] - A[0]) * i / 6, A[1] + (C[1] - A[1]) * i / 6]); await p.waitForTimeout(30); } await T('touchEnd');
  const nachat = await zhdi(() => window.__neon.S.poslano > 0 && window.__neon.S.t > 0.5);
  // конец боя тем же событием, каким его объявляет sim.js
  await p.evaluate(k => { const S = window.__neon.S; S.itog = k; S.sob.push({ tip: 'konec', kto: k }); }, kto);
  const itog = await zhdi(() => document.querySelector('.dv.it.bere:not([hidden]) .gl'), slomat ? 6000 : 60000 /* на занятой машине итог приходит за 16–23 с, замер 23.12: 12 из 12 */); let dalshe = false;
  if (itog) { await p.waitForTimeout(1500); const q = await p.evaluate(async () => { /* лист итога въезжает 0,25 с, кнопка едет 56 точек: ждём, пока место не меняется 5 кадров подряд, иначе палец попадает в совет над ней (свои серверы, 23.12) */ const m = () => { const r = document.querySelector('.dv.it.bere:not([hidden]) .gl').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }; let a = m(); for (let n = 0, k = 0; n < 5 && k < 600; k++) { await new Promise(requestAnimationFrame); const b = m(); n = b[0] === a[0] && b[1] === a[1] ? n + 1 : 0; a = b; } return a; }); await p.touchscreen.tap(...q); dalshe = await zhdi(() => !document.querySelector('.dv:not([hidden]), #konec.on, #menu.on') && window.__neon.S && !window.__neon.S.itog, 45000 /* под нагрузкой новая карта встаёт до 5,1 с, 22 из 22; 8 с в CI один раз не хватило */); }
  // провал сам называет причину: что на экране и где время боя
  if (!slomat && !(nachat && itog && dalshe)) console.log('  след', kto === 1 ? 'победа' : 'поражение', await p.evaluate(() => { const o = q => { const e = document.querySelector(q); return e && [e.className, e.textContent.trim().slice(0, 90)]; }, S = window.__neon.S; return JSON.stringify({ ekran: o('.dv:not([hidden])'), konec: o('#konec'), menu: o('#menu'), itog: S && S.itog, t: S && +S.t.toFixed(1), adres: location.search, vidno: document.visibilityState }); }).catch(e => e.message)), await p.screenshot({ path: `out/karta_itog_${kto}.png` }).catch(() => {});
  const r = { nachat, itog, dalshe, blok: await p.evaluate(() => localStorage.getItem('neon_blok')) /* приставку sv_ страница ставит сама */, osh }; await ctx.close(); return r;
}
const R = [], nado = (ok, t) => { R.push(!!ok); console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); }, celo = r => r.nachat && r.itog && r.dalshe && r.blok === BLOK && !r.osh.length, tx = r => `выстрел ${r.nachat}, итог ${r.itog}, дальше ${r.dalshe}, поход цел ${r.blok === BLOK}, ошибок ${r.osh.length}${r.osh.length ? ': ' + r.osh[0].slice(0, 120) : ''}`;
const [p1, p2, lom] = await Promise.all([boj(1), boj(2), boj(1, true)]); await b.close();
nado(celo(p1), 'победа: ' + tx(p1)); nado(celo(p2), 'поражение: ' + tx(p2)); const pojman = !celo(lom) && lom.osh.some(e => /boss/.test(e)); /* красное обязано прийти от сломанного счёта, а не от чужой причины */ nado(pojman, 'самопроверка, старый счёт: ' + (pojman ? 'красное' : 'НЕ поймана') + '; ' + tx(lom));
const pl = R.filter(x => !x).length; console.log(`ПАСПОРТ: заказано боёв 3, вышло ${R.length}, время ${Math.round((Date.now() - t00) / 1000)} с`); console.log(pl ? 'svob_karta_itog: КРАСНОЕ' : 'svob_karta_itog: зелёное'); process.exit(pl ? 1 : 0);
