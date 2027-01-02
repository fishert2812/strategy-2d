// test_svob_chasy: «Часы соперника» (design/neon_svobodno/ariz_chasy_2212.md). Соперник подстраивается во время боя: думает медленнее — и растёт медленнее. Без браузера.
// Нормы: 1) числа на месте; 2) соперник ведёт — его часы медленнее обычных, игрок давит — быстрее; 3) игрок молчит — помощи нет; 4) пора добивать (svob.bot.dobit) — помощи нет;
// 5) партии роботов: побед из опасности больше, чем без подстройки, побед у слабой руки не меньше; 6) проваливаться не выгодно: после испуга побед не намного больше, чем без него.
// Самопроверка: с выключателем chasy_vkl = 0 рост соперника обычный (S.hod2 = 1) — норма 2 обязана быть красной.
// Нормы 1–6 живут без «Правил 17 декабря»: галочку sv_pravila17 проверка для них снимает сама. Стоит галочка в сборке — «Часов» нет (design/neon_svobodno/ariz_rost_kak_1712_2312.md), и в конце проверяется то, что действует:
// 7) часов, волн, «Размена», запрета на Ядро и памяти поражений нет; 8) соперник ходит как 17 декабря: полные бои похода против копии svobodno_1712, число в число. Самопроверка: chasy_vkl = 1 обязан разойтись и там, и там.
import { sobrat, telefon, partiya, NASTR, DIRIZHER as DJ } from '../../../design/neon_svobodno/zamer_zhivoj/zhivoj.mjs';
import { vkl17, sborka17, sverka, mesto, POLE_NOVOE, KOPIYA } from './test_pom_c_17.mjs';
import * as DZ from './dirizher.js';
import { readFileSync } from 'node:fs';
const J = f => JSON.parse(readFileSync(new URL('./' + f, import.meta.url))), MJ = J('merka.json'), NJ = J('natyag.json'), plokho = [];
const V17 = vkl17(); NASTR.galki.sv_pravila17 = 'vykl';
const nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const C = DJ.chasy, MESTO = (blok, uroven) => ({ blok, uroven, proigr: 0, vBloke: 0, boss: 0, faza: 0 });
nado(DJ.chasy_vkl === 1 && C && C.min > 0 && C.min < 1 && C.max > 1 && C.max <= 1.5, `числа: часы от ${C && C.min} до ${C && C.max}`);
// Поле боя 4.2, силы сторон ставим сами; 5 секунд работает один «Дирижёр». molchit — игрок давно не стрелял; pozdno — прошёл срок dobit.
function hod(moih, ego, { molchit = false, pozdno = false } = {}) { const tel = telefon(1, NASTR), { S, P, nt } = sobrat(MESTO(4, 1), 1, tel, NASTR); S.t = pozdno ? 400 : 40; S.poslano = 5; nt.dz.posl = 5; nt.dz.n = 5; nt.dz.poslT = S.t - (molchit ? 60 : 1); S.hod2 = 1; nt.poslT = pozdno ? 1 : 30; nt.hodT = 1e9;
  for (const d of S.doma) if (d.vlad) d.n = d.vlad === 1 ? moih : ego; for (let i = 0; i < 150; i++) { S.t += 1 / 30; if (!molchit) nt.dz.poslT = S.t - 1; DZ.shag(DJ, MJ, NJ, nt, S, P, 1 / 30); nt.hodT = 1e9; } return +S.hod2.toFixed(2); }
