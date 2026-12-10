// Пишет proby/neon/urovni_k.json из заготовок urovni.json и чисел neon.json → konstruktor (tehdok.md 4.5). Запуск: node proby/neon/konstruktor.mjs [файл].
import { readFileSync, writeFileSync } from 'node:fs';
import { sobratVse } from './konstruktor.js';
const J = f => JSON.parse(readFileSync(new URL('./' + f, import.meta.url))), D = J('neon.json'), U = J('urovni.json');
export const chisla = D => ({ K: D.konstruktor, baza: D.krivaya.baza, hq_y: D.pole.hq_y });
export const tekst = K => '{\n' + Object.entries(K).map(([k, v]) => k === 'bloki' ? ' "bloki": [\n' + v.map(b => '  {' + Object.entries(b).map(([q, w]) => q === 'urovni' ? '"urovni": [\n' + w.map(u => '   ' + JSON.stringify(u)).join(',\n') + '\n  ]' : JSON.stringify(q) + ': ' + JSON.stringify(w)).join(', ') + '}').join(',\n') + '\n ]' : k === 'strazhi' ? ' "strazhi": [\n' + v.map(s => '  ' + JSON.stringify(s)).join(',\n') + '\n ]' : ' ' + JSON.stringify(k) + ': ' + JSON.stringify(v)).join(',\n') + '\n}\n';
if (process.argv[1] && /[\\/]konstruktor\.mjs$/.test(process.argv[1])) { const K = sobratVse(U, chisla(D)), vse = [...K.bloki.flatMap(b => b.urovni), ...K.strazhi], s = vse.filter(u => u.varianty);
  writeFileSync(process.argv[2] || new URL('./urovni_k.json', import.meta.url), tekst(K));
  console.log(`ПАСПОРТ konstruktor: заказано 80 мест; вышло с полем ${s.length}, уроков без поля ${vse.length - s.length}; бюджет ровного от ${Math.min(...s.map(u => u.pasport.byudzhet))} до ${Math.max(...s.map(u => u.pasport.byudzhet))} искр; наибольшее отклонение от формулы ${Math.round(Math.max(...s.map(u => Math.abs(u.pasport.byudzhet / u.pasport.cel - 1))) * 100)} %`); }
