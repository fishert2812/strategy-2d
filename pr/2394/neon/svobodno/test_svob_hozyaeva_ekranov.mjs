// test_svob_hozyaeva_ekranov: счёт в хозяевах экранов «Настройки» и «Пройденные бои» (nastrojki_igry.js, projdennye_igry.js) — без браузера.
// Сутки возврата сброса, место боя в секторе, запись времени. Самопроверка: неверный срок обязан дать красное.
import { readFileSync } from 'node:fs';
const src = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const vyrezat = (s, imya) => { const m = s.match(new RegExp('export const ' + imya + ' = ([^\\n]*);')); if (!m) throw new Error('нет ' + imya); return m[1]; };
const N = src('./nastrojki_igry.js'), Pb = src('./projdennye_igry.js');
const SUTKI = 864e5, DNEJ = 7, V_SEKTORE = 16;
const dnejVernut = eval(vyrezat(N, 'dnejVernut')), srokKopii = eval(vyrezat(N, 'srokKopii')), mestoBoya = eval(vyrezat(Pb, 'mestoBoya')), mmss = eval(vyrezat(Pb, 'mmss')), nachalo = eval(vyrezat(Pb, 'nachalo'));
let plohih = 0, vsego = 0; const nado = (da, chto) => { vsego++; if (!da) { plohih++; console.log('  ПРОВАЛ  ' + chto); } };
const t0 = 1e12, kop = { t: t0 };
nado(dnejVernut(kop, t0) === 7, 'сразу после сброса: ещё 7 дней');
nado(dnejVernut(kop, t0 + SUTKI + 1) === 6, 'начались вторые сутки: ещё 6 дней');
nado(dnejVernut(kop, t0 + 6 * SUTKI + 1) === 1, 'последние сутки: ещё 1 день');
nado(dnejVernut(kop, t0 + 7 * SUTKI) === 0, 'семь суток прошло: возвращать нечего');
nado(dnejVernut(null, t0) === 0 && dnejVernut({}, t0) === 0, 'копии нет: возвращать нечего');
{ const n = t0 - 30 * SUTKI, k = { ...kop, t: srokKopii(kop, n) }; nado(dnejVernut(kop, n) === 7 && srokKopii(kop, t0 + 5) === kop.t && dnejVernut(k, n + 6 * SUTKI + 1) === 1 && dnejVernut(k, n + 7 * SUTKI) === 0, 'часы телефона ушли назад: вернуть можно ещё семь дней, потом копии нет — не вечная'); }
nado(JSON.stringify(mestoBoya(1, 0)) === JSON.stringify({ sektor: 1, strazh: false, vzyato: 0, iz: 16 }), 'бой 1 новичка: сектор 1, взято 0 из 16');
nado(mestoBoya(16, 19).strazh && mestoBoya(16, 19).vzyato === 16, 'бой 16 — страж, сектор 1 взят целиком');
nado(mestoBoya(20, 19).sektor === 2 && mestoBoya(20, 19).vzyato === 3, 'бой 20 при 19 взятых: сектор 2, взято 3');
nado(mestoBoya(80, 80).sektor === 5 && mestoBoya(80, 80).strazh && mestoBoya(80, 80).vzyato === 16, 'бой 80: страж пятого сектора');
nado(mmss(41) === '0:41' && mmss(125.4) === '2:05', 'время: 0:41 и 2:05');
nado(nachalo(12, 20, 20) === 12 && nachalo(12, 0, 80) === 12, 'с итога боя 12: экран открыт на бою 12, в походе и после него');
nado(nachalo(undefined, 20, 20) === 20 && nachalo(undefined, 0, 80) === 80, 'с главного: бой, куда ведёт «Играть»; после похода — последний');
nado(nachalo(25, 20, 20) === 20 && nachalo(0, 20, 20) === 20 && nachalo(92, 0, 80) === 80 && nachalo(1.5, 20, 20) === 20, 'номера нет в списке (дальнее поле, ноль, дробь): как с главного');
{ const plohoj = (k, sled, posl) => sled || posl; nado(plohoj(12, 0, 80) !== nachalo(12, 0, 80), 'самопроверка: итог боя 12, открывший бой 80, — красное'); }
{ const plohoj = (k, s) => k && k.t ? 7 : 0; nado(plohoj(kop, t0 + 9 * SUTKI) !== dnejVernut(kop, t0 + 9 * SUTKI), 'самопроверка: вечная копия — красное'); }
{ const { nuzhen, KLYUCH } = await import('./final_igry.js'); const net = () => null, byl = k => k === KLYUCH ? '2026-12-23' : null;
  nado(nuzhen(net, 80, 80, true) && !nuzhen(net, 79, 80, true) && !nuzhen(net, 80, 80, false), 'конец похода: только победа в бою 80');
  nado(!nuzhen(byl, 80, 80, true), 'конец похода показан: повтор боя 80 кончается обычным итогом');
  { const plohoj = (h, n, p, pob) => pob && n >= p; nado(plohoj(byl, 80, 80, true) !== nuzhen(byl, 80, 80, true), 'самопроверка: финал при каждом повторе боя 80 — красное'); } }
console.log(`хозяева экранов: проверок ${vsego}, плохо ${plohih}`); process.exit(plohih ? 1 : 0);
