// dom_svet_tkan.js — (тред «живой свет») из боёв в жгуты. Каждый бой приносит свой узел, малые узлы рядом и связи с тем, что уже есть.
// Старое не меняется: у каждого боя своё зерно, поэтому новая победа только добавляет свет.
import { sluchaj } from './dom_rozhd.js?b=9546ddf';
import { naZhgute } from './dom_svet_pole.js?b=9546ddf';
const TAU = Math.PI * 2;
export function sozdatTkan(G, K, zerno) {
  const uz = [], zh = [], est = new Set(), sdelano = { n: 0 };
  const dal = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), ugol = (a, b) => Math.atan2(b.y - a.y, b.x - a.x), raz = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const zhgut = (S, a, b, i1, i2, sh, yar, vol, vid, kr, p1, p2, t1, t2, r) => S.push(a.x, a.y, b.x, b.y, i1, i2, sh, yar, vol, r() * 900 + 5, vid, Array.isArray(kr) ? Math.floor(kr[0] * 99) + kr[1] * 0.97 : Math.floor(kr * 99), p1, p2, t1, t2);
  // Веер: распушённые волоски во все стороны от узла. Они и делают из точки живую клетку.
  const veer = (S, u, n, l0, l1, yar, kr, r) => { const f = r() * TAU; for (let i = 0; i < n; i++) { const a = f + (i + (r() - 0.5) * 0.9) / n * TAU, l = l0 + (l1 - l0) * Math.pow(r(), 1.6), q = { x: u.x + Math.cos(a) * l, y: u.y + Math.sin(a) * l }, k = (r() < 0.5 ? -1 : 1) * (0.1 + 0.45 * r()); zhgut(S, u, q, k * 0.3, k, l * (0.09 + 0.2 * r() * r()), yar * (0.55 + 0.7 * r()), K.volos * (0.8 + 0.6 * r()), 1, kr, u.put, u.put + l, u.v * 0.28, 0, r); } };
  const svyaz = (S, a, b, sila0, r, kr = 0) => { const sila = sila0 * (0.35 + 0.3 * (a.v + b.v)) /* дороги между крупными узлами толще: видно главное */, l = dal(a, b), k = (r() - 0.5) * 0.42; a.ug.push(ugol(a, b)); b.ug.push(ugol(b, a)); zhgut(S, a, b, k, k + (r() - 0.5) * 0.3, Math.min(0.03, l * 0.13, 0.007 + l * (0.05 + 0.05 * r()) + 0.004 * sila), Math.min(1.5, 0.5 + 0.6 * sila) * Math.min(1, 0.35 + l * 7), K.volos * (0.8 + 0.5 * r()), 0, kr, a.put, b.put, 0.55 + a.v * 0.2, 0.55 + b.v * 0.2, r);
    // боковые веточки: край жгута не ровный, волоски уходят в пустоты и там кончаются
    const q = S.slice(-16), m = Math.round(l * K.bok); for (let i = 0; i < m; i++) { const t = 0.12 + 0.76 * r(), p = naZhgute(q[0], q[1], q[2], q[3], q[4], q[5], q[9], t), e = r() < 0.5 ? 1 : -1, an = ugol(a, b) + (r() < 0.5 ? 0 : Math.PI) + e * (0.35 + 0.8 * r()), d = 0.03 + 0.1 * r() * r(), pt = a.put + (b.put - a.put) * t, x = { x: p[0], y: p[1] }, y = { x: p[0] + Math.cos(an) * d, y: p[1] + Math.sin(an) * d }; zhgut(S, x, y, e * 0.12 * r(), e * 0.45 * r(), d * (0.14 + 0.2 * r()), (0.16 + 0.34 * r()) * (0.6 + 0.4 * sila), K.volos * (0.5 + 0.7 * r()), 1, kr, pt, pt + d, 0.15, 0, r); } };
  const klyuch = (a, b) => a.i < b.i ? a.i + '_' + b.i : b.i + '_' + a.i, mozhno = (a, b) => !est.has(klyuch(a, b)) && a.ug.every(q => raz(q, ugol(a, b)) > 0.33) && b.ug.every(q => raz(q, ugol(b, a)) > 0.33);
  const novyj = (x, y, v, put) => { const u = { i: uz.length, x, y, v, put, ug: [] }; uz.push(u); return u; };
  const tyani = (u, n, l, sila, r, tolko) => { const b = uz.filter(q => q !== u && (!tolko || q.boj)).map(q => [dal(q, u), q]).filter(q => q[0] < l).sort((a, b) => a[0] - b[0]); let k = 0; for (const [, q] of b) { if (k >= n) break; if (!mozhno(u, q)) continue; est.add(klyuch(u, q)); svyaz(zh, q, u, sila * (0.6 + 0.7 * r()), r); k++; } };
  const boi = [];
  const boj = n => { const r = sluchaj(zerno * 104729 + n * 7919 + 31), p = G.U[G.boi[n]], v = G.tela.find(t => t.i === G.boi[n]).v, D = G.dorogi[G.boi[n]], u = novyj(p[0], p[1], v, D); u.boj = true; boi.push(u);
    if (n) { const q = G.puti[n][0], ot = boi[G.boi.indexOf(q)]; if (ot) { est.add(klyuch(ot, u)); svyaz(zh, ot, u, 1.5, r); } }
    tyani(u, K.svyaz[0], K.svyaz[1], 1, r, true);
    for (let i = 0; i < K.sputnikov; i++) { let l = null; for (let k = 0; k < 14; k++) { const a = r() * TAU, d = K.sp_dal[0] + (K.sp_dal[1] - K.sp_dal[0]) * r(), q = { x: u.x + Math.cos(a) * d, y: u.y + Math.sin(a) * d }, t = Math.min(...uz.map(w => dal(w, q))); if (t > K.sp_tesno && (!l || t > l.t)) l = { q, t }; } if (!l) continue; const s = novyj(l.q.x, l.q.y, 0.18 + 0.4 * r() * r(), D + dal(u, l.q)); tyani(s, K.sp_svyaz[0], K.sp_svyaz[1], 0.45, r); veer(zh, s, 3, 0.02, 0.06, 0.42, 0, r); }
    veer(zh, u, Math.round(K.veer[0] + K.veer[1] * v), K.veer[2] * Math.sqrt(v), K.veer[3] * Math.sqrt(v), 0.62, 0, r);
    for (let i = 0; i < K.dymka[0]; i++) { const a = r() * TAU, d = K.dymka[1] + (K.dymka[2] - K.dymka[1]) * r(), c = uz[Math.floor(r() * uz.length)], q = dal(c, u) < K.dymka[2] && dal(c, u) > 0.05 ? c : { x: u.x + Math.cos(a) * d, y: u.y + Math.sin(a) * d, put: D + d }; const k = (r() - 0.5) * 1.1; zhgut(zh, u, q, k, k * (r() * 1.4 - 0.2), Math.min(0.03 + 0.04 * r(), dal(u, q) * 0.26), 0.15, K.volos * 1.5, 2, 0, D, q.put, 0, 0, r); } };
  // Всё вместе с домом: моя клетка поверх узла, следующий бой — красная клетка рядом, дорога между ними
  const sobrat = D => { while (sdelano.n < G.boi.length) boj(sdelano.n++); const S = zh.slice(), U = [], n = G.boi.length, r = sluchaj(zerno * 31 + n * 977), A = G.U[D.ya], B = G.U[D.vrag], put = G.dorogi[D.ya], ya = { x: A[0], y: A[1], v: K.igrok, put, ug: [] }, d = Math.hypot(B[0] - A[0], B[1] - A[1]), vr = { x: B[0], y: B[1], v: K.vrag, put: put + d, ug: [] };
    // Живая клетка: тело — комок спутанных нитей, из него 5–7 рваных отростков, каждый делится 3–4 раза и тоньшает, между ними пух. Краснота врага к концам переходит в цвет сети.
    const kletka = (u, telo, n, dl, yar, kr, glub, svyazej) => { const f = r() * TAU, tk = (a, q) => ({ x: u.x + Math.cos(a) * telo * q, y: u.y + Math.sin(a) * telo * q * 0.78 }); u.ug = [];
      for (let i = 0; i < 34; i++) { const a = r() * TAU, b = a + 1.2 + 3.4 * r(), k = (r() < 0.5 ? -1 : 1) * (0.25 + 0.6 * r()); zhgut(S, tk(a, 0.35 + 0.75 * r()), tk(b, 0.35 + 0.75 * r()), k, k * (r() - 0.2), telo * (0.1 + 0.16 * r()), yar * (0.45 + 0.6 * r()), K.volos * 0.7, 2, [kr, kr], u.put, u.put, 0.9, 0.9, r); }
      const koleno = (x, y, a, l, w, g, kr0, pt) => { const na = a + (r() - 0.5) * 0.5, e = { x: x + Math.cos(na) * l, y: y + Math.sin(na) * l }, k = (r() - 0.5) * 0.55, kr1 = kr ? Math.max(0, kr0 - (0.16 + 0.2 * r())) : 0, konec = g >= glub; zhgut(S, { x, y }, e, k, -k * r(), w, yar * (1.05 - 0.2 * g) * (0.7 + 0.5 * r()), K.volos * Math.max(0.35, 0.8 - 0.12 * g), konec ? 1 : 3, [kr0, konec ? 0 : kr1], pt, pt + l, 0.85 - 0.15 * g, 0.7 - 0.15 * g, r);
        // пух по бокам колена
        const z = S.slice(-16); for (let j = 0; j < 3; j++) { const t = 0.1 + 0.8 * r(), p = naZhgute(z[0], z[1], z[2], z[3], z[4], z[5], z[9], t, konec), h = r() < 0.5 ? -1 : 1, b = na + h * (0.5 + 0.8 * r()), s = l * (0.25 + 0.6 * r()); zhgut(S, { x: p[0], y: p[1] }, { x: p[0] + Math.cos(b) * s, y: p[1] + Math.sin(b) * s }, h * 0.2 * r(), -h * 0.6 * r(), s * (0.08 + 0.16 * r()), yar * (0.22 + 0.32 * r()), K.volos * (0.4 + 0.5 * r()), 1, kr0 * 0.8, pt + l * t, pt + l * t + s, 0.4, 0, r); }
        if (konec) return; const tr = r() < 0.18 ? 3 : 2, raskr = 0.3 + 0.35 * r(); for (let j = 0; j < tr; j++) { if (g && j && r() < 0.2) continue; const s = tr === 2 ? (j ? 1 : -1) : j - 1; koleno(e.x, e.y, na + s * raskr * (0.6 + 0.8 * r()), l * (0.72 + 0.45 * r()), w * (0.52 + 0.2 * r()), g + 1, kr1, pt + l); } };
      for (let i = 0; i < n; i++) { const a = f + (i + (r() - 0.5) * 0.7) / n * TAU, p = tk(a, 0.55); koleno(p.x, p.y, a, dl * (0.65 + 0.7 * r()), telo * (0.22 + 0.2 * r()), 0, kr, u.put); }
      const sosedi = uz.filter(q => dal(q, u) > 0.05).sort((a, b) => dal(a, u) - dal(b, u)).slice(0, svyazej); for (const q of sosedi) { const g = ugol(u, q); if (dal(q, u) > 0.3 || u.ug.some(w => raz(w, g) < 0.6)) continue; u.ug.push(g); const k = (r() < 0.5 ? -1 : 1) * (0.15 + 0.3 * r()), p = tk(g, 0.6); zhgut(S, p, q, k, k * (0.3 + r()), 0.006 + 0.006 * r(), yar * (0.4 + 0.4 * r()), K.volos * 0.7, 0, [kr, 0], u.put, q.put, 0.7, 0.4, r); } };
    kletka(ya, 0.017, 6, 0.036, 1.0, 0, 3, 7); kletka(vr, 0.0135, 6, 0.028, 1.15, 1, 3, 6);
    { const k = (r() < 0.5 ? -1 : 1) * 0.22; zhgut(S, ya, vr, k, -k * 0.7, 0.010, 0.7, K.volos, 0, [0, 0.9], put, put + d, 0.8, 0.4, r); }
    let mx = put + d; for (const u of uz) mx = Math.max(mx, u.put); mx += 0.12; for (let i = 0; i < S.length; i += 16) { S[i + 12] /= mx; S[i + 13] /= mx; }
    for (const u of uz) U.push(u.x, u.y, 0.0036 * Math.sqrt(u.v) * (u.boj ? 1.25 : 0.8), u.i + 1, u.put / mx, 0, u.boj ? 0.55 + 0.3 * u.v : 0.35, 0);
    U.push(ya.x, ya.y, 0.0085, 501, put / mx, 0, 1.0, 0, vr.x, vr.y, 0.0070, 503, (put + d) / mx, 1, 0.95, 0);
    return { S: new Float32Array(S), U: new Float32Array(U), ya, vr, boi, mx, kraj: K.do_kraya * Math.min(1, Math.max(0, n - 12) / 60) }; };
  return { sobrat, boi, uz };
}
;(globalThis.__sb || (globalThis.__sb = {}))['9546ddf'] = 1;
