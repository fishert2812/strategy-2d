// Замер: какие свойства партии «Неона» предсказывают быстрый реванш. Запуск: node design/baza/rabota/shedevr/zamer/zamer.mjs
// Пишет таблицы в $OUT/tablicy.md и строки партий в igry.csv.
import fs from 'node:fs';
import { pisma, tochki, podognatP, logLoss, svoistva, SVOISTVA, MODELI } from './dannye.mjs';
import { logit, quantile, median, mean, sd, bootstrap, rng, spearman } from './lib.mjs';

const OUT = process.env.OUT || '/tmp/zamer_shedevr'; fs.mkdirSync(OUT, { recursive: true });
const B = +(process.env.BOOT || 2000), PERM = +(process.env.PERM || 1000);
const L = []; const say = s => { L.push(s); };
const f2 = x => x == null || !isFinite(x) ? (x === Infinity ? '∞' : '—') : (Math.round(x * 100) / 100).toString().replace('.', ',');
const f1 = x => x == null || !isFinite(x) ? (x === Infinity ? '∞' : '—') : (Math.round(x * 10) / 10).toString().replace('.', ',');
const pc = x => x == null || !isFinite(x) ? '—' : Math.round(100 * x) + ' %';
const ci = ([a, b]) => `[${pc(a)}; ${pc(b)}]`;
const dol = (rows, f) => rows.length ? rows.filter(f).length / rows.length : null;
const r30 = g => g.pauza <= 30, r15 = g => g.pauza <= 15, r60 = g => g.pauza <= 60, konec = g => !(g.pauza <= 600);
const ITOG = { 1: 'победа', 2: 'поражение', 0: 'брошена' };

// ---------- данные ----------
const vse = pisma();
const sLogom = vse.filter(g => g.log && g.r && g.m.log.sily.length >= 3);
for (const g of sLogom) { g.q = tochki(g.m.log); g.pob = g.itog === 1 ? 1 : 0; }

// ---------- p(t): выбор модели по отложенной лог-потере ----------
say('# Таблицы замера (созданы zamer.mjs)\n');
say('## p(t): модель вероятности победы\n');
const ll = {}; for (const mdl of Object.keys(MODELI)) { podognatP(sLogom, mdl); ll[mdl] = logLoss(sLogom); }
const baza = mean(sLogom.map(g => g.pob)), llBaza = -(baza * Math.log(baza) + (1 - baza) * Math.log(1 - baza));
const VYBOR = ll.M2 < ll.M1 - 0.01 ? 'M2' : 'M1'; // M2 берём, только если заметно лучше
const fit = podognatP(sLogom, VYBOR);
say(`Обучение: ${sLogom.length} партий, ${sLogom.reduce((s, g) => s + g.q.length, 0)} замеров sily. Победа = итог 1; поражение и брошенная = 0. Кросс-подгонка 5 частей по партиям.`);
say(`Отложенная лог-потеря (на партию): без модели ${f2(llBaza * 1000 / 1000)} · M1 ${ll.M1.toFixed(3).replace('.', ',')} · M2 ${ll.M2.toFixed(3).replace('.', ',')}. Взята ${VYBOR}.`);
say(`Коэффициенты ${VYBOR} на всех партиях: ${fit.vse.b.map((b, i) => `b${i} = ${f2(b)} (± ${f2(1.96 * fit.vse.se[i])})`).join(' · ')}. Признаки M1: [1, d−0,5, (d−0,5)·tau]; M2: + tau, (d−0,5)·tau².`);
say('Внимание: стандартные ошибки коэффициентов p(t) занижены — замеры внутри партии зависимы.\n');
say('Калибровка (отложенные p, вес замера 1/число замеров партии):\n');
say('| корзина p | замеров | партий | средняя p | доля побед |'); say('|---|---|---|---|---|');
for (let k = 0; k < 10; k++) {
  const lo = k / 10, hi = (k + 1) / 10; let w = 0, sp = 0, sy = 0, n = 0; const ig = new Set();
  sLogom.forEach((g, gi) => g.p.forEach(p => { if (p >= lo && (p < hi || (k === 9 && p <= 1))) { const ww = 1 / g.p.length; w += ww; sp += ww * p; sy += ww * g.pob; n++; ig.add(gi); } }));
  say(`| ${f1(lo)}–${f1(hi)} | ${n} | ${ig.size} | ${w ? f2(sp / w) : '—'} | ${w ? f2(sy / w) : '—'} |`);
}
say('\nКалибровка по времени партии (средняя p против доли побед):\n');
say('| tau | замеров | средняя p | доля побед |'); say('|---|---|---|---|');
for (const [lo, hi] of [[0, 1 / 3], [1 / 3, 2 / 3], [2 / 3, 1.01]]) { let w = 0, sp = 0, sy = 0, n = 0; for (const g of sLogom) g.q.forEach((q, i) => { if (q.tau >= lo && q.tau < hi) { const ww = 1 / g.p.length; w += ww; sp += ww * g.p[i]; sy += ww * g.pob; n++; } }); say(`| ${f2(lo)}–${f2(Math.min(1, hi))} | ${n} | ${f2(sp / w)} | ${f2(sy / w)} |`); }

