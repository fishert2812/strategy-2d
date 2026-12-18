// «Что если» на одном бою: node esli.mjs место мера "тело функции (P, S)" [партий=40] — два робота (порог Ядра 10 и 25), победы и длина побед.
import { igra, MESTA, klyuch, MJ } from '../pervye_boi_1812/vypusknik.mjs';
const M = +process.argv[2], th = +process.argv[3], f = process.argv[4] ? new Function('P', 'S', process.argv[4]) : null, N = +(process.argv[5] || 40), o = []; if (process.env.B != null) MJ.trudnost_ur[klyuch(MESTA[M])] = +process.env.B; // B — число трудности боя вместо записанного
for (const ya of [10, 25]) { let p = 0, n = 0; const t = []; for (let s = 1; s <= N; s++) { const q = igra(M, s, 150, 0, { th, razb: 0.15, yadro: ya, nastroj: f }); p += q.itog === 1; n += !q.itog; if (q.itog === 1) t.push(q.t); } t.sort((a, b) => a - b);
  o.push(`порог ${ya}: ${Math.round(100 * p / N)}% p50 ${t.length ? Math.round(t[t.length >> 1]) : '-'} p90 ${t.length ? Math.round(t[Math.floor(t.length * 0.9)]) : '-'} ничьих ${n}`); }
console.log(klyuch(MESTA[M]), 'мера', th, '|', o.join(' | '), '|', (process.argv[4] || 'как есть') + (process.env.B != null ? ' B=' + process.env.B : ' b=' + MJ.trudnost_ur[klyuch(MESTA[M])]));
