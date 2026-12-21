// test_svob_nagrev: лёгкая игра — телефон не греется (Роман 17.12: «Почему так телефон нагревается ?», «легкая игра у нас же все просто»).
// Нормы (design/neon_nagrev/ariz_nagrev.md): 1) в бою нет частых таймеров (служебный пульс выключен); 2) на долгой паузе работа ноль:
// поле не рисуется, ни одно мигание не идёт (иначе размытие всего экрана считается заново каждый кадр); 3) поле рисуется не больше чем
// в ×1,5 точек экрана; 4) потолок кадров держит: при потолке 5 поле рисуется 5 раз в секунду, а не 60.
// 5) листы с яркостью 0 в кадр не идут: их не видно, а точки видеочип ими красил (design/neon_nagrev/ariz_pustye.md).
// 6) цветное зарево сторон считает шейдер фона одним проходом: отдельных листов зарева в кадре боя нет, а тот же кадр прежним способом (два листа поверх фона)
// отличается не больше чем на ZAREVO из 255 в любой точке (design/neon_nagrev/ariz_nagrev_2112.md).
// 7) круглые светящиеся листы планет (ореол, зона, обод, кольца) рисуются многоугольником вокруг круга, а не квадратом: пустые углы видеочип не красит; тот же кадр
// квадратами отличается не больше чем на OREOL из 255 в любой точке (разница — округление при наложении картинки, не потерянный свет).
// Самопроверки: галочка oreol_krug false возвращает квадраты, многоугольник теснее картинки (oreol_zapas −30) срезает свет — разница больше порога; галочка zarevo_v_fone false возвращает листы, кадр без зарева отличается больше порога; пульс 4 мс, страница без правила покоя, потолок 0 и выключенное правило пустых листов обязаны дать красное.
// Запуск: node proby/neon/svobodno/test_svob_nagrev.mjs <адрес /neon/svobodno/>; PW — путь к playwright.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/', TAJMEROV = 20, POTOLOK = 3, SEK = 3, ZAREVO = 6, OREOL = 2, OREOL_PL = 0.83;
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] }), plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); }, samo = (krasno, t) => { console.log((krasno ? '  ok  ' : '  ПРОВАЛ  ') + 'самопроверка: ' + t); if (!krasno) plokho.push('самопроверка: ' + t); };
async function zamer({ dobavka = '', podmena = null, dpr = 3 } = {}) { // одна страница: бой SEK секунд, потом пауза до сна поля и ещё SEK секунд
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dpr, serviceWorkers: 'block' /* иначе подмену файлов самопроверок перехватывает sw.js */ }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(String(e)));
  await ctx.addInitScript(() => { const C = window.__c = { to: 0, raf: 0, draw: 0 }, st = window.setTimeout.bind(window), r = window.requestAnimationFrame.bind(window); window.setTimeout = (f, ms, ...a) => { if ((ms | 0) < 50) C.to++; return st(f, ms, ...a); }; window.requestAnimationFrame = f => r(t => { C.raf++; f(t); });
    for (const P of [WebGLRenderingContext, WebGL2RenderingContext]) for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) { const o = P.prototype[k]; P.prototype[k] = function (...a) { C.draw++; return o.apply(this, a); }; } });
  if (podmena) await p.route(podmena.chto, async r => { const o = await r.fetch(), t = await o.text(); if (!t.includes(podmena.iz)) throw new Error('подмена не нашла: ' + podmena.iz); await r.fulfill({ response: o, body: t.split(podmena.iz).join(podmena.na) }); });
  await p.goto(URL0 + '?bot=1&seed=5' + dobavka); await p.waitForFunction(() => window.__neon && window.__neon.S && window.__neon.info && window.__neon.S.t > 0.5, null, { timeout: 30000 });
  const okno = async () => { const a = await p.evaluate(() => ({ ...window.__c, kadr: window.__neon.info.render.frame, t: performance.now() })); await p.waitForTimeout(SEK * 1000); const z = await p.evaluate(() => ({ ...window.__c, kadr: window.__neon.info.render.frame, t: performance.now() })), s = (z.t - a.t) / 1000; return { to: (z.to - a.to) / s, raf: (z.raf - a.raf) / s, draw: (z.draw - a.draw) / s, kadr: (z.kadr - a.kadr) / s }; };
  const boj = await okno(), vid = await p.evaluate(() => { const c = document.getElementById('pole'), g = c.getContext('webgl2') || c.getContext('webgl'); return { pust: window.__neon.pustyh(), sglazh: g.getContextAttributes().antialias, k: c.width / c.clientWidth, t: window.__neon.S.t, planet: window.__neon.S.doma.length, zar: window.__neon.zarevo(), ore: window.__neon.oreol() }; });
  const sv = await p.evaluate(() => { const N = window.__neon, g = document.getElementById('pole').getContext('webgl2') || document.getElementById('pole').getContext('webgl'), W = g.drawingBufferWidth, H = g.drawingBufferHeight; // один и тот же кадр тремя способами подряд, без шага игры между ними
    const snim = r => { N.zarevo(r); const d = new Uint8Array(W * H * 4); g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, d); return d; }, razn = (x, y) => { let mx = 0, sm = 0; for (let i = 0; i < x.length; i++) { const d = Math.abs(x[i] - y[i]); if (d > mx) mx = d; sm += d; } return { max: mx, sred: sm / (x.length * 0.75) }; };
    const A = snim('listy'), B = snim('fon'), C = snim('net'); N.zarevo(''); const sno = r => { N.oreol(r); const d = new Uint8Array(W * H * 4); g.readPixels(0, 0, W, H, g.RGBA, g.UNSIGNED_BYTE, d); return d; }, K = sno('kvadrat'), R = sno('krug'); N.oreol(''); return { fon: razn(A, B), net: razn(A, C), krug: razn(K, R), tochek: W * H }; });
  await p.evaluate(() => document.getElementById('pz').click()); await p.waitForFunction(() => document.body.classList.contains('pokoj'), null, { timeout: 8000 }).catch(() => {});
  const pauza = await okno(), sost = await p.evaluate(() => ({ pokoj: document.body.classList.contains('pokoj'), menu: document.getElementById('menu').className, migaet: document.getAnimations().filter(a => a.playState === 'running').map(a => a.animationName || 'переход') }));
  await ctx.close(); return { boj, pauza, vid, sost, osh, sv }; }
