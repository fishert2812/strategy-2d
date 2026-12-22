// Своя оценка партии, ступень 1 «Качание» (галочка sv_ocenka, числа neon.json → svob.ocenka).
// АРИЗ: design/neon_svobodno/ocenka_2112/ariz_kachanie.md. Роман 21.12: «разбор как ставится рейтинг… понятно - точно логично - и предсказуемо».
// Гребень — самый большой перевес игрока в искрах. Яма — самый большой перевес соперника ПОСЛЕ того, как игрок вёл на porog искр.
// Яма без своего гребня не считается: её даёт форма уровня или игрок, который стоит нарочно (замер zamer/itog.md).
// Чистые функции: поле не читают, времени не знают. main.js даёт им время партии и искры сторон (logi.js → sily).
export const novaya = () => ({ greben: 0, grebenT: 0, yama: 0, yamaT: 0, grebenDo: 0 });

export function shag(o, K, t, moi, ego) {
  if (!K || t < K.ne_ranshe_s) return o;
  const d = moi - ego;
  if (d > o.greben) { o.greben = d; o.grebenT = t; }
  if (o.greben >= K.porog && -d > o.yama) { o.yama = -d; o.yamaT = t; o.grebenDo = o.greben; }
  return o;
}

// Ширина венца: 0 — нет, 1 — узкий, 2 — средний, 3 — широкий (границы K.venec по возрастанию).
export const shirina = (K, yama) => K.venec.filter(g => yama >= g).length;

// Итог партии. Победа из ямы — «venec». Поражение после гребня в длинной партии — «ugol». Иначе null.
export function itog(o, K, pobeda, dlit) {
  if (!K) return null;
  if (pobeda) return shirina(K, o.yama) ? { vid: 'venec', n: o.yama, shir: shirina(K, o.yama), greben: o.grebenDo } : null;
  return o.greben >= K.porog && dlit >= K.ugol_s ? { vid: 'ugol', n: o.greben } : null;
}

// Поля для журнала партии: по ним разбор сверяет оценку с ходом сил.
export const vZhurnal = o => ({ greben: o.greben, grebenT: +o.grebenT.toFixed(1), yama: o.yama, yamaT: +o.yamaT.toFixed(1) });