const vedet = hod(4, 30), davit = hod(30, 4), molch = hod(4, 30, { molchit: true }), dob = hod(4, 30, { pozdno: true });
nado(vedet < 0.7 && davit > 1.05, `соперник ведёт — часы ${vedet}; игрок давит — часы ${davit}`);
nado(molch >= 1, `игрок молчит — помощи нет: часы ${molch}`); nado(dob >= 1, `пора добивать — помощи нет: часы ${dob}`);
{ DJ.chasy_vkl = 0; const v = hod(4, 30), d = hod(30, 4); DJ.chasy_vkl = 1; const krasno = !(v < 0.7 && d > 1.05); console.log((krasno ? '  ok  ' : '  ПРОВАЛ  ') + `самопроверка: без правила часы ${v} и ${d} — норма 2 красная`); if (!krasno) plokho.push('самопроверка'); }
// «Размен»: соперник сильнее и сам не ходит — раз в stoit_s бьёт туда, где устоят; у игрока ничего не отнято. hodT = 1e9 держит обычные ходы.
{ const razmen = () => { const tel = telefon(1, NASTR), { S, P, nt } = sobrat(MESTO(4, 1), 1, tel, NASTR); S.t = 40; S.poslano = 5; Object.assign(nt.dz, { posl: 5, n: 5, poslT: 39, vol: 99 /* рывка нет: меряем одни «Размены» */ }); for (const d of S.doma) if (d.vlad) d.n = d.vlad === 1 ? 18 : d.tip === 'hq' ? 60 : 8; for (const d of S.doma) if (d.vlad === 1 && d.tip === 'hq') d.n = 4;
    nt.hodT = 1e9; for (let i = 0; i < 150; i++) { S.t += 1 / 30; nt.dz.poslT = S.t - 1; for (const d of S.doma) if (d.vlad === 1 && d.tip !== 'hq') d.n = 18; DZ.shag(DJ, MJ, NJ, nt, S, P, 1 / 30); nt.hodT = 1e9; } return nt.dz.razmenov || 0; };
  const est = razmen(), R = DJ.razmen; DJ.razmen = null; const net = razmen(); DJ.razmen = R; nado(est >= 1 && net === 0 && R.dolya_celi < 1, `соперник с перевесом не стоит: ударов ${est}, без «Размена» ${net}; удар слабее защиты (${R.dolya_celi})`); }
{ const est = blok => !!sobrat(MESTO(blok, 1), 1, telefon(1, NASTR), NASTR).nt.dz.volny; nado(!est(1) && !est(2) && est(3) && est(9), `волны идут с блока ${DJ.volny.s_bloka}: новичка в первых двух блоках второй раз не давят`); }
{ const raz = blok => sobrat(MESTO(blok, 1), 1, telefon(1, NASTR), NASTR).nt.dz.volny?.raz; nado(raz(3) === 0 && raz(DJ.volny.raz_s_bloka) === DJ.volny.raz && DJ.volny.raz > 0, `в блоке 3 соперник давит один раз, с блока ${DJ.volny.raz_s_bloka} снова ещё ${DJ.volny.raz}`); }
{ const R = DJ.chasy.rano, pik = (blok, temp) => { const q = sobrat(MESTO(blok, 1), 1, telefon(1, NASTR), NASTR), { S, P, nt } = q; let m = 0; for (let i = 0; i < 600; i++) { S.t += 1 / 30; nt.dz.tp = temp; nt.dz.poslT = S.t; S.poslano = nt.dz.posl; for (const d of S.doma) if (d.vlad === 1) d.n = 55; DZ.shag(DJ, MJ, NJ, nt, S, P, 1 / 30); m = Math.max(m, S.hod2 || 0); } return +m.toFixed(2); };
  const med = pik(R.do_bloka, R.temp_do + 0.5), byst = pik(R.do_bloka, R.temp_ot - 0.3), dal = pik(R.do_bloka + 1, R.temp_do + 0.5); nado(med <= 1 && byst > 1 && dal > 1 && R.max < 1, `игрок впереди: в блоке ${R.do_bloka} медленную руку соперник не догоняет разгоном (рост ${med}), быструю догоняет (${byst}), дальше догоняет всех (${dal})`); }
{ const R = DJ.yadro_rano, s = blok => sobrat(MESTO(blok, 1), 1, telefon(1, NASTR), NASTR).nt.dz.yadro_s; nado(s(1) === R.s && s(R.do_bloka) === R.s && s(R.do_bloka + 1) === DJ.yadro_s && R.s > DJ.yadro_s, `первый удар в Ядро: до блока ${R.do_bloka} не раньше ${R.s}-й секунды, дальше ${DJ.yadro_s}-й`);
  DJ.chasy_vkl = 0; const bez = s(1); DJ.chasy_vkl = 1; nado(!bez, 'выключатель подстройки снимает и это правило'); }
// Партии роботов: одни и те же бои и семена, вся подстройка этой правки включена и выключена (часы, волны, поражения подряд, быстрый натяг вниз, широкий ход «Зеркала»).
const vykl = () => { DJ.chasy_vkl = 0; }, vkl = () => { DJ.chasy_vkl = 1; }; // тем же выключателем, что в игре
const mera = r => { let l = 0, smen = 0, min = 1; for (const q of r.sily) { const x = q[1] / (q[1] + q[2] || 1), w = x > 0.53 ? 1 : x < 0.47 ? 2 : 0; if (q[0] >= 6) min = Math.min(min, x); if (w) { if (l && w !== l) smen++; l = w; } } return { pob: +(r.itog === 1), vytashchil: +(r.itog === 1 && min <= 0.42 && smen > 0), isp: r.isp, rano: +(r.itog === 2 && r.t < 20) }; };
const RUKI = [['слабая', 'N18', 40, -1], ['средняя', 'N18', 12, 1], ['сильная', 'Z12', 12, 3]], BOI = [[1, 2], [1, 3], [4, 3], [6, 3], [8, 2], [9, 3], [11, 4], [13, 0], [14, 1], [15, 2]], SEMYAN = 4, PROIGR = 1; // PROIGR — игрок на этом бою уже проиграл один раз
const seriya = (rob, drozh, th) => { const s = { pob: 0, vytashchil: 0, n: 0, isp: 0, pobIsp: 0, rano: 0 }; for (const [b, u] of BOI) for (let k = 0; k < SEMYAN; k++) { const tel = telefon(k, NASTR); tel.merka.th = th; const m = mera(partiya({ ...MESTO(b, u), proigr: PROIGR }, 1000 * b + 10 * u + k, tel, { robot: rob, drozh }).r); s.n++; s.pob += m.pob; s.vytashchil += m.vytashchil; s.isp += m.isp; s.rano += m.rano; s.pobIsp += m.isp * m.pob; } return s; };
const bylo = { pob: 0, vytashchil: 0, rano: 0 }, stalo = { pob: 0, vytashchil: 0, isp: 0, pobIsp: 0, n: 0, rano: 0 };
for (const [im, rob, drozh, th] of RUKI) { const n = seriya(rob, drozh, th); vykl(); const o = seriya(rob, drozh, th); vkl(); for (const k in bylo) bylo[k] += o[k]; for (const k in stalo) stalo[k] += n[k];
  console.log(`  ${im} рука, партий ${n.n}: побед ${o.pob} → ${n.pob}, вытащил ${o.vytashchil} → ${n.vytashchil}`); if (im === 'слабая') nado(n.pob >= o.pob, 'слабой руке не хуже'); }
