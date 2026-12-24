// Путь похода без рисования: ключи звёзд-уровней, что уже пройдено, что родилось победой.
// Карта у игры одна — галактика (galaktika.js); этот модуль только считает. Раньше это была часть карты из звёзд (zvezdy.js, убрана: Роман 12.12 «старую карту из кода вообще уберите»).
export const klyuch = (blok, ur) => blok + '.' + (ur + 1);
export const klyuchStr = q => 'с' + q;
export const izKlyucha = k => k.includes('.') ? { blok: +k.split('.')[0], uroven: +k.split('.')[1] - 1, boss: 0 } : { blok: 3 * +k.slice(1) + 1, uroven: 0, boss: +k.slice(1) }; // ключ звезды → уровень блока или страж
// Порядок пути: 15 блоков по 5 уровней в 5 секторах, у каждого сектора страж. Без координат — места на экране знает галактика.
export function model(sektorov = 5) { const zv = [], str = []; for (let q = 1; q <= sektorov; q++) { for (let i = 0; i < 3; i++) { const b = (q - 1) * 3 + i + 1; for (let u = 0; u < 5; u++) zv.push({ k: klyuch(b, u), blok: b, ur: u, sek: q }); } str.push({ k: klyuchStr(q), sek: q }); } return { zv, str, po: k => zv.find(s => s.k === k) || str.find(s => s.k === k) }; }
export function sost(blk, zvezdy = {}, vsego = 15) {
  const gorit = {}; if (!blk) return { gorit, tek: null, strazhi: 0, konec: false };
  const konec = !blk.boss && blk.blok > vsego, strazhi = blk.boss ? blk.boss - 1 : Math.min(5, Math.floor((blk.blok - 1) / 3));
  for (let b = 1; b <= vsego; b++) for (let u = 0; u < 5; u++) if (b < blk.blok || (b === blk.blok && !blk.boss && u < blk.uroven)) gorit[klyuch(b, u)] = Math.max(1, Math.min(3, zvezdy[klyuch(b, u)] || 1));
  for (let q = 1; q <= strazhi; q++) gorit[klyuchStr(q)] = Math.max(1, Math.min(3, zvezdy[klyuchStr(q)] || 1));
  return { gorit, tek: konec ? null : blk.boss ? klyuchStr(blk.boss) : klyuch(blk.blok, blk.uroven), strazhi, konec };
}
// Сколько боёв осталось до конца похода, вместе со стражами; поход пройден — 0.
export const ostalos = blk => { if (!blk) return 0; const M = model(), S = sost(blk); return S.konec ? 0 : M.zv.length + M.str.length - Object.keys(S.gorit).length; };
// Какая звезда родилась этой победой: blk — состояние уже после победы, chto — ответ blok.js (uroven, uzel, blok, boss).
export const rodilas = (blk, chto) => chto === 'boss' ? klyuchStr((blk.blok - 1) / 3) : chto === 'blok' ? klyuch(blk.blok - 1, 4) : chto === 'uroven' || chto === 'uzel' ? klyuch(blk.blok, blk.uroven - 1) : null;
// Всего звёзд (плашка «★ N»): записи уровней и стражей; с blk — тот же счёт, что у галактики и итога блока: пройденное без записи даёт 1 ★.
export const vsegoZvezd = (zvezdy, blk) => { const z = { ...(zvezdy || {}) }; if (blk) { const g = sost(blk, z).gorit; for (const k in g) z[k] = Math.max(g[k], z[k] || 0); } return Object.entries(z).reduce((a, [k, v]) => a + (/^(\d+\.\d|с\d)$/.test(k) ? v : 0), 0); };
// Взятых боёв похода (бои и стражи): счёт «боёв N из 80». От числа ★ не зависит.
export const vzyato = (blk, zvezdy) => Object.keys(sost(blk, zvezdy || {}).gorit).filter(k => /^(\d+\.\d|с\d)$/.test(k)).length;
// Звёзд в блоке: тот же счёт, что у звезды блока в галактике и в строке итога «В блоке N из 15 ★». Пройденный уровень без записи звёзд — 1 ★ (победа), как в sost.
export const zvBloka = (blk, zvezdy, blok) => { const g = sost(blk, zvezdy || {}).gorit; let q = 0; for (let u = 0; u < 5; u++) q += g[klyuch(blok, u)] || 0; return q; };
;(globalThis.__sb || (globalThis.__sb = {}))['9a0f969'] = 1;
