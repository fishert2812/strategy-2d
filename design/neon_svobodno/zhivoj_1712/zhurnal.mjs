// Почерк Романа и Давида по письмам вечера 16.12 (25 партий «Свободного выстрела» вдвоём).
// node zhurnal.mjs <папка писем> [--json файл] — таблица чисел; --json пишет почерки для игры (proby/neon/svobodno/zhivye.json).
import { writeFileSync, readdirSync, readFileSync } from 'node:fs';
import { RAW, chislaVdvoem, pole, pisma, zhestyPisma, zahvatyPisma, razmetit, chisla } from './lib.mjs';
const papka = process.argv[2] || '/tmp/logi', IG = { 1: '4u8pvgau', 2: 'rdpj6wh7' }, IMYA = { 1: 'roman', 2: 'david' };
const P = chislaVdvoem(), takt = RAW.onlajn.takt_s, vse = pisma(papka, Object.values(IG)).filter(p => p.pisma[1] && p.pisma[1].j.v === 195).filter((p, i) => !process.env.CHAST || (i % 2 === 0) === (process.env.CHAST === 'a')); // CHAST=a — нечётные по счёту партии вечера (13), b — чётные (12): подгонка на одних, проверка на других
const po = { 1: [], 2: [] }, polya = { 1: [], 2: [] }; const dlit_ = []; let neSoshlos = 0, pob = { 1: 0, 2: 0 };
for (const p of vse) { const S0 = pole(P, p.semya), h = p.pisma[1].j, z = zahvatyPisma(h); if (z.some(e => !S0.doma[e.dom] || S0.doma[e.dom].tip !== e.tip)) { neSoshlos++; continue; }
  const kon = h.sob.find(s => s[1] === 'вдвоём' && /^конец/.test(s[2])), dlit = h.dlit; if (kon) { const w = /я победил/.test(kon[2]) ? 1 : 2; pob[w]++; polya[w].push({ semya: p.semya, dlit }); } dlit_.push(dlit);
  const zh = {}; for (const kto of [1, 2]) zh[kto] = p.pisma[kto] ? zhestyPisma(p.pisma[kto].j, kto, takt) : [];
  const poteri = razmetit(P, S0, [...zh[1], ...zh[2]], z); for (const kto of [1, 2]) if (zh[kto].length) po[kto].push({ semya: p.semya, dlit, zhesty: zh[kto], poteri: poteri.filter(q => q.kto === kto) }); }
console.log('медиана партии, с', dlit_.sort((a, b) => a - b)[dlit_.length >> 1]); console.log('партий', vse.length, 'поле не сошлось', neSoshlos, 'побед', pob);
const out = {}; for (const kto of [1, 2]) { out[IMYA[kto]] = chisla(po[kto]); console.log(IMYA[kto], JSON.stringify(out[IMYA[kto]])); }
// Заём: 16.12 перелив своим ещё не работал (слит в 17:02), а счёт искр письма вдвоём не хранят. Долю перелива и «расчёт» берём из почерка Романа в основной игре (партии с компьютером 13–14.12, itog.pocherk).
const zaem = (() => { const a = []; for (const f of readdirSync(papka + '/y67p56ke')) { if (!f.endsWith('.json')) continue; const j = JSON.parse(readFileSync(`${papka}/y67p56ke/${f}`, 'utf8')), p = j.log && j.log.itog && j.log.itog.pocherk; if (p) a.push(p); } const m = k => +(a.reduce((s, p) => s + p[k], 0) / a.length).toFixed(3); return { partij: a.length, pereliv: m('pereliv'), raschet: m('raschet') }; })();
console.log('заём из основной игры', JSON.stringify(zaem));
const i = process.argv.indexOf('--json'); if (i > 0) { const zh = { _: 'Почерки для «Живого соперника» (zhivoj.js). Собраны design/neon_svobodno/zhivoj_1712/zhurnal.mjs из писем вечера 16.12 (25 партий вдвоём). kvantili — 21 квантиль паузы между жестами, с; ruki — доли жестов с 1, 2, 3+ планет; vid — во что бьёт; mimo — доля залпов мимо; povtor — снова в ту же цель; otvet — ответ в отнятую планету за 4 с, otvet_s — через сколько; iz_yadra — жесты из Ядра. Заём (наше): vid.svoya и raschet — из ' + zaem.partij + ' партий Романа с компьютером 13–14.12, обоим одни.' };
  for (const im in out) { const c = out[im], k = 1 - zaem.pereliv, v = x => +(x * k / (1 - c.vid.mimo)).toFixed(3); zh[im] = { partij: c.partij, zhestov: c.zhestov, pervyj_s: c.pervyj_s, kvantili: c.kvantili, svyaz_pauz: c.svyaz_pauz, ruki: c.ruki, vid: { svoya: zaem.pereliv, nichya: v(c.vid.nichya), chuzhaya: v(c.vid.chuzhaya), yadro: v(c.vid.yadro) }, mimo: c.vid.mimo, povtor: c.povtor, otvet: c.otvet, otvet_s: c.otvet_s, iz_yadra: c.iz_yadra, raschet: zaem.raschet }; }
  zh.vecher = { _: 'Расклады партий вечера 16.12, где победил хозяин почерка; порядок — от самой быстрой победы', ...Object.fromEntries([1, 2].map(k => [IMYA[k], polya[k].sort((a, b) => a.dlit - b.dlit).map(q => q.semya)])) };
  writeFileSync(process.argv[i + 1], JSON.stringify(zh, null, 1) + '\n'); }
console.log('семена', vse.map(p => p.semya).join(','));
