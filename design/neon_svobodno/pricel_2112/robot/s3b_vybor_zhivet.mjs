// С3б (дополнение к С3): живёт ли выбор долго. Тычок в свою A → пауза 1, 3, 6 с (время игры ×2 при ?skorost=2) → палец на край своей B (+0,2 клетки)
// и жест к цели X. Меряем: из какой планеты ушёл залп. Отдельно — яркость кольца выбора на кадре (кадр после паузы, до касания B).
// node s3b_vybor_zhivet.mjs <повторов> [поля]
import * as G from './garnes.mjs'; import fs from 'node:fs';
const [nA, polyaA] = process.argv.slice(2), N = +(nA || 3), POLYA = (polyaA || '4.2,7.1,7.3').split(',');
const Z = await G.zapusk(), vse = [];
for (const kl of POLYA) { const o = await G.otkryt(Z, kl);
  for (const pauza of [1000, 3000, 6000]) for (let rep = 0; rep < N; rep++) {
    await G.zanovo(o); const P0 = await G.pole(o), moi = P0.doma.filter(d => d.vlad === 1 && d.n >= 2), chuzhie = P0.doma.filter(d => d.vlad !== 1);
    const pary = []; for (const A of moi) for (const B of moi) if (A !== B) for (const X of chuzhie) if (G.vidit(P0.doma, B, X, 0.15)) pary.push([A, B, X]);
    const [A, B, X] = pary[(rep * 5 + 1) % pary.length];
    const L = Math.hypot(X.x - B.x, X.y - B.y), kx = B.x + (X.x - B.x) / L * (B.r + 0.2), ky = B.y + (X.y - B.y) / L * (B.r + 0.2);
    const hod0 = (await G.hody(o)).length; await G.tychok(o, [A.x, A.y], { ms: 100, sdvig: [0.1, 0] }); await o.p.waitForTimeout(pauza);
    if (rep === 0 && pauza === 3000) await o.p.screenshot({ path: `/tmp/proverka_robot/С3б_${kl}_vybor_cherez_3s.png` });
    await G.zhest(o, [[kx, ky], [X.x, X.y]], { ms: 400, derzhi: 150 });
    const prishli = await G.zhdatIskry(o, 1400), hod = (await G.hody(o)).slice(hod0), ist = Object.keys(G.svod(prishli)).map(Number);
    vse.push({ kl, pauza, rep, A: A.id, B: B.id, X: X.id, hod, ist, izA: ist.includes(A.id) && !ist.includes(B.id) });
    console.log('С3б', kl, 'пауза', pauza, rep, '| A', A.id, 'B', B.id, '→', X.id, '| ход', hod.join(' / '), '|', ist.includes(A.id) && !ist.includes(B.id) ? 'ИЗ ВЫБРАННОЙ A' : 'из ' + ist.join('+'));
  }
  await o.ctx.close(); }
await Z.stop(); fs.writeFileSync('/tmp/proverka_robot/s3b.json', JSON.stringify(vse));
console.log(`ПАСПОРТ С3б: заказано ${POLYA.length * 3 * N}; вышло ${vse.length}`); for (const p of [1000, 3000, 6000]) { const q = vse.filter(z => z.pauza === p); console.log(`пауза ${p} мс: залп из выбранной A ${q.filter(z => z.izA).length} из ${q.length}`); }
