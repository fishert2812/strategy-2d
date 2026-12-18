// Сторож полей похода под свободный выстрел (18.12; разбор — design/neon_svobodno/ariz_sektora_1812.md).
// 1. Закон «Первый залп берёт»: в каждом бою похода первый залп своего Ядра берёт хотя бы одну видимую ничью планету. В 16 боях он только размягчал её для соперника —
//    список этих боёв совпал со списком стен похода (5.4, 8.4, 9.1, 9.3, 9.5, 12.5…). Самопроверка: прежнее поле 9.3 (Фермы по 15) обязано дать нарушение.
// 2. Сектор 2 «Пояс» не тянется и не кончается пустышкой: на полях крошек броня Ядра 1,15 (была 1,5 — Ядро крошками не бралось до «сжатия», половина побед шла 90 с; при броне 1 бой 6.1 кончался за 14 с).
//    Самопроверка: с бронёй 1,5 те же партии обязаны быть длиннее, с бронёй 1 в бою 6.1 обязаны пойти победы быстрее 25 с.
// node proby/neon/svobodno/test_svob_sektora.mjs — без браузера, ≈15 с.
import { igra, MESTA, klyuch } from '../../../design/neon_svobodno/pervye_boi_1812/vypusknik.mjs';
import { pervyj, UJ } from '../../../design/neon_svobodno/sektora_1812/pervyj.mjs';
let oshibok = 0, shagov = 0; const ok = (u, t) => { shagov++; if (!u) { oshibok++; console.log('  ПРОВАЛ: ' + t); } };
const plohie = []; for (let M = 0; M < 80; M++) { const q = pervyj(M); if (!q.ok) plohie.push(`${klyuch(MESTA[M])} (залп ${q.z}, нужно ${q.nado})`); }
ok(!plohie.length, `первый залп Ядра не берёт ни одной видимой ничьей планеты: ${plohie.join(', ')} — игрок размягчает планету для соперника; поставь ближней планете гарнизон меньше залпа`);
{ const U = JSON.parse(JSON.stringify(UJ)); for (const e of U.bloki[8].urovni[2].doma) if (e[2] === 'korzina' && e[4]) e[3] = 15; ok(!pervyj(42, U).ok, 'самопроверка: прежнее поле 9.3 с Фермами по 15 обязано нарушать закон «Первый залп берёт»'); }
const N = 24, boj = (M, br) => { const t = []; for (let s = 1; s <= N; s++) { const q = igra(M, s, 150, 0, { th: 1.6, razb: 0.15, nastroj: br ? P => { P.doma.hq.bronya = br; } : null }); if (q.itog === 1) t.push(q.t); } t.sort((a, b) => a - b); return { med: t.length >= N / 3 ? t[t.length >> 1] : 999, bystro: t.filter(x => x < 25).length / N }; }, pasp = [];
for (const [M, kl] of [[22, '5.3'], [25, '6.1']]) { const stalo = boj(M), bylo = boj(M, 1.5), golo = boj(M, 1); pasp.push(`${kl}: ${stalo.med.toFixed(0)} с, быстрее 25 с ${(100 * stalo.bystro).toFixed(0)} % (с бронёй 1,5 — ${bylo.med.toFixed(0)} с; с бронёй 1 быстрых ${(100 * golo.bystro).toFixed(0)} %)`);
  ok(stalo.med <= 80, `бой ${kl} (поле крошек): половина побед робота длиннее ${stalo.med.toFixed(0)} с, нужно не длиннее 80 с`);
  if (kl === '5.3') ok(bylo.med >= stalo.med + 15, `самопроверка: с бронёй Ядра 1,5 бой ${kl} обязан тянуться заметно дольше, вышло ${bylo.med.toFixed(0)} с против ${stalo.med.toFixed(0)} с`);
  ok(stalo.bystro <= 0.34, `бой ${kl}: побед-пустышек (быстрее 25 с) ${(100 * stalo.bystro).toFixed(0)} % партий, нужно не больше трети`);
  if (kl === '6.1') ok(golo.bystro >= 0.5, `самопроверка: с бронёй Ядра 1 бой 6.1 обязан кончаться пустышкой, вышло быстрых побед ${(100 * golo.bystro).toFixed(0)} %`); }
// 3. «Сжатие» на полях крошек идёт с 30-й секунды (popkorn.szhatie), на обычных полях — с 60-й. Бой 6.4 «Мост»: половина побед не длиннее 85 с. Самопроверка: с общим сжатием (60 с) тот же бой длиннее на 15 с и больше.
{ const { szhatie } = await import('./sim.js'), { sobrat } = await import('../../../design/neon_svobodno/polya/pole_ur.mjs'), Pk = sobrat(UJ, { ...MESTA[28] }, 1, { th: 1.5 }).P, Po = sobrat(UJ, { ...MESTA[40] }, 1, { th: 1.5 }).P;
  ok(szhatie(Pk, 31) > 0 && szhatie(Pk, 29) === 0, `на поле крошек (6.4) сжатие обязано начаться на 30-й секунде: на 29-й ${szhatie(Pk, 29)}, на 31-й ${szhatie(Pk, 31)}`);
  ok(szhatie(Po, 45) === 0 && szhatie(Po, 61) > 0, `на обычном поле (9.1) сжатие обязано остаться на 60-й секунде: на 45-й ${szhatie(Po, 45)}, на 61-й ${szhatie(Po, 61)}`);
  const m = f => { const t = []; for (let s = 1; s <= N; s++) { const q = igra(28, s, 150, 0, { th: 1.6, razb: 0.15, nastroj: f }); if (q.itog === 1) t.push(q.t); } t.sort((a, b) => a - b); return t.length >= N / 3 ? t[t.length >> 1] : 999; }, stalo = m(null), bylo = m(P => { delete P.popkorn.szhatie; }); pasp.push(`6.4: ${stalo.toFixed(0)} с (с общим сжатием — ${bylo.toFixed(0)} с)`);
  ok(stalo <= 85, `бой 6.4: половина побед робота длиннее ${stalo.toFixed(0)} с, нужно не длиннее 85 с`); ok(bylo >= stalo + 15, `самопроверка: с общим сжатием (60 с) бой 6.4 обязан тянуться дольше, вышло ${bylo.toFixed(0)} с против ${stalo.toFixed(0)} с`); }
console.log(`паспорт: заказано 80 мест похода на закон первого залпа и по ${N} партий робота на боях 5.3 и 6.1 с бронёй Ядра 1,15, 1,5 и 1; вышло: нарушений закона ${plohie.length}, половина побед к ${pasp.join('; ')}; ` + (oshibok ? `svob_sektora: ПРОВАЛОВ ${oshibok} из ${shagov}` : `svob_sektora: ок, проверок ${shagov}`)); process.exit(oshibok ? 1 : 0);
