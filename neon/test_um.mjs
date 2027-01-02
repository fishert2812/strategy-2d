// Проверка «Ума» соперника (um.js; design/neon_um_bota.md): node proby/neon/test_um.mjs. Её же зовёт test_natyag.mjs (шаг 212_natyag).
// Каждый приём — своё маленькое поле; самопроверка: старый ход бота (natyag.hody) этот приём не делает.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import * as NT from './natyag.js';
import * as UM from './um.js';
import * as PU from './progon_urovni.mjs';
import * as DZ from './dirizher.js';
import { roman, LYUDI } from './roboty.mjs';
const J = f => JSON.parse(readFileSync(new URL('./' + f, import.meta.url))), RAW = J('neon.json');
export function proverit() { let ploho = 0; const ok = (u, t) => { if (!u) { ploho++; console.log('  ПРОВАЛ: ' + t); } return u; };
  // поле: Ядра и planety [x, y, тип, хозяин, искры]; без роста Ядер, бот сам не ходит
  const pole = pl => { const P = primenit(RAW, vybrat(RAW.opyty, {}, '')); delete P.rozhd; delete P.urok; delete P.ur; if (P.rezh) P.rezh.vkl = false; const S = novayaPartiya(P, 1, 0); S.botT = 1e9; S.doma.length = 2; S.doma[0].n = 30; S.doma[1].n = 2; /* у Ядра бота 2 искры: в приёмах оно не источник */
    for (const [x, y, tip, vlad, n] of pl) S.doma.push({ id: S.doma.length, x, y, tip, vlad, n, ochered: [], strel: 0, udar: 0 }); return [S, P]; };
  const zhit = (S, P, s) => { for (let i = 0; i < s * 30 && !S.itog; i++) { shag(S, P, 1 / 30); S.sob.length = 0; } };
  const staryj = (S, P, c) => NT.hody(S, P, 2).some(h => h.c === c); // старый бот считает эту цель посильной?
  // 1. Защита: игрок бьёт по планете бота 16 искрами, на ней 6. С умом бот переливает с соседней — планета устояла.
  const zashchita = um => { const [S, P] = pole([[0, 2.5, 'korobok', 2, 6], [2.4, 3.6, 'korzina', 2, 24], [0, -2.5, 'korzina', 1, 32]]), a = S.doma[2]; poslat(S, P, 4, 2); zhit(S, P, 0.6);
    const h = um ? UM.hod(S, P, 2, 3) : null; if (h) UM.sdelat(S, P, h); zhit(S, P, 6); return [a.vlad, h && h.vid, h && h.c === a]; };
  const z1 = zashchita(true), z0 = zashchita(false); ok(z1[0] === 2 && z1[1] === 'zashchita' && z1[2], `защита: бот не перелил искры на атакованную планету (хозяин ${z1[0]}, ход ${z1[1]})`); ok(z0[0] === 1, 'самопроверка защиты: без ума планета должна пасть');
  // 2. Перехват: игрок берёт ничью (8 искр) десятью искрами. Бот с 16 искрами (половина 8) старым счётом её не берёт, с прогнозом — берёт следом.
  const perehvat = um => { const [S, P] = pole([[0, 0, 'korobok', 0, 8], [0, -2.4, 'korobok', 1, 20], [0, 3.6, 'korobok', 2, 16]]), c = S.doma[2]; poslat(S, P, 3, 2); zhit(S, P, 0.2);
    const h = um ? UM.hod(S, P, 2, 3) : null, st = staryj(S, P, c); if (h) UM.sdelat(S, P, h); zhit(S, P, 6); return [c.vlad, h && h.vid, st]; };
  const p1 = perehvat(true), p0 = perehvat(false); ok(p1[0] === 2 && p1[1] === 'perehvat', `перехват: бот не взял ничью следом за игроком (хозяин ${p1[0]}, ход ${p1[1]})`); ok(p0[0] === 1 && !p0[2], 'самопроверка перехвата: старый бот эту цель брать не должен');
  // 3. Удар в пустую: игрок только что услал половину с планеты (24 → 12). Бот (половина 16) старым счётом не дотягивается до 24, с прогнозом — бьёт.
  const pustaya = um => { const [S, P] = pole([[0, -1.2, 'korobok', 1, 24], [3, -3.5, 'korobok', 0, 40], [0, 1.6, 'korobok', 2, 32]]), c = S.doma[2]; poslat(S, P, 2, 3);
    const st = staryj(S, P, c), h = um ? UM.hod(S, P, 2, 3) : null; if (h) UM.sdelat(S, P, h); zhit(S, P, 6); return [c.vlad, h && h.vid, st]; };
  const u1 = pustaya(true), u0 = pustaya(false); ok(u1[0] === 2 && u1[1] === 'pustaya', `удар в пустую: бот не ударил по планете, с которой ушли искры (хозяин ${u1[0]}, ход ${u1[1]})`); ok(u0[0] === 1 && !u0[2], 'самопроверка удара в пустую: старый бот эту цель брать не должен');
  // 4. Не оголять: на планету бота летит удар, который она выдержит только целой. С неё бот не шлёт.
  { const [S, P] = pole([[0, 2.5, 'korobok', 2, 20], [0, -2.5, 'korzina', 1, 34], [2.6, 0.4, 'korobok', 0, 3]]); poslat(S, P, 3, 2); zhit(S, P, 0.5); const h = UM.hod(S, P, 2, 3);
    ok(!h || !h.ist.includes(S.doma[2]), 'не оголять: бот услал искры с планеты, по которой идёт удар'); const [S2, P2] = pole([[0, 2.5, 'korobok', 2, 20], [0, -2.5, 'korzina', 1, 34], [2.6, 0.4, 'korobok', 0, 3]]), h2 = UM.hod(S2, P2, 2, 3); ok(h2 && h2.ist.includes(S2.doma[2]), 'самопроверка «не оголять»: без удара бот с этой планеты шлёт'); }
  // 5. Прогноз честен: что предсказал — то и вышло (хозяин и искры ±2) на поле с двумя встречными ударами.
  { const [S, P] = pole([[0, 0, 'korzina', 0, 9], [0, -2.4, 'korobok', 1, 30], [0, 4.4, 'korzina', 2, 40]]), c = S.doma[2]; poslat(S, P, 3, 2); zhit(S, P, 0.3); poslat(S, P, 4, 2); const q = UM.prognoz(P, c, UM.potoki(S, P)[c.id], 5); zhit(S, P, 5);
    ok(q.vlad === c.vlad && Math.abs(q.n - c.n) <= 2, `прогноз разошёлся с делом: ждали хозяина ${q.vlad} и ${q.n.toFixed(1)} искр, вышло ${c.vlad} и ${c.n.toFixed(1)}`); }
  // 6. Галочка: без «Ума» раздела um нет, и бот ходит по-старому.
  ok(primenit(RAW, vybrat(RAW.opyty, {})).um && !primenit(RAW, vybrat(RAW.opyty, { um: 'vykl' })).um, 'галочка «Ум соперника» не выключается');
  // 7. Сила ума идёт за мерой игрока: слабому (мера 0) ум не достаётся — партии те же до искры; сильному («как Роман», мера 3) побед заметно меньше, но не стена.
  const zam = (th, mk, um) => { const DJ = J('dirizher.json'); if (!um) delete DJ.um; let w = 0, n = 0; for (let b = 1; b <= 15; b += 2) for (let u = 0; u < 5; u++) for (let i = 0; i < 2; i++) { const seed = 7919 * i + 13 + b * 31 + u; w += PU.partiya({ blok: b, uroven: u, proigr: 0, vBloke: 0, boss: 0 }, th, th > 0 ? 1.6 : 3, mk(seed), seed, true, { DZ, DJ }).win; n++; } return Math.round(w / n * 100); };
  const rom = s => roman(1.6, 3, 0.8, s, RAW.um), nov = LYUDI['новичок пальцем (5 с)'], r1 = zam(3, rom, true), r0 = zam(3, rom, false), n1 = zam(0, nov, true), n0 = zam(0, nov, false);
  ok(n1 === n0, `новичок (мера 0) почувствовал ум: побед ${n1} % вместо ${n0} %`); ok(r0 - r1 >= 8 && r1 >= 35, `сильный игрок: с умом ${r1} % побед, без ума ${r0} % (надо меньше на 8 п. и не ниже 35 %)`);
  console.log(`ПАСПОРТ силы ума: заказано 80 партий на робота; вышло: «как Роман» (мера 3) ${r0} % → ${r1} %, новичок (мера 0) ${n0} % → ${n1} %`);
  console.log(`ПАСПОРТ ума: заказано 4 приёма с самопроверкой, прогноз и галочка; вышло: защита ${z1[1]}, перехват ${p1[1]}, удар в пустую ${u1[1]}, провалов ${ploho}`); return ploho; }
if (process.argv[1] && process.argv[1].endsWith('test_um.mjs')) process.exit(proverit() ? 1 : 0);
