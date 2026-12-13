// test_veter: закон «Ветер» (сектор «Течения», узлы 13–18) виден на поле. Звёздная пыль тянется полосами туда, куда дует ветер,
// и разворачивается, когда ветер меняется; где ветра нет, пыль остаётся точками. Окно iPhone 390×844.
// Самопроверка: без чисел вида (veter.vid) полос нет — тест обязан это поймать.
// Вторая часть: каждый из 7 законов виден делом с первой секунды, значок закона у полосы сил (с самопроверкой).
// Запуск: node proby/neon/test_veter.mjs <адрес /neon/>; PW — путь к playwright.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/';
const b = await (await import('./rus.mjs')).rus(pw.chromium).launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
const plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
async function okno(uzel, bezVida = false) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  await p.addInitScript(u => { if (!sessionStorage.getItem('pr')) { sessionStorage.setItem('pr', 1); localStorage.setItem('neon_lestnica', JSON.stringify({ stupen: u, podryad: 0, shchit: false, rekord: u })); } }, uzel);
  await p.goto(URL0 + '?seed=3&skorost=3'); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(300);
  if (bezVida) await p.evaluate(() => { const N = window.__neon; for (const o of [N.D, N.P]) if (o.veter) o.veter = { ...o.veter, vid: undefined }; });
  await p.waitForTimeout(2200); return { p, ctx, osh };
}
const pyl = p => p.evaluate(() => { const N = window.__neon, z = N.zvezdy, vid = z.filter(m => m.visible !== false);
  const dl = vid.map(m => m.scale.x / m.scale.y).sort((a, q) => a - q)[vid.length >> 1], kuda = vid.filter(m => Math.cos(m.rotation.z) > 0.5).length / vid.length;
  return { veter: N.P.veter ? N.S.veter : 0, t: window.__neon.S.t, dl, kuda, vv: N.veterVid() }; });
{ const { p, ctx, osh } = await okno(13), a = await pyl(p);
  nado(!!a.veter, `узел 13: ветер дует (S.veter=${a.veter})`);
  nado(a.dl >= 5, `узел 13: пыль тянется полосами — длина к толщине ${a.dl.toFixed(1)} (нужно ≥ 5)`);
  nado(a.veter > 0 ? a.kuda > 0.9 : a.kuda < 0.1, `узел 13: полосы смотрят туда, куда дует ветер (${a.veter > 0 ? 'вправо' : 'влево'}, по ветру ${(100 * (a.veter > 0 ? a.kuda : 1 - a.kuda)).toFixed(0)} %)`);
  await p.waitForFunction(v => Math.sign(window.__neon.S.veter) !== Math.sign(v) && Math.sign(window.__neon.veterVid()) !== Math.sign(v) && Math.abs(window.__neon.veterVid()) > 0.6, a.veter, { timeout: 30000 }).catch(() => {});
  const c = await pyl(p);
  nado(Math.sign(c.veter) === -Math.sign(a.veter) && (c.veter > 0 ? c.kuda > 0.9 : c.kuda < 0.1), `узел 13: ветер сменился на ${c.t.toFixed(0)}-й секунде — пыль развернулась (${c.veter > 0 ? 'вправо' : 'влево'})`);
  nado(!osh.length, 'узел 13: ошибок скрипта нет ' + osh.join(' | ')); await ctx.close(); }
{ const { p, ctx, osh } = await okno(7), a = await pyl(p);
  nado(!a.veter && a.dl < 1.5, `узел 7 (без ветра): пыль — точки (длина к толщине ${a.dl.toFixed(1)})`); nado(!osh.length, 'узел 7: ошибок скрипта нет ' + osh.join(' | ')); await ctx.close(); }
{ const { p, ctx } = await okno(13, true), a = await pyl(p); nado(a.dl < 1.5, `самопроверка: без чисел вида полос нет, тест это видит (длина к толщине ${a.dl.toFixed(1)})`); await ctx.close(); }
// Закон виден делом (neon.json → zakon_vid, галочка zakonvid): в первые секунды партии каждый закон красит небо и пыль в свой цвет,
// а значок закона стоит у полосы сил и не касается Ядер. Самопроверка: без галочки ничего этого нет.
const ZAKONY = ['veter', 'kom', 'kipyatok', 'syurpriz', 'obmen', 'razgon', 'popkorn'];
async function zakonOkno(k, bez) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  if (bez) await p.addInitScript(() => { if (!sessionStorage.getItem('pr')) { sessionStorage.setItem('pr', 1); localStorage.setItem('neon_opyty', JSON.stringify({ zakonvid: 'vykl' })); } });
  await p.goto(URL0 + '?seed=3&zakon=' + k); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(300); if (await p.$('#sop.on')) { await p.waitForTimeout(900); await p.mouse.click(195, 500); }
  await p.waitForFunction(() => window.__neon.S.t > 0.7, null, { timeout: 30000 });
  const z = await p.evaluate(() => { const N = window.__neon, v = N.zakonVid(), e = document.querySelector('.sv.stol'), r = e && e.getBoundingClientRect(), hq = [...document.querySelectorAll('.metka.hq')].map(m => m.getBoundingClientRect());
    const ot = r ? Math.min(...hq.map(h => Math.hypot(h.x + h.width / 2 - r.x - r.width / 2, h.y + h.height / 2 - r.y - r.height / 2))) : 0, pyl = N.zvezdy.filter(m => m.material.color.getHex() !== 0x9aa8ff).length / N.zvezdy.length;
    return { ...v, t: N.S.t, znak: !!r, verh: r ? r.bottom : 999, ot, pyl }; });
  await ctx.close(); return { ...z, osh, vidno: z.k === k && z.akt > 0 && z.nebo > 0 && z.pyl > 0.9, uPolosy: z.znak && z.verh < 70 && z.ot > 90 }; }
