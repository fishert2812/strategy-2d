// Уровни блоков (тред «Спроектировать уровни блоков», 05.12): у каждого из 75 уровней и 5 стражей своё постоянное поле,
// закон-приправа и цель. Данные — urovni.json (собирает design/neon_urovni/sobrat.py), разбор — design/neon_urovni.md.
// Поле — список планет как у узлов-уроков: [x, y, тип, гарнизон, зеркально, хозяин]. Механику игры уровни не меняют: только поле, закон из тех, что есть, и цель.
export function uroven(U, blk) { // blk — состояние блока (blok.js): { blok, uroven, boss }
  if (!U || !U.bloki || !blk) return null;
  if (blk.boss) return U.strazhi && U.strazhi[blk.boss - 1] || null;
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
