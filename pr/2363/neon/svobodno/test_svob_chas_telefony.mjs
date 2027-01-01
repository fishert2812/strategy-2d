// test_svob_chas_telefony: починки часового круга 26.12, телефоны и долгая игра (АРИЗ design/vypusk_2612/ariz_chasovoj_krug.md), в настоящем браузере, касаниями.
// Ж2 — шестерёнка на «Играх» в низком окне открывает настройки, а не игру. Ж3 — «Сверхновая» помещается в карточку на 280 точках; text-size-adjust стоит.
// И2 — звуковой движок меню спит в бою. И1 — видеочип отнят и возвращён на итоге: планеты снова на экране.
// Ж1 — «назад» Android: окно закрывается, бой встаёт на паузу, из паузы домой, с главного уходит как обычно.
// Самопроверка: тот же путь на игре с прежними строками (подмена ответа сервера) — каждая проверка обязана дать красное.
// Запуск: PW=<playwright> node test_svob_chas_telefony.mjs <адрес /neon/svobodno/>
import fs from 'node:fs';
const URL0 = process.argv[2], t00 = Date.now();
const pw = await import(process.env.PW).then(m => m.default || m), br = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'] });
const spat = ms => new Promise(r => setTimeout(r, ms)), LEG = new Set(); let plokho = 0, vsego = 0;
const ok = (t, v, q = '') => { vsego++; if (!v) plokho++; console.log(`  ${v ? 'ок ' : 'ПЛОХО'} ${t}${v ? '' : ' — ' + JSON.stringify(q).slice(0, 500)}${process.env.SEK ? ' [' + Math.round((Date.now() - t00) / 1000) + ' с]' : ''}`); };
const PAM = { neon_zahodov: 30, neon_partij: 30, neon_prolet: 1, neon_blok: { blok: 2, uroven: 3, boss: 0 }, neon_zv_urovni: { '1.1': 1, '1.2': 1, '1.3': 1, '1.4': 1, '1.5': 1, '2.1': 1, '2.2': 1, '2.3': 1 } };
// Прежние строки на местах починок
const LOM = [['main.js', "import('./nazad.js?v=' + VER).then(q => { window.__nazad = q.sozdatNazad(); }).catch(() => {});", ''], ['main.js', 'razmerKadr = true; /* чип вернулся', '/* чип вернулся'],
  ['menyu/menyu.css', '.mn .verh{z-index:2}', ''], ['menyu/menyu.css', '@media (max-height:600px)', '@media (max-height:6px)'], ['menyu/menyu.css', 'font-size:min(19px,16cqw)', 'font-size:19px'],
  ['menyu/menyu.js', 'acDo = Math.max(acDo, t + dl); acZhdat();', '']];
const init = () => { window.__zv = []; for (const im of ['AudioContext', 'webkitAudioContext']) { const A = window[im]; if (!A) continue; window[im] = function (...a) { const x = new A(...a); try { x.__kto = new Error().stack; } catch (_) {} window.__zv.push(x); return x; }; window[im].prototype = A.prototype; }
  window.__gl = []; const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { const c = g.call(this, t, ...a); if (c && /webgl/.test(t) && !window.__gl.includes(c)) window.__gl.push(c); return c; }; };
async function telefon(lom) { const c = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }); c.osh = [];
  await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  for (const f of [...new Set(lom.map(q => q[0]))]) await c.route(new RegExp('svobodno/' + f.replace(/[.]/g, '\\.') + '(\\?|$)'), async r => { try { const x = await r.fetch(); let t = await x.text(); for (const [ff, a, b] of lom) if (ff === f && t.includes(a)) { LEG.add(a); t = t.split(a).join(b); } await r.fulfill({ response: x, body: t }); } catch (_) { r.abort().catch(() => {}); } });
  await c.addInitScript(z => { try { if (location.protocol === 'about:' || localStorage.getItem('sv__gotovo')) return; for (const k in z) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); localStorage.setItem('sv__gotovo', '1'); } catch (_) {} }, PAM); await c.addInitScript(init);
  const p = await c.newPage(); p.on('pageerror', e => c.osh.push(e.message.slice(0, 160))); p.cdp = await c.newCDPSession(p);
  await p.goto(new URL('privacy.html', URL0).href); await p.goto(URL0 + '?posylka=net', { waitUntil: 'commit' }); return p; }
