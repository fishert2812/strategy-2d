// Сторож «Обмен виден» (obmen_viden.js, neon.json → zakon_vid.obmen.viden, design/neon_svobodno/ariz_obmen_viden_2212.md).
// Проверяющий 22.12: «Обмен не читается… Когда он будет и кто с кем поменяется, не видно», дышит только ореол, Ядра исключены.
// На живой странице (страж 3, поле 1 и 2; бой 8.2): до отсчёта слоёв нет; в отсчёт свет меняется у обоих Ядер (богатое отдаёт, бедное берёт,
// каждое своим цветом) и слабее у всех прочих зеркальных пар поля, и только у них; уровень идёт вперёд, к нулю вид полный, на пустеющее Ядро соперника ложится кольцо цели;
// число на планете до обмена прежнее; после обмена всё снято, числа поменялись, подпись мига не закрывает ни одного числа;
// отсчёт оборвали — следов нет; новая партия посреди отсчёта — следов нет. «Слоёв» — число видимых листов модуля: вне отсчёта ноль,
// то есть вызовов рисования вид не прибавляет (общий счёт вызовов кадра шумит искрами и кольцами, его сторожит шаг 285).
// Поля берём какие есть: с галочкой sv_pravila17 это поля 17 декабря. Зеркальные пары считаем по самому полю: на поле 2 стража 3 тогда менялись одни Ядра,
// а в бою 8.2 все пары начинают ничьими, поэтому до обмена (он не раньше 20-й секунды) их, как в настоящем бою, забирают стороны: чья половина, того и планета.
// Самопроверки: снимок посреди отсчёта обязан провалить проверку «после»; снимки без Ядер, без пар, с подписью поверх числа — красное.
// Запуск: node proby/neon/svobodno/test_svob_obmen_viden.mjs <адрес /neon/svobodno/>; PW — путь к playwright.
const pw = await import(process.env.PW || 'playwright').then(m => m.default || m);
const URL0 = process.argv[2] || 'http://127.0.0.1:8765/neon/svobodno/', T0 = Date.now();
const b = await pw.chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });
let oshibok = 0, shagov = 0; const ok = (usl, chto) => { shagov++; if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } };
const BOI = { 'страж 3, поле 1': { blok: 10, uroven: 0, proigr: 0, vBloke: 0, boss: 3, faza: 0 }, 'страж 3, поле 2': { blok: 10, uroven: 0, proigr: 0, vBloke: 0, boss: 3, faza: 1 }, 'бой 8.2': { blok: 8, uroven: 1, proigr: 0, vBloke: 0, boss: 0 } };
const stranica = async blok => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, locale: 'ru-RU', serviceWorkers: 'block' }), p = await c.newPage(); p.on('pageerror', e => { oshibok++; console.log('  ОШИБКА СТРАНИЦЫ: ' + e.message); });
  await p.addInitScript(z => { if (sessionStorage.getItem('k')) return; sessionStorage.setItem('k', 1); for (const q in z) localStorage.setItem(q, JSON.stringify(z[q])); }, { neon_prolet: 1, neon_merka: { th: 1.03, n: 86, temp: 1.55 }, neon_blok: blok, neon_partij: 128, neon_zv_urovni: { '1.1': 3, '1.2': 3 }, neon_sv_znachki: { korzina: 1, korobok: 1, katushka: 1 } });
  await p.goto(URL0 + '?seed=5&posylka=net'); await p.waitForFunction(() => window.__neon && window.__neon.S, null, { timeout: 60000 }); await p.waitForTimeout(800);
  await p.evaluate(() => { const k = document.querySelector('[data-m="dalshe"]'); if (k) k.click(); }); await p.waitForFunction(() => window.__neon.S.t > 0.4 && !window.__neon.S.itog, null, { timeout: 60000 }); return { c, p }; };
// Поле руками: соперник богат (его Ядро 50, прочие его планеты 30), игрок беден (Ядро 12, прочие 2). ot — что стоит в отсчёте правила (null — нет).
const postavit = (p, ot, derzh = 0) => p.evaluate(([ot, derzh]) => { const S = window.__neon.S; S.t = Math.max(S.t, 21); S.voiny.length = 0; const zerk = a => S.doma.find(b => b !== a && Math.abs(b.x + a.x) < 1e-6 && Math.abs(b.y + a.y) < 1e-6);
  for (const d of S.doma) { const b = zerk(d); if (b && !d.vlad && !b.vlad && d.y) { d.vlad = d.y < 0 ? 1 : 2; b.vlad = 3 - d.vlad; } }
  for (const d of S.doma) { if (d.vlad === 2) d.n = d.tip === 'hq' ? 50 : 30; else if (d.vlad === 1) d.n = d.tip === 'hq' ? 12 : 2; } S.obOtschet = ot; S.obDerzh = derzh; }, [ot, derzh]);
