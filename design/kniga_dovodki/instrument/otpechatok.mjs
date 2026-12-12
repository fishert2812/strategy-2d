// Отпечаток каждого уровня: поле на старте (как его ставит игра) и ход боя у робота «средний пальцем» (с «Дирижёром», как в игре).
// Запуск: [KONSTR=файл конструктора] node otpechatok.mjs <папка proby/neon> [партий, 12] <куда.json>. Игру не меняет.
import { readFileSync, writeFileSync } from 'node:fs';
const R = process.argv[2], { partiya, sobrat } = await import(R + '/progon_urovni.mjs'), { LYUDI } = await import(R + '/roboty.mjs');
const DZ = await import(R + '/dirizher.js'), DJ = JSON.parse(readFileSync(R + '/dirizher.json'));
const N = +(process.argv[3] || 12), rb = LYUDI['средний пальцем (2,5 с)'], out = [], sr = x => x.reduce((p, c) => p + c, 0) / (x.length || 1);
function uroven(kl, blk) { const { S, P, u } = sobrat(blk, 0, 3, 13, true), a = { w: 0, t: [], smen: [], centr: 0, chuzh: 0, zahv: 0 };
  const pole = { kl, imya: u && u.imya, pod: u && u.prikol && u.konstr && /\+/.test(u.prikol) ? u.prikol : '', cel: P.cel ? P.cel.tip : null, zakony: ['popkorn', 'kom', 'razgon', 'veter', 'kipyatok', 'syurpriz', 'obmen'].filter(z => P[z]), doma: S.doma.map(d => [+d.x.toFixed(2), +d.y.toFixed(2), d.tip, Math.round(d.n), d.vlad]) };
  for (let i = 0; i < N; i++) { const seed = 7919 * i + 13; let lid = 0, smen = 0;
    const sob = S => { let m = 0, v = 0; for (const d of S.doma) { if (d.vlad === 1) m += d.n; else if (d.vlad === 2) v += d.n; } const dol = m / (m + v || 1), l = dol > 0.56 ? 1 : dol < 0.44 ? 2 : lid; if (l !== lid) { if (lid) smen++; lid = l; } // смена лидера: доля сил игрока перешла 44–56 %
      for (const e of S.sob) if (e.tip === 'zahvat' && (e.vlad ?? e.kto) === 1) { const d = S.doma[e.dom]; a.zahv++; if (Math.abs(d.x) < 1.2) a.centr++; if (d.y > 0.5) a.chuzh++; } };
    const q = partiya(blk, 0, 3, rb(seed), seed, true, { DZ, DJ, sob }); a.w += q.win; a.t.push(q.t); a.smen.push(smen); }
  out.push({ ...pole, boj: { pobed: Math.round(a.w / N * 100), dlina: Math.round(sr(a.t)), smen: +sr(a.smen).toFixed(2), centr: Math.round(a.centr / (a.zahv || 1) * 100), chuzh: Math.round(a.chuzh / (a.zahv || 1) * 100) } }); }
for (let b = 1; b <= 15; b++) { for (let u = 0; u < 5; u++) uroven(b + '.' + (u + 1), { blok: b, uroven: u, proigr: 0, vBloke: 0, boss: 0 }); if (b % 3 === 0) uroven('С' + b / 3, { blok: b + 1, uroven: 0, proigr: 0, vBloke: 0, boss: b / 3 }); else out.push(null); }
writeFileSync(process.argv[4], JSON.stringify(out)); console.log(`ПАСПОРТ отпечатка: заказано 80 мест × ${N} партий; вышло ${out.filter(Boolean).length} мест → ${process.argv[4]}`);
