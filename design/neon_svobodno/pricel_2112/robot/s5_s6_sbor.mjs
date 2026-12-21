// С5: жест от своей планеты A к дальней чужой цели X; путь пальца проходит мимо своего Ядра на f радиусов Ядра от его центра
//     (f = 0,3; 0,5; 0,7; 0,9; 1,1). Меряем: вошло ли Ядро в жест (строка «ход», искры из Ядра, число на Ядре упало).
// С6: один и тот же путь A → B → C → X за 120 мс (быстро) и за 800 мс (медленно). Меряем: одинаков ли набор планет жеста.
// node s5_s6_sbor.mjs <С5|С6> <повторов> [поля]
import * as G from './garnes.mjs'; import fs from 'node:fs';
const [sc, nA, polyaA] = process.argv.slice(2), N = +(nA || 4), POLYA = (polyaA || '4.2,7.1,7.3').split(',');
const Z = await G.zapusk(), vse = [];
const hodIst = h => { const m = h.find(s => /→/.test(s)); return m ? m.split('→')[0].split(/[+,]/).map(Number) : []; };
for (const kl of POLYA) { const o = await G.otkryt(Z, kl);
  if (sc === 'С5') for (const f of [0.3, 0.5, 0.7, 0.9, 1.1]) for (let rep = 0; rep < N; rep++) {
    await G.zanovo(o); const P0 = await G.pole(o), hq = P0.doma.find(d => d.vlad === 1 && d.tip === 'hq');
    const moi = P0.doma.filter(d => d.vlad === 1 && d !== hq && d.n >= 2), chuzhie = P0.doma.filter(d => d.vlad !== 1 && d.y > hq.y + 3);
    const A = moi[rep % moi.length], X = chuzhie[(rep * 3 + 1) % chuzhie.length];
    // точка мимо Ядра: сбоку от Ядра, со стороны A (палец «огибает» Ядро снизу-сбоку и идёт к цели)
    const sx = A.x >= hq.x ? 1 : -1, Pt = [hq.x + sx * f * hq.r, hq.y];
    const n0 = hq.n, hod0 = (await G.hody(o)).length;
    const kadr = rep === 0 && f === 0.5 ? `/tmp/proverka_robot/С5_${kl}_f${f}_do.png` : null;
    await G.zhest(o, [[A.x, A.y], Pt, [X.x, X.y]], { ms: 500, derzhi: 150, kadr });
    if (kadr) { await o.p.waitForTimeout(600); await o.p.screenshot({ path: kadr.replace('_do', '_posle') }); }
    const prishli = await G.zhdatIskry(o, 1400), hod = (await G.hody(o)).slice(hod0), ist = Object.keys(G.svod(prishli)).map(Number), P1 = await G.pole(o);
    const vZheste = hodIst(hod).includes(hq.id), strelyalo = ist.includes(hq.id);
    vse.push({ sc, kl, f, rep, A: A.id, X: X.id, hq: hq.id, rHq: hq.r, hod, ist, vZheste, strelyalo, nDo: n0, nPosle: P1.doma[hq.id].n });
    console.log(sc, kl, 'f', f, rep, '| A', A.id, '→', X.id, '| ход', hod.join(' / '), '| Ядро в жесте', vZheste, 'стреляло', strelyalo, 'n', n0.toFixed(1), '→', P1.doma[hq.id].n.toFixed(1));
  }
  if (sc === 'С6') { await G.zanovo(o); const P0 = await G.pole(o), moi = P0.doma.filter(d => d.vlad === 1), chuzhie = P0.doma.filter(d => d.vlad !== 1);
    // пути: все упорядоченные тройки своих (или пары, если своих 2) и цель, видная из последней
    const puti = []; for (const a of moi) for (const b of moi) for (const c of moi) if (a !== b && b !== c && a !== c) for (const X of chuzhie) if (G.vidit(P0.doma, c, X, 0.15)) puti.push([a, b, c, X]);
    if (!puti.length) { console.log(kl, 'нет путей С6'); await o.ctx.close(); continue; }
    for (let rep = 0; rep < N; rep++) { const [a, b, c, X] = puti[(rep * 5) % puti.length];
      for (const [vid, ms] of [['быстро', 120], ['медленно', 800]]) {
        await G.zanovo(o); const hod0 = (await G.hody(o)).length;
        const r = await G.zhest(o, [[a.x, a.y], [b.x, b.y], [c.x, c.y], [X.x, X.y]], { ms, derzhi: 150 });
        await G.zhdatIskry(o, 1200); const hod = (await G.hody(o)).slice(hod0), nab = hodIst(hod);
        vse.push({ sc, kl, rep, vid, ms, put: [a.id, b.id, c.id, X.id], nab, sobytij: r.n, ved: Math.round(r.vedenie), hod });
        console.log(sc, kl, rep, vid, ms, 'мс | путь', [a.id, b.id, c.id].join('+'), '→', X.id, '| набор', nab.join('+'), '| событий', r.n, 'ведение', Math.round(r.vedenie), 'мс');
      } } }
  await o.ctx.close(); }
await Z.stop(); fs.writeFileSync(`/tmp/proverka_robot/${sc === 'С5' ? 's5' : 's6'}.json`, JSON.stringify(vse));
if (sc === 'С5') { console.log(`ПАСПОРТ С5: заказано ${POLYA.length} поля × 5 отступов × ${N} = ${POLYA.length * 5 * N} жестов; вышло ${vse.length}`); console.log('f (доля радиуса Ядра) | жестов | Ядро вошло в жест | Ядро стреляло');
  for (const f of [0.3, 0.5, 0.7, 0.9, 1.1]) { const q = vse.filter(z => z.f === f); console.log(`${f} | ${q.length} | ${q.filter(z => z.vZheste).length} | ${q.filter(z => z.strelyalo).length}`); } }
else { const pary = {}; for (const z of vse) (pary[z.kl + z.rep] = pary[z.kl + z.rep] || {})[z.vid] = z; const P = Object.values(pary).filter(p => p['быстро'] && p['медленно']);
  const odin = P.filter(p => p['быстро'].nab.slice().sort().join() === p['медленно'].nab.slice().sort().join()).length;
  console.log(`ПАСПОРТ С6: заказано ${POLYA.length} поля × ${N} путей × 2 скорости = ${POLYA.length * N * 2} жестов; вышло ${vse.length}`);
  console.log(`наборы равны: ${odin} из ${P.length}; полный набор (3 планеты) быстро: ${P.filter(p => p['быстро'].nab.length === 3).length} из ${P.length}, медленно: ${P.filter(p => p['медленно'].nab.length === 3).length} из ${P.length}`); }
