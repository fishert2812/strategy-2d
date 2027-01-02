// pole.js — поле рождённой звезды: расстановка от одного боя, черта от другого. И обёртка боя: движение планет, «Бросок», «Рой».
import { boj, svet, CV } from '../osnova/osnova.js';
const DVIG = ['kruzhit', 'plyvet', 'dyshit'];
const oz = (v, a, b) => Math.min(b, Math.max(a, v));

// Где планета сейчас. Ядра стоят, остальные движутся по черте.
export function dvig(X, Y, tip, cherty, t) {
  if (tip === 'h') return [X, Y];
  for (const c of cherty) {
    if (c === 'kruzhit') { const a = t * 0.2, k = Math.cos(a), s = Math.sin(a);[X, Y] = [X * k - Y * s, X * s + Y * k]; }
    if (c === 'plyvet') X += 1.05 * Math.sin(t * 0.8 + Y * 0.55);
    if (c === 'dyshit') { const k = 0.86 + 0.18 * Math.cos(t * 0.75); X *= k; Y *= k; }
  }
  return [X, Y];
}
// Чтобы движущиеся планеты не налезали друг на друга и не уходили за край
function prostor(pole, cherty, vsegda) {
  if (!vsegda && !cherty.some(c => DVIG.includes(c))) return pole;
  const P = pole.map(p => p.slice()), kr = cherty.includes('kruzhit'), pl = cherty.includes('plyvet'), min = cherty.includes('dyshit') ? 2.05 : pl ? 1.78 : 1.55, mx = pl ? 2.75 : 3.75;
  for (let n = 0; n < 60; n++) {
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const a = P[i], b = P[j]; if (a[2] === 'h' && b[2] === 'h') continue;
      let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 0.01, m = a[2] === 'h' || b[2] === 'h' ? 1.95 : min; if (d >= m) continue;
      const s = (m - d) / d / 2; dx *= s; dy *= s; if (a[2] !== 'h') { a[0] -= dx; a[1] -= dy; } if (b[2] !== 'h') { b[0] += dx; b[1] += dy; }
    }
    for (const p of P) if (p[2] !== 'h') { if (kr) { const r = Math.hypot(p[0], p[1]); if (r > 3.6) { p[0] *= 3.6 / r; p[1] *= 3.6 / r; } } else { p[0] = oz(p[0], -mx, mx); p[1] = oz(p[1], -4.4, 4.4); } }
  }
  return P;
}
const porovnu = pole => { const n = pole.filter(p => p[1] < -0.05), c = pole.filter(p => Math.abs(p[1]) <= 0.05 && Math.abs(p[0]) < 0.05), V = { 0: 0, 1: 2, 2: 1 }; const niz = n.map(p => p[2] === 'h' ? p : [p[0], p[1], p[2], p[3] === 2 ? 0 : p[3], p[4]]); return [...niz.slice(0, 1), ...niz.slice(0, 1).map(p => [-p[0], -p[1], p[2], 2, p[4]]), ...niz.slice(1).flatMap(p => [p, [-p[0], -p[1], p[2], V[p[3]], p[4]]]), ...c.map(p => [p[0], p[1], p[2], 0, p[4]])]; };

export const chertaYadra = (y, P) => y.cherta || P.chertaBloka[y.k] || P.chertaBloka[String(y.k).split('.')[0]] || 'kruzhit';
// Два ядра → новая звезда. Ядро: {k, imya, pole, cv, cherty?, cherta?}
export function rodit(A, B, P) {
  const r = P.pary.find(q => q.a === A.k && q.b === B.k || q.a === B.k && q.b === A.k); let imya, c;
  if (r) { if (r.a !== A.k) [A, B] = [B, A]; c = r.cherta; imya = r.imya; }
  else { if (A.cherta && !B.cherta) [A, B] = [B, A]; c = chertaYadra(B, P); imya = P.imena[c]; }
  const cherty = [...(A.cherty || []).filter(q => q !== c && !(DVIG.includes(q) && DVIG.includes(c))), ...(A.cherta && A.cherta !== c ? [A.cherta] : []), c].slice(-2);
  let pole = A.pole.map(p => p.slice()); if (cherty.includes('zerkalo')) pole = porovnu(pole); const malo = pole.length < 7; for (const d of [[-2.4, 1.7], [2.4, 1.2], [0, 0.1], [2.2, -1.6]]) if (pole.length < 7) pole.push([...d, 'r', 0, 6]); /* в самых первых боях планет мало */ pole = prostor(pole, cherty, malo);
  return { imya, pole, cherty, rod: [A.imya, B.imya], cv: A.cv, slova: `Планеты: «${A.imya}»\n${P.slova[c]}: «${B.imya}»` };
}
export const poleRezhima = (pole, ch) => ch === 'zerkalo' ? porovnu(pole) : pole;

