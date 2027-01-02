// test_svob_zalp_poterya: залп с нескольких планет, жест настоящим касанием (АРИЗ design/neon_svobodno/zalp_2312/ariz_zalp_poterya.md).
// 1. Чужая планета вплотную к собранной своей, палец в круге чужой: стреляют обе, перелива в свою нет.
//    Вплотную — зазор меньше запаса под палец (svob.palec_zapas, 0,35 клетки): только там запас своей планеты достаёт в чужую. На поле 7.4 такая пара есть. По правилам 17 декабря (sv_pravila17,
//    поля urovni_17.json) планеты 7.4 разнесены на клетку, а вплотную, даже внахлёст, стояли на 1.4; с 01.01 их раздвинули (Роман: «Поправить все три»), а вплотную планеты могут встать и сами, поэтому 1.4 здесь получает прежние места: сцены идут там. Поле выбирает сама страница: первое из списка, где такая пара есть.
// 2. Первую планету жеста отняли, палец ведут в неё: остальные стреляют в палец, отмены нет.
// 3. Отнятая планета уходит из жеста сразу, а выбранная касанием — из выбора.
// 4. Не сломано: палец на первой планете — отмена, палец чуть за краем собранной своей в пустоте — перелив.
// Самопроверка: main.js с прежним жестом (запас своей планеты достаёт в чужую, потерянная не уходит) обязан дать красное на 1, 2 и 3.
// Запуск: node proby/neon/svobodno/test_svob_zalp_poterya.mjs <адрес /neon/svobodno/>; PW — путь к playwright, CHROME — браузер.
const URL0 = process.argv[2], pw = await import(process.env.PW).then(m => m.default || m), b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox'] });
import { doma, igratNov } from './itog_ruka.mjs'; import { staroe14 } from './test_pom_c_17.mjs';
const POLYA = [[7, 3], [1, 3]], VPLOTNUYU = 0.35, LOM = [['ZL.nad(S.doma, drag.ist, x, y, radius, P.svob.palec_vyhod || 1.05, zp_)', '[...drag.ist].map(id => S.doma[id]).filter(q => Math.hypot(q.x - x, q.y - y) < radius(q) + (q.id === id0_ ? 0 : zp_)).sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0]'],
  ['ZL.poteri(S.doma, g.ist)', 'false'], ['for (const id of [...vybran]) if (S.doma[id].vlad !== 1) vybran.delete(id);', ';']];
