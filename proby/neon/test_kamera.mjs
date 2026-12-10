// К7а (tehdok 6.9, 4.3): камера карты — щипок, протяжка с инерцией, двойное касание, край сети, радиус звёзд (правило 11).
// Пальцы настоящие: события касания через CDP. Запуск: node proby/neon/test_kamera.mjs <адрес /neon/>; PW — путь к playwright.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
let zamerov = 0; const plokho = [], nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const B = { blok: 2, uroven: 2, proigr: 0, vBloke: 0, boss: 0 };
async function igra(okno = { width: 390, height: 844 }) { const c = await b.newContext({ viewport: okno, hasTouch: true, isMobile: true, locale: 'ru-RU' }), p = await c.newPage(); p.err = []; p.on('pageerror', e => p.err.push(e.message));
  await p.addInitScript(z => { if (sessionStorage.getItem('t')) return; sessionStorage.setItem('t', 1); localStorage.setItem('neon_blok', JSON.stringify(z)); }, B);
  await p.goto(URL0 + '?seed=5&test=1'); await p.waitForFunction(() => window.__neon && window.__neon.sozv && window.__neon.sozv.kam && document.querySelector('#menu.on'), null, { timeout: 20000 }); await p.waitForTimeout(700);
  p.cdp = await c.newCDPSession(p); p.kv = await p.evaluate(() => { const r = document.querySelector('.kv.sozv canvas').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }); return p; }
const tach = async (p, type, pts) => { await p.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i })) }); await p.waitForTimeout(16); };
const masht = (p, m) => p.evaluate(m => window.__neon.sozv.kamera({ masht: m }), m), sost = p => p.evaluate(() => window.__neon.sozv.kam());
const mir = (p, x, y) => p.evaluate(([x, y]) => window.__neon.sozv.mir(x, y), [x - p.kv.x, y - p.kv.y]), ekr = async (p, w) => { const q = await p.evaluate(w => window.__neon.sozv.ekran(w.x, w.y), w); return { x: q.x + p.kv.x, y: q.y + p.kv.y }; };

const p = await igra(); const D = await (await fetch(URL0 + 'neon.json')).json(), K = D.sozv.kamera;
console.log('П1: щипок — масштаб вокруг середины двух пальцев');
{ await masht(p, 2); await p.waitForTimeout(200); const w = await mir(p, 200, 400), s0 = await sost(p);
  await tach(p, 'touchStart', [[180, 400], [220, 400]]); for (let i = 1; i <= 12; i++) await tach(p, 'touchMove', [[180 - 5 * i, 400], [220 + 5 * i, 400]]); await tach(p, 'touchEnd', []); await p.waitForTimeout(500);
  const s1 = await sost(p), q = await ekr(p, w), sdvig = Math.hypot(q.x - 200, q.y - 400);
  nado(Math.abs(s1.masht - 8) <= 0.4 && sdvig <= 12, `пальцы с 40 до 160 pt вокруг (200, 400) при масштабе ${s0.masht}: масштаб ${s1.masht.toFixed(2)} (нужно 8 ± 0,4), точка карты под пальцами сдвинулась на ${sdvig.toFixed(1)} pt (нужно ≤ 12)`);
  const cx = p.kv.x + p.kv.w / 2, cy = p.kv.y + p.kv.h / 2, lozh = Math.hypot((200 - cx) * (s1.masht / s0.masht - 1), (400 - cy) * (s1.masht / s0.masht - 1)); // если бы масштаб шёл вокруг центра окна
  nado(lozh > 12, `[самопроверка] масштаб вокруг центра окна сдвинул бы эту точку на ${lozh.toFixed(0)} pt — замер краснеет`); }
console.log('П2: протяжка — после отпускания карта едет по инерции');
{ let luchshe = null; for (let n = 0; n < 6 && !(luchshe && luchshe.T <= 260 && luchshe.posle >= 40); n++) { await masht(p, 4); await p.waitForTimeout(200); const w = await mir(p, 300, 350);
    const T = await p.evaluate(async () => { const cv = document.querySelector('.kv.sozv canvas'), ev = (t, x) => cv.dispatchEvent(new PointerEvent(t, { pointerId: 7, pointerType: 'touch', clientX: x, clientY: 350, bubbles: true, isPrimary: true })), t0 = performance.now(); ev('pointerdown', 300); for (let i = 1; i <= 10; i++) { await new Promise(ok => setTimeout(ok, 16)); ev('pointermove', 300 - 20 * i); } ev('pointerup', 100); return performance.now() - t0; }); // протяжка идёт в самой странице: скорость пальца не зависит от связи с браузером
    const q0 = await ekr(p, w); await p.waitForTimeout(1500); const q1 = await ekr(p, w), r = { T, pod: 300 - q0.x, posle: q0.x - q1.x }; if (!luchshe || r.T < luchshe.T) luchshe = r; } // на занятой машине жест тянется дольше 0,2 с: берём самый быстрый из шести
  nado(luchshe.pod >= 170 && luchshe.pod <= 245 && luchshe.posle >= 40, `протяжка 200 pt влево за ${(luchshe.T / 1000).toFixed(2)} с: под пальцем карта прошла ${luchshe.pod.toFixed(0)} pt, после отпускания ещё ${luchshe.posle.toFixed(0)} pt (нужно ≥ 40)`); }
