// Проверка ПОСЛЕ починки (ветка Fable): знак ведущей, ус раскола, жест из выбранной планеты. Код игры не меняется.
// node znaki_posle.mjs ved <повторов на поле>   — знак ведущей (дуга у первой планеты жеста) на кадре 390×844: кадр со знаком и кадр без него
//                                                 (тот же палец, P.svob.vid.vedushchaya = 0 на 0,2 с). Пишет OUT/ved.json и кадры OUT/ved_*.png.
// node znaki_posle.mjs rsk <случаев на поле>    — ус раскола: палец держит, робот водит его у цели, пока __sv.zhest().zn.rsk не пусто.
//                                                 Кадры: raskol как в игре (a), raskol = 1 — обычный ус (b), raskol = 0 — уса нет (c), снова a (a2, шум).
//                                                 Пишет OUT/rsk.json и OUT/rsk_*.png.
// node znaki_posle.mjs vyb <повторов на поле>   — тычок в свою A (выбор), пауза 300 мс, жест из центра A к чужой X: из какой планеты ушёл залп.
// node znaki_posle.mjs glav                     — главные кадры для Романа, dpr 2: OUT/glav_*.png.
// Фокус на время кадров замораживает окно __sv.fokusT (иначе веер сужается между кадрами).
import * as G from './garnes.mjs'; import fs from 'node:fs';
const [rezh, nA] = process.argv.slice(2), N = +(nA || 7), POLYA = ['4.2', '7.1', '7.3'], Z = await G.zapusk(), vse = [];
const zakonDlya = kl => kl === '4.2' ? 'veter' : null; // все три поля с ветром: раскол и снос есть только там
const zn = o => o.p.evaluate(() => { const z = window.__sv.zhest(); return z && { zn: z.zn, ist: z.ist, n: z.n, tk: z.tk }; });
const dvig = (o, [x, y]) => o.p.evaluate(([x, y]) => document.getElementById('pole').dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y, pointerId: window.__robId, isPrimary: true, pointerType: 'touch', bubbles: true, buttons: 1 })), [x, y]);
const ustav = (o, put, v) => o.p.evaluate(([put, v]) => { let q = window.__neon.P; const k = put.split('.'); for (const s of k.slice(0, -1)) q = q[s]; const b = q[k[k.length - 1]]; q[k[k.length - 1]] = v; return b; }, [put, v]);
const U = async o => { const [a] = await G.ekr(o, 0, 0), [b] = await G.ekr(o, 1, 0); return b - a; };
const nabory = (P0, k, rk = 1) => { const moi = P0.doma.filter(d => d.vlad === 1 && d.n >= 2), ch = P0.doma.filter(d => d.vlad !== 1), o = [];
  const perest = (a, m) => m === 0 ? [[]] : a.flatMap((x, i) => perest([...a.slice(0, i), ...a.slice(i + 1)], m - 1).map(r => [x, ...r]));
  for (const nb of perest(moi, k)) for (const X of ch) { if (!nb.every(d => G.vidit(P0.doma, d, X, 0.15, rk))) continue; const T = [...nb.map(d => [d.x, d.y]), [X.x, X.y]]; if (moi.some(q => !nb.includes(q) && G.doLomanoj(T, q) < (q.tip === 'hq' ? 0.98 : 0.74 * rk) * 0.9)) continue; o.push([nb, X]); } return o; };

if (rezh === 'ved') for (const kl of POLYA) { const o = await G.otkryt(Z, kl, { zakon: zakonDlya(kl) });
  for (let rep = 0; rep < N; rep++) { await G.zanovo(o); const P0 = await G.pole(o), k = 2 + rep % 2, rk = await o.p.evaluate(() => window.__neon.P.popkorn ? window.__neon.P.popkorn.razmer : 1), pary = nabory(P0, k, rk);
    if (!pary.length) { console.log(kl, k, 'нет пар'); continue; } const [nab, X] = pary[(rep * 7) % pary.length], A = nab[0];
    const zh = await G.zhest(o, [...nab.map(d => [d.x, d.y]), [X.x, X.y]], { ms: 450, derzhi: 150, otpusti: false });
    await o.p.evaluate(() => window.__sv.fokusT(10)); await o.p.waitForTimeout(250);
    const z0 = await zn(o), f1 = `${G.OUT}/ved_${kl}_${rep}_s.png`, f0 = `${G.OUT}/ved_${kl}_${rep}_bez.png`;
    await o.p.screenshot({ path: f1 }); const byl = await ustav(o, 'svob.vid.vedushchaya', 0); await o.p.waitForTimeout(250); await o.p.screenshot({ path: f0 }); await ustav(o, 'svob.vid.vedushchaya', byl);
    const [cx, cy] = await G.ekr(o, A.x, A.y), tk = z0 && z0.tk ? await G.ekr(o, z0.tk.x, z0.tk.y) : null, u = await U(o);
    await G.otpustit(o, tk || [cx, cy]); await G.zhdatIskry(o, 600);
    const r = await o.p.evaluate(id => { const S = window.__neon.S, P = window.__neon.P, d = S.doma[id]; return ((d.tip === 'hq' ? 0.98 : 0.74) + Math.min(60, d.n) * 0.0045) * (P.popkorn && d.tip !== 'hq' ? P.popkorn.razmer : 1); }, A.id);
    const z = { kl, rep, k, nab: nab.map(d => d.id), X: X.id, A: A.id, cx, cy, rPx: r * u, u, tk, zn: z0 && z0.zn, ist: z0 && z0.ist, f1, f0, V: await o.p.evaluate(() => window.__neon.P.svob.vid.vedushchaya_vid) };
    vse.push(z); console.log('ved', kl, rep, 'жест', z.nab.join('+'), '→', X.id, '| zn', JSON.stringify(z.zn)); }
  await o.ctx.close(); }

