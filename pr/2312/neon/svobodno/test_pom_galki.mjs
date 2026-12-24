// test_pom_galki — помощник тестов: какие галочки (neon.json → opyty) стоят в этой сборке. Сам ничего не проверяет.
// Тест вещи, которой в действующей сборке нет, пропускает себя сам и говорит почему; галочку вернули — он снова работает как прежде.
import { readFileSync } from 'node:fs';
const J = f => JSON.parse(readFileSync(new URL('./' + f, import.meta.url)));
const O = J('neon.json').opyty;
export const vkl = k => { const o = O.find(o => o.k === k); if (!o) throw Error('в neon.json нет галочки ' + k); return !o.vykl; };
// Почему вещь chto сейчас не работает: ей нужна галочка (nuzhna), а та снята, или её заменила другая (zamena), и та стоит. Работает — ''.
export const pochemu = (chto, { nuzhna = [], zamena = [] }) => { const a = nuzhna.find(k => !vkl(k)), z = zamena.find(vkl);
  return a ? `пропущен: ${chto} — выключено, галочка ${a} снята` : z ? `пропущен: ${chto} — выключено галочкой ${z} (стоит)` : ''; };
export const propustit = (chto, g) => { const t = pochemu(chto, g); if (t) { console.log('  ' + t); process.exit(0); } };
// Слова нового главного экрана — из данных игры (ekran_glavnyj.json), а не из теста: поход пройден, следующий бой n
const G = J('ekran_glavnyj.json');
export const posle = (n, yaz = 'ru') => G[yaz].posle.replace('{n}', n);
