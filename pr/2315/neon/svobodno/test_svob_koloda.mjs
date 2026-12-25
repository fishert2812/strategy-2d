// test_svob_koloda: «Колода законов дуэли» без браузера — два телефона (хозяин и друг), карта идёт письмом.
import { readFileSync } from 'fs';
import { sozdat } from './koloda.js';
const D = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url), 'utf8')), Z = D.svob.duel_zakonov;
let n = 0, plohih = 0; const ok = (u, t) => { n++; if (!u) { plohih++; console.log('  ПРОВАЛ: ' + t); } };
const mem = () => { const m = {}; return { getItem: k => k in m ? m[k] : null, setItem: (k, v) => { m[k] = String(v); } }; };
let chas = 1e6; const tel = (m, sl = sozdat) => sl({ Z: () => Z }, { mem: m, klyuch: 'k', chas: () => chas });
const semya = i => (i * 2654435761) >>> 0;
ok(Z.koloda && Z.koloda.vkl === false && Z.koloda.duelej === 5, 'числа колоды в neon.json: выключена, 5 дуэлей');
ok(D.opyty.some(o => o.k === 'sv_koloda' && o.vykl && o.vdvoem && o.vyklyuchatel === 'svob.duel_zakonov.koloda'), 'галочка sv_koloda выключена и идёт другу');
{ // 10 дуэлей: карта одна у обоих, держится 5 дуэлей, шестая — другая пара
  const mh = mem(), mg = mem(), h = tel(mh), g = tel(mg), karty = []; let rovno = true;
  for (let i = 0; i < 10; i++) { const kz = h.hod('abc', semya(i + 1)), p = g.prinyat('abc', JSON.parse(JSON.stringify(kz))); if (!p || p[0] !== kz[0] || g.sost().n !== h.sost().n) rovno = false; karty.push(kz[0]); }
  ok(rovno, '10 дуэлей: карта у друга та же, что у хозяина');
  ok(new Set(karty.slice(0, 5)).size === 1 && new Set(karty.slice(5)).size === 1, 'карта держится 5 дуэлей: ' + karty.join(' '));
  ok(karty[0] >> 1 !== karty[5] >> 1, 'шестая дуэль — другая пара законов');
  const kz11 = h.hod('abc', semya(11)); ok(kz11[0] >> 1 !== karty[9] >> 1 && kz11[1] === 4, 'одиннадцатая дуэль — снова новая пара, счёт пяти заново');
}
{ // проигравший меняет; перезагрузка; чужая встреча; негодная карта
  const mh = mem(), h = tel(mh), a = h.hod('abc', 7), b = h.hod('abc', 8);
  ok(a[0] === b[0] && a[1] === 4 && b[1] === 3, 'вторая дуэль той же картой, осталось 3');
  ok(h.smenit('abc') === true && h.smenit('abc') === false, 'смену карты принимаем один раз');
  const h2 = tel(mh), c = h2.hod('abc', 9); // хозяин перезагрузил страницу: просьба о смене цела
  ok(c[0] >> 1 !== b[0] >> 1 && c[1] === 4, 'проигравший сменил: новая пара и новый счёт пяти (после перезагрузки хозяина)');
  const d = tel(mh).hod('abc', 10); ok(d[0] === c[0] && d[1] === 3, 'после перезагрузки карта и счёт целы');
  ok(tel(mh).hod('drugoj', 10)[1] === 4, 'другой код встречи — новая колода');
  chas += 13 * 3600e3; ok(tel(mh).hod('abc', 11)[1] === 4, 'через 13 часов колода начинается заново'); chas = 1e6;
  const g = tel(mem()); ok([null, [99, 0], [0, 9], [-1, 0], [0.5, 1], 'x', [0]].every(k => g.prinyat('abc', k) === null) && g.sost() === null, 'негодную карту друг не принимает');
  ok(tel(mem()).smenit('abc') === false, 'без карты менять нечего');
}
{ // самопроверка: сломанная колода (карта каждую дуэль новая) обязана дать красное
  const slom = (GS, K) => { const k = sozdat(GS, K); return { ...k, hod: (kod, s) => { k.smenit(kod); return k.hod(kod, s); } }; };
  const h = tel(mem(), slom), karty = []; for (let i = 0; i < 5; i++) karty.push(h.hod('abc', semya(i + 1))[0]);
  ok(new Set(karty.map(x => x >> 1)).size > 1, 'самопроверка: сломанная колода поймана (карты ' + karty.join(' ') + ')');
}
console.log(`ПАСПОРТ: заказано 2 телефона, 11 дуэлей и смена проигравшим; вышло: проверок ${n}, провалов ${plohih}`);
console.log(plohih ? 'svob_koloda: ПРОВАЛ' : `svob_koloda: ок, проверок ${n}`); process.exit(plohih ? 1 : 0);
