// Мерка обмана карт: игрок видит поле и ждёт, что залп дойдёт по прямой. Как часто камень за время полёта успевает это сломать?
// node obman.mjs — по деталям карт запаса. «Видит» — луч по полю, где камни замерли в миг выстрела; «вышло» — луч по живому полю.
// Роман 23.12 14:58: «есть какие то скрытые правила - они не ясны вообще». Стоячие камни здесь не обманывают: их видно, это дело яркости.
import { readFileSync } from 'node:fs';
import * as SIM from '../../../proby/neon/svobodno/sim.js';
import { sozdat } from '../../../proby/neon/svobodno/karty.js';
import { chisla } from './sito.mjs';
const KJ = JSON.parse(readFileSync(new URL('../../../proby/neon/svobodno/karty.json', import.meta.url))), K = sozdat(KJ);
const SKOR = +(process.argv[2] || 1); // «а если камни кружат в SKOR раз быстрее»
const VREMYA = [2, 5, 8, 11, 14, 17, 20, 23], VYLET = [0, 0.15, 0.3, 0.45], DOLYA = 0.7; // секунды боя; искры залпа вылетают за 0,45 с; «залп дошёл» — не меньше 70 % искр
const det = {}, plus = (k, o, d) => { const e = det[k] = det[k] || { n: 0, obman: 0, kart: new Set() }; e.n += o.n; e.obman += o.obman; e.kart.add(d); }, vse = [];
for (const z of KJ.zapas.boj) { const k = K.karta(z), P = chisla(k), S = SIM.novayaPartiya(P, z), o = { n: 0, obman: 0 };
  const zhivye = (S.kamni || []).map(q => q.w ? { ...q, w: q.w * SKOR } : q); for (const t of VREMYA) { S.t = t; const stoyat = zhivye.map(q => q.R ? { ...q, f: q.f + q.w * t, w: 0 } : q);
    for (const a of S.doma) for (const b of S.doma) { if (a === b || a.y > b.y && b.vlad !== 2) continue; const v0 = a.vlad; a.vlad = 1;
      S.kamni = stoyat; const vidit = SIM.luch(S, P, a, b.x, b.y).dom === b.id; S.kamni = zhivye;
      const doshlo = VYLET.filter(dt => SIM.luch(S, P, a, b.x, b.y, -1, null, dt).dom === b.id).length / VYLET.length; a.vlad = v0;
      if (!vidit && doshlo === 0) continue; /* закрыто и видно, что закрыто: никто так не стреляет */ o.n++; if (vidit !== doshlo >= DOLYA) o.obman++; } }
  vse.push([z, o.obman / (o.n || 1), k.imya.ru]); for (const d of ['s:' + k.lico.s, 'b:' + k.lico.b, 'f:' + k.lico.f, 'z:' + (k.zakony.join('+') || 'нет')]) plus(d, o, z); plus('всего', o, z); }
console.log(Object.entries(det).sort((a, b) => b[1].obman / b[1].n - a[1].obman / a[1].n).map(([k, e]) => `${k.padEnd(28)} обман ${(100 * e.obman / e.n).toFixed(1).padStart(5)} %  полей ${e.kart.size}`).join('\n'));
console.log('худшие поля', vse.sort((a, b) => b[1] - a[1]).slice(0, 12).map(q => `${q[0]} ${q[2]} ${(q[1] * 100).toFixed(0)}`).join(', '));
