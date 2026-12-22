// test_svob_kasanie: меню перерисовалось под пальцем — касание «Играть» не пропало (kasanie.js; АРИЗ design/neon_svobodno/ariz_kasanie_2212.md).
// Сцена 22.12: карта догружается, палец уже на «Играть»; menu() собирает кнопки заново, браузер не шлёт click, бой не начинается.
// Карту держим, пока палец не нажал; отпускаем палец, когда старой кнопки на странице уже нет. Касания — настоящие (CDP), палец держим сами.
// Самопроверка: с пустым kasanie.js та же сцена обязана не начать бой.
// Запуск: node proby/neon/svobodno/test_svob_kasanie.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер.
const URL0 = process.argv[2], t00 = Date.now(), pw = await import(process.env.PW || 'playwright').then(m => m.default || m), b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const R = [], nado = (ok, t) => { R.push(!!ok); console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); };
// Chromium после касания сам ищет кнопку заново и сбоя не показывает, а Safari click теряет. Как Safari, здесь ведёт себя мышь: сцены с потерей идут мышью, сцена касанием ловит двойное нажатие.
// mysh: нажать мышью; smena: перерисовать меню под пальцем; sdvig: увести палец перед отпусканием (вниз: на новом доме палец вверх от своего мира и есть «Играть»); pusto: без починки
async function scena({ smena = true, sdvig = 0, pusto = false, mysh = false, bezKlika = false, derzhat_ms = 0, stoit_ms = 0, nazad = false } = {}) { const c = await b.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  if (stoit_ms) await p.addInitScript(ms => window.addEventListener('pointerup', () => { const t = performance.now(); while (performance.now() - t < ms); }), stoit_ms); // страница замерла, как только палец отпустили: настоящий click приходит поздно
  if (bezKlika) await p.addInitScript(() => window.addEventListener('click', e => { if (e.isTrusted) { e.stopImmediatePropagation(); e.preventDefault(); } }, true)); // движок click не прислал: никто на странице его не видит
  let pustit; const derzhat = new Promise(r => { pustit = r; }); if (!smena) pustit();
  await c.route(/svobodno\/galaktika\.json/, async r => { await derzhat; await r.continue(); });
  if (pusto) await c.route(/svobodno\/kasanie\.js/, r => r.fulfill({ contentType: 'text/javascript', body: 'export function berechKasanie() {}' }));
  await p.goto(URL0 + '?posylka=test'); await p.waitForFunction(s => window.__neon && document.querySelector('#menu.on [data-m="dalshe"]') && !document.querySelector('#zagruzka') && (s || window.__neon.gk), smena, { timeout: 40000 }); await p.waitForTimeout(500);
  const k = await p.evaluate(() => { const e = window.__b0 = document.querySelector('#menu.on [data-m="dalshe"]'), r = e.getBoundingClientRect(); window.__kl = 0; document.querySelector('#menu').addEventListener('click', e => { if (e.target.closest('[data-m="dalshe"]')) window.__kl++; }, true); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const cdp = await c.newCDPSession(p), palec = (type, t) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: t }); if (mysh) { await p.mouse.move(k.x, k.y); await p.mouse.down(); } else await palec('touchStart', [k]); pustit(); if (derzhat_ms) await p.waitForTimeout(derzhat_ms);
  const smenilas = smena ? await p.waitForFunction(() => !window.__b0.isConnected && document.querySelector('#menu.on [data-m="dalshe"]'), null, { timeout: 20000 }).then(() => true, () => false) : false;
  if (mysh) { if (sdvig) await p.mouse.move(k.x, k.y - sdvig); await p.mouse.up(); } else { if (sdvig) await palec('touchMove', [{ x: k.x, y: k.y - sdvig }]); if (nazad) await palec('touchMove', [k]); await palec('touchEnd', []); }
  const boj = await p.waitForFunction(() => !document.querySelector('#menu.on') && window.__neon.S.t > 0.3 && !window.__neon.S.itog, null, { timeout: 6000 }).then(() => true, () => false); await p.waitForTimeout(300);
  const kl = await p.evaluate(() => window.__kl), vt = boj || sdvig ? null : await p.touchscreen.tap(k.x, k.y).then(() => p.waitForFunction(() => !document.querySelector('#menu.on') && window.__neon.S.t > 0.3, null, { timeout: 6000 })).then(() => true, () => false); await c.close(); return { smenilas, boj, kl, vt, osh }; }
