// Сторож «Соперник учится у тебя» (svob.bot.uchenik, 17.12; разбор — design/neon_svobodno/ariz_uchenik_1712.md).
// На уроках блока 1 соперник не целит в Ядро игрока, пока игрок сам не ударил в Ядро соперника или не прошло zhdet_s.
// Причина: журнал 17.12 — новичок проиграл урок 1.2 за 6 с и урок 1.4 за 20 с («жадный» бросок соперника всем в Ядро).
// node proby/neon/svobodno/test_svob_uchenik.mjs — без браузера. Самопроверка: без правила те же партии обязаны кончаться рано.
import { shag, poslat } from './sim.js';
import * as NT from './natyag.js';
import { J, NJ, MESTA, sobrat } from '../../../design/neon_svobodno/polya/pole_ur.mjs';
const UJ = J('urovni.json'), RAW = J('neon.json'), Uc = RAW.svob.bot.uchenik; let oshibok = 0, shagov = 0;
const ok = (u, t) => { shagov++; if (!u) { oshibok++; console.log('  ПРОВАЛ: ' + t); } };
const rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
// Партия новичка: раз в ~2,2 с залп из самой полной своей планеты (иногда из Ядра) в слабую из трёх ближних не своих, кроме Ядра соперника. bez — правило снято; udar — на этой секунде игрок бьёт в Ядро соперника.
function partiya(mesto, seed, { bez = false, hvost = true, bezPr = false, udar = null, do_s = 60, sliv = false, bezYadra = false } = {}) { const { S, P, nt } = sobrat(UJ, MESTA[mesto], seed), r = rng(seed * 7 + 3); P.svob.tetiva.vkl = true; if (bez) delete P.uchenik; if (bezYadra) P.svob = { ...P.svob, bot: { ...P.svob.bot, uchenik: { ...P.svob.bot.uchenik, yadro: false } } }; if (!hvost) P.svob = { ...P.svob, bot: { ...P.svob.bot, uchenik: { ...P.svob.bot.uchenik, hvost: false } } };
  let t = 1 + r(), vYadro = null, bil = null, nYa = 0, tPr = null; if (bezPr) delete P.pristrel; const hq0 = S.doma.find(d => d.tip === 'hq' && d.vlad === 1).n; const hqS = S.doma.find(d => d.tip === 'hq' && d.vlad === 2);
  while (!S.itog && S.t < do_s) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); S.sob.length = 0; if (bil == null && S.bilYadro) bil = S.t; if (sliv && S.t >= 5) { const h = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); if (h) h.n = 0; } /* новичок слил Ядро до нуля */
    for (const w of S.voiny) if (w.vlad === 2 && !w._m) { w._m = 1; if (w.cel === 0) { nYa++; if (nYa <= (P.pristrel ? P.pristrel.iskr : 0)) { if (tPr == null) tPr = S.t; } else if (vYadro == null) vYadro = S.t; } } /* первые pristrel.iskr искр в Ядро — «Пристрелка», настоящий удар считается после них */ if (S.itog) break;
    const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); if (udar != null && S.t >= udar && hq) { poslat(S, P, hq.id, -1, false, { x: hqS.x, y: hqS.y }); S.sob.length = 0; udar = null; }
    t -= 1 / 30; if (t <= 0) { t = 2.2 * (0.6 + 0.8 * r()); const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 2); if (!moi.length) continue; const iz = hq && hq.n >= 2 && r() < 0.3 ? hq : moi.sort((a, b) => b.n - a.n)[0];
      const ch = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq').sort((a, b) => Math.hypot(a.x - iz.x, a.y - iz.y) - Math.hypot(b.x - iz.x, b.y - iz.y)).slice(0, 3).sort((a, b) => a.n - b.n)[0]; if (ch) poslat(S, P, iz.id, -1, false, { x: ch.x, y: ch.y }); S.sob.length = 0; } }
  return { itog: S.itog, t: S.t, vYadro, bil, uch: P.uchenik, nYa, tPr, hq0 }; }
