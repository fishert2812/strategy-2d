// Закон поля «Двойник» (zakony_polya.js, АРИЗ design/neon_svobodno/ariz_zakony_polya_2312.md): пара живёт как одна планета, выключенный закон ничего не меняет.
// node test_svob_dvojnik.mjs — самопроверка внутри: тот же осмотр на сломанной паре обязан дать красное.
import { readFileSync } from 'node:fs';
import * as SIM from './sim.js'; import * as UM from './um.js'; import { potoki, ishod } from './ishod.js';
import { sozdat } from './karty.js'; import { vybrat, primenit } from './opyty.js';
const J = f => JSON.parse(readFileSync(new URL(f, import.meta.url))), RAW = J('neon.json'), KJ = J('karty.json'), K = sozdat(KJ);
let plokho = 0; const est = (chto, da, kak = '') => { console.log(`  ${da ? 'есть' : 'НЕТ '} ${chto}${kak !== '' ? ' — ' + kak : ''}`); if (!da) plokho++; };
const chisla = (zerno, vkl) => { const k = K.karta(zerno), v = vybrat(RAW.opyty, {}, null); v.sv_vecher = false; v.sv_dvojnik = vkl; const P = primenit(RAW, v); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; P.ur = { doma: k.doma, chervo: null, yadro: k.yadro }; P.svUr = k.sv; return P; };
const para = S => { const a = S.doma.find(d => d.dv > d.id); return a ? [a, S.doma[a.dv]] : null; };
const osmotr = S => { const [a, b] = para(S); return a.vlad === b.vlad && Math.abs(a.n - b.n) < 1e-9 && a.dv === b.id && b.dv === a.id; };
const zerna = KJ.zapas.boj.filter((_, i) => i % 12 === 0);

// 1. Бой роботов по обеим сторонам: пара едина на каждом шаге
let boev = 0, vzyato = 0, udarov = 0, shagov = 0, razoshlis = 0, dalshe = 0;
for (const z of zerna) { const P = chisla(z, true), S = SIM.novayaPartiya(P, 7 + z); S.botT = Infinity; const p = para(S); if (!p) continue; boev++; if (Math.abs(p[0].y) > P.svob.dvojnik.y_max) dalshe++;
  for (let i = 0; i < 1200 && !S.itog; i++) { if (i % 20 === 0) for (const kto of [1, 2]) { const h = UM.hod(S, P, kto, 3, false, false, false); if (h) for (const d of h.ist) SIM.poslat(S, P, d.id, -1, false, { x: h.c.x, y: h.c.y, cel: h.c.id, rb: 0.1 }); }
    SIM.shag(S, P, 0.05); shagov++; if (!osmotr(S)) razoshlis++; for (const e of S.sob) { if (e.tip === 'dvojnik') vzyato++; if (e.tip === 'dvojnik_udar') udarov++; } S.sob.length = 0; } }
est('пара едина на каждом шаге', boev > 5 && razoshlis === 0, `боёв ${boev} из ${zerna.length}, шагов ${shagov}, разошлись ${razoshlis}`);
est('закон живёт в бою', vzyato >= boev, `захватов пары ${vzyato}, залпов по ней ${udarov}`); est('пара не стоит у Ядра', dalshe === 0);

// 2. Рост одной планеты, а не двух; удар и захват отзываются на другом конце; прогноз видит оба конца
const z0 = zerna.find(z => para(SIM.novayaPartiya(chisla(z, true), 1))), P = chisla(z0, true);
{ const S = SIM.novayaPartiya(P, 1); S.botT = Infinity; const [a, b] = para(S), T = P.svob.dvojnik; a.n = -0.1; a.vlad = 1; a.n = 1; S.sob.length = 0; SIM.shag(S, P, 0.01);
  est('взяли один конец — второй в том же шаге твой', b.vlad === 1 && b.n >= T.vzyat_n && S.sob.some(e => e.tip === 'dvojnik' && e.dom === b.id), `искр ${b.n.toFixed(2)}`);
  const n0 = a.n; for (let i = 0; i < 100; i++) SIM.shag(S, P, 0.05); const R = P.doma[a.tip].rost; est('растёт как одна планета', Math.abs((a.n - n0) / 5 - R) < R * 0.1 + 1e-6, `${((a.n - n0) / 5).toFixed(2)} в секунду, в числах ${R}`);
  const c = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); S.voiny.length = 0; for (let i = 0; i < 40; i++) S.voiny.push({ id: 9000 + i, vlad: 2, x: a.x, y: a.y + 1.2, v: a.id, cel: a.id, sv: true, ux: 0, uy: -1, izId: c.id, sk: 3.4, put: 0, iz: 'hq', bok: 0 });
  const o = ishod(S, P); est('прогноз видит удар на обоих концах', potoki(S, P)[b.id]?.length === 40 && o[a.id] === 2 && o[b.id] === 2, o.join(''));
  b.n += 3; est('самопроверка: сломанная пара — красное', !osmotr(S)); }

// 3. Галочка выключена — боя закон не касается
{ const Q = chisla(z0, false), S = SIM.novayaPartiya(Q, 1); est('выключен: пар нет', !para(S) && RAW.svob.dvojnik.vkl === false && RAW.opyty.find(o => o.k === 'sv_dvojnik').vykl === true); }
console.log(plokho ? `dvojnik: ПЛОХО, не сошлось ${plokho}` : 'dvojnik: OK'); process.exit(plokho ? 1 : 0);