export function poedinok(b, H, cherty, gotovo) {
  const B = boj(b, H, gotovo), O = B.pl.map(p => [p.X, p.Y]), br = cherty.includes('brosok'), roj = cherty.includes('roj'), E = { B, cherty, t: 0, pal: null, nach: null };
  E.podvinut = dt => { E.t += dt; B.pl.forEach((p, i) => { [p.X, p.Y] = dvig(O[i][0], O[i][1], p.tip, cherty, E.t); }); };
  E.podvinut(0);
  E.shag = dt => { if (!B.konec) { E.podvinut(dt); if (cherty.includes('kipit')) for (const p of B.pl) p.n = p.v ? Math.min(p.tip === 'h' ? 40 : 26, p.n + dt * 0.7) : Math.min(16, p.n + dt * 0.25); } B.shag(dt); };
  E.palec = (chto, x, y) => {
    if (chto === 'vniz') { E.nach = [x, y]; E.pal = [x, y];
      if (roj) { const m = B.pl.filter(p => p.v === 1); if (!m.length || B.konec) return; const q = m.map(p => [p, B.mesto(p)]).sort((a, c) => Math.hypot(a[1].x - x, a[1].y - y) - Math.hypot(c[1].x - x, c[1].y - y))[0]; B.palec('vniz', q[1].x, q[1].y); if (B.put) B.put = [q[0], ...m.filter(p => p !== q[0])]; return; }
      return B.palec('vniz', x, y); }
    E.pal = [x, y];
    if (chto === 'hod') { if (!br) B.palec('hod', x, y); return; }
    if (br && B.put) { const o = B.mesto(B.put[0]), dx = x - E.nach[0], dy = y - E.nach[1], L = Math.hypot(dx, dy); if (L < 12) { B.put = null; } else B.palec('vverh', o.x + dx / L * 60, o.y + dy / L * 60); }
    else B.palec('vverh', x, y);
    E.pal = null;
  };
  E.risovat = (x, shkala) => {
    const pt = B.put, T = performance.now() / 1000;
    if (cherty.includes('kipit')) for (const p of B.pl) { const q = B.mesto(p); svet(x, q.x, q.y, q.r * (2.5 + 0.25 * Math.sin(T * 5 + p.i * 2)), '#ff7a3c', 0.3); }
    if (pt && (br || roj)) {
      B.put = null; B.risovat(x, shkala); B.put = pt;
      for (const p of pt) { const q = B.mesto(p); svet(x, q.x, q.y, q.r * 2.2, CV.ya, 0.5); }
      if (roj && E.pal) pt.forEach((p, i) => { const q = B.mesto(p); for (let n = 0; n < 7; n++) { const u = (T * 1.3 + n / 7 + i * 0.13) % 1, a = T * 7 + n * 0.9 + i, r = 6 + 20 * (1 - u) + 6; svet(x, q.x + (E.pal[0] - q.x) * u + Math.cos(a) * r * u, q.y + (E.pal[1] - q.y) * u + Math.sin(a) * r * u, 7, CV.ya, 0.35 + 0.6 * u); } });
      if (roj && E.pal) svet(x, E.pal[0], E.pal[1], 46, CV.ya, 0.7);
    } else B.risovat(x, shkala);
  };
  return E;
}
