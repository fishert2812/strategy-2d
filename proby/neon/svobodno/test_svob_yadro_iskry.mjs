// test_svob_yadro_iskry: «Ядро в искрах» (yadro_iskry.js, design/neon_svobodno/ariz_yadro_iskry_2312.md; Роман 23.12 14:58: «есть какие то скрытые правила»).
// Сколько искр ударило в чужое Ядро, на столько упало число и столько показала цифра «−N». Бьёт sim.js настоящими залпами.
//  1. полная броня;  2. броня тает (75-я секунда);  3. осада;  4. число N — Ядро берёт ровно N + 1 искра;
//  5. своё Ядро и планеты показывают запас;  6. галочка снята — числа прежние;  7. main.js зовёт модуль.
// Самопроверка: прежнее число обязано разойтись со счётом искр.
import { kodMain } from './kod_main.mjs';
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, pricel, bronya } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import { chislo, uron, vkl } from './yadro_iskry.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), MAIN = kodMain(), plokho = [];
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const nabor = r => { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, r, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; for (const t in P.doma) P.doma[t].rost = 0; return P; };
const P = nabor({ sv_yadro_iskry: 'vkl' }), P0 = nabor({});
const POLE = { doma: [[0, 2.6, 'korzina', 40, 0, 0], [0, -2.6, 'korzina', 6, 0, 0]] };
// Залп планеты 2 (моя, прямо под чужим Ядром 1) в Ядро: { bylo, stalo, iskr, cifra, vzyato }
function udar(P, n, { t = 6, osada = 0, moih = 40 } = {}) {
  const S = novayaPartiya({ ...P, ur: POLE }, 1); S.kamni = []; S.portaly = []; S.zerkala = []; S.botT = 1e9; S.t = t;
  S.doma[0].n = 20; S.doma[1].n = n; S.doma[2].vlad = 1; S.doma[2].n = moih; S.doma[2].y = S.doma[1].y + (S.doma[0].y > S.doma[1].y ? 2.6 : -2.6); S.doma[2].x = S.doma[1].x; S.doma[3].vlad = 2;
  if (osada) S.osada = { 1: 0, 2: osada };
  const Q = structuredClone(P); if (Q.svob.osada) Q.svob.osada.vkl = false; if (Q.svob.zasada) delete Q.svob.zasada; // осада стоит на месте: проверяем счёт, а не её ход
  const bylo = chislo(S, Q, S.doma[1]), b = bronya(S, Q, S.doma[1]); let iskr = 0, cifra = 0, vzyato = false; S.sob.length = 0;
  poslat(S, Q, 2, 1, false, { ...pricel(S, Q, S.doma[2], S.doma[1]), rb: 0.01 });
  for (let i = 0; i < 400 && !vzyato && (S.voiny.length || S.doma[2].ochered.length || i < 5); i++) { shag(S, Q, 1 / 60); S.t = t; for (const e of S.sob) if (e.dom === 1 && (e.tip === 'udar' || e.tip === 'zahvat')) { iskr++; cifra += uron(S, Q, S.doma[1], e.ur, e.byl); vzyato = vzyato || e.tip === 'zahvat'; } S.sob.length = 0; }
  return { bylo, stalo: chislo(S, Q, S.doma[1]), iskr, cifra: Math.round(cifra), vzyato, b };
}
const shoditsya = r => r.iskr > 5 && Math.abs(r.bylo - r.stalo - r.iskr) <= 1 && r.cifra === r.iskr, stroka = r => `броня ${r.b.toFixed(2)}, прилетело ${r.iskr}, число ${r.bylo} → ${r.stalo}, цифра −${r.cifra}`;
const r1 = udar(P, 30), r2 = udar(P, 30, { t: 75 }), r3 = udar(P, 60, { osada: 1 });
nado(shoditsya(r1) && r1.b > 1.5, '1. полная броня: ' + stroka(r1));
nado(shoditsya(r2) && r2.b < 1.5, '2. 75-я секунда, броня тает и поле сжимается: ' + stroka(r2));
nado(shoditsya(r3) && r3.b === 1, '3. осада: ' + stroka(r3));
{ const r = udar(P, 5); nado(r.vzyato && r.iskr === r.bylo + 1, `4. на Ядре ${r.bylo}: взяла ${r.iskr}-я искра`); }
{ const S = novayaPartiya({ ...P, ur: POLE }, 1); S.t = 6; for (const d of S.doma) d.n = 15.4; S.doma[3].vlad = 2; nado(chislo(S, P, S.doma[0]) === 15 && chislo(S, P, S.doma[3]) === 15 && chislo(S, P, S.doma[1]) === 24, '5. запас 15 у всех: на своём Ядре и на чужой планете 15, на чужом Ядре 24'); }
{ const r = udar(P0, 30); nado(!vkl(P0) && vkl(P) && r.bylo === 30, '6. галочка снята: число прежнее, ' + r.bylo); console.log((!shoditsya(r) ? '  ok  ' : '  ПРОВАЛ  ') + 'самопроверка: без галочки счёт не сходится, ' + stroka(r)); if (shoditsya(r)) plokho.push('самопроверка молчит'); }
nado(/YAI\.chislo\(S, P, d\)/.test(MAIN) && /YAI\.uron\(S, P, d, e\.ur, e\.byl\)/.test(MAIN), '7. main.js пишет число и цифру через yadro_iskry.js');
console.log(`ПАСПОРТ svob_yadro_iskry: заказано — 5 залпов в чужое Ядро, счёт искр против числа; вышло — расхождений ${plokho.length}`);
if (plokho.length) { console.log('ПРОВАЛ: svob_yadro_iskry — ' + plokho.join('; ')); process.exit(1); }
console.log('svob_yadro_iskry: ок');
