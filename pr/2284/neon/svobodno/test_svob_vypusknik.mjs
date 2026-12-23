// Сторож «выпускник блока 1 доходит до стража 1» (18.12; разбор — design/neon_svobodno/ariz_bloki23_1812.md).
// Таблица merka.json → trudnost_ur пробы была снята с игры с автоприцелом: бои «лёгкие для робота» (−8…−5) получали соперника на пределе,
// и робот-выпускник брал 2.5 в 12 %, 3.2 в 25 %, 3.4 в 27 % партий. Сторож: числа блоков 1–3 не ниже нуля, а два самых тугих боя (2.5 и 3.4) робот берёт с первой попытки
// не реже чем в 40 % партий (мера игрока 1,4, рука с дрожью 0,15 клетки). Самопроверка: с прежними числами те же партии обязаны дать меньше.
// node proby/neon/svobodno/test_svob_vypusknik.mjs — без браузера, ≈10 с. Весь поход: node design/neon_svobodno/pervye_boi_1812/vypusknik.mjs pohod 100.
import { igra, MJ } from '../../../design/neon_svobodno/pervye_boi_1812/vypusknik.mjs';
let oshibok = 0, shagov = 0; const ok = (u, t) => { shagov++; if (!u) { oshibok++; console.log('  ПРОВАЛ: ' + t); } };
const N = 40, TH = 1.4, RAZB = 0.15 /* критик 18.12: мерить не «с нуля», а с мерой игрока, который выиграл блок 1 и половину блока 2, и рукой с дрожью */, BOI = [[9, '2.5', -8], [13, '3.4', -7.6]], dolya = M => { let p = 0; for (let s = 1; s <= N; s++) if (igra(M, s, 120, 0, { th: TH, razb: RAZB }).itog === 1) p++; return p / N; }, pasp = [];
const nizhe = Object.entries(MJ.trudnost_ur).filter(([k, v]) => /^[123]\./.test(k) && v < 0);
ok(!nizhe.length, `merka.json → trudnost_ur блоков 1–3 ниже нуля: ${nizhe.map(([k, v]) => k + ': ' + v).join(', ')} — «Мерка» ставит такому бою соперника на предел`);
for (const [M, kl, bylo] of BOI) { const stalo = dolya(M), tr = MJ.trudnost_ur[kl]; MJ.trudnost_ur[kl] = bylo; const star = dolya(M); MJ.trudnost_ur[kl] = tr; pasp.push(`${kl}: ${(100 * stalo).toFixed(0)} % (с прежним числом ${(100 * star).toFixed(0)} %)`);
  ok(stalo >= 0.4, `бой ${kl}: робот-выпускник берёт с первой попытки ${(100 * stalo).toFixed(0)} % из ${N} партий, нужно не меньше 40 %`);
  ok(star <= stalo - 0.15, `самопроверка: с прежней трудностью ${bylo} бой ${kl} обязан быть заметно тяжелее, вышло ${(100 * star).toFixed(0)} % против ${(100 * stalo).toFixed(0)} %`); }
console.log(`паспорт: заказано по ${N} партий робота-выпускника на боях 2.5 и 3.4, с новой и прежней трудностью; вышло: ${pasp.join('; ')}; ` + (oshibok ? `svob_vypusknik: ПРОВАЛОВ ${oshibok} из ${shagov}` : `svob_vypusknik: ок, проверок ${shagov}`)); process.exit(oshibok ? 1 : 0);