for (const g of sLogom) Object.assign(g, svoistva(g));
// Набор для поведения: партии с логом против компьютера, пауза известна (нет пропущенного письма между партиями).
const S = sLogom.filter(g => !g.propusk);
for (const g of S) g.klaster = g.ses;
fs.writeFileSync(OUT + '/igry.csv', ['id;t;ur;ist;v;itog;pauza;nomer_v_sessii;' + SVOISTVA.map(s => s[0]).join(';') + ';pSer',
  ...S.map(g => [g.id, g.t, g.m.ur, g.m.log.meta.ist, g.m.v, g.itog, f2(g.pauza), g.nomer_v_sessii, ...SVOISTVA.map(s => f2(g[s[0]])), f2(g.pSer)].join(';'))].join('\n'));

// ---------- F. Сводка ----------
say('\n## F. Что в данных\n');
const ig = new Set(vse.map(g => g.id)), igL = new Set(sLogom.map(g => g.id)), ses = new Set(vse.map(g => g.ses)), sesS = new Set(S.map(g => g.ses));
say(`Писем партий: ${vse.length} от ${ig.size} игроков. С подробным логом: ${sLogom.length} от ${igL.size} игроков (y67p56ke: ${sLogom.filter(g => g.id === 'y67p56ke').length}). «Вдвоём»: ${vse.filter(g => g.vd).length} писем. Без лога против компьютера: ${vse.filter(g => !g.vd && !g.log).length}.`);
say(`Сессий (паузы ≤ 10 мин) по всем письмам: ${ses.size}; сессий, где есть партии набора: ${sesS.size}.`);
const prop = sLogom.filter(g => g.propusk).length;
say(`Партий с логом, где между письмами пропал номер партии (пауза неизвестна, исключены): ${prop}. В наборе для поведения: ${S.length}. Отрицательных пауз (неточность dlit/времени письма): ${S.filter(g => g.pauza < 0).length}.`);
say(`Версии игры в наборе: ${[...new Set(S.map(g => g.m.v))].sort().join(', ')}. Даты: ${new Date(Math.min(...S.map(g => g.t))).toISOString().slice(0, 10)} — ${new Date(Math.max(...S.map(g => g.t))).toISOString().slice(0, 10)}.`);
say('\n| после | n | сессий | реванш ≤15 с | ≤30 с [95 % ДИ] | ≤60 с | конец сессии | медиана паузы, с | следующая — тот же уровень |'); say('|---|---|---|---|---|---|---|---|---|');
const urSled = g => g.sled && g.sled.m.log ? g.sled.m.log.meta.ur : g.sled ? g.sled.m.ur : null;
for (const [nm, f] of [['победы', g => g.itog === 1], ['поражения', g => g.itog === 2], ['брошенной', g => g.itog === 0], ['поражения или брошенной', g => g.itog !== 1], ['все', () => true]]) {
  const R = S.filter(f), b = bootstrap(R, rs => dol(rs, r30), B);
  say(`| ${nm} | ${R.length} | ${new Set(R.map(g => g.ses)).size} | ${pc(dol(R, r15))} | ${pc(dol(R, r30))} ${ci(b[0])} | ${pc(dol(R, r60))} | ${pc(dol(R, konec))} | ${f1(median(R.map(g => g.pauza)))} | ${pc(dol(R.filter(g => g.sled), g => urSled(g) === g.m.log.meta.ur))} |`);
}
{ const k = [[-1e9, 15], [15, 30], [30, 60], [60, 600], [600, Infinity]].map(([a, b]) => S.filter(g => g.pauza > a && g.pauza <= b).length); say(`\nРаспределение пауз в наборе: ≤15 с ${k[0]}, 15–30 с ${k[1]}, 30–60 с ${k[2]}, 1–10 мин ${k[3]}, больше 10 мин или партий больше нет ${k[4]}.`); }
say(`\nПо игрокам: ${[...igL].map(id => `${id} — ${S.filter(g => g.id === id).length}`).join(', ')}.`);
say(`Не-реваншей (пауза > 30 с) в наборе: ${S.filter(g => !r30(g)).length} из ${S.length}. Это и есть «события» для регрессии — их мало.`);