let zakonov = 0; for (const k of ZAKONY) { const z = await zakonOkno(k); zakonov++;
  nado(z.vidno, `закон ${k}: на ${z.t.toFixed(1)}-й секунде виден делом — небо в цвете закона ${z.nebo.toFixed(2)}, пыль в цвете закона ${(100 * z.pyl).toFixed(0)} %`);
  nado(z.uPolosy, `закон ${k}: значок закона у полосы сил (низ значка ${z.verh.toFixed(0)} pt), до ближнего Ядра ${z.ot.toFixed(0)} pt (нужно > 90)`); nado(!z.osh.length, `закон ${k}: ошибок скрипта нет ` + z.osh.join(' | ')); }
{ const z = await zakonOkno('veter', true); nado(!z.vidno && !z.uPolosy, `самопроверка: без галочки zakonvid закон делом не виден и значок не у полосы — тест это видит (k «${z.k}», волн ${z.voln})`); }
// Прогноз хода (документ blok_1_zakony_po_triz.md): нить жеста под Ветром лежит по настоящему пути искр, под Снежным комом толстеет к дальней цели.
async function prognozOkno(k, bez) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  if (bez) await p.addInitScript(() => { if (!sessionStorage.getItem('pr')) { sessionStorage.setItem('pr', 1); localStorage.setItem('neon_opyty', JSON.stringify({ zakonvid: 'vykl' })); } });
  await p.goto(URL0 + '?seed=3&zakon=' + k); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(300); if (await p.$('#sop.on')) { await p.waitForTimeout(900); await p.mouse.click(195, 500); }
  await p.waitForFunction(() => window.__neon.S.t > 1.2, null, { timeout: 30000 });
  const D = await p.evaluate(() => window.__neon.S.doma.map(d => ({ id: d.id, v: d.vlad, x: d.x, y: d.y, px: window.__neon.vPx(d.x, d.y) })));
  const sv = D.find(d => d.v === 1), dr = D.filter(d => d.v !== 1).sort((a, c) => Math.hypot(a.x - sv.x, a.y - sv.y) - Math.hypot(c.x - sv.x, c.y - sv.y)), bl = dr[0], dal = dr[dr.length - 1];
  const pr = (c) => p.evaluate(([a, x, y]) => window.__neon.prognoz(a, x, y), [sv.id, c.x, c.y]);
  const prB = await pr(bl), prD = await pr(dal); let put = [];
  if (k === 'veter' && !bez) { await p.mouse.move(sv.px[0], sv.px[1]); await p.mouse.down(); await p.mouse.move(dal.px[0], dal.px[1], { steps: 5 }); await p.mouse.up();
    for (let i = 0; i < 40; i++) { await p.waitForTimeout(90); const w = await p.evaluate(v => window.__neon.S.voiny.filter(w => w.vlad === 1 && w.v === v).map(w => [w.x, w.y]), dal.id); if (!w.length && put.length) break; put.push(...w); } }
  await ctx.close(); return { sv, bl, dal, prB, prD, put, osh }; }