if (rezh === 'rsk') for (const kl of POLYA) { const o = await G.otkryt(Z, kl, { zakon: zakonDlya(kl) }); let naideno = 0, popytok = 0;
  while (naideno < N && popytok < N * 6) { popytok++; await G.zanovo(o); const P0 = await G.pole(o), k = 2 + popytok % 2, rk = await o.p.evaluate(() => window.__neon.P.popkorn ? window.__neon.P.popkorn.razmer : 1), pary = nabory(P0, k, rk);
    if (!pary.length) continue; const [nab, X] = pary[(popytok * 5) % pary.length], A = nab[0];
    await G.zhest(o, [...nab.map(d => [d.x, d.y]), [X.x, X.y]], { ms: 450, derzhi: 60, otpusti: false });
    // палец ходит у цели: сдвиг поперёк пути A→X 0,3…1,2 клетки в обе стороны, пока одна из планет жеста не в расколе
    const L = Math.hypot(X.x - A.x, X.y - A.y), nx = -(X.y - A.y) / L, ny = (X.x - A.x) / L; let z0 = await zn(o), gde = [X.x, X.y];
    for (const s of [0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2]) { if (z0 && z0.zn && z0.zn.rsk.length) break; gde = [X.x + nx * s, X.y + ny * s]; await dvig(o, await G.ekr(o, ...gde)); await o.p.waitForTimeout(160); z0 = await zn(o); }
    if (!z0 || !z0.zn || !z0.zn.rsk.length) { await G.otpustit(o, await G.ekr(o, ...gde)); await G.zhdatIskry(o, 300); console.log('rsk', kl, popytok, 'раскола нет', nab.map(d => d.id).join('+'), '→', X.id); continue; }
    await o.p.evaluate(() => window.__sv.fokusT(10)); await o.p.waitForTimeout(250); z0 = await zn(o);
    const id = z0.zn.rsk[0], B = P0.doma[id], pre = `${G.OUT}/rsk_${kl}_${naideno}`, byl = await ustav(o, 'svob.vid.us.raskol', 0.25);
    const usB = () => o.p.evaluate(() => (window.__sv.pricel().us || []).map(q => +q.a.toFixed(4))); // яркость каждого уса кадра (main.js → svSt.us: a — наибольшая яркость ряда)
    await o.p.screenshot({ path: pre + '_a.png' }); const usA = await usB(); await ustav(o, 'svob.vid.us.raskol', 1); await o.p.waitForTimeout(250); await o.p.screenshot({ path: pre + '_b.png' }); const usBb = await usB(); await o.p.waitForTimeout(120); await o.p.screenshot({ path: pre + '_b2.png' });
    await ustav(o, 'svob.vid.us.raskol', 0); await o.p.waitForTimeout(250); await o.p.screenshot({ path: pre + '_c.png' }); await o.p.waitForTimeout(120); await o.p.screenshot({ path: pre + '_c2.png' }); await ustav(o, 'svob.vid.us.raskol', byl); await o.p.waitForTimeout(250); await o.p.screenshot({ path: pre + '_a2.png' });
    const z1 = await zn(o), [cx, cy] = await G.ekr(o, B.x, B.y), u = await U(o), dr = await o.p.evaluate(() => window.__neon.P.svob.vid.us.dlina);
    await G.otpustit(o, await G.ekr(o, ...gde)); await G.zhdatIskry(o, 600);
    const z = { kl, i: naideno, nab: nab.map(d => d.id), X: X.id, palec: gde.map(v => +v.toFixed(2)), rsk: id, raskolBylo: byl, zn: z0.zn, znPosle: z1 && z1.zn, cx, cy, rPx: B.r * u, u, dlinaPx: dr * u, pre, usA, usBb };
    vse.push(z); naideno++; console.log('rsk', kl, naideno, 'жест', z.nab.join('+'), '→', X.id, 'палец', z.palec.join(','), '| zn', JSON.stringify(z.zn)); }
  await o.ctx.close(); }

