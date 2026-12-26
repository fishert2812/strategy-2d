// test_logi: лог каждой партии для разбора (Роман 12.12: «логи игры!! Чтобы каждую Партию - чтобы массив данных можно было проанализировать»).
// Без браузера: партия по sim.js с самописцем logi.js, запас писем телефона (posylka.js), сборщик и разбор.
// Запуск: node proby/neon/test_logi.mjs. Самопроверки: самописец без кадров, запас без ответа и подмена лидера обязаны покраснеть.
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
import { novayaPartiya, shag, botHod } from './sim.js';
import { primenit, vybrat } from './opyty.js';
import { sozdatLog, razobrat, sily } from './logi.js';
import { pismo, zapasDobavit, zapasPosle, zapasPovtor, schetchikKadrov, plavnost, volnaReshit, zapuskPismo, hod1Pismo, voronka } from './posylka.js';
import { godno, estVPapke } from './logi_sbor.mjs';
import { prochitat, svodka, hod, csv, gruppa } from './logi_razbor.mjs';
const D = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), K = D.logi, KP = D.posylka, main = readFileSync(new URL('./main.js', import.meta.url), 'utf8');
let zamerov = 0; const plokho = [], nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
// Партия роботов с самописцем: игрок ходит раз в 2 с, соперника ведёт sim. bezKadrov — самописец не зовут (для самопроверки).
function partiya(sd, zakon, bezKadrov = false) {
  const P = primenit(D, vybrat(D.opyty, {}, zakon)), S = novayaPartiya(P, sd, 2), LG = sozdatLog(); let t = 2, hodov = [0, 0, 0], zahv = 0;
  LG.nachat(P.logi ? S : null, P.logi, { ur: 'проба', semya: sd, zakon });
  while (!S.itog && S.t < 400) { const bylo = S.doma.map(d => d.ochered.length); shag(S, P, 1 / 30); t -= 1 / 30; if (t <= 0) { t = 2; botHod(S, P, 1, 0.1); }
    S.doma.forEach((d, i) => { if (d.vlad && d.ochered.length > (bylo[i] || 0)) hodov[d.vlad]++; }); zahv += S.sob.filter(e => e.tip === 'zahvat').length;
    if (!bezKadrov) LG.kadr(S); S.sob.length = 0; }
  return { S, P, log: LG.konec(S, { itog: S.itog, dlit: +S.t.toFixed(1) }), hodov, zahv, LG };
}
console.log('Л1: самописец на партии роботов');
const zakony = ['', 'popkorn', 'veter', 'kom', 'kipyatok']; let partij = 0, maxZn = 0, vsegoHodov = 0;
for (const z of zakony) for (const sd of [3, 11]) { const { S, log, hodov, zahv } = partiya(sd, z), zn = JSON.stringify(log).length, lh = [1, 2].map(v => log.hody.filter(h => h[1] === v).length), lz = log.sob.filter(e => e[1] === 'zahvat').length, kon = log.sob.find(e => e[1] === 'konec');
  partij++; maxZn = Math.max(maxZn, zn); vsegoHodov += log.hody.length;
  nado(S.itog && log.f === 1 && log.itog.itog === S.itog && log.pole.length >= S.doma.length && Math.abs(lh[0] - hodov[1]) <= 1 && lh[0] >= 3 && lh[1] >= 1 && lz === zahv && lz >= 2 && !!kon && log.obrezano === 0
    && Math.abs(log.sily.length - (S.t / K.shag_s + 2)) <= 2 && log.snimki.length >= 2 && log.snimki[0].length === 1 + log.pole.filter(d => d[7] == null).length && zn < 60000,
    `закон «${z || 'нет'}», расклад ${sd}: итог ${S.itog} за ${S.t.toFixed(0)} с; посылов игрока ${lh[0]} (в игре ${hodov[1]}), соперника ${lh[1]}; захватов ${lz} (в игре ${zahv}); замеров сил ${log.sily.length}; снимков ${log.snimki.length}; знаков ${zn}`); }
{ const { S, log } = partiya(3, ''), s0 = log.sily[0], s1 = log.sily[log.sily.length - 1], [a, b, pa, pb] = sily(S);
  nado(s0[1] === D.doma.hq.start && s0[3] === 1 && s0[4] === 1 && s1[1] === a && s1[2] === b && s1[3] === pa && s1[4] === pb && log.hody.every(h => h[0] >= 0 && h[0] <= S.t + 0.1 && h[4] >= 1 && log.pole.some(d => d[0] === h[2]) && log.pole.some(d => d[0] === h[3])),
    `силы: старт игрока ${s0[1]} искр на ${s0[3]} планете (Ядро ${D.doma.hq.start}); конец ${s1.slice(1)} = поле ${[a, b, pa, pb]}; каждый посыл — между планетами поля`); }
{ const x = partiya(3, '', true); nado(x.log.hody.length === 0 && x.log.sob.length === 0, `самопроверка: самописец без кадров пуст (посылов ${x.log.hody.length}) — такой лог замеры Л1 бракуют`); nado(x.LG.konec(x.S, {}) === null, 'лог отдаётся один раз: вторая отдача — пусто'); }
{ const P = primenit(D, { ...vybrat(D.opyty, {}), logi: false }), LG = sozdatLog(), S = novayaPartiya(P, 3, 2); LG.nachat(P.logi ? S : null, P.logi, {}); LG.kadr(S);
  nado(!P.logi && !LG.idet() && LG.konec(S, {}) === null && !!vybrat(D.opyty, {}).logi, 'галочка «Логи партий»: включена по умолчанию; выключена — лога нет, игра идёт'); }
