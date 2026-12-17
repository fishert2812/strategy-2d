// Замер блока 3 книги доводки: стражи против пятых уровней своих секторов, как в игре (Дирижёр, Режиссёр, поля конструктора).
//   DIR=1 POHOD_DIR=1 REZH=1 node design/kniga_dovodki/instrument/zamer_strazhi.mjs [походов на робота, 8]
// Печатает по каждому роботу: доля побед, середина длины победы, доля «с первой попытки», наименьшая доля сил — для уровней N.5 и обоих полей стража.
// Игру не меняет.
const { pohod, ROBOTY } = await import(new URL('../../../proby/neon/progon_urovni.mjs', import.meta.url));
const N = +(process.argv[2] || 8), sred = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] || 0;
const mesta = []; for (let k = 1; k <= 5; k++) mesta.push(3 * k - 2 + '.5', 3 * k - 1 + '.5', 3 * k + '.5', 'B' + k, 'B' + k + 'b');
console.log(`ПАСПОРТ: заказано походов ${N} на робота, мест ${mesta.length} (пятые уровни 15 блоков и 5 стражей по два поля)`);
for (const [im, rb] of Object.entries(ROBOTY)) { const z = [], per = {}; let proshli = 0;
  for (let k = 0; k < N; k++) { const p = pohod(rb, 1000 * k + 11, true, 1500); proshli += +p.proshel; let pred = null, n = 0;
    for (const q of p.zap) { if (q.kl !== pred) { if (pred && mesta.includes(pred)) (per[pred] = per[pred] || []).push(n === 1 ? 1 : 0); pred = q.kl; n = 0; } n++; if (mesta.includes(q.kl)) z.push(q); }
    if (pred && mesta.includes(pred)) (per[pred] = per[pred] || []).push(n === 1 ? 1 : 0); }
  console.log(`${im}: дошли до конца похода ${proshli} из ${N}`);
  for (const k of mesta) { const a = z.filter(q => q.kl === k), w = a.filter(q => q.win); if (!a.length) { console.log(`  ${k.padEnd(5)} нет партий`); continue; }
    console.log(`  ${k.padEnd(5)} побед ${String(Math.round(100 * sred(a.map(q => +q.win)))).padStart(3)} % · с первой попытки ${String(Math.round(100 * sred(per[k] || []))).padStart(3)} % · победа за ${String(Math.round(med(w.map(q => q.t)))).padStart(3)} с · доля сил мин ${sred(w.map(q => q.minDol)).toFixed(2)} · партий ${a.length}`); } }