if (rezh === 'vyb') for (const kl of POLYA) { const o = await G.otkryt(Z, kl, { zakon: zakonDlya(kl) });
  for (let rep = 0; rep < N; rep++) { await G.zanovo(o); const P0 = await G.pole(o), moi = P0.doma.filter(d => d.vlad === 1 && d.n >= 2), ch = P0.doma.filter(d => d.vlad !== 1);
    const pary = []; for (const A of moi) for (const X of ch) if (G.vidit(P0.doma, A, X, 0.15)) pary.push([A, X]); const [A, X] = pary[(rep * 3) % pary.length];
    const hod0 = (await G.hody(o)).length; await G.tychok(o, [A.x, A.y], { ms: 100, sdvig: [0.1, 0] }); await o.p.waitForTimeout(300);
    const vybr = await o.p.evaluate(() => window.__sv.vybran());
    const zh = await G.zhest(o, [[A.x, A.y], [X.x, X.y]], { ms: 400, derzhi: 150 });
    const prishli = await G.zhdatIskry(o, 1400), hod = (await G.hody(o)).slice(hod0), sv = G.svod(prishli), ist = Object.keys(sv).map(Number), vybrPosle = await o.p.evaluate(() => window.__sv.vybran());
    const z = { kl, rep, A: A.id, X: X.id, vybr, vybrPosle, hod, ist, sv, zalpIzA: ist.includes(A.id), zh: zh.doOtryva.zh };
    vse.push(z); console.log('vyb', kl, rep, '| A', A.id, '→', X.id, '| выбор до жеста', JSON.stringify(vybr), '| ход', hod.join(' / '), '|', z.zalpIzA ? 'ЗАЛП ИЗ A' : 'нет залпа из A ' + JSON.stringify(sv)); }
  await o.ctx.close(); }

if (rezh === 'glav') { // главные кадры, dpr 2: 7.3 с ветром, жест 0+2+4 → 6
  const o = await G.otkryt(Z, '7.3', { dpr: 2 }); await G.zanovo(o); const P0 = await G.pole(o), [a, b, c, X] = [0, 2, 4, 6].map(i => P0.doma[i]);
  await G.zhest(o, [[a.x, a.y], [b.x, b.y], [c.x, c.y], [X.x, X.y]], { ms: 450, derzhi: 150, otpusti: false }); await o.p.evaluate(() => window.__sv.fokusT(10)); await o.p.waitForTimeout(250);
  const z1 = await zn(o); await o.p.screenshot({ path: `${G.OUT}/glav_1_ved_do_otryva.png` }); const tk = await G.ekr(o, X.x, X.y); await G.otpustit(o, tk); await o.p.waitForTimeout(600); await o.p.screenshot({ path: `${G.OUT}/glav_2_posle_0.6s.png` });
  const pr = await G.zhdatIskry(o, 1400); vse.push({ kadr: 'glav_1/2', zn: z1, kuda: G.svod(pr) }); console.log('glav 1/2', JSON.stringify(z1), JSON.stringify(G.svod(pr)));
  // раскол: тот же жест, палец уходит в сторону, пока zn.rsk не пусто
  for (const s of [0.6, -0.6, 0.9, -0.9, 1.2, -1.2, 1.5, -1.5]) { await G.zanovo(o); await G.zhest(o, [[a.x, a.y], [b.x, b.y], [X.x + s, X.y]], { ms: 450, derzhi: 150, otpusti: false }); await o.p.evaluate(() => window.__sv.fokusT(10)); await o.p.waitForTimeout(250); const z = await zn(o);
    if (z && z.zn && z.zn.rsk.length) { await o.p.screenshot({ path: `${G.OUT}/glav_3_raskol_do_otryva.png` }); vse.push({ kadr: 'glav_3', s, zn: z }); console.log('glav 3', s, JSON.stringify(z)); await G.otpustit(o, await G.ekr(o, X.x + s, X.y)); break; }
    await G.otpustit(o, await G.ekr(o, X.x + s, X.y)); await G.zhdatIskry(o, 400); }
  // выбор: тычок в Ядро 0, через 0,5 с кадр кольца выбора
  await G.zanovo(o); await G.tychok(o, [a.x, a.y], { ms: 100, sdvig: [0.1, 0] }); await o.p.waitForTimeout(500); vse.push({ kadr: 'glav_4', vybran: await o.p.evaluate(() => window.__sv.vybran()) });
  await o.p.screenshot({ path: `${G.OUT}/glav_4_vybor.png` }); await o.ctx.close(); }

await Z.stop(); fs.writeFileSync(`${G.OUT}/${rezh}.json`, JSON.stringify(vse));
if (rezh === 'vyb') { console.log(`ПАСПОРТ vyb: ${vse.length} жестов; выбор стоял до жеста ${vse.filter(z => z.vybr.includes(z.A)).length}; залп из выбранной A ${vse.filter(z => z.zalpIzA).length} из ${vse.length}; выбор снят после ${vse.filter(z => !z.vybrPosle.length).length}`); }
if (rezh === 'ved') console.log(`ПАСПОРТ ved: ${vse.length} жестов; zn.ved = первая планета ${vse.filter(z => z.zn && z.zn.ved === z.A).length} из ${vse.length}`);
if (rezh === 'rsk') console.log(`ПАСПОРТ rsk: ${vse.length} случаев раскола с кадрами`);
