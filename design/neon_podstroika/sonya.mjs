// Первые партии нового игрока в «Неоне» как в игре (Неон 110: блоки, «Мерка», авторские поля) — роботами-новичками.
// node design/neon_podstroika/sonya.mjs [серий] [партий]. Печатает по номеру партии: долю побед, натяг x, паузу бота, запас искр, меру th.
// Темп игрока в игре меряется касаниями (merka.kas); роботы касаний не дают, поэтому темп стоит на стартовых 3 с — как у живого
// новичка в первой партии и у любого, кто думает дольше 8 с между касаниями (такие паузы «Мерка» не считает).
import { partiya } from '../../proby/neon/progon_urovni.mjs';
import * as MK from '../../proby/neon/merka.js';
import * as BL from '../../proby/neon/blok.js';
import { readFileSync } from 'node:fs';
const MJ = JSON.parse(readFileSync(new URL('../../proby/neon/merka.json', import.meta.url)));
const SER = +(process.argv[2] || 40), N = +(process.argv[3] || 8);
const ROB = { 'новичок (ход раз в 8 с, 40 % ходов наугад)': [8, 0.4], 'слабый (10 с, 60 %)': [10, 0.6], 'очень слабый (12 с, 75 %)': [12, 0.75], 'средний (3 с, 15 %)': [3, 0.15] };
for (const [im, rb] of Object.entries(ROB)) {
  const po = Array.from({ length: N }, () => ({ w: 0, n: 0, x: 0, d: 0, z: 0, th: 0, t: 0 })); let dvaPodryad = 0;
  for (let k = 0; k < SER; k++) { let blk = { blok: 1, uroven: 0, proigr: 0, vBloke: 0, boss: 0 }, ms = MK.novoe(MJ); const itogi = [];
    for (let i = 0; i < N; i++) { const r = partiya(blk, ms.th, ms.temp, rb, 1000 * k + 11 + i * 7, true), R = MK.rychagi(MJ, JSON.parse(readFileSync(new URL('../../proby/neon/natyag.json', import.meta.url))), r.x, ms.temp);
      const p = po[i]; p.n++; p.w += r.win; p.x += r.x; p.d += R.dumaet_s; p.z += R.zapas; p.t += r.t; itogi.push(r.win);
      ms = MK.posle(MJ, ms, { pobeda: r.win, minDol: r.minDol, maxDol: r.maxDol, x: r.x, b: r.b }, r.S); p.th += ms.th; blk = BL.posle(blk, r.win).sost; }
    if (!itogi[0] && !itogi[1]) dvaPodryad++; }
  console.log(`\n${im}: первые 2 партии проиграны подряд в ${Math.round(dvaPodryad / SER * 100)} % серий`);
  console.log('партия\tпобед\tнатяг x\tпауза бота, с\tзапас искр\tмера th после\tдлина, с');
  po.forEach((p, i) => console.log(`${i + 1}\t${Math.round(p.w / p.n * 100)} %\t${(p.x / p.n).toFixed(2)}\t${(p.d / p.n).toFixed(1)}\t${(p.z / p.n).toFixed(1)}\t${(p.th / p.n).toFixed(2)}\t${Math.round(p.t / p.n)}`));
}