// ---------- A. Трети ----------
say('\n## A. Трети по свойству: доля реванша ≤ 30 с\n');
say('Трети считаются внутри группы итога. В ячейке: n · доля ≤15/≤30/≤60 с · медиана паузы. ДИ — бутстреп по сессиям. Разница — верхняя треть минус нижняя. Смены лидера — целые числа: группы 0 / 1 / 2 и больше, разница «1 и больше» минус «0».\n');
const GR = [['после победы', g => g.itog === 1], ['после поражения или брошенной', g => g.itog !== 1]];
const tretiRows = {}, TR = {};
for (const [gnm, gf] of GR) {
  say(`### ${gnm}\n`); say('| свойство | нижняя треть | средняя | верхняя | разница ≤30 с [95 % ДИ] |'); say('|---|---|---|---|---|');
  const R = S.filter(gf);
  for (const [k, nm] of SVOISTVA) {
    const q1 = k === 'smen' ? 0 : quantile(R.map(g => g[k]), 1 / 3), q2 = k === 'smen' ? 1 : quantile(R.map(g => g[k]), 2 / 3), tr = x => x <= q1 ? 0 : x <= q2 ? 1 : 2; // смены лидера — целые 0/1/2+: группы 0, 1, 2 и больше
    const trD = k === 'smen' ? x => x <= 0 ? 0 : 2 : tr; // для разницы смены лидера: «1 и больше» минус «0»
    TR[gnm + k] = { tr: trD, R };
    const cell = j => { const c = R.filter(g => tr(g[k]) === j); return `${c.length} · ${pc(dol(c, r15))}/${pc(dol(c, r30))}/${pc(dol(c, r60))} · ${f1(median(c.map(g => g.pauza)))} с`; };
    const b = bootstrap(R, rs => { const a = rs.filter(g => trD(g[k]) === 0), c = rs.filter(g => trD(g[k]) === 2); return a.length && c.length ? dol(c, r30) - dol(a, r30) : null; }, B);
    const raz = dol(R.filter(g => trD(g[k]) === 2), r30) - dol(R.filter(g => trD(g[k]) === 0), r30);
    tretiRows[gnm + k] = { raz, ci: b[0] };
    say(`| ${nm} (границы ${f2(q1)} и ${f2(q2)}) | ${cell(0)} | ${cell(1)} | ${cell(2)} | ${raz >= 0 ? '+' : ''}${pc(raz)} [${pc(b[0][0])}; ${pc(b[0][1])}] |`);
  }
  say('');
}

