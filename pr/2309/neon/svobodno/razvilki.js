// Развилки похода «Неона»: чистая логика без рисования (карта узлов удалена, Роман 12.12: «Так старую карту из кода вообще уберите»).
// В секторах со второго по пятый нить после входа расходится на свою и дикую и сходится у стража; узел дикой нити — id > 100.
export const dikId = (Sk, st) => { const po = Sk.po, n = Math.floor((st - 1) / po) + 1, m = (st - 1) % po + 1, s = Sk.spisok[n - 1]; return s && s.dikaya && m >= 2 && m <= po - 1 ? 100 + 10 * n + m : 0; };
export const dikSt = (Sk, id) => id > 100 ? (Math.floor((id - 100) / 10) - 1) * Sk.po + (id % 10) : id; // ступень (сила соперника) узла
export const dikZakon = (Sk, id) => id > 100 ? (Sk.spisok[Math.floor((id - 100) / 10) - 1].dikaya || {}).zakon || null : null;
// Узлы, где сейчас твой бой: на развилке до выбора — оба первых узла нитей; vetki: { сектор: 'd' (дикая) | 's' (своя) }.
export function tekushchie(Sk, st, vetki) { const d = dikId(Sk, st); if (!d) return [st]; const n = Math.floor((st - 1) / Sk.po) + 1, v = vetki[n];
  return v === 'd' ? [d] : v === 's' || (st - 1) % Sk.po + 1 > 2 ? [st] : [st, d]; }
export const igrayemDik = (Sk, st, vetki) => { const t = tekushchie(Sk, st, vetki); return t.length === 1 && t[0] > 100 ? t[0] : 0; };
// Открыт ли спящий узел для переигровки: сектор уже пройден (босс позади).
export const otkryt = (Sk, id, rekord) => { const st = dikSt(Sk, id); return rekord > Math.ceil(st / Sk.po) * Sk.po; };
;(globalThis.__sb || (globalThis.__sb = {}))['5f805c9'] = 1;
