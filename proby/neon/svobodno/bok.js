// Телефон на боку: поле боя остаётся на стекле, поворачиваются только числа и кнопки (АРИЗ design/na_boku_0101/ariz_na_boku.md).
// Сторона: 0 — стоя (и широкое окно компьютера), 1 — верх телефона ушёл влево, −1 — вправо. Чистые расчёты, без страницы.
export const storona = (W, H, ugol, K) => !K || H > K.vys_do || W < H * K.shire ? 0 : ugol === 270 || ugol === -90 ? -1 : 1;
// Размер клетки и середина экрана в клетках. o — отступы: { verh, niz, lev, prav } в точках экрана
export function vpisat(b, W, H, pole, o) {
  if (!b) { const U = Math.min(W / pole.shir, (H - o.verh - o.niz) / pole.vys); return { U, CX: 0, CY: (o.verh - o.niz) / 2 / U }; }
  const U = Math.min((H - o.verh - o.niz) / pole.shir, (W - o.lev - o.prav) / pole.vys); return { U, CX: b * (o.verh - o.niz) / 2 / U, CY: b * (o.lev - o.prav) / 2 / U };
}
// клетка от середины экрана → точка экрана и обратно
export const naEkran = (b, W, H, U, x, y) => b ? [W / 2 - b * y * U, H / 2 - b * x * U] : [W / 2 + x * U, H / 2 - y * U];
export const sEkrana = (b, W, H, U, px, py) => b ? [b * (H / 2 - py) / U, b * (W / 2 - px) / U] : [(px - W / 2) / U, (H / 2 - py) / U];
export const ugolKamery = b => -b * Math.PI / 2;
