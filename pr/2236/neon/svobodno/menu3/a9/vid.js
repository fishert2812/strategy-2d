// vid.js — свет неба. Тяжёлое (фон, пыль, кольцо, галактика) рисуется один раз в свои холсты; живые только звёзды и искры.
import { svet } from '../osnova/osnova.js';
import { SEK, rnd, gaus, skrut } from './nebo.js';
export const TAU = 6.28318, zazh = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), pl = t => { t = zazh(t); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, vyh = t => 1 - Math.pow(1 - zazh(t), 3);
const DP = Math.min(2, devicePixelRatio || 1);
export const holstik = (w, h = w) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * DP); c.height = Math.ceil(h * DP); const x = c.getContext('2d'); x.scale(DP, DP); return { c, x, w, h }; };

export function fon(H) { // глубокое небо
  const { c, x, w, h } = holstik(H.w, H.h), r = rnd(4); let g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#04050d'); g.addColorStop(0.45, '#080a1c'); g.addColorStop(1, '#03040b'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) { const t = r(), px = w * (t * 1.3 - 0.15) + gaus(r) * 50, py = h * (0.80 - t * 0.72) + gaus(r) * 90; svet2(x, px, py, 70 + r() * 130, ['#2b2f7a', '#1d3f73', '#4a2470', '#16345a'][i % 4], 0.10); }
  for (let i = 0; i < 420; i++) { const k = Math.pow(r(), 7); x.globalAlpha = 0.10 + r() * 0.3 + k * 0.4; x.fillStyle = r() < 0.7 ? '#cfd8ff' : '#ffe6c8'; const s = 0.5 + r() * 0.5 + k * 1.1; x.beginPath(); x.arc(r() * w, r() * h, s, 0, 7); x.fill(); }
  x.globalAlpha = 1; g = x.createRadialGradient(w / 2, h * 0.45, h * 0.25, w / 2, h * 0.45, h * 0.72); g.addColorStop(0, '#0000'); g.addColorStop(1, '#010208c0'); x.fillStyle = g; x.fillRect(0, 0, w, h); return c;
}
const dym = {}; // дымка без белого ядра
export function svet2(x, px, py, r, cv, a = 1) { let s = dym[cv]; if (!s) { s = dym[cv] = document.createElement('canvas'); s.width = s.height = 128; const q = s.getContext('2d'), g = q.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, cv + Math.round(255 * Math.pow(1 - i / 8, 2.1)).toString(16).padStart(2, '0')); q.fillStyle = g; q.fillRect(0, 0, 128, 128); } const o = x.globalCompositeOperation, b = x.globalAlpha; x.globalCompositeOperation = 'lighter'; x.globalAlpha = b * a; x.drawImage(s, px - r, py - r, r * 2, r * 2); x.globalAlpha = b; x.globalCompositeOperation = o; }

