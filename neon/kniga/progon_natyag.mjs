// Текстовая симуляция подстройки соперника: node proby/neon/progon_natyag.mjs [серий] [партий в серии]
// Роботы-игроки разной силы играют серии партий подряд. Сравниваем четыре способа выбирать соперника:
// оригинал (числа первой версии, уровень = побед подряд), неон сейчас (режиссёр + уровень = побед подряд),
// «натяжение» на числах оригинала и на числах неона. Меряем партии после разгона (с 11-й).
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, botHod, sila } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import * as NT from './natyag.js';
const json = p => JSON.parse(readFileSync(new URL(p, import.meta.url)));
const N0 = json('./natyag.json'), ORIG = json('../../bashni/bashni.json'), NEON0 = json('./neon.json');
const NEON = primenit(NEON0, vybrat(NEON0.opyty, {})); for (const o of NEON0.opyty) if (o.zakon) delete NEON[o.k]; delete NEON.lestnica;
const NEON_BEZ = JSON.parse(JSON.stringify(NEON)); NEON_BEZ.rezh.vkl = false;
const N = N0, sliyanie = (a, b) => { const o = JSON.parse(JSON.stringify(a)); for (const k in b) Object.assign(o[k], b[k]); return o; };
const SERIJ = +(process.argv[2] || 30), PARTIJ = +(process.argv[3] || 40), RAZGON = 10, DT = 1 / 30;

export const igroki = [['новичок (ход раз в 8 с, часто ошибается)', 8, 0.4], ['медленный (раз в 5 с)', 5, 0.15], ['средний (раз в 3 с)', 3, 0.15], ['быстрый (раз в 1,5 с)', 1.5, 0.15]];

function partiya(D, seed, ur, igrok, nat, N, umno = false) { // nat: { s } — играть с «натяжением» при силе s
  const S = novayaPartiya(D, seed, ur), T = nat ? NT.nachalo(N, S, D, nat.s, umno) : null;
  let tI = 2, minD = 1, maxD = 0, udary = 0;
  while (!S.itog && S.t < 600) {
    shag(S, D, DT); if (T) NT.shag(N, T, S, D, DT);
    const a = sila(S, 1), b = sila(S, 2), d = a / (a + b || 1); minD = Math.min(minD, d); maxD = Math.max(maxD, d);
    for (const e of S.sob) if (e.tip === 'udar' && e.vlad === 2 && S.doma[e.dom].vlad === 1) udary++;
    S.sob.length = 0; tI -= DT; if (tI <= 0) { tI = igrok[1]; botHod(S, D, 1, igrok[2]); }
  }
  return { pob: S.itog === 1, t: S.t, minD, maxD, udary: udary / (S.t / 60), zhad: T ? T.zhadnichal : 0 };
}

export function seriya(rezhim, igrok, sid) {
  const D = rezhim.D, NN = rezhim.N || N; let podryad = 0, sost = NT.novoe(NN); const out = [];
  for (let p = 0; p < PARTIJ; p++) {
    const seed = sid * 100003 + p * 7919;
    const r = rezhim.nat ? partiya(D, seed, 0, igrok, sost, NN, rezhim.umno) : partiya(D, seed, Math.min(5, podryad), igrok, null);
    if (rezhim.nat) r.s = sost.s; out.push(r);
    if (rezhim.nat) sost = NT.posle(NN, sost, r.pob, r.minD, { maxDol: r.maxD, t: r.t, umno: rezhim.umno }); else podryad = r.pob ? podryad + 1 : 0;
  }
  return out;
}

export const rezhimy = [
  { imya: 'Оригинал: числа первой версии, соперник = побед подряд', D: ORIG },
  { imya: 'Неон сейчас: режиссёр радости, соперник = побед подряд', D: NEON },
  { imya: 'Натяжение на числах оригинала', D: ORIG, nat: true },
  { imya: 'Натяжение на числах неона (режиссёр выключен)', D: NEON_BEZ, nat: true },
  { imya: 'Умное натяжение на числах неона: шаг сам ищет игрока (правило Кестена), шкала шире', D: NEON_BEZ, nat: true, umno: true },
];
const BEZ_PARTII = { v_partii: { vyshe: 2, nizhe: -1, zhadnost: -1 } }, BEZ_ZHAD = { v_partii: { zhadnost: -1 } };
export const razbor = [ // что даёт каждый слой (на числах оригинала)
  { imya: 'Разбор: только слой «между партиями»', D: ORIG, nat: true, N: sliyanie(N0, BEZ_PARTII) },
  { imya: 'Разбор: между партиями + выбор хода, без жадности', D: ORIG, nat: true, N: sliyanie(N0, BEZ_ZHAD) },
];

export function svod(vse) {
  const z = vse.filter((_, i) => i % PARTIJ >= RAZGON), n = z.length, pc = x => (x / n * 100).toFixed(0).padStart(3) + ' %';
  const vyt = N.merila.vytashchil, pob = z.filter(r => r.pob);
  return { n, pob: pob.length / n, vyt: pob.filter(r => r.minD <= vyt).length / n, razgrom: pob.filter(r => r.minD >= N.mezhdu.razgrom).length / n,
    upustil: z.filter(r => !r.pob && r.maxD >= 0.6).length / n, napr: z.filter(r => NT.napryazhenie(N, r.pob, r.minD, r.maxD, r.t) >= N.umno.napr_ot).length / n, dolgo: z.filter(r => r.t > 120).length / n, t: z.reduce((s, r) => s + r.t, 0) / n, udary: z.reduce((s, r) => s + r.udary, 0) / n, s: z.reduce((s, r) => s + r.s, 0) / n,
    stroka() { return `побед ${pc(this.pob * n)}, вытащил ${pc(this.vyt * n)}, разгромов ${pc(this.razgrom * n)}, упустил ${pc(this.upustil * n)}, напряжённых ${pc(this.napr * n)}, дольше 2 мин ${pc(this.dolgo * n)}, партия ${this.t.toFixed(0).padStart(3)} с, его ударов по тебе в минуту ${this.udary.toFixed(0).padStart(3)}` + (vse[0].s != null && this.s ? `, сила соперника ${this.s.toFixed(2)}` : ''); } };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(`Серий ${SERIJ} по ${PARTIJ} партий, считаем с ${RAZGON + 1}-й. «Вытащил» — победа, где доля сил падала до ${N.merila.vytashchil * 100} % и ниже. «Разгром» — победа, где доля ни разу не падала ниже ${N.mezhdu.razgrom * 100} %. «Упустил» — поражение после доли 60 % и выше.`);
  for (const rz of (process.env.RAZBOR ? razbor : rezhimy)) {
    console.log('\n' + rz.imya);
    for (const ig of igroki) { const vse = []; for (let s = 1; s <= SERIJ; s++) vse.push(...seriya(rz, ig, s)); const v = svod(vse); console.log(`  ${ig[0].padEnd(40)} ${v.stroka()}`); }
  }
}
