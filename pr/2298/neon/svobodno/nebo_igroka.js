// nebo_igroka.js — фон, звёзды и галактика игрока: рукав — сектор, огонь — взятый бой. Из пробы menu3/a7. Всё тяжёлое рисуется один раз в отдельный холст.
import { fbm } from './nebo_dyra.js?b=09f02c9';
export const CVS = ['#8b97ff', '#ffa65e', '#4fe3c1', '#ffd070', '#ff6c93'];
const NEB = [[60, 66, 170], [150, 80, 40], [20, 120, 120], [150, 105, 40], [150, 34, 70], [70, 90, 190]];
const holst = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export function rnd(s) { return () => (s = (s * 16807 + 11) % 2147483647) / 2147483647; }
const pjat = {}; export function pyatno(cv) { if (pjat[cv]) return pjat[cv]; const [c, x] = holst(64, 64), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, cv + 'ff'); g.addColorStop(0.35, cv + '70'); g.addColorStop(0.7, cv + '18'); g.addColorStop(1, cv + '00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return pjat[cv] = c; }
// туманность: малый холст, мягко растянут; снизу холодный свет — твоя сторона, сверху цвет сектора
const tum = {}; export function tumannost(s) {
  if (tum[s]) return tum[s]; const W = 130, V = 282, [c, x] = holst(W, V), im = x.createImageData(W, V), N = NEB[s];
  for (let j = 0, q = 0; j < V; j++) for (let i = 0; i < W; i++, q += 4) { const u = i / 46 + s * 9, v = j / 46, w = fbm(u, v, s * 3, 4), n = Math.pow(Math.max(0, fbm(u + w * 1.8, v + w * 1.4, 5 + s, 5) - 0.36) * 2.1, 1.7), y = j / V, ve = Math.pow(1 - y, 1.5), ni = Math.pow(y, 2.6), z = (Math.random() - 0.5) * 2.2; im.data[q] = 5 + N[0] * n * (0.2 + 0.75 * ve) + 6 * ni + z; im.data[q + 1] = 4 + N[1] * n * (0.2 + 0.75 * ve) + 26 * ni * (0.5 + n) + z; im.data[q + 2] = 14 + N[2] * n * (0.22 + 0.75 * ve) + 46 * ni * (0.5 + n) + z; im.data[q + 3] = 255; }
  x.putImageData(im, 0, 0); return tum[s] = c;
}
// Большое пятно света без края: спад по Гауссу и мелкое зерно, чтобы не было ступеней
const kapli = {}; export function kaplya(cv) { if (kapli[cv]) return kapli[cv]; const n = 256, [c, x] = holst(n, n), I = x.createImageData(n, n), D = I.data, q = [1, 3, 5].map(i => parseInt(cv.slice(i, i + 2), 16)); for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k += 4) { const u = (i + 0.5) / n * 2 - 1, v = (j + 0.5) / n * 2 - 1, r2 = u * u + v * v, a = r2 < 1 ? Math.exp(-r2 * 5.5) * (1 - r2) * (1 - r2) : 0; D[k] = q[0]; D[k + 1] = q[1]; D[k + 2] = q[2]; D[k + 3] = a * 255 + (a > 0.002 ? Math.random() : 0); } x.putImageData(I, 0, 0); return kapli[cv] = c; }
export function zvezdy(w, h, n, rmax, s, a) { const d = 2, [c, x] = holst(w * d, h * d), r = rnd(s); x.scale(d, d); for (let i = 0; i < n; i++) { const m = Math.pow(r(), 5), R = 0.35 + m * rmax, px = r() * w, py = 8 + r() * (h - 16); x.globalAlpha = a * (0.25 + 0.75 * r()); x.fillStyle = ['#ffffff', '#cfe0ff', '#ffe6cf'][Math.floor(r() * 3)]; x.beginPath(); x.arc(px, py, R, 0, 7); x.fill(); if (m > 0.35) { x.globalAlpha *= 0.5; x.drawImage(pyatno('#bcd2ff'), px - R * 6, py - R * 6, R * 12, R * 12); } } return c; }
// ── Галактика ──  рукав = сектор, 16 миров от края к середине. Последний мир — сама середина.
export const GP = 1120, GR = 0.385;
export function mesto(i) { const a = Math.floor(i / 16), j = i % 16, r = rnd(i * 97 + 5); if (i === 79) return [0, 0]; const ro = 0.95 - 0.73 * Math.pow(j / 15, 0.92), th = a * Math.PI * 0.4 - 1.9 + 1.75 * Math.log(1 / ro) + (r() - 0.5) * 0.07, R = ro + (r() - 0.5) * 0.06; return [Math.cos(th) * R, Math.sin(th) * R]; }
export function galaktika() {
  const [c, x] = holst(GP, GP), G = { c, x };
  G.chisto = () => { x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, GP, GP); };
  // зажечь мир i: облако света вдоль рукава и горсть звёзд; ★ — сколько света
  G.zazhech = (i, zv, sila = 1, zoloto = false) => {
    const r = rnd(i * 31 + 17), a = Math.floor(i / 16), j = i % 16, C = GP / 2, R = GP * GR, k = [0, 0.62, 0.85, 1.12][zv || 1] * sila, g = () => (r() + r() + r() - 1.5) / 1.5; x.globalCompositeOperation = 'lighter';
    if (i === 79) { for (let n = 0; n < 5; n++) { x.globalAlpha = 0.3 * k; const s = 60 + n * 45; x.drawImage(pyatno(n < 3 ? '#fff0cf' : '#ffc27a'), C - s, C - s, s * 2, s * 2); } return; }
    const tk = (jj, bok, du) => { const ro = 0.95 - 0.73 * Math.pow(Math.min(15.6, Math.max(0, jj)) / 15, 0.92), R0 = ro + bok * (0.05 + 0.075 * ro), th = a * Math.PI * 0.4 - 1.9 + 1.75 * Math.log(1 / ro) + du; return [C + Math.cos(th) * R0 * R, C + Math.sin(th) * R0 * R, ro]; }, kon = Math.min(1, 0.45 + j * 0.2);
    for (let n = 0; n < 46; n++) { const [px, py, ro] = tk(j + r() * 2.2 - 0.8, g() * 1.5, g() * 0.1), s = (14 + r() * r() * 74) * (0.55 + ro * 0.6), bel = r() < 0.12 + (1 - ro) * 0.5; x.globalAlpha = (0.022 + r() * 0.05) * k * kon; x.drawImage(pyatno(zoloto ? '#ffcf6a' : bel ? '#ffe9cf' : CVS[a]), px - s, py - s, s * 2, s * 2); }
    x.globalCompositeOperation = 'destination-out'; for (let n = 0; n < 9; n++) { const [px, py] = tk(j + r() * 1.4, -0.75 + g() * 0.35, 0), s = 7 + r() * 15; x.globalAlpha = 0.1; x.drawImage(pyatno('#ffffff'), px - s, py - s, s * 2, s * 2); } x.globalCompositeOperation = 'lighter';
    for (let n = 0; n < 78; n++) { const [px, py] = tk(j + r() * 2 - 0.7, g() * 2.3, g() * 0.12), s = 0.55 + Math.pow(r(), 6) * 2.2; x.globalAlpha = Math.min(1, (0.2 + r() * 0.65) * k); x.fillStyle = r() < 0.5 ? '#ffffff' : CVS[a]; x.beginPath(); x.arc(px, py, s, 0, 7); x.fill(); }
    const [mx, my] = mesto(i), q = i % 16 === 15 ? 34 : 11 + r() * 9; x.globalAlpha = Math.min(1, 0.85 * k); for (const [cv, s] of [[zoloto ? '#ffd98a' : CVS[a], q], ['#ffffff', q * 0.42]]) x.drawImage(pyatno(cv), C + mx * R - s, C + my * R - s, s * 2, s * 2);
  };
  // нарисовать на экране: центр, радиус, сжатие (наклон), поворот; vit — закрутка колец к середине
  G.ris = (X, px, py, rad, szh, pov, a, vit = 0) => {
    if (a < 0.004) return; X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha = Math.min(1, a); X.translate(px, py); X.scale(1, szh); const S = rad / GR / GP;
    if (!vit) { X.rotate(pov); X.scale(S, S); X.drawImage(c, -GP / 2, -GP / 2); if (a > 1) { X.globalAlpha = a - 1; X.drawImage(c, -GP / 2, -GP / 2); } }
    else { const sj = 1 - 0.94 * vit, W = vit * vit * 8; for (let n = 0; n < 20; n++) { const l = n / 20 * Math.min(1, vit * 1.6); X.save(); X.globalAlpha = Math.min(1, a) * (n ? 0.034 * Math.min(1, vit * 5) : 1 - 0.68 * Math.min(1, vit * 2.5)) * (1 - 0.35 * vit); X.rotate(pov + W - l * 1.15); X.scale(S * sj * (1 + l * 0.34), S * sj * (1 + l * 0.34)); X.drawImage(c, -GP / 2, -GP / 2); X.restore(); } }
    X.restore();
  };
  G.tochka = (i, px, py, rad, szh, pov) => { const [u, v] = mesto(i), s = Math.sin(pov), co = Math.cos(pov); return [px + (u * co - v * s) * rad, py + (u * s + v * co) * rad * szh]; };
  return G;
}
;(globalThis.__sb || (globalThis.__sb = {}))['09f02c9'] = 1;
