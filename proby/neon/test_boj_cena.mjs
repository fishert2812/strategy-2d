// test_boj_cena: режим боя «Цена и Осада» (галочка cena, neon.json → cena_osada, boj_cena.js; design/neon_rezhimy/rezhimy.md А3.1).
// Роман 11.12: «если играть с человеком, то… нужно обыграть его чисто в моментуме… придумать новые режимы на текущую механику… с точки зрения защиты… тактики».
// (а) без галочки 50 партий с ботами дают тот же итог, что до режима (эталон снят на коммите 80ed4fc);
// (б) с галочкой: цена 1/2/3/1 на жестах 0,0/0,5/1,0/3,5 с, жест при Ядре < цены не идёт, цена до отряда, вес 0,67 на пути 11,2, броня 1,8, сшибка в весах;
// (в) компьютер не замирает: за 120 с против бездействующего игрока ходит, платит и берёт Ядро.
// Запуск: node proby/neon/test_boj_cena.mjs. Самопроверки: сломанные числа обязаны дать красное.
import { readFileSync } from 'node:fs';
import * as sim from './sim.js';
import { primenit, vybrat } from './opyty.js';
import * as NT from './natyag.js';
import * as DZ from './dirizher.js';
import * as BC from './boj_cena.js';
const J = f => JSON.parse(readFileSync(new URL('./' + f, import.meta.url))), D = J('neon.json'), NJ = J('natyag.json'), MJ = J('merka.json'), DJ = J('dirizher.json');
let zamerov = 0; const plokho = [], nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const pravila = (cena, zakon = null) => primenit(D, vybrat(D.opyty, cena ? { cena: 'vkl' } : {}, zakon)), DT = 1 / 30;

// (а) 50 партий: игрок — botHod раз в 1,2 с ± 40 %; нечётные — встроенный компьютер ур. 5, чётные — «Натяжение» с «Дирижёром». Законы по кругу.
// Отпечаток FNV — по итогу, времени и захватам каждой партии и по каждой сшибке, вылазке, рывку, удару в лоб.
function polsotni(P0) { const ZAK = [null, 'kom', 'veter', null, 'razgon'], ev = {}; let pob = 0, sumT = 0, zah = 0, h = 2166136261;
  const fnv = s => { for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; };
  for (let s = 1; s <= 50; s++) {
    const P = P0(ZAK[s % 5]), seed = 7001 + s * 131, S = sim.novayaPartiya(P, seed, 5), r = sim.rng(seed * 3 + 1);
    let nt = null; if (s % 2 === 0) { nt = NT.nachalo(NJ, S, P, 0, true); nt.b = { dumaet_s: 2, oshibka: 0.05 }; DZ.nachalo(DJ, MJ, nt, S, P, { x: 0, temp: 1.2, uroven: 2, proigr: 0, blok: 3 }); }
    let tA = 0.5, z = 0;
    while (!S.itog && S.t < 200) { sim.shag(S, P, DT); if (nt) DZ.shag(DJ, MJ, NJ, nt, S, P, DT);
      for (const e of S.sob) { if (e.tip === 'zahvat') z++; if (e.tip === 'cena') ev.cena = (ev.cena || 0) + 1; if (['sshibka', 'volosok', 'vylazka', 'zhadnost', 'lob'].includes(e.tip)) { ev[e.tip] = (ev[e.tip] || 0) + 1; fnv(e.tip + (e.proshlo ?? '')); } }
      S.sob.length = 0; tA -= DT; if (tA <= 0) { tA = 1.2 * (0.6 + r() * 0.8); sim.botHod(S, P, 1, 0.1); } }
    pob += S.itog === 1; sumT += S.t; zah += z; fnv(`${S.itog}:${S.t.toFixed(4)}:${z};`);
  }
  return { ev, pob, sumT: +sumT.toFixed(3), zah, h };
}
const ETALON = { ev: { sshibka: 305, lob: 36, vylazka: 22, volosok: 3 }, pob: 44, sumT: 1925.733, zah: 720, h: 2514253396 }; // node на 80ed4fc (до режима), тот же polsotni
const sverit = (a, b) => JSON.stringify(a) === JSON.stringify(b);
console.log('(а) Без галочки игра та же: 50 партий с ботами против эталона до режима');
const bez = polsotni(z => pravila(false, z)), sGal = polsotni(z => pravila(true, z));
nado(sverit(bez, ETALON), `без галочки: ${JSON.stringify(bez)}; эталон ${JSON.stringify(ETALON)}`);
nado(!sverit(sGal, ETALON) && sGal.ev.cena > 0, `самопроверка: с галочкой партии другие (побед ${sGal.pob}, время ${sGal.sumT}, захватов ${sGal.zah}, оплат ${sGal.ev.cena}) — замер чувствует режим`);
nado(!pravila(false).cena_osada && !!pravila(true).cena_osada && !pravila(true, 'popkorn').cena_osada && pravila(false).doma.hq.bronya === 2, 'раздел cena_osada только с галочкой и не в «Попкорне»; без галочки броня Ядра 2');

