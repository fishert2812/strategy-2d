// test_stanok_boj: изюминка системы видна в бою (книга доводки, блок 7, задание С7.4; Роман 05.12: «Закон поля … должен быть понятен от самого поля»).
// Робот «средний пальцем» играет уровни 3–5 каждой системы с признаком (recepty.json → priznak) на полях станка, как в игре (с «Дирижёром»):
// событие-признак должно случиться за первые za_s секунд не реже чем в доле dolya партий. Самопроверка: признак, которого на поле быть не может, обязан дать красное.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const F = f => fileURLToPath(new URL('./' + f, import.meta.url)), J = f => JSON.parse(readFileSync(F(f)));
process.env.RECEPT = '1'; process.env.KONSTR = F('urovni_r.json');
const { partiya } = await import('./progon_urovni.mjs'), { LYUDI } = await import('./roboty.mjs'), DZ = await import('./dirizher.js'), DJ = J('dirizher.json'), R = J('recepty.json'), G = R.izyum_sito;
const rb = LYUDI['средний пальцем (2,5 с)']; let zamerov = 0, partij = 0; const plokho = [], nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
// Доля партий на уровнях 3–5 блока b, где событие tip случилось за первые za_s секунд.
function dolya(b, tip) { let n = 0, da = 0; for (const u of [2, 3, 4]) for (let i = 0; i < G.partij; i++) { const seed = 7919 * i + 13; let bylo = false;
    partiya({ blok: b, uroven: u, proigr: 0, vBloke: 0, boss: 0 }, 0, 3, rb(seed), seed, true, { DZ, DJ, sob: S => { if (S.t <= G.za_s && S.sob.some(e => e.tip === tip)) bylo = true; } }); n++; partij++; da += bylo; } return da / n; }
const s = R.sistemy.map((x, i) => ({ ...x, b: i + 1 })).filter(x => x.priznak);
for (const x of s) { const d = dolya(x.b, x.priznak); nado(d >= G.dolya, `система ${x.b} «${x.lico}»: признак ${x.priznak} за ${G.za_s} с — в ${Math.round(d * 100)} % партий (надо ${G.dolya * 100} %)`); }
nado(s.length >= 6, `систем с признаком ${s.length}, не меньше 6`);
nado(dolya(1, 'kipit') < G.dolya, 'самопроверка: «Кипяток» в системе 1, где его нет, — красное');
console.log(`ПАСПОРТ test_stanok_boj: заказано ${s.length} систем × 3 уровня × ${G.partij} партий и самопроверка; вышло партий ${partij}, замеров ${zamerov}, провалов ${plokho.length}`);
process.exit(plokho.length || !partij ? 1 : 0);
