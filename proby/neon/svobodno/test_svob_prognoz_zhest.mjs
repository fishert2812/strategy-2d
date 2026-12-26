// svob_prognoz_zhest: прогноз «N✦ из M» у чужого Ядра в залпе с нескольких планет (бой 1.3, настоящее касание).
// Повод: 24.12 проверка не автора. Жест «правая планета → своё Ядро → левая → чужое Ядро»: луч правой задевает соседа,
// и у чужого Ядра прогноза не было, а при сдвиге пальца стояло ложное «2✦ из 58» (вошло 33). Причина: долю веера каждой
// планеты считали к цели первой планеты жеста, а не к той планете, куда летит она сама (main.js, kDo).
// Требуем: пока палец держится, у чужого Ядра стоит «N✦ из M», и N отличается от вошедшего не больше допуска.
// Самопроверка: тот же жест на прежнем счёте доли (подмена строки main.js на лету) обязан дать красное.
const URL0 = process.argv[2], pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const DOP = 5, /* планета растёт и за время полёта: вошло на 1–3 больше обещанного в миг отпускания; прежняя поломка давала 2 против 31 */ SDVIGI = [[0, 0], [30, 10]], w = ms => new Promise(r => setTimeout(r, ms));
const NOV = 'const kDo = popal && L.dom !== c0 ? Math.round(zalpS(S, P, d) * svDol(drag, d, Ch.tq, w, L.dom, true)) : Ch.kDo;', STAR = 'const kDo = Ch.kDo;';
const HOD = 'export function shag(J, M, NJ, T, S, D, dt) {';
const GAL = ['sv_pravila17', 'sv_yasno_vid', 'sv_znaki', 'sv_glavnyj', 'sv_nachalo'];
let plohih = 0, proverok = 0; const ok = (u, s) => { proverok++; if (!u) { plohih++; console.log('  ПРОВАЛ: ' + s); } };