const N = 12, M = 3; // урок 1.4 «Отскок»: тут новичок проиграл за 20 с
ok(Uc && Uc.blok_do >= 1 && Uc.zhdet_s >= 20, `числа svob.bot.uchenik: ${JSON.stringify(Uc && { blok_do: Uc.blok_do, zhdet_s: Uc.zhdet_s })}`);
{ const z = []; for (let s = 1; s <= N; s++) z.push(partiya(M, s)); const rano = z.filter(q => q.vYadro != null && q.vYadro < Uc.zhdet_s - 0.5), pal = z.filter(q => q.itog === 2 && q.t < 20);
  ok(z.every(q => q.uch === Uc.zhdet_s), 'на уроке блока 1 правило должно стоять (P.uchenik)');
  ok(!rano.length, `урок 1.4, ${N} партий новичка: соперник целил в Ядро раньше ${Uc.zhdet_s} с в ${rano.length} партиях (первая на ${rano[0] && rano[0].vYadro.toFixed(1)} с)`);
  ok(!pal.length, `урок 1.4: поражений раньше 20 с ${pal.length} из ${N}`); }
{ const z = []; for (let s = 1; s <= N; s++) z.push(partiya(M, s, { bez: true })); const pal = z.filter(q => q.itog === 2 && q.t < 20); // самопроверка: без правила проверка выше обязана покраснеть
  ok(pal.length >= N / 2, `самопроверка: без правила поражений раньше 20 с должно быть не меньше половины, вышло ${pal.length} из ${N}`); }
{ const z = []; for (let s = 1; s <= N; s++) z.push(partiya(M, s, { udar: 4 })); const bil = z.filter(q => q.bil != null), otvet = bil.filter(q => q.vYadro != null && q.vYadro < Uc.zhdet_s - 0.5 && q.vYadro >= q.bil);
  ok(bil.length >= N / 2, `игрок бьёт в Ядро соперника на 4-й секунде: удар замечен в ${bil.length} из ${N} партий`);
  ok(otvet.length >= 1 && z.every(q => q.vYadro == null || q.bil != null && q.vYadro >= q.bil), `после удара игрока соперник вправе бить в Ядро: ответил раньше ${Uc.zhdet_s} с в ${otvet.length} партиях; раньше удара игрока не бил никто`); }
{ const q = sobrat(UJ, MESTA[5], 1); ok(q.P.uchenik == null, 'на уровне блока 2 правила быть не должно'); const b = sobrat(UJ, MESTA[75], 1); ok(b.P.uchenik == null, 'на страже правила быть не должно'); }
{ const K = 60, f = o => { let n = 0; for (let s = 1; s <= K; s++) { const q = partiya(1, s, { ...o, do_s: 20 }); if (q.itog === 2) n++; } return n; }, s = f({}), bez = f({ hvost: false, bezYadra: true }); // урок 1.2: хвост залпа соперника, взявшего среднюю планету, летел дальше в Ядро игрока (живая партия: поражение за 6 с)
  ok(Uc.hvost === true && s <= K * 0.05, `урок 1.2, ${K} партий новичка: поражений раньше 20 с ${s} (не больше ${Math.floor(K * 0.05)})`);
  ok(bez >= s + 3, `самопроверка: с хвостом залпа в Ядро поражений раньше 20 с должно быть заметно больше, вышло ${bez} против ${s}`); }
{ const Pr = RAW.svob.bot.uchenik.pristrel, Ot = RAW.svob.bot.uchenik.otvet_s, z = [], zb = []; for (let s = 1; s <= N; s++) { z.push(partiya(0, s, { do_s: 12 })); zb.push(partiya(0, s, { bezPr: true, do_s: 12 })); } // «Пристрелка» на уроке 1.1: один малый залп в Ядро игрока, Ядро не взять
  ok(Pr && Pr.iskr >= 1 && Pr.iskr < z[0].hq0 / 2 && Pr.s >= 3 && Pr.dolya > 0 && Pr.dolya <= 1 && Ot >= 3, `числа «Пристрелки»: ${JSON.stringify(Pr)}, ответ через ${Ot} с; в Ядре игрока ${z[0].hq0}`);
  ok(z.filter(q => q.tPr != null && q.tPr >= Pr.s - 0.1 && q.nYa === Pr.iskr).length >= N * 0.9 && z.every(q => !q.itog && q.vYadro == null), `урок 1.1, ${N} партий по 12 с: пристрелка из ${Pr.iskr} искр была в ${z.filter(q => q.tPr != null).length}, лишних искр в Ядро и поражений быть не должно (искр ${z.map(q => q.nYa).join(' ')})`);
  ok(zb.every(q => q.nYa === 0), `самопроверка: без «Пристрелки» соперник в Ядро игрока не бьёт (искр ${zb.reduce((s, q) => s + q.nYa, 0)})`); }
{ const z = []; for (let s = 1; s <= N; s++) z.push(partiya(0, s, { udar: 9, do_s: 30 })); const Ot = RAW.svob.bot.uchenik.otvet_s, rano = z.filter(q => q.bil != null && q.vYadro != null && q.vYadro < q.bil + Ot - 0.3); // после прицельного удара игрока соперник отвечает по Ядру не сразу
  ok(z.filter(q => q.bil != null).length >= N / 2 && !rano.length, `игрок ударил в Ядро соперника: ответ по Ядру игрока раньше ${Ot} с в ${rano.length} партиях из ${z.filter(q => q.bil != null).length}`); }
{ const z = [], zb = []; for (let s = 1; s <= N; s++) { z.push(partiya(0, s, { sliv: true, do_s: 14 })); zb.push(partiya(0, s, { sliv: true, bezYadra: true, do_s: 14 })); } // живая партия 17.12 (игрок 9ambtvx4): Ядро слито до нуля, 3 искры «Пристрелки» взяли его на 10,6-й секунде первой партии
  ok(Uc.yadro === true && z.every(q => !q.itog) && z.filter(q => q.tPr != null).length >= N * 0.9, `урок 1.1, Ядро новичка слито до нуля, ${N} партий по 14 с: поражений ${z.filter(q => q.itog === 2).length} (должно быть 0), пристрелка была в ${z.filter(q => q.tPr != null).length}`);
  ok(zb.filter(q => q.itog === 2).length >= N / 2, `самопроверка: без защиты Ядра (yadro false) слитое Ядро обязано падать, упало в ${zb.filter(q => q.itog === 2).length} из ${N}`); }
console.log(`паспорт: заказано партий ${N * 3} на уроке 1.4; ` + (oshibok ? `svob_uchenik: ПРОВАЛОВ ${oshibok} из ${shagov}` : `svob_uchenik: ок, проверок ${shagov}`)); process.exit(oshibok ? 1 : 0);
