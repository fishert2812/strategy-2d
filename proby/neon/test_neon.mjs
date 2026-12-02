// Проверка правил «Башен» без экрана: node proby/neon/test_bashni.mjs
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, botHod } from './sim.js';
const D = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url)));
let ploho = 0; const ok = (u, t) => { if (!u) { ploho++; console.log('  ПРОВАЛ: ' + t); } };
const partiya = (seed, ur, igrok) => { // igrok: период хода нашего бота в секундах, 0 — стоим
  const S = novayaPartiya(D, seed, ur); let tI = 2;
  while (!S.itog && S.t < 600) { shag(S, D, 1 / 30); S.sob.length = 0; if (igrok) { tI -= 1 / 30; if (tI <= 0) { tI = igrok; botHod(S, D, 1, 0); } } }
  return S;
};
// 1. расклады разные и честные
const vidy = new Set();
for (let s = 1; s <= 40; s++) {
  const S = novayaPartiya(D, s, 0); vidy.add(S.doma.map(d => d.tip + Math.round(d.x * 2) + Math.round(d.y * 2)).join());
  ok(S.doma.length >= 6 && S.doma.length <= 10, `расклад ${s}: домов ${S.doma.length}`);
  for (const a of S.doma) { ok(S.doma.some(b => Math.abs(a.x + b.x) < 1e-6 && Math.abs(a.y + b.y) < 1e-6 && a.tip === b.tip), `расклад ${s}: нет пары у дома ${a.id}`); ok(Math.abs(a.x) <= 3.4, 'дом за краем');
    for (const b of S.doma) if (a.id < b.id) ok(Math.hypot(a.x - b.x, a.y - b.y) >= D.pole.mezhdu - 1e-6, `расклад ${s}: дома ${a.id} и ${b.id} слиплись`); }
}
ok(vidy.size >= 38, 'расклады повторяются: разных ' + vidy.size);
// 2. посыл: половина уходит, дом захватывается
{ const S = novayaPartiya(D, 7, 0); const c = S.doma.find(d => d.vlad === 0); c.n = 2; S.botT = 1e9;
  ok(poslat(S, D, 0, c.id) === Math.ceil(D.doma.hq.start / 2), 'уходит не половина'); for (let i = 0; i < 600 && c.vlad !== 1; i++) shag(S, D, 1 / 30); ok(c.vlad === 1, 'дом с 2 защитниками не взят половиной кружки'); }
// 3. стоять нельзя, играть можно
let dl = [], pob = 0, n = 0, stoya = 0;
for (let s = 1; s <= 30; s++) { const a = partiya(s, 0, 0); if (a.itog === 2) stoya++; const b = partiya(s, 0, 1.5); n++; if (b.itog === 1) pob++; dl.push(b.t); }
dl.sort((a, b) => a - b);
let pob5 = 0; for (let s = 1; s <= 30; s++) if (partiya(s, 5, 1.5).itog === 1) pob5++;
console.log(`ПАСПОРТ: неон, раскладов разных ${vidy.size}/40; стоя проигрыш ${stoya}/30; активный игрок побеждает новичка ${pob}/${n}, сильного ${pob5}/30; партия ${dl[0].toFixed(0)}–${dl[dl.length - 1].toFixed(0)} с, середина ${dl[15].toFixed(0)} с`);
ok(stoya === 30, 'стоя на месте не проигрываешь'); ok(pob >= 24, 'активный игрок редко побеждает новичка: ' + pob); ok(dl[15] > 30 && dl[15] < 300, 'партия у быстрого бота не от 30 с до 5 минут: ' + dl[15]);
// 4. опыты: выключатель убирает свой раздел чисел, сводка считает «с ним» и «без»
{ const { vybrat, primenit, svodka, slava, pismo } = await import('./opyty.js'); const v = vybrat(D.opyty, { cep: 'vykl', takt: 'vkl', kombo: 'vykl', rezh: 'vykl', delom: 'vykl' }), P = primenit(D, v), vse = vybrat(D.opyty, {}), P1 = primenit(D, vse);
  ok(!P.cep && !!P.takt && !P.kombo && P.rezh.vkl === false && !!D.cep && D.rezh.vkl === true, 'выключатели опытов не убирают разделы чисел');
  ok(D.opyty.every(o => vse[o.k] === !o.vykl), 'без выбора новинка не включена');
  // «Понятные башни»: Ферма за 10 с растит не меньше чем в 1,8 раза больше обычной башни; без галочки числа прежние
  { const S = novayaPartiya(P1, 3, 0); S.botT = 1e9; const f = S.doma.find(d => d.tip === 'korzina'); f.vlad = 1; f.n = 0; S.doma[0].n = 0; for (let i = 0; i < 300; i++) shag(S, P1, 1 / 30); ok(f.n >= S.doma[0].n * 1.8 && S.doma[0].n > 9, `Ферма растит не вдвое: ${f.n.toFixed(1)} против ${S.doma[0].n.toFixed(1)}`); ok(P.doma.korzina.rost === D.doma.korzina.rost && !P.delom, 'без галочки Ферма изменилась'); }
  { const vd = {}; ok(slava(vd, 'korzina') && !slava(vd, 'korzina') && slava(vd, 'katushka'), 'секунда славы не один раз на вид'); }
  { const t = pismo(svodka([], D.opyty, 0), D.opyty, vse, { delom: 1, cep: -1 }, 'abc'); ok(t.includes('👍 Понятные башни: вкл') && t.includes('👎 Цепная реакция') && t.split('\n').length === D.opyty.length + 1, 'письмо с голосами не то: ' + t); }
  const sv = svodka([{ kogda: 0, vkl: { cep: true }, esche: 2, temp: 50 }, { kogda: 10, vkl: { cep: false }, esche: null, temp: 30 }, { kogda: 20, vkl: { cep: true }, esche: 4, temp: 40 }], [{ k: 'cep', imya: 'Цепь' }], 30).opyty[0];
  ok(sv.s.n === 2 && sv.s.esche === 3 && sv.bez.n === 1 && sv.bez.ushel === 1, 'сводка опытов считает не так: ' + JSON.stringify(sv)); }
process.exit(ploho ? 1 : 0);
