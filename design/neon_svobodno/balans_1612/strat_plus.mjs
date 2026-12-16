// Стратегии-измерители этого замера (не игра): дополняют design/neon_svobodno/duel/strat.mjs.
// rush в strat.mjs бьёт только в Ядро и только когда Ядро видно, иначе стоит: на 62 % полей он не даёт ни одного залпа. Здесь — нападающие, что ещё и растут.
import { STRAT } from '../duel/strat.mjs';
import { SIM } from '../duel/duel.mjs';
const pol = (P, d) => Math.ceil((Math.floor(d.n) - d.ochered.reduce((s, o) => s + o.ost, 0)) * P.posyl.dolya);
const hy = Math.hypot;
// rush2 — «спешащий»: всё, что видит Ядро соперника и может дать ≥ 4, бьёт в Ядро; остальное время играет как adapt (берёт ничьи, защищается).
STRAT.rush2 = { rb: 'adapt', kor: true, chit: false, custom: (S, P, kto, moi, ready) => { const h = S.doma.find(d => d.tip === 'hq' && d.vlad && d.vlad !== kto); if (!h) return null; const m = moi.filter(d => ready(S, P, d) && pol(P, d) >= 4 && SIM.vidno(S, P, d, h)).map(d => [d, h, 'rush']); return m.length ? m : null; } };
// napad — «нападает первым»: каждая готовая планета с ≥ 4 бьёт в ближнюю видимую планету соперника (Ядро тоже), пока её залп больше гарнизона цели с бронёй; нечего бить — как adapt.
STRAT.napad = { rb: 'adapt', kor: true, chit: false, custom: (S, P, kto, moi, ready) => { const out = [];
  for (const d of moi) { if (!ready(S, P, d)) continue; const k = pol(P, d); if (k < 4) continue; let best = null;
    for (const c of S.doma) { if (!c.vlad || c.vlad === kto) continue; const L = hy(c.x - d.x, c.y - d.y); if (k < c.n * SIM.bronya(S, P, c) * 0.6) continue; if (best && best.L <= L) continue; if (!SIM.vidno(S, P, d, c)) continue; best = { c, L }; }
    if (best) out.push([d, best.c, 'napad']); } return out.length ? out : null; } };