const zvS = {};
function spZv(cv) { // звезда: белое сердце, цветной ореол, тонкие лучи
  if (zvS[cv]) return zvS[cv]; const { c, x } = holstik(160), g = x.createRadialGradient(80, 80, 0, 80, 80, 80); x.globalCompositeOperation = 'lighter';
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.055, '#ffffff'); g.addColorStop(0.10, cv + 'd0'); g.addColorStop(0.2, cv + '58'); g.addColorStop(0.45, cv + '1c'); g.addColorStop(1, cv + '00'); x.fillStyle = g; x.fillRect(0, 0, 160, 160);
  return zvS[cv] = c;
}
const luS = {}; function spLu(cv) { if (luS[cv]) return luS[cv]; const { c, x } = holstik(160); x.globalCompositeOperation = 'lighter'; x.translate(80, 80); for (let k = 0; k < 4; k++) { const L = k % 2 ? 56 : 78, g = x.createLinearGradient(0, 0, L, 0); g.addColorStop(0, '#ffffffee'); g.addColorStop(0.25, cv + '88'); g.addColorStop(1, cv + '00'); x.fillStyle = g; x.beginPath(); x.moveTo(0, -1.3); x.lineTo(L, 0); x.lineTo(0, 1.3); x.fill(); x.rotate(TAU / 4); } return luS[cv] = c; }
export function zvezda(x, px, py, n, cv, t, a = 1, k = 1) {
  const r = (17 + Math.min(n, 14) * 2) * k, m = 0.92 + 0.08 * Math.sin(t * 1.7 + px * 3), o = x.globalCompositeOperation, b = x.globalAlpha; x.globalCompositeOperation = 'lighter'; x.globalAlpha = b * a * m; x.drawImage(spZv(cv), px - r, py - r, r * 2, r * 2);
  if (n >= 7) { const L = r * (0.75 + n * 0.035); x.globalAlpha = b * a * m * 0.75; x.drawImage(spLu(cv), px - L, py - L, L * 2, L * 2); } x.globalAlpha = b; x.globalCompositeOperation = o;
}
let sol = null; export function solnce(x, px, py, k, t, a = 1) { // твоя звезда
  if (!sol) { sol = holstik(240); const q = sol.x, r = rnd(9); q.globalCompositeOperation = 'lighter'; svet2(q, 120, 120, 119, '#0a7f9c', 0.7); svet2(q, 120, 120, 70, '#25c8f0', 0.95); for (let i = 0; i < 260; i++) { const a = r() * TAU, d = 23 + Math.abs(gaus(r)) * 7; svet2(q, 120 + Math.cos(a) * d, 120 + Math.sin(a) * d, 3 + r() * 7, '#6fe8ff', 0.10); } const g = q.createRadialGradient(114, 112, 2, 120, 120, 24); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#d6fbff'); g.addColorStop(0.8, '#3fd0f0'); g.addColorStop(0.92, '#8ff0ff'); g.addColorStop(1, '#4fe3ff00'); q.fillStyle = g; q.fillRect(80, 80, 80, 80); }
  const m = k * (1 + 0.015 * Math.sin(t * 1.3)) * 120, b = x.globalAlpha, o = x.globalCompositeOperation; x.globalCompositeOperation = 'lighter'; x.globalAlpha = b * a; x.drawImage(sol.c, px - m, py - m, m * 2, m * 2);
  x.globalAlpha = b * a * 0.5; x.save(); x.translate(px, py); x.rotate(t * 0.05); x.drawImage(spLu('#4fe3ff'), -58 * k, -58 * k, 116 * k, 116 * k); x.restore(); x.globalAlpha = b; x.globalCompositeOperation = o;
}
let dy = null; export function dyra(x, px, py, k, a = 1) { // Сердце галактики: тьма в золотом кольце
  if (!dy) { dy = holstik(260); const q = dy.x; q.translate(130, 130); svet2(q, 0, 0, 128, '#ff9d3c', 0.75); svet2(q, 0, 0, 70, '#ffd08a', 1); svet2(q, 0, 0, 46, '#fff0d0', 0.8); q.save(); q.rotate(-0.34); q.scale(1, 0.13); svet2(q, 0, 0, 122, '#ffc678', 1); svet2(q, 0, 0, 80, '#fff4dc', 1); q.restore();
    q.fillStyle = '#020207'; q.beginPath(); q.arc(0, 0, 19, 0, 7); q.fill(); q.globalCompositeOperation = 'lighter'; for (const [w, c] of [[12, '#ff9a3c22'], [6, '#ffbe6a66'], [2.6, '#fff0cfff']]) { q.lineWidth = w; q.strokeStyle = c; q.beginPath(); q.arc(0, 0, 21, 0, 7); q.stroke(); }
    q.save(); q.rotate(-0.34); q.scale(1, 0.075); q.beginPath(); q.rect(-122, 0, 244, 122); q.clip(); svet2(q, 0, 0, 100, '#fff0d0', 1); q.restore(); }
  const m = 130 * k, b = x.globalAlpha; x.globalAlpha = b * a; x.drawImage(dy.c, px - m, py - m, m * 2, m * 2); x.globalAlpha = b;
}
const tochki = (x, v, f, R, m = 1) => { x.globalCompositeOperation = 'lighter'; for (const p of v) { const [a, b] = f(p); x.globalAlpha = p.a * m; x.fillStyle = p.cv; const s = p.w; x.fillRect(a * R - s / 2, b * R - s / 2, s, s); } x.globalAlpha = 1; };
export const yadroPyl = (() => { const r = rnd(31), v = []; for (let i = 0; i < 700; i++) { const q = Math.abs(gaus(r)) * 0.17 + 0.02, a = r() * TAU; const k = Math.floor(i / 700 * 80), st = (i % 2 ? 1 : -1), u = ugolKolca(k + r()) * st; const rr = 1 + gaus(r) * 0.02; v.push({ x: Math.sin(u) * rr, y: -Math.cos(u) * rr, gx: q * Math.cos(a), gy: q * Math.sin(a), cv: ['#ffd9a0', '#ffffff', '#ffb866', '#ffe9cc'][i % 4], a: 0.25 + r() * 0.6, w: 0.7 + r() * 1.1, b: -9, sek: Math.min(4, Math.floor(k / 16)) }); } return v; })();
export function ugolKolca(n) { return n >= 80 ? Math.PI : n * (Math.PI - 0.3) / 79; } // от верха в обе стороны; последний бой держит разрыв внизу

export function sloi(N, L) { // холсты неба этого игрока
  const Z = { R: L.R }, R = L.R, S = N.s;
  Z.nebo = () => { const h = Z.n = holstik(R * 2.6); h.x.translate(R * 1.3, R * 1.3); S.iskry.forEach((q, i) => { if (!q.g) Z.iskra(q, i); }); for (const t of S.tuman) Z.tuman(t); return h; };
  Z.iskra = (q, i) => { const x = Z.n.x, g = N.gusto(q, i); svet2(x, q.x * R, q.y * R, R * 0.30, N.cvet(q.b), 0.085 * g); svet2(x, q.x * R, q.y * R, R * 0.12, N.cvet(q.b), 0.12 * g); tochki(x, N.pyl(q, i), p => [p.x, p.y], R, 0.35 + 0.65 * g); };
  Z.tuman = t => { const gal = S.final, x = gal ? Z.g.x : Z.n.x, r = rnd(Math.round(t.x * 1e4)); for (let i = 0; i < 9; i++) svet2(x, (t[gal ? 'gx' : 'x'] + gaus(r) * 0.09) * R, (t[gal ? 'gy' : 'y'] + gaus(r) * 0.07) * R, R * (0.13 + r() * 0.16), i % 3 ? '#ff4f8b' : '#b04fff', 0.10); };
  Z.gal = (vse = true) => { const h = Z.g = holstik(R * 3); h.x.translate(R * 1.5, R * 1.5); const x = h.x; svet2(x, 0, 0, R * 1.35, '#4a4fd0', 0.34); svet2(x, 0, 0, R * 0.8, '#ff9d6a', 0.42); svet2(x, 0, 0, R * 0.46, '#ffdcae', 0.9); { const r = rnd(8), v = []; for (let i = 0; i < 2600; i++) { const d = 0.12 + 1.12 * Math.pow(r(), 0.8), a = (i % 2) * Math.PI + Math.PI / 2 + skrut(d) + gaus(r) * (i % 3 ? 0.34 : 0.8); v.push({ gx: d * Math.cos(a), gy: d * Math.sin(a), cv: ['#aab4ff', '#ffe2c0', '#ffffff', '#8f9cff'][i % 4], a: (0.1 + 0.45 * r() * r()) * Math.min(1, 1.6 - d), w: 0.6 + r() * 0.8 }); } tochki(x, v, p => [p.gx, p.gy], R); for (let i = 0; i < 90; i++) { const d = 0.2 + 0.9 * r(), a = (i % 2) * Math.PI + Math.PI / 2 + skrut(d) + gaus(r) * 0.2; svet2(x, d * Math.cos(a) * R, d * Math.sin(a) * R, R * (0.16 + 0.12 * r()), i % 3 ? '#6f7cff' : '#c9a0ff', 0.055); } } S.iskry.forEach((q, i) => Z.iskraG(q, i)); tochki(x, yadroPyl, p => [p.gx, p.gy], R); for (const t of S.tuman) if (t.gx != null) Z.tuman(t); return h; };
  Z.iskraG = (q, i) => { const x = Z.g.x, v = N.pyl(q, i, 30), c = N.cvet(q.b), g = N.gusto(q, i); for (const p of [v[0], v[7]]) svet2(x, p.gx * R, p.gy * R, R * 0.2, c, 0.13 * g); tochki(x, v, p => [p.gx, p.gy], R); };
  // кольцо пути: каждый бой — своя доля света, яркость от ★ этого боя
  Z.kolco = () => { Z.k = holstik(R * 2.6); Z.k.x.translate(R * 1.3, R * 1.3); Z.kN = 0; };
  Z.kolcoDo = n => { const x = Z.k.x; x.globalCompositeOperation = 'lighter'; for (; Z.kN < n; Z.kN++) { const i = Z.kN, b = N.I.D.boi[i], a0 = ugolKolca(i), a1 = ugolKolca(i + 1), zv = N.I.st.zv[b.k] || b.zv, r = rnd(i + 200), kr = i === 79 ? 5 : 1;
      for (const s of [1, -1]) { for (let j = 0; j < kr; j++) { const u = mix(a0, a1, (j + 0.5) / kr) * s; svet2(x, Math.sin(u) * R, -Math.cos(u) * R, R * 0.13, SEK[b.sektor], 0.10 + zv * 0.05); svet2(x, Math.sin(u) * R, -Math.cos(u) * R, R * 0.055, '#ffd59a', 0.18 + zv * 0.10); }
        x.lineCap = 'round'; x.strokeStyle = '#fff0d2'; x.globalAlpha = 0.10 + zv * 0.12; x.lineWidth = 0.6 + zv * 0.45; x.beginPath(); const p = -Math.PI / 2 + a0 * s, q = -Math.PI / 2 + a1 * s; x.arc(0, 0, R, Math.min(p, q), Math.max(p, q)); x.stroke(); x.globalAlpha = 1;
        const v = []; for (let k = 0; k < 17 * kr; k++) { const u = mix(a0, a1, r()) * s, rr = 1 + gaus(r) * (k % 4 ? 0.022 : 0.06); v.push({ x: Math.sin(u) * rr, y: -Math.cos(u) * rr, cv: k % 3 ? '#ffe2b0' : SEK[b.sektor], a: 0.2 + r() * 0.6, w: 0.6 + r() }); } tochki(x, v, p => [p.x, p.y], R); } } };
  Z.kolco(); return Z;
}
// галактика лежит под углом: общий поворот, наклон, крен
export const NAKL = 0.6, KREN = -0.42, KG = 1.14;
export function vGal(L, x, y, q, phi) { const c = Math.cos(phi), s = Math.sin(phi), k = L.R * mix(1, KG, q), a = (x * c - y * s) * k, b = (x * s + y * c) * k * mix(1, NAKL, q), u = KREN * q, cu = Math.cos(u), su = Math.sin(u); return [L.cx + a * cu - b * su, L.cy + a * su + b * cu]; }
export function izGal(L, px, py, phi) { let a = px - L.cx, b = py - L.cy; const cu = Math.cos(-KREN), su = Math.sin(-KREN), u = (a * cu - b * su) / (L.R * KG), v = (a * su + b * cu) / (L.R * KG * NAKL), c = Math.cos(-phi), s = Math.sin(-phi); return [u * c - v * s, u * s + v * c]; }
export function sloiG(x, Z, L, phi, a = 1, k = 1) { const o = x.globalCompositeOperation, b = x.globalAlpha; x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = b * a; x.translate(L.cx, L.cy); x.rotate(KREN); x.scale(KG * k, KG * NAKL * k); x.rotate(phi); x.drawImage(Z.g.c, -L.R * 1.5, -L.R * 1.5, L.R * 3, L.R * 3); x.restore(); x.globalCompositeOperation = o; x.globalAlpha = b; }
export function sloj(x, h, L, a = 1, k = 1, ug = 0) { const b = x.globalAlpha, o = x.globalCompositeOperation; x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = b * a; x.translate(L.cx, L.cy); x.rotate(ug); x.scale(k, k); x.drawImage(h.c, -h.w / 2, -h.w / 2, h.w, h.w); x.restore(); x.globalAlpha = b; x.globalCompositeOperation = o; }

// ── места на небе: другие способы играть ──
let dg = null; export function galDruga(x, px, py, t, k) {
  if (!dg) { dg = holstik(120); const q = dg.x, r = rnd(15), v = []; q.translate(60, 60); svet2(q, 0, 0, 50, '#ff3d8b', 0.45); svet2(q, 0, 0, 18, '#ffd0e2', 0.9); for (let i = 0; i < 900; i++) { const d = 0.06 + r() * 0.86, a = (i % 2) * Math.PI + skrut(d) * 1.15 + gaus(r) * 0.24; v.push({ x: d * Math.cos(a), y: d * Math.sin(a), cv: ['#ff6ba6', '#ffc1da', '#c06bff'][i % 3], a: (0.25 + r() * 0.7) * (1.1 - d), w: 0.6 + r() }); } tochki(q, v, p => [p.x, p.y], 50); }
  x.save(); x.translate(px, py); x.rotate(0.5); x.scale(k, k * 0.66); x.rotate(t * 0.06); x.globalCompositeOperation = 'lighter'; x.drawImage(dg.c, -60, -60, 120, 120); x.restore();
}
export function brosok(x, px, py, t, k) { // искра оттягивается и срывается
  const f = (t % 3.4) / 3.4, dx = 0.8, dy = -0.6; let d, a = 1, s = 1; if (f < 0.5) d = -15 * pl(f / 0.5); else if (f < 0.66) { const u = (f - 0.5) / 0.16; d = -15 + 62 * u * u; a = 1 - u * u; s = 1 - 0.4 * u; } else { d = 0; a = pl((f - 0.7) / 0.25); }
  svet2(x, px, py, 40 * k, '#2c9fd0', 0.32); svet2(x, px, py, 16 * k, '#8fe6ff', 0.25 + (f < 0.5 ? 0.35 * f : 0)); zvezda(x, px + dx * d * k, py + dy * d * k, 9, '#8fe6ff', t, a, 0.85 * s * k);
}
export function roj(x, px, py, t, k) { // стая искр
  svet2(x, px, py, 44 * k, '#7a5cff', 0.34); for (let i = 0; i < 44; i++) { const u = t * 0.8 - i * 0.045, w = i * 2.399, R = 21 + 7 * Math.sin(t * 0.7 + i), a = u * 1.3 + Math.sin(u * 0.7) * 1.4; svet(x, px + k * (Math.cos(a) * R + Math.cos(w + t) * 7), py + k * (Math.sin(a * 1.0 + 0.5) * R * 0.72 + Math.sin(w + t * 1.2) * 6), (3.2 + (i % 4)) * k, i % 3 ? '#c4adff' : '#8fe6ff', 0.9); }
}
