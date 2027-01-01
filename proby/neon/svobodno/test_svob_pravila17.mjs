// test_svob_pravila17: Роман 23.12 «Нужно вернуть старые правила !!!», образец — копия /neon/svobodno_1712/ («Да это она ага»).
// Одинаковые поля и команды идут через движок копии и через нынешний с галочками sv_pravila17 и sv_yasno_vid. Число в число.
// Нарочно новое, на время сверки снято: svob.svoya (подмога не теряется) rozhd.ot_kamnya и ot_portala (планета не рождается на камне и на портале).
// Полёт снарядов Роман 01.01 выбрал прежний, первой версии («Номер 3 как будто комфортнее !! Да»): сверка идёт с галочкой sv_polet_bystryj, а отдельная проверка держит, что без неё искра летит как в neon1.
// Порталы Роман попросил изменить 24.12 («сделать из этого портала… инструмент для перелома»): sv_vertushka снята, а отдельная сверка D держит, что с ней другими стали только поля с порталами.
import fs from 'fs';
const tut = new URL('.', import.meta.url), nado = (da, t) => { console.log(`  ${da ? 'ok ' : 'ПРОВАЛ'}  ${t}`); if (!da) plohih++; }; let plohih = 0;
const vzyat = async (put, ruchnye, sver = P => P) => { const D = JSON.parse(fs.readFileSync(new URL(put + 'neon.json', tut))), O = await import(new URL(put + 'opyty.js', tut)), M = await import(new URL(put + 'sim.js', tut)); return { M, P: sver(O.primenit(D, O.vybrat(D.opyty, ruchnye))) }; };
const bezNovogo = P => { P.svob.svoya = undefined; P.rozhd = { ...P.rozhd, ot_kamnya: -99, ot_portala: -99 }; return P; }, NASHI = { sv_polet_bystryj: 'vkl', sv_pravila17: 'vkl', sv_yasno_vid: 'vkl', sv_vecher: 'vykl', sv_vertushka: 'vykl' };
const A = await vzyat('../svobodno_1712/', {}), D = await vzyat('./', { ...NASHI, sv_vertushka: 'vkl' }, bezNovogo), B = await vzyat('./', NASHI, bezNovogo), C = await vzyat('./', NASHI, P => { bezNovogo(P); P.doma.hq.bronya = 1; return P; });
const sluch = s => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
function boj({ M, P }, seed, bot) { const S = M.novayaPartiya(P, seed, 0), r = sluch(seed * 7 + 1), z = [S.doma.map(d => [d.x, d.y, d.tip, d.vlad, d.n].join()).join(';')]; if (!bot) S.botT = 1e9;
  for (let i = 0; i < 2700 && !S.itog; i++) { if (i % 30 === 10) for (const v of bot ? [1] : [1, 2]) { const m = S.doma.filter(d => d.vlad === v), q = r(), w = r(), a = r(); if (!m.length) continue; const d = m[Math.floor(q * m.length)], c = S.doma[Math.floor(w * S.doma.length)]; if (c !== d) z.push(M.poslat(S, P, d.id, -1, false, { x: c.x + (a - 0.5) * 0.3, y: c.y, cel: c.vlad === v ? c.id : -1, rb: 0.05 })); }
    M.shag(S, P, 1 / 30); S.sob.length = 0; if (i % 15 === 0) z.push(S.doma.map(d => d.vlad + ':' + d.n.toFixed(3)).join()); }
  return z.join('|') + S.itog + S.t.toFixed(2); }
const N = 60, sovpalo = (V, bot) => { let n = 0; for (let s = 1; s <= N; s++) if (boj(A, s, bot) === boj(V, s, bot)) n++; return n; };
const dva = sovpalo(B, false), komp = sovpalo(B, true), slom = sovpalo(C, false);
nado(dva === N, `без компьютера: ${dva} боёв из ${N} те же, что 17 декабря`);
nado(komp >= N - 1, `с компьютером: ${komp} из ${N}`);
const inye = [], portalnye = []; for (let s = 1; s <= N; s++) { if (boj(A, s, false) !== boj(D, s, false)) inye.push(s); if (D.M.novayaPartiya(D.P, s, 0).portaly?.length) portalnye.push(s); }
nado(D.P.svob.vertushka && inye.every(s => portalnye.includes(s)), `с «Портал-пушкой» другие только поля с порталами: ${inye.join(', ')} из ${portalnye.join(', ')}`);
nado(slom < N / 2, `самопроверка: с бронёй 1 совпало ${slom} из ${N}, обязано разойтись`);
// полёт первой версии: та же скорость, без рывка, искры по одной через ту же паузу; с галочкой обязано разойтись
const polet = V => { const S = V.M.novayaPartiya(V.P, 1, 0), [h, c] = S.doma, vyshli = []; S.botT = 1e9; S.doma.length = 2; S.kamni = []; S.portaly = []; S.zerkala = []; h.n = 30; h.x = c.x = 0; V.M.poslat(S, V.P, h.id, -1, false, { x: c.x, y: c.y, cel: -1, rb: 0 }); let w0, y0, t0; for (let i = 0; i < 240; i++) { V.M.shag(S, V.P, 1 / 60); for (const w of S.voiny) if (!vyshli.some(q => q[0] === w.id)) vyshli.push([w.id, S.t]); w0 = w0 || S.voiny[0]; if (i === 5) { y0 = w0.y; t0 = S.t; } if (i === 120) return [Math.abs(w0.y - y0) / (S.t - t0), (vyshli.at(-1)[1] - vyshli[0][1]) / (vyshli.length - 1)]; } };
const N1 = JSON.parse(fs.readFileSync(new URL('../../neon1/neon.json', tut))).voin, kak1 = ([v, p]) => Math.abs(v / N1.skorost - 1) < 0.04 && Math.abs(p - N1.vyhod_s) < 0.01, pNov = polet(await vzyat('./', {})), pByl = polet(B);
nado(kak1(pNov), `полёт как в первой версии: ${pNov[0].toFixed(2)} клетки/с при ${N1.skorost}, искра через ${pNov[1].toFixed(3)} с при ${N1.vyhod_s}`);
nado(!kak1(pByl), `самопроверка: прежний быстрый полёт отличён: ${pByl[0].toFixed(2)} клетки/с, искра через ${pByl[1].toFixed(3)} с`);
console.log(`ПАСПОРТ: заказано ${N} боёв вдвоём и ${N} с компьютером; вышло ${N * 2}\nsvob_pravila17: ${plohih ? 'ПРОВАЛОВ ' + plohih : 'ок'}`); process.exit(plohih ? 1 : 0);
