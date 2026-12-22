// Сторож места подписи (mesto.js, круг 6): подпись «» Турбо» встаёт ближе к своей планете, чем к любой другой.
// Кадр критика-новичка 390/03_1.1_start: урок 1.1, подпись Турбо стояла у Фермы +3. node proby/neon/svobodno/test_svob_mesto.mjs
import { mesto, opora, blizheSvoej, STORONY } from './mesto.js';
let osh = 0; const nado = (da, t) => { if (!da) { osh++; console.log('ОШИБКА:', t); } };
const R = 34, pl = [[195, 692, 45], [195, 206, 45], [91, 588, R], [303, 536, R], [156, 475, R]];
const ekr = (svoj, extra = {}) => ({ w: 180, h: 22, px: pl[svoj][0], py: pl[svoj][1], r: pl[svoj][2] + 6, W: 390, H: 844, planety: pl.map(([x, y, r], i) => ({ x, y, r, svoya: i === svoj })), ...extra });
// 1. урок 1.1: Турбо (5) справа у края; над ним занято другой подписью, под ним палец — всё равно не у Фермы
for (const extra of [{}, { zanyato: [[200, 470, 190, 30]] }, { zanyato: [[200, 470, 190, 30]], palec: [250, 540, 390, 700] }, { zanyato: [[200, 470, 190, 30], [200, 560, 190, 40]] }]) {
  const o = ekr(3, extra), m = mesto(o); nado(blizheSvoej(m.l, m.t, o.w, o.h, o.px, o.py, o.planety), 'Турбо подписан ближе к чужой планете: ' + JSON.stringify([m, extra]));
}
// 2. случайные поля: если хоть одна сторона даёт «ближе к своей», выбранная — тоже
let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
for (let n = 0; n < 400; n++) {
  const P = Array.from({ length: 3 + Math.floor(rnd() * 6) }, () => [20 + rnd() * 350, 80 + rnd() * 740, 20 + rnd() * 25]), i = Math.floor(rnd() * P.length);
  const o = { w: 60 + rnd() * 140, h: 22, px: P[i][0], py: P[i][1], r: P[i][2] + 6, W: 390, H: 844, planety: P.map(([x, y, r], k) => ({ x, y, r, svoya: k === i })), zanyato: rnd() < 0.5 ? [[P[i][0] - 100, P[i][1] - 80, 200, 50]] : [] };
  const mozhno = STORONY.some(([ax, ay]) => [1, 0.6].some(k => { let l = o.px + ax * o.r * k - o.w / 2 + ax * o.w / 2, t = o.py + ay * o.r * k - o.h / 2 + ay * o.h / 2; l = Math.max(4, Math.min(o.W - 4 - o.w, l)); t = Math.max(60, Math.min(o.H - 4 - o.h, t)); return blizheSvoej(l, t, o.w, o.h, o.px, o.py, o.planety); }));
  const m = mesto(o); if (mozhno) nado(blizheSvoej(m.l, m.t, o.w, o.h, o.px, o.py, o.planety), 'поле ' + n + ': подпись ближе к чужой, хотя место было');
}
// 3. самопроверка: при штрафе 40 (как было) кадр критика воспроизводится — сторож обязан это видеть
{ const o = ekr(3, { zanyato: [[200, 470, 190, 30]] }); const st = (l, t) => blizheSvoej(l, t, o.w, o.h, o.px, o.py, o.planety); nado(!st(303 - 40 - 180, 536 - 11), 'самопроверка: место слева от Турбо должно быть ближе к Ферме'); }
// 4. прыжок цифры урона: в любом месте и при любой ширине число в прыжке целиком на экране, вдали от края растёт из середины
const J = JSON.parse((await import('node:fs')).readFileSync(new URL('./neon.json', import.meta.url), 'utf8')), sk = J.svob.otklik.popal.skok; nado(sk > 1, 'svob.otklik.popal.skok: ' + sk);
const kraj = (l, w, W, o) => [l - (sk - 1) * w * o, l + w + (sk - 1) * w * (1 - o)]; let srez = 0;
for (const W of [375, 390, 430]) for (const w of [30, 45, 70, 110]) for (let l = 4; l <= W - 4 - w; l++) {
  const [a, b] = kraj(l, w, W, opora(l, w, W, sk)); nado(a >= 0 && b <= W, `прыжок за край: W ${W}, w ${w}, l ${l} → ${a.toFixed(1)}…${b.toFixed(1)}`);
  const [c, d] = kraj(l, w, W, 0.5); if (c < 0 || d > W) srez++; }
nado(opora(150, 45, 390, sk) === 0.5, 'вдали от края число растёт из середины'); nado(srez > 0, 'самопроверка: рост из середины обязан срезаться у края');
console.log(osh ? `test_svob_mesto: ${osh} ошибок` : 'test_svob_mesto: ок — подпись у своей планеты'); process.exit(osh ? 1 : 0);