// (б) Правила с галочкой. Вернёт список нарушений на числах P (для самопроверок на сломанных числах).
function pravilaCeny(P) { const n = [], S = sim.novayaPartiya(P, 11, 0), hq = S.doma[0];
  const ceny = []; for (const t of [0, 0.5, 1.0, 3.5]) { S.t = t; hq.n = 40; ceny.push(BC.cenaZhesta(S, P, 1)); BC.zhest(S, P, 1, () => 1); }
  if (ceny.join('/') !== '1/2/3/1') n.push('цена жестов 0,0/0,5/1,0/3,5 с: ' + ceny.join('/') + ' (ждём 1/2/3/1)');
  S.t = 10; hq.n = 0.9; let zval = false; const k0 = BC.zhest(S, P, 1, () => { zval = true; return 5; }); if (k0 || zval || hq.n !== 0.9) n.push('жест при Ядре 0,9 < цены 1 прошёл');
  S.t = 20; hq.n = 1; BC.zhest(S, P, 1, () => 3); if (hq.n !== 0) n.push('Ядро = цене: жест не обнулил Ядро (' + hq.n + ')');
  S.t = 30; hq.n = 10; hq.ochered = []; const k = BC.zhest(S, P, 1, () => sim.poslat(S, P, 0, 2)); if (k !== 5 || hq.n !== 9) n.push(`жест из Ядра 10: отряд ${k}, Ядро ${hq.n} (ждём цену до отряда: отряд 5 из 9)`);
  S.t = 40; hq.n = 10; const c0 = BC.cenaZhesta(S, P, 1); BC.zhest(S, P, 1, () => 0); if (hq.n !== 10 || BC.cenaZhesta(S, P, 1) !== c0) n.push('жест без отряда взял цену или вырастил окно');
  const v = BC.vesPuti(P, 11.2); if (Math.abs(v - 0.672) > 1e-9) n.push('вес на пути 11,2: ' + v.toFixed(3) + ' (ждём 0,67)');
  if (sim.vesVoina(P, { put: 11.2, vlad: 1 }) !== v || BC.vesPuti(P, 2) !== 1 || BC.vesPuti(P, 99) !== P.cena_osada.ostyv.min) n.push('вес не идёт в удар (vesVoina) или не держит края d0/min');
  if (P.doma.hq.bronya !== 1.8) n.push('броня Ядра ' + P.doma.hq.bronya + ' (ждём 1,8)');
  const iskry = (m, put) => Array.from({ length: m }, () => ({ put })), ish = BC.ishodSshibki(P, iskry(10, 0), iskry(10, 11.2)); if (ish.pob !== 1 || ish.k !== 7) n.push(`сшибка 10 ближних на 10 дальних: победил ${ish.pob}, уцелело ${ish.k} (ждём 1 и 7: √(10² − 6,72²))`);
  return n; }
console.log('(б) Цена жеста, вес, броня, сшибка');
const P1 = pravila(true), nar = pravilaCeny(P1);
nado(!nar.length, 'цена 1/2/3/1, Ядро < цены — нет жеста, Ядро = цене — 0, цена до отряда, без отряда без цены, вес 0,67 на 11,2, броня 1,8, сшибка в весах' + (nar.length ? ' — ' + nar.join(' | ') : ''));
{ const S = sim.novayaPartiya(P1, 5, 5); S.botT = 1e9; let sh = 0; const s0 = S.sob.length; for (let i = 0; i < 200 && !sh; i++) { const a = S.doma[0], b = S.doma[1]; S.voiny.push({ id: 900 + i, vlad: 1, x: 0, y: 0, v: b.id, sk: 0, put: 0 }, { id: 1900 + i, vlad: 2, x: 0, y: 0.1, v: a.id, sk: 0, put: 11.2 }); }
  for (let i = 0; i < 60 && !sh; i++) { sim.shag(S, P1, DT); sh = S.sob.slice(s0).find(e => e.tip === 'sshibka'); }
  nado(sh && sh.vlad === 1 && sh.a === sh.b && sh.proshlo > 0, `сшибка в sim.js идёт в весах: поровну искр (${sh && sh.a} на ${sh && sh.b}), ближние победили, уцелело ${sh && sh.proshlo}`); }

