// Уровни блоков (тред «Спроектировать уровни блоков», 05.12): у каждого из 75 уровней и 5 стражей своё постоянное поле,
// закон-приправа и цель. Данные — urovni.json (собирает design/neon_urovni/sobrat.py), разбор — design/neon_urovni.md.
// Поле — список планет как у узлов-уроков: [x, y, тип, гарнизон, зеркально, хозяин]. Механику игры уровни не меняют: только поле, закон из тех, что есть, и цель.
export function uroven(U, blk) { // blk — состояние блока (blok.js): { blok, uroven, boss }
  if (!U || !U.bloki || !blk) return null;
  if (blk.boss) { const s = U.strazhi && U.strazhi[blk.boss - 1] || null; return s && blk.faza && s.doma2 ? { ...s, doma: s.doma2, norma_s: s.norma2_s || s.norma_s } : s; } // второе поле стража: он отступил, Ядро и закон те же
  const b = U.bloki[blk.blok - 1]; return b && b.urovni[blk.uroven] || null;
}
// Числа партии под уровень: поле, закон-приправа (dop) и цель.
// D — исходные числа (neon.json), P — числа партии после primenit. Погода сектора остаётся своей: её выбирает stol() в lestnica.js.
export function vUroven(P, D, U, u, blk) {
  if (!u) return P;
  if (u.doma) P.ur = { doma: u.doma, chervo: u.chervo || null }; else delete P.ur;
  for (const k of u.dop || []) if (k !== 'popkorn' && D[k] && !P[k]) P[k] = JSON.parse(JSON.stringify(D[k]));
  if ('cel' in u) { delete P.cel; const c = u.cel; if (c && P[c.tip]) { const { _, ...o } = P[c.tip]; P.cel = { ...o, ...c }; if (c.tip === 'uspej' && blk && U.uspej_myagche) P.cel.n = Math.max(U.uspej_myagche.min, c.n - Math.floor((blk.proigr || 0) / U.uspej_myagche.kazhdye)); } } // «Успей»: после каждых двух поражений подряд — на планету меньше
  return P;
}
// Имя и прикол уровня для экранов: «Блок 4 · Островки».
export const imya = (U, blk) => { const u = uroven(U, blk); return u ? { imya: u.imya, prikol: u.prikol } : null; };
// Звёзды уровня (design/neon_urovni.md, раздел 5, Роман 05.12: «оценки за каждый уровень а потом среднее выводить… 2,33 звезды»):
// ключ уровня «4.2» (страж — «с1»), норма третьей звезды — norma_s уровня; блок — среднее лучших звёзд пяти уровней, один знак.
export const klyuch = blk => blk.boss ? 'с' + blk.boss : blk.blok + '.' + (blk.uroven + 1);
export const normaZvezd = (Z, u) => u && u.norma_s ? { ...Z, norma_s: [u.norma_s] } : Z;
export const srednyaya = (zv, blok) => Math.round([1, 2, 3, 4, 5].reduce((s, j) => s + (zv[blok + '.' + j] || 0), 0) / 5 * 10) / 10;
