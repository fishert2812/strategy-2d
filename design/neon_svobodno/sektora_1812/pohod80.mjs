// Весь поход (75 боёв и 5 стражей) с живой «Меркой»: мера игрока растёт от побед и падает от поражений, как в игре. На бой до POP попыток; не взял — идём дальше (считаем стеной).
// node pohod80.mjs семя_от семя_до [порог_Ядра=25] [попыток=5]  → строки JSON по боям (сложить itog80.mjs). env KOREN — другая копия игры.
import { igra, MJ, MESTA, klyuch } from '../pervye_boi_1812/vypusknik.mjs';
import { fileURLToPath } from 'node:url';
const K = process.env.KOREN || fileURLToPath(new URL('../../..', import.meta.url)), MK = await import(K + '/proby/neon/svobodno/merka.js'), BL = await import(K + '/proby/neon/svobodno/blok.js');
const [OT = 1, DO = 10, YA = 25, POP = 5] = process.argv.slice(2).map(Number), mesta = []; for (let q = 0; q < 5; q++) { for (let m = 15 * q; m < 15 * q + 15; m++) mesta.push(m); mesta.push(75 + q); }
if (process.env.TAB) Object.assign(MJ.trudnost_ur, JSON.parse((await import('node:fs')).readFileSync(process.env.TAB, 'utf8'))); // TAB — файл с числами трудности вместо записанных
const BP = process.env.BRONYA_POPKORN, nastroj = BP ? P => { if (P.popkorn) P.doma.hq.bronya = +BP; } : null; // броня Ядра на полях крошек «что если»
const st = {};
for (let s = OT; s <= DO; s++) { let sost = MK.novoe(MJ);
  for (const M of mesta) { const e = st[M] || (st[M] = { k: klyuch(MESTA[M]), n: 0, p1: 0, p3: 0, vz: 0, pop: 0, th: 0, t: [], dolgo: 0, igr: 0 }); let vzyat = 0, n = 0;
    for (let k = 0; k < POP && !vzyat; k++) { n++; const blk = { ...MESTA[M], proigr: k }, uu = blk.boss ? 'boss' : blk.uroven, b = MK.trudnost(MJ, BL.stupen(blk), blk.boss ? 'b' : uu === 0 ? 'u' : uu === 4 ? 'c' : 'p', klyuch(blk)), x = MK.natyag(MJ, sost.th, uu, b, k, MK.blokNomer(blk));
      const q = igra(M, s * 131 + M * 7 + k, 150, k, { th: sost.th, razb: 0.15, yadro: YA, nastroj }); vzyat = q.itog === 1 ? 1 : 0; e.igr++; if (q.t > 120) e.dolgo++; if (vzyat) e.t.push(Math.round(q.t));
      sost = MK.posle(MJ, sost, { pobeda: !!vzyat, minDol: 0.6, maxDol: 0.3, x, b }, null); }
    e.n++; e.p1 += n === 1 && vzyat; e.p3 += n <= 3 && vzyat; e.vz += vzyat; e.pop += n; e.th += sost.th; } }
console.log(JSON.stringify(st));
