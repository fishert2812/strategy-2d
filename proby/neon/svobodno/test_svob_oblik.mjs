// Сторож облика боя для клетки сети (oblik.js; АРИЗ design/neon_svobodno/ocenka_2112/ariz_zvezda_bez_treh.md, раздел «Облик боя»).
// Пять разных боёв дают пять разных обликов; все числа от 0 до 1; старая победа без следа — null, а не нули.
// Самопроверка: если полную яму сделать 1 искру, бой с ямой 10 обязан стать «полным затмением» — проверка порядка ям должна это поймать.
// Запуск: node proby/neon/svobodno/test_svob_oblik.mjs. Меньше секунды.
import { readFileSync } from 'node:fs';
import { oblik } from './oblik.js';
const K = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url), 'utf8')).svob.ocenka, plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const BOI = {
  vel: [{ s: Array(12).fill(0.4), y: 0 }, 28], // вёл весь бой и быстро
  rval: [{ s: [-0.3, -0.2, -0.4, -0.1, -0.2, -0.3, -0.4, -0.2, -0.1, -0.3, 0.2, 0.6], y: 0 }, 95], // вырвал в конце, долго
  yama: [{ s: [0.3, 0.2, -0.4, -0.5, -0.2, -0.3, -0.4, -0.2, -0.1, 0.3, 0.4, 0.6], y: 30 }, 70], // отыгрался из ямы 30
  melk: [{ s: [0.3, 0.2, -0.1, 0.2, 0.3, 0.1, 0.2, 0.3, 0.2, 0.3, 0.4, 0.6], y: 10 }, 60], // мелкая яма 10
  rovn: [{ s: [0.1, -0.1, 0.2, -0.2, 0.1, -0.1, 0.2, 0.1, -0.1, 0.2, 0.3, 0.5], y: 0 }, undefined], // качели, времени в записи нет
}, R = {}; for (const k in BOI) R[k] = oblik(BOI[k][0], BOI[k][1], 0, K);
console.log('ПАСПОРТ: заказано боёв 5 и старая победа; на деле: ' + Object.entries(R).map(([k, o]) => `${k} ${o ? [o.vel, o.yama, o.skoro, o.znak].map(v => v.toFixed(2)).join('/') : 'null'}`).join(', '));
nado(Object.values(R).every(o => o && ['vel', 'yama', 'skoro', 'konec', 'znak', 'sila', 'dno', 'dlit'].every(q => o[q] >= 0 && o[q] <= 1)), 'у пяти боёв все восемь чисел от 0 до 1');
nado(new Set(Object.values(R).map(o => [o.vel, o.yama, o.skoro, o.znak].map(v => v.toFixed(3)).join())).size === 5, 'пять разных боёв дают пять разных обликов');
nado(R.vel.vel === 1 && R.vel.yama === 0 && R.vel.skoro === 1 && R.vel.znak === 0.75, 'вёл весь бой за 28 с: крона полная, ядра нет, побег самый длинный');
nado(R.rval.vel < 0.25 && R.rval.znak === 0.25 && R.rval.skoro < 0.35 && R.rval.konec > 0.85 && R.vel.konec === 0 && R.yama.konec > 0.5 && R.yama.konec < R.rval.konec, `вырвал в конце за 95 с: крона редкая, побег короткий, верх взят в самом конце (${R.rval.konec.toFixed(2)}); у «вёл весь бой» 0, у ямы между ними`);
nado(R.yama.yama === 0.75 && R.yama.znak === 1 && R.melk.yama === 0.25 && R.melk.yama < R.yama.yama, 'яма 30 даёт ядро 0,75 и самый сильный знак; яма 10 — ядро 0,25');
nado(R.rovn.skoro === K.oblik.skoro_bez_vremeni && R.rovn.znak === 0.5, 'времени в записи нет: побег средний; качели — обычный бой');
nado(R.vel.sila > R.melk.sila && R.melk.sila > R.rval.sila && R.vel.dno === 0 && R.yama.dno === 1 && R.rovn.dno > 0.4 && R.rovn.dno < 0.8, `крона сильнее у того, кто давил (${R.vel.sila.toFixed(2)} > ${R.melk.sila.toFixed(2)} > ${R.rval.sila.toFixed(2)}); шрам ядра: нет у «вёл весь бой», полный у глубокого падения, средний у качелей`);
nado(R.vel.dlit < 0.15 && R.rval.dlit === 1 && R.vel.busin === 3 && R.rval.busin === 10 && R.rovn.busin === 0, 'хвост: 28 с — короткий, 3 бусины; 95 с — самый длинный, 10 бусин; без времени бусин нет');
nado(oblik(undefined, 40, 0, K) === null && oblik({ y: 5 }, 40, 0, K) === null && oblik({ s: [] }, 40, 0, K) === null, 'старая победа без следа: null, а не нули');
{ const Ks = { ...K, oblik: { ...K.oblik, yama_poln: 1 } }, a = oblik(BOI.melk[0], 60, 0, Ks), b = oblik(BOI.yama[0], 70, 0, Ks); nado(!(a.yama < b.yama), 'самопроверка: при полной яме в 1 искру мелкая и глубокая ямы неразличимы — сломанное число поймано'); }
console.log(plokho.length ? `test_svob_oblik: ПРОВАЛОВ ${plokho.length}` : 'test_svob_oblik: всё зелёное'); process.exit(plokho.length ? 1 : 0);
