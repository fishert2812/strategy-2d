// Пишет proby/neon/urovni_r.json: рецепты recepty.json → заготовки (stanok.js) → конструктор (konstruktor.js: бюджет искр, Пушки на пути, три варианта). Запуск: node proby/neon/stanok.mjs [файл].
import { readFileSync, writeFileSync } from 'node:fs';
import { sobrat, sitoLica, shodstvo } from './stanok.js';
import { sobratVse } from './konstruktor.js';
import { chisla, tekst } from './konstruktor.mjs';
const J = f => JSON.parse(readFileSync(new URL('./' + f, import.meta.url)));
// Числа конструктора для полей станка: поправки Пушек по замеру старых полей (prep_popravka) к новым полям не относятся.
export const chislaR = D => { const N = chisla(D); return { ...N, K: { ...N.K, prep_popravka: null } }; };
export const postroit = (D, U, R) => sobratVse(sobrat(U, R), chislaR(D));
if (process.argv[1] && /[\\/]stanok\.mjs$/.test(process.argv[1])) { const D = J('neon.json'), R = J('recepty.json'), K = postroit(D, J('urovni.json'), R), Z = sobrat(J('urovni.json'), R), q = sitoLica(Z, R, D.stanok.sito_lica, D.pole.shir, D.pole.vys), s = K.bloki.flatMap(b => b.urovni).filter(u => u.varianty);
  let sr = 0, k = 0; for (let i = 0; i < 15; i++) for (let j = i + 1; j < 15; j++) { sr += shodstvo(q.sil[i], q.sil[j]); k++; }
  writeFileSync(process.argv[2] || new URL('./urovni_r.json', import.meta.url), tekst(K));
  console.log(`ПАСПОРТ stanok: заказано 15 систем; вышло ${K.bloki.length} систем, полей станка ${s.length}, фигур ${new Set(R.sistemy.map(x => x.figura)).size}; наименьшее расстояние между планетами ${Math.min(...s.map(u => u.pasport.min_mezhdu))}; сходство силуэтов систем в среднем ${Math.round(sr / k * 100)} %, нарушений сита лица ${q.n.length}${q.n.length ? ': ' + q.n.join('; ') : ''}`); }