console.log('Л2: игра зовёт самописец');
nado(/S\.kasaniy = 0; pokazatSop\(\); PS\.nachalo\(\); LG\.nachat\(P\.logi \? S : null, P\.logi,/.test(main) && /function sobytiya\(\) \{\n  LG\.kadr\(S\);/.test(main) && /log: logKonec\(false\)/.test(main) && /brosil: true, log: logKonec\(true\)/.test(main),
  'main.js: начало партии, каждый кадр, конец и «сдался» отдают лог в письмо партии');
{ const log = partiya(3, '').log, p = pismo(KP, { t: 1e12, id: 'abcdefgh', v: D.versiya, ur: '4.2', itog: 1, dlit: 30, kasaniy: 9, L: [[1e12, 'партия', '']], oshibok: 0, ua: '', log }), bez = pismo(KP, { t: 1, L: [] });
  nado(p.log === log && !('log' in bez), 'письмо партии несёт лог; письмо без лога — прежнее'); }
console.log('Л3: телефон хранит письма, пока сборщик не ответил');
{ const pis = t => ({ t, log: { x: 'я'.repeat(100) } }); let z = []; for (let i = 1; i <= KP.hranit + 5; i++) z = zapasDobavit(z, KP, 'tr/' + i, pis(i), 1000 * i);
  const posle = zapasPosle(z, [KP.hranit + 5, KP.hranit + 4, 999]), tolstye = zapasDobavit(zapasDobavit([], KP, 'a', { t: 1, x: 'я'.repeat(KP.hranit_max) }, 0), KP, 'b', { t: 2 }, 0);
  nado(z.length === KP.hranit && z[0][1].t === 6 && posle.length === KP.hranit - 2 && !posle.some(x => x[1].t > KP.hranit + 3) && tolstye.length === 1 && tolstye[0][1].t === 2,
    `запас: из ${KP.hranit + 5} писем остались последние ${z.length}; ответ на 2 письма убрал 2; письмо толще ${KP.hranit_max} знаков уступает место новому`);
  const T = 1e9, pov = zapasPovtor([['a', { t: 1 }, T - KP.povtor_min * 60000], ['b', { t: 2 }, T - 1000]], KP, T);
  nado(pov.length === 1 && pov[0][1].t === 1, `повтор: без ответа ${KP.povtor_min} мин — письмо уходит снова, свежее ждёт`);
  nado(zapasPosle(z, []).length === z.length, 'самопроверка: без ответа сборщика запас не тает'); }
console.log('Л3а: плавность — бой ровно одной партии, отдельно карта и итоги');
{ const SK = schetchikKadrov(KP.vne_razryv_ms); let now = 1000; const kadry = (n, ms, boj) => { for (let i = 0; i < n; i++) { now += ms; SK.tik(now, boj); } };
  kadry(30, 16, true); /* хвост прошлой партии без письма */ kadry(60, 20, false); now += 60000; SK.tik(now, false); /* игра была свёрнута */ kadry(10, 20, false);
  SK.nachalo(); kadry(100, 16, true); kadry(5, 40, false); /* пауза */ kadry(50, 16, true); const k = SK.zabrat(), pb = plavnost(k.boj), pv = plavnost(k.vne), posle = SK.zabrat();
  nado(k.boj.length === 148 && pb.ser_ms === 16 && k.vne.length === 59 + 10 + 4 && Math.max(...k.vne) === 40 && pv.ser_ms === 20 && posle.boj.length === 0 && posle.vne.length === 0,
    `бой: кадров ${k.boj.length} (нужно 148: 150 кадров партии без двух стыков), середина ${pb.ser_ms} мс; вне боя ${k.vne.length} кадров, самый долгий ${Math.max(...k.vne)} мс (минута в свёрнутой игре не кадр)`);
  const bez = schetchikKadrov(KP.vne_razryv_ms); now = 1000; const kd = (n, ms, boj) => { for (let i = 0; i < n; i++) { now += ms; bez.tik(now, boj); } }; kd(30, 16, true); kd(100, 16, true);
  nado(bez.zabrat().boj.length === 129, 'самопроверка: без nachalo() в замер партии попадают кадры прошлого боя (129 вместо 99)'); }
console.log('Л3б: чей долгий кадр — игры или телефона');
{ const SK = schetchikKadrov(KP.vne_razryv_ms); let now = 1000; const kadr = (ms, nash, boj = true) => { now += ms; SK.tik(now, boj); SK.nash(nash); };
  SK.nachalo(); kadr(16, 3); /* первый кадр партии — стык, не в счёт */ for (let i = 0; i < 90; i++) kadr(16, 3); for (let i = 0; i < 8; i++) kadr(50, 4); /* телефон: кадр долгий, наш код короткий */ for (let i = 0; i < 2; i++) kadr(50, 40); /* игра: долгий наш код */ kadr(40, 30, false); /* пауза: не бой */
  const k = SK.zabrat(), p = plavnost(k.boj, k.nash);
  nado(k.nash.length === k.boj.length && k.boj.length === 100 && p.nash_ser_ms === 3 && p.dolgih_nash === 20 && p.dolshe34 === 10, `в письме: наш код ${p.nash_ser_ms} мс (середина), долгих кадров ${p.dolshe34} %, из них по вине игры ${p.dolgih_nash} % (нужно 20: 2 из 10)`);
  nado(k.dolgie.length === 10 && k.dolgie[0][1] === 50 && k.dolgie[0][2] === 4 && k.dolgie[9][2] === 40, `в письме первые долгие кадры: ${k.dolgie.length} штук, кадр ${k.dolgie[0][1]} мс, наш код ${k.dolgie[0][2]} и ${k.dolgie[9][2]} мс`);
  for (let i = 0; i < 100; i++) kadr(50, 40); const vse = SK.zabrat(), pv = plavnost(vse.boj, vse.nash); nado(vse.dolgie.length === 60, `самопроверка: долгих кадров 100 — в письмо идут первые ${vse.dolgie.length}`); nado(pv.dolgih_nash === 100, `самопроверка: нарочно тяжёлый наш код — ${pv.dolgih_nash} % долгих кадров по вине игры`);
  { const S2 = schetchikKadrov(KP.vne_razryv_ms); let t = 1000; const kd = (ms, nash, hv, zat) => { t += ms; S2.tik(t, true); S2.nash(nash, 0, 0, 0, zat); if (hv != null) S2.hvost(hv); }; S2.nachalo(); kd(16, 2, 1, 0); for (let i = 0; i < 80; i++) kd(16, 2, 1, 4); kd(16, 2, 30, 4); /* хвост 30 мс лёг в следующий интервал */ for (let i = 0; i < 9; i++) kd(45, 2, 30, 5); kd(45, 2, null, 5); kd(45, 2, 1, 44); /* свободного мига не было: хвост −1, затор на весь интервал */
    const k2 = S2.zabrat(), p2 = plavnost(k2.boj, k2.nash, k2.hvost, k2.zator, k2.pred), d0 = k2.dolgie[0], dz = k2.dolgie[k2.dolgie.length - 1];
    nado(p2.dolg_hvost_ms === 30 && p2.dolg_zator_ms === 5 && p2.dolg_nash_ms === 2 && p2.hvost_p95_ms === 30 && d0.length === 8 && d0[6] === 30 && d0[7] === 5 && dz[6] === -1 && dz[7] === 44, `куда ушёл долгий кадр: в письме хвост браузера ${p2.dolg_hvost_ms} мс и затор потока ${p2.dolg_zator_ms} мс по долгим кадрам (нужно 30 и 5), запись кадра — ${d0.length} чисел, кадр без свободного мига: хвост ${dz[6]}, затор ${dz[7]}`);
    const V = D.risovanie.volna, okno = (n, ms, nash) => [...Array(V.okno - n).fill([16, 2]), ...Array(n).fill([ms, nash])];
    nado(V && volnaReshit(okno(V.dolgih, 45, 2), V) === true, `волна рывков: ${V.dolgih} долгих кадров из ${V.okno} при коротком нашем коде — чёткость поля падает до ×${V.mnozh}`);
    nado(volnaReshit(okno(V.dolgih - 1, 45, 2), V) === false && volnaReshit(okno(V.dolgih, 45, 40), V) === false && volnaReshit(okno(V.dolgih, 45, 2).slice(1), V) === false && plavnost([16, 50], [3, 3], [1, 1]).dolg_hvost_ms === undefined, 'самопроверка: долгих на один меньше, долгие по вине нашего кода, неполное окно — чёткость не трогаем; без полной пары хвост не пишется'); }
  nado(plavnost([16, 50], [3]).dolgih_nash === undefined && plavnost([16, 50]).nash_ser_ms === undefined, 'самопроверка: без пары к каждому кадру доля не пишется (старое письмо читается как раньше)'); }
{ const { urImya } = await import('./posylka.js'), mj = main;
  nado(urImya(null, { onlajn: true }, null) === 'вдвоём' && (() => { const k = mj.slice(mj.indexOf('function pokazatKonec')), i = k.indexOf('PS.partiya('), j = k.indexOf('return ON.konec(S)'); return i > 0 && j > i && j < 2500; })(), 'игра вдвоём шлёт письмо партии: имя «вдвоём», плавность и связь');
  nado(urImya(null, {}, { st: 7 }) === 'узел 7', 'самопроверка: партия без пометки «вдвоём» называется по-старому'); }
console.log('Л4: сборщик и разбор');
{ nado(godno('abcdefgh', '1765500000000', { t: 1 }, 100) && !godno('../x', '1765500000000', {}, 10) && !godno('abcdefgh', 'x', {}, 10) && !godno('abcdefgh', '1765500000000', {}, 1e7) && !godno('abcdefgh', '1765500000000', null, 4), 'сборщик берёт письмо игры и бракует чужое имя, не время, толстое и пустое');
  const dir = mkdtempSync(join(tmpdir(), 'logi-')), t0 = 1765500000000; mkdirSync(join(dir, 'abcdefgh')); mkdirSync(join(dir, 'zzzzzzzz'));
  const kl = (id, i, ur, itog, log, dop = {}) => writeFileSync(join(dir, id, (t0 + i * 60000) + '.json'), JSON.stringify({ v: D.versiya, id, t: t0 + i * 60000, ur, itog, dlit: 30 + i, kasaniy: 10, zakon: '', brosil: false, oshibok: 0, ua: 'iPhone', sob: [], ...(log ? { log } : {}), ...dop }));
  const lg = partiya(3, '').log; lg.meta.ur = '4.5'; kl('abcdefgh', 0, '4.5', 2, lg); kl('abcdefgh', 1, '4.5', 2, lg); kl('abcdefgh', 2, '4.5', 2, null); kl('abcdefgh', 3, '5.1', 1, lg); kl('zzzzzzzz', 4, '1.1', 1, null, { brosil: true }); kl('zzzzzzzz', 5, 'с1', 1, null); /* победа: старое письмо зовёт следующий уровень, лог знает свой */
  const vse = prochitat(dir), sv = svodka(vse), g = gruppa(vse.filter(p => p.m.ur === '4.5')), tb = csv(vse).trim().split('\n');
  nado(vse.length === 6 && vse[5].m.ur === '3.5' && g.partij === 4 && g.pobed === 1 && g.porazh === 3 && g.sLogom === 3 && /партий 6 \(с подробным логом 3\), игроков 2/.test(sv) && /4\.5 .*попыток +4 · побед +25 %.*ТЯЖЁЛЫЙ/.test(sv) && /сдался 1/.test(sv) && tb.length === 7 && tb[0].split(';').length === tb[1].split(';').length,
    `сводка: 6 писем двух игроков (победа на 4.5 с логом названа «5.1», старое письмо победы «с1» — это 3.5) — уровень 4.5: попыток ${g.partij}, побед ${g.pobed}, с логом ${g.sLogom}, пометка «ТЯЖЁЛЫЙ»; таблица ${tb.length - 1} строк`);
  const h = hod(vse[0]); nado(/игрок шлёт \d+ искр/.test(h) && /соперник шлёт/.test(h) && /событие zahvat/.test(h) && /силы: игрок/.test(h) && /Итог:/.test(h), 'ход партии: в ленте посылы обоих, захваты, силы и итог');
  nado(JSON.stringify(estVPapke(join(dir, 'abcdefgh'))) === JSON.stringify([0, 1, 2, 3].map(i => t0 + i * 60000)), 'ответ «получил» — времена писем игрока в папке');
  { const d = join(dir, 'zapasnoj'); mkdirSync(d); ['_vyhod', '_otzyv', '_boj', '_zapusk', '_hod1'].forEach((v, i) => writeFileSync(join(d, `${t0 + i}${v}.json`), '{}')); nado(estVPapke(d).join() === [0, 1, 2, 3].map(i => t0 + i).join(), 'ответ «получил» знает все письма, которые лежат в запасе телефона, и «запуск» тоже: иначе телефон слал бы их вечно'); rmSync(d, { recursive: true }); }
  const r = razobrat({ sily: [[0, 10, 10, 1, 1], [2, 14, 10, 2, 1], [4, 9, 12, 1, 2], [6, 20, 5, 3, 1]], hody: [[1, 1, 0, 2, 5], [3, 2, 1, 2, 6]], sob: [[3.5, 'zahvat', 2, 2, { byl: 1 }], [5, 'zahvat', 2, 1, { byl: 2 }]], schet: {} });
  nado(r.smenLidera === 2 && r.dolMin === 0.43 && r.dolMax === 0.8 && r.hodov === 1 && r.hodovSop === 1 && r.pervyjHod === 1 && r.poteryano === 1 && r.zahvatov === 1, `разбор лога: перевес игрок → соперник → игрок = смен лидера ${r.smenLidera}; доля ${r.dolMin}–${r.dolMax}; потеряно планет ${r.poteryano}`);
  nado(razobrat({ sily: [[0, 10, 10, 1, 1], [2, 14, 10, 2, 1], [6, 20, 5, 3, 1]], hody: [], sob: [], schet: {} }).smenLidera === 0, 'самопроверка: без перехода перевеса смен лидера 0'); }
console.log('Л7: счёт новичков — открыл, первый ход, первая победа, вернулся (книга доводки, блок 2)');
{ const DEN = 864e5, T = 1797000000000 - (1797000000000 + 8 * 36e5) % DEN + 3 * 36e5, z = (id, t, partij, n = 1) => ({ id, t, m: zapuskPismo({ v: 182, id, t, n, partij, urovnej: 0, yazyk: 'ru', ua: 'iPhone' }) }), h = (id, t, sek) => ({ id, t, m: hod1Pismo({ v: 182, id, t, sek }) }), pa = (id, t, itog) => ({ id, t, m: { itog, dlit: 20, ur: '1.1' } });
  // пятеро открыли впервые: А ушёл сразу; Б сделал ход и бросил; В победил раз; Г победил 5 раз и вернулся завтра; Д открыл только что (следующий день не наступил). Е — старый игрок (partij 40), в счёт не идёт.
  const zap = [z('aaaaaaaa', T, 0), z('bbbbbbbb', T, 0), h('bbbbbbbb', T + 4000, 3.96), z('cccccccc', T, 0), h('cccccccc', T + 2000, 1.2), z('dddddddd', T, 0), h('dddddddd', T + 9000, 8.04), z('dddddddd', T + DEN, 6, 2), z('eeeeeeee', T + DEN + 1000, 0), z('ffffffff', T, 40, 9)];
  const par = [pa('cccccccc', T + 30000, 1), ...[1, 2, 3, 4, 5].map(i => pa('dddddddd', T + i * 40000, 1)), pa('dddddddd', T + 250000, 2), pa('ffffffff', T + 5000, 1)];
  const v = voronka(zap, par, T + DEN + 2000), m = zap[0].m;
  nado(v.otkryli === 5 && v.hod === 3 && v.ushliSrazu === 2 && v.pobeda === 2 && v.pobedN === 1 && v.zhdali === 4 && v.vernulis === 1 && v.doHodaSer === 4,
    `воронка: открыли ${v.otkryli}, первый ход ${v.hod}, ушли сразу ${v.ushliSrazu}, первая победа ${v.pobeda}, 5 побед ${v.pobedN}, вернулись ${v.vernulis} из ${v.zhdali}, до хода ${v.doHodaSer} с`);
  nado(m.vid === 'zapusk' && m.n === 1 && m.partij === 0 && !('imya' in m) && Object.keys(m).join() === 'v,id,t,vid,n,partij,urovnej,yazyk,proba,ua', 'письмо «запуск»: версия, номер телефона, номер захода, партий, уровней, язык — имён и адресов нет');
  nado(voronka(zap.filter(x => x.m.vid !== 'hod1'), [], T + DEN + 2000).hod === 0 && voronka([], par, T).otkryli === 0, 'самопроверка: без писем «первый ход» и партий ход не засчитан; без писем «запуск» новичков нет');
  nado(KP.zapusk === true && KP.zapusk_s > 0 && /PS\.zapusk\(\{ partij: /.test(main) && /if \(k && !nomerPartii && !ON\.idet\(\)\) PS\.hod1\(/.test(main) && /PS\.partiya\(\{ n: nomerPartii \+ 1,/.test(main), 'main.js: «запуск» уходит при открытии, «первый ход» — в первой партии, письмо партии несёт её номер');
  { const L = [[1, 'партия', ''], ...Array.from({ length: 450 }, (_, i) => [2 + i, 'ход друга', '' + i])], vd = pismo(KP, { t: 5, L, sost: { set: { put: 'yashik' } } }), od = pismo(KP, { t: 5, L, sost: {} });
    nado(vd.sob.length === 451 && vd.sob[0][1] === 'партия' && KP.sob_max_vdvoem <= D.otlov.zapisej, `письмо партии вдвоём несёт все ${vd.sob.length} событий с начала партии (её можно переиграть по письму)`); nado(od.sob.length === KP.sob_max, `самопроверка: обычная партия — по-прежнему последние ${od.sob.length} событий`); }
  const pn = pismo(KP, { t: 5, n: 3, L: [] }); nado(pn.n === 3 && !('n' in pismo(KP, { t: 5, L: [] })), 'письмо партии: номер партии на телефоне есть, старое письмо без номера — прежнее');
  const tmp = mkdtempSync(join(tmpdir(), 'nov')); mkdirSync(join(tmp, 'dddddddd')); for (const x of zap.filter(q => q.id === 'dddddddd')) writeFileSync(join(tmp, 'dddddddd', `${x.t}_${x.m.vid}.json`), JSON.stringify(x.m)); for (const x of par.filter(q => q.id === 'dddddddd')) writeFileSync(join(tmp, 'dddddddd', `${x.t}.json`), JSON.stringify(x.m));
  const RZ = await import('./logi_razbor.mjs'), zz = RZ.prochitatZapuski(tmp), pp = RZ.prochitat(tmp), tx = RZ.novichki(pp, zz, T + DEN + 2000);
  nado(zz.length === 3 && pp.length === 6 && /Открыли игру впервые: 1 · сделали первый ход: 1 \(100 %\)/.test(tx) && /вернулись в другой день: 1 из 1/.test(tx) && /первое поражение: 1\.1, партия 6/.test(tx), 'разбор папки: письма «запуск» не путаются с партиями; раздел «Новички» печатает воронку и первое поражение');
  rmSync(tmp, { recursive: true, force: true }); }
console.log('Л8: роботы проверок — не игроки (симулятор iPhone из ios.yml)');
{ const RZ = await import('./logi_razbor.mjs'), OZ = await import('./otzyvy.mjs'), { robot } = await import('./robot_zhurnala.mjs'), T = 1798200000000, tmp = mkdtempSync(join(tmpdir(), 'rob')), staryj = JSON.parse(readFileSync(new URL('../../tools/logi_roboty.json', import.meta.url), 'utf8')).nomera;
  const polozhit = id => { mkdirSync(join(tmp, id)); const w = (f, m) => writeFileSync(join(tmp, id, f), JSON.stringify(m)); w(`${T}_zapusk.json`, { vid: 'zapusk', n: 1, partij: 0 }); w(`${T + 5}.json`, { ur: '1.1', itog: 1, v: 1000 }); w(`${T + 6}_boj.json`, { vid: 'boj', n: 2 }); w(`${T + 7}_vyhod.json`, { vid: 'vyhod', n: 1, ekran: 'dom' }); };
  const schet = () => [RZ.prochitat(tmp).length, RZ.prochitatZapuski(tmp).length, RZ.prochitatUhody(tmp).length, OZ.sobrat(tmp).length].join();
  for (const id of ['aaaaaaaa', 'robot123', staryj[0]]) polozhit(id);
  nado(schet() === '1,1,1,1' && OZ.sobrat(tmp)[0].id === 'aaaaaaaa', `из трёх телефонов (игрок, robot123, старый робот ${staryj[0]}) в счёте один игрок: ${schet()}`);
  nado(RZ.prochitat(tmp, 'robot123').length === 1 && RZ.prochitat(tmp, 'aaaaaaaa').length === 1, 'письма робота можно посмотреть по его номеру');
  { const f = p => { writeFileSync(join(tmp, 'aaaaaaaa', `${T}_zapusk.json`), JSON.stringify({ vid: 'zapusk', partij: 0, proba: p })); return OZ.sobrat(tmp)[0].nov; }; nado(f('svobodno') === 1 && f('svobodno_pr2') === 0, 'сводка теста: новый с основной ссылки — зритель, с пробы PR — нет'); }
  polozhit('bbbbbbbb'); nado(schet() === '2,2,2,2', 'самопроверка: тот же набор писем под обычным номером счёт увеличивает');
  const svoi = Object.values(JSON.parse(readFileSync(new URL('../../tools/logi_svoi.json', import.meta.url), 'utf8'))).flat(); nado(staryj.length > 100 && staryj.every(x => /^[a-z0-9]{8}$/.test(x)) && !svoi.some(robot), `в списке старых роботов ${staryj.length} номеров, своих телефонов среди них нет`);
  nado(/'abcdefghjkmnpqrstuvwxyz23456789'/.test(readFileSync(new URL('./svobodno/posylka.js', import.meta.url), 'utf8')), 'в номере игрока нет букв o и l: номером «robot…» он стать не может');
  nado(/'robot' \+/.test(readFileSync(new URL('../../app/ios/App/App/CapacitorView.swift', import.meta.url), 'utf8').split('#if DEBUG && targetEnvironment(simulator)')[1]?.split('#endif')[0] || ''), 'проба iPhone ставит себе номер «robot…» только в сборке Debug и только в симуляторе');
  rmSync(tmp, { recursive: true, force: true }); }
console.log('Л9: ошибка без текста — в журнале видна причина');
{ const { tekstOsh, tekstOtkaza } = await import('./svobodno/otlov.js'), e = new TypeError('нет поля');
  nado(tekstOsh({ message: 'вход отменён', code: 2 }) === 'вход отменён · код 2' && tekstOsh({ code: 'X' }) === 'код X', 'отказ приложения: текст и код');
  nado(tekstOsh({ imya: 'тайна' }) === 'объект без текста: imya' && tekstOsh('строка') === 'строка' && tekstOsh(null) === 'null', 'неизвестный объект — только имена полей, без значений; строка прежняя');
  nado(tekstOsh(e) === 'TypeError: нет поля' && tekstOtkaza(e).startsWith('TypeError: нет поля | at ') && tekstOtkaza({ message: 'сеть', stack: 'f@main.js:1' }) === 'сеть | f@main.js:1' && tekstOtkaza(undefined) === 'undefined', `ошибка с местом: ${tekstOtkaza(e).slice(0, 60)}`);
  nado(![{ message: 'a' }, { code: 1 }, { q: 1 }, {}].some(x => tekstOsh(x).includes('[object Object]') && Object.keys(x).length), 'самопроверка: String() того же объекта даёт ' + String({ q: 1 })); }
console.log(`ПАСПОРТ: заказано — лог каждой партии, запас до ответа сборщика, сборщик, разбор; вышло — партий с самописцем ${partij}, посылов в логах ${vsegoHodov}, самый длинный лог ${maxZn} знаков, замеров ${zamerov}, провалов ${plokho.length}`);
if (!partij || !vsegoHodov || plokho.length) { console.log('ИТОГ: КРАСНЫЙ'); process.exit(1); }
console.log('ИТОГ: ЗЕЛЁНЫЙ');