const otLom = (q, L) => { let m = 1e9; for (let i = 1; i < L.length; i++) { const a = L[i - 1], c = L[i], dx = c.x - a.x, dy = c.y - a.y, u = Math.max(0, Math.min(1, ((q[0] - a.x) * dx + (q[1] - a.y) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(q[0] - a.x - dx * u, q[1] - a.y - dy * u)); } return m; };
const mediana = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
{ const z = await prognozOkno('veter'), ot = z.put.map(q => otLom(q, z.prD)), pryamo = z.put.map(q => otLom(q, [z.sv, z.dal])), m = mediana(ot), mp = mediana(pryamo);
  nado(z.prD && z.prD.length > 10 && z.put.length > 20, `прогноз Ветра: нить — ломаная из ${z.prD ? z.prD.length : 0} точек, замеров пути искр ${z.put.length}`);
  nado(m <= 0.3, `прогноз Ветра: искры летят по нити жеста (срединное расхождение ${m.toFixed(2)} клетки, нужно не больше 0,3)`);
  nado(mp > 0.3, `самопроверка: прямая нить при ветре расходится с путём искр (${mp.toFixed(2)} клетки) — тест это видит`); nado(!z.osh.length, 'прогноз Ветра: ошибок скрипта нет ' + z.osh.join(' | ')); }
{ const z = await prognozOkno('kom'), wB = z.prB[z.prB.length - 1].w, wD = z.prD[z.prD.length - 1].w;
  nado(wD / wB >= 1.8, `прогноз Снежного кома: конец нити у дальней цели толще, чем у ближней, в ${(wD / wB).toFixed(2)} раза (нужно не меньше 1,8)`);
  nado(z.prD[1].w < z.prD[z.prD.length - 1].w && z.prD[z.prD.length - 1].b > 0.5, `прогноз Снежного кома: нить толстеет и белеет от планеты к цели (${z.prD[1].w.toFixed(2)} → ${wD.toFixed(2)})`); nado(!z.osh.length, 'прогноз Снежного кома: ошибок скрипта нет ' + z.osh.join(' | ')); }
{ const z = await prognozOkno('veter', true); nado(z.prD === null, 'самопроверка: без галочки zakonvid нить жеста обычная, прогноза нет — тест это видит'); }
// Кипяток: пузыри по нитям сети идут к той планете, куда потом летят искры самострела. Разгон: Ядра бьются пульсом, частота растёт со скоростью времени.
async function zakonStart(k, q = '') { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), osh = []; p.on('pageerror', e => osh.push(e.message));
  await p.goto(URL0 + '?seed=3&zakon=' + k + q); await p.waitForFunction(() => window.__neon && document.querySelector('#menu.on'), null, { timeout: 20000 });
  await p.click('[data-m="dalshe"]'); await p.waitForTimeout(300); if (await p.$('#sop.on')) { await p.waitForTimeout(900); await p.mouse.click(195, 500); }
  await p.waitForFunction(() => window.__neon.S.t > 0.7, null, { timeout: 30000 }); return { ctx, p, osh }; }
{ const { ctx, p, osh } = await zakonStart('kipyatok', '&skorost=3');
  const z = await p.evaluate(() => new Promise(ok => { const N = window.__neon, cel = {}, t0 = performance.now(); let pz = 0; const h = setInterval(() => { const S = N.S;
    for (const u of N.puzSeti()) { cel[u.ot] = u.k; pz++; }
    for (const d of S.doma) if (d.kipT != null && cel[d.id] != null && S.t - d.kipT < 0.6) { const w = S.voiny.filter(w => w.vlad === d.vlad).sort((a, c) => c.id - a.id)[0]; if (w) { clearInterval(h); ok({ pz, ot: d.id, puz: cel[d.id], iskry: w.v, t: S.t }); return; } }
    if (performance.now() - t0 > 60000) { clearInterval(h); ok({ pz, net: 1 }); } }, 40); }));
  nado(z.pz > 3 && !z.net, `Кипяток: по нитям сети идут пузыри (замеров ${z.pz}), самострел случился на ${z.t ? z.t.toFixed(1) : '—'}-й секунде`);
  nado(!z.net && z.puz === z.iskry, `Кипяток: пузыри шли к планете ${z.puz}, искры самострела полетели к планете ${z.iskry} — одна и та же`);
  nado(!z.net && z.puz !== z.ot, `самопроверка: цель пузырей (${z.puz}) не сама кипящая планета (${z.ot}) — сверка целей не пустая`); nado(!osh.length, 'Кипяток: ошибок скрипта нет ' + osh.join(' | ')); await ctx.close(); }
{ const { ctx, p, osh } = await zakonStart('razgon'); const hz = async () => { const f = () => p.evaluate(() => { const z = window.__neon.razgonPuls(); return [performance.now(), z.faza, z.uskor, z.pred]; }); let a = await f(); while (a[3]) { await p.waitForTimeout(300); a = await f(); } await p.waitForTimeout(1500); const c = await f(); return { hz: (c[1] - a[1]) / 6.2832 / ((c[0] - a[0]) / 1000), u: c[2], pred: c[3] || a[2] !== c[2] }; };
  const r = []; for (const u of [1, 1.2, 1.44]) { await p.waitForFunction(v => Math.abs(window.__neon.razgonPuls().uskor - v) < 0.01, u, { timeout: 40000 }); let m = await hz(); if (m.pred) m = await hz(); r.push(m); }
  const k1 = r[1].hz / r[0].hz, k2 = r[2].hz / r[1].hz, puls = await p.evaluate(() => new Promise(ok => { let mx = 0, n = 0; const h = setInterval(() => { mx = Math.max(mx, window.__neon.razgonPuls().puls); if (++n > 40) { clearInterval(h); ok(mx); } }, 30); }));
  nado(puls > 0.04, `Разгон: Ядра бьются пульсом (размах ${(100 * puls).toFixed(0)} % радиуса)`);
  nado(Math.abs(k1 - 1.2) < 0.12 && Math.abs(k2 - 1.2) < 0.12, `Разгон: пульс ${r.map(x => x.hz.toFixed(2)).join(' → ')} ударов в секунду на скоростях ×1, ×1,2, ×1,44: рост в ${k1.toFixed(2)} и ${k2.toFixed(2)} раза (нужно 1,2)`);
  nado(!osh.length, 'Разгон: ошибок скрипта нет ' + osh.join(' | '));
  await p.evaluate(() => { const N = window.__neon; for (const o of [N.D, N.P]) if (o.zakon_vid && o.zakon_vid.razgon) o.zakon_vid.razgon = { ...o.zakon_vid.razgon, puls: 0 }; }); await p.waitForTimeout(300);
  const bez = await p.evaluate(() => new Promise(ok => { let mx = 0, n = 0; const h = setInterval(() => { mx = Math.max(mx, window.__neon.razgonPuls().puls); if (++n > 40) { clearInterval(h); ok(mx); } }, 30); }));
  nado(bez < 0.04, `самопроверка: без числа пульса Ядра не бьются (размах ${(100 * bez).toFixed(0)} %) — тест это видит`); await ctx.close(); }
// Великий обмен: порог виден меткой на полосе сил, отсчёт идёт делом без слов, цель под пальцем показывает будущее число.
async function obmenOkno(bez) { const { ctx, p, osh } = await zakonStart('obmen');
  if (bez) await p.evaluate(() => { const N = window.__neon; for (const o of [N.D, N.P]) if (o.zakon_vid) o.zakon_vid.obmen = { ...o.zakon_vid.obmen, porog: 0 }; });
  await p.waitForTimeout(300); const m0 = await p.evaluate(() => { const N = window.__neon, v = document.querySelector('#verh').getBoundingClientRect(); return { ...N.obmenVid(), gde: [...document.querySelectorAll('#verh .obm')].map(e => (e.getBoundingClientRect().x + 1 - v.x) / v.width), dolya: N.P.obmen.dolya }; });
  await p.evaluate(() => { const S = window.__neon.S; S.botT = 1e9; S.t = Math.max(S.t, window.__neon.P.obmen.ne_ranshe_s + 1); for (const d of S.doma) if (d.vlad === 1) d.n = 60; });
  await p.waitForTimeout(2600); const m1 = await p.evaluate(() => window.__neon.obmenVid());
  await p.waitForFunction(() => window.__neon.S.obOtschet != null, null, { timeout: 15000 }); await p.waitForTimeout(400);
  const D = await p.evaluate(() => window.__neon.S.doma.map(d => ({ id: d.id, v: d.vlad, x: d.x, y: d.y, n: Math.floor(d.n + 1e-6), px: window.__neon.vPx(d.x, d.y) }))), sv = D.find(d => d.v === 1), zerk = q => D.find(d => d !== q && Math.abs(d.x + q.x) < 1e-6 && Math.abs(d.y + q.y) < 1e-6), c = D.find(d => d.v === 0 && zerk(d)) || D.find(d => d.v === 2), zer = zerk(c);
  await p.mouse.move(sv.px[0], sv.px[1]); await p.mouse.down(); await p.mouse.move(c.px[0], c.px[1], { steps: 5 }); await p.waitForTimeout(300);
  const m2 = await p.evaluate(id => { const N = window.__neon, e = N.vid[id].metka, pd = document.querySelector('#podskazka'); return { ...N.obmenVid(), bud: e.dataset.bud, slova: pd.textContent && getComputedStyle(pd).opacity !== '0' ? pd.textContent : '', zerN: 0 }; }, c.id);
  const zn = await p.evaluate(id => Math.floor(window.__neon.S.doma[id].n + 1e-6), zer.id); await p.mouse.move(sv.px[0], sv.px[1], { steps: 2 }); await p.mouse.up(); await ctx.close(); return { m0, m1, m2, zn, osh }; }
{ const z = await obmenOkno();
  nado(z.m0.metok === 2 && Math.abs(z.m0.gde[0] - z.m0.dolya) < 0.02 && Math.abs(z.m0.gde[1] - (1 - z.m0.dolya)) < 0.02, `Обмен: на полосе сил 2 метки порога на долях ${z.m0.gde.map(g => g.toFixed(2)).join(' и ')} (порог правила ${z.m0.dolya})`);
  nado(z.m0.nal === 0 && z.m1.nal > 0.25 && z.m1.nal < 1, `Обмен: сторона держит перевес — метка наливается (${z.m0.nal.toFixed(2)} → ${z.m1.nal.toFixed(2)} за 2,6 с)`);
  nado(z.m2.skoro && !z.m2.slova, `Обмен: отсчёт идёт делом, слов отсчёта на поле нет («${z.m2.slova}»)`);
  nado(z.m2.bud != null && Math.abs(+z.m2.bud - z.zn) <= 1, `Обмен: цель под пальцем показывает будущее число ${z.m2.bud}, у зеркальной планеты сейчас ${z.zn}`); nado(!z.osh.length, 'Обмен: ошибок скрипта нет ' + z.osh.join(' | ')); }
{ const z = await obmenOkno(true); nado(z.m1.nal === 0 && !!z.m2.slova && z.m2.bud == null, `самопроверка: без числа porog метка не наливается, отсчёт словами («${z.m2.slova.slice(0, 14)}…»), будущего числа нет — тест это видит`); }
// Сюрприз: три огонька исходов бегут по ободу подарка, под нитью жеста быстрее. Попкорн: полная крошка больше неполной. Значок закона — кнопка повтора показа.
{ const { ctx, p, osh } = await zakonStart('syurpriz'); const D = await p.evaluate(() => window.__neon.S.doma.map(d => ({ id: d.id, v: d.vlad, dar: d.dar, px: window.__neon.vPx(d.x, d.y) }))), sv = D.find(d => d.v === 1), dar = D.find(d => d.dar);
  const skor = async () => { const f = () => p.evaluate(id => [performance.now(), window.__neon.baraban(id).f], dar.id), a = await f(); await p.waitForTimeout(700); const c = await f(); return (c[1] - a[1]) / ((c[0] - a[0]) / 1000); };
  const v0 = await skor(); await p.mouse.move(sv.px[0], sv.px[1]); await p.mouse.down(); await p.mouse.move(dar.px[0], dar.px[1], { steps: 5 }); await p.waitForTimeout(150); const v1 = await skor(); await p.mouse.up();
  const st = await p.evaluate(id => new Promise(ok => { const N = window.__neon, t0 = performance.now(); N.S.doma[id].n = 0; const h = setInterval(() => { const s = N.baraban(id).stoit; if (s.length || performance.now() - t0 > 20000) { clearInterval(h); ok({ s, dar: N.S.doma[id].dar }); } }, 30); }), dar.id);
  nado(v0 > 1 && v1 / v0 > 2, `Сюрприз: огоньки исходов бегут по ободу подарка (${v0.toFixed(1)} рад/с), под нитью жеста быстрее в ${(v1 / v0).toFixed(1)} раза`);
  nado(st.s.length === 1 && ['plus', 'vzryv', 'kloun'].includes(st.s[0]) && !st.dar, `Сюрприз: при взятии барабан встал на исходе «${st.s[0]}»`); nado(!osh.length, 'Сюрприз: ошибок скрипта нет ' + osh.join(' | ')); await ctx.close(); }
{ const { ctx, p, osh } = await zakonStart('popkorn'); const mer = bez => p.evaluate(bez => { const N = window.__neon, S = N.S; S.botT = 1e9; if (bez) for (const o of [N.D, N.P]) o.zakon_vid.popkorn = { ...o.zakon_vid.popkorn, nadut: 0, drozh: 0 }; const a = S.doma.find(d => d.tip !== 'hq'), pot = N.P.doma[a.tip].potolok, zam = n => new Promise(ok => { a.vlad = 1; a.n = n; setTimeout(() => { a.n = n; let s = 0, k = 0; const h = setInterval(() => { a.n = n; s += N.vid[a.id].obod.scale.x; if (++k >= 8) { clearInterval(h); ok(s / k); } }, 40); }, 250); }); return zam(pot).then(p => zam(2).then(m => p / m)); }, bez);
  const k = await mer(false), k0 = await mer(true); nado(k >= 1.1, `Попкорн: полная крошка больше неполной в ${k.toFixed(2)} раза (нужно не меньше 1,1)`); nado(k0 < 1.07, `самопроверка: без числа nadut полная крошка не больше неполной (${k0.toFixed(2)}) — тест это видит`); nado(!osh.length, 'Попкорн: ошибок скрипта нет ' + osh.join(' | ')); await ctx.close(); }
{ const { ctx, p, osh } = await zakonStart('kom'); await p.waitForFunction(() => window.__neon.zakonVid().pok === 1 && window.__neon.S.t > 3, null, { timeout: 30000 }); const r = await p.evaluate(() => { const e = document.querySelector('.sv.stol.knop'), b = e && e.getBoundingClientRect(), a = e && getComputedStyle(e, '::after'); return b && { x: b.x + b.width / 2, y: b.y + b.height / 2, zona: b.width + 18 }; });
  const t0 = await p.evaluate(() => window.__neon.S.t); if (r) await p.touchscreen ? await p.mouse.click(r.x, r.y) : 0; await p.waitForTimeout(700); const z = await p.evaluate(() => ({ ...window.__neon.zakonVid(), t: window.__neon.S.t, pauza: !!document.querySelector('#menu.on') }));
  nado(!!r && r.zona >= 44, `значок закона — кнопка, зона касания ${r ? r.zona.toFixed(0) : 0} pt (нужно не меньше 44)`); nado(z.povtorov === 1 && z.pok === 1 && z.t > t0 && !z.pauza, `значок закона: касание повторило показ закона (повторов ${z.povtorov}), партия идёт дальше (${t0.toFixed(1)} → ${z.t.toFixed(1)} с)`); nado(!osh.length, 'значок закона: ошибок скрипта нет ' + osh.join(' | ')); await ctx.close(); }
console.log('паспорт: прогноз хода — заказано 10 партий (Ветер, Снежный ком, самопроверка, Кипяток, Разгон, Обмен и его самопроверка, Сюрприз, Попкорн, значок), сыграно 10');
console.log(`паспорт: закон виден — заказано законов ${ZAKONY.length} и самопроверка, сыграно ${zakonov} и 1`);
console.log(`паспорт: заказано 3 партии (узел 13 с ветром, узел 7 без, самопроверка), сыграно 3; провалов ${plokho.length}`);
await b.close(); if (plokho.length) { console.log('ПРОВАЛ: ' + plokho.length); process.exit(1); }
