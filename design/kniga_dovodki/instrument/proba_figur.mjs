// Проба станка уровней (книга доводки, блок 7): 15 рецептов «фигура + изюминка» → поля 15 систем в формате urovni.json.
// Это проба для документа: игру не меняет, в proby/neon ничего не пишет. Запуск из корня:
//   node design/kniga_dovodki/instrument/proba_figur.mjs out/urovni_proba.json   — заготовки
// Дальше их берёт конструктор (бюджет искр, Пушки на пути) и роботы — см. zamer.sh рядом.
// Планета: [x, y, тип, искры, зеркально, хозяин] — как в urovni.json. Правила боя (sim.js) проба не трогает.
import { readFileSync, writeFileSync } from 'node:fs';
const F = 'korzina', T = 'korobok', P = 'katushka';
const para = (x, y, t, n) => [+x.toFixed(2), +y.toFixed(2), t, n, true, 0], odna = (x, y, t, n, v = 0) => [+x.toFixed(2), +y.toFixed(2), t, n, false, v];
const duga = (rx, ry, a0, a1, k, n = 1) => Array.from({ length: k }, (_, i) => { const a = (a0 + (a1 - a0) * i / (k - 1)) * Math.PI / 180; return para(rx * Math.cos(a), ry * Math.sin(a), i % 3 === 1 ? T : F, n); });
// ФИГУРЫ. Каждая — список «вещей» по порядку роста: уровень N берёт первые N+1 вещей (книга, блок 1: поле растёт внутри системы).
export const FIGURY = {
  koridor: () => [[odna(0, 0, F, 14)], [para(0, -3.1, F, 5)], [para(0, -1.55, T, 6)], [para(3.3, -2.4, T, 8)]],
  dve_dorogi: () => [[para(-3.1, -3.8, F, 5)], [para(3.1, -3.8, T, 6)], [para(-3.1, -1.3, F, 8)], [para(3.1, -1.3, T, 8)], [para(-1.2, -2.5, P, 8)]],
  ostrova: () => [[para(-2.9, -3.5, F, 4), para(-1.6, -2.7, T, 5)], [para(2.6, -0.9, F, 8)], [para(3.4, -2.1, F, 6)], [para(-2.8, -1.8, F, 6)]],
  kolco: () => { const d = duga(3.3, 3.7, 191, 349, 8); return [[d[3], d[4]], [d[2], d[5]], [d[1], d[6]], [d[0], d[7]], [para(0, -1.4, F, 2)]]; },
  stena: () => [[para(-1.2, -0.7, F, 2), para(0, -0.7, T, 2), para(1.2, -0.7, F, 2)], [para(-2.4, -0.7, F, 2), para(2.4, -0.7, F, 2)], [para(-3.6, -0.7, T, 2), para(3.6, -0.7, T, 2)], [para(-1.7, -3.5, F, 6)], [para(1.7, -3.5, F, 6)]],
  spiral: () => { const p = Array.from({ length: 8 }, (_, i) => { const a = (-70 - i * 33) * Math.PI / 180, r = 1.7 + 0.3 * i; return para(r * Math.cos(a), r * Math.sin(a) * 1.12, i % 3 === 2 ? T : F, 1 + (i > 4)); }); return [[p[0], p[1], p[2]], [p[3], p[4]], [p[5], p[6]], [p[7]]]; },
  lestnica: () => [[para(-2.7, -3.8, F, 5)], [para(2.7, -2.6, T, 7)], [para(-2.7, -1.4, F, 8)], [para(2.7, -0.2, F, 10)]],
  pereval: () => [[odna(0, 0, F, 20)], [para(-2.2, -3.5, F, 4)], [para(2.2, -3.5, T, 4)], [para(-3.4, -1.2, F, 6)]],
  krest: () => [[odna(0, 0, P, 14)], [para(0, -2.8, F, 6)], [para(-1.9, 0, T, 7)], [para(-3.7, 0, F, 9)], [para(0, -1.4, F, 4)]],
  pustynya: () => [[para(-3.4, -0.9, F, 12)], [para(3.3, -3.7, T, 6)], [odna(0, 0, F, 18)]],
  gnezda: () => [[para(-2.2, -4.7, F, 12)], [para(2.2, -4.7, F, 12)], [para(0, -3.3, T, 10)], [para(-3.6, -3.0, F, 8)]],
  chasy: () => [[odna(0, 0, P, 12)], [para(-3.4, -3.9, F, 6), para(3.4, -3.9, F, 6)], [para(-1.7, -2.3, T, 6)], [para(1.7, -2.3, F, 6)]],
  stena_ferm: () => [[para(-3.0, -1.6, F, 10), para(3.0, -1.6, F, 10)], [para(0, -1.6, F, 10)], [para(0, -3.5, T, 5)], [para(-3.2, -3.9, F, 4)]],
  minnoe: () => [[para(-1.8, -3.0, P, 6)], [para(3.5, -3.4, T, 6)], [para(1.8, -1.2, P, 6)], [para(-3.5, -1.0, T, 6)], [odna(0, 0, F, 14)]],
  kosaya: () => [[para(-3.2, -3.9, F, 5)], [para(-2.1, -2.6, F, 7)], [odna(0, 0, F, 16)], [para(-1.05, -1.3, T, 8)]],
};
// РЕЦЕПТЫ: одна строка на систему. izyum — изюминка с 3-го уровня: chervo [x, y, искры], dop [закон], svoj [индекс вещи, хозяин] — планета с хозяином со старта.
export const RECEPTY = [
  { figura: 'koridor', lico: 'Коридор', izyum: 'жирная середина' },
  { figura: 'dve_dorogi', lico: 'Две дороги', izyum: 'Пушка у дороги' },
  { figura: 'ostrova', lico: 'Острова', izyum: 'прыжок', chervo: [1.3, -4.0, 6] },
  { figura: 'kolco', lico: 'Кольцо', izyum: 'пустая середина' },
  { figura: 'stena', lico: 'Стена', izyum: 'пролом' },
  { figura: 'spiral', lico: 'Спираль', izyum: 'Разгон', dop: ['razgon'] },
  { figura: 'lestnica', lico: 'Лестница', izyum: 'Ветер поперёк' },
  { figura: 'pereval', lico: 'Перевал', izyum: 'Обмен', dop: ['obmen'] },
  { figura: 'krest', lico: 'Крест', izyum: 'Пушка в центре' },
  { figura: 'pustynya', lico: 'Пустыня', izyum: 'Ком на длинной дороге' },
  { figura: 'gnezda', lico: 'Гнёзда', izyum: 'почки из гнёзд' },
  { figura: 'chasy', lico: 'Часы', izyum: 'Кипяток в горле', dop: ['kipyatok'] },
  { figura: 'stena_ferm', lico: 'Стена Ферм', izyum: 'стена кипит' },
  { figura: 'minnoe', lico: 'Мины', izyum: 'Турбо в обход' },
  { figura: 'kosaya', lico: 'Косая', izyum: 'чужой пост', svoj: [1, 2] },
];
// Станок: рецепт → пять полей системы. Урок-уровень (первое поле без планет) остаётся как есть.
export function sistema(r, staraya) { const v = FIGURY[r.figura]();
  return staraya.urovni.map((u, i) => { if (u.urok) return u; const k = Math.min(v.length, i + 2), izy = i >= 2;
    let doma = v.slice(0, k).flat().map(d => d.slice()); if (i === 4) doma = doma.map(d => [d[0], d[1], d[2], Math.round(d[3] * 1.5), d[4], d[5]]); // пятый уровень: вещей столько же, каждая «жирнее»
    if (izy && r.svoj && v[r.svoj[0]] && k > r.svoj[0]) { const j = v.slice(0, r.svoj[0]).flat().length, d = doma[j]; doma[j] = [-d[0], -d[1], d[2], d[3], false, 0]; doma.push([d[0], d[1], d[2], Math.max(2, d[3] >> 1), false, r.svoj[1]]); }
    const { doma: _, chervo, dop, ...ost } = u; return { ...ost, imya: r.lico + ' ' + (i + 1), prikol: r.lico + ' + ' + r.izyum, doma, ...(izy && r.chervo ? { chervo: r.chervo } : {}), ...(izy && r.dop ? { dop: r.dop } : {}) }; }); }
if (process.argv[2]) { const U = JSON.parse(readFileSync(new URL('../../../proby/neon/urovni.json', import.meta.url)));
  const out = { ...U, bloki: U.bloki.map((b, i) => ({ ...b, imya: RECEPTY[i].lico, tema: RECEPTY[i].lico + ' + ' + RECEPTY[i].izyum, urovni: sistema(RECEPTY[i], b) })) };
  writeFileSync(process.argv[2], JSON.stringify(out)); console.log(`ПАСПОРТ пробы: заказано 15 систем; вышло ${out.bloki.length} систем, полей ${out.bloki.flatMap(b => b.urovni).filter(u => u.doma && u.doma.length).length}, фигур ${new Set(RECEPTY.map(r => r.figura)).size}`); }