nado(stalo.vytashchil > bylo.vytashchil, `побед из опасности ${bylo.vytashchil} → ${stalo.vytashchil} из ${stalo.n}`);
const sIsp = stalo.pobIsp / stalo.isp, bezIsp = (stalo.pob - stalo.pobIsp) / (stalo.n - stalo.isp); nado(stalo.isp >= 20 && sIsp <= bezIsp + 0.15, `проваливаться не выгодно: побед после испуга ${(100 * sIsp).toFixed(0)} % из ${stalo.isp}, без испуга ${(100 * bezIsp).toFixed(0)} % из ${stalo.n - stalo.isp}`);
nado(stalo.rano <= bylo.rano, `поражений в первые 20 с ${bylo.rano} → ${stalo.rano}`);
// «Правила 17 декабря»: действуют в сборке — проверяем их.
let p17 = 'галочка снята, не проверялись';
if (V17) { sborka17(); const chetyre = () => [hod(4, 30), hod(30, 4), hod(4, 30, { molchit: true }), hod(4, 30, { pozdno: true })];
  nado(!DJ.chasy_vkl && JSON.stringify(DJ.vnizBoss) === JSON.stringify(KOPIYA.DJ.vnizBoss), `17 декабря: часов нет (chasy_vkl ${DJ.chasy_vkl}), уступка у стражей как тогда (${DJ.vnizBoss})`);
  const c0 = chetyre(); nado(c0.every(x => x === 1), `17 декабря: соперник растёт обычно, кто бы ни вёл: часы ${c0.join('/')}`);
  const lishnee = () => { const o = []; for (let blok = 1; blok <= 15; blok++) { const { nt } = sobrat({ ...MESTO(blok, 1), proigr: 2 }, 1, telefon(1, NASTR), NASTR); if (nt.dz.volny || nt.dz.yadro_s || nt.dz.pg || nt.dz.rano) o.push(blok); } return o; };
  nado(!lishnee().length, `17 декабря: волн, запрета бить в Ядро и памяти поражений нет ни в одном блоке: ${lishnee().join() || 'чисто'}`);
  const mesta = []; for (let b = 1; b <= 15; b++) for (let u = 0; u < 5; u++) if (!POLE_NOVOE.includes(b + '.' + (u + 1))) mesta.push(mesto(b, u));
  const DERZHIS = ['5.5', '8.5', '11.5', '14.5'], [n, raz] = sverka(mesta, 45, (im, m) => im === 'телефон с походом' && DERZHIS.includes(m.blok + '.' + (m.uroven + 1))); /* «Продержись» Роман велел чинить (02.01: «1 чиним»): зеркало руки там выключено, поэтому у телефона с походом соперник другой (design/versiya_4/ariz_krug1.md) */ nado(!raz.length, `17 декабря: полные бои с соперником как в копии: ${n - raz.length} из ${n}${raz.length ? '; первые: ' + raz.slice(0, 3).join(' | ') : ''}`);
  { DJ.chasy_vkl = 1; const c = chetyre(), l = lishnee(), [m, r] = sverka(mesta.slice(15, 25), 25); DJ.chasy_vkl = 0; nado(!c.every(x => x === 1) && l.length === 15 && r.length > m / 2, `самопроверка: с часами рост ${c.join('/')}, лишнее в ${l.length} блоках из 15, разошлось боёв ${r.length} из ${m}`); }
  p17 = `боёв как 17 декабря ${n - raz.length} из ${n}`; }
console.log(`ПАСПОРТ svob_chasy: заказано — 4 положения сил, ${BOI.length} боёв × ${SEMYAN} семени × ${RUKI.length} руки с подстройкой и без; вышло — часы ${vedet}/${davit}/${molch}/${dob}, партий ${stalo.n} и ${stalo.n}; правила 17 декабря: ${p17}; провалов ${plokho.length}`);
if (plokho.length) { console.log('ПРОВАЛ: svob_chasy — ' + plokho.join('; ')); process.exit(1); }
console.log('svob_chasy: ок');
