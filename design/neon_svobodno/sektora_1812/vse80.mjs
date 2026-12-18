import { igra, MJ, MESTA, klyuch } from '../pervye_boi_1812/vypusknik.mjs';
const N = 30, TH = +(process.env.TH || 2), a = +process.argv[2], b = +process.argv[3], out = [];
for (let M = a; M < b; M++) { let p = 0, t = 0; for (let s = 1; s <= N; s++) { const q = igra(M, s, 150, 0, { th: TH, razb: 0.15 }); if (q.itog === 1) p++; t += q.t; } out.push(`${klyuch(MESTA[M])}:${Math.round(100 * p / N)}%/${Math.round(t / N)}с(${MJ.trudnost_ur[klyuch(MESTA[M])]})`); }
console.log(out.join('  '));
