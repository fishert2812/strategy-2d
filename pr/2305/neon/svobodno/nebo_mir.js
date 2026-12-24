// nebo_mir.js — планета дома, посчитанная по точкам: лицо мира по сектору и номеру боя, свет на шаре, доля света игрока. Из пробы menu3/a7 (победа конкурса 22.12).
// Лицо мира считается частями (gotovit) заранее: разом оно держало кадр 0,1–0,4 с. Пока лицо не готово, dom_neba.js рисует на его месте огонь.
import { fbm } from './nebo_dyra.js?b=cc64e74';
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const LENTY = [['#141a42', '#3a4fae', '#8ea4ff', '#eef1ff'], ['#1f0d08', '#73371c', '#cc7d43', '#ffe3b8'], ['#04202f', '#0c5f72', '#3dcdb6', '#ecfff5'], ['#2f1a06', '#94601f', '#e6b65c', '#fff2d4'], ['#14070b', '#38101a', '#e2452c', '#ffd98a']].map(l => l.map(hex));
const TW = 512, TH = 256, lica = new Map(), MAKS = 14; // помним лица 14 миров (по 0,5 МБ), старые уходят; на доме их бывает 10: соперник, друг, 4 режима, завтрашняя пара — меньше места, и лица считались бы заново без конца
function ryad(T, v) { // одна строка лица: полосы, камень, океан, золото, лава — по сектору; семя — номер боя
  const { i, sek, d } = T, L = LENTY[sek], s = i * 5.37 + 2, ch = 5 + (i * 7 % 5), kr = 1.6 + (i * 3 % 4) * 0.25, la = (v / TH - 0.5) * Math.PI, y = Math.sin(la), c = Math.cos(la);
  for (let u = 0, q = v * TW * 4; u < TW; u++, q += 4) {
    const lo = u / TW * Math.PI * 2, x = Math.cos(lo) * c, z = Math.sin(lo) * c, w = fbm(x * kr + s, y * kr, z * kr, 4); let t, e = 0;
    if (sek === 0) t = 0.5 + 0.34 * Math.sin(y * ch + w * 5) + (fbm(x * 5, y * 11 + s, z * 5, 3) - 0.5) * 0.55;
    else if (sek === 1) { const r = Math.abs(fbm(x * 3.4 + w, y * 3.4 + s, z * 3.4, 5) - 0.5) * 2; t = w * 0.95 - 0.02 + (0.5 - r) * 0.45; }
    else if (sek === 2) t = (fbm(x * 2.4 + w * 2.6 + s, y * 3 + w * 2, z * 2.4, 5) - 0.24) * 1.75;
    else if (sek === 3) t = 0.5 + 0.3 * Math.sin(y * (ch + 6) + w * 4.4) + (fbm(x * 4, y * 16 + s, z * 4, 3) - 0.5) * 0.7;
    else { const r = 1 - Math.abs(fbm(x * 2.6 + w * 1.4, y * 2.6 + s, z * 2.6, 5) - 0.5) * 2; e = Math.pow(Math.max(0, r), 14) * 1.15; t = 0.05 + w * 0.42 + e * 0.75; }
    t = Math.min(0.999, Math.max(0, t)) * 3; const k = Math.floor(t), f = t - k; for (let m = 0; m < 3; m++) d[q + m] = L[k][m] + (L[Math.min(3, k + 1)][m] - L[k][m]) * f; d[q + 3] = Math.min(255, e * 255);
  }
}
const lico = (i, sek) => { const k = i + '_' + sek; let T = lica.get(k); if (T) { lica.delete(k); lica.set(k, T); return T; } T = { i, sek, d: new Uint8Array(TW * TH * 4), v: 0 }; lica.set(k, T); if (lica.size > MAKS) lica.delete(lica.keys().next().value); return T; };
export const gotov = (i, sek) => { const T = lica.get(i + '_' + sek); return !!T && T.v >= TH; };
export function gotovit(i, sek, ms) { const T = lico(i, sek), do_ = performance.now() + ms; while (T.v < TH && performance.now() < do_) ryad(T, T.v++); return T.v >= TH; } // считать не дольше ms; true — лицо готово
const karty = {};
export function karta(D) { // шар размера D: для каждой точки — куда смотрит поверхность и какое место лица видно
  if (karty[D]) return karty[D]; const R = D / 2 - 1.5, a = [], ct = Math.cos(0.42), st = Math.sin(0.42);
  for (let j = 0; j < D; j++) for (let i = 0; i < D; i++) { const x = (i + 0.5 - D / 2) / R, y = (j + 0.5 - D / 2) / R, r = Math.hypot(x, y); if (r > 1 + 1 / R) continue; const q = Math.min(1, r), z = Math.sqrt(Math.max(0, 1 - q * q)), X = x * ct + y * st, Y = -x * st + y * ct; a.push(j * D + i, Math.floor((Math.atan2(X, z) / (Math.PI * 2) + 1) * TW), Math.min(TH - 1, Math.floor((Math.asin(Math.max(-1, Math.min(1, Y))) / Math.PI + 0.5) * TH)), x, y, z, Math.min(1, Math.max(0, (1 + 1 / R - r) * R)) * 255, Math.pow(1 - z, 2.6)); }
  return karty[D] = new Float32Array(a);
}
// o: { i, sek, spin, cv: [r, g, b] — чей свет, kt — насколько мир окрашен хозяином, yark, amb — свет в тени, zhar — свет трещин, zarya 0…1 — доля шара под светом игрока }
export function shar(o, D) {
  const T = lico(o.i, o.sek); if (T.v < TH) return null; const k = 's' + D, h = o[k] || (o[k] = (c => { c.width = c.height = D; const x = c.getContext('2d'); return { c, x, im: x.createImageData(D, D), kl: '' }; })(document.createElement('canvas')));
  const [cr, cg, cb] = o.cv, kt = o.kt, sp = Math.floor((o.spin || 0) * TW), ya = o.yark || 1, zh = o.zhar == null ? 0.9 : o.zhar, za = o.zarya || 0, amb = o.amb == null ? 0.07 : o.amb, kl = [T.i, T.sek, sp, cr | 0, cg | 0, cb | 0, kt.toFixed(2), ya.toFixed(2), za.toFixed(3)].join(); if (h.kl === kl) return h.c; h.kl = kl; // мир повернулся меньше чем на точку — кадр прежний, телефон не считает
  const d = h.im.data, K = karta(D), t = T.d, cf = 2 * za - 1, sf = Math.sqrt(Math.max(0, 1 - cf * cf));
  for (let n = 0; n < K.length; n += 8) {
    const p = K[n] * 4, q = (K[n + 2] * TW + ((K[n + 1] + sp) & (TW - 1))) * 4, x = K[n + 3], y = K[n + 4], z = K[n + 5];
    let r = t[q], g = t[q + 1], b = t[q + 2]; const e = t[q + 3] / 255, l = (r * 0.35 + g * 0.45 + b * 0.2) * 1.5 / 255 + 0.05;
    r += (cr * l - r) * kt; g += (cg * l - g) * kt; b += (cb * l - b) * kt;
    let s = -0.5 * x - 0.5 * y + 0.7 * z; s = s > 0 ? s : 0; s = amb + s * 1.2; const f = K[n + 7] * (0.45 + 0.75 * s); s = (s + e * zh) * ya;
    r = r * s + cr * f; g = g * s + cg * f; b = b * s + cb * f;
    if (za > 0) { const v = (0.94 * y - 0.34 * x) * sf + z * cf + (l - 0.4) * 0.05; let m = v / 0.16 + 0.5; m = m < 0 ? 0 : m > 1 ? 1 : m; m = m * m * (3 - 2 * m); const li = Math.exp(-v * v * 260) * 0.45 * z, sv = 0.35 + 0.85 * Math.max(0, v); r += (30 * l * 1.7 * sv - r) * m * 0.9 + li * 90; g += (215 * l * 1.7 * sv + 14 - g) * m * 0.9 + li * 215; b += (250 * l * 1.7 * sv + 26 - b) * m * 0.9 + li * 255; }
    d[p] = r; d[p + 1] = g; d[p + 2] = b; d[p + 3] = K[n + 6];
  }
  h.x.putImageData(h.im, 0, 0); return h.c;
}
;(globalThis.__sb || (globalThis.__sb = {}))['cc64e74'] = 1;
