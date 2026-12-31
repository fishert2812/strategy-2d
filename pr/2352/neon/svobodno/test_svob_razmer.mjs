// test_svob_razmer: окно меняет размер — игра рисует дальше (доска, строка 59; АРИЗ design/neon_svobodno/ariz_okno_razmer_2212.md). С 24.12 проверяет новое меню «вся сеть» (sv_menyu).
// Часть 1. Окно открылось без размера (0×0, первый миг приложения): ошибок страницы 0; размер пришёл — сеть во весь экран и живая, «Играть» открывает бой.
// Часть 2. Телефон повернули в меню и вернули: лист сети каждый раз размером с окно. То же в бою: лист поля размером с окно, ошибок WebGL 0.
// Часть 3. Чистый телефон (sv_nachalo): окно 0×0, ошибок 0; размер пришёл — темнота во весь экран, касание открывает сеть.
// Кадр меню без размера не должен портить камеру: 24.12 деление 0/0 уводило её в NaN, и сеть оставалась чёрной до перезапуска (сеть живая — два снимка разные).
// Самопроверка: menyu.js и main.js без ответа на смену размера обязаны дать красное, каждый в своей части.
// Запуск: node proby/neon/svobodno/test_svob_razmer.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер; BEZ_SAMO=1 — без самопроверки.
const t00 = Date.now(), URL0 = process.argv[2], pw = await import(process.env.PW).then(m => m.default || m);
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
const LOM = { 'menyu/menyu.js': ["addEventListener('resize', poRazmeru);", ''], 'main.js': ["window.addEventListener('resize', () => { razmer(); ", "window.addEventListener('resize', () => { "] };
const ZAPIS = { neon_blok: { blok: 1, uroven: 2, proigr: 0, vBloke: 0, boss: 0, faza: 0 }, neon_partij: 5, neon_zahodov: 3, neon_prolet: 1, neon_zv_urovni: { '1.1': 2, '1.2': 2 } };
const IGRAT = '.mn:not(.zanyat) .igrat';

async function stranica({ nol, chistyj, slom }) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), osh = [], gl = [], podmen = { n: 0 };
  if (slom) await ctx.route(q => q.pathname.endsWith('/svobodno/' + slom), async r => { const o = await r.fetch(), t = await o.text(), [iz, na] = LOM[slom]; if (!t.includes(iz)) throw new Error(`в ${slom} нет строки «${iz}» — самопроверку надо обновить`); podmen.n++; await r.fulfill({ response: o, body: t.replace(iz, na) }); });
  if (nol) await ctx.addInitScript(() => { window.__nol = true; const nul = (o, k) => { const d = Object.getOwnPropertyDescriptor(o, k); Object.defineProperty(o, k, { configurable: true, get() { return window.__nol ? 0 : d.get.call(this); } }); }; nul(window, 'innerWidth'); nul(window, 'innerHeight'); nul(Element.prototype, 'clientWidth'); nul(Element.prototype, 'clientHeight'); });
  if (!chistyj) await ctx.addInitScript(z => { localStorage.setItem('sv__gotovo', '1'); for (const k in z) if (!localStorage.getItem('sv_' + k)) localStorage.setItem('sv_' + k, JSON.stringify(z[k])); }, ZAPIS);
  const p = await ctx.newPage(); p.on('pageerror', e => osh.push(e.message)); p.on('console', m => { if (/INVALID_(VALUE|OPERATION|ENUM)/.test(m.text())) gl.push(m.text().slice(0, 200)); });
  await ctx.route(q => q.origin !== new URL(URL0).origin, r => r.abort()); /* письма наружу не уходят */
  await p.goto(URL0 + (chistyj ? '' : '?posylka=test&nachalo=0')); /* темноту первого входа игра показывает только на чистом адресе */ return { ctx, p, osh, gl, podmen };
}
const zhdi = (p, f, a, ms = 30000) => p.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false);
const vMenyu = p => zhdi(p, () => window.__menyu && window.__menyu.sost().vidno, null, 60000);
// Лист (сеть меню или поле боя) размером с окно: стороны не меньше окна и той же формы.
const listOk = (p, q = '.mn canvas', ms = 5000) => zhdi(p, q => { const c = document.querySelector(q); return !!c && c.width >= innerWidth && c.height >= innerHeight && Math.abs(c.width / c.height - innerWidth / innerHeight) < 0.01; }, q, ms);
const razmerLista = (p, q = '.mn canvas') => p.evaluate(q => { const c = document.querySelector(q); return c ? c.width + '×' + c.height : 'нет'; }, q);
const dajRazmer = p => p.evaluate(() => { window.__nol = false; dispatchEvent(new Event('resize')); });
const vBoj = async p => { await p.locator(IGRAT).tap({ timeout: 20000 }).catch(() => {}); return zhdi(p, () => !window.__menyu.sost().vidno && window.__neon.S && window.__neon.S.t > 0.5, null, 30000); };
const povorot = async (p, w, h) => { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(1200); };
const perv = osh => osh[0] ? ': ' + osh[0].slice(0, 160) : '';

