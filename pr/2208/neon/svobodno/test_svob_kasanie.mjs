// test_svob_kasanie: меню перерисовалось под пальцем — касание «Играть» не пропало (kasanie.js; АРИЗ design/neon_svobodno/ariz_kasanie_2212.md).
// Сцена 22.12: карта догружается, палец уже на «Играть»; menu() собирает кнопки заново, браузер не шлёт click, бой не начинается.
// Карту держим, пока палец не нажал; отпускаем палец, когда старой кнопки на странице уже нет. Касания — настоящие (CDP), палец держим сами.
// Самопроверка: с пустым kasanie.js та же сцена обязана не начать бой.
// Запуск: node proby/neon/svobodno/test_svob_kasanie.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер.
const URL0 = process.argv[2], t00 = Date.now(), pw = await import(process.env.PW || 'playwright').then(m => m.default || m), b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const R = [], nado = (ok, t) => { R.push(!!ok); console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); };
// Chromium после касания сам ищет кнопку заново и сбоя не показывает, а Safari click теряет. Как Safari, здесь ведёт себя мышь: сцены с потерей идут мышью, сцена касанием ловит двойное нажатие.
// mysh: нажать мышью; smena: перерисовать меню под пальцем; sdvig: увести палец перед отпусканием (вниз: на новом доме палец вверх от своего мира и есть «Играть»); pusto: без починки
async function scena({ smena = true, sdvig = 0, pusto = false, mysh = false } = {}) { const c = await b.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  let pustit; const derzhat = new Promise(r => { pustit = r; }); if (!smena) pustit();
  await c.route(/svobodno\/galaktika\.json/, async r => { await derzhat; await r.continue(); });
  if (pusto) await c.route(/svobodno\/kasanie\.js/, r => r.fulfill({ contentType: 'text/javascript', body: 'export function berechKasanie() {}' }));
  await p.goto(URL0 + '?posylka=test'); await p.waitForFunction(s => window.__neon && document.querySelector('#menu.on [data-m="dalshe"]') && !document.querySelector('#zagruzka') && (s || window.__neon.gk), smena, { timeout: 40000 }); await p.waitForTimeout(500);
  const k = await p.evaluate(() => { const e = window.__b0 = document.querySelector('#menu.on [data-m="dalshe"]'), r = e.getBoundingClientRect(); window.__kl = 0; document.querySelector('#menu').addEventListener('click', e => { if (e.target.closest('[data-m="dalshe"]')) window.__kl++; }, true); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const cdp = await c.newCDPSession(p), palec = (type, t) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: t }); if (mysh) { await p.mouse.move(k.x, k.y); await p.mouse.down(); } else await palec('touchStart', [k]); pustit();
  const smenilas = smena ? await p.waitForFunction(() => !window.__b0.isConnected && document.querySelector('#menu.on [data-m="dalshe"]'), null, { timeout: 20000 }).then(() => true, () => false) : false;
  if (mysh) { if (sdvig) await p.mouse.move(k.x, k.y - sdvig); await p.mouse.up(); } else { if (sdvig) await palec('touchMove', [{ x: k.x, y: k.y - sdvig }]); await palec('touchEnd', []); }
  const boj = await p.waitForFunction(() => !document.querySelector('#menu.on') && window.__neon.S.t > 0.3 && !window.__neon.S.itog, null, { timeout: 6000 }).then(() => true, () => false); await p.waitForTimeout(300);
  const kl = await p.evaluate(() => window.__kl), vt = boj || sdvig ? null : await p.touchscreen.tap(k.x, k.y).then(() => p.waitForFunction(() => !document.querySelector('#menu.on') && window.__neon.S.t > 0.3, null, { timeout: 6000 })).then(() => true, () => false); await c.close(); return { smenilas, boj, kl, vt, osh }; }
const [m, a, o, s, n] = await Promise.all([scena({ mysh: true }), scena(), scena({ smena: false }), scena({ sdvig: -60, mysh: true }), scena({ pusto: true, mysh: true })]), v = r => `кнопка сменилась ${r.smenilas}, нажатий ${r.kl}, бой ${r.boj}${r.osh.length ? ', ошибки: ' + r.osh.join(' | ') : ''}`;
nado(m.smenilas && m.boj && m.kl === 1 && !m.osh.length, 'меню перерисовалось, браузер click не прислал — бой начался, нажатие одно: ' + v(m));
nado(a.smenilas && a.boj && a.kl === 1 && !a.osh.length, 'меню перерисовалось под касанием, браузер click прислал — бой начался, нажатие одно: ' + v(a));
nado(!o.smenilas && o.boj && o.kl === 1 && !o.osh.length, 'обычное касание — нажатие одно, как раньше: ' + v(o));
nado(s.smenilas && !s.boj && s.kl === 0, 'палец увели на 60 точек — боя нет: ' + v(s));
nado(n.smenilas && !n.boj && n.vt, `самопроверка: без починки касание пропадает (второе касание бой начинает: ${n.vt}): ` + v(n));
await b.close(); console.log(`ПАСПОРТ: заказано сцен 5, вышло ${R.length}; ${((Date.now() - t00) / 1000).toFixed(0)} с`); const bad = R.filter(x => !x).length; console.log(bad ? 'svob_kasanie: ПРОВАЛОВ ' + bad : 'svob_kasanie: ок'); process.exit(bad || R.length < 5 ? 1 : 0);
