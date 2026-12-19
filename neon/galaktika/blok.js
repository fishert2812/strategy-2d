// Блок из 5–8 уровней (Роман 05.12 11:23, 11.12): сектор = 3 блока + уровень босса; 15 блоков и 5 боссов. Разбор — design/neon_opisanie_igry.md, раздел 4.
// Состояние в телефоне neon_blok: { blok: 1..15, uroven: 0..n-1 (n = urovnej(blok)), proigr: поражений на этом уровне, vBloke: поражений в блоке, boss: сектор 1..5 или 0, faza: 0 — первое поле стража, 1 — второе (страж отступил; старые сохранения без faza — это 0) }.
// Уровни 1–3 блока играют соперника нечётного узла сектора, 4–5 — чётного; босс — шестой узел. Так 30 узлов карты зажигаются по ходу блоков.
export const BLOKOV = 15, UROVNEJ = 5; // UROVNEJ — мест на кривой силы блока (0..4): первое, середина, последнее с целью
// В блоке от 5 до 8 уровней (Роман 11.12: «внутри от 5 до 8 звезд»): число — galaktika.json → urovnej, main.js отдаёт его в zadatUrovni.
// Уровень i из n стоит на месте кривой slotIz(i, n): первый — на 0, последний — на 4 (финал с целью), средние — ровно между ними.
export const urovnejIz = (T, b) => T && T[b - 1] >= UROVNEJ && T[b - 1] <= 8 ? T[b - 1] : UROVNEJ;
export const slotIz = (i, n) => n <= UROVNEJ ? i : Math.round(i * (UROVNEJ - 1) / (n - 1));
let TAB = null; export const zadatUrovni = T => { TAB = Array.isArray(T) ? T : null; };
export const urovnej = b => urovnejIz(TAB, b), vsegoUrovnej = () => { let s = 0; for (let b = 1; b <= BLOKOV; b++) s += urovnej(b); return s; };
export const slot = s => s.boss ? 0 : slotIz(s.uroven, urovnej(s.blok));
export const sektorBloka = b => Math.ceil(b / 3);
export function uzel(s) { if (s.boss) return 6 * s.boss; const q = sektorBloka(s.blok), i = (s.blok - 1) % 3 + 1; return i === 3 ? 6 * (q - 1) + 5 : 6 * (q - 1) + 2 * i - (slot(s) < 3 ? 1 : 0); } // 3-й блок весь на пятом узле: шестой — узел стража, на нём только страж
export function izStupeni(st) { // прежний прогресс по узлам → блок: узел 6, 12… — босс сектора, остальные — начало своего блока
  if (st > 30) return { blok: BLOKOV + 1, uroven: 0, proigr: 0, vBloke: 0, boss: 0 };
  const q = Math.ceil(st / 6), m = (st - 1) % 6 + 1;
  return m === 6 ? { blok: 3 * q + 1, uroven: 0, proigr: 0, vBloke: 0, boss: q } : { blok: 3 * (q - 1) + Math.ceil(m / 2), uroven: 0, proigr: 0, vBloke: 0, boss: 0 };
}
export const konec = s => !s.boss && s.blok > BLOKOV; // поход пройден: дальше сеть растёт по-старому
// После партии. chto: 'uroven' — следующий уровень; 'uzel' — зажжён первый узел блока (после 3-го уровня); 'blok' — блок зажжён;
// 'faza' — страж побит на первом поле и отступил на второе (звезда не рождается); 'boss' — босс побеждён на втором поле; 'povtor' — проиграл, играешь этот уровень снова (назад по карте не падаешь).
export function posle(s, pobeda) {
  const n = { ...s };
  if (!pobeda) { n.proigr++; n.vBloke++; return { sost: n, chto: 'povtor' }; }
  n.proigr = 0;
  if (s.boss && !s.faza) { n.faza = 1; return { sost: n, chto: 'faza' }; } // поражение на втором поле оставляет faza: 1 — назад на первое не возвращаем
  if (s.boss) { n.boss = 0; n.faza = 0; return { sost: n, chto: 'boss' }; }
  n.uroven++;
  if (n.uroven < urovnej(s.blok)) return { sost: n, chto: slot(n) >= 3 && slot(s) < 3 ? 'uzel' : 'uroven' };
  n.uroven = 0; n.vBloke = 0; if (s.blok % 3 === 0) n.boss = sektorBloka(s.blok); n.blok++;
  return { sost: n, chto: 'blok', bezPoter: s.vBloke === 0 };
}
// Семя поля уровня: повтор уровня и перезагрузка дают то же поле (Роман 05.12: «в блоке меняются карты»). Авторские поля уровней подставляются поверх (тред уровней).
export const semya = s => (s.boss ? 7919 * (1000 + s.boss + 100 * (s.faza || 0)) : 7919 * (10 * s.blok + s.uroven) + 104729) % 1e9;
export const stupen = s => konec(s) ? 31 : uzel(s); // узел карты, на котором идёт бой
export const tochki = s => s.boss ? '' : '●'.repeat(s.uroven) + '○'.repeat(urovnej(s.blok) - s.uroven); // полоска уровней на поле
// Для карты (тред меню): 20 остановок по порядку — блоки и боссы, что зажжено и где ты сейчас.
const mesto = s => konec(s) ? 99 : s.boss ? 4 * s.boss - 1 : 4 * (sektorBloka(s.blok) - 1) + (s.blok - 1) % 3; // номер остановки по порядку 0..19
export function kartaBlokov(s) {
  const out = [], tek = mesto(s);
  for (let q = 1; q <= 5; q++) {
    for (let i = 1; i <= 3; i++) { const m = 4 * (q - 1) + i - 1; out.push({ blok: 3 * (q - 1) + i, sektor: q, zazhzhen: m < tek, tut: m === tek }); }
    out.push({ boss: q, sektor: q, zazhzhen: 4 * q - 1 < tek, tut: 4 * q - 1 === tek });
  }
  return out;
}
