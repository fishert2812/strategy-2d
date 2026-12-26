// Сторож живого соперника замеров (design/neon_svobodno/zamer_zhivoj/zhivoj.mjs, как запускать замер — README.md там же).
// node proby/neon/svobodno/test_svob_zamer_zhivoj.mjs — без браузера, до 20 с.
// Зачем: до 22.12 общий робот мерил против новичкового соперника (мера 0, natyag.shag), а игра зовёт «Дирижёра» и растит меру. Замеры показывали 91–93 % побед вместо 54–57 %.
// 1. Соперник замера живой: в каждой партии длиннее 12 с натяг считал dirizher.shag; мера растёт; зеркало включается, как в игре.
// 2. Семена постоянны: блок 1 робот берёт заметно чаще, чем поздний блок (6 и его страж) с мерой, какая бывает у него в походе.
// 3. main.js зовёт соперника теми же словами, что замер. Игра поменяла вызов — поправь zhivoj.mjs и строку здесь.
// Самопроверка: новичковый соперник обязан провалить пункты 1 и 2, испорченный main.js — пункт 3; одно семя дважды даёт одну партию.
import { kodMain } from './kod_main.mjs';
import { readFileSync } from 'node:fs';
import { pohod, partiya, telefon, NASTR } from '../../../design/neon_svobodno/zamer_zhivoj/zhivoj.mjs';
const T0 = Date.now(), SERIJ = 3, POZDNO = { th: 2.4, n: 25, temp: 3 }, RAZNICA = 0.25; // POZDNO — средняя мера Z12 в походе (README, базовые числа); на 16 походах разница около 0,6, у новичкового соперника — меньше 0,1
let oshibok = 0; const ok = (usl, chto) => { if (!usl) { oshibok++; console.log('  ПРОВАЛ: ' + chto); } };
const dolya = z => z.filter(r => r.itog === 1).length / z.length, pc = x => Math.round(100 * x) + ' %';

function proverka(nastr) { const o = { ...nastr, popytok: 1 }, serii = (bloki, nachalo) => Array.from({ length: SERIJ }, (_, s) => pohod(s, o, bloki, { nachalo }).partii).flat(), b1 = serii([1, 1]), pozd = serii([6, 6], { merka: POZDNO }), vse = [...b1, ...pozd], bed = {};
  const dolgie = vse.filter(r => r.t > 12), nemye = dolgie.filter(r => !(r.dir > 0)); if (dolgie.length < 15 || nemye.length) bed.dirizher = `партий длиннее 12 с: ${dolgie.length}, без «Дирижёра»: ${nemye.length}`;
  if (!b1.some(r => r.th > 0.5)) bed.mera = 'мера в блоке 1 не растёт';
  if (!b1.some(r => r.zerk > 0)) bed.zerkalo = 'зеркало в блоке 1 не включилось ни разу';
  const a = dolya(b1), b = dolya(pozd); if (!(a - b >= RAZNICA)) bed.bloki = `блок 1 — ${pc(a)}, поздний блок — ${pc(b)}: разница меньше ${pc(RAZNICA)}`;
  return { bed, a, b, n: vse.length }; }

const VYZOVY = [ // слова main.js, которые повторяет zhivoj.mjs
  'DZ.nachalo(DJ, MJ, nt, S, P, { th: mkSost.th, x: mk.x, temp: mkSost.temp, uroven: mk.u, proigr: ub ? ub.proigr : 0, pobed: blk ? lest.podryad || 0 : 0, blok: MK.blokNomer(ub), zerk: mk.zerk })',
  'shag(S, P, dt); if (pcZ) PC.shag(pcZ, S, P); if (zh) ZH.shag(zh, S, P, dt); else if (nt && nt.dz) DZ.shag(DJ, MJ, NJm, nt, S, P, dt)',
  "mkSost = (nt.dz ? DZ.posle.bind(null, DJ) : MK.posle)(MJ, mkSost, { pobeda: e.kto === 1, minDol: nt.minDol, maxDol: nt.maxDol, x: mk.x, b: mk.b + RZ.bVar(P.rezhisser, rzV), bVar: RZ.bVar(P.rezhisser, rzV) }, S, nt)",
  'x = MK.natyag(MJ, mkSost.th, u, b, ub ? ub.proigr : 0, MK.blokNomer(ub))',
  '{ p: pch, acc: zs.ruch ?? zs.acc, ur: PC.uroven(pch, P.pocherk) }', 'mk.r = { ...mk.r, zapas: 0 }', 'P.sop.start += mk.r.zapas',
  "hran('neon_zerkalo', DZ.zerkPosle(DJ, zkSost(), pobeda))", "hran('neon_pocherk', PC.nakopit(hran('neon_pocherk'), p, P.pocherk))",
];
const net = tekst => VYZOVY.filter(v => !tekst.includes(v)), MAIN = kodMain();

const zh = proverka({}); for (const k in zh.bed) ok(false, `живой соперник, ${k}: ${zh.bed[k]}`);
for (const v of net(MAIN)) ok(false, 'в main.js больше нет вызова, который повторяет замер (сверь novaya() и событие konec с zhivoj.mjs): ' + v.slice(0, 90));
{ const b = { blok: 2, uroven: 0, proigr: 0, vBloke: 0, boss: 0 }, r = Math.random, f = s => JSON.stringify(partiya(b, s, telefon(0), NASTR).r); ok(f(5) === f(5), 'одно семя дало две разные партии'); ok(f(5) !== f(6), 'разные семена дали одну партию'); ok(Math.random === r, 'замер не вернул Math.random на место'); }
// Самопроверка
const nv = proverka({ sopernik: 'novichok' }); for (const k of ['dirizher', 'mera', 'zerkalo', 'bloki']) ok(nv.bed[k], `самопроверка: новичковый соперник прошёл проверку «${k}»`);
ok(net(MAIN.replaceAll('DZ.shag(', 'NT.shag(')).length === 1, 'самопроверка: main.js без «Дирижёра» прошёл сверку');
console.log(`  ${oshibok ? 'ПРОВАЛОВ ' + oshibok : 'ок'}: живой соперник — блок 1 ${pc(zh.a)}, поздний ${pc(zh.b)}; новичковый — ${pc(nv.a)} и ${pc(nv.b)}; партий ${zh.n + nv.n}, вызовов main.js ${VYZOVY.length}, ${((Date.now() - T0) / 1000).toFixed(1)} с`);
process.exit(oshibok ? 1 : 0);
