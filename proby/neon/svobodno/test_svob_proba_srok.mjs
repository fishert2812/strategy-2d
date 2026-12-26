// test_svob_proba_srok: срок пробы залпа (proba_zalpa.js) не морит цель голодом и не держит ответ прошлого жеста.
// Приёмка 26.12: у чужого Ядра «3✦ из 89» стояло 10 секунд — планета считалась первой и отодвигала общий срок, Ядро получало старый ответ.
// Настоящий файл пробы, бой — заглушка с ценой шага; числа срока — из neon.json. Самопроверка: общий срок на все цели обязан дать красное.
import fs from 'node:fs';
const dir = new URL('.', import.meta.url), src = fs.readFileSync(new URL('proba_zalpa.js', dir), 'utf8'), raw = fs.readFileSync(new URL('neon.json', dir), 'utf8');
const G = JSON.parse(raw.match(/"proba":(\{"_":"проба залпа[^}]*\})/)[1]); let plokho = 0, prov = 0; const ok = (u, s) => { prov++; if (!u) { plokho++; console.log('  ПРОВАЛ: ' + s); } else console.log('  ок: ' + s); };
const zhdat = ms => new Promise(r => setTimeout(r, ms)), zhech = ms => { const a = performance.now(); while (performance.now() - a < ms); };
const SIM = { rng: () => () => 0.5, rPop: () => 1, porogNol: () => 0, poslat: (K, P, id, cel, b, tq) => { K.voiny.push({ id: K.sled++, vlad: 1, cel: tq.c, x: 0, y: 0 }); return 1; },
  shag: (K, P, dt) => { zhech(0.12); K.t += dt; for (const w of K.voiny) for (let i = 0; i < K.sila; i++) K.sob.push({ tip: 'udar', dom: w.cel, vlad: 1 }); K.voiny.length = 0; } }; // шаг боя стоит 0,12 мс: проба ~2,5 мс, срок «цена / dolya» длиннее кадра
const novoe = () => ({ t: 1, sled: 1, sila: 3, voiny: [], sob: [], doma: [{ id: 0, n: 50, vlad: 2 }, { id: 1, n: 50, vlad: 2 }], r: () => 0.5 });
async function progon(kod) { const M = await import('data:text/javascript;base64,' + Buffer.from(kod).toString('base64')), PZ = M.sozdat(SIM), S = novoe(), t0 = performance.now(); let x = 0, smena = null, yadro = null, planeta = null, n = 0;
  while (performance.now() - t0 < 2200) { const t = performance.now() - t0; if (t > 800 && smena == null) { S.sila = 7; smena = t; } x++; // палец ведёт: жест новый каждый кадр
    const a = PZ.schet(S, {}, [[5, { x, y: 0, c: 0 }]], S.doma[0], G), b = PZ.schet(S, {}, [[5, { x, y: 1, c: 1 }]], S.doma[1], G); n++; // планета первой, Ядро вторым — как в кадре игры
    if (smena != null) { if (planeta == null && a && a.n === 7) planeta = t - smena; if (yadro == null && b && b.n === 7) yadro = t - smena; } await zhdat(16); }
  // жест кончился: Ядро не спрашивали дольше zabyt_ms — старый ответ обязан забыться
  S.sila = 2; await zhdat((G.zabyt_ms ?? 300) + 120); PZ.schet(S, {}, [[5, { x: 9999, y: 0, c: 0 }]], S.doma[0], G); const posle = PZ.schet(S, {}, [[5, { x: 9999, y: 1, c: 1 }]], S.doma[1], G);
  return { kadrov: n, planeta, yadro, posle: posle ? posle.n : null, z: PZ.zamer() }; }
const r = await progon(src); console.log(`  паспорт: кадров ${r.kadrov}, проб ${r.z.prob} по ${r.z.ms.toFixed(2)} мс; новое число после перемены поля: планета через ${r.planeta == null ? 'никогда' : r.planeta.toFixed(0) + ' мс'}, Ядро через ${r.yadro == null ? 'никогда' : r.yadro.toFixed(0) + ' мс'}; после паузы у Ядра ${r.posle}`);
ok(r.kadrov > 60 && r.z.prob > 5, 'замер настоящий: кадры шли, проба считалась'); ok(r.planeta != null && r.planeta < 800, 'число планеты обновилось'); ok(r.yadro != null && r.yadro < 800, 'число Ядра обновилось, хотя планета считается первой');
ok(r.posle === 2, 'после конца жеста у Ядра свежее число, а не ответ прошлого жеста'); ok(r.z.ms_vsego < 2200 * 0.12, `проба заняла ${(r.z.ms_vsego / 22).toFixed(1)} % времени (две цели)`);
{ const Z = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).sozdat(SIM).izM, B = 'Math.max(cena, n + 1)';
  ok(Z(25, 26, 30, { vzyato: false }) === 25 && Z(null, 26, 30, { vzyato: true }) === 26 && Z(null, 26, 30, null) === 26 && Z(null, 26, 9, { vzyato: false }) === 26, 'запасное M: расчёт, взятие и «пробы нет» идут как были');
  ok(Z(null, 26, 30, { vzyato: false }) === 31, 'запасное M при невзятии не меньше N + 1 (было бы «30 из 26»)');
  if (!src.includes(B)) { console.log('  ПРОВАЛ: самопроверка не нашла строку запасного M'); plokho++; } else { const L = (await import('data:text/javascript;base64,' + Buffer.from(src.replace(B, 'cena')).toString('base64'))).sozdat(SIM).izM; console.log('  самопроверка: без «не меньше N + 1» — ' + L(null, 26, 30, { vzyato: false })); if (L(null, 26, 30, { vzyato: false }) !== 26) { console.log('  ПРОВАЛ: самопроверка запасного M не сломала'); plokho++; } } }
const A = 'const tP = k ? k.tP : -1e9,'; if (!src.includes(A)) { console.log('  ПРОВАЛ: самопроверка не нашла строку срока'); plokho++; } else { const l = await progon(src.replace(A, 'const tP = tPosl,')); console.log(`  самопроверка: общий срок — Ядро обновилось ${l.yadro == null ? 'никогда' : 'через ' + l.yadro.toFixed(0) + ' мс'}`); ok(l.yadro == null || l.yadro >= 800, 'самопроверка: общий срок на все цели дал красное'); }
console.log(`svob_proba_srok: ${plokho ? 'ПРОВАЛОВ ' + plokho : 'ок'}, проверок ${prov}`); process.exit(plokho ? 1 : 0);
