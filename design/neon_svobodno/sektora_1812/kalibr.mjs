// Пересчёт таблицы трудности (merka.json → trudnost_ur) под свободный выстрел: по кругу гоним весь поход двумя роботами с живой «Меркой»
// и двигаем число каждого боя, пока доля побед с первой попытки у худшего из двух роботов не сядет на цель «Мерки» (cel с лестницей).
// Модель «Мерки»: логит доли побед сдвигается на alfa·sz за единицу числа. Шаг круга: Δ = DEMP · (logit(цель) − logit(доля)) / (alfa·sz), не больше ±SHAG; число в пределах −8…bMaxUr.
// Число только растёт (бой становится легче): стены снимаем, лёгкие бои не утяжеляем. Блоки 1–3 и страж 1 не трогаем (подогнаны отдельно под новичка). node kalibr.mjs кругов походов_на_робота [файл_таблицы]  (env BRONYA_POPKORN идёт в pohod80.mjs)
import { execFile } from 'node:child_process'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
import { MJ, MESTA, klyuch } from '../pervye_boi_1812/vypusknik.mjs';
const K = fileURLToPath(new URL('../../..', import.meta.url)), MK = await import(K + '/proby/neon/svobodno/merka.js');
const [KR = 3, NP = 40] = process.argv.slice(2).map(Number), TAB = process.argv[4] || '/tmp/kalibr_tab.json', DEMP = 0.7, SHAG = 3, lg = p => Math.log(p / (1 - p)), cl = (x, a, b) => Math.max(a, Math.min(b, x));
const tab = fs.existsSync(TAB) ? JSON.parse(fs.readFileSync(TAB, 'utf8')) : { ...MJ.trudnost_ur }, here = fileURLToPath(new URL('.', import.meta.url));
const run = (ot, dо, ya) => new Promise((ok, no) => execFile('node', [here + 'pohod80.mjs', ot, dо, ya, 5], { env: { ...process.env, TAB }, maxBuffer: 1 << 24 }, (e, out) => e ? no(e) : ok(JSON.parse(out))));
const cel = blk => MK.vLestnice(MJ.lestnica, blk.boss ? MJ.celBoss : MJ.cel[blk.uroven], MK.blokNomer(blk));
for (let kr = 1; kr <= KR; kr++) { fs.writeFileSync(TAB, JSON.stringify(tab)); const baza = 1000 * kr + 1, zad = [], ch = Math.ceil(NP / 2);
  for (const ya of [10, 25]) for (let i = 0; i < 2; i++) zad.push([baza + i * ch, baza + (i + 1) * ch - 1, ya]);
  const res = []; for (let i = 0; i < zad.length; i += 4) res.push(...await Promise.all(zad.slice(i, i + 4).map(z => run(...z))));
  let otkl = 0, n = 0, sten = []; const stroki = [];
  for (let M = 0; M < 80; M++) { const blk = MESTA[M], k = klyuch(blk); let a = 0, p1 = 0, p3 = 0, r = [0, 0], rn = [0, 0];
    res.forEach((o, j) => { const e = o[M]; a += e.n; p1 += e.p1; p3 += e.p3; r[j >> 1] += e.p1; rn[j >> 1] += e.n; });
    const p = process.env.SRED ? p1 / a : Math.min(r[0] / rn[0], r[1] / rn[1]), c = cel(blk), // доля — у худшего из двух роботов (SRED=1 — среднее): бой, где один робот берёт 70 %, а другой 0 %, — стена для половины игроков
      tr = !(blk.blok <= 3 && !blk.boss) && blk.boss !== 1; otkl += Math.abs(p - c); n++; if (p3 / a < 0.6) sten.push(k);
    let d = 0; if (tr && kr <= KR) { d = cl(DEMP * (lg(c) - lg(cl(p, 0.04, 0.96))) / (MJ.alfa * MJ.sz), -SHAG, SHAG); if (Math.abs(p - c) < 0.07 || d < 0) d = 0; } // только легче: роботы — нижняя оценка игрока, бой легче цели не трогаем (сильному игроку соперника поднимет сама «Мерка»)
    stroki.push(`${k}:${Math.round(100 * p)}(${Math.round(100 * r[0] / rn[0])}/${Math.round(100 * r[1] / rn[1])})→${Math.round(100 * c)} b${tab[k]}${d ? (d > 0 ? '+' : '') + d.toFixed(1) : ''}`); if (d) tab[k] = +cl(tab[k] + d, -8, MJ.bMaxUr).toFixed(2); }
  console.log(`круг ${kr}: среднее отклонение от цели ${(100 * otkl / n).toFixed(1)} п.; за три попытки меньше 60 %: ${sten.join(', ') || 'нет'}\n` + stroki.join('  ')); }
fs.writeFileSync(TAB, JSON.stringify(tab)); console.log('таблица:', JSON.stringify(tab));
