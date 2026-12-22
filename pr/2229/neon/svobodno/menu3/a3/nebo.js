// nebo.js — всё тяжёлое небо: рисуется один раз в отдельные холсты, дальше только показывается.
import { svet } from '../osnova/osnova.js';
let sid = 7; export const rnd = () => (sid = (sid * 16807) % 2147483647) / 2147483647; export const sev = s => { sid = s; };
const gs = () => { let u = 0; for (let i = 0; i < 4; i++) u += rnd(); return (u - 2) / 0.6 * 0.6; };
const holst2 = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return [c, c.getContext('2d')]; };
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const smes = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const TB = new Float32Array(4096); sev(77); for (let i = 0; i < 4096; i++) TB[i] = rnd();
const shum = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), h = (a, b) => TB[((a * 157 + b * 311) % 4096 + 4096) % 4096]; return (h(X, Y) * (1 - u) + h(X + 1, Y) * u) * (1 - v) + (h(X, Y + 1) * (1 - u) + h(X + 1, Y + 1) * u) * v; };
const fbm = (x, y, n = 4) => { let s = 0, a = 0.5, m = 0; for (let i = 0; i < n; i++) { s += a * shum(x, y); m += a; a *= 0.5; x = x * 2.03 + 11.7; y = y * 2.03 + 5.3; } return s / m; };

