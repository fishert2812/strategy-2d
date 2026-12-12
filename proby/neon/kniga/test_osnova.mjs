// К5а (tehdok 6.7): основа сети — чистая функция zvezdy.js → osnova(Z). Проверяет П1–П5 и две самопроверки.
// Запуск: node proby/neon/test_osnova.mjs
import { readFileSync } from 'node:fs';
import { osnova } from './zvezdy.js';
import { osnova as obrazec } from './obrazec_osnovy.mjs';
const Z = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url), 'utf8')).sozv, O = Z.osnova;
let zam = 0, prov = 0; const nado = (ok, tx) => { zam++; if (!ok) prov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + tx); };
const ug = (a, b) => { let d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const peresek = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)); return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b); };
function zamery(Z) { const M = osnova(Z), O = Z.osnova, V = M.vetvi;
  const ugly = V.map(v => Math.atan2(v[0].y, v[0].x) * 180 / Math.PI), por = ugly.map((u, i) => i).sort((a, b) => ((ugly[a] + 360) % 360) - ((ugly[b] + 360) % 360)), pary = por.map((q, i) => ug(ugly[q], ugly[por[(i + 1) % 5]])); // соседние по кругу ветви
  const otkl = V.map(v => { const A = v[0], B = v[15], L = Math.hypot(B.x - A.x, B.y - A.y); return Math.max(...v.map(p => Math.abs((B.x - A.x) * (p.y - A.y) - (B.y - A.y) * (p.x - A.x)) / L)); });
  const W = M.rama.x1 - M.rama.x0 + 60, k = 375 / W; let zazor = 1e9, krest = 0;
  for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) { for (const p of V[a]) for (const q of V[b]) zazor = Math.min(zazor, Math.hypot(p.x - q.x, p.y - q.y) * k); for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) if (peresek(V[a][i], V[a][i + 1], V[b][j], V[b][j + 1])) krest++; }
  return { M, pary, raznyh: pary.filter(d => Math.abs(d - 72) >= 10).length, otkl, zazor, krest, strUgol: M.str.map(s => Math.atan2(s.y, s.x) * 180 / Math.PI), strR: M.str.map(s => Math.hypot(s.x, s.y)) }; }
const A = zamery(Z), B = zamery(Z), M = A.M;
nado(M.zv.length === 75 && M.str.length === 5 && M.serdce.x === 0 && M.serdce.y === 0 && JSON.stringify(A.M) === JSON.stringify(B.M), `П1: звёзд ${M.zv.length} (нужно 75), стражей ${M.str.length}, Сердце в (0,0); два запуска — одни координаты`);
{ const E = obrazec({ ...O }); let d = 0; E.forEach((v, q) => v.forEach((p, i) => { const s = i < 15 ? M.zv[q * 15 + i] : M.str[q]; d = Math.max(d, Math.hypot(p.x - s.x, p.y - s.y), i < 15 ? Math.abs(p.k - s.kr) : 0, i < 15 && !!p.otr !== !!s.otr ? 1 : 0); })); nado(d < 1e-9, `П1: счёт совпадает с образцом proba_osnovy (наибольшее расхождение ${d.toExponential(1)})`); }
nado(A.raznyh >= 3, `П2: углы между соседними ветвями ${A.pary.map(x => x.toFixed(0)).join(' / ')}°; отличаются от 72° на ≥ 10° — ${A.raznyh} пар (нужно ≥ 3)`);
nado(A.otkl[2] >= 2 * A.otkl[0], `П3: отклонение ветви от прямой — Течения ${A.otkl[2].toFixed(0)}, Окраина ${A.otkl[0].toFixed(0)} (нужно ≥ 2×)`);
nado(Math.abs(ug(A.strUgol[3], O.ugol[3]) - O.forma[3].spiral_gr) < 0.01, `П3: страж Тяготения повёрнут на ${ug(A.strUgol[3], O.ugol[3]).toFixed(1)}° (нужно ${O.forma[3].spiral_gr})`);
nado(A.zazor >= O.min_zazor && A.krest === 0, `П4: звёзды разных ветвей не ближе ${A.zazor.toFixed(1)} pt на 375 pt (нужно ≥ ${O.min_zazor}); пересечений ветвей ${A.krest}`);
nado(A.strR.every(r => Math.abs(r - O.r_straz) <= 1) && M.vetvi.every(v => v.length === 16), `П5: страж — 16-я точка ветви; до Сердца ${A.strR.map(r => r.toFixed(0)).join('/')} (нужно ${O.r_straz} ± 1)`);
nado(M.zv.every(s => s.k === `${(s.sek - 1) * 3 + Math.floor(M.zv.filter(q => q.sek === s.sek).indexOf(s) / 5) + 1}.${s.ur + 1}`) && M.str.every((s, i) => s.k === 'с' + (i + 1)), 'ключи звёзд и стражей — как в model («блок.уровень», «с1»…«с5»)');
nado(M.zv.filter(s => s.otr).every(s => Math.hypot(s.otr.x, s.otr.y) > Math.hypot(s.x, s.y)) && M.zv.some(s => s.otr), `отростков ${M.zv.filter(s => s.otr).length}, все смотрят от Сердца; рамка ${Math.round(M.rama.x1 - M.rama.x0)}×${Math.round(M.rama.y1 - M.rama.y0)}`);
{ const src = readFileSync(new URL('./zvezdy.js', import.meta.url), 'utf8'), i = src.indexOf('export function osnova'), telo = src.slice(i, src.indexOf('\n}\n', i)); nado(!/Math\.random/.test(telo), 'в osnova нет Math.random'); }
// самопроверки: сломанная основа обязана дать красное
{ const Zs = { ...Z, osnova: { ...O, ugol: [90, 162, 234, 306, 18], forma: O.forma.map(() => ({ ...O.forma[0] })) } }, S = zamery(Zs); nado(S.raznyh < 3, `самопроверка: углы через 72° — П2 красное (разных пар ${S.raznyh})`); nado(!(S.otkl[2] >= 2 * S.otkl[0]) || Math.abs(ug(S.strUgol[3], Zs.osnova.ugol[3])) < 1, `самопроверка: все формы как у Окраины — П3 красное (Течения ${S.otkl[2].toFixed(0)} против Окраины ${S.otkl[0].toFixed(0)}, страж Тяготения не повёрнут)`); }
console.log(`ПАСПОРТ test_osnova: заказано — семя ${O.semya}, 5 ветвей по 15 звёзд и стражу, П1–П5 и 2 самопроверки; вышло — звёзд ${M.zv.length}, стражей ${M.str.length}, зазор ветвей ${A.zazor.toFixed(1)} pt, замеров ${zam}, провалов ${prov}`);
process.exit(prov || !zam ? 1 : 0);
