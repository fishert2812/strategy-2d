// Черновик турнира законов поля (23.12): пять правил за одним входом. Числа — D.svob.zakony_polya.
const Z = D => { const q = D.svob && D.svob.zakony_polya; return q && q.vkl ? q : null; };
const hy = Math.hypot;
export function start(S, D) { const z = Z(D), T = z && z.dvojnik; if (!T || !T.vkl) return; let k = 0;
  for (let i = S.doma.length - 1; i > 0 && k < T.par; i--) { const a = S.doma[i]; if (a.tip === 'hq' || a.dv != null) continue; const b = S.doma.find(d => d !== a && Math.abs(d.x + a.x) < 1e-6 && Math.abs(d.y + a.y) < 1e-6); if (!b) continue; a.dv = b.id; b.dv = a.id; a.dn = b.dn = a.n; k++; } }
export function posle(S, D) { const z = Z(D); if (!z) return;
  for (let i = 0, n = S.sob.length; i < n; i++) { const e = S.sob[i]; if (e.zpv || e.tip !== 'zahvat') continue; e.zpv = 1; const c = S.doma[e.dom];
    if (z.perehvat && z.perehvat.vkl && e.byl) { let m = 0; for (const w of S.voiny) if (!w.ubit && w.izId === e.dom && w.vlad === e.byl) { w.vlad = e.vlad; w.kor = -1; w.cel = w.v; m++; } if (m) S.sob.push({ tip: 'zp', z: 'perehvat', dom: e.dom, vlad: e.vlad, n: m }); }
    if (z.pamyat && z.pamyat.vkl && e.byl) c.pam = { kto: e.byl, do: S.t + z.pamyat.s };
    if (z.zamknulo && z.zamknulo.vkl && !e.zam && c.tip !== 'hq') for (const q of mezhdu(S, D, c, e.vlad)) { const byl = q.vlad; q.vlad = e.vlad; q.ochered = []; q.plan = null; q.zas = null; q.kor = null; q.prosh = null; S.sob.push({ tip: 'zp', z: 'zamknulo', dom: q.id, vlad: e.vlad, n: Math.round(q.n), byl }); } }
  if (z.dvojnik && z.dvojnik.vkl) for (const a of S.doma) { if (a.dv == null || a.dv < a.id) continue; const b = S.doma[a.dv], v = a.dvl ?? a.vlad;
    if (a.vlad !== v || b.vlad !== v) { const k = a.vlad !== v ? a : b, o = k === a ? b : a; o.vlad = k.vlad; o.n = k.n; o.ochered = []; o.plan = null; o.zas = null; a.dn = b.dn = k.n; if (v) S.sob.push({ tip: 'zp', z: 'dvojnik', dom: o.id, vlad: k.vlad, n: 1 }); }
    else { const n = Math.max(0, a.dn + (a.n - a.dn) + (b.n - a.dn)); a.n = b.n = a.dn = b.dn = n; } a.dvl = a.vlad; } }
// чужие планеты (не Ядра) между c и другой планетой той же стороны
export function mezhdu(S, D, c, vlad) { const G = D.svob.zakony_polya.zamknulo, o = new Set(); for (const p of S.doma) { if (p === c || p.vlad !== vlad) continue; const dx = p.x - c.x, dy = p.y - c.y, L = hy(dx, dy); if (L > G.dal) continue;
    for (const q of S.doma) { if ((q.vlad === vlad || !q.vlad && !G.nichi) || q.tip === 'hq' || o.has(q)) continue; const s = ((q.x - c.x) * dx + (q.y - c.y) * dy) / L; if (s <= 0.3 || s >= L - 0.3) continue; if (Math.abs((q.x - c.x) * dy - (q.y - c.y) * dx) / L <= G.shir) o.add(q); } } return o; }
export function vystrel(S, D, d, x, y) { const z = Z(D); if (!z || !z.otbiv || !z.otbiv.vkl) return; const L = hy(x - d.x, y - d.y) || 1; d.otb = { t: S.t, ux: (x - d.x) / L, uy: (y - d.y) / L, vl: d.vlad }; }
export function udar(S, D, w, c) { const z = Z(D); if (!z) return false; const O = z.otbiv;
  if (O && O.vkl && w.sv && c.vlad && w.vlad !== c.vlad && c.otb && c.otb.vl === c.vlad && S.t - c.otb.t <= O.okno_s) { const f = (S.r() * 2 - 1) * O.veer, ux = c.otb.ux - c.otb.uy * f, uy = c.otb.uy + c.otb.ux * f; S.voiny.push({ id: S.sled++, vlad: c.vlad, x: c.x, y: c.y, v: -1, bok: 0, iz: c.tip, sv: true, ux, uy, izId: c.id, cel: -1, vysh: false, vet: 0, usil: O.ves || 1, zp: 1, sk: w.sk * O.skor }); S.sob.push({ tip: 'zp', z: 'otbiv', dom: c.id, vlad: c.vlad, n: 1 }); return true; }
  return false; }
export function ves(S, D, w, c) { const z = Z(D); return z && z.pamyat && z.pamyat.vkl && c.pam && c.pam.kto === w.vlad && S.t < c.pam.do ? z.pamyat.ves : 1; }