console.log('П3: двойное касание — приближение к точке касания');
{ await masht(p, 4); await p.waitForTimeout(200); const w = await mir(p, 100, 300); await p.touchscreen.tap(100, 300); await p.waitForTimeout(90); await p.touchscreen.tap(100, 300); await p.waitForTimeout(700);
  const s = await sost(p), q = await ekr(p, w), sdvig = Math.hypot(q.x - 100, q.y - 300); nado(Math.abs(s.masht - 8) < 0.05 && sdvig <= 12, `двойное касание в (100, 300) при масштабе 4: масштаб ${s.masht.toFixed(2)} (нужно 8), та же точка карты под пальцем ± ${sdvig.toFixed(1)} pt (нужно ≤ 12)`);
  await p.touchscreen.tap(100, 300); await p.waitForTimeout(90); await p.touchscreen.tap(100, 300); await p.waitForTimeout(700); const s2 = await sost(p); nado(Math.abs(s2.masht - 1) < 0.05 && s2.dal, `двойное касание на пределе приближения: масштаб ${s2.masht.toFixed(2)} (нужно 1, вся сеть)`); }
console.log('П4: край сети');
{ const kraya = () => p.evaluate(() => { const a = window.__neon.sozv, R = a.M.rama, p0 = a.ekran(R.x0, R.y0), p1 = a.ekran(R.x1, R.y1), W = a.V.W, H = a.V.Hv; return { l: p0.x, v: p0.y, pr: W - p1.x, n: H - p1.y, shir: p1.x - p0.x, vys: p1.y - p0.y, W, H }; });
  await masht(p, 1); await p.waitForTimeout(200); const k0 = await kraya(); await tach(p, 'touchStart', [[195, 700]]); for (let i = 1; i <= 20; i++) await tach(p, 'touchMove', [[195, 700 - 30 * i]]); await tach(p, 'touchEnd', []); await p.waitForTimeout(1200); const k1 = await kraya();
  nado(Math.abs(k1.v - k0.v) <= K.kraj && k1.v > -K.kraj, `масштаб 1, протяжка 600 pt вверх: сеть ушла на ${Math.abs(k1.v - k0.v).toFixed(0)} pt (нужно ≤ ${K.kraj}), верхний край сети в ${k1.v.toFixed(0)} pt от верха окна`);
  await masht(p, 4); await p.waitForTimeout(200); for (let n = 0; n < 4; n++) { await tach(p, 'touchStart', [[195, 650]]); for (let i = 1; i <= 20; i++) await tach(p, 'touchMove', [[195, 650 - 30 * i]]); await tach(p, 'touchEnd', []); await p.waitForTimeout(250); } await p.waitForTimeout(1500); const k4 = await kraya();
  nado(k4.vys > k4.H && k4.n <= Math.max(K.kraj, K.kraj_dolya * Math.min(k4.W, k4.H)) + 1 && k4.n > 0, `масштаб 4, четыре протяжки вверх: нижний край сети в ${k4.n.toFixed(0)} pt от низа окна (нужно ≤ ${K.kraj}, мягкая зона вернула карту)`); }
console.log('П6: соседние звёзды одной ветви не слипаются (правило 11)');
for (const m of [1, 4, 8]) { await masht(p, m); await p.waitForTimeout(150); const z = await p.evaluate(() => window.__neon.sozv.zazory()); nado(z >= 0, `масштаб ${m}: между краями соседних звёзд одной ветви не меньше ${z.toFixed(1)} pt (нужно ≥ 0)`); }
console.log('Кнопка масштаба и вид');
{ await masht(p, 4); await p.waitForTimeout(200); const t0 = await p.evaluate(() => document.querySelector('#menu .obzk').textContent.trim()); await p.click('#menu [data-m="obzor"]'); await p.waitForTimeout(600); const s1 = await sost(p), t1 = await p.evaluate(() => ({ t: document.querySelector('#menu .obzk').textContent.trim(), obz: !!document.querySelector('#doroga.obzor'), plus: [...document.querySelectorAll('#menu button')].some(e => /^[+−-]$/.test(e.textContent.trim())) }));
  await p.click('#menu [data-m="obzor"]'); await p.waitForTimeout(600); const s2 = await sost(p), tk = await p.evaluate(() => { const a = window.__neon.sozv, q = a.gde(a.S.tek); return { y: q.y / a.V.Hv, x: q.x / a.V.W }; });
  nado(t0 === 'Вся сеть' && Math.abs(s1.masht - 1) < 0.01 && t1.t === 'Мой сектор' && t1.obz && !t1.plus, `«Вся сеть» ставит масштаб 1 перелётом (вышло ${s1.masht.toFixed(2)}), кнопка зовёт «${t1.t}», кнопок «+» и «−» нет`);
  nado(Math.abs(s2.masht - (K.dom || K.start)) < 0.01 && Math.abs(tk.x - 0.5) < 0.2 && tk.y > 0.3 && tk.y < 0.9, `«Мой сектор» возвращает к своей точке на масштаб ${K.start} (вышло ${s2.masht.toFixed(2)}, точка на ${(tk.y * 100).toFixed(0)} % высоты окна)`); }
nado(!p.err.length, 'ошибок скрипта нет ' + p.err.join('; '));
await p.context().close(); await b.close();
console.log(`ПАСПОРТ test_kamera: заказано — щипок, протяжка, двойное касание, край сети, радиус звёзд на масштабах 1, 4, 8, кнопка масштаба и самопроверка, iPhone 390×844, блок 2 уровень 3; вышло замеров ${zamerov}, провалов ${plokho.length}`);
process.exit(plokho.length || !zamerov ? 1 : 0);
