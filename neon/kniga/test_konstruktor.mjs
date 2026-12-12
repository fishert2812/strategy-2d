// test_konstruktor: конструктор уровней (tehdok.md 4.5, задание К3а; Роман 10.12: «Придумайте какой то конструктор уровней - который пишет уровни!»).
// Сверяет urovni_k.json из репозитория с заготовками urovni.json, с формулой бюджета и с паспортом. Запуск: node proby/neon/test_konstruktor.mjs.
// Самопроверки: испорченный файл (гарнизон +50 %, планета за полем, наложение, бюджет вне допуска) обязан дать красное.
import { readFileSync } from 'node:fs';
import * as KN from './konstruktor.js';
import { chisla, tekst } from './konstruktor.mjs';
import * as UR from './urovni.js';
const J = f => JSON.parse(readFileSync(new URL('./' + f, import.meta.url))), D = J('neon.json'), U = J('urovni.json'), FK = J('urovni_k.json'), N = chisla(D), K = D.konstruktor;
let zamerov = 0; const plokho = [], nado = (ok, t) => { zamerov++; console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const mesta = F => [...F.bloki.flatMap((b, i) => b.urovni.map((u, j) => ({ kl: `${i + 1}.${j + 1}`, blk: { blok: i + 1, uroven: j, boss: 0 }, u, z: U.bloki[i].urovni[j] }))), ...F.strazhi.map((u, q) => ({ kl: 'с' + (q + 1), blk: { blok: 3 * q + 4, uroven: 0, boss: q + 1 }, u, z: U.strazhi[q] }))];
// Все нарушения файла F: список строк. Пустой список — файл годен.
function narush(F) { const n = [], V = ['myagkij', 'rovnyj', 'tugoj'];
  for (const { kl, blk, u, z } of mesta(F)) { if (!z.doma) { if (JSON.stringify(u) !== JSON.stringify(z)) n.push(`${kl}: урок без поля изменён`); continue; }
    if (!u.varianty || !V.every(v => u.varianty[v] && u.varianty[v].doma && !!u.varianty[v].doma2 === !!z.doma2) || !u.pasport) { n.push(`${kl}: нет трёх вариантов или паспорта`); continue; }
    const B = KN.byudzhet(K, N.baza, blk);
    for (const p of z.doma2 ? ['doma', 'doma2'] : ['doma']) { const r = u.varianty.rovnyj[p], ps = KN.pasport(r, N.hq_y), zap = p === 'doma' ? u.pasport : u.pasport.doma2;
      if (Math.abs(ps.byudzhet / B - 1) > K.dopusk) n.push(`${kl} ${p}: бюджет ${ps.byudzhet} вне ±${K.dopusk * 100} % от формулы ${B.toFixed(1)}`);
      const pp = KN.pasportPrep(r, N), np = KN.skolkoPrep(K, blk), tot = (d, q) => [0, 1, 2, 4, 5].every(k => d[k] === q[k]), nov = [], ubr = []; { let j = 0; for (const d of r) { let i = j; while (i < z[p].length && !tot(z[p][i], d)) i++; if (i < z[p].length) { for (; j < i; j++) ubr.push(z[p][j]); j = i + 1; } else nov.push(d); } for (; j < z[p].length; j++) ubr.push(z[p][j]); } // планеты поля по порядку заготовки: nov — добавленные конструктором, ubr — убранные им (расчистка у Пушки)
      if (!zap || ['byudzhet', 'planet', 'pushek', 'min_mezhdu'].some(k => zap[k] !== ps[k]) || !zap.prep || JSON.stringify(zap.prep) !== JSON.stringify({ nado: np, ...pp }) || Math.abs(u.pasport.cel - B) > 0.06) n.push(`${kl} ${p}: паспорт не совпал с полем`);
      if (ps.kraj[0] > D.pole.shir / 2 || ps.kraj[1] > D.pole.vys / 2) n.push(`${kl} ${p}: планета за полем ${D.pole.shir} × ${D.pole.vys} (${ps.kraj})`);
      if (ps.min_mezhdu < K.min_mezhdu) n.push(`${kl} ${p}: планеты ближе ${K.min_mezhdu} (${ps.min_mezhdu})`);
      if (ubr.length > (K.raschistka_max || 0) * nov.length || ubr.some(d => d[5] || d[2] === 'katushka' || !nov.some(q => Math.min(Math.hypot(d[0] - q[0], d[1] - q[1]), d[4] ? Math.hypot(d[0] + q[0], d[1] + q[1]) : 9) < (K.raschistka || 0)))) n.push(`${kl} ${p}: место, вид, зеркальность или хозяин планеты не как в заготовке (убрано ${ubr.length}; убирать можно только ничьи не-Пушки вплотную к новой Пушке)`);
      if (pp.vsego < np) n.push(`${kl} ${p}: препятствий ${pp.vsego}, положено ${np}`); // К3б П1
      // К3б: новая планета — только Пушка соперника на пути, не ближе pushka_ot_yadra к его Ядру; своей Пушки игроку конструктор не даёт
      if (nov.some(d => d[2] !== 'katushka' || d[5] !== 2 || d[3] !== K.pushka_n || Math.abs(d[0]) >= N.radius || Math.hypot(d[0], N.hq_y - d[1]) < K.pushka_ot_yadra - 0.01 || d[4])) n.push(`${kl} ${p}: новая планета — не Пушка соперника на пути (вид, хозяин, гарнизон ${K.pushka_n}, радиус накрывает прямую, до Ядра ≥ ${K.pushka_ot_yadra}, без зеркальной копии игроку)`);
      if (np >= 2 && pp.pushek >= 2 && !pp.perekrestok) n.push(`${kl} ${p}: две Пушки на пути, а круги не пересекаются (нет перекрёстка)`);
      for (const v of ['myagkij', 'tugoj']) if (JSON.stringify(u.varianty[v][p].filter(d => d[5])) !== JSON.stringify(r.filter(d => d[5]))) n.push(`${kl} ${p}: у варианта ${v} другие препятствия`); // К3б П2
      if (z[p].some(d => d[5] && !r.some(q => tot(d, q) && q[3] === d[3]))) n.push(`${kl} ${p}: гарнизон своей или чужой планеты изменён (бюджет — только ничьи)`);
      const sm = KN.summa(u.varianty.myagkij[p]), st = KN.summa(u.varianty.tugoj[p]); if (!(sm < ps.byudzhet && ps.byudzhet < st) && ps.byudzhet > ps.planet) n.push(`${kl} ${p}: мягкий ${sm} — ровный ${ps.byudzhet} — тугой ${st} не по порядку`); }
    for (const k of Object.keys(z)) if (k !== 'doma' && k !== 'doma2' && JSON.stringify(u[k]) !== JSON.stringify(z[k])) n.push(`${kl}: поле «${k}» заготовки (имя, прикол, цель, закон) изменено`); }
  return n; }
console.log('П1: 67 уровней и 5 стражей × 3 варианта с паспортом, 8 уроков без изменений');
{ const m = mesta(FK), s = m.filter(q => q.u.varianty); nado(m.length === 80 && s.length === 72 && s.filter(q => q.blk.boss).length === 5 && m.filter(q => !q.u.varianty).every(q => q.u.urok && !q.u.doma), `мест ${m.length}, с полем ${s.length} (стражей ${s.filter(q => q.blk.boss).length}), уроков ${m.length - s.length}`); }
console.log('П1–П3: файл из репозитория против заготовок, формулы и паспорта');
{ const n = narush(FK); nado(!n.length, 'нарушений нет' + (n.length ? ': ' + n.slice(0, 6).join(' | ') + (n.length > 6 ? ` … всего ${n.length}` : '') : '')); }
nado(tekst(KN.sobratVse(U, N)) === readFileSync(new URL('./urovni_k.json', import.meta.url), 'utf8'), 'urovni_k.json свежий: совпадает с тем, что конструктор пишет сейчас из urovni.json и neon.json → konstruktor (иначе запусти node proby/neon/konstruktor.mjs)');
{ const b = mesta(FK).filter(q => q.u.varianty && !q.blk.boss).map(q => q.u.pasport.cel / (N.baza[KN.sektor(q.blk) - 1] * K.sektor_k[KN.sektor(q.blk) - 1])); nado(b.every((v, i) => !i || v > b[i - 1]) && Math.abs(b[0] - (K.byudzhet[0] + (K.byudzhet[1] - K.byudzhet[0]) / 74)) < 0.01, `бюджет в долях базы сектора растёт с каждым уровнем: ${b[0].toFixed(2)} → ${b[b.length - 1].toFixed(2)}`); }
console.log('Игра читает ровный вариант, причуда «быстрое Ядро» на полях конструктора снята');
{ const R = UR.razvernut(FK), blk = { blok: 12, uroven: 2, proigr: 0, vBloke: 0, boss: 0 }, u = UR.uroven(R, blk), P = { doma: { hq: { start: 15 } }, sop: { start: 5, pushka: 1, hq_rost: 1.6, skorost: 1 } }; UR.vUroven(P, D, R, u, blk, 0);
  nado(u.konstr && JSON.stringify(u.doma) === JSON.stringify(FK.bloki[11].urovni[2].varianty.rovnyj.doma) && P.sop.pushka === 0 && P.sop.hq_rost === 1 && P.sop.skorost === 1, `12.3: поле ровного варианта, причуды hq_rost и pushka сняты (${P.sop.hq_rost}, ${P.sop.pushka}): Пушки на пути ставит конструктор`);
  { const P2 = { doma: { hq: { start: 15 } }, sop: { start: 5, pushka: 1, hq_rost: 1.6 } }, { prep, ...bez } = u.pasport; UR.vUroven(P2, D, R, { ...u, pasport: bez }, blk, 0); nado(P2.sop.pushka === 1, 'самопроверка: поле без паспорта препятствий — причуда «Пушка с начала» остаётся'); }
  { const m = mesta(FK).filter(q => q.u.varianty), s = m.filter(q => q.u.pasport.prep.nado > 0), per = m.filter(q => q.u.pasport.prep.perekrestok); nado(s.length >= 40 && per.length >= 10 && m.filter(q => q.blk.blok <= 3 && !q.blk.boss).every(q => q.u.pasport.prep.nado === 0), `К3б П1: Пушки на пути положены на ${s.length} местах (блоки 4–15, уровни 2–5, и стражи), перекрёстков ${per.length}; в блоках 1–3 их нет`); }
  const s2 = UR.uroven(R, { blok: 4, uroven: 0, boss: 1, faza: 1 }), t = UR.uroven(FK, { blok: 1, uroven: 1, boss: 0 }, 'tugoj'); nado(JSON.stringify(s2.doma) === JSON.stringify(FK.strazhi[0].varianty.rovnyj.doma2) && JSON.stringify(t.doma) === JSON.stringify(FK.bloki[0].urovni[1].varianty.tugoj.doma), 'второе поле стража берётся из doma2 варианта; вариант по имени (tugoj) берётся из файла');
  const P0 = { doma: { hq: { start: 15 } }, sop: { start: 5, pushka: 1, hq_rost: 1.6 } }; UR.vUroven(P0, D, U, UR.uroven(U, blk), blk, 0); nado(P0.sop.pushka === 1 && P0.sop.hq_rost === 1.6, 'самопроверка: на заготовке (без конструктора) причуды остаются'); }
console.log('Самопроверки: испорченный файл даёт красное');
{ const isp = f => { const F = JSON.parse(JSON.stringify(FK)); f(F); return narush(F).join(' | '); }, d0 = F => F.bloki[8].urovni[2].varianty.rovnyj.doma;
  nado(/паспорт не совпал/.test(isp(F => { const d = d0(F).find(d => !d[5]); d[3] = Math.round(d[3] * 1.5); })), 'гарнизон одной планеты +50 % — «паспорт не совпал с полем»');
  nado(/вне ±/.test(isp(F => { for (const d of d0(F)) if (!d[5]) d[3] *= 2; })), 'все ничьи × 2 — «бюджет вне допуска»');
  nado(/за полем/.test(isp(F => { d0(F)[0][0] = 4.8; })), 'планета на x 4,8 — «планета за полем»');
  nado(/ближе/.test(isp(F => { d0(F)[0][0] = 0; d0(F)[0][1] = N.hq_y - 0.5; })), 'планета в 0,5 от Ядра — «планеты ближе min_mezhdu»');
  nado(/препятствий \d+, положено/.test(narush(KN.sobratVse(U, { ...N, K: { ...K, prep: K.prep.map(() => 0), prep_strazh: K.prep_strazh.map(() => 0) } })).join(' | ')), 'prep всем 0 (поля без Пушек конструктора) — «препятствий меньше, чем положено»');
  nado(/другие препятствия/.test(isp(F => { F.bloki[6].urovni[2].varianty.tugoj.doma.pop(); })), 'у тугого варианта 7.3 убрана Пушка — «у варианта другие препятствия»');
  nado(/урок без поля изменён/.test(isp(F => { F.bloki[0].urovni[0].imya = 'Другое'; })), 'урок 1.1 изменён — «урок без поля изменён»');
  nado(/изменено/.test(isp(F => { F.bloki[8].urovni[2].cel = { tip: 'uspej', n: 3 }; })), 'цель уровня изменена — «поле заготовки изменено»'); }
console.log(`ПАСПОРТ test_konstruktor: заказано 80 мест (72 с полем × 3 варианта) и 9 самопроверок; вышло замеров ${zamerov}, провалов ${plokho.length}`);
process.exit(plokho.length ? 1 : 0);
