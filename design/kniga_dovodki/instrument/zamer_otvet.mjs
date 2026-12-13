// Замер блока 3 книги доводки: «Ответ стража» на втором поле. Игру не меняет.
//   node design/kniga_dovodki/instrument/zamer_otvet.mjs [боёв на строку, 150] [K первых захватов, 3] [множитель гарнизона, 2] [прибавка, 6]
// Бой = поле 1, потом поле 2 того же стража, как в игре («Дирижёр», поля конструктора, мера игрока средняя).
// Ответ: K ничьих планет, которые игрок взял первыми на поле 1, на поле 2 (по зеркалу) получают гарнизон × множитель + прибавка.
// Два робота одного темпа и одной доли глупых ходов. «Привычка» открывает поле 2 теми же целями, что поле 1 (так играет живой игрок по письмам 13.12).
// «Знание» с первого хода считает цели заново. Мера книги: знание окупается, если «знание» − «привычка» ≥ +15 п. при включённом ответе,
// Вклад ответа = разница с ответом − разница без ответа (привычка сама по себе играет дебют хуже). Ответ не облегчение, если «знание» с ответом ≤ «знание» без ответа + 10 п.
import { readFileSync } from 'node:fs';
const N = new URL('../../../proby/neon/', import.meta.url), J = f => JSON.parse(readFileSync(new URL(f, N)));
const { sobrat } = await import(new URL('progon_urovni.mjs', N)); const { shag, poslat } = await import(new URL('sim.js', N));
const { LYUDI } = await import(new URL('roboty.mjs', N)); const MK = await import(new URL('merka.js', N)); const DZ = await import(new URL('dirizher.js', N));
const MJ = J('merka.json'), NJ = J('natyag.json'), DJ = J('dirizher.json'), dir = { DZ, DJ };
const BOEV = +(process.argv[2] || 150), K = +(process.argv[3] || 3), MN = +(process.argv[4] || 2), PR = +(process.argv[5] || 6), TH = +(process.env.TH || 0);
const ROB = process.env.ROBOT || 'средний пальцем (2,5 с)', temp0 = MK.novoe(MJ).temp;
function boj(boss, faza, seed, robot, pered, sled) { // pered(S) — правка поля до боя; sled — массив: сюда пишем порядок захватов игрока
  const blk = { blok: 3 * boss + 1, uroven: 0, proigr: 0, vBloke: 0, boss, faza }, { S, P, nt } = sobrat(blk, TH, temp0, seed, true, dir, 'rovnyj'); if (pered) pered(S);
  const nach = S.doma.map(d => d.vlad); let t = 2;
  while (!S.itog && S.t < 300) { shag(S, P, 1 / 30); DZ.shag(DJ, MJ, NJ, nt, S, P, 1 / 30); S.sob.length = 0;
    if (sled) for (const d of S.doma) if (d.vlad === 1 && nach[d.id] === 0 && !sled.includes(d.id)) sled.push(d.id);
    t -= 1 / 30; if (t <= 0) { t = robot(S, P); MK.kas(MJ, S); } }
  return { win: S.itog === 1, t: S.t, S };
}
const zerk = (S1, S2, id) => { const a = S1.doma[id]; let luch = null, m = 1e9; for (const d of S2.doma) { if (d.vlad !== 0) continue; const r = Math.hypot(d.x + a.x, d.y - a.y) + (d.tip === a.tip ? 0 : 0.5); if (r < m) { m = r; luch = d; } } return luch; };
let zr = 1; const sl = () => (zr = (zr * 16807) % 2147483647) / 2147483647; // свой счётчик случая: замер повторяется число в число
const privychka = (baza, celi) => (S, P) => { while (celi.length && S.doma[celi[0]].vlad === 1) celi.shift(); if (!celi.length || S.t > 25) return baza(S, P);
  const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 2).sort((a, b) => b.n - a.n); if (!moi.length) return baza(S, P); poslat(S, P, moi[0].id, celi[0]); return 2.5 * (0.6 + sl() * 0.8); };
console.log(`ПАСПОРТ: заказано боёв ${BOEV} на строку, робот «${ROB}», мера игрока ${TH}, ответ: первые ${K} захвата × ${MN} + ${PR}`);
for (let boss = 1; boss <= 5; boss++) { const sch = { p0: [0, 0], z0: [0, 0], p1: [0, 0], z1: [0, 0] }; let dl = 0, pole1 = 0;
  for (let i = 0; i < BOEV; i++) { const sd = 7000 + i * 13, sled = [], r1 = boj(boss, 0, sd, LYUDI[ROB](sd), null, sled); pole1 += +r1.win; const perv = sled.slice(0, K);
    for (const otvet of [0, 1]) for (const kto of ['p', 'z']) { let celi = [];
      const pered = S2 => { const z = perv.map(id => zerk(r1.S, S2, id)).filter(Boolean); celi = z.map(d => d.id); if (otvet) for (const d of z) d.n = Math.round(d.n * MN + PR); };
      const baza = LYUDI[ROB](sd + 5), r2 = boj(boss, 1, sd + 1, kto === 'p' ? (S, P) => privychka(baza, celi)(S, P) : baza, pered, null);
      const k = kto + otvet; sch[k][0] += +r2.win; sch[k][1]++; if (k === 'z1' && r2.win) dl += r2.t; } }
  const pc = k => Math.round(100 * sch[k][0] / sch[k][1]);
  console.log(`страж ${boss}: поле 1 побед ${Math.round(100 * pole1 / BOEV)} % · поле 2 без ответа: привычка ${pc('p0')} %, знание ${pc('z0')} % (разница ${pc('z0') - pc('p0')} п.) · с ответом: привычка ${pc('p1')} %, знание ${pc('z1')} % (разница ${pc('z1') - pc('p1')} п.) · вклад ответа ${pc('z1') - pc('p1') - pc('z0') + pc('p0')} п. · облегчение ${pc('z1') - pc('z0')} п. · победа знания за ${Math.round(dl / (sch.z1[0] || 1))} с`); }