const f = n => n.toFixed(0);

const Z = await zamer();
console.log(`ПАСПОРТ: заказано бой ${SEK} с и пауза ${SEK} с после сна поля, экран 390×844 ×3; на деле планет ${Z.vid.planet}, игровое время ${Z.vid.t.toFixed(1)} с, меню «${Z.sost.menu}»; бой: кадров поля ${f(Z.boj.kadr)}/с, частых таймеров ${f(Z.boj.to)}/с; пауза: вызовов рисования ${f(Z.pauza.draw)}/с, частых таймеров ${f(Z.pauza.to)}/с, миганий ${Z.sost.migaet.length}; чёткость ×${Z.vid.k.toFixed(2)}, сглаживание ${Z.vid.sglazh}`);
nado(!Z.osh.length, 'ошибок скрипта нет' + (Z.osh.length ? ': ' + Z.osh[0] : ''));
nado(Z.vid.t > 1 && Z.boj.kadr > 1, `бой шёл и поле рисовалось (${f(Z.boj.kadr)} кадров/с)`);
nado(Z.boj.to <= TAJMEROV, `в бою частых таймеров ${f(Z.boj.to)}/с — не больше ${TAJMEROV} (процессор спит между кадрами)`);
nado(/pauza/.test(Z.sost.menu) && Z.sost.pokoj, 'на паузе поле уснуло и настал покой (body.pokoj)');
nado(Z.pauza.draw === 0, `на паузе вызовов рисования ${f(Z.pauza.draw)}/с — ноль`);
nado(Z.sost.migaet.length === 0, `на паузе ни одно мигание не идёт (${Z.sost.migaet.join(', ') || 'нет'}): экран не размывается заново каждый кадр`);
nado(Z.pauza.to <= TAJMEROV, `на паузе частых таймеров ${f(Z.pauza.to)}/с — не больше ${TAJMEROV}`);
nado(Z.vid.sglazh === false && Z.vid.k <= 1.51, `поле рисуется в ×${Z.vid.k.toFixed(2)} точек экрана (не больше ×1,5) и без сглаживания видеочипом`);
{ const P = await zamer({ podmena: { chto: /svobodno\/neon\.json/, iz: '"chetkost_max":1.5', na: '"chetkost_max":2' } }); samo(P.vid.k > 1.51, `чёткость 2 — поле в ×${P.vid.k.toFixed(2)} точек, мерка краснеет`); }
{ const P = await zamer({ dobavka: '&kmax=' + POTOLOK, dpr: 1 }); /* потолок меряем на экране ×1: программный видеочип облака на ×3 сам даёт 7 кадров в секунду, и мерке не с чем сравнить */ nado(P.boj.kadr > 1 && P.boj.kadr <= POTOLOK * 2 && P.boj.raf > P.boj.kadr * 1.5, `потолок ${POTOLOK} кадров/с держит: поле рисуется ${P.boj.kadr.toFixed(1)}/с при ${f(P.boj.raf)} кадрах экрана`);
  const N = await zamer({ dobavka: '&kmax=0', dpr: 1 }); samo(N.boj.kadr > P.boj.kadr * 1.6, `без потолка поле рисуется ${f(N.boj.kadr)}/с против ${P.boj.kadr.toFixed(1)}/с — мерка потолка краснеет`); }
