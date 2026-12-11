// Сторож карты-галактики (galaktika.js, galaktika.json) без браузера: места систем, состояние похода, цвета звёзд.
// Самопроверка: на нарочно сломанной галактике (пять одинаковых рукавов друг на друге) проверка мест обязана дать красное.
// Запуск: node proby/neon/galaktika/test_galaktika.mjs
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const G = JSON.parse(fs.readFileSync(path.join(here, 'galaktika.json'), 'utf8'));
const GK = await import('./galaktika.js');
const osh = []; const prov = (ok, tx) => { if (!ok) osh.push(tx); };

function mestaOk(G, AR = GK.rukava(G)) { // все 20 мест внутри галактики, не слипаются (с учётом наклона экрана), сектора идут по кругу
  const M = GK.mesta(G, AR), all = [...M.sis, ...M.str], ky = G.vid.naklon || 1, e = [];
  if (M.sis.length !== 15 || M.str.length !== 5) e.push(`мест ${M.sis.length}+${M.str.length}, нужно 15+5`);
  let min = 1e9, para = '';
  for (let i = 0; i < all.length; i++) { const a = all[i]; if (Math.hypot(a.x, a.y) > 1.02) e.push(`${a.k} за краем галактики`);
    for (let j = i + 1; j < all.length; j++) { const b = all[j], d = Math.hypot(a.x - b.x, (a.y - b.y) * ky); if (d < min) { min = d; para = a.k + '–' + b.k; } } }
  if (min < 0.085) e.push(`места слиплись: ${para} на ${min.toFixed(3)}`);
  const konc = AR.map(ar => Math.atan2(ar.pts[ar.pts.length - 1].y, ar.pts[ar.pts.length - 1].x));
  for (let i = 0; i < 5; i++) { let d = Math.abs(konc[(i + 1) % 5] - konc[i]) % (2 * Math.PI); d = Math.min(d, 2 * Math.PI - d); if (d < 1.0) e.push(`концы рукавов ${i + 1} и ${(i + 1) % 5 + 1} рядом`); }
  return { e, min, para };
}
const m = mestaOk(G); m.e.forEach(x => osh.push(x));

// состояние похода
const zv = { '7.1': 3, '7.2': 2, '6.1': 1, '6.2': 3, '6.3': 3, '6.4': 3, '6.5': 2 };
let S = GK.sost({ blok: 7, uroven: 2, proigr: 0, boss: 0 }, zv);
prov(S.tek === '7.3', `текущий уровень ${S.tek}, ждали 7.3`); prov(S.sis(6) === 'gorit' && S.sis(7) === 'tek' && S.sis(8) === 'zakr', 'системы 6/7/8 не горит/тек/закр');
prov(S.ur(7, 1) === 'gorit' && S.ur(7, 2) === 'tek' && S.ur(7, 3) === 'zakr', 'уровни блока 7 не по порядку'); prov(S.strazhi === 2, `стражей пройдено ${S.strazhi}, ждали 2`);
prov(Math.abs(S.srednee(6) - 2.4) < 1e-9, `среднее системы 6 = ${S.srednee(6)}, ждали 2,4`); prov(S.zvUr(7, 0) === 3 && S.zvUr(7, 3) === 0, 'звёзды уровней 7.1/7.4');
S = GK.sost({ blok: 7, uroven: 0, boss: 2, faza: 1 }, {});
prov(S.tek === 'с2' && S.straz(2) === 'tek' && S.straz(1) === 'gorit' && S.strazhi === 1 && S.faza === 1, 'страж 2: текущий, второе поле');
prov(S.sis(6) === 'gorit' && S.sis(7) === 'zakr', 'при страже 2 система 7 ещё закрыта');
S = GK.sost({ blok: 16, uroven: 0, boss: 0 }, {}); prov(S.tek === null && S.strazhi === 5 && S.sis(15) === 'gorit', 'поход пройден');
prov(GK.izKlyucha('с3').boss === 3 && GK.izKlyucha('12.4').uroven === 3, 'ключи звёзд');

// звёзды: настоящие образцы, все цвета разные, голубые горячие голубее красных
const cv = G.sistemy.map(s => s.c); prov(new Set(cv).size === 15, 'у систем повторяются цвета');
const tep = c => { const n = parseInt(c.slice(1), 16); return (n & 255) - (n >> 16); }; // синий минус красный
const gor = G.sistemy.filter(s => /^[OB]/.test(s.klass)), hol = G.sistemy.filter(s => /^[MC]/.test(s.klass));
prov(gor.length >= 3 && hol.length >= 3, 'мало горячих или холодных звёзд'); prov(Math.min(...gor.map(s => tep(s.c))) > Math.max(...hol.map(s => tep(s.c))), 'горячие O/B не голубее холодных M/C');
prov(G.sistemy.every(s => s.imya && s.klass && s.tip), 'у звезды нет имени, класса или типа'); prov(G.rukava.every(r => r.obrazec), 'у рукава нет образца-галактики');

// самопроверка: пять одинаковых рукавов в одну сторону — места слипаются, сторож обязан покраснеть
const lom = JSON.parse(JSON.stringify(G)); lom.rukava = lom.rukava.map(() => ({ ...G.rukava[0] }));
const AR0 = GK.rukava(lom); AR0.forEach(ar => { const a = AR0[0]; ar.pts = a.pts; });
const samo = mestaOk(lom, AR0).e.length > 0;
console.log(`ПАСПОРТ: заказано 15 систем + 5 стражей на 5 рукавах, 15 разных звёзд; вышло ${GK.mesta(G, GK.rukava(G)).sis.length} + ${GK.mesta(G, GK.rukava(G)).str.length}, ближе всех ${m.para} = ${m.min.toFixed(3)}, цветов ${new Set(cv).size}; самопроверка (рукава друг на друге): ${samo ? 'красное, как надо' : 'НЕ ПОЙМАЛА'}`);
if (!samo) osh.push('самопроверка не дала красное');
if (osh.length) { console.log('ПРОВАЛ:\n- ' + osh.join('\n- ')); process.exit(1); }
console.log('ок: карта-галактика');
