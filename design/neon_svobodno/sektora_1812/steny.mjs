import { igra, MESTA, klyuch } from '../pervye_boi_1812/vypusknik.mjs';
const out = []; for (const M of [32, 33, 37, 38, 40, 41, 42, 43, 44, 52, 59, 72, 78]) { const r = []; for (const ya of [10, 25, 40]) { let p = 0, t = 0; for (let s = 1; s <= 30; s++) { const q = igra(M, s, 150, 0, { th: 2, razb: 0.15, yadro: ya, popravka: true }); p += q.itog === 1; t += q.t; } r.push(Math.round(100 * p / 30) + '%/' + Math.round(t / 30) + 'с'); } out.push(`${klyuch(MESTA[M])}: Ядро от 10 → ${r[0]}, от 25 → ${r[1]}, от 40 → ${r[2]}`); }
console.log(out.join('\n'));
