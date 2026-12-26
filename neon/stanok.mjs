// Пишет proby/neon/urovni_r.json: рецепты recepty.json → заготовки (stanok.js) → конструктор (konstruktor.js: бюджет искр, Пушки на пути, три варианта). Запуск: node proby/neon/stanok.mjs [файл].
import { readFileSync, writeFileSync } from 'node:fs';
import { sobrat, sitoLica, shodstvo } from './stanok.js';
import { sobratVse, byudzhet, postroit as postroitUr } from './konstruktor.js';
import { chisla, tekst } from './konstruktor.mjs';
const J = f => JSON.parse(readFileSync(new URL('./' + f, import.meta.url)));
// Числа конструктора для полей станка: поправки Пушек по замеру старых полей (prep_popravka) к новым полям не относятся — у станка свои (podgonka).
export const chislaR = D => { const N = chisla(D); return { ...N, K: { ...N.K, prep_popravka: null } }; };
// Уровень станка через конструктор. Бюджет ничьих искр: не больше na_planetu на ничью планету (фигура из трёх планет не должна стоять тремя сейфами) и × b из подгонки; p из подгонки — поправка числа Пушек на пути.
export function uroven(zag, blk, N, S, pg) { if (!zag.doma) return zag; const kl = blk.blok + '.' + (blk.uroven + 1), q = pg && pg[kl] || {}, np = zag.doma.filter(d => !d[5]).reduce((s, d) => s + (d[4] ? 2 : 1), 0), B = byudzhet(N.K, N.baza, blk), k = Math.min(1, S.na_planetu * np / B) * (q.b || 1);
  return postroitUr(zag, blk, { ...N, K: { ...N.K, byudzhet: N.K.byudzhet.map(x => x * k), prep_popravka: q.p ? { [kl]: q.p } : null } }); }
export function postroit(D, U, R, pg = {}) { const Z = sobrat(U, R), N = chislaR(D), K = sobratVse(Z, N); // стражи и шапка файла — как у конструктора; уровни блоков — со своим бюджетом
  return { ...K, bloki: Z.bloki.map((b, i) => ({ ...b, urovni: b.urovni.map((u, j) => uroven(u, { blok: i + 1, uroven: j, boss: 0 }, N, D.stanok, pg)) })) }; }
if (process.argv[1] && /[\\/]stanok\.mjs$/.test(process.argv[1])) { const D = J('neon.json'), R = J('recepty.json'), K = postroit(D, J('urovni.json'), R, J('recepty_podgonka.json')), Z = sobrat(J('urovni.json'), R), q = sitoLica(Z, R, D.stanok.sito_lica, D.pole.shir, D.pole.vys), s = K.bloki.flatMap(b => b.urovni).filter(u => u.varianty);
  let sr = 0, k = 0; for (let i = 0; i < 15; i++) for (let j = i + 1; j < 15; j++) { sr += shodstvo(q.sil[i], q.sil[j]); k++; }
  writeFileSync(process.argv[2] || new URL('./urovni_r.json', import.meta.url), tekst(K));
  console.log(`ПАСПОРТ stanok: заказано 15 систем; вышло ${K.bloki.length} систем, полей станка ${s.length}, фигур ${new Set(R.sistemy.map(x => x.figura)).size}; наименьшее расстояние между планетами ${Math.min(...s.map(u => u.pasport.min_mezhdu))}; сходство силуэтов систем в среднем ${Math.round(sr / k * 100)} %, нарушений сита лица ${q.n.length}${q.n.length ? ': ' + q.n.join('; ') : ''}`); }
