// Турнир законов поля 23.12. Пять черновых правил первого круга — chernovik_pyati.js; здесь остались финалисты.
// node turnir.mjs <закон|net> <znaet|adapt> [N=100] [json чисел]. Обе стороны под одним законом, рука 1 против обычной, поровну с каждой стороны.
import { play, cfg, STRAT } from '../duel/strat.mjs'; import { SIM } from '../duel/duel.mjs';
const [z, ruka = 'adapt', N = 100, ch = '{}', privychka = z] = process.argv.slice(2), hy = Math.hypot;
const k = (P, d) => Math.ceil(Math.floor(d.n) * P.posyl.dolya), V = 3.36, br = (P, c) => c.tip === 'hq' ? 2 : 1;
const mozhet = (S, P, moi, ready, c, min = 2) => moi.filter(d => d !== c && ready(S, P, d) && k(P, d) >= min && SIM.vidno(S, P, d, c)).sort((a, b) => hy(a.x - c.x, a.y - c.y) - hy(b.x - c.x, b.y - c.y));
const nabor = (P, L, nado) => { const h = []; let s = 0; for (const d of L) { h.push(d); s += k(P, d); if (s >= nado) return h; } return null; };
const RUKA = {
  otbiv: (S, P, kto, moi, ready) => { for (const d of moi) { if (!ready(S, P, d) || k(P, d) < 2) continue; let m = 0, bl = 9; for (const w of S.voiny) if (w.vlad !== kto && w.v === d.id) { m++; bl = Math.min(bl, (hy(w.x - d.x, w.y - d.y) - 0.74) / V); } if (m < 4 || bl > 0.1) continue;
      const c = S.doma.filter(q => q.vlad === 3 - kto && SIM.vidno(S, P, d, q)).sort((a, b) => a.n * br(P, a) - b.n * br(P, b))[0]; if (!c) continue; S.schet_z = S.schet_z || [0, 0, 0]; S.schet_z[kto]++; SIM.poslat(S, P, d.id, -1, false, { x: c.x, y: c.y, cel: -1, rb: Math.min(0.1, 0.6 / hy(c.x - d.x, c.y - d.y)) }); } return null; }, // рука ждёт с прицелом и отпускает в миг удара
};
const P = () => cfg(Q => { if (z !== 'net') Object.assign(Q.svob[z], JSON.parse(ch), { vkl: true }); });
if (ruka === 'znaet') STRAT.znaet = { rb: 'adapt', kor: true, custom: RUKA[privychka] };
// «не замечает двойника»: не стреляет с дальнего конца пары и не бьёт в чужую пару через ближний конец
STRAT.slep = { rb: 'adapt', kor: true, only: true, custom: (S, P, kto, moi, ready, UM) => { const nizh = kto === 1 ? -1 : 1, h = UM.hod(S, P, kto, 8, false, false, false); if (!h) return null; if (h.c.dv != null && h.c.vlad === 3 - kto && h.c.y * nizh > 0) return null; const I = h.ist.filter(d => !(d.dv != null && d.y * nizh < 0)); return I.length ? I.map(d => [d, h.c, 'um']) : null; } };
STRAT.zryach = { rb: 'adapt', kor: true, only: true, custom: (S, P, kto, moi, ready, UM) => { const h = UM.hod(S, P, kto, 8, false, false, false); return h ? h.ist.map(d => [d, h.c, 'um']) : null; } };
const VRAG = process.env.VRAG || 'adapt';
let w = 0, n = 0, st1 = 0, nich = 0, hod = 0, sobyt = 0, sSob = 0, lead = 0, komb = 0; const dl = [];
for (let i = 0; i < +N; i++) for (const sw of [0, 1]) { const p = P(); let poz = 0, sm = 0, mn = [1, 1], ev = 0; p.__nabl = S => { for (const e of S.sob) if (e.tip === 'otbiv' && e.nov || e.tip === 'dvojnik') ev++; const a = SIM.sila(S, 1), b = SIM.sila(S, 2), q = a / (a + b || 1); if (S.t > 5) { mn[0] = Math.min(mn[0], q); mn[1] = Math.min(mn[1], 1 - q); const s = q > 0.55 ? 1 : q < 0.45 ? 2 : 0; if (s && s !== poz) { if (poz) sm++; poz = s; } } };
  const r = sw ? play(7000 + i, VRAG, ruka, p) : play(7000 + i, ruka, VRAG, p); n++; if (r.itog === (sw ? 2 : 1)) w++; if (r.itog === 1) st1++; if (!r.itog) nich++; else if (mn[r.itog - 1] < 0.35) komb++; hod += r.stats[sw ? 2 : 1].z || 0; sobyt += ev; if (ev) sSob++; lead += sm; dl.push(r.t); }
dl.sort((a, b) => a - b); const pr = x => +(100 * x / n).toFixed(1);
console.log(JSON.stringify({ z, ruka, privychka, ch, n, pobed: pr(w), storona1: pr(st1), nichih: pr(nich), dlina: +dl[n >> 1].toFixed(0), smen_lidera: +(lead / n).toFixed(2), kambek: pr(komb), partij_s_zakonom: pr(sSob), srabotalo: +(sobyt / n).toFixed(2), hodov: +(hod / n).toFixed(1) }));