const snimok = p => p.evaluate(() => new Promise(gotovo => requestAnimationFrame(() => requestAnimationFrame(() => { const S = window.__neon.S, V = window.__sv.obmenViden(), m = [...document.querySelectorAll('#metki > .metka')], rect = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, sl = document.getElementById('slava');
  gotovo({ ot: S.obOtschet ?? null, byl: !!S.obmenByl, V, doma: S.doma.map(d => ({ id: d.id, x: d.x, y: d.y, tip: d.tip, vlad: d.vlad, n: Math.floor(d.n + 1e-6), metka: m[d.id] ? m[d.id].textContent : null })), chisla: m.filter(e => e.style.visibility !== 'hidden').map(rect), slava: getComputedStyle(sl).opacity > 0.05 && sl.textContent ? rect(sl) : null }); }))));
// Проверки снимка. Возвращают список бед: пустой — зелёное.
// Кого, кроме Ядер, поменяет правило (sim.js → obmen): зеркальные планеты с разными числами.
const prochie = s => s.doma.filter(a => a.tip !== 'hq' && s.doma.some(b => b !== a && Math.abs(b.x + a.x) < 1e-6 && Math.abs(b.y + a.y) < 1e-6 && b.n !== a.n)).map(d => d.id).sort((a, b) => a - b);
const vOtschete = (s, zhdem) => { const bed = [], hq = s.doma.filter(d => d.tip === 'hq'), moe = hq.find(d => d.vlad === 1), ego = hq.find(d => d.vlad === 2), P = s.V.pary, pm = moe && P.find(q => q.id === moe.id), pe = ego && P.find(q => q.id === ego.id);
  if (!s.V.idet) bed.push('вид не идёт'); if (!pm || !pe) bed.push('Ядра в виде нет'); else { if (pe.rol !== 'otdaet' || pm.rol !== 'beret') bed.push(`роли Ядер ${pe.rol}/${pm.rol}, а богато Ядро соперника`); if (pe.cvet !== 2 || pm.cvet !== 1) bed.push('свет Ядра не цвета хозяина: чужой цвет читается как захват'); if (!(pe.a > 0.5 && pm.a > 0.5)) bed.push('свет Ядер не виден'); }
  const pr = P.filter(q => !q.yadro); const zhdu = prochie(s).join(), est = pr.map(q => q.id).sort((a, b) => a - b).join(); if (est !== zhdu) bed.push(`прочие пары в виде: ${est || 'нет'}, по правилу меняются ${zhdu || 'одни Ядра'}`); if (pe && !pr.every(q => q.a < pe.a)) bed.push('прочие пары не слабее Ядер');
  if (zhdem != null && Math.abs(s.V.f - zhdem) > 0.02) bed.push(`ход вида ${s.V.f}, ждём ${zhdem}`); if (s.V.sloev !== P.length / 2 * 3 + s.V.pricel) bed.push(`слоёв в кадре ${s.V.sloev}, а у ${P.length / 2} пар по три и колец цели ${s.V.pricel}`);
  for (const d of s.doma) if (d.metka != null && String(d.n) !== d.metka.replace(/\D/g, '')) bed.push(`число планеты ${d.id}: на экране ${d.metka}, в правиле ${d.n}`); return bed; };