// ---------- B. Регрессия ----------
const zs = (rows, k) => { const m = mean(rows.map(g => g[k])), s = sd(rows.map(g => g[k])) || 1; return g => (g[k] - m) / s; };
function stroka(rows, k, opts = {}) {
  const zk = zs(rows, k), zd = zs(rows, 'dlit'), igr = opts.igrok !== false;
  return rows.map(g => { const x = [1, zk(g), g.itog === 1 ? 1 : 0, g.itog === 0 ? 1 : 0, Math.log(g.nomer_v_sessii)]; if (k !== 'dlit') x.push(zd(g)); if (igr) x.push(g.id === 'y67p56ke' ? 1 : 0); if (opts.kv) x.splice(2, 0, zk(g) ** 2); return x; });
}
function model(rows, k, opts) { const X = stroka(rows, k, opts), y = rows.map(g => r30(g) ? 1 : 0); return logit(X, y, null, 1e-3); }
const zOf = (rows, k, opts) => { const m = model(rows, k, opts); return m.b[1] / m.se[1]; };
say('## B. Логистическая регрессия «реванш ≤ 30 с»\n');
say('Одна модель на свойство: реванш ~ свойство (в стандартных отклонениях) + итог (победа, брошена; база — поражение) + ln(номер в сессии) + длина (ст.) + игрок y67p56ke. Отношение шансов (ОШ) на 1 ст. откл. ДИ: Вальд и бутстреп по сессиям.\n');
const zObs = {};
for (const [nm, rows, opts] of [['все игроки', S, {}], ['только y67p56ke', S.filter(g => g.id === 'y67p56ke'), { igrok: false }], ['все кроме y67p56ke', S.filter(g => g.id !== 'y67p56ke'), { igrok: false }]]) {
  say(`### ${nm}: n = ${rows.length}, не-реваншей ${rows.filter(g => !r30(g)).length}, сессий ${new Set(rows.map(g => g.ses)).size}\n`);
  say('| свойство | ОШ на 1 ст. откл. | ДИ Вальда | ДИ бутстрепа | z |'); say('|---|---|---|---|---|');
  for (const [k, kn] of SVOISTVA) {
    let m; try { m = model(rows, k, opts); } catch (e) { say(`| ${kn} | не считается: ${e.message} | | | |`); continue; }
    const z = m.b[1] / m.se[1]; if (nm === 'все игроки') zObs[k] = z;
    const bb = bootstrap(rows, rs => { try { return model(rs, k, opts).b[1]; } catch (_) { return null; } }, Math.min(B, 500));
    const e = Math.exp, w = [m.b[1] - 1.96 * m.se[1], m.b[1] + 1.96 * m.se[1]];
    say(`| ${kn} | ${f2(e(m.b[1]))} | [${f2(e(w[0]))}; ${f2(e(w[1]))}] | ${e(bb[0][1]) > 50 || e(bb[0][0]) < 0.02 ? 'разошёлся (мало данных)' : `[${f2(e(bb[0][0]))}; ${f2(e(bb[0][1]))}]`} | ${f2(z)} |`);
  }
  if (nm === 'все игроки') { const m = model(rows, 'V', opts); say(`\nКонтроли (модель с V): итог победа ОШ ${f2(Math.exp(m.b[2]))}, брошена ОШ ${f2(Math.exp(m.b[3]))}, ln(номер в сессии) ОШ ${f2(Math.exp(m.b[4]))}, длина ОШ ${f2(Math.exp(m.b[5]))}, y67p56ke ОШ ${f2(Math.exp(m.b[6]))}.`); }
  say('');
}

