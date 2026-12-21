// С7: жест A → B (через центр B) и дальше по той же прямой; палец отрывается за краем B на e = 0,1…0,4 клетки (и 0,5 для сравнения).
//     Меряем: выстрел (искры ушли в чужую/мимо, B стреляла) или пополнение B (искры A пришли в B, B не стреляла).
// С8: первый жест A+B → X1, отрыв; через 50, 150, 300 мс второй жест C → X2 (путь не идёт рядом с A и B).
//     Меряем: не вошли ли A или B во второй жест (строка «ход» второго жеста, искры из A/B после второго отрыва).
// node s7_s8_otryv.mjs <С7|С8> <повторов> [поля]
import * as G from './garnes.mjs'; import fs from 'node:fs';
const [sc, nA, polyaA] = process.argv.slice(2), N = +(nA || 4), POLYA = (polyaA || '4.2,7.1,7.3').split(',');
const Z = await G.zapusk(), vse = [];
const hodIst = h => { const m = h.find(s => /→/.test(s)); return m ? m.split('→')[0].split(/[+,]/).map(Number) : []; };
for (const kl of POLYA) { const o = await G.otkryt(Z, kl);
  if (sc === 'С7') for (const e of [0.1, 0.2, 0.3, 0.4, 0.5]) for (let rep = 0; rep < N; rep++) {
    await G.zanovo(o); const P0 = await G.pole(o), moi = P0.doma.filter(d => d.vlad === 1 && d.n >= 2);
    const pary = []; for (const A of moi) for (const B of moi) if (A !== B && G.vidit(P0.doma, A, B, 0.1)) pary.push([A, B]); const [A, B] = pary[rep % pary.length];
    const L = Math.hypot(B.x - A.x, B.y - A.y), ux = (B.x - A.x) / L, uy = (B.y - A.y) / L, ox = B.x + ux * (B.r + e), oy = B.y + uy * (B.r + e);
    const hod0 = (await G.hody(o)).length, kadr = rep === 0 && (e === 0.3 || e === 0.4) ? `/tmp/proverka_robot/С7_${kl}_e${e}_do.png` : null;
    const zh = await G.zhest(o, [[A.x, A.y], [B.x, B.y], [ox, oy]], { ms: 400, derzhi: 150, kadr });
    if (kadr) { await o.p.waitForTimeout(600); await o.p.screenshot({ path: kadr.replace('_do', '_posle') }); }
    const prishli = await G.zhdatIskry(o, 1400), hod = (await G.hody(o)).slice(hod0), sv = G.svod(prishli), ist = Object.keys(sv).map(Number);
    const popolnenie = !ist.includes(B.id) && ist.includes(A.id) && G.glavnaya(sv[A.id]) === B.id, vystrel = ist.includes(B.id);
    vse.push({ sc, kl, e, rep, A: A.id, B: B.id, otryv: [+ox.toFixed(2), +oy.toFixed(2)], rB: B.r, hod, sv, popolnenie, vystrel, tk: zh.doOtryva.zh && zh.doOtryva.zh.tk, otz: zh.doOtryva.otz });
    console.log(sc, kl, 'e', e, rep, '| A', A.id, 'B', B.id, '| ход', hod.join(' / '), '|', popolnenie ? 'ПОПОЛНЕНИЕ B' : vystrel ? 'ВЫСТРЕЛ' : 'другое ' + JSON.stringify(sv));
  }
  if (sc === 'С8') for (const pauza of [50, 150, 300]) for (let rep = 0; rep < N; rep++) {
    await G.zanovo(o); const P0 = await G.pole(o), moi = P0.doma.filter(d => d.vlad === 1 && d.n >= 2), chuzhie = P0.doma.filter(d => d.vlad !== 1);
    const var_ = []; for (const A of moi) for (const B of moi) for (const C of moi) if (A !== B && B !== C && A !== C) for (const X1 of chuzhie) for (const X2 of chuzhie) { if (!G.vidit(P0.doma, B, X1, 0.1) || !G.vidit(P0.doma, C, X2, 0.1)) continue; const T2 = [[C.x, C.y], [X2.x, X2.y]]; if (G.doLomanoj(T2, A) < A.r + 0.3 || G.doLomanoj(T2, B) < B.r + 0.3) continue; var_.push([A, B, C, X1, X2]); }
    if (!var_.length) { console.log(kl, 'нет вариантов С8'); break; }
    const [A, B, C, X1, X2] = var_[(rep * 5 + pauza) % var_.length];
    const hod0 = (await G.hody(o)).length;
    await G.zhest(o, [[A.x, A.y], [B.x, B.y], [X1.x, X1.y]], { ms: 350, derzhi: 120 });
    await o.p.waitForTimeout(pauza);
    const h1 = (await G.hody(o)).slice(hod0);
    await o.p.evaluate(() => { window.__rob.prishli.length = 0; window.__rob.ziv.clear(); }); // считаем только искры второго жеста
    await G.zhest(o, [[C.x, C.y], [X2.x, X2.y]], { ms: 350, derzhi: 120 });
    const prishli = await G.zhdatIskry(o, 1400), hod = (await G.hody(o)).slice(hod0), h2 = hod.slice(h1.length), ist2 = Object.keys(G.svod(prishli)).map(Number), nab2 = hodIst(h2);
    const vzyal = nab2.includes(A.id) || nab2.includes(B.id);
    vse.push({ sc, kl, pauza, rep, A: A.id, B: B.id, C: C.id, X1: X1.id, X2: X2.id, h1, h2, nab2, ist2, vzyal });
    console.log(sc, kl, 'пауза', pauza, rep, '| 1:', h1.join(' / '), '| 2:', h2.join(' / '), vzyal ? 'ВТОРОЙ ВЗЯЛ ПЛАНЕТУ ПЕРВОГО' : 'чисто');
  }
  await o.ctx.close(); }
await Z.stop(); fs.writeFileSync(`/tmp/proverka_robot/${sc === 'С7' ? 's7' : 's8'}.json`, JSON.stringify(vse));
if (sc === 'С7') { console.log(`ПАСПОРТ С7: заказано ${POLYA.length} поля × 5 отступов × ${N} = ${POLYA.length * 5 * N}; вышло ${vse.length}`); console.log('e за краем B | жестов | пополнение B | выстрел | другое');
  for (const e of [0.1, 0.2, 0.3, 0.4, 0.5]) { const q = vse.filter(z => z.e === e); console.log(`${e} | ${q.length} | ${q.filter(z => z.popolnenie).length} | ${q.filter(z => z.vystrel).length} | ${q.filter(z => !z.popolnenie && !z.vystrel).length}`); } }
else { console.log(`ПАСПОРТ С8: заказано ${POLYA.length} поля × 3 паузы × ${N} = ${POLYA.length * 3 * N}; вышло ${vse.length}`); for (const p of [50, 150, 300]) { const q = vse.filter(z => z.pauza === p); console.log(`пауза ${p} мс: второй жест взял планету первого ${q.filter(z => z.vzyal).length} из ${q.length}; второй жест без строки «ход» ${q.filter(z => !z.h2.length).length}`); } }
