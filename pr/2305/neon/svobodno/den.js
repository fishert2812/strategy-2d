// den.js — лучи дня и серия дней моей звезды (доска, строка 22; АРИЗ design/neon_dom/ariz_luchi_1812.md).
// Правило: первый бой суток даёт звезде новый луч; пропуск одного дня серию не рвёт («лёд»), два пропуска — серия с одного луча.
// K: { V → числа galaktika.json → dom.den, mem — память, klyuch, chas() → мс }. Силы в бою модуль не даёт, окон не открывает.
export function sozdat(GS, K) {
  const sut = (t, V) => Math.floor((t - new Date(t).getTimezoneOffset() * 60000 - V.granica_ch * 3600000) / 86400000); // сутки начинаются в granica_ch утра
  const chit = () => { try { const o = JSON.parse(K.mem.getItem(K.klyuch) || 'null') || {}; return { d: o.d | 0, n: o.n | 0, ros: !!o.ros, rt: +o.rt || 0, zh: Array.isArray(o.zh) ? o.zh : [] }; } catch (_) { return { d: 0, n: 0, ros: false, rt: 0, zh: [] }; } };
  const pisat = o => { try { K.mem.setItem(K.klyuch, JSON.stringify(o)); } catch (_) {} };
  const shag = (s, t, V) => { const d = sut(t, V), p = d - s.d; if (s.n && p <= 0) return false; const n = s.n && p <= 1 + V.propusk ? Math.min(V.max, s.n + 1) : 1; s.ros = n !== s.n || p > 1 + V.propusk; s.d = d; s.n = n; s.rt = 0; return true; };
  const vzyat = V => { const s = chit(); if (s.zh.length) { for (const t of s.zh) shag(s, t, V); s.zh = []; pisat(s); } return s; }; // бои, сыгранные до загрузки чисел (друг вошёл по ссылке сразу в дуэль), считаются здесь
  return {
    // конец боя: первый бой суток растит серию; возвращает true, если луч зажжён этим боем
    boj() { const V = K.V; if (!V) { const s = chit(); s.zh = s.zh.slice(-6).concat(K.chas()); pisat(s); return false; } const s = vzyat(V), u = shag(s, K.chas(), V); if (u) pisat(s); return u; },
    // что рисовать: n лучей; segodnya — бой сегодня был; led — вчера пропущен; novyj 0…1 — рост последнего луча (vizhu: дом на экране, рост идёт с первого показа)
    sost(vizhu) { const V = K.V; if (!V) return null; const s = vzyat(V), t = K.chas(), p = sut(t, V) - s.d; if (!s.n || p > 1 + V.propusk) return { n: 0, segodnya: false, led: false, novyj: 1 };
      if (vizhu && p === 0 && s.ros && !s.rt) { s.rt = t; pisat(s); }
      return { n: s.n, segodnya: p === 0, led: p > 1, novyj: p === 0 && s.ros ? (s.rt ? Math.min(1, (t - s.rt) / V.rost_ms) : 0) : 1 }; },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['679473c'] = 1;