// ---------- C. Перестановки ----------
say('## C. Перестановочный тест\n');
const glav = Object.entries(zObs).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0];
const R0 = rng(99); let geMax = 0, geOne = 0; const zmax = Math.max(...Object.values(zObs).map(Math.abs));
const sloi = [0, 1, 2].map(it => S.map((g, i) => [g, i]).filter(([g]) => g.itog === it).map(([, i]) => i));
for (let pI = 0; pI < PERM; pI++) {
  const perm = S.map(g => ({ ...g }));
  for (const sl of sloi) { const sh = [...sl]; for (let i = sh.length - 1; i > 0; i--) { const j = Math.floor(R0() * (i + 1)); [sh[i], sh[j]] = [sh[j], sh[i]]; } sl.forEach((ix, j) => { for (const [k] of SVOISTVA) perm[ix][k] = S[sh[j]][k]; }); }
  let mx = 0, one = 0; for (const [k] of SVOISTVA) { let z; try { z = Math.abs(zOf(perm, k, {})); } catch (_) { z = 0; } if (k === glav[0]) one = z; mx = Math.max(mx, z); }
  if (mx >= zmax) geMax++; if (one >= Math.abs(glav[1])) geOne++;
}
say(`Главный по |z| эффект в B (все игроки): «${SVOISTVA.find(s => s[0] === glav[0])[1]}», z = ${f2(glav[1])}. Выбран после просмотра 8 свойств.`);
say(`Свойства переставлены между партиями внутри одного итога (победа / поражение / брошена), ${PERM} перестановок; итог, номер в сессии, игрок остаются на месте.`);
say(`p для этого одного свойства: ${f2((geOne + 1) / (PERM + 1))}. p с поправкой на выбор из 8 (максимум |z| по всем свойствам): ${f2((geMax + 1) / (PERM + 1))}.\n`);
{ // Тот же тест для разниц третей из A: 16 разниц (8 свойств × 2 группы итога).
  const diff = (R, tr, vals) => { let a = 0, na = 0, c = 0, nc = 0; R.forEach((g, i) => { const t = tr(vals[i]); if (t === 0) { na++; if (r30(g)) a++; } else if (t === 2) { nc++; if (r30(g)) c++; } }); return na && nc ? c / nc - a / na : 0; };
  const obs = Object.entries(TR).map(([key, { tr, R }]) => { const k = SVOISTVA.find(s => key.endsWith(s[0]))[0]; return { key, k, tr, R, d: diff(R, tr, R.map(g => g[k])) }; });
  const top = [...obs].sort((a, b) => Math.abs(b.d) - Math.abs(a.d))[0], mx0 = Math.abs(top.d); let ge = 0, geT = 0; const RR = rng(5);
  for (let pI = 0; pI < PERM; pI++) { let mx = 0;
    for (const o of obs) { const vals = o.R.map(g => g[o.k]); for (const it of [0, 1, 2]) { const ix = o.R.map((g, i) => [g, i]).filter(([g]) => g.itog === it).map(([, i]) => i), sh = ix.map(i => vals[i]); for (let i = sh.length - 1; i > 0; i--) { const j = Math.floor(RR() * (i + 1)); [sh[i], sh[j]] = [sh[j], sh[i]]; } ix.forEach((i, j) => { vals[i] = sh[j]; }); }
      const d = Math.abs(diff(o.R, o.tr, vals)); if (o === top && d >= mx0) geT++; mx = Math.max(mx, d); }
    if (mx >= mx0) ge++; }
  say(`Разницы третей из A: самая большая — «${SVOISTVA.find(s => s[0] === top.k)[1]}» ${top.key.startsWith('после победы') ? 'после победы' : 'после поражения или брошенной'}, ${pc(top.d)}. Перестановки внутри итога: p для неё одной ${f2((geT + 1) / (PERM + 1))}; p с поправкой на выбор из 16 разниц ${f2((ge + 1) / (PERM + 1))}.\n`);
}

// ---------- D. Сладкая зона ----------
say('## D. Сладкая зона: p игрока в середине партии\n');
{
  const m = model(S, 'pSer', { kv: true }); const bb = bootstrap(S, rs => { try { return model(rs, 'pSer', { kv: true }).b[2]; } catch (_) { return null; } }, Math.min(B, 500));
  say(`Модель реванш ~ z(pSer) + z(pSer)² + контроли (как в B). Квадратичный член: ${f2(m.b[2])}, ДИ Вальда [${f2(m.b[2] - 1.96 * m.se[2])}; ${f2(m.b[2] + 1.96 * m.se[2])}], ДИ бутстрепа [${f2(bb[0][0])}; ${f2(bb[0][1])}]. Перевёрнутая U — это отрицательный член.\n`);
  say('| группа | p в середине ≤ 1/3 | 1/3–2/3 | > 2/3 |'); say('|---|---|---|---|');
  for (const [nm, f] of [['все', () => true], ['после победы', g => g.itog === 1], ['после поражения или брошенной', g => g.itog !== 1]]) {
    const R = S.filter(f), c = j => { const x = R.filter(g => (g.pSer <= 1 / 3 ? 0 : g.pSer <= 2 / 3 ? 1 : 2) === j); const b = bootstrap(x.length ? x : [{ klaster: 0, pauza: 0 }], rs => dol(rs, r30), Math.min(B, 1000)); return `${x.length} · ${pc(dol(x, r30))} ${x.length ? ci(b[0]) : ''} · ${f1(median(x.map(g => g.pauza)))} с`; };
    say(`| ${nm} | ${c(0)} | ${c(1)} | ${c(2)} |`);
  }
  say('\nВ ячейке: n · доля реванша ≤30 с [ДИ] · медиана паузы. Границы 1/3 и 2/3 заданы заранее, не подбирались.\n');
}