const zhdi = (p, f, a = null, ms = 30000) => p.waitForFunction(f, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
const kas = async (p, x, y) => { await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await spat(60); await p.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
const gde = (p, s) => p.evaluate(s => { for (const e of document.querySelectorAll(s)) { const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return { x, y, pod: !!h && (h === e || e.contains(h)) }; } return null; }, s);
const tk = async (p, s, ms = 15000) => { const t0 = Date.now(); for (;;) { const g = await gde(p, s).catch(() => null); if (g && g.pod) { await kas(p, g.x, g.y); return true; } if (Date.now() - t0 > ms) return false; await spat(100); } };
const doma = p => zhdi(p, () => { const m = document.querySelector('.mn'); return !!m && m.classList.contains('gotovo') && !m.classList.contains('zanyat') && !m.classList.contains('fon') && +getComputedStyle(m).opacity > .95 && !document.getElementById('zagruzka') && document.getElementById('menu').className.includes('dom'); }, null, 60000);
const nastr = p => p.evaluate(() => { const e = document.querySelector('.dv.ns'); return !!e && !e.hidden && e.getClientRects().length > 0; });
const vIgre = p => /svobodno\/(\?|$)/.test(p.url());
const nazad = async p => { await p.goBack({ waitUntil: 'commit', timeout: 5000 }).catch(() => {}); await spat(1200); };
// Яркость куска экрана: снимок разбирает сама страница (в узле разбирать PNG нечем)
const yarkost = async (p, clip) => { const b = (await p.screenshot({ clip, type: 'png' })).toString('base64'); return p.evaluate(async b => { const im = new Image(); im.src = 'data:image/png;base64,' + b; await im.decode(); const h = document.createElement('canvas'); h.width = im.width; h.height = im.height; const x = h.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, h.width, h.height).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return s / (d.length / 4 * 3); }, b); };

async function prohod(lom) { const p = await telefon(lom), r = {}; try { if (!await doma(p)) return { net: 'меню не встало' }; await spat(500);
  // Ж2, Ж3: «Игры» в низком и в узком окне
  await tk(p, '.mn .taby [data-t="igry"]'); await spat(800); await p.setViewportSize({ width: 280, height: 653 }); await spat(500);
  r.imya = await p.evaluate(() => [...document.querySelectorAll('.mn .kart')].every(e => { const b = e.querySelector('b'), s = getComputedStyle(e); return b.scrollWidth <= e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) + 1; }));
  await p.setViewportSize({ width: 844, height: 390 }); await spat(700); const sh = await p.evaluate(() => { const q = document.querySelector('.mn .shest').getBoundingClientRect(); return [q.left + 24, q.top + 24]; }); await kas(p, ...sh);
  await zhdi(p, () => window.__rezhim || (e => !!e && !e.hidden)(document.querySelector('.dv.ns')), null, 6000); r.shest = await nastr(p) && !await p.evaluate(() => !!window.__rezhim);
  if (!r.shest) return r; /* открылась игра: дальше идти нечем */ await tk(p, '.ns .nz'); await p.setViewportSize({ width: 390, height: 844 }); await spat(600); await tk(p, '.mn .taby [data-t="pohod"]'); await spat(600);
  // бой → итог; И2: движок меню к этому времени спит; И1: чип отнят и возвращён
  await tk(p, '.mn .igrat'); await zhdi(p, () => window.__neon && window.__neon.S.t > 1.5 && !document.getElementById('menu').classList.contains('on'), null, 40000);
  await p.evaluate(() => { const S = window.__neon.S; S.itog = 1; S.sob.push({ tip: 'konec', kto: 1 }); }); await zhdi(p, () => !!document.querySelector('.dv.it.bere:not([hidden])'), null, 20000); await spat(5500);
  r.zvuk = await p.evaluate(() => window.__zv.filter(a => /\bnota\b/.test(a.__kto || '')).map(a => a.state).join()); const clip = { x: 60, y: 150, width: 270, height: 440 }; r.do_ = await yarkost(p, clip);
  r.otnyato = await p.evaluate(() => { window.__ext = []; for (const c of window.__gl) { if (c.isContextLost()) continue; const e = c.getExtension('WEBGL_lose_context'); if (e) { window.__ext.push(e); e.loseContext(); } } return window.__ext.length; }); await spat(800); r.net = await yarkost(p, clip);
  await p.evaluate(() => window.__ext.forEach(e => { try { e.restoreContext(); } catch (_) {} })); await spat(2500); r.posle = await yarkost(p, clip);
  // Ж1: «назад»
  await nazad(p); r.sItoga = vIgre(p) && await doma(p); if (!r.sItoga) return r; await spat(400);
  await tk(p, '.mn .shest'); await zhdi(p, () => (e => !!e && !e.hidden)(document.querySelector('.dv.ns')), null, 8000); await spat(700); await nazad(p); r.okno = vIgre(p) && !await nastr(p); if (!vIgre(p)) return r;
  await tk(p, '.mn .igrat'); await zhdi(p, () => window.__neon.S.t > 1 && !document.getElementById('menu').classList.contains('on'), null, 40000); await kas(p, 195, 420); await spat(500); await nazad(p);
  r.pauza = vIgre(p) && await p.evaluate(() => (e => !!e && e.getClientRects().length > 0)(document.querySelector('.pzy'))); if (!vIgre(p)) return r;
  await nazad(p); r.domoj = vIgre(p) && await doma(p); await spat(500); r.istoriya = await p.evaluate(() => window.__nazad && window.__nazad.est());
  await nazad(p); r.ushel = !vIgre(p); r.osh = p.context().osh; return r; } finally { await p.context().close(); } }

