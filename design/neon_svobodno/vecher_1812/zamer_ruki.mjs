// Решает ли закон вечера рука игрока: «знающая» рука нарочно играет законом против обычной руки (adapt) при том же законе на обоих.
// node zamer_ruki.mjs <kleshchi|poroh|volosok|shram|final|promah> [N=150] [0|1 — закон включён] → строка JSON: доля побед знающей руки.
// Мера — разница доли побед при включённом и выключенном законе: выключенный показывает, чего стоит сама привычка без закона. «Месть» не меряем: камень и так ставит палец.
import { play, cfg, STRAT } from '../duel/strat.mjs'; import { SIM } from '../duel/duel.mjs';
const [z, N = 150, vkl = 1] = process.argv.slice(2), hy = Math.hypot;
const k = (P, d) => Math.ceil(Math.floor(d.n) * P.posyl.dolya), vidit = (S, P, d, c) => SIM.vidno(S, P, d, c);
const mozhet = (S, P, moi, ready, c, min = 3) => moi.filter(d => d !== c && ready(S, P, d) && k(P, d) >= min && vidit(S, P, d, c)).sort((a, b) => hy(a.x - c.x, a.y - c.y) - hy(b.x - c.x, b.y - c.y));
const RUKA = {
  // два залпа с разных сторон в одну цель: дальняя планета бьёт раньше, ближняя ждёт и бьёт так, чтобы долететь вместе
  kleshchi: (S, P, kto, moi, ready) => { const v = P.voin.skorost, W = S.zhdu || (S.zhdu = {}), q = W[kto]; if (q) { if (S.t < q.at) return null; W[kto] = null; if (q.b.vlad === kto && q.c.vlad !== kto && ready(S, P, q.b)) return [[q.b, q.c, 'z']]; }
    let best = null; for (const c of S.doma) { if (c.vlad === kto) continue; const L = mozhet(S, P, moi, ready, c);
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const b = L[i], a = L[j], la = hy(a.x - c.x, a.y - c.y), lb = hy(b.x - c.x, b.y - c.y), cs = ((a.x - c.x) * (b.x - c.x) + (a.y - c.y) * (b.y - c.y)) / la / lb;
        if (cs > 0.5 || (la - lb) / v > 1.5) continue; const val = (k(P, a) + k(P, b)) * (1 + (0.77 - cs) / 1.77) / (c.n * (c.tip === 'hq' ? P.doma.hq.bronya : 1) + 2); if (val > 1.2 && (!best || val > best.val)) best = { val, a, b, c, dt: (la - lb) / v }; } }
    if (!best) return null; if (best.dt < 0.25) return [[best.a, best.c, 'z'], [best.b, best.c, 'z']]; W[kto] = { b: best.b, c: best.c, at: S.t + best.dt }; return [[best.a, best.c, 'z']]; },
  // взять планету с порохом с той стороны, откуда порох вылетит в чужую планету
  poroh: (S, P, kto, moi, ready) => { const min = P.svob.poroh.min || 3; for (const c of S.doma) { if (c.vlad === kto || c.tip === 'hq' || !c.por || c.por[0] + c.por[1] + c.por[2] < min) continue; const za = d => { const l = hy(c.x - d.x, c.y - d.y), ux = (c.x - d.x) / l, uy = (c.y - d.y) / l; return S.doma.some(e => e !== c && e.vlad !== kto && (e.x - c.x) * ux + (e.y - c.y) * uy > 0.5 && Math.abs((e.x - c.x) * uy - (e.y - c.y) * ux) < 0.6); }, L = mozhet(S, P, moi, ready, c).filter(za), h = []; let s = 0; for (const d of L) { h.push([d, c, 'z']); s += k(P, d); if (s > c.n + 1) return h; } } return null; },
  // своё Ядро на волоске — все в него; чужое — все в него
  volosok: (S, P, kto, moi, ready) => { const c = S.doma.find(d => d.vol); if (!c) return null; const L = mozhet(S, P, moi, ready, c, 1); return L.length ? L.map(d => [d, c, 'z']) : null; },
  // отбить планету сквозь свой щит
  shram: (S, P, kto, moi, ready) => { for (const q of S.kamni || []) { if (q.shram !== kto) continue; const c = S.doma.filter(d => d.vlad && d.vlad !== kto).sort((a, b) => hy(a.x - q.cx, a.y - q.cy) - hy(b.x - q.cx, b.y - q.cy))[0]; if (!c) continue; const L = mozhet(S, P, moi, ready, c), s = L.reduce((a, d) => a + k(P, d), 0); if (s > c.n + 1) return L.map(d => [d, c, 'z']); } return null; },
  // броня растаяла — бить самим Ядром
  final: (S, P, kto, moi, ready) => { const h = moi.find(d => d.tip === 'hq'); if (!h || SIM.bronya(S, P, h) > 0.95 * P.doma.hq.bronya || !ready(S, P, h) || k(P, h) < 5) return null; const c = S.doma.filter(d => d.vlad && d.vlad !== kto && vidit(S, P, h, d)).sort((a, b) => a.n - b.n)[0]; return c ? [[h, c, 'z']] : null; },
  // нарочно промахнуться в край поля полной планетой, чтобы зарядить её
  promah: (S, P, kto, moi, ready) => { const d = moi.find(d => ready(S, P, d) && !d.zp && k(P, d) >= 8 && S.t - (d.namer || -99) > 6); if (!d) return null; d.namer = S.t; SIM.poslat(S, P, d.id, -1, false, { x: d.x + (d.x < 0 ? -9 : 9), y: d.y, cel: -1, rb: P.svob.fokus.igla }); return null; },
};
if (!RUKA[z]) throw new Error('нет руки для закона ' + z);
STRAT.znaet = { rb: 'adapt', kor: true, custom: RUKA[z] };
const S0 = 9000 + (+process.env.SEED0 || 0), P = () => cfg(Q => { if (+vkl) Q.svob[z].vkl = true; }); let w = 0, n = 0, hod = 0;
for (let i = 0; i < +N; i++) for (const sw of [0, 1]) { const r = sw ? play(S0 + i, 'adapt', 'znaet', P()) : play(S0 + i, 'znaet', 'adapt', P()); n++; if (r.itog === (sw ? 2 : 1)) w++; hod += r.stats[sw ? 2 : 1].z || 0; }
console.log(JSON.stringify({ z, zakon: +vkl, n, pobed_znayuschej: +(100 * w / n).toFixed(1), hodov_zakonom: +(hod / n).toFixed(1) }));
