// test_svob_hod_boya — кто вёл бой вдвоём и где перелом (hod_boya.js; АРИЗ design/neon_svobodno/duel_sport_2312/ariz_mig_dvoih.md). Без браузера: node proby/neon/svobodno/test_svob_hod_boya.mjs
import fs from 'node:fs';
import { sozdat, perelom, godnyj } from './hod_boya.js';
const K = JSON.parse(fs.readFileSync(new URL('neon.json', import.meta.url), 'utf8')).onlajn.most.hod, plokho = []; let n = 0;
const nado = (ok, t) => { n++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const pole = (a, b, v = []) => ({ doma: [{ vlad: 1, n: a }, { vlad: 2, n: b }, { vlad: 0, n: 90 }], voiny: v }), boj = (f, T = 900) => { const H = sozdat(K); for (let t = 1; t <= T; t++) H.zapis(f(t), t); return H; };
const A = boj(t => pole(t < 600 ? 60 : 20, 40)).stroka(2), u = perelom(A, 2);
nado(godnyj(A) && A.length === K.dolej && A[2] === '1' && A.at(-1) === '2' && Math.abs(u / A.length - 2 / 3) < 0.08, `вёл хозяин, победил друг: ${A}, узел на ${u}`);
const R = boj(() => pole(60, 40)).stroka(1); nado(perelom(R, 1) === -1, `разгром: узла нет, ${R}`);
const M = boj(t => pole(t < 300 ? 60 : 40, 40 + (t >= 300 && t % 20 < 10 ? 1 : 0))).stroka(1); nado(!M.includes('2') && perelom(M, 1) === -1, `перевес меньше порога лидера не меняет: ${M}`);
const V = boj(() => pole(10, 40, Array.from({ length: 60 }, () => ({ vlad: 1 })))).stroka(1); nado(!V.includes('2'), 'искры в полёте тоже сила');
const P = sozdat(K); for (let t = 1; t <= 600; t++) P.zapis(pole(60, 40), t); for (let t = 300; t <= 600; t++) P.zapis(pole(20, 40), t); const p = P.stroka(2); nado(perelom(p, 2) / p.length > 0.4 && perelom(p, 2) / p.length < 0.6, `поле пересчитали с прежнего такта — ход боя тоже: ${p}`);
nado(sozdat(K).stroka(1) === '' && !godnyj('12<b>') && !godnyj(null) && !godnyj('1'.repeat(65)), 'пустой бой и битая строка из письма нить не красят');
nado(perelom('111111222222', 1) === -1, 'самопроверка: чужой победитель узла не даёт');
console.log(plokho.length ? `svob_hod_boya: ПРОВАЛОВ ${plokho.length}` : `svob_hod_boya: ок, проверок ${n}`); process.exit(plokho.length ? 1 : 0);
