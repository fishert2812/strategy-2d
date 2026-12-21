// Н4: один и тот же прицел с удержанием 1,0 с даёт разную ширину залпа (rb) — жестом от планеты или выстрелом двумя касаниями.
// Двумя касаниями: касание A (выбор), касание цели X, палец стоит 1,0 с без сдвига, отрыв. Жестом: A → X, стоит 1,0 с, отрыв.
// Запуск: node n4_fokus.mjs <папка писем>
import { stend, cfg, polozheniya, pisma, zhest } from './stend.mjs';
const papka = process.argv[2] || '/tmp/logi', pis = pisma(papka); let polozh = 0, n = 0, uzhe = 0, primer = null; const sum = { zhest: 0, dva: 0 };
for (const p of pis) { const P = cfg(p); for (const { S, t } of polozheniya(p, P, 1)) { polozh++; const moi = S.doma.filter(d => d.vlad === 1), celi = S.doma.filter(d => d.vlad !== 1);
  for (const A of moi) for (const X of celi) { const T1 = stend(S, P); zhest(T1, [[A.x, A.y], [X.x, X.y]], { derzh: 1.0 }); const r1 = T1.zap.posly[0] && T1.zap.posly[0].tochka.rb;
    const T2 = stend(S, P); T2.tap(A.x, A.y); if (!T2.api.vybran.has(A.id)) continue; T2.sbros(); T2.down(X.x, X.y); T2.zhdat(1.0); T2.up(X.x, X.y); const r2 = T2.zap.posly[0] && T2.zap.posly[0].tochka.rb;
    if (r1 == null || r2 == null) continue; n++; sum.zhest += r1; sum.dva += r2; if (r2 > r1 * 2) { uzhe++; if (!primer) primer = { pis: p._f, ur: p.ur, t, A: [A.id, A.x, A.y], X: [X.id, X.x, X.y], rb_zhest: +r1.toFixed(4), rb_dva_kasaniya: +r2.toFixed(4) }; } } } }
console.log(`ПАСПОРТ: заказано — письма «${papka}», пары своя A × чужая/ничья X, удержание 1,0 с. Вышло — писем ${pis.length}, положений ${polozh}, пар ${n}.`);
console.log(`Ширина залпа rb: жестом в среднем ${(sum.zhest / n).toFixed(4)}, двумя касаниями ${(sum.dva / n).toFixed(4)}. Двумя касаниями шире в 2+ раза: ${uzhe} из ${n}.`); console.log('Пример:', JSON.stringify(primer)); if (!n) process.exit(1);
