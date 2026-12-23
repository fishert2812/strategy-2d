// Блок из 5 уровней (Роман 05.12 11:23): сектор = 3 блока + уровень босса; 15 блоков и 5 боссов. Разбор — design/neon_opisanie_igry.md, раздел 4.
// Состояние в телефоне neon_blok: { blok: 1..15, uroven: 0..4, proigr: поражений на этом уровне, vBloke: поражений в блоке, boss: сектор 1..5 или 0, faza: 0 — первое поле стража, 1 — второе (страж отступил; старые сохранения без faza — это 0) }.
// Уровни 1–3 блока играют соперника нечётного узла сектора, 4–5 — чётного; босс — шестой узел. Так 30 узлов карты зажигаются по ходу блоков.
export const BLOKOV = 15, UROVNEJ = 5;
export const sektorBloka = b => Math.ceil(b / 3);
export function uzel(s) { if (s.boss) return 6 * s.boss; const q = sektorBloka(s.blok), i = (s.blok - 1) % 3 + 1; return i === 3 ? 6 * (q - 1) + 5 : 6 * (q - 1) + 2 * i - (s.uroven < 3 ? 1 : 0); } // 3-й блок весь на пятом узле: шестой — узел стража, на нём только страж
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
  if (!pobeda) { n.proigr++; n.vBloke++; if (n.podryad != null) n.podryad = 0; return { sost: n, chto: 'povtor' }; }
  n.proigr = 0; if (n.podryad != null) n.podryad++; // podryad — побед подряд в этом блоке (проба блока: нить теплеет); поле есть только у того, кому его завели (main.js), прежние состояния не меняются
  if (s.boss && !s.faza) { n.faza = 1; return { sost: n, chto: 'faza' }; } // поражение на втором поле оставляет faza: 1 — назад на первое не возвращаем
  if (s.boss) { n.boss = 0; n.faza = 0; if (n.podryad != null) n.podryad = 0; return { sost: n, chto: 'boss' }; }
  n.uroven++;
  if (n.uroven < UROVNEJ) return { sost: n, chto: n.uroven === 3 ? 'uzel' : 'uroven' };
  n.uroven = 0; n.vBloke = 0; if (s.blok % 3 === 0) n.boss = sektorBloka(s.blok); else if (n.podryad != null) n.podryad = 0; /* серия побед доходит до стража и гаснет после него */ n.blok++;
  return { sost: n, chto: 'blok', bezPoter: s.vBloke === 0 };
}
// Две вкладки (игрок 08, 11.12): место в походе одним числом, растёт по ходу похода — блок, его уровни, страж (поле 1, поле 2), следующий блок.
export const poryadok = s => s.boss ? 10 * s.blok - 5 + (s.faza ? 1 : 0) : 10 * s.blok + s.uroven;
// Итог партии, сведённый с тем, что уже лежит в телефоне: byl — место, с которого шла партия (память вкладки), sv — neon_blok сейчас.
// Место в телефоне ушло дальше — итог его не трогает (старая вкладка не откатывает); то же место — считаем от телефона (proigr не теряется); иначе как раньше.
export function svesti(byl, sv, pobeda) {
  const r = posle(byl, pobeda); if (!sv || typeof sv.blok !== 'number') return r;
  const a = poryadok(sv), b = poryadok(byl);
  return a > b ? { ...r, sost: { ...sv }, ushlo: true } : a === b ? posle(sv, pobeda) : r;
}
// Семя поля уровня: повтор уровня и перезагрузка дают то же поле (Роман 05.12: «в блоке меняются карты»). Авторские поля уровней подставляются поверх (тред уровней).
export const semya = s => (s.boss ? 7919 * (1000 + s.boss + 100 * (s.faza || 0)) : 7919 * (10 * s.blok + s.uroven) + 104729) % 1e9;
export const stupen = s => konec(s) ? 31 : uzel(s); // узел карты, на котором идёт бой
export const tochki = s => s.boss ? '' : '●'.repeat(s.uroven) + '○'.repeat(UROVNEJ - s.uroven); // полоска уровней на поле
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
;(globalThis.__sb || (globalThis.__sb = {}))['d2d0536'] = 1;