async function proba(slomat, nomer = 0) { const ctx = await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), osh = [];
  await ctx.addInitScript(([blok, uroven]) => { for (const [k, v] of [['sv_neon_blok', { blok, uroven, boss: 0 }], ['sv_neon_prolet', 1], ['sv_neon_partij', 60], ['sv_neon_zahodov', 20]]) localStorage.setItem(k, JSON.stringify(v)); }, POLYA[nomer]);
  await ctx.route(/\/urovni_17\.json/, async r => { const o = await r.fetch(); await r.fulfill({ response: o, body: JSON.stringify(staroe14(await o.json())) }); });
  if (slomat) await ctx.route(/\/svobodno\/main\.js/, async r => { const o = await r.fetch(); let t = await o.text(); for (const [a, c] of LOM) { if (!t.includes(a)) throw new Error('в main.js нет строки «' + a.slice(0, 50) + '» — самопроверку надо обновить'); t = t.replace(a, c); } await r.fulfill({ response: o, body: t }); });
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p); p.on('pageerror', e => osh.push(e.message)); await p.goto(URL0 + '?posylka=test&test=1&seed=7');
  if (await doma(p)) await igratNov(p); else { await p.waitForTimeout(600); await p.evaluate(() => document.querySelector('#menu.on [data-m="dalshe"]').click()); }
  await p.waitForFunction(() => window.__neon.S && window.__neon.S.t > 1 && !document.querySelector('#menu.on'), null, { timeout: 20000 });
  const T = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1], id: 1 }] : [] }), kadr = () => p.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => ok()))));
  // палец идёт по точкам; после пути ждём, пока игра увидит последнюю
  const vedi = async t => { for (let i = 1; i < t.length; i++) for (let k = 1; k <= 5; k++) { await T('touchMove', [0, 1].map(j => t[i - 1][j] + (t[i][j] - t[i - 1][j]) * k / 5)); await kadr(); } await kadr(); }, put = async t => { await T('touchStart', t[0]); await vedi(t); };
  // поле боя: a — своя, c — чужая вплотную к ней, o — вторая своя подальше, z — чужая цель; компьютер безоружен
  const pole = () => p.evaluate(() => { const S = window.__neon.S, E = window.__sv.vEkran, D = S.doma.filter(d => d.tip !== 'hq'), L = (q, w) => Math.hypot(q.x - w.x, q.y - w.y), R = n => 0.74 + n * 0.0045; let m = null; S.voiny.length = 0;
    for (const d of S.doma) { d.ochered.length = 0; d.zar = 0; d.vystT = -9; d.plan = null; d.vlad = d.tip === 'hq' ? d.vlad : 2; d.n = d.tip === 'hq' && d.vlad === 1 ? 40 : 1; } for (const a of D) for (const c of D) if (a !== c && (!m || L(a, c) < m.l)) m = { a, c, l: L(a, c) };
    const { a, c, l } = m, o = D.filter(d => d !== a && d !== c).sort((q, w) => L(w, c) - L(q, c))[0]; for (const d of [a, o]) { d.vlad = 1; d.n = 20; } const z = D.filter(d => d.vlad === 2 && d !== c).sort((q, w) => Math.min(L(w, a), L(w, o)) - Math.min(L(q, a), L(q, o)))[0], k = Math.min(R(1) - 0.04, l - R(20) - 0.1) /* палец в чужом круге и вне своего, даже если круги внахлёст */, ux = (a.x - c.x) / l, uy = (a.y - c.y) / l;
    let v = null; for (let i = 0; i < 48 && !v; i++) { const f = i * Math.PI / 24, x = a.x + Math.cos(f) * (R(20) + 0.2), y = a.y + Math.sin(f) * (R(20) + 0.2); if (S.doma.every(d => d === a || Math.hypot(d.x - x, d.y - y) > (d.tip === 'hq' ? 1.7 : 1.3))) v = E(x, y); }
    return { a: a.id, c: c.id, o: o.id, zazor: l - R(20) - R(1), A: E(a.x, a.y), O: E(o.x, o.y), Z: E(z.x, z.y), Q: E(c.x + ux * k, c.y + uy * k), V: v }; });
  if (nomer + 1 < POLYA.length && (await pole()).zazor >= VPLOTNUYU) { await ctx.close(); return proba(slomat, nomer + 1); }
  const zhest = () => p.evaluate(() => { const z = window.__sv.zhest(); return { ist: z ? z.ist : [], vyb: window.__sv.vybran() }; });
  // отрыв и кто выстрелил: [планета, цель перелива или −1]
  const otryv = async () => { await p.evaluate(() => { const S = window.__neon.S; window.__v = {}; window.__sl = setInterval(() => { for (const d of S.doma) if (d.vlad === 1) for (const o of d.ochered) window.__v[d.id] = o.cel; }, 4); }); await T('touchEnd'); await kadr(); await p.waitForTimeout(120); return p.evaluate(() => { clearInterval(window.__sl); return window.__v; }); };
  const otnyat = id => p.evaluate(id => { const d = window.__neon.S.doma[id]; d.vlad = 2; d.n = 1; }, id), R = {};
  { const q = await pole(); await put([q.O, q.A, q.Q]); const v = await otryv(); R.sosed = { ok: q.zazor < VPLOTNUYU && v[q.a] === -1 && v[q.o] === -1, pereliv: q.zazor < VPLOTNUYU && v[q.o] === q.a, t: `бой ${POLYA[nomer][0]}.${POLYA[nomer][1] + 1}, палец в чужой планете ${q.c} (зазор до своей ${q.a} — ${q.zazor.toFixed(2)} клетки): залпы ${JSON.stringify(v)}` }; }
  { const q = await pole(); await put([q.A, q.O, q.Z]); await otnyat(q.a); await kadr(); const g = await zhest(); await vedi([q.Z, q.A]); const v = await otryv(); R.poterya = { ok: v[q.o] === -1, t: `первую планету ${q.a} отняли, палец в неё: залпы ${JSON.stringify(v)}` }; R.ushla = { ok: g.ist.join() === String(q.o), t: `в жесте после потери — планеты ${g.ist}, ждали ${q.o}` }; }
  { const q = await pole(); await T('touchStart', q.A); await kadr(); await T('touchEnd'); await kadr(); const g0 = await zhest(); await otnyat(q.a); await kadr(); const g = await zhest(); R.vybor = { ok: g0.vyb.join() === String(q.a) && !g.vyb.length, t: `выбор касанием ${g0.vyb}, планету отняли — выбор «${g.vyb}»` }; }
  { const q = await pole(); await put([q.A, q.O, q.Z, q.A]); const v = await otryv(); R.otmena = { ok: !Object.keys(v).length, t: `палец вернулся на первую планету: залпы ${JSON.stringify(v)}` }; }
  { const q = await pole(); await put([q.O, q.A, q.V]); const v = await otryv(); R.pereliv = { ok: v[q.o] === q.a && v[q.a] === undefined, t: `палец на 0,2 клетки за краем своей ${q.a}: залпы ${JSON.stringify(v)}` }; }
  R.oshibki = { ok: !osh.length, t: 'ошибок страницы ' + osh.length + ' ' + osh.slice(0, 2) }; await ctx.close(); return R; }
let ploho = 0; const [R, L] = await Promise.all([proba(false), proba(true)]);
for (const k in R) { if (!R[k].ok) ploho++; console.log((R[k].ok ? '  ok  ' : '  ПРОВАЛ  ') + R[k].t); }
for (const k of ['sosed', 'poterya', 'ushla', 'vybor']) { const slepa = L[k].ok || k === 'sosed' && !L[k].pereliv; /* красное обязано прийти от перелива в свою, а не от поля без соседа */ if (slepa) ploho++; console.log((slepa ? '  ПРОВАЛ  самопроверка не краснеет: ' : '  ok  самопроверка: прежний жест краснеет — ') + L[k].t); }
await b.close(); console.log(ploho ? `svob_zalp_poterya: провалов ${ploho}` : 'svob_zalp_poterya: зелёное'); process.exit(ploho ? 1 : 0);