const zhest = async (...a) => { let r; for (let i = 0; i < 3; i++) { r = await odin(...a); if (!r.esche) break; } return r; };
async function odin(b, dx, dy, staryj) {
  const p = await (await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, locale: 'ru-RU' })).newPage(); const osh = []; p.on('pageerror', e => osh.push(e.message));
  let vstal = 0, podmena = 0, stoit = 0;
  await p.route('**/svobodno/sim.js*', async r => { const x = await r.fetch(); let T = await x.text(); const a = 'prishel(S, D, w, q.dom); }'; vstal = T.split(a).length - 1; T = T.replace(a, '(globalThis.__vosh||(globalThis.__vosh=[])).push([w.vlad,q.dom.id]); ' + a); await r.fulfill({ response: x, body: T }); });
  await p.route(q => q.pathname.endsWith('/svobodno/dirizher.js'), async r => { const x = await r.fetch(); let T = await x.text(); stoit = T.split(HOD).length - 1; T = T.replace(HOD, HOD + ' return;'); await r.fulfill({ response: x, body: T }); }); /* соперник стоит: его ходы отнимают планету жеста и сбивают искры в пути, тогда прогноз меряет не себя */
  await p.route('**/svobodno/neon.json*', async r => { const x = await r.fetch(); let T = await x.text(); if (staryj) T = T.replace('"proba":{', '"proba_net":{'); /* самопроверка меряет прежнюю формулу: проба залпа выключена, иначе число считает сам бой и подмена доли веера ничего не портит */ for (const k of GAL) T = T.replace(new RegExp(`("k":"${k}","gruppa":"[a-z]+",)"vykl":true,`), '$1'); await r.fulfill({ response: x, body: T }); });
  await p.route('**/svobodno/main.js*', async r => { const x = await r.fetch(); let T = await x.text(); podmena = T.split(NOV).length - 1; if (staryj) T = T.replace(NOV, STAR); await r.fulfill({ response: x, body: T }); });
  await p.addInitScript(() => { if (sessionStorage.q) return; sessionStorage.q = 1; localStorage.clear(); const z = { sv__gotovo: '1', sv_neon_zahodov: 30, sv_neon_partij: 30, sv_neon_prolet: 1, sv_neon_blok: { blok: 1, uroven: 2, boss: 0 }, sv_neon_zv_urovni: { '1.1': 1, '1.2': 1 } }; for (const k in z) localStorage.setItem(k, typeof z[k] === 'string' ? z[k] : JSON.stringify(z[k])); });
  await p.goto(URL0 + 'index.html'); await w(5000);
  const dom = () => p.evaluate(() => { const S = __neon.S; S.botT = 1e9; return { t: S.t, d: S.doma.map((d, i) => ({ i, id: d.id, tip: d.tip, v: d.vlad, n: d.n, px: __neon.vPx(d.x, d.y).map(Math.round) })) }; });
  const pole = q => { const niz = q.d.filter(d => d.tip !== 'hq' && d.px[1] > 400); return niz.length >= 2 && niz.some(d => d.v === 1) && Math.max(...niz.map(d => d.px[0])) - Math.min(...niz.map(d => d.px[0])) > 100; };
  let q = null; const idet = ms => p.waitForFunction(() => { const S = window.__neon && __neon.S; return S && !S.itog && S.t > 0.3 && !document.querySelector('#menu.on'); }, null, { timeout: ms, polling: 100 }).then(() => true, () => false); /* бой идёт, а не стоит под меню: поле 1.3 видно и там */ for (let i = 0; i < 4; i++) { const mn = await p.evaluate(() => { const e = document.querySelector('.mn:not(.zanyat):not([style*="display: none"]) .gl.igrat'), r = e && e.getBoundingClientRect(); return r && r.width ? [r.x + r.width / 2, r.y + r.height / 2] : null; }); /* меню «вся сеть»: «Играть» стоит ниже, касаемся её самой */ await p.touchscreen.tap(...(mn || [196, 618])); const boj = await idet(mn ? 12000 : 8000); q = await dom(); if (boj && pole(q)) break; q = null; } /* холодный запуск: первое касание «Играть» может прийти раньше экрана */
  if (!q) { await p.context().close(); return { net: 'бой 1.3 не начался с четырёх касаний «Играть»' }; }
  const Y = q.d.find(d => d.tip === 'hq' && d.v === 1), V = q.d.find(d => d.tip === 'hq' && d.v === 2), niz = q.d.filter(d => d.tip !== 'hq' && d.px[1] > 400);
  const L = niz.filter(d => d.v === 1).sort((a, c) => a.px[0] - c.px[0])[0], R = niz.slice().sort((a, c) => c.px[0] - a.px[0])[0];
  if (!Y || !V || !L || !R || L === R) { await p.context().close(); return { net: 'поле боя 1.3 не то: ' + JSON.stringify(q.d.map(d => [d.tip, d.v, d.px])) }; }
  const C = await p.context().newCDPSession(p), t = (y, a) => C.send('Input.dispatchTouchEvent', { type: y, touchPoints: a ? [{ x: a[0], y: a[1] }] : [] });
  const vesti = async put => { await t('touchStart', put[0]); await w(60); for (let i = 1; i < put.length; i++) { const A = put[i - 1], B = put[i], n = Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / 17); for (let j = 1; j <= n; j++) { await t('touchMove', [A[0] + (B[0] - A[0]) * j / n, A[1] + (B[1] - A[1]) * j / n]); await w(35); } } };
  await vesti([Y.px, R.px]); await w(250); await t('touchEnd'); /* правая планета в начале ничья: берём её выстрелом из своего Ядра */
  /* ждём планету, а не часы: на медленной машине секунда игры идёт дольше. Не взята за 8 с игры — стреляем ещё раз; потолок 60 с на всё */
  for (let i = 0, t0 = (await dom()).t, k = Date.now() + 60000; Date.now() < k; i++) { await w(150); q = await dom(); if (q.d[R.i].v === 1 && q.t >= 12) break; if (q.d[R.i].v !== 1 && q.t > t0 + 8) { t0 = q.t; await vesti([Y.px, R.px]); await w(250); await t('touchEnd'); } }
  if (q.d[R.i].v !== 1) { await p.context().close(); return { net: 'правая планета не взята' }; }
  if (q.d[L.i].v !== 1) { await p.context().close(); return { net: 'соперник взял левую планету раньше жеста', esche: 1 }; } /* жест с чужой планеты другой: поле заново */
  await vesti([R.px, Y.px, L.px, [V.px[0] + dx, V.px[1] + dy]]); await w(1300);
  /* подпись живая: пока палец держится, планеты растут и число растёт с ними. Читаем её в самом касании отпускания, а не заранее: на медленной машине между чтением и отпусканием проходили секунды игры («обещано 31, вошло 35») */
  await p.evaluate(() => addEventListener('touchend', () => { globalThis.__vosh = []; globalThis.__met = [...document.querySelectorAll('.kormetka')].filter(e => getComputedStyle(e).display !== 'none' && +getComputedStyle(e).opacity > 0.05).map(e => e.textContent); }, { capture: true, once: true }));
  await t('touchEnd'); const met = await p.evaluate(() => globalThis.__met || []); const tz = (await dom()).t; for (let k = Date.now() + 60000; Date.now() < k && (await dom()).t < tz + 7.5;) await w(150); /* залп долетел: 7,5 с игры */
  const vosh = await p.evaluate(id => (globalThis.__vosh || []).filter(v => v[0] === 1 && v[1] === id).length, V.id);
  await p.context().close(); const m = met.map(s => s.match(/^(\d+)✦ из (\d+)/)).find(Boolean);
  return { met, obeshano: m ? +m[1] : null, nuzhno: m ? +m[2] : null, vosh, vstal, podmena, stoit, osh };
}

