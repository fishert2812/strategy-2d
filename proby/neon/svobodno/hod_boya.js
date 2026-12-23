// hod_boya.js — кто вёл бой вдвоём и где его переломили (АРИЗ design/neon_svobodno/duel_sport_2312/ariz_mig_dvoih.md). Без экрана и сети.
// Ход боя — строка из `dolej` цифр: 0 — поровну, 1 — вёл хозяин, 2 — вёл друг. Она едет в письме моста, нить боя красится ею (most_dvoih.js).
const raz = (S, k) => S.doma.reduce((a, d) => a + (d.vlad === k ? d.n : 0), 0) + (S.voiny || []).reduce((a, w) => a + (w.vlad === k && !w.ubit ? (w.usil || 1) : 0), 0);
export const godnyj = h => typeof h === 'string' && /^[012]{2,64}$/.test(h);
// Перелом: с какой доли строки победитель ведёт до конца, если перед этим вёл другой. −1 — победитель вёл всё время, перелома не было
export function perelom(h, kto) { let i = h.length; while (i > 0 && +h[i - 1] === kto) i--; let j = i - 1; while (j >= 0 && h[j] === '0') j--; return j >= 0 && +h[j] === 3 - kto && i < h.length ? i : -1; }
export function sozdat(K) { let L = []; // K: shag — раз в сколько тактов смотрим, porog — какой перевес считаем лидерством, dolej — длина строки
  return { nov: () => { L = []; },
    zapis(S, t) { if (t % K.shag) return; const a = raz(S, 1), b = raz(S, 2), v = (a - b) / Math.max(1, a + b), i = t / K.shag; L.length = Math.min(L.length, i); L[i] = Math.abs(v) < K.porog ? 0 : v > 0 ? 1 : 2; }, // пересчёт с прежнего такта переписывает своё
    stroka(kto) { const Q = []; let p = 0; for (let i = 0; i < L.length; i++) { if (L[i]) p = L[i]; Q.push(p); } if (Q.length < 2) return ''; // малый перевес держит прежнего лидера: нить не рябит
      const n = K.dolej, r = Array.from({ length: n }, (_, i) => Q[Math.round(i / (n - 1) * (Q.length - 1))]); r[n - 1] = kto; return r.join(''); } }; }
