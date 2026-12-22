// С1 и С2: жест через 2 и 3 своих планеты в чужую планету. Палец в центр цели (сдвиг 0) или мимо центра на 0,3 клетки (сдвиг 0.3).
// node s1_s2_zalp.mjs <сдвиг> <повторов на клетку> [поля через запятую] [законы через запятую: svoj,veter,net]
// Клетка таблицы: поле × закон × число планет жеста. Повтор: новая партия того же поля, жест A→B(→C)→X, удержание 150 мс, отрыв, ждём искры.
// Пишет /tmp/proverka_robot/s1_<сдвиг>.json.
import * as G from './garnes.mjs'; import fs from 'node:fs';
const [sdvigA, nA, polyaA, zakA] = process.argv.slice(2), sdvig = +(sdvigA || 0), N = +(nA || 20);
const POLYA = (polyaA || '4.2,7.1,7.3').split(','), ZAK = (zakA || 'bez,veter').split(',');
const Z = await G.zapusk(), vse = [];
for (const kl of POLYA) for (const zk of ZAK) {
  // «bez» — поле без ветра: 4.2 как есть (Попкорн), 7.x с ?zakon=net. «veter» — 4.2 с ?zakon=veter, 7.x как есть.
  const zakon = zk === 'veter' ? (kl === '4.2' ? 'veter' : null) : (kl === '4.2' ? null : 'net');
  const o = await G.otkryt(Z, kl, { zakon });
  for (const k of [2, 3]) {
    let rep = 0, popytok = 0;
    while (rep < N && popytok < N * 3) { popytok++;
      await G.zanovo(o); const P0 = await G.pole(o);
      const moi = P0.doma.filter(d => d.vlad === 1 && d.n >= 2), chuzhie = P0.doma.filter(d => d.vlad !== 1);
      if (moi.length < k) { console.log(kl, zk, 'своих мало', moi.length); break; }
      // пары (набор, цель): цель X видна по прямой из каждой планеты набора; путь пальца A→B(→C)→X не проходит у других своих (не набирает лишних)
      const rk = (await o.p.evaluate(() => window.__neon.P.popkorn ? window.__neon.P.popkorn.razmer : 1)), pary = [];
      const perest = (a, m) => m === 0 ? [[]] : a.flatMap((x, i) => perest([...a.slice(0, i), ...a.slice(i + 1)], m - 1).map(r => [x, ...r]));
      for (const nb of perest(moi, k)) for (const X of chuzhie) { if (!nb.every(d => G.vidit(P0.doma, d, X, 0.15, rk))) continue; const T = [...nb.map(d => [d.x, d.y]), [X.x, X.y]]; if (moi.some(q => !nb.includes(q) && G.doLomanoj(T, q) < (q.tip === 'hq' ? 0.98 : 0.74 * rk) * 0.9)) continue; pary.push([nb, X]); }
      if (!pary.length) { console.log(kl, zk, k, 'нет чистых пар'); break; }
      const Xs = [...new Set(pary.map(q => q[1]))], Xr = Xs[rep % Xs.length], nabory = pary.filter(q => q[1] === Xr), [nab, X] = nabory[Math.floor(rep / Xs.length) % nabory.length], A = nab[0]; /* цели по кругу, наборы планет по кругу внутри цели */
      const L = Math.hypot(X.x - A.x, X.y - A.y) || 1, s = rep % 2 ? 1 : -1;
      const tx = X.x + s * sdvig * -(X.y - A.y) / L, ty = X.y + s * sdvig * (X.x - A.x) / L;
      const hod0 = (await G.hody(o)).length;
      const kadr = rep < 2 ? `${G.OUT}/s1_${sdvig}_${kl}_${zk}_${k}_${rep}_do.png` : null;
      const zh = await G.zhest(o, [...nab.map(d => [d.x, d.y]), [tx, ty]], { ms: 450, derzhi: +(process.env.DERZHI || 150), kadr });
      const otz = zh.doOtryva.otz;
      if (kadr) { await o.p.waitForTimeout(600); await o.p.screenshot({ path: kadr.replace('_do', '_posle') }); }
      const prishli = await G.zhdatIskry(o, 1400), hod = (await G.hody(o)).slice(hod0), sv = G.svod(prishli);
      const ist = Object.keys(sv).map(Number), kuda = Object.fromEntries(ist.map(i => [i, G.glavnaya(sv[i])]));
      const odna = ist.length >= 2 && new Set(Object.values(kuda)).size === 1;
      const z = { kl, zk, k, rep, sdvig, veter: P0.veter, nab: nab.map(d => d.id), X: X.id, palec: [+tx.toFixed(2), +ty.toFixed(2)], hod, ist, kuda, sv, odna, prishli, pervayaV: kuda[A.id], vX: ist.filter(i => kuda[i] === X.id).length, otz, zh: zh.doOtryva, ved: zh.vedenie };
      if (ist.length < 2) { z.nezachet = 'стреляло планет < 2'; console.log('незачёт', JSON.stringify(z)); vse.push(z); continue; }
      vse.push(z); rep++;
      console.log(kl, zk, k, rep, 'жест', z.nab.join('+'), '→', X.id, '| ход', hod.join(' / '), '| куда', JSON.stringify(kuda), odna ? 'ОДНА' : 'РАЗОШЛИСЬ');
    }
  }
  await o.ctx.close();
}
await Z.stop();
fs.writeFileSync(`${G.OUT}/s1_${sdvig}${process.env.DERZHI ? '_d' + process.env.DERZHI : ''}.json`, JSON.stringify(vse));
const zach = vse.filter(z => !z.nezachet), kl = {};
for (const z of zach) { const key = `${z.kl} | ${z.zk} | ${z.k}`; const r = kl[key] = kl[key] || { n: 0, odna: 0, vsyaX: 0, pervayaX: 0 }; r.n++; r.odna += z.odna; r.vsyaX += z.vX === z.ist.length; r.pervayaX += z.pervayaV === z.X; }
console.log(`ПАСПОРТ: заказано ${POLYA.length} поля × ${ZAK.length} закона × 2 числа × ${N} повторов = ${POLYA.length * ZAK.length * 2 * N} жестов; вышло зачётных ${zach.length}, незачётных ${vse.length - zach.length}`);
console.log('поле | закон | планет | жестов | все в одну | все в цель X | первая в X');
for (const [k, r] of Object.entries(kl)) console.log(`${k} | ${r.n} | ${r.odna} (${(100 * r.odna / r.n).toFixed(0)} %) | ${r.vsyaX} | ${r.pervayaX}`);