async function bezRazmera(slom) {
  const { ctx, p, osh, podmen } = await stranica({ nol: true, slom }), est = await vMenyu(p); await p.waitForTimeout(1500); const bez = osh.length; await dajRazmer(p);
  const list = await listOk(p), l = await razmerLista(p); if (slom) { await ctx.close(); return { ok: est && list, podmen: podmen.n, t: `лист сети ${l}` }; }
  await p.waitForSelector(IGRAT, { timeout: 30000 }); const kadr = () => p.screenshot({ clip: { x: 45, y: 150, width: 300, height: 350 } }).then(q => q.toString('base64')), a = await kadr(); await p.waitForTimeout(700); const zhiva = a !== await kadr(), boj = await vBoj(p); await ctx.close();
  return [[!osh.length, `меню, окно 0×0: ошибок страницы ${osh.length} (без размера ${bez})${perv(osh)}`], [est && list && zhiva && boj, `меню, размер пришёл: лист сети ${l}, сеть живая ${zhiva}, «Играть» открыла бой ${boj}`]];
}
async function povoroty(slom) {
  const { ctx, p, osh, gl, podmen } = await stranica({ slom }), est = await vMenyu(p); await p.waitForSelector(IGRAT, { timeout: 30000 }); await p.waitForTimeout(800);
  let bok = true, pryamo = true, l = ''; if (!slom) { await povorot(p, 844, 390); bok = await listOk(p); l = await razmerLista(p); await povorot(p, 390, 844); pryamo = await listOk(p); l += ', потом ' + await razmerLista(p); }
  const boj = await vBoj(p); await p.waitForTimeout(1500); const do_ = gl.length; await povorot(p, 844, 390); const bokB = await listOk(p, '#pole'), lb = await razmerLista(p, '#pole'); await povorot(p, 390, 844); const pryamoB = await listOk(p, '#pole'), n = gl.length - do_; await ctx.close();
  if (slom) return { ok: bokB, podmen: podmen.n, boj, t: `лист поля боком ${lb}` };
  return [[est && bok && pryamo, `телефон повернули в меню и вернули: лист сети ${l}`], [boj && bokB && pryamoB && !n && !osh.length, `телефон повернули в бою и вернули: бой ${boj}, лист поля боком ${lb}, ошибок WebGL ${n}, ошибок страницы ${osh.length}${perv(osh)}${gl[do_] ? ': ' + gl[do_].slice(0, 160) : ''}`]];
}
async function chistyj() {
  const { ctx, p, osh } = await stranica({ nol: true, chistyj: true }), est = await zhdi(p, () => window.__menyu && window.__menyu.M.rozhdenie === -1, null, 60000); await p.waitForTimeout(1500); const bez = osh.length; await dajRazmer(p);
  const list = await listOk(p), l = await razmerLista(p); await p.touchscreen.tap(195, 300); const vzryv = await p.waitForSelector(IGRAT, { timeout: 30000 }).then(() => true, () => false); await ctx.close();
  return [[est && !osh.length, `чистый телефон, темнота открыта ${est}, окно 0×0: ошибок страницы ${osh.length} (без размера ${bez})${perv(osh)}`], [list && vzryv, `чистый телефон, размер пришёл: темнота на листе ${l}, касание открыло сеть ${vzryv}`]];
}

let provalov = 0, proverok = 0; const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) provalov++; };
for (const chast of [bezRazmera, povoroty, chistyj]) for (const [ok, t] of await chast()) { proverok++; nado(ok, t); }
let samo = 'пропущена (BEZ_SAMO)';
if (!process.env.BEZ_SAMO) {
  const m = await bezRazmera('menyu/menyu.js'), f = await povoroty('main.js');
  nado(m.podmen > 0 && !m.ok, `самопроверка: меню не слышит смену размера — ${m.t}, красное ${!m.ok}`);
  nado(f.podmen > 0 && f.boj && !f.ok, `самопроверка: поле боя не слышит смену размера — ${f.t}, красное ${!f.ok}`); samo = m.ok || f.ok ? 'НЕ покраснела' : 'обе поломки красные';
}
if (proverok !== 6) provalov++;
console.log(`ПАСПОРТ: заказано 3 захода (0×0, повороты, чистый телефон), проверок 6; вышло ${proverok}, самопроверка: ${samo}; ${Math.round((Date.now() - t00) / 1000)} с`);
console.log(provalov ? `svob_razmer: ПРОВАЛОВ ${provalov}` : 'svob_razmer: ок');
await b.close(); process.exit(provalov ? 1 : 0);
