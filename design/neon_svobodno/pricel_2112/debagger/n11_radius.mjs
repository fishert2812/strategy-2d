// Н11 (правило С1): svob._ пишет «r_pop и r_hq равны видимому краю планеты». Видимый круг — main.js:143 radius() (растёт с числом искр),
// край попадания — sim.js:58 rPop (не растёт). По этому же radius() код берёт планету в жест (main.js:612) и зону касания (586).
// Запуск: node n11_radius.mjs <папка писем>
import { stend, cfg, polozheniya, pisma, SIM } from './stend.mjs';
const papka = process.argv[2] || '/tmp/logi', pis = pisma(papka); let polozh = 0, n = 0, bolshe = 0, max = 0, primer = null;
for (const p of pis) { const P = cfg(p); for (const { S, t } of polozheniya(p, P, 0)) { polozh++; const api = stend(S, P).api; for (const d of S.doma) { const r = api.radius(d), rp = SIM.rPop(P, d), dd = r - rp; n++; if (Math.abs(dd) > 0.1) { bolshe++; if (!primer) primer = { pis: p._f, ur: p.ur, t, id: d.id, tip: d.tip, n: Math.floor(d.n), radius: +r.toFixed(3), rPop: +rp.toFixed(3) }; } if (Math.abs(dd) > Math.abs(max)) max = dd; } } }
console.log(`ПАСПОРТ: заказано — письма «${papka}», все планеты всех снимков. Вышло — писем ${pis.length}, положений ${polozh}, планет ${n}.`);
console.log(`Видимый круг radius() и край попадания rPop расходятся больше чем на 0,1 клетки: ${bolshe} из ${n} = ${(100 * bolshe / n).toFixed(1)} %; наибольшее расхождение ${max.toFixed(3)} клетки.`); console.log('Пример:', JSON.stringify(primer)); if (!n) process.exit(1);
