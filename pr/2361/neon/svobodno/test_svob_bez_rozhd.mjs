// «Без новых планет» (галочка sv_bez_rozhd, design/neon_svobodno/ariz_bez_rozhd_2312.md): на «Попкорне» планеты не рождаются посреди боя.
//  1. с галочкой поле нагрето сверх порога, а планет столько же;  2. без галочки рождение прежнее (самопроверка: проверка видит рождение).
import { readFileSync } from 'node:fs'; import { vybrat, primenit } from './opyty.js'; import * as SIM from './sim.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url), 'utf8')); let bed = 0;
const nado = (ok, s) => { console.log(`  ${ok ? 'ok ' : 'НЕТ'} ${s}`); if (!ok) bed++; };
const boj = r => { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, r, 'popkorn')); if (P.rezh) P.rezh.vkl = false; const S = SIM.novayaPartiya(P, 1, 0); S.doma = [...S.doma.filter(d => d.tip === 'hq'), ...S.doma.filter(d => d.tip !== 'hq').slice(0, 12)]; S.doma.forEach((d, i) => { d.id = i; }); const n0 = S.doma.length; /* 14 планет, как в бою 4.1: на полном поле рождение молчит по planet_max */ S.botT = 1e9; let sob = 0;
  for (let i = 0; i < 60 * 40 && !S.itog; i++) { SIM.shag(S, P, 1 / 60); if (P.rozhd && i % 60 === 0) { const c = S.doma[(i / 60) % n0]; SIM.rodit(S, P, c.x, c.y, P.rozhd.iskr); } sob += S.sob.filter(e => e.tip === 'rozhd').length; S.sob.length = 0; } return { est: !!P.rozhd, popk: !!P.popkorn, n: S.doma.length - n0, sob, t: S.t }; };
const A = boj({ sv_bez_rozhd: 'vkl' }), B = boj({});
nado(A.popk && A.t > 20 && A.n === 0 && A.sob === 0, `1. «Попкорн», ${A.t.toFixed(0)} с боя, поле греют каждую секунду: родилось ${A.n}`);
nado(B.popk && B.est && B.n === RAW.rozhd.max && B.sob === B.n, `2. без галочки родилось ${B.n}, событий ${B.sob}`);
console.log(`ПАСПОРТ svob_bez_rozhd: заказано — рождений 0 с галочкой и ${RAW.rozhd.max} без неё; вышло — ${A.n} и ${B.n}, расхождений ${bed}`);
console.log(bed ? 'svob_bez_rozhd: ПРОВАЛ' : 'svob_bez_rozhd: ок'); process.exit(bed ? 1 : 0);
