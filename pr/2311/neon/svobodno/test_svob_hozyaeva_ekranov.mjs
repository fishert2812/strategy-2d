// test_svob_hozyaeva_ekranov: счёт в хозяевах экранов «Настройки» и «Пройденные бои» (nastrojki_igry.js, projdennye_igry.js) — без браузера.
// Сутки возврата сброса, место боя в секторе, запись времени. Самопроверка: неверный срок обязан дать красное.
import { readFileSync } from 'node:fs';
const src = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const vyrezat = (s, imya) => { const m = s.match(new RegExp('export const ' + imya + ' = ([^\\n]*);')); if (!m) throw new Error('нет ' + imya); return m[1]; };
const N = src('./nastrojki_igry.js'), Pb = src('./projdennye_igry.js');
const SUTKI = 864e5, DNEJ = 7, V_SEKTORE = 16;
const dnejVernut = eval(vyrezat(N, 'dnejVernut')), mestoBoya = eval(vyrezat(Pb, 'mestoBoya')), mmss = eval(vyrezat(Pb, 'mmss'));
let plohih = 0, vsego = 0; const nado = (da, chto) => { vsego++; if (!da) { plohih++; console.log('  ПРОВАЛ  ' + chto); } };
const t0 = 1e12, kop = { t: t0 };
nado(dnejVernut(kop, t0) === 7, 'сразу после сброса: ещё 7 дней');
nado(dnejVernut(kop, t0 + SUTKI + 1) === 6, 'начались вторые сутки: ещё 6 дней');
nado(dnejVernut(kop, t0 + 6 * SUTKI + 1) === 1, 'последние сутки: ещё 1 день');
nado(dnejVernut(kop, t0 + 7 * SUTKI) === 0, 'семь суток прошло: возвращать нечего');
nado(dnejVernut(null, t0) === 0 && dnejVernut({}, t0) === 0, 'копии нет: возвращать нечего');
nado(dnejVernut(kop, t0 - 5) === 0, 'часы телефона ушли назад: копия не вечная');
nado(JSON.stringify(mestoBoya(1, 0)) === JSON.stringify({ sektor: 1, strazh: false, vzyato: 0, iz: 16 }), 'бой 1 новичка: сектор 1, взято 0 из 16');
nado(mestoBoya(16, 19).strazh && mestoBoya(16, 19).vzyato === 16, 'бой 16 — страж, сектор 1 взят целиком');
nado(mestoBoya(20, 19).sektor === 2 && mestoBoya(20, 19).vzyato === 3, 'бой 20 при 19 взятых: сектор 2, взято 3');
nado(mestoBoya(80, 80).sektor === 5 && mestoBoya(80, 80).strazh && mestoBoya(80, 80).vzyato === 16, 'бой 80: страж пятого сектора');
nado(mmss(41) === '0:41' && mmss(125.4) === '2:05', 'время: 0:41 и 2:05');
{ const plohoj = (k, s) => k && k.t ? 7 : 0; nado(plohoj(kop, t0 + 9 * SUTKI) !== dnejVernut(kop, t0 + 9 * SUTKI), 'самопроверка: вечная копия — красное'); }
console.log(`хозяева экранов: проверок ${vsego}, плохо ${plohih}`); process.exit(plohih ? 1 : 0);
