// nebo_dyra.js — чёрная дыра финала, посчитанная по точкам: свет огибает её сверху и снизу, спереди идёт диск. Из пробы menu3/a7 (победа конкурса 22.12).
let zr = 7; const sl = () => (zr = (zr * 16807) % 2147483647) / 2147483647;
const PR = new Uint8Array(512), ZN = new Float32Array(256); for (let i = 0; i < 256; i++) { PR[i] = i; ZN[i] = sl(); } for (let i = 255; i > 0; i--) { const j = Math.floor(sl() * (i + 1)); [PR[i], PR[j]] = [PR[j], PR[i]]; } for (let i = 0; i < 256; i++) PR[i + 256] = PR[i];
export function shum(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = x - X, b = y - Y, c = z - Z; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
  const h = (i, j, k) => ZN[PR[PR[PR[(X + i) & 255] + ((Y + j) & 255)] + ((Z + k) & 255)]];
  const l = (p, q, t) => p + (q - p) * t;
  return l(l(l(h(0, 0, 0), h(1, 0, 0), a), l(h(0, 1, 0), h(1, 1, 0), a), b), l(l(h(0, 0, 1), h(1, 0, 1), a), l(h(0, 1, 1), h(1, 1, 1), a), b), c);
}
export function fbm(x, y, z, o) { let s = 0, a = 0.5, n = 0; for (let i = 0; i < o; i++) { s += a * shum(x, y, z); n += a; a *= 0.5; x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; z = z * 2.03 + 1.9; } return s / n; }
const holsty = (o, D) => { const k = 'c' + D; if (!o[k]) { const c = document.createElement('canvas'); c.width = c.height = D; o[k] = { c, x: c.getContext('2d') }; o[k].im = o[k].x.createImageData(D, D); } return o[k]; };
// ── Чёрная дыра ──  полуширина холста = DK радиусов тени. Свет огибает дыру сверху и снизу, спереди идёт диск.
export const DK = 3.3; const NS = 256; let nsh = null; const kd = {};
function kartaD(D) {
  if (kd[D]) return kd[D]; const a = [], U = D / 2 / DK, ct = Math.cos(-0.16), st = Math.sin(-0.16);
  for (let j = 0; j < D; j++) for (let i = 0; i < D; i++) {
    const x0 = (i + 0.5 - D / 2) / U, y0 = (j + 0.5 - D / 2) / U, x = x0 * ct + y0 * st, y = -x0 * st + y0 * ct, r = Math.hypot(x, y); let g = 0, ro = 0, an = 0, dg = 0; const ten = Math.min(1, Math.max(0, (1 - r) * U + 0.5));
    const kr = Math.exp(-Math.pow((r - 1.05) / 0.035, 2)) * 1.15 + Math.exp(-Math.pow((r - 1.05) / 0.16, 2)) * 0.32 * (r > 1 ? 1 : 0.1);
    if (r > 1.0) { const vv = y < 0 ? 1 : 0.5, w = y < 0 ? 0.8 : 0.4, t = (r - 1.1) / w; if (t > 0) { dg = Math.min(1, t * 8) * Math.exp(-t * 2.1) * vv * (0.35 + 0.65 * Math.abs(y / r)); ro = 1.2 + t; an = Math.atan2(y, x); } }
    const s = y / 0.15, rr = Math.hypot(x, s); if (rr > 1.25 && rr < DK && (y > 0 || r > 1)) { const t = (rr - 1.25) / (DK - 1.25), q = Math.min(1, t * 14) * Math.pow(1 - t, 1.7) * 1.5; if (q > dg) { ro = rr; an = Math.atan2(s, x); } g = q; }
    const dop = 1 - 0.42 * x / Math.max(0.6, r), I = kr, M = Math.max(g, dg) * dop, kraj = Math.min(1, Math.max(0, (DK - Math.hypot(x0, y0)) * 2.4)); if (I + M < 0.006 && ten <= 0) continue; if (!kraj) continue;
    a.push(j * D + i, I * kraj, M * kraj, ro * 42, an / (Math.PI * 2) * NS + NS * 4, ten * (g > 0 && y > 0 ? 1 : 1), 0.9 / Math.pow(Math.max(1, ro), 1.4), 0);
  }
  return kd[D] = new Float32Array(a);
}
export function dyra(o, D) {
  if (!nsh) { nsh = new Float32Array(NS * NS); for (let j = 0; j < NS; j++) for (let i = 0; i < NS; i++) { const u = i / NS * Math.PI * 2; nsh[j * NS + i] = Math.pow(fbm(Math.cos(u) * 1.5 + 9, Math.sin(u) * 1.5 + 4, j / 5.5, 4) * 1.55, 2.4) + 0.12; } }
  const h = holsty(o, D), d = h.im.data, K = kartaD(D), t = o.t || 0, my = o.moya || 0, ya = o.yark || 1;
  for (let n = 0; n < K.length; n += 8) {
    const p = K[n] * 4, a = (K[n + 4] - t * K[n + 6] * 26) & (NS - 1), c = nsh[(K[n + 3] & (NS - 1)) * NS + a], v = (K[n + 1] + K[n + 2] * c * 1.25) * ya, kh = my * Math.min(1, Math.max(0, (K[n + 3] - 62) / 50));
    const r = v * (275 - 215 * kh), g = v * v * 95 + v * (128 + 60 * kh), b = v * v * v * 105 + v * (48 + 190 * kh); d[p] = r; d[p + 1] = g; d[p + 2] = b; d[p + 3] = Math.max(K[n + 5] * 255, Math.min(255, v * 330));
  }
  h.x.putImageData(h.im, 0, 0); return h.c;
}
;(globalThis.__sb || (globalThis.__sb = {}))['413be07'] = 1;