const [bk, bd, bn, bs, bv, bp] = await Promise.all([scena({ smena: false, bezKlika: true }), scena({ smena: false, bezKlika: true, derzhat_ms: 1200 }), scena({ smena: false, bezKlika: true, pusto: true }), scena({ smena: false, bezKlika: true, sdvig: -60 }), scena({ smena: false, bezKlika: true, sdvig: -60, nazad: true }), scena({ smena: false, stoit_ms: 600 })]);
const [m, a, o, s, n] = await Promise.all([scena({ mysh: true }), scena(), scena({ smena: false }), scena({ sdvig: -60, mysh: true }), scena({ pusto: true, mysh: true })]), v = r => `кнопка сменилась ${r.smenilas}, нажатий ${r.kl}, бой ${r.boj}${r.osh.length ? ', ошибки: ' + r.osh.join(' | ') : ''}`;
nado(m.smenilas && m.boj && m.kl === 1 && !m.osh.length, 'меню перерисовалось, браузер click не прислал — бой начался, нажатие одно: ' + v(m));
nado(a.smenilas && a.boj && a.kl === 1 && !a.osh.length, 'меню перерисовалось под касанием, браузер click прислал — бой начался, нажатие одно: ' + v(a));
nado(!o.smenilas && o.boj && o.kl === 1 && !o.osh.length, 'обычное касание — нажатие одно, как раньше: ' + v(o));
nado(s.smenilas && !s.boj && s.kl === 0, 'палец увели на 60 точек — боя нет: ' + v(s));
nado(n.smenilas && !n.boj && n.vt, `самопроверка: без починки касание пропадает (второе касание бой начинает: ${n.vt}): ` + v(n));
nado(bk.boj && bk.kl === 1 && !bk.osh.length, 'кнопка на месте, а движок click не прислал — игра нажала сама, один раз: ' + v(bk));
nado(!bd.boj && bd.kl === 0, 'палец держали 1,2 с — это не касание, сами не нажимаем: ' + v(bd));
nado(!bs.boj && bs.kl === 0, 'палец ушёл с кнопки — сами не нажимаем: ' + v(bs));
nado(!bv.boj && bv.kl === 0, 'палец ушёл и вернулся на кнопку — это свайп, сами не нажимаем: ' + v(bv));
nado(bp.boj && bp.kl === 1 && !bp.osh.length, 'страница замерла на 0,6 с после касания, click пришёл поздно — нажатие одно: ' + v(bp));
// Порядок событий, который браузеру не закажешь: настоящий click после нашего нажатия, прокрутка (pointercancel). Поддельное меню, настоящий kasanie.js.
async function podstavka(shagi, M_ = null) { const { berechKasanie } = M_ || await import('./kasanie.js'), okno = { l: {}, addEventListener(t, f) { (this.l[t] ||= []).push(f); } }, st = { sama: 0, dalshe: 0 };
  const knop = { dataset: { m: 'dalshe' }, isConnected: true, disabled: false, l: {}, addEventListener(t, f) { (this.l[t] ||= []).push(f); }, closest() { return this; }, click() { st.sama++; shli('click', { isTrusted: false }); } }, M = { l: {}, addEventListener(t, f) { (this.l[t] ||= []).push(f); }, contains: () => true, classList: { contains: () => true }, ownerDocument: { elementFromPoint: () => knop } };
  const shli = (t, d = {}) => { let stoj = false; const e = { type: t, target: knop, isPrimary: true, isTrusted: true, clientX: 100, clientY: 100, stopImmediatePropagation() { stoj = true; }, preventDefault() {}, ...d }; for (const o of [okno, M]) for (const f of o.l[t] || []) if (!stoj) f(e); if (t === 'click' && !stoj && e.isTrusted) st.dalshe++; };
  berechKasanie(M, okno); for (const s of shagi) if (typeof s === 'number') await new Promise(r => setTimeout(r, s)); else shli(...[].concat(s)); return st; }
const pz = await podstavka(['pointerdown', 'pointerup', 400, 'click']), pr = await podstavka(['pointerdown', 'pointercancel', 'pointerup', 400]), ob = await podstavka(['pointerdown', 'pointerup', 30, 'click', 400]), vt2 = await podstavka(['pointerdown', 'pointerup', 400, 'pointerdown', 'pointerup', 30, 'click', 400]);
nado(pz.sama === 1 && pz.dalshe === 0, `click пришёл после нашего нажатия — погашен: сами ${pz.sama}, click дошёл ${pz.dalshe}`);
nado(pr.sama === 0, `прокрутка (pointercancel) — сами не нажимаем: ${pr.sama}`);
nado(ob.sama === 0 && ob.dalshe === 1, `обычный click через 30 мс — сами не нажимаем: сами ${ob.sama}, click дошёл ${ob.dalshe}`);
nado(vt2.sama === 1 && vt2.dalshe === 1, `второе касание сразу за первым живо: сами ${vt2.sama}, click дошёл ${vt2.dalshe}`);
{ const { readFileSync } = await import('node:fs'), kod = readFileSync(new URL('./kasanie.js', import.meta.url), 'utf8'), bez = kod.replace('performance.now() < gasit', 'false'), M_ = await import('data:text/javascript;base64,' + Buffer.from(bez).toString('base64')), l = await podstavka(['pointerdown', 'pointerup', 400, 'click'], M_); nado(bez !== kod && l.sama + l.dalshe === 2, `самопроверка: без гашения поздний click даёт второе нажатие: сами ${l.sama}, click дошёл ${l.dalshe}`); }
nado(!bn.boj && bn.kl === 0, 'самопроверка: click не пришёл, починки нет — «Играть» молчит: ' + v(bn));
await b.close(); console.log(`ПАСПОРТ: заказано сцен 16, вышло ${R.length}; ${((Date.now() - t00) / 1000).toFixed(0)} с`); const bad = R.filter(x => !x).length; console.log(bad ? 'svob_kasanie: ПРОВАЛОВ ' + bad : 'svob_kasanie: ок'); process.exit(bad || R.length < 16 ? 1 : 0);
