// Сторож: журнал партии хранит точку пальца игрока (logi.js → hody, АРИЗ design/neon_svobodno/robot_igrok_2312/ariz_tochka_palca_2312.md).
// node proby/neon/svobodno/test_svob_tochka_zhurnal.mjs — без браузера, около секунды.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import { sozdatLog, razobrat } from './logi.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), P = primenit(RAW, vybrat(RAW.opyty, {}, null)); let bed = 0, proverok = 0; const nado = (u, chto) => { proverok++; if (!u) { bed++; console.log('  ПРОВАЛ: ' + chto); } };
const proverit = hody => { const b = [], [a, m, s, c] = hody; if (!a || a[5] !== 1.23 || a[6] !== -0.46 || a[7] !== 0.11) b.push('нет точки пальца'); if (!m || m[5] !== 40 || m[3] >= 0) b.push('промах потерял точку'); if (!s || s.length !== 5) b.push('пополнение своей планеты несёт точку'); if (!c || c[1] !== 2 || c.length !== 5) b.push('ход соперника несёт точку'); return b; };
const S = novayaPartiya(P, 7); S.botT = Infinity; const LG = sozdatLog(); LG.nachat(S, P.logi, {}); const ya = S.doma.find(d => d.vlad === 1), on = S.doma.find(d => d.vlad === 2), svoya = S.doma.find(d => d !== ya && d.vlad !== 2); svoya.vlad = 1; ya.n = on.n = 60;
const bej = (d, tk) => { d.n = 60; d.vystT = -99; const n = poslat(S, P, d.id, -1, false, tk); LG.kadr(S); for (let i = 0; i < 90; i++) { shag(S, P, 1 / 30); S.itog = 0; LG.kadr(S); S.sob.length = 0; } return n; };
nado(bej(ya, { x: 1.2345, y: -0.4567, cel: -1, rb: 0.111 }) > 0, 'выстрел не ушёл'); bej(ya, { x: 40, y: ya.y, cel: -1, rb: 0.111 }); bej(ya, { x: svoya.x, y: svoya.y, cel: svoya.id, rb: 0.111 }); bej(on, { x: ya.x, y: ya.y, cel: -1, rb: 0.111 });
const L = LG.konec(S, { itog: 1 }); for (const b of proverit(L.hody)) nado(false, b); nado(razobrat(L).hodov === L.hody.filter(h => h[1] === 1).length, 'разбор журнала сломан');
nado(proverit(L.hody.map(h => h.slice(0, 5))).length === 2, 'самопроверка: журнал без точек обязан дать два провала'); nado(proverit(L.hody.map(h => [...h.slice(0, 5), 1.23, -0.46, 0.11])).length === 3, 'самопроверка: точка у всех подряд обязана дать три провала');
console.log(`паспорт: посылов в журнале ${L.hody.length} (${JSON.stringify(L.hody)}), проверок ${proverok}, провалов ${bed}`); process.exit(bed ? 1 : 0);
