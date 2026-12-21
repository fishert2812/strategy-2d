// С3 и С4: выбор планеты и касание края другой своей планеты.
// С3: тычок в свою планету A (сдвиг 0,1 клетки, 100 мс) → пауза 300 мс → палец ложится на край своей планеты B (радиус + e, e = 0,1…0,4 клетки,
//     со стороны цели X) и ведёт к X за 400 мс, держит 150 мс, отрыв. С4: то же без тычка в A.
// Меряем: из какой планеты ушёл залп (искры по izId и строка «ход» чёрного ящика).
// node s3_s4_vybor.mjs <повторов на e> [поля]
import * as G from './garnes.mjs'; import fs from 'node:fs';
const [nA, polyaA] = process.argv.slice(2), N = +(nA || 5), POLYA = (polyaA || '4.2,7.1,7.3').split(',');
const E = [0.1, 0.2, 0.3, 0.4], Z = await G.zapusk(), vse = [];
for (const kl of POLYA) { const o = await G.otkryt(Z, kl);
  for (const sc of ['С3', 'С4']) for (const e of E) for (let rep = 0; rep < N; rep++) {
    await G.zanovo(o); const P0 = await G.pole(o);
    const moi = P0.doma.filter(d => d.vlad === 1 && d.n >= 2), chuzhie = P0.doma.filter(d => d.vlad !== 1);
    const pary = []; for (const A of moi) for (const B of moi) if (A !== B) for (const X of chuzhie) if (G.vidit(P0.doma, B, X, 0.15)) pary.push([A, B, X]);
    const [A, B, X] = pary[(rep + E.indexOf(e) * 3) % pary.length];
    const L = Math.hypot(X.x - B.x, X.y - B.y), ux = (X.x - B.x) / L, uy = (X.y - B.y) / L, kx = B.x + ux * (B.r + e), ky = B.y + uy * (B.r + e);
    const hod0 = (await G.hody(o)).length; let tapT = null;
    if (sc === 'С3') { tapT = await G.tychok(o, [A.x, A.y], { ms: 100, sdvig: [0.1, 0] }); await o.p.waitForTimeout(300); }
    const kadr = rep === 0 && (e === 0.2) ? `/tmp/proverka_robot/${sc}_${kl}_e${e}_do.png` : null;
    const zh = await G.zhest(o, [[kx, ky], [X.x, X.y]], { ms: 400, derzhi: 150, kadr });
    if (kadr) { await o.p.waitForTimeout(600); await o.p.screenshot({ path: kadr.replace('_do', '_posle') }); }
    const prishli = await G.zhdatIskry(o, 1400), hod = (await G.hody(o)).slice(hod0), sv = G.svod(prishli), ist = Object.keys(sv).map(Number);
    const istochnik = ist.length === 1 ? ist[0] : ist.length ? ist.join('+') : 'нет';
    const z = { sc, kl, e, rep, A: A.id, B: B.id, X: X.id, kas: [+kx.toFixed(2), +ky.toFixed(2)], rB: +B.r.toFixed(3), hod, ist, sv, istochnik, izA: ist.includes(A.id), izB: ist.includes(B.id) };
    vse.push(z); console.log(sc, kl, 'e', e, rep, '| A', A.id, 'B', B.id, '→', X.id, '| ход', hod.join(' / '), '| источник', istochnik, z.izA && !z.izB ? 'ИЗ ВЫБРАННОЙ A' : z.izB && !z.izA ? 'из тронутой B' : '?');
  }
  await o.ctx.close(); }
await Z.stop(); fs.writeFileSync('/tmp/proverka_robot/s3_s4.json', JSON.stringify(vse));
console.log(`ПАСПОРТ: заказано ${POLYA.length} поля × 2 сценария × ${E.length} отступа × ${N} = ${POLYA.length * 2 * E.length * N} жестов; вышло ${vse.length}, без залпа ${vse.filter(z => !z.ist.length).length}`);
console.log('сценарий | поле | e | жестов | залп из B (тронутой) | залп из A (выбранной) | нет залпа');
const t = {}; for (const z of vse) { const k = `${z.sc} | ${z.kl} | ${z.e}`; const r = t[k] = t[k] || [0, 0, 0, 0]; r[0]++; r[1] += z.izB && !z.izA; r[2] += z.izA && !z.izB; r[3] += !z.ist.length; }
for (const [k, r] of Object.entries(t)) console.log(`${k} | ${r.join(' | ')}`);
const s = sc => { const q = vse.filter(z => z.sc === sc); return `${sc}: из B ${q.filter(z => z.izB && !z.izA).length} из ${q.length}, из A ${q.filter(z => z.izA && !z.izB).length} из ${q.length}`; };
console.log(s('С3')); console.log(s('С4'));
