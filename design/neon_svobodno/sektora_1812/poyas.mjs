// Сектор 2 «Пояс»: перебор чисел «что если» на долгих боях. node poyas.mjs "сжатие_с,тает_с,броня_Ядра,прошивка" [места через запятую] [партий=30]
import { igra, MESTA, klyuch } from '../pervye_boi_1812/vypusknik.mjs';
const [szh, za, br, pg] = (process.argv[2] || '60,20,1.5,2').split(',').map(Number), mesta = (process.argv[3] || '16,18,22,26,28,76').split(',').map(Number), N = +(process.argv[4] || 30);
const nastroj = P => { P.svob.szhatie.s = szh; P.svob.szhatie.za_s = za; if (P.popkorn) P.doma.hq.bronya = br; P.svob.proshivka.garnizon = pg; };
const out = []; let sp = 0, s50 = 0, s90 = 0, sn = 0;
for (const M of mesta) { let p = 0, nich = 0; const t = []; for (let s = 1; s <= N; s++) { const q = igra(M, s, 150, 0, { th: 1.4, razb: 0.15, yadro: 10, nastroj }); p += q.itog === 1; nich += !q.itog; if (q.itog === 1) t.push(q.t); } t.sort((a, b) => a - b);
  const p50 = t.length ? Math.round(t[t.length >> 1]) : 0, p90 = t.length ? Math.round(t[Math.floor(t.length * 0.9)]) : 0; sp += p / N; s50 += p50; s90 += p90; sn += nich;
  out.push(`${klyuch(MESTA[M])}:${Math.round(100 * p / N)}%/${p50}/${p90}/н${nich}`); }
console.log(`[${process.argv[2]}] побед ${Math.round(100 * sp / mesta.length)}% p50 ${Math.round(s50 / mesta.length)} p90 ${Math.round(s90 / mesta.length)} ничьих ${sn} | ` + out.join(' '));