nado(Z.vid.pust.n === 0, `листов с яркостью 0 в кадре боя ${Z.vid.pust.n} — ноль (видеочип не красит точки впустую)`);
{ const P = await zamer({ podmena: { chto: /svobodno\/neon\.json/, iz: '"pustye_ne_risovat":true', na: '"pustye_ne_risovat":false' } }); samo(P.vid.pust.n > 0, `правило выключено — в кадре ${P.vid.pust.n} листов с яркостью 0, мерка краснеет`); }
{ const P = await zamer({ dobavka: '&puls=1', podmena: { chto: /svobodno\/neon\.json/, iz: '"puls_ms":0', na: '"puls_ms":4' } }); samo(P.boj.to > TAJMEROV || P.pauza.to > TAJMEROV, `пульс 4 мс — частых таймеров ${f(Math.max(P.boj.to, P.pauza.to))}/с, мерка краснеет`); }
{ const P = await zamer({ podmena: { chto: /svobodno\/(\?|index\.html)/, iz: 'body.pokoj #menu.on', na: 'body.netpokoya #menu.on' } }); samo(P.sost.migaet.length > 0, `страница без правила покоя — на паузе мигает ${P.sost.migaet.join(', ')}, мерка краснеет`); }
nado(Z.vid.zar.listov === 0 && Z.vid.zar.v_fone, `отдельных листов зарева в кадре боя ${Z.vid.zar.listov} — ноль: зарево сторон считает фон одним проходом`);
nado(Z.sv.fon.max <= ZAREVO, `тот же кадр боя прежним способом (листы) и новым (в фоне), ${Z.sv.tochek} точек: наибольшая разница ${Z.sv.fon.max} из 255 (не больше ${ZAREVO}), средняя ${Z.sv.fon.sred.toFixed(2)}`);
samo(Z.sv.net.max > ZAREVO, `кадр без зарева отличается от прежнего на ${Z.sv.net.max} из 255 — мерка разницы краснеет`);
{ const P = await zamer({ podmena: { chto: /svobodno\/neon\.json/, iz: '"zarevo_v_fone":true', na: '"zarevo_v_fone":false' } }); samo(P.vid.zar.listov === 2 && !P.vid.zar.v_fone, `галочка zarevo_v_fone false — в кадре ${P.vid.zar.listov} листа зарева, мерка краснеет`); }
nado(Z.vid.ore.oreolov > 0 && Z.vid.ore.kvadratom === 0 && Z.vid.ore.pl <= OREOL_PL, `ореолы планет в кадре боя: ${Z.vid.ore.oreolov}, квадратом ${Z.vid.ore.kvadratom} — ноль; лист-многоугольник (${Z.vid.ore.uglov} углов) красит ${(Z.vid.ore.pl * 100).toFixed(0)} % квадрата (не больше ${OREOL_PL * 100} %), круглых листов в кадре ${Z.vid.ore.listov}`);
nado(Z.sv.krug.max <= OREOL, `тот же кадр боя квадратами и кругами, ${Z.sv.tochek} точек: наибольшая разница ${Z.sv.krug.max} из 255 (не больше ${OREOL}), средняя ${Z.sv.krug.sred.toFixed(4)}`);
{ const P = await zamer({ podmena: { chto: /svobodno\/neon\.json/, iz: '"oreol_krug":true', na: '"oreol_krug":false' } }); samo(P.vid.ore.oreolov > 0 && P.vid.ore.kvadratom === P.vid.ore.oreolov && P.vid.ore.pl === 1, `галочка oreol_krug false — квадратом ${P.vid.ore.kvadratom} ореолов из ${P.vid.ore.oreolov}, мерка краснеет`); }
{ const P = await zamer({ podmena: { chto: /svobodno\/neon\.json/, iz: '"oreol_zapas":1.5', na: '"oreol_zapas":-30' } }); samo(P.sv.krug.max > OREOL, `многоугольник теснее картинки (срезает свет) — разница ${P.sv.krug.max} из 255, мерка разницы краснеет`); }
await b.close();
console.log(plokho.length ? `ИТОГ: ПРОВАЛ (${plokho.length})` : 'ИТОГ: зелёное'); process.exit(plokho.length ? 1 : 0);
