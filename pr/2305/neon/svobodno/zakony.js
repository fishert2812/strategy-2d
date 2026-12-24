// Шляпа законов «Неона»: на партию из шляпы вынимается один закон стола. Числа — neon.json (zakony и раздел с именем закона).
// 👍 Романа — вес ves_palec, без отметки — 1, 👎 или снятая галочка — закон не выпадает. Каждая bez_zakona_kazhdaya-я партия обычная.
export function shlyapa(spisok, galki, golosa, nomer, Z, r) {
  if (Z.bez_zakona_kazhdaya && nomer % Z.bez_zakona_kazhdaya === 0) return null;
  const k = spisok.filter(o => o.zakon && galki[o.k] && !(golosa[o.k] < 0)).map(o => ({ k: o.k, ves: golosa[o.k] > 0 ? Z.ves_palec : 1 }));
  let x = r() * k.reduce((s, q) => s + q.ves, 0); for (const q of k) { x -= q.ves; if (x < 0) return q.k; } return null;
}
export const razgon = (R, t) => Math.min(R.max, Math.pow(R.k, Math.floor(t / R.kazhdye_s))); // множитель времени партии
;(globalThis.__sb || (globalThis.__sb = {}))['3a1224b'] = 1;
