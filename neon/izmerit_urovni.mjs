// Замер трудности каждого уровня на авторском поле (Роман 08.12: «Уровни как будто ранжомные ! Не продуманные !… должны усложняться чуть чуть»).
// Соперник одной силы на всех уровнях (RAVNO: без таблицы трудности и без кривой блока), роботы «пальцем» играют каждый из 80 уровней.
//   RAVNO=1 node proby/neon/izmerit_urovni.mjs [партий на робота и уровень, 30] [файл.json]
// Без RAVNO — сверка: игрок средней меры (th 0) против подстройки как в игре; печатает доли побед и цель кривой по уровням, среднее отклонение и скачки между соседними уровнями.
// Печатает долю побед по уровням и трудность b = logit(средняя) − logit(уровня) (больше — труднее); в файл — { «5.3»: b } для merka.json → trudnost_ur.
import { writeFileSync } from 'node:fs';
import { partiya, MJ as MJp } from './progon_urovni.mjs';
import { LYUDI } from './roboty.mjs';
import * as MK from './merka.js';
import { readFileSync } from 'node:fs';
const MJ = JSON.parse(readFileSync(new URL('./merka.json', import.meta.url))), RAVNO = !!process.env.RAVNO;
const DIR = process.env.DIR ? { DZ: await import('./dirizher.js'), DJ: JSON.parse(readFileSync(new URL('./dirizher.json', import.meta.url))) } : null; // DIR=1 — партию ведёт «Дирижёр», как в игре
const N = +(process.argv[2] || 30), lg = p => Math.log(p / (1 - p)), cl = (x, a, b) => Math.max(a, Math.min(b, x));
const R = ['новичок пальцем (5 с)', 'средний пальцем (2,5 с)', 'быстрый пальцем (1,2 с)'].map(k => LYUDI[k]);
const urovni = []; for (let b = 1; b <= 15; b++) { for (let u = 0; u < 5; u++) urovni.push({ blok: b, uroven: u, proigr: 0, vBloke: 0, boss: 0 }); if (b % 3 === 0) urovni.push({ blok: b + 1, uroven: 0, proigr: 0, vBloke: 0, boss: b / 3 }); }
const kl = s => s.boss ? 'с' + s.boss : s.blok + '.' + (s.uroven + 1); let rez = {};
if (process.env.UROVNI) { const v = process.env.UROVNI.split(','); for (let i = urovni.length - 1; i >= 0; i--) { const s = urovni[i]; if (!v.includes(s.boss ? 'с' + s.boss : String(s.blok))) urovni.splice(i, 1); } } // UROVNI=13,14,с4 — только эти блоки и стражи
const dlina = {}, gran = { n: 0, w: 0 }, ser = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; }; // длина партий «среднего пальцем» по уровням; побед «на грани» (доля сил игрока падала до 0,35)
const zamer = () => { const r0 = {}; for (const s of urovni) { let w = 0, n = 0; dlina[kl(s)] = []; for (const [ri, r] of R.entries()) for (let i = 0; i < N; i++) { const seed = 7919 * i + 13 + (+process.env.SDVIG || 0), q = partiya(s, 0, 3, r(seed), seed, true, DIR); w += q.win; n++; if (ri === 1) dlina[kl(s)].push(q.t); if (q.win) { gran.w++; if (q.minDol <= 0.35) gran.n++; } } r0[kl(s)] = (w + 1) / (n + 2); } return r0; };
// KALIB=k — подгонка: k кругов, каждый круг двигает трудность уровня так, чтобы при сопернике одной силы доля побед была у всех уровней одна.
if (RAVNO && process.env.KALIB) { const tu = MJp.trudnost_ur = { ...(MJp.trudnost_ur || {}) }, sz = MJp.sz * MJp.alfa;
  for (let k = 0; k < +process.env.KALIB; k++) { rez = zamer(); const sr = Object.values(rez).reduce((a, b) => a + b, 0) / urovni.length, ot = Object.values(rez).reduce((a, p) => a + Math.abs(p - sr), 0) / urovni.length;
    for (const [q, p] of Object.entries(rez)) tu[q] = +cl((tu[q] || 0) + 0.8 * (lg(sr) - lg(p)) / sz, -MJp.bMaxUr, MJp.bMaxUr).toFixed(2);
    console.log(`круг ${k + 1}: средняя ${Math.round(sr * 100)} %, разброс уровней ${Math.round(ot * 100)} п.`); }
  if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(tu)); process.exit(0); }
rez = zamer();
if (!RAVNO) { let d = 0, sk = 0, skC = 0, pr = null; console.log('уровень\tпобед %\tцель %');
  for (const s of urovni) { const k = kl(s), c = MK.vLestnice(MJ.lestnica, s.boss ? MJ.celBoss : MJ.cel[s.uroven], MK.blokNomer(s)); d += Math.abs(rez[k] - c); if (pr) { sk += Math.abs(rez[k] - pr.p); skC += Math.abs(c - pr.c); } pr = { p: rez[k], c }; console.log(`${k}\t${Math.round(rez[k] * 100)}\t${Math.round(c * 100)}`); }
  console.log(`ПАСПОРТ сверки: уровней ${urovni.length} × ${R.length} робота × ${N} партий; среднее отклонение от цели ${Math.round(d / urovni.length * 100)} п.; средний скачок между соседними уровнями ${Math.round(sk / (urovni.length - 1) * 100)} п. (по цели ${Math.round(skC / (urovni.length - 1) * 100)} п.); длина партии «среднего пальцем»: середина по уровням ${Math.round(ser(Object.values(dlina).map(ser)))} с, уровней длиннее 60 с — ${Object.values(dlina).filter(a => ser(a) > 60).length}; побед на грани ${Math.round(gran.n / (gran.w || 1) * 100)} %`); process.exit(0); }
const sr = Object.values(rez).reduce((a, b) => a + b, 0) / urovni.length, out = {};
for (const [k, p] of Object.entries(rez)) out[k] = +cl(lg(sr) - lg(p), -2.5, 2.5).toFixed(2);
console.log('уровень\tпобед %\tb'); for (const [k, p] of Object.entries(rez)) console.log(`${k}\t${Math.round(p * 100)}\t${out[k]}`);
console.log(`ПАСПОРТ замера: заказано ${urovni.length} уровней × ${R.length} робота × ${N} партий; вышло уровней ${Object.keys(rez).length}, средняя доля побед ${Math.round(sr * 100)} %`);
if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(out));