// (в) Компьютер против бездействующего игрока, 120 с: встроенный botHod ур. 5 и «Натяжение». «Дирижёр» нарочно мягок к тому, кто не играет
// (и без галочки берёт Ядро пустого игрока за 107–164 с), поэтому ему 200 с и сравнение с той же партией без галочки.
console.log('(в) Компьютер не замирает и не копит Ядро');
function protivPustogo(P, vid, seed, predel = 120) { const S = sim.novayaPartiya(P, seed, 5); let nt = null;
  if (vid !== 'botHod') { nt = NT.nachalo(NJ, S, P, 0, true); nt.b = { dumaet_s: 2, oshibka: 0.05 }; if (vid === 'dirizher') DZ.nachalo(DJ, MJ, nt, S, P, { x: 0, temp: 1.5, uroven: 2, proigr: 0, blok: 3 }); }
  let cena = 0, maxHq = 0; while (!S.itog && S.t < predel) { sim.shag(S, P, DT); if (vid === 'dirizher') DZ.shag(DJ, MJ, NJ, nt, S, P, DT); else if (nt) NT.shag(NJ, nt, S, P, DT); for (const e of S.sob) if (e.tip === 'cena' && e.vlad === 2) cena++; S.sob.length = 0; maxHq = Math.max(maxHq, S.doma[1].n); }
  return { itog: S.itog, t: S.t, cena, maxHq }; }
const PROTIV = [];
for (const vid of ['botHod', 'natyag', 'dirizher']) for (const seed of [3, 4, 5]) { const pr = vid === 'dirizher' ? 200 : 120, q = protivPustogo(P1, vid, seed, pr), b = vid === 'dirizher' ? protivPustogo(pravila(false), vid, seed, 300) : null; PROTIV.push({ vid, seed, ...q });
  nado(q.itog === 2 && q.cena >= 3, `${vid}, поле ${seed}: компьютер заплатил за ${q.cena} жестов и взял Ядро за ${q.t.toFixed(1)} с из ${pr} (Ядро компьютера до ${Math.round(q.maxHq)})${b ? `; без галочки — за ${b.t.toFixed(1)} с` : ''}`); }

console.log('Самопроверки: сломанные числа дают красное');
const slom = (pr, chto) => { const P = pravila(true); pr(P); const n = pravilaCeny(P); nado(n.length > 0, `${chto} → красное: ${n[0] || 'НЕТ'}`); };
slom(P => { P.cena_osada.shtraf = 0; }, 'без штрафа окна');
slom(P => { P.cena_osada.ostyv.shag = 0.02; }, 'мельчание 0,02');
slom(P => { P.doma.hq.bronya = 2; }, 'броня 2');
slom(P => { P.cena_osada.okno_s = 4; }, 'окно 4 с');
{ const P = pravila(true); P.cena_osada.bot_zhdet = 0; const q = protivPustogo(P, 'botHod', 3); nado(!(q.itog === 2 && q.cena >= 3), `компьютер ждёт цену 0 (никогда) → замирает, проверка (в) это видит: итог ${q.itog}, оплат ${q.cena}`); }

console.log(`ПАСПОРТ test_boj_cena: заказано — без галочки 50 партий = эталон 80ed4fc ${JSON.stringify(ETALON)}; цена 1/2/3/1; вес 0,67 на 11,2; броня 1,8; компьютер берёт Ядро пустого игрока за 120 с (botHod, «Натяжение»; «Дирижёр» — 200 с), 3 поля.`);
console.log(`  вышло — без галочки ${JSON.stringify(bez)}; с галочкой ${JSON.stringify(sGal)}; компьютер: ${PROTIV.map(q => `${q.vid}/${q.seed} ${q.itog === 2 ? 'взял за ' + q.t.toFixed(0) + ' с' : 'НЕ взял'}, оплат ${q.cena}`).join('; ')}; замеров ${zamerov}, провалов ${plokho.length}`);
if (plokho.length) { console.log('ПРОВАЛ test_boj_cena:\n  ' + plokho.join('\n  ')); process.exit(1); }
console.log('«Цена и Осада»: всё в порядке');
