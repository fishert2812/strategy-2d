// Проверка блоков по 5 уровней и «Мерки»: node proby/neon/test_blok.mjs. Разбор — design/neon_podstroika_dofamin.md.
import { readFileSync } from 'node:fs';
import * as BL from './blok.js';
import * as MK from './merka.js';
import * as NT from './natyag.js';
import { novayaPartiya, shag, botHod } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import { sopernik, nastroit } from './lestnica.js';
const json = p => JSON.parse(readFileSync(new URL(p, import.meta.url)));
const M = json('./merka.json'), NJ = json('./natyag.json'), RAW = json('./neon.json');
let ploho = 0; const ok = (u, t) => { if (!u) { ploho++; console.log('  ПРОВАЛ: ' + t); } };

// 1. Поход: 15 блоков по 5 уровней и 5 боссов = 80 побед; узлы карты идут 1…30 без пропусков и назад не падают.
{ let s = BL.izStupeni(1), uzly = [], n = 0; while (!BL.konec(s) && n < 200) { uzly.push(BL.stupen(s)); s = BL.posle(s, true).sost; n++; }
  ok(n === 80, `побед на поход ${n}, а должно 80`); ok(new Set(uzly).size === 30 && uzly.every((u, i) => i === 0 || u >= uzly[i - 1]), 'узлы карты идут не по порядку');
  ok(BL.posle(BL.izStupeni(13), false).chto === 'povtor' && BL.stupen(BL.posle(BL.izStupeni(13), false).sost) === 13, 'поражение откатывает по карте');
  ok(BL.semya && [...Array(15)].every((_, i) => [0, 1, 2, 3, 4].every(u => BL.uzel({ blok: i + 1, uroven: u, boss: 0 }) % 6 !== 0)), 'обычный уровень блока стоит на узле стража (Роман 05.12, кадр «Узел 12 · В бой»)');
  const k = BL.kartaBlokov(BL.izStupeni(13)); ok(k.length === 20 && k.filter(x => x.tut).length === 1 && k.filter(x => x.zazhzhen).length === 8, 'карта блоков: 20 остановок, 8 зажжено на узле 13'); }

// 2. Кривая блока: натяг соперника растёт от уровня 1 к 5, босс не мягче 4-го; поражение на уровне смягчает.
{ const x = [0, 1, 2, 3, 4].map(u => MK.natyag(M, 0, u, 0)); ok(x.every((v, i) => i === 0 || v > x[i - 1]), 'натяг не растёт по уровням: ' + x.map(v => v.toFixed(2)));
  ok(MK.natyag(M, 0, 'boss', 0) > x[3], 'босс мягче 4-го уровня'); ok(MK.natyag(M, 0, 4, 0, 2) < x[4], 'поражение не смягчает уровень'); }

// 2а. Без блоков (узел = одна партия) кривая берёт уровень bez_bloka: натяг и рычаги — числа, а не NaN (было: пустое число в json — соперник без Ядра).
{ const x = MK.natyag(M, 0, M.bez_bloka, MK.trudnost(M, 4, 'p')), r = MK.rychagi(M, NJ, x, 3); ok([x, r.dumaet_s, r.zapas, r.oshibka].every(Number.isFinite), `без блоков натяг ${x}, рычаги ${JSON.stringify(r)}`); ok(!Number.isFinite(MK.natyag({ ...M, cel: [] }, 0, M.bez_bloka, 0)), 'самопроверка: пустая кривая должна давать не число'); }

// 3. Бот не быстрее игрока (слово Романа 05.12): пауза бота не короче темпа при любом натяге.
for (const x of [-6, -2, 0, 2, 4]) { const r = MK.rychagi(M, NJ, x, 2); ok(r.dumaet_s >= 2 * M.rMin - 1e-9, `натяг ${x}: бот ходит раз в ${r.dumaet_s.toFixed(2)} с при темпе игрока 2 с`); }

// 4. Серии не уносят: 5 лёгких побед подряд поднимают меру не больше чем на 5 × D; сторож ловит старую подстройку (самопроверка).
const seriya = posle => { let s0 = posle.start(), s = s0; for (let i = 0; i < 5; i++) s = posle.shag(s); return posle.val(s) - posle.val(s0); };
const merka = { start: () => MK.novoe(M), shag: s => MK.posle(M, s, { pobeda: true, minDol: 0.7, maxDol: 0.9, x: 0, b: 0 }), val: s => s.th };
const staraya = { start: () => NT.novoe(NJ, true), shag: s => NT.posle(NJ, s, true, 0.6, { maxDol: 0.9, t: 50, umno: true }), val: s => s.s };
const storozh = d => d <= 5 * M.D + 1e-9;
ok(storozh(seriya(merka)), `5 побед подряд подняли меру на ${seriya(merka).toFixed(2)}`);
ok(!storozh(seriya(staraya)), 'самопроверка: сторож не видит разгона старой подстройки'); // старая: +1,86 силы за 5 побед

// 5. Робот (ход раз в 3 с) на узле 8: на 1-м уровне выигрывает чаще, чем на 5-м.
{ const dolya = u => { let w = 0; for (let i = 0; i < 24; i++) { const P = primenit(RAW, vybrat(RAW.opyty, {})); for (const o of RAW.opyty) if (o.zakon) delete P[o.k]; if (P.rezh) P.rezh.vkl = false;
    const sop = sopernik(P.lestnica, RAW.soperniki.spisok, 8); sop.boss = false; const ur = nastroit(P, sop); delete P.cel; delete P.urok;
    const x = MK.natyag(M, 0, u, MK.trudnost(M, 8, 'p')), r = MK.rychagi(M, NJ, x, 3); P.sop.start += r.zapas;
    const S = novayaPartiya(P, 100 + i * 13, ur), T = NT.nachalo({ ...NJ, v_partii: { ...NJ.v_partii, sobran_k: 1 } }, S, P, 0, true); T.b = { dumaet_s: r.dumaet_s, oshibka: r.oshibka };
    let t = 2; while (!S.itog && S.t < 300) { shag(S, P, 1 / 30); NT.shag({ ...NJ, v_partii: { ...NJ.v_partii, sobran_k: 1 } }, T, S, P, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = 3; botHod(S, P, 1, 0.15); } }
    w += S.itog === 1; } return w / 24; };
  const d1 = dolya(0), d5 = dolya(4); console.log(`  робот на узле 8: уровень 1 — ${Math.round(d1 * 100)} % побед, уровень 5 — ${Math.round(d5 * 100)} %`);
  ok(d1 > d5 + 0.15, 'разгона в блоке нет'); }

console.log(ploho ? `ПРОВАЛОВ: ${ploho}` : 'блоки и «Мерка»: всё в порядке'); process.exit(ploho ? 1 : 0);
