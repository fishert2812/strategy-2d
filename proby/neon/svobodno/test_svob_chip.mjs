// test_svob_chip: телефон отнял у игры видеочип (АРИЗ design/neon_svobodno/ariz_chip_vernut_1812.md, дополнение 22.12).
// Случай 22.12: проба iPhone, чип потерян, пока three.js ждал журнал шейдера, — ошибка на главном экране. Здесь тот же миг:
// контекст теряем внутри getProgramInfoLog/linkProgram первого шейдера; вернулся он сам или нет — решает сцена.
// Самопроверки: с журналом шейдеров (?test) или с нулевым шейдером ошибка обязана вернуться, если убрать защиту кадра; ошибка при живом чипе обязана быть видна; с пустым chip.js поле обязано остаться погасшим.
// Запуск: node proby/neon/svobodno/test_svob_chip.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер.
const URL0 = process.argv[2], t00 = Date.now(), pw = await import(process.env.PW || 'playwright').then(m => m.default || m), b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const R = [], nado = (ok, t) => { R.push(!!ok); console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); }, ZV = '{"1.1":2}';
// kogda: 'pusk' — потерять на первом шейдере, 'boj' — в идущем бою; vern: через сколько мс чип вернётся сам (0 — никогда); tochki: getImageData падает, как в Safari без чипа
async function scena({ kogda = '', vern = 0, tochki = false, bezChip = false, bezZashchity = false, lozh = false, q = '' } = {}) {
  const c = await b.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage(), osh = []; let zagr = 0; p.on('pageerror', e => osh.push(e.message.slice(0, 100))); p.on('load', () => zagr++);
  await p.addInitScript(({ kogda, vern, tochki, ZV, lozh }) => {
    if (!localStorage.getItem('neon_zv_urovni')) localStorage.setItem('neon_zv_urovni', ZV); localStorage.setItem('sv_neon_opyty', '{"sv_glavnyj":"vkl"}'); const P = WebGL2RenderingContext.prototype, { linkProgram, getShaderInfoLog, getProgramInfoLog } = P; window.__poteri = 0;
    window.__poterya = gl => { if (sessionStorage.getItem('poteryan')) return; sessionStorage.setItem('poteryan', 1); window.__poteri++; const x = gl.getExtension('WEBGL_lose_context'); x.loseContext(); if (vern) setTimeout(() => x.restoreContext(), vern); };
    P.linkProgram = function (g) { linkProgram.call(this, g); if (kogda === 'pusk') window.__poterya(this); };
    if (kogda === 'shejder') { const cs = P.createShader; let n = 0; P.createShader = function (t) { if (++n === 3) window.__poterya(this); return this.isContextLost() ? null : cs.call(this, t); }; } // 23.12: чип потерян, шейдер не создан — null
    if (lozh) { const cs = P.createShader; let n = 0; P.createShader = function (t) { return ++n === 3 ? null : cs.call(this, t); }; } // шейдер не создан, а чип на месте — это настоящая ошибка
    P.getProgramInfoLog = function (g) { return getProgramInfoLog.call(this, g) || ''; }; P.getShaderInfoLog = function (s) { const r = getShaderInfoLog.call(this, s); return this.isContextLost() ? null : r; }; // Safari: на потерянном чипе журнал — null
    if (tochki) CanvasRenderingContext2D.prototype.getImageData = () => { throw new DOMException('The object is in an invalid state.', 'InvalidStateError'); };
  }, { kogda, vern, tochki, ZV, lozh });
  if (bezChip) await c.route(/svobodno\/chip\.js/, r => r.fulfill({ contentType: 'text/javascript', body: 'export function sozdat() {}' }));
  if (bezZashchity) await c.route(/svobodno\/chip\.js/, async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes('  zashchita(GS.renderer);')) throw new Error('защита кадра в chip.js не найдена'); return r.fulfill({ response: o, body: t.replace('  zashchita(GS.renderer);', '') }); });
  const igrat = async () => { await p.waitForFunction(() => window.__neon && document.querySelector('.dv.gv:not([hidden]) [data-k="glav"], .mn:not(.zanyat):not([style*="display: none"]) .gl.igrat') && !document.querySelector('#zagruzka'), null, { timeout: 40000 }); await p.waitForTimeout(3500); /* дольше chip_vernut_ms: перезагрузка, если нужна, уже была */
    await p.waitForSelector('.dv.gv:not([hidden]) [data-k="glav"], .mn:not(.zanyat):not([style*="display: none"]) .gl.igrat', { timeout: 20000 }); await p.evaluate(() => document.querySelector('.dv.gv:not([hidden]) [data-k="glav"], .mn:not(.zanyat):not([style*="display: none"]) .gl.igrat').click()); return p.waitForFunction(() => !document.querySelector('#menu.on, .dv.gv:not([hidden])') && window.__neon.S.t > 0.5, null, { timeout: 40000 } /* три окна разом на машине CI: полсекунды боя идут дольше десяти секунд */).then(() => true, () => false); };
  await p.goto(URL0 + '?posylka=test' + q); let boj = await igrat(), t1 = 0;
  if (kogda === 'boj') { t1 = await p.evaluate(() => { window.__poterya(document.querySelector('#pole').getContext('webgl2')); return window.__neon.S.t; }); await p.waitForTimeout(vern ? vern + 1500 : 4000); if (!vern && !bezChip) boj = boj && await igrat(); }
  const s = await p.evaluate(() => { const c = document.querySelector('#pole'), gl = c.getContext('webgl2'); return { poter: +!!sessionStorage.getItem('poteryan'), pogaslo: gl.isContextLost(), t: window.__neon.S.t, zv: localStorage.getItem('neon_zv_urovni') }; });
  const snimok = () => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => { const c = document.querySelector('#pole'), k = document.createElement('canvas'); k.width = 100; k.height = 217; const g = k.getContext('2d'); try { window.__neon.zarevo && window.__neon.zarevo(); } catch (_) {} g.drawImage(c, 0, 0, 100, 217); k.toBlob(z => r(z ? z.size : 0)); })))); // вес снимка поля: чёрное поле — около 1 КБ, живое — больше 30 КБ
  let tochek = 0, snimkov = 0; for (; snimkov < (s.pogaslo ? 1 : 10) && tochek < 10000; snimkov++) { if (snimkov) await p.waitForTimeout(300); tochek = await snimok(); }
  await c.close(); return { boj, zagr, osh, t1, tochek, snimkov, ...s }; }