export function glubina(w, h) { // дальний космос
  const [c, x] = holst2(w * 2, h * 2); x.scale(2, 2); x.fillStyle = '#04030c'; x.fillRect(0, 0, w, h);
  const [m, q] = holst2(98, 212), im = q.createImageData(98, 212);
  for (let j = 0; j < 212; j++) for (let i = 0; i < 98; i++) { const a = fbm(i / 34, j / 34, 4), b = fbm(i / 26 + 40, j / 26 + a * 2, 3), k = Math.max(0, a * 1.3 - 0.45) * 1.2, o = (j * 98 + i) * 4; im.data[o] = 20 + 62 * k * b * 1.4; im.data[o + 1] = 14 + 38 * k; im.data[o + 2] = 44 + 110 * k * (1.25 - b); im.data[o + 3] = 255 * Math.min(0.85, k * 1.5); }
  q.putImageData(im, 0, 0); x.imageSmoothingQuality = 'high'; x.drawImage(m, 0, 0, w, h);
  sev(41); for (let i = 0; i < 330; i++) { const r = rnd(), s = r > 0.97 ? 1.5 : r > 0.8 ? 0.95 : 0.55; x.globalAlpha = 0.18 + rnd() * 0.6; x.fillStyle = ['#ffffff', '#cfdcff', '#ffe6cc'][i % 3]; x.beginPath(); x.arc(rnd() * w, rnd() * h, s, 0, 7); x.fill(); }
  x.globalAlpha = 1; return c;
}
// Облако, где рождаются звёзды: шум, скрученный сам собой. sl — слой (0 — плотный, 1 — тонкие волокна поверх)
export function oblako(sl) {
  const W = 330, Hh = 270, [c, x] = holst2(W, Hh), im = x.createImageData(W, Hh), d = im.data, s0 = sl * 31;
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
    const u = (i / W - 0.5) * 2, v = (j / Hh - 0.5) * 2, R = Math.hypot(u, v), o = (j * W + i) * 4; if (R > 1) continue;
    const a = fbm(u * 2.1 + s0 + 9, v * 2.1 + 3, 4), b = fbm(u * 2.4 + a * 2.6 + s0, v * 2.4 - a * 2.2 + 7, 5), e = fbm(u * 5 + b * 3, v * 5 + a * 3 + s0, 4);
    const kr = Math.pow(Math.max(0, 1 - Math.pow(R * (0.86 + 0.5 * a), 1.8)), 1.25); let p, zh = Math.max(0, Math.min(1, (b - 0.36) * 3));
    if (sl) { const vol = 1 - Math.abs(e - 0.5) * 7; p = Math.max(0, vol) * kr * zh * 0.75; } else p = kr * Math.min(1, Math.max(0, b - 0.27) * 2.5) * (0.35 + 1.05 * e);
    const t = Math.max(0, Math.min(1, (a - 0.34) * 3.2)), g = Math.max(0, (e - 0.52) * 3.4) * zh; // цвет: синий → сиреневый → розовый, гребни светлее
    d[o] = Math.min(255, 48 + 150 * t + 150 * g); d[o + 1] = Math.min(255, 62 + 34 * t * (1 - t) + 120 * g); d[o + 2] = Math.min(255, 158 + 26 * (1 - t) + 70 * g); d[o + 3] = 255 * Math.min(1, p);
  }
  x.putImageData(im, 0, 0); return c;
}
export function korona(cv) { // живой край ядра
  const N = 220, [c, x] = holst2(N, N), im = x.createImageData(N, N), d = im.data, C = hx(cv);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = (i / N - 0.5) * 2, v = (j / N - 0.5) * 2, R = Math.hypot(u, v); if (R > 1) continue; const a = Math.atan2(v, u), n = fbm(Math.cos(a) * 3.2 + 20 + R * 0.8, Math.sin(a) * 3.2 + 20 - R * 1.5, 4), l = Math.pow(Math.max(0, 1 - R), 2.1) * Math.pow(Math.max(0, n * 1.75 - 0.25), 2.6) * 2.6, w = Math.max(0, 1 - R * 3.2), o = (j * N + i) * 4; for (let k = 0; k < 3; k++) d[o + k] = Math.min(255, C[k] + (255 - C[k]) * (w + 0.12)); d[o + 3] = 255 * Math.min(1, l); }
  x.putImageData(im, 0, 0); return c;
}
export function bliks() { // крест света звезды
  const [c, x] = holst2(256, 256); x.globalCompositeOperation = 'lighter';
  for (const [sx, sy] of [[1, 0.018], [0.018, 1]]) { x.save(); x.translate(128, 128); x.scale(sx, sy); const g = x.createRadialGradient(0, 0, 0, 0, 0, 128); g.addColorStop(0, '#ffffffee'); g.addColorStop(0.3, '#ffffff55'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(-128, -128, 256, 256); x.restore(); }
  return c;
}
export function kolco() { const [c, x] = holst2(512, 512), g = x.createRadialGradient(256, 256, 150, 256, 256, 254); g.addColorStop(0, '#ffffff00'); g.addColorStop(0.72, '#ffffff22'); g.addColorStop(0.9, '#ffffffdd'); g.addColorStop(0.94, '#ffffff66'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); return c; }

// ── Галактика ──  рукав = сектор = 16 боёв от края к Сердцу. Единица — радиус диска.
export const NR = 900, ED = NR / 2 / 1.38, KRUT = 1.42;
export const rBoya = i => 0.97 - i * 0.047;
export const ugol = r => -KRUT * Math.log(1 / r); // от конца рукава (r = 1) к центру
export function rukav(cv, vzyato, svoj) { // vzyato — сколько боёв рукава взято: взятая часть горит, остальная едва видна
  const [c, x] = holst2(NR, NR); x.translate(NR / 2, NR / 2); x.globalCompositeOperation = 'lighter'; sev(100 + parseInt(cv.slice(1, 5), 16) % 900);
  const gran = vzyato >= 16 ? 0 : vzyato <= 0 ? 2 : rBoya(vzyato - 1) - 0.025, max = 1.14, sv = smes(cv, '#ffffff', 0.45);
  const T = (r, s) => { const a = ugol(r), n = a + Math.PI / 2; return [Math.cos(a) * r * ED + Math.cos(a) * s * ED, Math.sin(a) * r * ED + Math.sin(a) * s * ED]; };
  const sh = r => 0.05 + 0.1 * Math.sqrt(r), yark = r => (r > gran ? 1 : 0.14) * Math.min(1, (max - r) * 3.6) * Math.min(1, Math.pow(Math.max(0, r - 0.09) * 2.7, 1.3) + 0.12);
  const vol = (X, Y) => { const f = fbm(X / 58 + 50, Y / 58 + 50, 4), l = Math.abs(fbm(X / 34 + 9, Y / 34 + 21, 3) - 0.5) * 7; return Math.max(0, Math.min(1, (f - 0.27) * 3.2)) * Math.min(1, 0.25 + l); }; // клочья и тёмные прожилки
  for (let i = 0; i < 620; i++) { const r = 0.1 + rnd() * (max - 0.1), [X, Y] = T(r, gs() * sh(r) * 0.8), v = vol(X, Y); svet(x, X, Y, ED * (0.025 + rnd() * 0.075), i % 3 ? cv : sv, (svoj ? 0.09 : 0.12) * yark(r) * v); }
  for (let i = 0; i < (svoj ? 3200 : 9500); i++) { const r = 0.1 + rnd() * (max - 0.1), [X, Y] = T(r, gs() * sh(r) * 1.5), v = vol(X, Y), b = rnd(); if (rnd() > v + 0.1) continue; const s = b > 0.988 ? 2.4 : b > 0.86 ? 1.4 : 0.85; x.globalAlpha = (svoj ? 0.62 : 0.8) * yark(r) * (0.2 + rnd() * 0.8); x.fillStyle = b > 0.66 ? '#ffffff' : b > 0.3 ? sv : cv; x.fillRect(X, Y, s, s); }
  if (!svoj) for (let i = 0; i < 9; i++) { const r = 0.25 + rnd() * 0.7, [X, Y] = T(r, gs() * sh(r)); svet(x, X, Y, ED * (0.03 + rnd() * 0.035), i % 2 ? '#ff7aa8' : cv, 0.5 * yark(r)); } // розовые облака
  x.globalAlpha = 1; return c;
}
export function serdce(x, X, Y, r, sila, T) { // чёрная дыра с диском, видна с ребра
  svet(x, X, Y, r * 6.5, '#ffbe73', 0.5 * sila); x.save(); x.translate(X, Y); x.rotate(-0.2);
  const g0 = x.globalCompositeOperation; x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(0, 0, r * 0.9, 0, 0, r * 1.75); g.addColorStop(0, `rgba(255,236,200,${0.95 * sila})`); g.addColorStop(0.25, `rgba(255,190,110,${0.6 * sila})`); g.addColorStop(1, 'rgba(255,140,60,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r * 1.75, 0, 7); x.fill(); x.globalCompositeOperation = g0;
  x.fillStyle = '#05020a'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill();
  x.globalCompositeOperation = 'lighter'; x.scale(1, 0.085); const q = x.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 3.6), m = 0.85 + 0.15 * Math.sin(T * 2); q.addColorStop(0, `rgba(255,250,235,${sila * m})`); q.addColorStop(0.35, `rgba(255,205,130,${0.85 * sila * m})`); q.addColorStop(1, 'rgba(255,120,50,0)'); x.fillStyle = q; x.beginPath(); x.arc(0, 0, r * 3.6, 0, 7); x.fill(); x.restore();
}
