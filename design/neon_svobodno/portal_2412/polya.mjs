// Что портал-пушка делает с настоящими полями: бои похода с порталами и поля самой пробы. Одни и те же роботы, зёрна и стороны; меняется только правило.
// node polya.mjs <net|rovno|novoe> [боёв на поле = 24]   net — без правила, rovno — дуло идёт ровно (первая проба), novoe — числа из neon.json
import { readFileSync } from 'node:fs';
import { STRAT, play, cfg, SIM } from '../duel/duel.mjs';
const B = '../../../proby/neon/svobodno/', J = f => JSON.parse(readFileSync(new URL(B + f, import.meta.url))), [vid = 'novoe', igr = 24] = process.argv.slice(2).map((x, i) => i ? +x : x);
const V = J('neon.json').opyty.find(o => o.k === 'sv_vertushka').pravka.svob.vertushka, polya = [];
J('urovni.json').bloki.forEach((b, i) => b.urovni.forEach((x, j) => { if (((x.sv || {}).portaly || []).length) polya.push([`${i + 1}.${j + 1}`, x]); }));
J('vertushka.json').spisok.forEach(p => polya.push([p.imya.ru, p])); // на случайных картах порталов почти нет: одно поле из 180
const err = 0.12, ST = { z: 0, p: 0, y: 0 };
STRAT.portal = { rb: 'adapt', kor: true, custom(S, P, kto, moi, ready) { const R = P.svob.vertushka; if (!R) return null; const hq = S.doma.find(d => d.tip === 'hq' && d.vlad && d.vlad !== kto);
  for (const d of moi) { const k = SIM.zalp(P, d); if (!ready(S, P, d) || k < 5) continue; for (const q of S.portaly) { if (S.t - (q.zt || 0) < R.zaryad_s * 0.7) continue; const L = SIM.luch(S, P, d, q.x, q.y, -1, null, (S.r() * 2 - 1) * err); if (!L.w || L.w.vert == null || L.dom < 0) continue; const c = S.doma[L.dom];
    if (c.vlad === kto || c !== hq && (k * L.usil < c.n + 2 || !c.vlad && S.r() < 0.5)) continue; const T = SIM.luch(S, P, d, q.x, q.y); ST.z++; if (T.dom === L.dom) { ST.p++; if (c === hq) ST.y++; } SIM.poslat(S, P, d.id, -1, false, { x: q.x, y: q.y, cel: -1, rb: P.svob.fokus.igla }); break; } } return null; } };
const med = a => a.sort((x, y) => x - y)[a.length >> 1], vse = [];
for (const [imya, p] of polya) { const T = [], w = [0, 0]; ST.z = ST.p = ST.y = 0; let kor = 0;
  for (let i = 0; i < igr; i++) { const P = cfg(); if (vid !== 'net') P.svob.vertushka = { ...structuredClone(V), ...(vid === 'rovno' ? { pusto_k: 1 } : {}) }; P.ur = { doma: p.doma, chervo: null, yadro: p.yadro || 0 }; P.svUr = p.sv; const sw = i & 1, a = 'portal', b = 'adapt', r = play(9000 + i, sw ? b : a, sw ? a : b, P, 120); if (r.itog === (sw ? 2 : 1)) w[0]++; T.push(r.t); if (r.t < 12) kor++; }
  vse.push(...T); console.log(`${imya}: ловец ${Math.round(100 * w[0] / igr)} %, бой ${med(T).toFixed(0)} с, короче 12 с ${kor}, в портал ${(ST.z / igr).toFixed(1)}, попал ${Math.round(100 * ST.p / (ST.z || 1))} %, в Ядро ${(ST.y / igr).toFixed(1)}`); }
console.log(`${vid}: середина боя ${med(vse).toFixed(0)} с, короче 12 с ${Math.round(100 * vse.filter(t => t < 12).length / vse.length)} %`);