const v = r => `бой ${r.boj}, загрузок ${r.zagr}, поле погасло ${r.pogaslo}, такт ${r.t.toFixed(1)} с, звёзды ${r.zv}, снимок ${r.tochek} Б с ${r.snimkov}-го раза${r.osh.length ? ', ошибки: ' + [...new Set(r.osh)].join(' | ') : ''}`, chisto = r => r.boj && !r.osh.length && !r.pogaslo && r.zv === ZV && r.tochek > 10000;
const E = await Promise.all([scena({ kogda: 'shejder', vern: 300 }), scena({ kogda: 'shejder', vern: 300, bezZashchity: true }), scena({ lozh: true })]);
const A = await Promise.all([scena({ kogda: 'pusk', vern: 300 }), scena({ kogda: 'pusk' }), scena({ kogda: 'boj', vern: 300 })]), B = await Promise.all([scena({ kogda: 'boj' }), scena({ tochki: true })]), C = await Promise.all([scena({ kogda: 'pusk', vern: 300, q: '&test=1', bezZashchity: true }), scena({ kogda: 'boj', bezChip: true })]);
nado(chisto(A[0]) && A[0].poter && A[0].zagr === 1, 'чип потерян при запуске и вернулся — без ошибок и без перезагрузки: ' + v(A[0]));
nado(chisto(A[1]) && A[1].poter && A[1].zagr === 2, 'чип потерян при запуске и не вернулся — одна перезагрузка: ' + v(A[1]));
nado(chisto(A[2]) && A[2].poter && A[2].zagr === 1 && A[2].t > A[2].t1 + 0.5, `чип потерян в бою и вернулся — тот же бой идёт дальше (потеря на ${A[2].t1.toFixed(1)} с): ` + v(A[2]));
nado(chisto(B[0]) && B[0].poter && B[0].zagr === 2, 'чип потерян в бою и не вернулся — одна перезагрузка, новый бой: ' + v(B[0]));
nado(chisto(B[1]), 'Safari не отдал точки листа (InvalidStateError) — карта и бой есть, ошибок нет: ' + v(B[1]));
nado(C[0].osh.some(e => /trim/.test(e)), 'самопроверка: с журналом шейдеров и без защиты кадра ошибка 22.12 возвращается: ' + v(C[0]));
nado(C[1].poter && C[1].pogaslo && C[1].zagr === 1 && C[1].tochek < 10000, 'самопроверка: без chip.js поле остаётся погасшим: ' + v(C[1]));
nado(chisto(E[0]) && E[0].poter && E[0].zagr === 1, 'чип потерян посреди кадра, шейдер не создан (iPhone 23.12) — без ошибок и без перезагрузки: ' + v(E[0]));
nado(E[1].osh.some(e => /shaderSource/.test(e)), 'самопроверка: без защиты кадра ошибка 23.12 возвращается: ' + v(E[1]));
nado(E[2].osh.some(e => /shaderSource/.test(e)), 'самопроверка: шейдер не создан при живом чипе — ошибка видна, не проглочена: ' + v(E[2]));
await b.close(); console.log(`ПАСПОРТ: заказано сцен 10, вышло ${R.length}; ${((Date.now() - t00) / 1000).toFixed(0)} с`); const bad = R.filter(x => !x).length; console.log(bad ? 'svob_chip: ПРОВАЛОВ ' + bad : 'svob_chip: ок'); process.exit(bad || R.length < 10 ? 1 : 0);