// Прежняя игра идёт двумя проходами: со сломанными «Играми» дальше шестерёнки не дойти, второй проход — без этой поломки
const [r, s, s2] = await Promise.all([prohod([]), prohod(LOM), prohod(LOM.filter(q => q[0] !== 'menyu/menyu.css'))]);
ok('игра как есть: меню встало, ошибок страницы нет', !r.net || typeof r.net === 'number' ? !(r.osh || []).length : false, r);
ok('Ж2: на боку (844×390) касание шестерёнки на «Играх» открывает настройки, а не игру', r.shest === true, r);
ok('Ж3: на 280 точках имя каждой игры помещается в карточку', r.imya === true, r);
ok('Ж3: index.html закрепляет размер букв (text-size-adjust: 100%)', /text-size-adjust: 100%/.test(fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8')));
ok('И2: в бою звуковой движок меню спит', r.zvuk === 'suspended', r.zvuk);
ok('И1: видеочип отнят и возвращён на итоге — планеты снова на экране', r.otnyato > 0 && r.net < r.do_ * 0.8 && r.posle > r.do_ * 0.9, [r.do_, r.net, r.posle]);
ok('Ж1: «назад» с итога ведёт домой, игра не закрыта', r.sItoga === true, r);
ok('Ж1: «назад» закрывает настройки', r.okno === true, r);
ok('Ж1: «назад» в бою ставит паузу', r.pauza === true, r);
ok('Ж1: «назад» из паузы ведёт домой, записи в истории больше нет', r.domoj === true && r.istoriya === false, r);
ok('Ж1: «назад» с главного уходит с сайта как обычно', r.ushel === true, r);
ok('самопроверка: все прежние строки нашлись в файлах игры', LOM.every(q => LEG.has(q[1])), LOM.filter(q => !LEG.has(q[1])).map(q => q[1]));
ok('самопроверка: без починки Ж2 шестерёнка запускает игру — красное', s.shest === false, s);
ok('самопроверка: без починки Ж3 имя шире карточки — красное', s.imya === false, s);
ok('самопроверка: без сна движка меню он идёт весь бой — красное', s2.zvuk === 'running', s2.zvuk);
ok('самопроверка: без починки И1 планеты после возврата чипа не вернулись — красное', s2.otnyato > 0 && s2.posle < s2.do_ * 0.9, [s2.do_, s2.net, s2.posle]);
ok('самопроверка: без nazad.js «назад» с итога уводит с сайта — красное', s2.sItoga === false, s2);
console.log(`ПАСПОРТ: телефоны и долгая игра, проверок ${vsego}, плохо ${plokho}, ${Math.round((Date.now() - t00) / 1000)} с`);
await br.close(); console.log(plokho ? 'ПРОВАЛ test_svob_chas_telefony' : 'svob_chas_telefony: ок'); process.exit(plokho ? 1 : 0);
