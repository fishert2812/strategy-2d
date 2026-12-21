// Н8 (правило С1, шаг 7 промта): svob.magnit (0,85) описан «палец ближе — целим в её середину», но автоприцела нет (avtopricel false).
// Число всё равно работает в pricel.js → celPalca: чужая планета ближе magnit «закрывает» свою планету-цель, и пополнение становится выстрелом в точку.
// Палец отпущен в зоне своей планеты C (от края до края + palec_zapas), жест от другой своей A. Запуск: node n8_magnit.mjs <папка писем>
import { stend, cfg, polozheniya, pisma, kuda } from './stend.mjs';
const papka = process.argv[2] || '/tmp/logi', pis = pisma(papka); let polozh = 0, n = 0, ten = 0, primer = null; const kudaT = {};
for (const p of pis) { const P = cfg(p); for (const { S, t } of polozheniya(p, P)) { polozh++; const api = stend(S, P).api; const moi = S.doma.filter(d => d.vlad === 1);
  for (const C of moi) { const r = api.radius(C); for (const f of [0.05, 0.15, 0.25, 0.34]) for (let a = 0; a < 16; a++) { const u = a * Math.PI / 8, x = C.x + Math.cos(u) * (r + f), y = C.y + Math.sin(u) * (r + f);
    if (moi.some(q => q !== C && Math.hypot(q.x - x, q.y - y) < api.radius(q) + 0.35)) continue; n++; const m = api.svCel(x, y);
    if (!(m.dom === C)) { ten++; const A = moi.find(q => q !== C); if (A) { const k = kuda(S, P, A, { x, y, cel: -1 }); const kv = k.dom === C.id ? 'всё же в C (сквозь свои)' : k.dom < 0 ? 'мимо всех' : S.doma[k.dom].vlad === 1 ? 'в другую свою' : 'в чужую/ничью'; kudaT[kv] = (kudaT[kv] || 0) + 1; }
      if (!primer && m.dom) primer = { pis: p._f, ur: p.ur, t, C: [C.id, C.x, C.y, +r.toFixed(3)], palec: [+x.toFixed(3), +y.toFixed(3)], zakryla: [m.dom.id, m.dom.x, m.dom.y, m.dom.vlad] }; } } } } }
console.log(`ПАСПОРТ: заказано — письма «${papka}», точки отрыва в зоне запаса своей планеты C (r+0,05…r+0,34, 16 сторон). Вышло — писем ${pis.length}, положений ${polozh}, точек ${n}.`);
console.log(`Цель — не C (чужая или ничья ближе magnit ${0.85} закрыла её): ${ten} из ${n} = ${(100 * ten / Math.max(1, n)).toFixed(1)} %. Залп другой своей планеты туда придёт: ${JSON.stringify(kudaT)}`); console.log('Пример:', JSON.stringify(primer)); if (!n) process.exit(1);