const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
try {
  for (const [dx, dy] of SDVIGI) {
    const r = await zhest(b, dx, dy, false), kto = `палец ${dx},${dy} от центра Ядра`;
    if (r.net) { ok(false, kto + ': ' + r.net); continue; }
    console.log(`  ${kto}: подписи ${JSON.stringify(r.met)}, обещано ${r.obeshano}, вошло ${r.vosh}`);
    ok(r.vstal === 1, 'счётчик вошедших искр не встал в sim.js'); ok(r.stoit === 1, 'ход соперника в dirizher.js не найден: тест устарел'); ok(r.podmena === 1, 'строка счёта доли в main.js не найдена: тест устарел'); ok(!r.osh.length, 'ошибка страницы: ' + r.osh[0]);
    ok(r.obeshano != null, kto + ': у чужого Ядра нет «N✦ из M»'); ok(r.vosh >= 10, kto + ': в чужое Ядро вошло мало искр (' + r.vosh + '), жест не тот');
    if (r.obeshano != null) ok(Math.abs(r.obeshano - r.vosh) <= DOP, `${kto}: обещано ${r.obeshano}, вошло ${r.vosh}, допуск ${DOP}`);
  }
  const s = await zhest(b, 30, 10, true); /* самопроверка: прежний счёт доли обязан соврать или промолчать */
  if (s.net) ok(false, 'самопроверка: ' + s.net); else { console.log(`  самопроверка (прежний счёт): подписи ${JSON.stringify(s.met)}, обещано ${s.obeshano}, вошло ${s.vosh}`); ok(s.vosh >= 10 && (s.obeshano == null || Math.abs(s.obeshano - s.vosh) > DOP), 'самопроверка: прежний счёт доли не дал красного'); }
} finally { await b.close(); }
console.log(`ПАСПОРТ svob_prognoz_zhest: жестов ${SDVIGI.length} и самопроверка, проверок ${proverok}, провалов ${plohih}`);
if (plohih || !proverok) process.exit(1); console.log('ок test_svob_prognoz_zhest');
