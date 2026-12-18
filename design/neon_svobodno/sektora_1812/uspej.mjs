// Бои «Успей»: сколько длится бой и сколько побед при другой цели n. node uspej.mjs [партий]. Места 19 (4.5) и 29 (6.5).
import { igra, MESTA, klyuch } from '../pervye_boi_1812/vypusknik.mjs';
const N = +process.argv[2] || 40;
for (const M of [19, 29]) for (const n of [0, 9, 10, 12]) for (const [imya, o] of [['обычный', {}], ['бережёт Ядро', { yadro: 25 }], ['осторожный', { ostor: true }]]) {
  let p = 0, c0 = 0; const t = []; for (let s = 1; s <= N; s++) { const q = igra(M, s, 120, 0, { th: 1.6, razb: 0.15, ...o, nastroj: P => { c0 = P.cel.n; if (n) P.cel.n = n; } }); if (q.itog === 1) { p++; t.push(q.t); } } t.sort((a, b) => a - b);
  console.log(`${klyuch(MESTA[M])} цель ${n || c0 + ' (как есть)'}, ${imya}: побед ${Math.round(100 * p / N)} %, половина к ${t.length ? Math.round(t[t.length >> 1]) : '-'} с, 90 % к ${t.length ? Math.round(t[Math.floor(t.length * .9)]) : '-'} с`); }
