// test_svob_povedenie: «Соперник под твою руку» (галочка sv_povedenie, АРИЗ design/neon_svobodno/ariz_povedenie_2412.md; Роман 24.12: «Он должен не менять силу»).
//  1. ступень: поражения вниз, победы вверх, не дальше max; без галочки и с «Часами» её нет;  2. рост и запас планет обеих сторон не меняются ни при какой ступени;
//  3. после трёх поражений соперник ходит не реже, но чаще бьёт в самую крепкую планету игрока, прицел прежний;  4. после трёх побед подряд ходит чаще, на страже нет;
//  5. пора добивать — соперник обычный.  Самопроверка: нулевые ручки обязаны дать красное в 3 и 4.
import * as SIM from './sim.js'; import { igra } from '../../../design/neon_svobodno/robot_igrok_2312/igra.mjs';
let bed = 0; const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) bed++; };
const G = await igra(), Q = G.D.opyty.find(o => o.k === 'sv_povedenie').pravka.svob.povedenie; G.DJ.chasy_vkl = 0; // бой по правилам 17 декабря: «Часов соперника» нет
const boj = (proigr, pobed, vkl = true, boss = 0) => G.sobrat({ blok: 8, uroven: 0, proigr, pobed, vBloke: proigr, boss, faza: 0 }, G.telefon(), { galki: { sv_pravila17: 'vkl', sv_povedenie: vkl ? 'vkl' : 'vykl' } });
const st = (...a) => boj(...a).nt.dz.pv || 0;
nado(st(0, 0) === 0 && st(1, 0) === -1 && st(9, 5) === -Q.vniz.max && st(0, 2) === 2 && st(0, 9) === Q.vverh.max && !st(3, 0, false), `1. ступень: 1 поражение ${st(1, 0)}, 9 поражений ${st(9, 5)}, 2 победы ${st(0, 2)}, 9 побед ${st(0, 9)}, без галочки ${st(3, 0, false)}`);
G.DJ.chasy_vkl = 1; nado(st(3, 0) === 0, '1. с «Часами соперника» не складывается'); G.DJ.chasy_vkl = 0;
// Поле без ходов: соперник молчит, видно только рост.
const rost = q => { const S = q.S; S.botT = Infinity; const a = S.doma.map(d => d.n); for (let i = 0; i < 240; i++) SIM.shag(S, q.P, 1 / 60); return JSON.stringify([a, S.doma.map(d => d.n), S.hod2 ?? 1]); };
const r0 = rost(boj(0, 0, false)); nado([[0, 0], [0, 3]].every(a => rost(boj(...a)) === r0) && rost(boj(3, 0)) === rost(boj(3, 0, false)), '2. запас на старте и рост всех планет те же, что без галочки, при любой ступени');
nado(st(0, 3, true, 2) === 0 && st(2, 0, true, 2) === -2, '1. на страже победы подряд соперника не ускоряют, поражения помогают');
// Рука: сколько ходов в минуту и сколько из них «в лоб». Игрок шлёт залп раз в 3 с, чтобы у соперника был живой темп.
const ruka = (proigr, pobed) => { let hodov = 0, mimo = 0, lob = 0, sek = 0; for (let k = 0; k < 8; k++) { const q = boj(proigr, pobed), S = q.S; let zh = 0, tP = -9; const vid = new WeakSet();
  for (let i = 0; i < 60 * 25 && !S.itog; i++) { if ((zh -= 1 / 60) <= 0) { zh = 3 + k * 0.1; const d = S.doma.find(d => d.vlad === 1), c = S.doma.find(c => c.vlad !== 1 && SIM.vidno(S, q.P, d, c)); if (d && c) SIM.poslat(S, q.P, d.id, c.id); } G.shag(q, 1 / 60); sek += 1 / 60;
    for (const d of S.doma) if (d.vlad === 2) for (const o of d.ochered) if (!vid.has(o)) { vid.add(o); if (S.t - tP > 0.3) hodov++; tP = S.t; const c = S.doma[o.v], t = c && c.vlad !== 2 && SIM.pricel(S, q.P, d, c); mimo += !!t && Math.hypot(t.x - o.tx, t.y - o.ty) > 0.02; } }
  lob += q.nt.lob; } return { hodov: +(60 * hodov / sek).toFixed(1), lob: +(60 * lob / sek).toFixed(1), mimo }; };
const proverka = (pech = true) => { const o = ruka(0, 0), n = ruka(3, 0), v = ruka(0, 3), a = n.lob > o.lob && n.hodov > 0.85 * o.hodov && n.mimo === o.mimo, b = v.hodov > o.hodov && v.mimo === o.mimo; if (pech) { nado(a, `3. после трёх поражений ходов в минуту ${o.hodov} → ${n.hodov}, из них в лоб ${o.lob} → ${n.lob}, мимо ${n.mimo}`); nado(b, `4. после трёх побед подряд ходов в минуту ${o.hodov} → ${v.hodov}, мимо ${v.mimo}`); } return [a, b]; };
proverka();
{ const q = boj(3, 0); q.nt.yavT = 1e9; q.P.svob.bot.dobit = { yav_s: 1 }; for (let i = 0; i < 30; i++) G.shag(q, 1 / 60); nado(!q.nt.lobPv && q.nt.dz.pvK === 1, '5. пора добивать: лишних ходов в лоб нет'); }
{ const b = JSON.stringify(Q); Q.vniz.lob = 0; Q.vverh.pauza = 0; const [x, y] = proverka(false); Object.assign(Q, JSON.parse(b)); nado(!x && !y, 'самопроверка: ручки по нулям — проверки 3 и 4 красные'); }
console.log(`ПАСПОРТ svob_povedenie: вниз в лоб ${Q.vniz.lob}, вверх пауза ${Q.vverh.pauza}, расхождений ${bed}`); console.log(bed ? 'svob_povedenie: ПРОВАЛ' : 'svob_povedenie: ок'); process.exit(bed ? 1 : 0);