const pusto = s => { const bed = []; if (s.V.idet || s.V.pary.length || s.V.sloev || s.V.pricel) bed.push(`след вида: идёт ${s.V.idet}, пар ${s.V.pary.length}, слоёв ${s.V.sloev}, цель ${s.V.pricel}`); return bed; };
const podpis = s => { const bed = []; if (!s.slava) { bed.push('подписи мига нет'); return bed; } const [l, t, r, d] = s.slava; for (const q of s.chisla) if (q[0] < r && q[2] > l && q[1] < d && q[3] > t) bed.push(`подпись [${s.slava.map(Math.round)}] закрывает число [${q.map(Math.round)}]`); return bed; };
const pasport = []; let sParami = 0;
for (const [imya, blok] of Object.entries(BOI)) { const { c, p } = await stranica(blok), nado = (bed, chto) => ok(!bed.length, `${imya}: ${chto}: ${bed.join('; ')}`);
  await postavit(p, null); const do0 = await snimok(p); nado(pusto(do0), 'до отсчёта'); // 1. до отсчёта следов нет
  const otS = await p.evaluate(() => window.__neon.P.obmen.otschet_s), hody = [];
  for (const ot of [otS - 0.5, otS - 2.5, 0.7]) { await postavit(p, ot); const s = await snimok(p); hody.push(s); nado(vOtschete(s, ot < 1 ? 1 : null), `отсчёт ${ot}`); } // 2. три мига отсчёта
  if (hody.every(s => prochie(s).length > 1)) sParami++;
  ok(hody[0].V.f < hody[1].V.f && hody[1].V.f < hody[2].V.f, `${imya}: вид не идёт вперёд: ${hody.map(s => s.V.f)}`);
  const urE = hody.map(s => (s.V.pary.find(q => q.yadro && q.rol === 'otdaet') || {}).ur), urM = hody.map(s => (s.V.pary.find(q => q.yadro && q.rol === 'beret') || {}).ur);
  ok(urE[0] > urE[1] && urE[1] > urE[2] && urE[2] < 0.2, `${imya}: Ядро соперника не пустеет: ${urE}`); ok(urM[0] < urM[1] && urM[1] < urM[2] && urM[2] > 0.8, `${imya}: моё Ядро не наполняется: ${urM}`);
  ok(hody[2].V.pricel === 2 && !hody[0].V.pricel, `${imya}: одинаковое кольцо на обоих Ядрах: в последнюю секунду ${hody[2].V.pricel}, в начале ${hody[0].V.pricel}`);
  if (imya === 'страж 3, поле 1') { ok(pusto(hody[1]).length > 0, 'самопроверка: снимок посреди отсчёта прошёл проверку «следов нет»'); // сломанные примеры
    const bezYader = { ...hody[1], V: { ...hody[1].V, pary: hody[1].V.pary.filter(q => !q.yadro) } }, bezPar = { ...hody[1], V: { ...hody[1].V, pary: hody[1].V.pary.filter(q => q.yadro) } }, lozh = { ...hody[1], doma: hody[1].doma.map(d => d.tip === 'hq' ? { ...d, metka: '1' } : d) };
    ok(vOtschete(bezYader).length > 0, 'самопроверка: вид без Ядер (как было до правки) не пойман'); ok(vOtschete(bezPar).length > 0, 'самопроверка: вид без прочих пар не пойман'); ok(vOtschete(lozh).length > 0, 'самопроверка: число на Ядре, изменённое до обмена, не поймано'); }
  await postavit(p, 0.05); await p.waitForFunction(() => window.__neon.S.obmenByl, null, { timeout: 10000 }); await p.waitForTimeout(350); const mig = await snimok(p); // 3. миг обмена
  nado(pusto(mig), 'после обмена'); nado(podpis(mig), 'подпись мига'); const hq = mig.doma.filter(d => d.tip === 'hq'); ok(hq.find(d => d.vlad === 1).n > hq.find(d => d.vlad === 2).n, `${imya}: числа Ядер не поменялись: ${hq.map(d => d.n)}`);
  if (imya === 'страж 3, поле 1') { const r = mig.chisla[0]; ok(podpis({ ...mig, slava: [r[0] - 5, r[1] - 5, r[2] + 5, r[3] + 5] }).length > 0, 'самопроверка: подпись поверх числа не поймана'); }
  await p.waitForTimeout(1300); const posle = await snimok(p); nado(pusto(posle), 'через 1,6 с после обмена');
  pasport.push(`${imya}: прочих планет в обмене ${prochie(hody[1]).length}, слоёв ${do0.V.sloev}→${hody.map(s => s.V.sloev).join('/')}→${posle.V.sloev}, Ядро соперника ${urE.join('/')}, моё ${urM.join('/')}`);
  await c.close(); }
{ const { c, p } = await stranica(BOI['страж 3, поле 1']); // 4. отсчёт оборвали; 5. новая партия посреди отсчёта
  await postavit(p, 2.5); const s1 = await snimok(p); ok(vOtschete(s1).length === 0, 'обрыв: отсчёт не начался: ' + vOtschete(s1).join('; '));
  await p.evaluate(() => { const S = window.__neon.S; for (const d of S.doma) if (d.vlad) d.n = 20; S.obOtschet = null; S.obDerzh = 0; }); const s2 = await snimok(p); ok(pusto(s2).length === 0, 'отсчёт оборвали: ' + pusto(s2).join('; '));
  await postavit(p, 2.5); const s3 = await snimok(p); ok(vOtschete(s3).length === 0, 'новая партия: отсчёт не начался'); await p.evaluate(() => window.__neon.novaya()); await p.waitForTimeout(400); const s4 = await snimok(p);
  ok(s4.ot == null && pusto(s4).length === 0, `новая партия посреди отсчёта: отсчёт ${s4.ot}; ` + pusto(s4).join('; ')); pasport.push(`обрыв: слоёв ${s1.V.sloev}→${s2.V.sloev}; новая партия: ${s3.V.sloev}→${s4.V.sloev}`); await c.close(); }
ok(sParami > 1, `прочие пары есть только в ${sParami} боях из ${Object.keys(BOI).length}: их вид не проверен`);
await b.close();
console.log(`ПАСПОРТ: заказано — 3 боя × (до, три мига отсчёта, миг обмена, после), обрыв отсчёта, новая партия, 5 сломанных примеров. Вышло — ${pasport.join(' | ')}`);
console.log(oshibok ? `test_svob_obmen_viden: ПРОВАЛ, бед ${oshibok} из ${shagov}` : `test_svob_obmen_viden: все ${shagov} проверок зелёные (${((Date.now() - T0) / 1000).toFixed(1)} с)`); process.exit(oshibok ? 1 : 0);
