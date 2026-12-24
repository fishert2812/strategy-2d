// Журнал партии режима: тот же вид, что у похода (../logi.js, f = 1), поэтому его читает ../../logi_razbor.mjs. Уходит нам письмом партии, если режим открыт из игры (window.__posylka).
// hody — [секунда, цвет, планета, куда (−1: прямая), искр, сколько планет бросило]; sily — раз в секунду [t, искры 1, 2, планет 1, 2]; sob — захваты, приросты, обрывы. Правил не трогает, только читает.
const okr = (x, n = 1) => Math.round(x * 10 ** n) / 10 ** n, SCHET = ['udar', 'mimo', 'svoj', 'gorst', 'stena', 'kus', 'plod', 'shchit'], HODOV = 500, SOB = 400, RUKI = 250;
export function sozdat(k, imya, S, z) {
  const sily = () => { const r = [0, 0, 0, 0, 0]; for (const d of S.pl) if (d.vlad) { r[d.vlad] += Math.floor(d.n); r[d.vlad + 2]++; } for (const w of S.iskry || []) r[w.vlad]++; return r.slice(1); };
  let t0 = null, sl = 0, kas = 0, L = { f: 1, meta: { ur: 'игра ' + imya, rezhim: k, sila: okr(z.sila, 2), partij: z.partij }, pole: S.pl.map(d => [d.id, okr(d.x, 2), okr(d.y, 2), d.tip, d.vlad, Math.floor(d.n), -1]), hody: [], sily: [[0, ...sily()]], snimki: [], sob: [], ruka: [], schet: {}, obrezano: 0 }, seichas = 0;
  const hod = (vlad, id, iskr, planet, kuda = -1) => { if (!L) return; if (L.hody.length < HODOV) L.hody.push([okr(seichas), vlad, id, kuda, iskr, planet]); else L.obrezano++; };
  // Рука: [секунда, что вышло, искр ушло, почему не ушло, планеты жеста, цель, путь пальца [x, y, мс от касания] не больше 8 точек]. По этой строке жест можно повторить.
  const zhest = (chto, ushlo, pochemu, q, cel) => { if (!L) return; if (L.ruka.length >= RUKI) { L.obrezano++; return; } const h = q ? q.h : [], sh = Math.max(1, (h.length - 1) / 7), put = []; for (let i = 0; i < h.length; i += sh) { const e = h[Math.round(i)]; put.push([okr(e.x, 2), okr(e.y, 2), Math.round(e.t - q.t0)]); } L.ruka.push([okr(seichas), chto, ushlo, pochemu, q ? q.ist.map(d => d.id) : [], cel ? cel.id ?? -1 : -1, put]); };
  return { kasanie: () => { kas++; }, hod, zhest,
    kadr(T) { if (!L) return; t0 ??= T; seichas = T - t0; if (seichas >= sl + 1) { sl = Math.floor(seichas); L.sily.push([okr(seichas), ...sily()]); }
      for (const e of S.sob || []) { if (e.tip === 'zalp') { hod(e.vlad, e.id, e.k, e.put ? e.put.length : 1); continue; } if (SCHET.includes(e.tip)) { const q = e.tip + '.' + (e.vlad || 0); L.schet[q] = (L.schet[q] || 0) + 1; continue; }
        if (L.sob.length < SOB) L.sob.push([okr(seichas), e.tip, e.id ?? -1, e.vlad || e.kto || 0, ...(e.byl != null || e.k != null ? [{ ...(e.byl != null ? { byl: e.byl } : {}), ...(e.k != null ? { k: e.k } : {}) }] : [])]); else L.obrezano++; } },
    konec(itog, brosil = false) { if (!L) return null; const log = L; L = null; log.sily.push([okr(seichas), ...sily()]); log.itog = { itog, brosil, dlit: okr(seichas), kasaniy: kas };
      try { const P = window.__posylka; if (P && P.partiya) P.partiya({ ur: log.meta.ur, itog, dlit: Math.round(seichas), kasaniy: kas, zakon: '', brosil, log }, null); } catch (e) { console.warn('журнал режима', e); } return log; } }; }
;(globalThis.__sb || (globalThis.__sb = {}))['ebfae5e'] = 1;