// ---------- E. Вдвоём ----------
say('## E. Партии «вдвоём» (человек против человека)\n');
function zahvaty(sob) {
  let vsego = 0, pere = 0; const vlad = new Map();
  for (const e of sob || []) { if (e[1] !== 'захват') continue; const m = /^(\S+ \S+) цвет (\d)/.exec(e[2] || ''); if (!m) continue; vsego++; const pr = vlad.get(m[1]); if (pr && pr !== m[2]) pere++; vlad.set(m[1], m[2]); }
  return { vsego, pere };
}
const VD = vse.filter(g => g.vd).map(g => ({ ...g, ...zahvaty(g.m.sob), klaster: g.ses }));
const KOMP = vse.filter(g => !g.vd).map(g => ({ ...g, klaster: g.ses }));
say('| партии | писем | игроков | медиана длины, с | пауза ≤10 с [95 % ДИ] | ≤30 с | медиана паузы, с | конец сессии |'); say('|---|---|---|---|---|---|---|---|');
for (const [nm, R0] of [['вдвоём', VD], ['против компьютера, все', KOMP], ['против компьютера, y67p56ke', KOMP.filter(g => g.id === 'y67p56ke')], ['против компьютера, кроме y67p56ke', KOMP.filter(g => g.id !== 'y67p56ke')]]) {
  const R = R0.filter(g => !g.propusk), r10 = g => g.pauza <= 10, b = bootstrap(R, rs => dol(rs, r10), B);
  say(`| ${nm} | ${R.length} (пропусков ${R0.length - R.length}) | ${new Set(R.map(g => g.id)).size} | ${f1(median(R.map(g => g.m.dlit)))} | ${pc(dol(R, r10))} ${ci(b[0])} | ${pc(dol(R, r30))} | ${f1(median(R.map(g => g.pauza)))} | ${pc(dol(R, konec))} |`);
}
{
  const R = VD.filter(g => !g.propusk && isFinite(g.pauza) && g.pauza <= 600);
  const permP = (k) => { const obs = Math.abs(spearman(R.map(g => g[k]), R.map(g => g.pauza))), RR = rng(11); let ge = 0; for (let i = 0; i < PERM; i++) { const x = R.map(g => g[k]); for (let a = x.length - 1; a > 0; a--) { const j = Math.floor(RR() * (a + 1)); [x[a], x[j]] = [x[j], x[a]]; } if (Math.abs(spearman(x, R.map(g => g.pauza))) >= obs) ge++; } return (ge + 1) / (PERM + 1); };
  const rho = spearman(R.map(g => g.pere), R.map(g => g.pauza)), rhoV = spearman(R.map(g => g.vsego), R.map(g => g.pauza));
  say(`\nСессий вдвоём: ${new Set(VD.map(g => g.ses)).size} — слишком мало для бутстрепа по сессиям, поэтому ДИ долей в первой строке таблицы ненадёжны (узкие не по делу); для связи ниже — перестановочный p.`);
  say(`\nЗахваты из m.sob («захват … цвет N»): медиана ${median(VD.map(g => g.vsego))} за партию, перезахватов (планету отбили у другого цвета) медиана ${median(VD.map(g => g.pere))}.`);
  say(`Связь с паузой (письма вдвоём, пауза известна и ≤ 10 мин, n = ${R.length}): Спирмен перезахваты—пауза ${f2(rho)} (перестановочный p ${f2(permP('pere'))}), захваты—пауза ${f2(rhoV)} (p ${f2(permP('vsego'))}).`);
  const q1 = quantile(R.map(g => g.pere), 1 / 3), q2 = quantile(R.map(g => g.pere), 2 / 3), tr = x => x <= q1 ? 0 : x <= q2 ? 1 : 2;
  say(`\nТрети по перезахватам (границы ${f1(q1)} и ${f1(q2)}), доля пауз ≤ 10 с: ${[0, 1, 2].map(j => { const c = R.filter(g => tr(g.pere) === j); return `${['нижняя', 'средняя', 'верхняя'][j]} ${c.length} · ${pc(dol(c, g => g.pauza <= 10))} · медиана ${f1(median(c.map(g => g.pauza)))} с`; }).join('; ')}.`);
  say(`После победы в вдвоём пауза ≤10 с: ${pc(dol(R.filter(g => g.itog === 1), g => g.pauza <= 10))} (n ${R.filter(g => g.itog === 1).length}); после поражения: ${pc(dol(R.filter(g => g.itog === 2), g => g.pauza <= 10))} (n ${R.filter(g => g.itog === 2).length}).`);
  say('Каждая партия вдвоём даёт два письма (по одному с каждого телефона): письма не независимы.');
}

fs.writeFileSync(OUT + '/tablicy.md', L.join('\n') + '\n');
console.log(L.join('\n'));
