// Режиссёр (tehdok.md 4.6, задание К4; Роман 10.12: «Продумайте аглроримт умный который усложняет уровни под тебя ! Создает интересные уровни!»).
// Перед партией уровня тихо выбирает вариант поля конструктора: мягкий, ровный или тугой — по последним партиям игрока. Игроку об этом ничего не показываем.
// Чистые функции без экрана и памяти: их зовут main.js (игра), progon_urovni.mjs (роботы) и test_rezhisser.mjs. Числа — neon.json → rezhisser.
export const VARIANTY = ['myagkij', 'rovnyj', 'tugoj'];
// Очки одной партии из истории: лёгкая победа, обычная, победа на грани, поражение.
export function ochki(R, z) { if (!z.pob) return R.ochki[3]; if (z.minDol == null) return R.ochki[1]; /* доля сил неизвестна (партия без «Мерки») — обычная победа */ if (z.minDol <= R.gran) return R.ochki[2]; return z.minDol >= R.legko_dol && (z.norma == null || z.t <= z.norma) ? R.ochki[0] : R.ochki[1]; }
export const summa = (R, ist) => (ist || []).slice(-R.n).reduce((s, z) => s + ochki(R, z), 0);
// Вариант поля на эту партию. R — числа; blk — место (neon_blok: proigr — поражений подряд на уровне); ist — история neon_rezhisser.ist;
// istochnik — 'pohod' | 'drug' | 'kometa' | 'pobej'; galki — { rezhisser, konstr }. Правила по старшинству: первое подходящее решает.
export function vybrat(R, blk, ist, istochnik, galki) {
  if (!R || !galki || !galki.rezhisser || !galki.konstr) return 'rovnyj'; // 1: без Режиссёра или без конструктора — ровный
  if (istochnik && istochnik !== 'pohod') return 'rovnyj'; // 2: вызов друга, комета, «Побей моё время» — у всех одно поле, иначе времена не сравнить
  const bezM = blk && R.bez_myagkogo && R.bez_myagkogo.includes(blk.blok + '.' + (blk.uroven + 1)); // 0: уровни, где мягкий вариант новичку труднее ровного (замер 14.12) — вместо мягкого ровный
  if (blk && (blk.proigr || 0) >= R.proigr_myagkij) return bezM ? 'rovnyj' : 'myagkij'; // 3: застрял на уровне — мягче
  const s = summa(R, ist); // 4: по очкам последних n партий
  return s >= R.tuzhe ? 'tugoj' : s <= R.myagche ? (bezM ? 'rovnyj' : 'myagkij') : 'rovnyj'; // 5: иначе ровный
}
// Запись после партии: новая история (последние 20). Без Режиссёра и вне похода история не пишется (правило 1).
export function zapisat(R, ist, z, istochnik, galki) { if (!R || !galki || !galki.rezhisser || !galki.konstr || (istochnik && istochnik !== 'pohod')) return ist || [];
  return [...(ist || []), { k: z.k, v: z.v, pob: z.pob ? 1 : 0, minDol: z.minDol == null ? null : +(+z.minDol || 0).toFixed(2), t: Math.round(z.t), ...(z.norma != null ? { norma: z.norma } : {}) }].slice(-(R.hranit || 20)); }
// Поправка трудности варианта — только для меры ПОСЛЕ партии (правила 6–9): победа на тугом поднимает меру сильнее, на мягком — слабее.
export const bVar = (R, v) => R && R.b_var && R.b_var[v] || 0;
