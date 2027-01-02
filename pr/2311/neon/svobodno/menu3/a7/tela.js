// tela.js — тела неба, посчитанные по точкам: вращающаяся планета и чёрная дыра. Рисунка нет, есть свет на шаре.
let zr = 7; const sl = () => (zr = (zr * 16807) % 2147483647) / 2147483647;
const PR = new Uint8Array(512), ZN = new Float32Array(256); for (let i = 0; i < 256; i++) { PR[i] = i; ZN[i] = sl(); } for (let i = 255; i > 0; i--) { const j = Math.floor(sl() * (i + 1)); [PR[i], PR[j]] = [PR[j], PR[i]]; } for (let i = 0; i < 256; i++) PR[i + 256] = PR[i];
export function shum(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = x - X, b = y - Y, c = z - Z; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
  const h = (i, j, k) => ZN[PR[PR[PR[(X + i) & 255] + ((Y + j) & 255)] + ((Z + k) & 255)]];
  const l = (p, q, t) => p + (q - p) * t;
  return l(l(l(h(0, 0, 0), h(1, 0, 0), a), l(h(0, 1, 0), h(1, 1, 0), a), b), l(l(h(0, 0, 1), h(1, 0, 1), a), l(h(0, 1, 1), h(1, 1, 1), a), b), c);
}
export function fbm(x, y, z, o) { let s = 0, a = 0.5, n = 0; for (let i = 0; i < o; i++) { s += a * shum(x, y, z); n += a; a *= 0.5; x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; z = z * 2.03 + 1.9; } return s / n; }
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const LENTY = [['#141a42', '#3a4fae', '#8ea4ff', '#eef1ff'], ['#1f0d08', '#73371c', '#cc7d43', '#ffe3b8'], ['#04202f', '#0c5f72', '#3dcdb6', '#ecfff5'], ['#2f1a06', '#94601f', '#e6b65c', '#fff2d4'], ['#14070b', '#38101a', '#e2452c', '#ffd98a']].map(l => l.map(hex));
const TW = 512, TH = 256, teks = {};
function tekstura(i, sek) { // лицо мира: полосы, камень, океан, золото, лава — по сектору; семя — номер боя
  const kl = i + '_' + sek; if (teks[kl]) return teks[kl];
  const d = new Uint8Array(TW * TH * 4), L = LENTY[sek], s = i * 5.37 + 2, ch = 5 + (i * 7 % 5), kr = 1.6 + (i * 3 % 4) * 0.25;
  for (let v = 0, q = 0; v < TH; v++) { const la = (v / TH - 0.5) * Math.PI, y = Math.sin(la), c = Math.cos(la); for (let u = 0; u < TW; u++, q += 4) {
    const lo = u / TW * Math.PI * 2, x = Math.cos(lo) * c, z = Math.sin(lo) * c; let t, e = 0;
    const w = fbm(x * kr + s, y * kr, z * kr, 4);
    if (sek === 0) t = 0.5 + 0.34 * Math.sin(y * ch + w * 5) + (fbm(x * 5, y * 11 + s, z * 5, 3) - 0.5) * 0.55;
    else if (sek === 1) { const r = Math.abs(fbm(x * 3.4 + w, y * 3.4 + s, z * 3.4, 5) - 0.5) * 2; t = w * 0.95 - 0.02 + (0.5 - r) * 0.45; }
    else if (sek === 2) t = (fbm(x * 2.4 + w * 2.6 + s, y * 3 + w * 2, z * 2.4, 5) - 0.24) * 1.75;
    else if (sek === 3) t = 0.5 + 0.3 * Math.sin(y * (ch + 6) + w * 4.4) + (fbm(x * 4, y * 16 + s, z * 4, 3) - 0.5) * 0.7;
    else { const r = 1 - Math.abs(fbm(x * 2.6 + w * 1.4, y * 2.6 + s, z * 2.6, 5) - 0.5) * 2; e = Math.pow(Math.max(0, r), 14) * 1.15; t = 0.05 + w * 0.42 + e * 0.75; }
    t = Math.min(0.999, Math.max(0, t)) * 3; const k = Math.floor(t), f = t - k; for (let m = 0; m < 3; m++) d[q + m] = L[k][m] + (L[Math.min(3, k + 1)][m] - L[k][m]) * f; d[q + 3] = Math.min(255, e * 255);
  } }
  return teks[kl] = d;
}
const karty = {};
function karta(D) { // шар размера D: для каждой точки — куда смотрит поверхность и какое место лица видно
  if (karty[D]) return karty[D]; const R = D / 2 - 1.5, a = [], ct = Math.cos(0.42), st = Math.sin(0.42);
  for (let j = 0; j < D; j++) for (let i = 0; i < D; i++) { const x = (i + 0.5 - D / 2) / R, y = (j + 0.5 - D / 2) / R, r = Math.hypot(x, y); if (r > 1 + 1 / R) continue; const q = Math.min(1, r), z = Math.sqrt(Math.max(0, 1 - q * q)), X = x * ct + y * st, Y = -x * st + y * ct; a.push(j * D + i, Math.floor((Math.atan2(X, z) / (Math.PI * 2) + 1) * TW), Math.min(TH - 1, Math.floor((Math.asin(Math.max(-1, Math.min(1, Y))) / Math.PI + 0.5) * TH)), x, y, z, Math.min(1, Math.max(0, (1 + 1 / R - r) * R)) * 255, Math.pow(1 - z, 2.6)); }
  return karty[D] = new Float32Array(a);
}
const holsty = (o, D) => { const k = 'c' + D; if (!o[k]) { const c = document.createElement('canvas'); c.width = c.height = D; o[k] = { c, x: c.getContext('2d') }; o[k].im = o[k].x.createImageData(D, D); } return o[k]; };
// o: {i, sek, spin, cv:[r,g,b] — чей свет, kt — насколько мир окрашен хозяином, yark, zarya 0..1 — доля шара, занятая твоим светом}
export function shar(o, D) {
  const h = holsty(o, D), d = h.im.data, K = karta(D), T = tekstura(o.i, o.sek), [cr, cg, cb] = o.cv, kt = o.kt, sp = Math.floor((o.spin || 0) * TW), ya = o.yark || 1, zh = o.zhar || 0.9, za = o.zarya || 0, cf = 2 * za - 1, sf = Math.sqrt(Math.max(0, 1 - cf * cf)), amb = o.amb == null ? 0.07 : o.amb;
  for (let n = 0; n < K.length; n += 8) {
    const p = K[n] * 4, q = (K[n + 2] * TW + ((K[n + 1] + sp) & (TW - 1))) * 4, x = K[n + 3], y = K[n + 4], z = K[n + 5];
    let r = T[q], g = T[q + 1], b = T[q + 2]; const e = T[q + 3] / 255, l = (r * 0.35 + g * 0.45 + b * 0.2) * 1.5 / 255 + 0.05;
    r += (cr * l - r) * kt; g += (cg * l - g) * kt; b += (cb * l - b) * kt;
    let s = -0.5 * x - 0.5 * y + 0.7 * z; s = s > 0 ? s : 0; s = amb + s * 1.2; const f = K[n + 7] * (0.45 + 0.75 * s); s = (s + e * zh) * ya;
    r = r * s + cr * f; g = g * s + cg * f; b = b * s + cb * f;
    if (za > 0) { const v = (0.94 * y - 0.34 * x) * sf + z * cf + (l - 0.4) * 0.05; let k = v / 0.16 + 0.5; k = k < 0 ? 0 : k > 1 ? 1 : k; k = k * k * (3 - 2 * k); const li = Math.exp(-v * v * 260) * 0.45 * z, sv = 0.35 + 0.85 * Math.max(0, v), m = k; r += (30 * l * 1.7 * sv - r) * m * 0.9 + li * 90; g += (215 * l * 1.7 * sv + 14 - g) * m * 0.9 + li * 215; b += (250 * l * 1.7 * sv + 26 - b) * m * 0.9 + li * 255; }
    d[p] = r; d[p + 1] = g; d[p + 2] = b; d[p + 3] = K[n + 6];
  }
  h.x.putImageData(h.im, 0, 0); return h.c;
}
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
