// Карта-галактика (Роман 11.12 12:10 и 12:11 UTC+8): блок — одна звезда-система, внутри неё уровни — звёзды поменьше;
// пять рукавов вокруг Сердца построены по образцу настоящих галактик, звёзды систем — настоящие звёзды (galaktika.json).
// Три глубины: вся сеть (галактика) → сектор (рукав) → система (блок). Переходы — камерой с растворением.
// Модуль рисует на своём холсте поверх окна карты и сам не трогает прогресс: играть и переигрывать просит main.js
// через o.naIgrat() и o.naVybor(ключ). Числа и слова — galaktika.json. Партию модуль не трогает.

import { urovnejIz } from './blok.js';
import { uroven } from './urovni.js';
const TAU = Math.PI * 2;
const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const rgba = (c, a) => { const [r, g, b] = Array.isArray(c) ? c : hex(c); return `rgba(${r | 0},${g | 0},${b | 0},${a})`; };
const smes = (a, b, k) => { const A = Array.isArray(a) ? a : hex(a), B = Array.isArray(b) ? b : hex(b); return A.map((x, i) => x + (B[i] - x) * k); };
const TEN_SLOI = Array.from({ length: 16 }, (_, i) => [4.6 - i * 0.24, 0.07 + i * 0.012]); // тень чужих рукавов: много тонких слоёв, без ступенек по краю
const vHex = c => '#' + c.map(v => Math.round(zaj(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const lerp = (a, b, k) => a + (b - a) * k, zaj = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const plavno = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, vyhod = t => 1 - Math.pow(1 - t, 3), vhod = t => t * t * t;
export function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const tx = (s, v = {}) => String(s).replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
export const klyuch = (blok, ur) => blok + '.' + (ur + 1);
export const izKlyucha = k => k.includes('.') ? { blok: +k.split('.')[0], uroven: +k.split('.')[1] - 1, boss: 0 } : { blok: 3 * +k.slice(1) + 1, uroven: 0, boss: +k.slice(1) };

// ── Геометрия: рукава-спирали и места систем (чистые функции, их проверяет test_galaktika.mjs) ──
export function rukava(G) {
  return G.rukava.map((R, i) => {
    const naruzhu = Math.PI / 2 + i * TAU / 5, rb = R.bar > 0 ? R.bar : R.r0, U = Math.log(R.r1 / rb), N = 220, du = U / N;
    const shagU = f => (R.shag + ((R.shag2 == null ? R.shag : R.shag2) - R.shag) * f + (R.izlom || 0) * Math.sin(f * Math.PI * (R.izlomov || 3))) * Math.PI / 180; // шаг спирали меняется вдоль рукава: M51 закручивается к спутнику, M101 идёт изломами
    const th = [0]; for (let j = 1; j <= N; j++) th.push(th[j - 1] + du / Math.tan(shagU((j - 0.5) / N))); const L = th[N], th0 = naruzhu - L, pts = [];
    if (R.bar > 0) for (let j = 0; j <= 40; j++) { const r = lerp(0.02, rb, j / 40); pts.push({ x: r * Math.cos(th0), y: r * Math.sin(th0) }); } // перемычка NGC 1300 / M83: прямая от ядра
    for (let j = R.bar > 0 ? 1 : 0; j <= N; j++) { const a = th0 + th[j], r = rb * Math.exp(du * j); pts.push({ x: r * Math.cos(a), y: r * Math.sin(a) }); }
    const d = [0]; for (let j = 1; j < pts.length; j++) d.push(d[j - 1] + Math.hypot(pts[j].x - pts[j - 1].x, pts[j].y - pts[j - 1].y));
    const dl = d[d.length - 1]; pts.forEach((p, j) => { const a = pts[Math.max(0, j - 1)], b = pts[Math.min(pts.length - 1, j + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; p.tx = (b.x - a.x) / l; p.ty = (b.y - a.y) / l; p.nx = -p.ty; p.ny = p.tx; p.t = d[j] / dl; });
    return { R, i, sek: i + 1, pts, dl };
  });
}
export function naRukave(ar, t) { // точка рукава по доле длины: 0 — у ядра, 1 — внешний конец
  const P = ar.pts, x = zaj(t) * (P.length - 1); let lo = 0, hi = P.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m].t <= zaj(t)) lo = m; else hi = m; }
  const a = P[lo], b = P[hi], k = b.t > a.t ? (zaj(t) - a.t) / (b.t - a.t) : 0; void x;
  return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), nx: lerp(a.nx, b.nx, k), ny: lerp(a.ny, b.ny, k), tx: lerp(a.tx, b.tx, k), ty: lerp(a.ty, b.ty, k) };
}
export function mesta(G, AR) { // 15 систем и 5 стражей: блок 1 сектора у внешнего края рукава, страж у Сердца
  const sis = [], str = [];
  AR.forEach((ar, q) => {
    G.mesta.bloki.forEach((t, i) => { const b = q * 3 + i + 1, p = naRukave(ar, t); sis.push({ k: 'b' + b, blok: b, sek: q + 1, x: p.x, y: p.y, Z: G.sistemy[b - 1] }); });
    const p = naRukave(ar, G.mesta.straz); str.push({ k: 'с' + (q + 1), boss: q + 1, sek: q + 1, x: p.x, y: p.y, Z: G.strazhi[q] });
  });
  return { sis, str };
}
// Состояние похода по neon_blok и neon_zv_urovni: что пройдено, где игрок, звёзды уровней и среднее по системе. T — galaktika.json → urovnej (уровней в блоке).
export function sost(blk, zv, T) {
  const b = blk || { blok: 1, uroven: 0, boss: 0 }, konec = b.blok >= 16 && !b.boss, strazhi = konec ? 5 : b.boss ? b.boss - 1 : Math.floor((b.blok - 1) / 3);
  const tek = konec ? null : b.boss ? 'с' + b.boss : klyuch(b.blok, b.uroven);
  const sis = n => n < b.blok ? 'gorit' : n === b.blok && !b.boss && !konec ? 'tek' : 'zakr', straz = q => q <= strazhi ? 'gorit' : b.boss === q ? 'tek' : 'zakr';
  const ur = (n, u) => { const s = sis(n); return s !== 'tek' ? s : u < b.uroven ? 'gorit' : u === b.uroven ? 'tek' : 'zakr'; };
  const zvUr = (n, u) => ur(n, u) === 'gorit' ? Math.max(1, Math.min(3, (zv || {})[klyuch(n, u)] || 0)) : 0;
  const srednee = n => { let s = 0, m = 0; for (let u = 0; u < urovnejIz(T, n); u++) { const z = zvUr(n, u); if (z) { s += z; m++; } } return m ? s / m : 0; };
  return { tek, strazhi, konec, n: b => urovnejIz(T, b), sis, straz, ur, zvUr, srednee, sekOtkryt: q => q - 1 <= strazhi, faza: b.boss ? b.faza || 0 : 0 };
}

// Уровни системы b (их n) вокруг звезды в миг t: орбиты ровным шагом, звёзды разведены золотым углом и идут вокруг все вместе,
// каждая качается на своей орбите на ±kolebanie — соседи не сходятся (test_galaktika.mjs). ox, oy — полуоси внешней орбиты в точках окна.
const u0seed = k => { let h = 7; for (const ch of String(k)) h = (h * 31 + ch.charCodeAt(0)) | 0; return h; };
export function orbityUrovnej(V, b, n, ox, oy, t) { const rs = mulberry32(b * 977 + 13), f0 = rs() * TAU, nap = rs() < 0.5 ? 1 : -1, zol = Math.PI * (3 - Math.sqrt(5)), out = [];
  for (let i = 0; i < n; i++) { const r = lerp(V.orbity[0], V.orbity[1], n > 1 ? i / (n - 1) : 0), f = f0 + nap * (i * (V.spiral_shag || zol) + TAU * t / V.obhod_s) + V.kolebanie * Math.sin(TAU * t / V.period_s[i % V.period_s.length] + 1.7 * i);
    out.push({ x: ox * r * Math.cos(f), y: oy * r * Math.sin(f), f, rx: ox * r, ry: oy * r, nap }); }
  return out; }
// Имя уровня длиннее dl точек — в две строки, разрыв у пробела ближе к середине.
export const stroki = (im, dl, shir) => { if (shir(im) <= dl || !im.includes(' ')) return [im]; let b = -1; for (let k = 0; k < im.length; k++) if (im[k] === ' ' && (b < 0 || Math.abs(k - im.length / 2) < Math.abs(b - im.length / 2))) b = k; return [im.slice(0, b), im.slice(b + 1)]; };
// Где подписать имя уровня i (рамка w × h): над звездой, под ней, сбоку или наискосок — первое место, где надпись не ложится
// на соседей, их ★★★ под ними и звезду системы. zv: [{ x, y, r }] в точках окна. Ответ — середина рамки и запас до ближней помехи.
export function mestoPodpisi(zv, i, w, h, c, Wok, verh = -1e9) { const m = zv[i], bok = m.r * 3.4 + 8 + w / 2, vy = m.y - m.r * 3.4 - 6 - h / 2, ny = m.y + m.r * 3.4 + 6 + h / 2;
  const kand = [[m.x, vy], [m.x, ny], [m.x + bok, m.y], [m.x - bok, m.y], [m.x + w / 2, vy], [m.x - w / 2, vy], [m.x + w / 2, ny], [m.x - w / 2, ny]].map(([x, y]) => [zaj(x, w / 2 + 6, Wok - w / 2 - 6), y]);
  const krug = (x, y, q) => Math.hypot(Math.max(0, Math.abs(q.x - x) - w / 2), Math.max(0, Math.abs(q.y - y) - h / 2)) - q.r;
  const zazor = ([x, y]) => { let d = Math.min(krug(x, y, c), krug(x, y, { x: m.x, y: m.y, r: m.r * 3.2 }), y - h / 2 - verh); /* verh — низ заголовка системы: подпись уровня на него не наезжает */ zv.forEach((q, j) => { if (j !== i) d = Math.min(d, Math.max(Math.abs(q.x - x) - w / 2 - 18, y - h / 2 - (q.y + q.r + 22), q.y - q.r * 1.6 - (y + h / 2))); }); return d; };
  let k = 0; const z = kand.map(zazor); for (let j = 1; j < kand.length; j++) if (z[j] > z[k] + 4 && (z[k] < 6 || j < 2)) k = j; return { x: kand[k][0], y: kand[k][1], zazor: z[k] }; }

// ── Рисунки: спрайты свечения, лучи, большая звезда, стражи ──
const kesh = new Map();
function svechenie(c, myagko = 1) { const kl = c + myagko; if (kesh.has(kl)) return kesh.get(kl); const s = document.createElement('canvas'), n = 128; s.width = s.height = n; const g = s.getContext('2d'), r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2), C = hex(c);
  r.addColorStop(0, rgba(smes(C, [255, 255, 255], 0.75), 1)); r.addColorStop(0.08 * myagko, rgba(smes(C, [255, 255, 255], 0.3), 0.85)); r.addColorStop(0.25, rgba(C, 0.32)); r.addColorStop(0.55, rgba(C, 0.08)); r.addColorStop(1, rgba(C, 0));
  g.fillStyle = r; g.fillRect(0, 0, n, n); kesh.set(kl, s); return s; }
function oblako(c) { const kl = 'o' + c; if (kesh.has(kl)) return kesh.get(kl); const s = document.createElement('canvas'), n = 64; s.width = s.height = n; const g = s.getContext('2d'), r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2), C = hex(c);
  r.addColorStop(0, rgba(C, 1)); r.addColorStop(0.35, rgba(C, 0.5)); r.addColorStop(0.7, rgba(C, 0.12)); r.addColorStop(1, rgba(C, 0)); g.fillStyle = r; g.fillRect(0, 0, n, n); kesh.set(kl, s); return s; }
function luch(c) { const kl = 'l' + c; if (kesh.has(kl)) return kesh.get(kl); const s = document.createElement('canvas'); s.width = 256; s.height = 8; const g = s.getContext('2d'), r = g.createLinearGradient(0, 0, 256, 0), C = hex(c);
  r.addColorStop(0, rgba(C, 0)); r.addColorStop(0.42, rgba(C, 0.35)); r.addColorStop(0.5, rgba(smes(C, [255, 255, 255], 0.8), 1)); r.addColorStop(0.58, rgba(C, 0.35)); r.addColorStop(1, rgba(C, 0));
  g.fillStyle = r; g.fillRect(0, 2, 256, 4); g.globalAlpha = 0.5; g.fillRect(0, 0, 256, 8); kesh.set(kl, s); return s; }
function svet(ctx, x, y, R, c, a = 1, myagko = 1) { if (R < 0.5 || a <= 0) return; ctx.globalAlpha = a; ctx.drawImage(svechenie(c, myagko), x - R, y - R, 2 * R, 2 * R); ctx.globalAlpha = 1; }
function luchi(ctx, x, y, L, c, a, ug = 0, kos = 0.35) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(ug); ctx.globalAlpha = a; const s = luch(c);
  for (let i = 0; i < 2; i++) { ctx.drawImage(s, -L, -Math.max(1, L * 0.035), 2 * L, Math.max(2, L * 0.07)); ctx.rotate(Math.PI / 2); }
  if (kos) { ctx.globalAlpha = a * kos; ctx.rotate(Math.PI / 4); for (let i = 0; i < 2; i++) { ctx.drawImage(s, -L * 0.55, -1, L * 1.1, 2); ctx.rotate(Math.PI / 2); } }
  ctx.restore(); ctx.globalAlpha = 1; }
function disk(ctx, x, y, R, c, t, krasn) { // звезда крупно: потемнение к краю, грануляция, у красных сверхгигантов — неровный край
  const C = hex(c), g = ctx.createRadialGradient(x - R * 0.18, y - R * 0.2, R * 0.05, x, y, R);
  g.addColorStop(0, rgba(smes(C, [255, 255, 255], krasn ? 0.42 : 0.72), 1)); g.addColorStop(0.55, rgba(smes(C, [255, 255, 255], 0.18), 1)); g.addColorStop(0.9, rgba(smes(C, [40, 10, 0], krasn ? 0.25 : 0.1), 1)); g.addColorStop(1, rgba(smes(C, [20, 0, 0], krasn ? 0.5 : 0.22), 0.95)); /* горячие звёзды темнеют к краю слабее */
  ctx.save(); ctx.beginPath(); for (let j = 0; j <= 64; j++) { const a = j / 64 * TAU, rr = R * (1 + (krasn ? 0.008 * Math.sin(3 * a + t * 0.7) + 0.004 * Math.sin(5 * a - t * 1.1) : 0)); j ? ctx.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)) : ctx.moveTo(x + rr, y); }
  ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 9; j++) { const a = j * 2.39 + t * 0.05 * (j % 2 ? 1 : -1), rr = R * (0.25 + 0.55 * ((j * 0.37) % 1)), bx = x + rr * Math.cos(a), by = y + rr * Math.sin(a), br = R * (krasn ? 0.55 : 0.32) * (0.7 + 0.3 * Math.sin(t * 0.9 + j));
    const q = ctx.createRadialGradient(bx, by, 0, bx, by, br); q.addColorStop(0, rgba(smes(C, [255, 255, 255], 0.5), krasn ? 0.22 : 0.13)); q.addColorStop(1, rgba(C, 0)); ctx.fillStyle = q; ctx.fillRect(bx - br, by - br, 2 * br, 2 * br); }
  ctx.globalCompositeOperation = 'source-over'; const rs = mulberry32(4242); for (let j = 0; j < 70; j++) { const a = rs() * TAU + t * 0.03, rr = R * Math.sqrt(rs()) * 0.95, bx = x + rr * Math.cos(a), by = y + rr * Math.sin(a), br = R * (krasn ? 0.24 : 0.11) * (0.7 + 0.6 * rs()) * (1 - 0.4 * rr / R);
    const q = ctx.createRadialGradient(bx, by, 0, bx, by, br); q.addColorStop(0, rgba(smes(C, [30, 5, 0], 0.55), krasn ? 0.28 : 0.12)); q.addColorStop(1, rgba(C, 0)); ctx.fillStyle = q; ctx.fillRect(bx - br, by - br, 2 * br, 2 * br); } /* ячейки грануляции: тёмные промежутки между яркими пятнами */
  { const e = ctx.createRadialGradient(x, y, R * 0.6, x, y, R * 1.01); e.addColorStop(0, rgba(C, 0)); e.addColorStop(0.75, rgba(smes(C, [25, 4, 0], 0.5), krasn ? 0.2 : 0.12)); e.addColorStop(1, rgba(smes(C, [10, 0, 0], krasn ? 0.5 : 0.4), krasn ? 0.45 : 0.3)); ctx.fillStyle = e; ctx.fillRect(x - R * 1.05, y - R * 1.05, R * 2.1, R * 2.1); } /* потемнение к краю диска */
  ctx.restore(); ctx.globalCompositeOperation = 'lighter'; svet(ctx, x, y, R * 1.35, vHex(smes(C, [255, 255, 255], 0.2)), krasn ? 0.55 : 0.3); /* мягкий ореол по краю: диск не обрезан, как мяч */ ctx.globalCompositeOperation = 'source-over'; }
// Туманности стражей: тяжёлое рисуется один раз в холст (кэш по виду и размеру), кадр кладёт готовый рисунок. Числа — galaktika.json → tuman.
let TU = {};
function shumIz(rnd, n = 12) { const v = Array.from({ length: n * n }, () => rnd()), f = (x, y) => { x = (x % n + n) % n; y = (y % n + n) % n; const i = Math.floor(x), j = Math.floor(y), i2 = (i + 1) % n, j2 = (j + 1) % n, fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(v[j * n + i], v[j * n + i2], sx), lerp(v[j2 * n + i], v[j2 * n + i2], sx), sy); };
  return (x, y) => f(x, y) * 0.55 + f(x * 2.1 + 5.3, y * 2.1 + 1.7) * 0.3 + f(x * 4.3 + 9.1, y * 4.3 + 3.3) * 0.15; }
function tuman(vid, S, n) { const kl = 't' + vid + n; if (kesh.has(kl)) return kesh.get(kl);
  const T = TU[vid], E = T.e, s = document.createElement('canvas'); s.width = s.height = n; const g = s.getContext('2d'), u = n / (2 * E), rnd = mulberry32(T.zerno), sh = shumIz(rnd), sh2 = shumIz(rnd), X = v => n / 2 + v * u;
  const plot = (x, y, k = 1) => zaj((sh(x * k + 3, y * k + 3) - 0.5) * T.kontrast + 0.5), sl = (a, b) => a + (b - a) * rnd(), mix = (a, b, k) => vHex(smes(a, b, zaj(k)));
  const pyatno = (x, y, r, c, a) => { if (a <= 0.002 || r <= 0) return; const p = r * u; g.globalAlpha = Math.min(1, a); g.drawImage(oblako(c), X(x) - p, X(y) - p, 2 * p, 2 * p); };
  const nit = (pts, w, c, a) => { if (pts.length < 2 || a <= 0) return; const [x0, y0] = pts[0], [x1, y1] = pts[pts.length - 1], gr = g.createLinearGradient(X(x0), X(y0), X(x1), X(y1));
    gr.addColorStop(0, rgba(c, 0)); gr.addColorStop(0.3, rgba(c, a)); gr.addColorStop(0.7, rgba(c, a * 0.8)); gr.addColorStop(1, rgba(c, 0)); g.globalAlpha = 1; g.strokeStyle = gr; g.lineCap = 'round';
    for (const [k, al] of [[3, 0.35], [1, 1]]) { g.globalAlpha = al; g.lineWidth = Math.max(0.6, w * k * u); g.beginPath(); g.moveTo(X(x0), X(y0)); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(X(pts[i][0]), X(pts[i][1]), X((pts[i][0] + pts[i + 1][0]) / 2), X((pts[i][1] + pts[i + 1][1]) / 2)); g.lineTo(X(x1), X(y1)); g.stroke(); } };
  const put = (x, y, ug, L, kriv, sh_ = 8) => { const pts = [[x, y]], d = L / sh_; for (let i = 0; i < sh_; i++) { ug += (sh2(x * 1.7 + 11, y * 1.7) - 0.5) * kriv + (rnd() - 0.5) * kriv * 0.3; x += Math.cos(ug) * d; y += Math.sin(ug) * d; pts.push([x, y]); } return pts; };
  const svetlo = () => { g.globalCompositeOperation = 'lighter'; }, temno = () => { g.globalCompositeOperation = 'source-over'; };
  if (vid === 'eta') { // Гомункул: две округлые доли от звезды (оболочка — край ярче, смотрим сквозь толщу), узкая талия, тонкая юбка-диск на экваторе, пыльные волокна; попиксельно один раз в кэш
    const [da, db, dc] = T.dolya, k0 = T.obol, P = T.palitra.map(hex), pal = k => { k = zaj(k) * (P.length - 1); const i = Math.min(P.length - 2, Math.floor(k)), f = k - i; return [0, 1, 2].map(j => P[i][j] + (P[i + 1][j] - P[i][j]) * f); };
    const sh3 = shumIz(rnd, 16), sm = (a, b, x) => { const t = zaj((x - a) / (b - a)); return t * t * (3 - 2 * t); }, tol = Math.sqrt(1 - k0 * k0), im = g.createImageData(n, n), Dd = im.data, [yd, yt, yk] = T.yubka_f;
    const [pr_k, pr_g] = T.prozr, [lk, la_] = T.luchi_v, bel = hex(T.bel_c), mz = T.razmyt;
    for (let py = 0; py < n; py++) for (let px = 0; px < n; px++) { const x = (px + 0.5) / u - E, y = (py + 0.5) / u - E, sg = y >= 0 ? 1 : -1, ax = Math.abs(x), r = Math.hypot(x, y), fi = Math.atan2(y, x);
      const rv = Math.hypot(x / da, (y - sg * dc) / db) * (1 + T.rvan * (sh(x * 2.3 + sg * 7, y * 2.3) - 0.5)), luch = sh3(fi * lk + 40, r * 0.7 + sg * 5), teplo = sh2(x * 1.4 + 9, y * 1.4); let I = 0, B = 0, D = 0;
      if (rv < 1.12) { const rq = Math.min(rv, 0.999), kk = k0 * (1 + 0.08 * (sh2(x * 2.6 + 33, y * 2.6) - 0.5)), ob = (Math.sqrt(1 - rq * rq) - Math.sqrt(Math.max(0, kk * kk - rq * rq) + 0.015) + 0.1225) / tol, obod = Math.pow(zaj(ob), T.obod_st) * sm(1.12, 0.97, rv), m = zaj((sh2(x * 3.2 + 1, y * 3.2) - 0.5) * T.kontrast + 0.5), gr = 1 - Math.abs(2 * sh3(x * 1.9 + 4, y * 1.9 + sg * 3) - 1);
        D = sm(T.pyl_p[0], T.pyl_p[1], gr) * sm(0.35, 0.6, sh(x * 0.9 + 60, y * 0.9)) * sm(1, 0.8, rv); B = T.bel * sm(0.5, 0.85, sh(x * 4.1 + 17, y * 4.1 + sg * 9)) * sm(1, 0.6, rv); /* белёсая пыль внутри доли */
        I = T.yark * (T.osn * sm(1.05, 0.85, rv) + (1 - T.osn) * obod) * (0.6 + 0.4 * m) * (1 + la_ * (luch - 0.5)) * (sg > 0 ? T.blizh : 1) * (1 - T.pyl * D); }
      const ys = yt * (1 + yk * ax), struja = Math.pow(zaj((sh3(Math.atan2(y, ax) * T.yubka_luchi + 70, ax * 0.4) - 0.3) * 1.8), 1.5), Ys = Math.exp(-(y * y) / (ys * ys)) * Math.exp(-ax / yd) * sm(E * 0.92, E * 0.55, ax) * struja * sm(0.12, 0.45, ax); /* юбка — веер тонких радиальных струй */
      const Ic = Math.exp(-(r * r) / (T.yadro * T.yadro)); I = I + T.yubka_a * Ys + Ic;
      let c = pal(Math.min(1, T.cvet[0] + I * T.cvet[1] + (teplo - 0.5) * 0.22)); c = c.map((v, j) => v + (bel[j] - v) * zaj(B)); const bi = (py * n + px) * 4, A = Math.pow(zaj(I * pr_k + B * 0.25), pr_g); Dd[bi] = c[0]; Dd[bi + 1] = c[1]; Dd[bi + 2] = c[2]; Dd[bi + 3] = A * 255; } /* прозрачность несёт яркость: тусклая середина — дымка, сквозь неё небо, а не бурая масса */
    const sl2 = document.createElement('canvas'); sl2.width = sl2.height = n; sl2.getContext('2d').putImageData(im, 0, 0); temno(); g.filter = 'blur(' + (n * mz * 3).toFixed(1) + 'px)'; g.globalAlpha = 0.55; g.drawImage(sl2, 0, 0); g.filter = 'blur(' + (n * mz).toFixed(1) + 'px)'; g.globalAlpha = 1; g.drawImage(sl2, 0, 0); g.filter = 'none'; /* мягкий край: ореол и чуть размытый слой, не вырезано ножницами */
    svetlo(); for (let i = 0; i < T.yubka; i++) { const sgx = i % 2 ? 0 : Math.PI, ug = sgx + (rnd() - 0.5) * 2 * T.yubka_veer, r0 = sl(0.15, 0.35), Lv = sl(0.5, 2.0); nit(put(Math.cos(ug) * r0, Math.sin(ug) * r0, ug, Lv, 0.03, 6), sl(0.005, 0.013), mix(T.teplyj, '#fff1e0', rnd() * 0.7), sl(0.1, 0.24)); } /* струи юбки: прямые, расходятся веером поперёк оси */
    for (let i = 0; i < T.volokon; i++) { const sg = i % 2 ? 1 : -1, f = sl(0.2, 2.9), rr = sl(0.86, 0.98), tg = f + Math.PI / 2; nit(put(Math.cos(f) * da * rr, sg * (dc + Math.sin(f) * db * rr), sg > 0 ? tg : -tg, sl(0.3, 0.8), 0.25, 5), sl(0.005, 0.014), mix(T.volokno_c, '#ffd8c4', rnd() * 0.6), sl(0.07, 0.16)); }
    for (let i = 0; i < T.vnesh; i++) { const ug = rnd() * TAU, r = sl(2.2, E * 0.9), x = Math.cos(ug) * r, y = Math.sin(ug) * r, pl = plot(x * 0.9 + 20, y * 0.9); if (pl < 0.5 || Math.hypot(x / da, (Math.abs(y) - dc) / db) < 1.1) continue; pyatno(x, y, sl(0.03, 0.09), mix(T.vnesh_c, S.c, rnd() * 0.5), 0.2 * pl); }
  } else if (vid === 'mira') { // красный гигант в пыльной оболочке: клочья, дуги выброшенных слоёв, струи, тёмная пыль; с одной стороны гуще
    const [r0, r1] = T.r, f0 = rnd() * TAU; svetlo();
    for (let i = 0; i < T.pyaten; i++) { const ug = rnd() * TAU, r = r0 + (r1 - r0) * Math.pow(rnd(), 1.6), x = Math.cos(ug) * r, y = Math.sin(ug) * r, ves = Math.exp(-(r - r0) / T.spad) * (1 + T.asim * Math.cos(ug - f0)), pl = plot(x, y, 1.3);
      pyatno(x, y, sl(0.12, 0.4) * (0.6 + 0.3 * r), mix(T.glub_c, T.teplyj, sh2(x * 1.8, y * 1.8) * 1.5 - 0.2), T.a * ves * (0.1 + 1.2 * pl)); }
    for (let i = 0; i < T.volokon; i++) { const ug = f0 + (rnd() - 0.5) * TAU * (rnd() < 0.6 ? 0.55 : 1), r = r0 * sl(0.95, 1.1); nit(put(Math.cos(ug) * r, Math.sin(ug) * r, ug + (rnd() - 0.5) * 1.6, sl(0.4, 1.4), 1.1), sl(0.02, 0.06), mix(S.c, T.teplyj, rnd()), sl(0.06, 0.16)); }
    for (let i = 0; i < T.dugi; i++) { const ug = f0 + (rnd() - 0.5) * 3.2, r = sl(1.3, r1 * 0.95), x = Math.cos(ug) * r, y = Math.sin(ug) * r; nit(put(x, y, ug + Math.PI / 2 * (rnd() < 0.5 ? 1 : -1), sl(0.4, 1.1), 0.5, 7), sl(0.02, 0.05), mix(T.teplyj, S.c, rnd()), sl(0.08, 0.18)); }
    for (let i = 0; i < T.uzly; i++) { const ug = rnd() * TAU, r = sl(1.05, 2.2); pyatno(Math.cos(ug) * r, Math.sin(ug) * r, sl(0.03, 0.08), mix(T.teplyj, '#ffffff', 0.3), sl(0.2, 0.5)); }
    temno(); for (let i = 0; i < T.temnyh; i++) { const ug = rnd() * TAU, r = sl(1.05, 2.4), x = Math.cos(ug) * r, y = Math.sin(ug) * r, pl = sh2(x * 2.2 + 40, y * 2.2); if (pl < 0.47) continue; pyatno(x, y, sl(0.05, 0.18), T.temnyj, 0.35 * (pl - 0.4)); }
    for (let i = 0; i < 16; i++) { const ug = rnd() * TAU, r = sl(1.1, 2.1); nit(put(Math.cos(ug) * r, Math.sin(ug) * r, ug + sl(-0.6, 0.6) + (rnd() < 0.5 ? 0 : Math.PI / 2), sl(0.3, 0.9), 0.9, 7), sl(0.06, 0.13), T.temnyj, sl(0.07, 0.15)); }
  } else if (vid === 'pulsar') { // Краб: голубое облако излучения пульсара, сетка рыжих волокон гуще к краю, тёмные просветы
    const [A, B] = T.os; svetlo();
    for (let i = 0; i < T.pyaten; i++) { const ug = rnd() * TAU, q = Math.sqrt(rnd()), x = Math.cos(ug) * A * q, y = Math.sin(ug) * B * q, pl = plot(x, y, 1.2); pyatno(x, y, sl(0.12, 0.35), mix(S.c, S.c2, sh2(x, y) * 1.4 - 0.2), T.a * (1.25 - q * 0.6) * (0.15 + pl)); }
    for (let i = 0; i < T.volokon; i++) { const ug = rnd() * TAU, q = Math.pow(rnd(), 0.45) * 0.95, x = Math.cos(ug) * A * q, y = Math.sin(ug) * B * q, ug2 = ug + (rnd() < 0.4 ? (rnd() - 0.5) * 0.6 : Math.PI / 2 * (rnd() < 0.5 ? 1 : -1) + (rnd() - 0.5) * 0.7), c = T.niti[Math.floor(rnd() * rnd() * T.niti.length)];
      nit(put(x, y, ug2, sl(0.5, 1.5), 0.55, 10), sl(0.012, 0.035), c, sl(0.08, 0.22) * (0.3 + q)); if (rnd() < 0.25) pyatno(x, y, sl(0.03, 0.07), c, 0.35); }
    temno(); for (let i = 0; i < T.temnyh; i++) { const ug = rnd() * TAU, q = Math.sqrt(rnd()) * 0.95, x = Math.cos(ug) * A * q, y = Math.sin(ug) * B * q, pl = sh2(x * 2 + 50, y * 2); if (pl < 0.46 || q < 0.2) continue; pyatno(x, y, sl(0.06, 0.2), T.temnyj, 0.4 * (pl - 0.4)); }
  } else if (vid === 'wr') { // WR 104: одна пыльная спираль (Архимедова), клочковатая, к краю шире и тусклее
    const th1 = TAU * T.vitkov, b = (E * 0.88 - T.r0) / th1; svetlo();
    for (let th = 0; th < th1; th += T.shag) { const r = T.r0 + b * th, k = th / th1, w = lerp(T.shir[0], T.shir[1], k), pl = plot(Math.cos(th) * r, Math.sin(th) * r, 1.4);
      for (let j = 0; j < 3; j++) { const dr = (rnd() - 0.5) * 2 * w, ug = th + (rnd() - 0.5) * 0.04, rr = r + dr; pyatno(Math.cos(ug) * rr, Math.sin(ug) * rr, sl(0.5, 1.1) * w, mix(S.c, T.vnesh_c, k * 1.2), T.a * (1 - k * 0.8) * (0.2 + pl) * (1 - Math.abs(dr) / w * 0.6)); } }
    for (let i = 0; i < 260; i++) { const ug = rnd() * TAU, r = sl(0.5, E * 0.9); pyatno(Math.cos(ug) * r, Math.sin(ug) * r, sl(0.15, 0.4), T.vnesh_c, 0.02 * plot(ug, r)); }
    temno(); for (let th = 0.4; th < th1; th += T.shag * 4) { const r = T.r0 + b * th, w = lerp(T.shir[0], T.shir[1], th / th1), pl = sh2(Math.cos(th) * r * 2 + 60, Math.sin(th) * r * 2); if (pl < 0.5) continue; const rr = r + (rnd() - 0.5) * w; pyatno(Math.cos(th) * rr, Math.sin(th) * rr, w * sl(0.3, 0.7), T.temnyj, 0.4 * (pl - 0.45)); }
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; kesh.set(kl, s); return s; }
function tumanNa(ctx, vid, S, x, y, R, ug, a, mash = 1, kompoz = 'source-over') { const T = TU[vid]; if (!T || a <= 0) return; const m = ctx.getTransform(), sc = Math.hypot(m.a, m.b) || 1, D = 2 * T.e * R * mash, n = Math.max(64, Math.min(TU.n_max || 1024, 2 ** Math.ceil(Math.log2(Math.max(1, D * sc)))));
  const s = tuman(vid, S, n), A0 = ctx.globalAlpha, op = ctx.globalCompositeOperation; ctx.save(); ctx.translate(x, y); ctx.rotate(ug); ctx.globalCompositeOperation = kompoz; ctx.globalAlpha = zaj(a); ctx.drawImage(s, -D / 2, -D / 2, D, D); ctx.restore(); ctx.globalCompositeOperation = op; ctx.globalAlpha = A0; }
function straz(ctx, x, y, R, S, t, sost, glub) { // стражи — необычные настоящие объекты; glub 0 — мелко на карте, 1 — крупно внутри
  const tus = sost === 'zakr' ? 0.45 : 1, c = S.c, c2 = S.c2, A0 = ctx.globalAlpha; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (S.vid === 'dyra') { // Лебедь X-1: диск аккреции вокруг тёмной середины и голубой сверхгигант рядом
    if (!glub) { svet(ctx, x, y, R * 3.2, c, 0.45 * tus); ctx.save(); ctx.translate(x, y); ctx.rotate(0.35); ctx.scale(1, 0.32); svet(ctx, 0, 0, R * 1.9, vHex(smes(c, [255, 255, 255], 0.4)), 0.9 * tus); ctx.restore(); /* издали: вытянутое свечение диска и голубой сверхгигант, без колец-значка */
      const a = t * 0.3; svet(ctx, x + R * 1.5 * Math.cos(a), y + R * 0.6 * Math.sin(a), R * 1.5, c2, tus); ctx.restore(); return; }
    svet(ctx, x, y, R * 4, c, 0.5 * tus); ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.38); ctx.rotate(t * 0.15);
    for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(0, 0, R * (0.95 + j * 0.4), 0, TAU); ctx.strokeStyle = rgba(smes(c, [255, 255, 255], 0.5 - j * 0.12), (0.95 - j * 0.2) * tus); ctx.lineWidth = Math.max(1.2, R * (0.4 - j * 0.07)); ctx.stroke(); }
    ctx.restore(); ctx.globalCompositeOperation = 'source-over'; ctx.beginPath(); ctx.arc(x, y, R * 0.62, 0, TAU); ctx.fillStyle = '#020104'; ctx.fill(); ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath(); ctx.arc(x, y, R * 0.66, 0, TAU); ctx.strokeStyle = rgba(smes(c, [255, 255, 255], 0.5), 0.95 * tus); ctx.lineWidth = Math.max(1, R * 0.08); ctx.stroke();
    const a = t * 0.3; svet(ctx, x + R * 3.2 * Math.cos(a), y + R * 1.3 * Math.sin(a), R * (glub ? 2.2 : 1.6), c2, 0.9 * tus);
  } else if (S.vid === 'pulsar') { // Краб: крошечная нейтронная звезда, два луча вращаются, вокруг облако и сетка волокон туманности
    tumanNa(ctx, 'pulsar', S, x, y, R, -0.35 + 0.04 * Math.sin(t * 0.13), A0 * tus * (glub ? 1 : TU.pulsar.mel));
    ctx.globalCompositeOperation = 'lighter'; svet(ctx, x, y, R * 3, c, 0.6 * tus); const a = t * 2.4; luchi(ctx, x, y, R * (glub ? 5 : 3.2), c, 0.85 * tus * (0.6 + 0.4 * Math.abs(Math.sin(t * 2.4))), a, 0); svet(ctx, x, y, R * 1.1, '#ffffff', tus);
  } else if (S.vid === 'wr') { // WR 104: звезда Вольфа — Райе, пыль закручена спиралью
    tumanNa(ctx, 'wr', S, x, y, R, t * TU.wr.vrash, A0 * tus * (glub ? 1 : TU.wr.mel)); ctx.globalCompositeOperation = 'lighter';
    svet(ctx, x, y, R * (glub ? 2.6 : 3.6), c2, 0.9 * tus); if (!glub) luchi(ctx, x, y, R * 3, c2, 0.6 * tus, 0.4, 0.3); /* издали — яркая звезда, спираль пыли едва видна, не значок */ svet(ctx, x, y, R * 0.9, '#ffffff', tus);
  } else if (S.vid === 'eta') { // Эта Киля: двойной пузырь туманности «Гомункул» вокруг звезды — пёстрый, с тёмной пылью и юбкой на экваторе
    const tE = glub && sost === 'zakr' ? TU.eta.zakr : tus, uE = -0.6 + 0.03 * Math.sin(t * 0.2); tumanNa(ctx, 'eta', S, x, y, R, uE, A0 * tE * (glub ? 1 : TU.eta.mel), glub ? 1 : TU.eta.mel_mash, glub ? 'source-over' : 'lighter'); if (glub) tumanNa(ctx, 'eta', S, x, y, R, uE, A0 * tE * TU.eta.svech, 1, 'lighter'); /* второй проход сложением: светится обод, прозрачная середина почти не меняется */ /* издали светится поверх рукава, не заплатка */ ctx.globalCompositeOperation = 'lighter';
    const [zr, za, lr, la] = glub ? TU.eta.zv : TU.eta.mel_zv; svet(ctx, x, y, R * zr, c2, za * tus); luchi(ctx, x, y, R * lr, c2, la * tus, 0.3, 0.3); svet(ctx, x, y, R * zr * 0.4, '#ffffff', tus); /* издали звезда меньше: доли видны, а не белое пятно */
  } else { // Мира: красный гигант дышит — разгорается и гаснет; вблизи — пыльная оболочка из выброшенных слоёв
    const p = 0.75 + 0.25 * Math.sin(t * 1.3); svet(ctx, x, y, R * 3.4 * p, c, 0.75 * tus);
    if (glub) { tumanNa(ctx, 'mira', S, x, y, R * (0.97 + 0.03 * p), t * TU.mira.vrash, A0 * tus * (0.8 + 0.2 * p)); ctx.globalCompositeOperation = 'lighter'; luchi(ctx, x, y, R * 2.6 * (0.9 + 0.1 * p), c2, 0.25 * tus * p, t * 0.05, 0.2); }
    ctx.globalCompositeOperation = 'source-over'; disk(ctx, x, y, R * 0.95 * (0.95 + 0.05 * p), c, t, true); ctx.globalCompositeOperation = 'lighter';
    svet(ctx, x, y, R * 1.4, c2, (glub ? 0.16 : 0.35) * tus * p); /* вблизи середина диска не пересвечена */
  }
  ctx.restore(); }

// ── Холст ──
export function sozdat(G) {
  const cv = document.createElement('canvas'); cv.className = 'gk'; cv.setAttribute('aria-label', G.tekst.karta || '');
  TU = G.tuman || {}; const ctx = cv.getContext('2d'), V = G.vid, AR = rukava(G), M = mesta(G, AR), all = [...M.sis, ...M.str];
  let cvKn = '', maska = null, o = {}, S = sost(null, {}, G.urovnej), W = 0, H = 0, dpr = 1, fon = null, gal = null, vid = 'sis', sek = 1, sis = 'b1', kam = { x: 0, y: 0, s: 1 }, perehod = null, vybor = '', podsk = null, rozhd = null, vspyshka = null, vlet = null, idet = false, t0 = performance.now(), shagT = 0;
  const ogni = []; { const r = mulberry32(1111); for (let i = 0; i < V.ognej; i++) ogni.push({ a: i % 5, t: r(), v: V.ogon_skorost * (0.6 + 0.8 * r()), off: (r() + r() + r() - 1.5) * 0.9, b: 0.5 + 0.5 * r() }); }
  const oblast = () => { const verh = V.otstup_verh, nz = o.niz ? o.niz() : null, niz = nz != null ? nz : o.itog ? V.otstup_niz_itog : V.otstup_niz; return { x: 0, y: verh, w: W, h: Math.max(120, H - verh - niz) }; };
  const ky = V.naklon || 1, kamGal = () => { const A = oblast(); return { x: 0, y: 0, s: Math.min(A.w / 2, A.h / 2 / ky) * V.gal_pole }; };
  const kamSek = q => { const ar = AR[q - 1], P0 = [...ar.pts.filter(p => p.t > 0.12), ...all.filter(m => m.sek === q)]; let mx = 0, my = 0; for (const p of P0) { mx += p.x / P0.length; my += p.y / P0.length; }
    let cxx = 0, cyy = 0, cxy = 0; for (const p of P0) { cxx += (p.x - mx) ** 2; cyy += (p.y - my) ** 2; cxy += (p.x - mx) * (p.y - my); }
    let rot = Math.PI / 2 - 0.5 * Math.atan2(2 * cxy, cxx - cyy); while (rot > Math.PI / 2) rot -= Math.PI; while (rot <= -Math.PI / 2) rot += Math.PI; rot *= V.sek_povorot == null ? 1 : V.sek_povorot; /* рукав встаёт вдоль высокого экрана, а не лежит поперёк с пустым низом */
    const c = Math.cos(rot), sn = Math.sin(rot); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of all.filter(m => m.sek === q)) { /* кадр по системам и стражу, а не по хвосту рукава: звёзды занимают экран сверху донизу */ const u = p.x * c - p.y * sn, v = p.x * sn + p.y * c; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); }
    const A = oblast(), pad = 0.16, u0 = (x0 + x1) / 2, v0 = (y0 + y1) / 2 + 0.02; return { x: u0 * c + v0 * sn, y: -u0 * sn + v0 * c, r: rot, s: Math.min(A.w * V.sek_pole / (x1 - x0 + pad), (A.h - 40) * V.sek_pole / ((y1 - y0 + pad) * ky)) }; };
  const vEkran = (x, y, K = kam) => { const A = oblast(), c = Math.cos(K.r || 0), sn = Math.sin(K.r || 0), dx = x - K.x, dy = y - K.y; return { x: A.w / 2 + (dx * c - dy * sn) * K.s, y: A.y + A.h / 2 + (dx * sn + dy * c) * K.s * ky }; }; // K.r — поворот: в секторе рукав встаёт вдоль экрана
  const uzelPo = k => all.find(m => m.k === k), sisTek = () => { if (!S.tek) return 'b15'; const b = izKlyucha(S.tek); return b.boss ? 'с' + b.boss : 'b' + b.blok; };

  function razmer() { const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight; dpr = Math.min(2, devicePixelRatio || 1); if (w === W && h === H && fon) return; W = w; H = h; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); fon = risFon(); if (!perehod) kam = vid === 'gal' ? kamGal() : vid === 'sek' ? kamSek(sek) : kamSek(uzelPo(sis).sek); }
  function risFon() { // глубокий космос: звёзды фона разного цвета и далёкие галактики-пятнышки
    const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'), r = mulberry32(77), w = c.width, h = c.height;
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#04050d'); gr.addColorStop(0.55, '#070818'); gr.addColorStop(1, '#0a0716'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const tona = ['#9bb0ff', '#cad7ff', '#fff4ea', '#ffd2a1', '#ffcc6f', '#ffffff'];
    for (let i = 0; i < 300; i++) { const x = r() * w, y = r() * h, s = Math.pow(r(), 5) * 1.3 * dpr + 0.3 * dpr; g.globalAlpha = 0.12 + 0.5 * Math.pow(r(), 2); g.fillStyle = tona[(r() * tona.length) | 0]; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
    for (let i = 0; i < 7; i++) { const x = r() * w, y = r() * h, a = r() * Math.PI, R = (6 + r() * 12) * dpr; g.save(); g.translate(x, y); g.rotate(a); g.scale(1, 0.35 + r() * 0.4); const q = g.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, 'rgba(255,236,210,0.35)'); q.addColorStop(1, 'rgba(160,170,255,0)'); g.globalAlpha = 1; g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.restore(); }
    const DA = (V.gal_disk || {}).dalnie_a || 1; for (const [fx, fy, R0, ug, szh, vid2] of ((V.gal_disk || {}).dalnie || [])) { const x = fx * w, y = fy * h, R = R0 * dpr; g.save(); g.translate(x, y); g.rotate(ug); g.globalCompositeOperation = 'lighter'; // далёкие галактики и туманность: пустые углы не чёрные
      if (vid2 === 0) { g.scale(1, szh); const q = g.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, `rgba(255,240,215,${Math.min(1, 0.6 * DA)})`); q.addColorStop(0.2, `rgba(240,220,200,${0.25 * DA})`); q.addColorStop(0.6, `rgba(150,160,230,${0.08 * DA})`); q.addColorStop(1, 'rgba(120,130,220,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
        for (let j = 0; j < 90; j++) { const u = r(), ar = j % 2, th = u * 4.2 + ar * Math.PI, rr = R * (0.15 + 0.75 * u), sx = rr * Math.cos(th) + (r() - 0.5) * R * 0.12, sy = rr * Math.sin(th) + (r() - 0.5) * R * 0.12; g.fillStyle = `rgba(${r() < 0.2 ? '255,170,200' : '190,205,255'},${(0.18 + 0.3 * r()) * DA})`; g.fillRect(sx, sy, 0.8 * dpr, 0.8 * dpr); } } // спираль с двумя рукавами, видна с ребра
      else { const sh = mulberry32(31), cv2 = ['rgba(120,90,200,', 'rgba(200,90,150,', 'rgba(80,130,210,']; for (let j = 0; j < 26; j++) { const a = sh() * TAU, d = R * Math.sqrt(sh()) * 0.8, bx = d * Math.cos(a), by = d * Math.sin(a) * szh, br = R * (0.25 + 0.45 * sh()), q = g.createRadialGradient(bx, by, 0, bx, by, br); q.addColorStop(0, cv2[j % 3] + (0.05 + 0.05 * sh()) * DA + ')'); q.addColorStop(1, cv2[j % 3] + '0)'); g.fillStyle = q; g.fillRect(bx - br, by - br, 2 * br, 2 * br); }
        for (let j = 0; j < 4; j++) { const a = sh() * TAU, d = R * 0.4 * sh(); g.fillStyle = 'rgba(225,235,255,0.7)'; g.beginPath(); g.arc(d * Math.cos(a), d * Math.sin(a), (0.6 + sh() * 0.7) * dpr, 0, TAU); g.fill(); } } // клочковатая туманность с горячими звёздами внутри
      g.restore(); }
    g.globalAlpha = 1; return c; }
  function risGalaktiku() { // рукава по образцам: облака звёзд, пылевые полосы, розовые узлы звездообразования, голубые скопления
    const n = V.galaktika_px, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), k = n / 2.3, P = (x, y) => [n / 2 + x * k, n / 2 + y * k], r = mulberry32(2026), gs = () => (r() + r() + r() + r() - 2) / 2;
    g.globalCompositeOperation = 'lighter';
    const D = V.gal_disk || {}, ps = n / 1280;
    { const q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, k * (D.r || 1.02)); q.addColorStop(0, `rgba(255,222,176,${D.yadro_a || 0.16})`); q.addColorStop(0.14, `rgba(255,206,160,${(D.yadro_a || 0.16) * 0.55})`); q.addColorStop(0.38, `rgba(190,172,215,${(D.mezh_a || 0.07) * 1.3})`); q.addColorStop(0.7, `rgba(130,135,205,${(D.mezh_a || 0.07) * 0.6})`); q.addColorStop(1, 'rgba(60,70,160,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n); } // общий диск: тёплое ядро переходит в тусклое межрукавное свечение
    { const tep = oblako('#ffd9ad'), hol = oblako('#a9b2ee'); for (let j = 0; j < (D.oblakov || 0); j++) { const rr = Math.min(D.r * 0.95, 0.12 + -Math.log(1 - r() * 0.97) * 0.3), a = r() * TAU, [x, y] = P(rr * Math.cos(a), rr * Math.sin(a)), s = k * (0.07 + 0.17 * r()) * (0.6 + rr); g.globalAlpha = D.oblako_a * (0.4 + r()) * (1 - rr / D.r) * zaj(rr / 0.45); /* у ядра клочья не копятся в белое пятно */ g.drawImage(rr < 0.45 + 0.2 * r() ? tep : hol, x - s, y - s, 2 * s, 2 * s); } g.globalAlpha = 1; } // свечение диска клочьями, без ровного блина
    if (D.bar_r) { const B = AR.reduce((a, b) => b.R.bar > a.R.bar ? b : a), pb = B.pts[Math.min(20, B.pts.length - 1)], ug = Math.atan2(pb.y, pb.x); g.save(); g.translate(n / 2, n / 2); g.rotate(ug); g.scale(1, D.bar_szh); const q = g.createRadialGradient(0, 0, 0, 0, 0, k * D.bar_r); q.addColorStop(0, `rgba(255,236,200,${D.bar_a})`); q.addColorStop(0.4, `rgba(255,205,150,${D.bar_a * 0.45})`); q.addColorStop(1, 'rgba(255,180,120,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, k * D.bar_r, 0, TAU); g.fill(); g.restore(); } // перемычка ядра — по самой длинной перемычке рукавов (NGC 1300)
    { const tona = ['#fff1dc', '#ffd9a8', '#dfe6ff', '#aac4ff', '#ffc38a']; for (let j = 0; j < (D.redkih || 0); j++) { const rr = 0.18 + Math.sqrt(r()) * (D.r * 0.92 - 0.18), a = r() * TAU, [x, y] = P(rr * Math.cos(a), rr * Math.sin(a)), c = tona[(r() * tona.length) | 0], s = (2.5 + Math.pow(r(), 3) * 7) * ps; svet(g, x, y, s * 2.2, c, 0.35 + 0.45 * r()); g.globalAlpha = 1; } } // редкие яркие звёзды между рукавами
    { const tp = [[255, 236, 200], [255, 246, 230], [214, 222, 255], [180, 200, 255]]; for (let j = 0; j < V.disk; j++) { const rr = Math.min(1.02, -Math.log(1 - r() * 0.985) * 0.27), a = r() * TAU, [x, y] = P(rr * Math.cos(a), rr * Math.sin(a)); g.fillStyle = rgba(tp[Math.min(3, (rr * 3.2 + r() * 0.8) | 0)], 0.12 + 0.3 * r()); const s = (0.5 + r() * 0.8) * n / 1280; g.fillRect(x, y, s, s); } } // диск: старые звёзды между рукавами, гуще к середине
    AR.forEach((ar, q) => { const R = ar.R, cs = o.sektora ? o.sektora[q].c : '#8f7bff', baza = R.cvet ? smes(smes(cs, [205, 215, 255], V.ton), R.cvet, 0.8) : smes(cs, [205, 215, 255], V.ton), nit = R.nitej || 1, yr = R.yark || 1; // у каждого рукава свой тон образца: M51 голубой, NGC 1300 золотой старый, M83 розовый
      const dym = oblako(vHex(baza));
      for (let j = 0; j < V.dym; j++) { const t = Math.pow(r(), 0.8), p = naRukave(ar, t), w = R.shir * (0.5 + 0.9 * t), d = gs() * w * 0.8, [x, y] = P(p.x + p.nx * d, p.y + p.ny * d), s = k * w * (0.9 + r() * 1.0); g.globalAlpha = V.dym_a * yr * (0.6 + 0.8 * r()) * (1.25 - 0.5 * t); g.drawImage(dym, x - s, y - s, 2 * s, 2 * s); } g.globalAlpha = 1;
      for (let j = 0; j < (V.greben || 0); j++) { const t = Math.pow(r(), 0.9), p = naRukave(ar, t), w = R.shir * (0.45 + 0.9 * t), d = gs() * w * 0.16, [x, y] = P(p.x + p.nx * d, p.y + p.ny * d), s = k * w * (0.3 + 0.3 * r()); g.globalAlpha = V.dym_a * V.greben_k * yr * (1.25 - 0.6 * t); g.drawImage(dym, x - s, y - s, 2 * s, 2 * s); } g.globalAlpha = 1; /* гребень: узкая светлая середина рукава */
      const kl = []; for (let j = 0; j < R.klochya; j++) kl.push(0.18 + r() * 0.8);
      const N = V.chastic_rukava / 5 | 0;
      for (let j = 0; j < N; j++) { let t = Math.pow(r(), 0.85); if (kl.length && r() < 0.55) t = zaj(kl[(r() * kl.length) | 0] + gs() * 0.03);
        const p = naRukave(ar, t), w = R.shir * (0.45 + 0.9 * t) * (R.bar && t < 0.22 ? 0.55 : 1), d = nit > 1 ? (((r() * nit) | 0) - (nit - 1) / 2) * w * 0.85 + gs() * w * 0.4 : gs() * w, [x, y] = P(p.x + p.nx * d, p.y + p.ny * d), u = r(); /* nitej — рукав расслоён на пряди, как клочковатый M101 */
        const col = u < 0.5 ? baza : u < 0.8 ? smes(baza, [255, 255, 255], 0.6) : u < 0.93 ? [255, 214, 170] : [170, 200, 255]; g.fillStyle = rgba(col, 0.25 + 0.6 * r()); const s = (0.5 + Math.pow(r(), 4) * 2.2) * n / 1280; g.fillRect(x, y, s, s); }
      if (R.vetka) for (let j = 0; j < 90; j++) { const u = r(), t = 0.5 + 0.24 * u, p = naRukave(ar, t), d = R.shir * (1.8 * u + 0.25) + gs() * R.shir * 0.9, [x, y] = P(p.x - p.nx * d, p.y - p.ny * d); g.fillStyle = rgba(smes(baza, [255, 255, 255], 0.4), 0.3 + 0.4 * r()); g.fillRect(x, y, 1.2, 1.2); if (j % 2 === 0) { const s = k * R.shir * 0.9; g.globalAlpha = V.dym_a * 1.4; g.drawImage(dym, x - s, y - s, 2 * s, 2 * s); g.globalAlpha = 1; } } // ветка, как отрог Ориона
      if (R.bar) { const tep = oblako('#ffd6a0'); for (const p of ar.pts) { if (p.t > 0.28 || Math.random() < 0.5) continue; const s = k * R.shir * 1.3; g.globalAlpha = 0.02; for (const z of [1, -1]) { const [x, y] = P(z * p.x, z * p.y); g.drawImage(tep, x - s, y - s, 2 * s, 2 * s); } } g.globalAlpha = 1; } // перемычка — тёплое вытянутое свечение
      for (let j = 0; j < R.hii; j++) { const t = 0.15 + r() * 0.85, p = naRukave(ar, t), d = (0.1 + r() * 0.7) * R.shir * (r() < 0.75 ? 1 : -0.6), [x0, y0] = P(p.x + p.nx * d, p.y + p.ny * d), m = r() < 0.35 ? 1 + ((r() * 3) | 0) : 0; for (let i = 0; i <= m; i++) { const x = x0 + (i ? gs() * 5 : 0) * n / 1280, y = y0 + (i ? gs() * 5 : 0) * n / 1280, s = (i ? 0.7 + r() * 1.1 : 0.9 + Math.pow(r(), 2) * 3.4) * n / 1280, a = 0.6 + 0.4 * r(); const q2 = g.createRadialGradient(x, y, 0, x, y, s * 2.4); q2.addColorStop(0, `rgba(255,${120 + (r() * 50 | 0)},${170 + (r() * 30 | 0)},${a})`); q2.addColorStop(0.45, `rgba(255,90,150,${a * 0.4})`); q2.addColorStop(1, 'rgba(255,80,140,0)'); g.fillStyle = q2; g.fillRect(x - s * 2.4, y - s * 2.4, s * 4.8, s * 4.8); } } /* узлы звездообразования разной величины и яркости, часть кучками по 2–4, не рядом по кромке */
      for (let j = 0; j < R.golubye; j++) { const t = 0.2 + r() * 0.8, p = naRukave(ar, t), d = gs() * R.shir * 0.6, [x, y] = P(p.x + p.nx * d, p.y + p.ny * d), s = (1.5 + r() * 2) * n / 1280; const q2 = g.createRadialGradient(x, y, 0, x, y, s * 2); q2.addColorStop(0, 'rgba(200,220,255,0.55)'); q2.addColorStop(1, 'rgba(120,160,255,0)'); g.fillStyle = q2; g.fillRect(x - s * 2, y - s * 2, s * 4, s * 4); }
      if (R.sputnik) { const p = naRukave(ar, 1), [x, y] = P(p.x + p.tx * 0.06, p.y + p.ty * 0.06), s = k * 0.085; const q2 = g.createRadialGradient(x, y, 0, x, y, s); q2.addColorStop(0, 'rgba(255,236,200,0.95)'); q2.addColorStop(0.4, 'rgba(255,210,160,0.25)'); q2.addColorStop(1, 'rgba(255,190,140,0)'); g.fillStyle = q2; g.fillRect(x - s, y - s, 2 * s, 2 * s); } // спутник NGC 5195 у конца рукава M51
    });
    g.globalCompositeOperation = 'source-over'; // пыль — тёмные полосы по внутренней кромке рукава
    { const ten = oblako('#05030a'); AR.forEach(ar => { const R = ar.R; if (!R.pyl) return; for (let j = 0; j < V.pyl; j++) { const t = 0.12 + r() * 0.88, p = naRukave(ar, t), w = R.shir * (0.45 + 0.9 * t), d = -w * (0.3 + 0.25 * r()), [x, y] = P(p.x + p.nx * d, p.y + p.ny * d), s = k * w * (0.45 + 0.45 * r()); g.globalAlpha = V.pyl_a * R.pyl * (0.5 + r()); g.drawImage(ten, x - s, y - s, 2 * s, 2 * s); } }); g.globalAlpha = 1; } // пыль: тёмные клочья по внутренней кромке рукава
    { const ten = oblako('#030208'); AR.forEach(ar => { const R = ar.R; if (!R.pyl) return; for (let j = 0; j < (D.prozhilok || 0); j++) { const t = 0.1 + r() * 0.85, p = naRukave(ar, t), w = R.shir * (0.45 + 0.9 * t), d = -w * (0.38 + 0.3 * r()), [x, y] = P(p.x + p.nx * d, p.y + p.ny * d), L = k * w * (0.8 + 1.1 * r()), T = k * w * (0.12 + 0.12 * r()); g.save(); g.translate(x, y); g.rotate(Math.atan2(p.ty, p.tx) + gs() * 0.25); g.globalAlpha = D.prozh_a * Math.min(1, R.pyl + 0.3) * (0.5 + r()); g.drawImage(ten, -L, -T, 2 * L, 2 * T); g.restore(); } }); g.globalAlpha = 1; } // тёмные прожилки вдоль внутреннего края рукава: тонкие и длинные, по ходу спирали
    g.globalCompositeOperation = 'lighter'; { const q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, k * 0.24); q.addColorStop(0, 'rgba(255,248,230,0.8)'); q.addColorStop(0.25, 'rgba(255,222,160,0.4)'); q.addColorStop(0.6, 'rgba(255,190,120,0.16)'); q.addColorStop(1, 'rgba(255,170,100,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n); }
    if (D.zernistost) { const im = g.getImageData(0, 0, n, n), d = im.data, rz = mulberry32(5150); for (let i = 0; i < d.length; i += 4) { if (d[i + 3] === 0) continue; const e = (rz() - 0.5) * D.zernistost; d[i] += e; d[i + 1] += e; d[i + 2] += e; } g.putImageData(im, 0, 0); } // зерно на ±1–2 ступени: свечение диска без колец-ступенек, когда карта приближена
    return { c, k, n }; }
  let detal = null;
  function risDetal(q) { // рукав сектора крупно: пылевая полоса по внутреннему краю с перьями поперёк, провалы и звёздные облака разной плотности, голубые молодые скопления, розовые туманности у края пыли
    const D = V.sek_detal, K = kamSek(q), kl = q + ':' + W + 'x' + H + ':' + dpr; if (detal && detal.kl === kl) return detal;
    const ar = AR[q - 1], R = ar.R, r = mulberry32(5100 + q * 37), gs = () => (r() + r() + r() + r() - 2) / 2, sh = shumIz(mulberry32(900 + q), 16), pad = R.shir * 2.4;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of ar.pts) { if (p.t < 0.1) continue; x0 = Math.min(x0, p.x - pad); y0 = Math.min(y0, p.y - pad); x1 = Math.max(x1, p.x + pad); y1 = Math.max(y1, p.y + pad); }
    const sc = Math.min(K.s * dpr * D.rezk, D.px_max / Math.max(x1 - x0, y1 - y0)), px = 1 / sc;
    const holst = () => { const c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * sc); c.height = Math.ceil((y1 - y0) * sc); const g = c.getContext('2d'); g.setTransform(sc, 0, 0, sc, -x0 * sc, -y0 * sc); return [c, g]; };
    const [ct, gt] = holst(), [cl, gl] = holst(), [cd, gd] = holst(), shir = t => Math.max(R.shir, V.sek_detal.shir_min) * (R.nitej > 1 ? 1 + 0.4 * (R.nitej - 1) : 1.2) * (0.45 + 0.9 * t), plot = t => sh(t * 9, 0.5);
    const tam = (t, d) => { const p = naRukave(ar, t); return { x: p.x + p.nx * d, y: p.y + p.ny * d, ug: Math.atan2(p.ty, p.tx) }; };
    const pyatno = (g, spr, P, s, a, vdol = 1) => { if (a <= 0) return; g.save(); g.translate(P.x, P.y); g.rotate(P.ug); g.scale(vdol, 1); g.globalAlpha = Math.min(1, a); g.drawImage(spr, -s, -s, 2 * s, 2 * s); g.restore(); };
    const zv = (g, P, s, col, a) => { g.globalAlpha = Math.min(1, a); g.fillStyle = col; g.beginPath(); g.arc(P.x, P.y, s * px, 0, TAU); g.fill(); };
    const ten = oblako('#030208'), lane = t => -shir(t) * (0.36 + 0.3 * (sh(t * 5, 7.3) - 0.5));
    for (let j = 0; j < D.provaly; j++) { const t = 0.14 + r() * 0.86, w = shir(t); pyatno(gt, ten, tam(t, gs() * w * 0.6), w * (0.2 + 0.3 * r()), D.proval_a * (1.2 - plot(t)) * (0.5 + r()), 2.4); } // провалы: рукав не ровное молоко, а сгустки и просветы
    for (let j = 0; j < D.pyl; j++) { const t = 0.13 + r() * 0.87, w = shir(t), n1 = sh(t * 14, 3.1); pyatno(gt, ten, tam(t, lane(t) + gs() * w * 0.2), w * (0.07 + 0.14 * r()) * (0.6 + n1), D.pyl_a * (0.15 + 1.6 * Math.max(0, n1 - 0.36)) * (0.3 + 0.7 * r()), 2.2); } // пылевая полоса: плотная, с разрывами
    for (let k = 0; k < D.per; k++) { let t = 0.16 + r() * 0.8, d = lane(t); const dt = (r() < 0.5 ? 1 : -1) * (0.006 + 0.01 * r()), dd = shir(t) * (0.035 + 0.03 * r()); for (let i = 0; i < 26; i++) { t += dt * 0.3; d += dd * 0.4; const w = shir(t); pyatno(gt, ten, tam(t, d + gs() * w * 0.03), w * 0.035 * (1.4 - i / 26), D.pyl_a * 0.7 * (1 - i / 26), 1.6); } } // пылевые перья уходят поперёк рукава
    const baza = smes(o.sektora ? o.sektora[q - 1].c : '#8f7bff', [235, 235, 255], 0.55), teplo = oblako(vHex(smes(baza, [255, 236, 210], 0.5)));
    { const dm = oblako(vHex(baza)); for (let j = 0; j < D.dymka; j++) { const t = 0.13 + r() * 0.87, w = shir(t); pyatno(gd, dm, tam(t, gs() * w * 0.9), w * (0.3 + 0.4 * r()), D.dymka_a * (0.4 + plot(t)) * (0.45 + 0.9 * t) / 1.35 * zaj((t - 0.13) / 0.15), 2); } } // ровный свет рукава, на нём видна пыль; у начала рукава узко — свет реже, чтобы не выбивало в белое
    for (let k = 0; k < D.oblaka; k++) { const t = 0.15 + r() * 0.85, w = shir(t), c0 = tam(t, w * (0.05 + gs() * 0.4)), rad = w * (0.14 + 0.22 * r()); pyatno(gl, teplo, c0, rad * 1.6, D.oblako_a * (0.6 + 0.8 * r()), 1.8);
      const m = 50 + (r() * 140 | 0); for (let i = 0; i < m; i++) { const P = { x: c0.x + gs() * rad * 1.4, y: c0.y + gs() * rad * 1.4 }; zv(gl, P, 0.4 + Math.pow(r(), 4) * 1.2, rgba(r() < 0.7 ? smes(baza, [255, 255, 255], 0.5) : [255, 222, 186], 1), 0.15 + 0.45 * r()); } } // звёздные облака: где-то густо, где-то пусто
    for (let j = 0; j < D.zvezd; j++) { const t = 0.12 + r() * 0.88; if (r() > 0.2 + 0.9 * plot(t)) continue; const w = shir(t); zv(gl, tam(t, gs() * w * 1.2), 0.4 + Math.pow(r(), 6) * 1.8, rgba(r() < 0.75 ? smes(baza, [255, 255, 255], 0.6) : [255, 214, 170], 1), 0.2 + 0.6 * r()); }
    const sin = oblako('#6f98ff'), rozov = oblako('#ff4f95'), rozov2 = oblako('#ffa6cc');
    for (let k = 0; k < D.golubyh + R.golubye; k++) { const t = 0.16 + r() * 0.84, w = shir(t), c0 = tam(t, w * (-0.12 + 0.75 * r())), rad = w * (0.04 + 0.07 * r()); pyatno(gl, sin, c0, rad * 2.8, D.goluboe_a * (0.6 + 0.6 * r()));
      const m = 8 + (r() * 24 | 0); for (let i = 0; i < m; i++) { const P = { x: c0.x + gs() * rad, y: c0.y + gs() * rad }, b = Math.pow(r(), 3); zv(gl, P, 0.5 + b * 1.5, rgba(b > 0.5 ? [235, 242, 255] : [150, 185, 255], 1), 0.35 + 0.5 * r()); if (b > 0.55) { gl.globalAlpha = 0.4; gl.drawImage(svechenie('#a9c4ff'), P.x - 6 * px, P.y - 6 * px, 12 * px, 12 * px); } } } // голубые молодые скопления — по внешнюю сторону пыли
    for (let k = 0; k < D.hii + Math.round(R.hii * 0.3); k++) { const t = 0.16 + r() * 0.84, w = shir(t), c0 = tam(t, lane(t) + w * (0.12 + 0.3 * r())), rad = w * (0.04 + 0.13 * r() * r()), m = 3 + (r() * 5 | 0);
      for (let i = 0; i < m; i++) pyatno(gl, rozov, { x: c0.x + gs() * rad * 1.2, y: c0.y + gs() * rad * 1.2, ug: r() * TAU }, rad * (0.4 + 0.6 * r()), D.hii_a * (0.5 + 0.7 * r()), 1 + r()); pyatno(gl, rozov2, c0, rad * 0.35, D.hii_a * 1.4); } // розовые туманности клочьями у кромки пыли, разной величины
    for (const g of [gt, gl, gd]) { const c = g.canvas, k = Math.round(Math.min(c.width, c.height) * D.kraj); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out';
      for (const [x, y, x2, y2, rx, ry, rw, rh] of [[0, 0, k, 0, 0, 0, k, c.height], [c.width, 0, c.width - k, 0, c.width - k, 0, k, c.height], [0, 0, 0, k, 0, 0, c.width, k], [0, c.height, 0, c.height - k, 0, c.height - k, c.width, k]]) { const q = g.createLinearGradient(x, y, x2, y2); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(rx, ry, rw, rh); } g.restore(); } // края текстуры растушёваны: нет обреза-линии на экране
    gt.globalAlpha = gl.globalAlpha = gd.globalAlpha = 1; detal = { kl, t: ct, l: cl, d: cd, x0, y0, w: x1 - x0, h: y1 - y0 }; return detal; }

  // ── Кадр ──
  function kadr(now) {
    if (!cv.isConnected) { idet = false; return; } requestAnimationFrame(kadr); razmer(); if (!gal) gal = risGalaktiku();
    const t = Math.max(0, now - t0) / 1000, dt = Math.min(0.05, (now - (shagT || now)) / 1000); shagT = now;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.drawImage(fon, 0, 0, W, H);
    let mir = vid === 'sis' ? 0 : 1, sisA = vid === 'sis' ? 1 : 0, sisK = 1, sisC = null;
    if (perehod) { const p = perehod, e = zaj((now - p.t0) / p.ms);
      if (p.tip === 'kam') { const f = plavno(e); kam = { x: lerp(p.ot.x, p.k.x, f), y: lerp(p.ot.y, p.k.y, f), r: lerp(p.ot.r || 0, p.k.r || 0, f), s: Math.exp(lerp(Math.log(p.ot.s), Math.log(p.k.s), f)) }; }
      else { const f = p.tip === 'vniz' ? e : 1 - e, u = uzelPo(p.sis), z = p.baza, zz = Math.exp(lerp(0, Math.log(16), vhod(f))); kam = { x: lerp(z.x, u.x, vyhod(Math.min(1, f * 1.6))), y: lerp(z.y, u.y, vyhod(Math.min(1, f * 1.6))), s: z.s * zz, r: z.r || 0 };
        mir = 1 - zaj((f - 0.25) / 0.5); sisA = zaj((f - 0.35) / 0.5); sisK = lerp(0.25, 1, vyhod(zaj((f - 0.3) / 0.7))); sisC = vEkran(u.x, u.y); }
      if (e >= 1) { perehod = null; if (p.posle) p.posle(); } }
    if (mir > 0) risMir(t, dt, mir);
    if (sisA > 0) risSis(t, sisA, sisK, sisC);
    { const m = sisMesta.find(q => q.k === vybor) || sisMesta.find(q => q.st === 'tek'), c = vid === 'sis' && m ? (m.kp ? m.kp.c : uzelPo(sis).Z.c) : (uzelPo(sisTek()) || { Z: { c: '#19e3ff' } }).Z.c; if (c !== cvKn) { cvKn = c; document.body.style.setProperty('--gk-c', c); } } // «Играть» светится цветом звезды, которую запустит
    if (perehod && perehod.tip !== 'kam') { const e = zaj((now - perehod.t0) / perehod.ms), f = 1 - Math.abs(e - 0.5) * 2; ctx.globalCompositeOperation = 'lighter'; const u = uzelPo(perehod.sis), c = u.Z.c, A = oblast(); svet(ctx, A.w / 2, A.y + A.h / 2, Math.max(W, H) * 0.9, c, 0.55 * f * f, 2); ctx.globalCompositeOperation = 'source-over'; } // растворение: вспышка света системы
    if (vlet) { const e = zaj((now - vlet.t0) / V.vlet_ms); ctx.globalCompositeOperation = 'lighter'; svet(ctx, vlet.x, vlet.y, 30 + e * Math.max(W, H) * 1.6, vlet.c, Math.min(1, e * 1.4), 2); ctx.globalCompositeOperation = 'source-over'; if (e >= 1 && !vlet.gotovo) { vlet.gotovo = 1; const f = vlet.f; setTimeout(() => { vlet = null; }, 400); f(); } }
    if (podsk) { const e = (now - podsk.t0) / V.podskazka_ms; if (e > 1) podsk = null; else { const A = oblast(); ctx.globalAlpha = Math.min(1, (1 - e) * 4, e * 8); ctx.font = '600 14px Inter, -apple-system, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(8,8,24,0.65)'; const w = ctx.measureText(podsk.tx).width + 28; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(A.w / 2 - w / 2, A.y + A.h - 18, w, 30, 15) : ctx.rect(A.w / 2 - w / 2, A.y + A.h - 18, w, 30); ctx.fill(); ctx.fillStyle = '#e8ecff'; ctx.fillText(podsk.tx, A.w / 2, A.y + A.h + 2); ctx.globalAlpha = 1; } }
  }
  function zoomK() { const g = kamGal().s, s2 = kamSek(1).s; return zaj((kam.s - g) / (s2 - g)); }
  function risMir(t, dt, A) {
    const z = zoomK(), G0 = gal; ctx.globalAlpha = A; ctx.globalCompositeOperation = 'lighter';
    { const p = vEkran(0, 0), R = kam.s * G0.n / 2 / G0.k; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, ky); ctx.rotate(kam.r || 0); ctx.drawImage(G0.c, -R, -R, 2 * R, 2 * R); ctx.restore(); }
    if (z < 0.6 && V.zakr_ten) { ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; AR.forEach((ar, q) => { if (S.sekOtkryt(q + 1)) return; for (let j = 0; j < 16; j++) { const w = 3.6 - j * 0.2; ctx.beginPath(); ar.pts.forEach(p => { if (p.t < 0.22) return; const s2 = vEkran(p.x, p.y); ctx.lineTo(s2.x, s2.y); }); ctx.strokeStyle = `rgba(4,5,13,${V.zakr_ten / 3.2})`; ctx.globalAlpha = A * (1 - z / 0.6); ctx.lineWidth = ar.R.shir * kam.s * w; ctx.stroke(); } }); ctx.restore(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = A; } /* закрытые рукава во всей сети приглушены */
    if (z > 0.2) { const q = vid === 'sis' ? uzelPo(sis).sek : sek, ar = AR[q - 1]; if (!maska || maska.width !== cv.width || maska.height !== cv.height) { maska = document.createElement('canvas'); maska.width = cv.width; maska.height = cv.height; } const g = maska.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, maska.width, maska.height); g.fillStyle = 'rgba(4,5,13,1)'; g.fillRect(0, 0, maska.width, maska.height); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineJoin = 'round';
      for (const [w, a] of TEN_SLOI) { g.beginPath(); ar.pts.forEach((p, j) => { if (p.t < 0.16) return; const s2 = vEkran(p.x, p.y); g.lineTo(s2.x, s2.y); }); g.strokeStyle = `rgba(0,0,0,${a})`; g.lineWidth = ar.R.shir * kam.s * w * 2.2; g.stroke(); }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = A * V.sek_ten * zaj((z - 0.2) / 0.5); ctx.drawImage(maska, 0, 0); ctx.restore(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = A; } /* в секторе чужие рукава уходят в тень */
    if (z > 0.2 && V.sek_detal.yadro_ten) { const p = vEkran(0, 0), Rr = kam.s * V.sek_detal.yadro_r, q = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, Rr); q.addColorStop(0, 'rgba(4,5,13,1)'); q.addColorStop(0.5, 'rgba(4,5,13,0.6)'); q.addColorStop(1, 'rgba(4,5,13,0)'); ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = A * V.sek_detal.yadro_ten * zaj((z - 0.2) / 0.5); ctx.fillStyle = q; ctx.fillRect(p.x - Rr, p.y - Rr, 2 * Rr, 2 * Rr); ctx.restore(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = A; } /* в секторе тёплое ядро приглушено: угол кадра не выбит в белое */
    const zs = vid !== 'gal' && V.sek_detal ? zaj((z - 0.35) / 0.4) : 0, qs = vid === 'sis' ? uzelPo(sis).sek : sek;
    if (zs > 0) { const Dt = risDetal(qs), p = vEkran(0, 0); ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, ky); ctx.rotate(kam.r || 0); ctx.scale(kam.s, kam.s); ctx.globalAlpha = A * zs * V.sek_detal.svet; ctx.drawImage(Dt.d, Dt.x0, Dt.y0, Dt.w, Dt.h); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = A * zs; ctx.drawImage(Dt.t, Dt.x0, Dt.y0, Dt.w, Dt.h); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = A * zs * V.sek_detal.svet; ctx.drawImage(Dt.l, Dt.x0, Dt.y0, Dt.w, Dt.h); ctx.restore(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = A; } /* рукав сектора вблизи: глубина вместо молочного пятна */
    // бегущие огни: текут по рукавам к Сердцу и вместе рисуют узор галактики
    ctx.lineCap = 'round';
    for (const g of ogni) { const ar = AR[g.a], R = ar.R; g.t -= g.v * dt * (0.4 + g.t); if (g.t < 0.02) { g.t = 1 + Math.random() * 0.1; g.off = (Math.random() + Math.random() + Math.random() - 1.5) * 0.9; }
      if (g.t > 1) continue; const w = R.shir * (0.45 + 0.9 * g.t), c = o.sektora ? o.sektora[g.a].c : '#8f7bff'; ctx.beginPath();
      for (let j = 0; j <= 6; j++) { const tt = Math.min(1, g.t + V.ogon_hvost / (1 + 2.5 * z) * j / 6), p = naRukave(ar, tt), d = g.off * w, s = vEkran(p.x + p.nx * d, p.y + p.ny * d); j ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y); }
      const a = A * g.b * (S.sekOtkryt(g.a + 1) ? 0.55 : 0.22) * (1 - 0.4 * z), zg = g.a === qs - 1 ? zs : 0; ctx.strokeStyle = rgba(smes(c, [255, 255, 255], 0.45), a * 0.4 * (1 - zg)); ctx.lineWidth = 0.8 + z * 0.5; ctx.stroke();
      const p = naRukave(ar, g.t), s = vEkran(p.x + p.nx * g.off * w, p.y + p.ny * g.off * w), cc = vHex(smes(c, [255, 255, 255], 0.5)); svet(ctx, s.x, s.y, 4 + 3 * z, cc, a * (1 - zg));
      if (zg > 0) { const D = V.sek_detal, p2 = naRukave(ar, Math.min(1, g.t + 0.03)), s2 = vEkran(p2.x + p2.nx * g.off * w, p2.y + p2.ny * g.off * w), ug = Math.atan2(s2.y - s.y, s2.x - s.x), L = zaj(Math.hypot(s2.x - s.x, s2.y - s.y), D.ogon_L[0], D.ogon_L[1]), puls = 0.75 + 0.25 * Math.sin(t * (1.7 + g.b) + g.b * 17), aa = A * zg * D.ogon_a * (0.55 + 0.45 * g.b) * puls, Rg = D.ogon_R * (0.7 + 0.6 * g.b);
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(ug); ctx.globalAlpha = Math.min(1, aa * 0.4); ctx.drawImage(oblako(cc), -Rg * 0.8, -Rg * 1.1, L + Rg * 1.6, Rg * 2.2); ctx.globalAlpha = Math.min(1, aa * 0.3); ctx.drawImage(oblako(c), -Rg * 1.4, -Rg * 1.6, L * 1.5 + Rg * 2.8, Rg * 3.2); ctx.restore(); /* мягкий шлейф позади сгустка, вдоль рукава */
        svet(ctx, s.x, s.y, Rg * 2.2, cc, Math.min(1, aa), 1.6); svet(ctx, s.x, s.y, Rg * 0.8, '#ffffff', Math.min(1, aa * 0.6), 1.2); } } /* в секторе огонь своего рукава — светящийся сгусток с дышащим светом */
    ctx.globalAlpha = 1;
    // Сердце
    { const p = vEkran(0, 0), R = Math.min(kam.s * 0.07, 16); svet(ctx, p.x, p.y, R * (3 + 0.2 * Math.sin(t * 1.2)), G.serdce.c, (0.9 - 0.45 * z) * A, 1.4); luchi(ctx, p.x, p.y, R * 3, G.serdce.c, 0.45 * A, 0.1); }
    // стражи и системы
    const px0 = lerp(V.zv_gal_px, V.zv_sek_px, z);
    for (const m of M.str) { const p = vEkran(m.x, m.y), st = S.straz(m.boss), Ob = oblast(), chuzh = z > 0.3 && vid !== 'gal' && m.sek !== (vid === 'sis' ? uzelPo(sis).sek : sek); if (chuzh && p.y > Ob.y + Ob.h - 24) continue; ctx.globalAlpha = A * (chuzh ? 0.3 : 1); /* чужой страж в секторе тусклый и не залезает на кнопки */ if (!chuzh && z > 0.3) { ctx.globalCompositeOperation = 'lighter'; svet(ctx, p.x, p.y, px0 * 13 * (0.92 + 0.08 * Math.sin(t * 1.1)), m.Z.c, A * zaj((z - 0.3) / 0.4) * (st === 'zakr' ? 0.4 : 0.6)); } /* свой страж в секторе — главное пятно рукава */ straz(ctx, p.x, p.y, px0 * (chuzh ? 1.25 : lerp(1.7, 3.4, zaj((z - 0.3) / 0.4))), m.Z, t, st === 'zakr' && !chuzh && z > 0.3 ? 'tek0' : st, 0); if (st === 'tek') kolco(p.x, p.y, px0 * 2.4, m.Z.c, t, A); }
    ctx.globalAlpha = 1;
    const svoj = vid === 'sis' ? uzelPo(sis).sek : sek;
    for (const m of M.sis) { const A0 = A; { const A = A0 * (z > 0.3 && m.sek !== svoj && vid !== 'gal' ? 0.35 : 1); const p = vEkran(m.x, m.y), st = S.sis(m.blok), Z = m.Z, R = px0 * (0.55 + 0.65 * Z.r), tus = st === 'zakr' ? 0.3 : 1, c = Z.c, ch = st === 'zakr' ? vHex(smes(Z.c, [90, 90, 120], 0.2)) : Z.c;
      const zt = z > 0.3 && m.sek === svoj ? zaj((z - 0.3) / 0.4) : 0; if (zt > 0) { const q = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R * V.sek_detal.zv_ten[1]); q.addColorStop(0, 'rgba(4,5,13,1)'); q.addColorStop(0.45, 'rgba(4,5,13,0.55)'); q.addColorStop(1, 'rgba(4,5,13,0)'); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = A * zt * V.sek_detal.zv_ten[0]; ctx.fillStyle = q; ctx.beginPath(); ctx.arc(p.x, p.y, R * V.sek_detal.zv_ten[1], 0, TAU); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; } /* в секторе вокруг звезды системы тень — звезда отделена от яркого рукава, читается точкой своего цвета */
      svet(ctx, p.x, p.y, R * (5 + 6 * Z.svet) * (st === 'zakr' ? 0.6 : 1) * lerp(1, V.sek_detal.zv_svet, zt), ch, A * (st === 'zakr' ? 0.7 : 0.9)); if (st === 'tek') kolco(p.x, p.y, R * 3.4, Z.c, t, A); ctx.globalCompositeOperation = 'source-over'; { const q = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R * 1.05); q.addColorStop(0, rgba(smes(ch, [255, 255, 255], lerp(0.75, V.sek_detal.yadro_bel[0], z)), A * (st === 'zakr' ? 0.95 : 1))); q.addColorStop(0.45, rgba(smes(ch, [255, 255, 255], lerp(0.35, V.sek_detal.yadro_bel[1], z)), A * (st === 'zakr' ? 0.6 : 0.9))); q.addColorStop(1, rgba(ch, 0)); ctx.fillStyle = q; ctx.beginPath(); ctx.arc(p.x, p.y, R * 1.05, 0, TAU); ctx.fill(); } if (zt > 0) { ctx.globalAlpha = A * zt; ctx.fillStyle = rgba(smes(ch, [255, 255, 255], 0.5), 1); ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.4, R * V.sek_detal.zv_tochka), 0, TAU); ctx.fill(); } /* в секторе — чёткая точка в ядре: система читается звездой, не пятном */ ctx.globalCompositeOperation = 'lighter'; /* ядро звезды своим цветом: издали система — одна цветная звезда */
      if (Z.luchi && st !== 'zakr') luchi(ctx, p.x, p.y, R * (4 + 5 * Z.svet), Z.c, A * 0.5 * (0.85 + 0.15 * Math.sin(t * 2 + m.blok)), 0.05);
      if (Z.para && st !== 'zakr') svet(ctx, p.x + R * 1.4, p.y - R * 0.6, R * 1.1, Z.para, A * 0.9, 2);
      // закрытая система — просто тусклая звезда, без обводки
      void c; } } /* маяк «ты здесь» рисуется до ядра: ядро остаётся цветом звезды, не белеет */
    // подписи: на всей сети — сектора, в секторе — системы и среднее ★
    ctx.globalCompositeOperation = 'source-over'; ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(2,2,10,0.95)'; ctx.shadowBlur = 6;
    if (z < 0.6) { const a = A * (1 - z / 0.6); AR.forEach((ar, q) => { const p = naRukave(ar, 0.94), ot = S.sekOtkryt(q + 1), Ar = oblast(), d = Math.hypot(p.x, p.y) || 1, s = vEkran(p.x + p.x / d * 0.03, p.y + p.y / d * 0.03), x = zaj(s.x, 58, Ar.w - 58), y = zaj(s.y, Ar.y + 12, Ar.y + Ar.h - 12);
      ctx.globalAlpha = a * (ot ? 1 : 0.78); { ctx.save(); ctx.shadowBlur = 0; const g = ctx.createRadialGradient(x, y + 5, 0, x, y + 5, 62); g.addColorStop(0, 'rgba(4,5,13,0.72)'); g.addColorStop(0.55, 'rgba(4,5,13,0.45)'); g.addColorStop(1, 'rgba(4,5,13,0)'); ctx.fillStyle = g; ctx.translate(x, y + 5); ctx.scale(1, 0.42); ctx.translate(-x, -(y + 5)); ctx.fillRect(x - 64, y + 5 - 64, 128, 128); ctx.restore(); } /* тёмная дымка под подписью сектора: текст не режется рукавом */ ctx.font = '800 12px Inter, -apple-system, system-ui, sans-serif'; ctx.fillStyle = ot && o.sektora ? o.sektora[q].c : 'rgba(236,230,214,0.82)'; if (!ot && o.sektora) { ctx.shadowColor = o.sektora[q].c; ctx.shadowBlur = 10; } ctx.fillText(o.sektora ? o.sektora[q].imya.toUpperCase() : '', x, y); ctx.shadowColor = 'rgba(2,2,10,0.95)'; ctx.shadowBlur = 6; /* закрытый сектор: кремовое имя со свечением своего цвета — читается на тёмном */
      let n = 0; for (let b = q * 3 + 1; b <= q * 3 + 3; b++) for (let u = 0; u < S.n(b); u++) n += S.zvUr(b, u); ctx.font = '600 11px Inter, -apple-system, system-ui, sans-serif'; ctx.fillStyle = ot ? 'rgba(255,214,102,0.9)' : 'rgba(220,224,255,0.7)'; if (ot) ctx.fillText('★ ' + n, x, y + 15); }); } /* закрытый сектор — только тусклое имя */
    if (z > 0.35) { const a = A * zaj((z - 0.35) / 0.4);
      for (const m of [...M.sis, ...M.str]) { if (vid === 'sek' && !perehod && m.sek !== sek) continue; const p = vEkran(m.x, m.y), st = m.blok ? S.sis(m.blok) : S.straz(m.boss), im = m.blok ? m.Z.imya : (o.U && o.U.strazhi[m.boss - 1] ? o.U.strazhi[m.boss - 1].imya : ''), dy = px0 * (m.blok ? (st === 'tek' ? 3.6 : 2.6) : 3.4);
        const ten = (f, y, tx) => { ctx.save(); ctx.shadowColor = 'rgba(2,2,10,0.9)'; ctx.globalAlpha = a * V.sek_detal.ten_a; ctx.font = f; ctx.fillStyle = ctx.strokeStyle = 'rgba(2,2,10,1)'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; for (const b of V.sek_detal.ten_blur) { ctx.shadowBlur = b; ctx.strokeText(tx, p.x, y); } ctx.restore(); }; /* мягкая тень текста вместо тёмной плашки: буквы читаются на ярком рукаве, рукав вокруг не пачкается */
        ctx.globalAlpha = a * (st === 'zakr' ? 0.88 : 0.95); ctx.font = (st === 'tek' ? '700 ' : '600 ') + '12px Inter, -apple-system, system-ui, sans-serif'; ten(ctx.font, p.y + dy + 10, im); ctx.fillStyle = st === 'tek' ? '#ffffff' : 'rgba(236,238,255,0.95)'; ctx.fillText(im, p.x, p.y + dy + 10);
        if (m.blok && st !== 'zakr') { const sr = S.srednee(m.blok); if (sr) { const st2 = tx(G.tekst.srednee, { n: sr.toFixed(1).replace('.', ','), m: 3 }); ctx.font = '700 11px Inter, -apple-system, system-ui, sans-serif'; ten(ctx.font, p.y + dy + 25, st2); ctx.fillStyle = '#ffd666'; ctx.fillText(st2, p.x, p.y + dy + 25); } } } }
    { const Ar = oblast(), hb = Ar.y + 96, q0 = ctx.createLinearGradient(0, 0, 0, hb); q0.addColorStop(0, 'rgba(4,5,13,0.9)'); q0.addColorStop(0.35, 'rgba(4,5,13,0.72)'); q0.addColorStop(0.6, 'rgba(4,5,13,0.36)'); q0.addColorStop(0.82, 'rgba(4,5,13,0.1)'); q0.addColorStop(1, 'rgba(4,5,13,0)'); ctx.globalAlpha = A * z; ctx.fillStyle = q0; ctx.fillRect(0, 0, W, hb); } /* тёмная полоса под заголовком сектора — длинный мягкий спад, без границы на ярком */
    if (vid !== 'gal' || perehod) { const q = vid === 'sis' ? uzelPo(sis).sek : sek, a = A * A * A * z, Ar = oblast(); ctx.globalAlpha = a; ctx.font = '800 15px Inter, -apple-system, system-ui, sans-serif'; ctx.fillStyle = o.sektora ? o.sektora[q - 1].c : '#fff'; ctx.fillText(o.sektora ? o.sektora[q - 1].imya.toUpperCase() : '', Ar.w / 2, Ar.y + 4);
      ctx.font = '500 11px Inter, -apple-system, system-ui, sans-serif'; ctx.fillStyle = 'rgba(200,205,240,0.55)'; ctx.fillText(tx(G.tekst.obrazec, { g: G.rukava[q - 1].obrazec }), Ar.w / 2, Ar.y + 20); }
    ctx.shadowBlur = 0; ctx.globalAlpha = 1; }
  function kolco(x, y, R, c, t, A) { ctx.globalCompositeOperation = 'lighter'; const c2 = vHex(smes(c, [255, 255, 255], 0.35)); svet(ctx, x, y, R * 0.75, c2, A * (0.45 + 0.15 * Math.sin(t * 3))); for (let j = 0; j < 2; j++) { const e = ((t * 0.5 + j * 0.5) % 1); svet(ctx, x, y, R * (0.5 + e * 1.1), c2, A * 0.5 * (1 - e) * (1 - e), 2); } } // «ты здесь»: мягкий маяк — свет расходится волнами, без колец-обводок

  // ── Система изнутри ──
  const sisMesta = [];
  function risSis(t, A, K, C) {
    const Ar = oblast(), u = uzelPo(sis), cx0 = Ar.w / 2, cy0 = Ar.y + Ar.h / 2 + 14, cx = C ? lerp(C.x, cx0, K) : cx0, cy = C ? lerp(C.y, cy0, K) : cy0, Z = u.Z, sc = o.sektora ? o.sektora[u.sek - 1].c : '#8f7bff';
    const ox = (Ar.w / 2 - 34) * K, oy = (Ar.h / 2 - 30) * K * V.orbita_y; sisMesta.length = 0; ctx.save(); A *= o.itog ? 0.72 : 1; ctx.globalAlpha = A; /* на итоге система тише звёзд награды */ const rC = () => lerp(V.centr_px[0], V.centr_px[1], Z.r) * K * Math.min(1, Ar.h / 560 + 0.2);
    ctx.globalCompositeOperation = 'lighter'; { const q = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(ox, oy) * 1.25); q.addColorStop(0, rgba(Z.c, u.boss ? 0.16 : 0.12)); q.addColorStop(0.5, rgba(smes(Z.c, hex(sc), 0.5), u.boss ? 0.06 : 0.035)); /* у системы ореол тише: рисунок дают завитки, а не круглое пятно */ q.addColorStop(1, rgba(sc, 0)); ctx.fillStyle = q; ctx.fillRect(0, 0, W, H); }
    if (u.boss) { // страж изнутри: один большой объект, два поля — две дуги
      const st = S.straz(u.boss), R = Math.min(ox, oy) * 0.42 * (1 + 0.07 * Math.sin(t * TAU / 3)); svet(ctx, cx, cy, R * 4.2, Z.c, A * 0.45); straz(ctx, cx, cy, R, Z, t, st, 1); /* страж дышит, как переменная звезда; колец вокруг нет */
      if (st === 'tek') { ctx.globalCompositeOperation = 'lighter'; for (let f = 0; f < 2; f++) { const a = t * 0.35 + f * Math.PI + u.boss * 1.9, x = cx + R * 2.15 * Math.cos(a), y = cy + R * 1.05 * Math.sin(a), dn = f < S.faza; svet(ctx, x, y, R * (dn ? 0.9 : 0.6), dn ? '#ffd666' : Z.c, A * (dn ? 0.95 : 0.4), 2); } } // два поля стража — две луны вокруг него: взятое поле горит золотом
      sisMesta.push({ k: 'с' + u.boss, x: cx, y: cy, r: R * 2, st });
    } else {
      const b = u.blok, N = S.n(b), orb = orbityUrovnej(V, b, N, ox, oy, t); /* у каждой системы своя раскладка орбит */
      for (let i = 0; i < N; i++) { const st = S.ur(b, i), kp = G.kompanony[(b * 2 + i * 3) % G.kompanony.length], q = orb[i], R = lerp(V.uroven_px[0], V.uroven_px[1], kp.r) * K, k = klyuch(b, i);
        sisMesta.push({ k, x: cx + q.x, y: cy + q.y, r: R, st, kp, i, f: q.f, rx: q.rx, ry: q.ry, cx, cy, nap: q.nap }); }
      if (V.spiral_shag && N > 1) { ctx.globalCompositeOperation = 'lighter'; const nd = orb[0].nap, c0 = vHex(smes(Z.c, hex(sc), 0.45)), sh = V.spiral_shag, Zv = V.zavitki; const ti = sisMesta.findIndex(m => m.st === 'tek'), uT = ti < 0 ? (sisMesta.every(m => m.st === 'gorit') ? 2 : -1) : ti / (N - 1); /* два пылевых завитка от звезды наружу: уровни лежат на главном по порядку прохождения */
        const rs = mulberry32(u0seed(sis)), o0 = V.orbity[0], ob = (N - 1) * sh, fS = orb[0].f - nd * Zv.yadro_ugol, rad = u => u >= 0 ? lerp(o0, V.orbity[1], u) : lerp(Zv.r0, o0, 1 + u / Zv.yadro);
        const ruk = [{ n: Zv.n[0], u0: -Zv.yadro, u1: Zv.konec, sh: 1, a: 1, tochka: u => [rad(u), orb[0].f + nd * (u >= 0 ? u * ob : u / Zv.yadro * Zv.yadro_ugol)] }, /* главный: из звезды крутым крюком, дальше через уровни */
          { n: Zv.n[1], u0: 0, u1: 1, sh: Zv.vtoroj_shir, a: Zv.vtoroj_a, tochka: s => [lerp(Zv.r0, Zv.vtoroj_r, Math.pow(s, 0.8)), fS + Math.PI + nd * s * Zv.vtoroj_ugol] }]; /* второй: напротив, тоньше, короче, круче закручен */
        const pyl = [], sgust = [], gde = (R, u, d) => { const [r, f] = R.tochka(u), rr = r + d, x = cx + ox * rr * Math.cos(f), y = cy + oy * rr * Math.sin(f); return [x, y]; };
        ruk.forEach((R, ki) => { for (let j = 0; j <= R.n; j++) { const e = j / R.n, u = lerp(R.u0, R.u1, e) + (rs() - 0.5) * 0.01, d = (rs() + rs() - 1) * 0.045 * R.sh * (0.5 + 1.5 * e), [x, y] = gde(R, u, d), kr = zaj(Math.min(e / 0.12, (1 - e) / 0.3)), w = (Zv.shir[0] + Zv.shir[1] * e) * K * R.sh * (0.6 + 0.8 * rs()), sv = ki ? 1 : (u <= uT + 0.02 ? 1.6 : 0.8); /* пройденная часть главного завитка светится ярче */
          svet(ctx, x, y, w, c0, A * V.spiral_a * R.a * kr * sv * (1.7 - 0.9 * e) * (0.8 + 0.25 * Math.sin(e * 7 + ki * 3)) * (0.7 + 0.3 * Math.sin(j * 0.37 + t * 0.4))); /* у звезды завиток тугой и яркий, к краю шире, рыхлее и бледнее */
          const pk = zaj(Math.sin(e * 23 + ki * 2.1) * 0.8 + Math.sin(e * 9.7 + ki) * 0.6); if (pk > 0 && e > 0.06 && e < 0.94) pyl.push(gde(R, u, -0.045 * R.sh - 0.012 * rs()).concat(w * 0.3, kr * pk)); /* прожилка по внутренней кромке, клочьями */
          if (e > 0.55 && rs() < Zv.sgustki) sgust.push(gde(R, u, 0.04 * R.sh + 0.03 * rs()).concat(w * 0.22 * (0.6 + rs()), kr, rs())); } }); /* голубые сгустки — по внешнему краю */
        ctx.globalCompositeOperation = 'source-over'; { const ten = oblako('#05030a'); for (const [x, y, s, kr] of pyl) { ctx.globalAlpha = A * Zv.pyl_a * kr; ctx.drawImage(ten, x - s, y - s, 2 * s, 2 * s); } }
        ctx.globalCompositeOperation = 'lighter'; for (const [x, y, s, kr, q] of sgust) { svet(ctx, x, y, s * 2.2, '#7fb6ff', A * 0.32 * kr); svet(ctx, x, y, s * 0.6, '#cfe4ff', A * 0.5 * kr * (0.75 + 0.25 * Math.sin(t * 0.8 + q * 9)), 2); } ctx.globalAlpha = A; }
      // хвосты орбит и нити света от звезды к пройденным уровням
      ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (const m of sisMesta) { if (m.st === 'zakr') continue;
        const nd = m.nap || 1, dl = 0.42, ae = m.f - nd * dl, ex = m.cx + m.rx * Math.cos(ae), ey = m.cy + m.ry * Math.sin(ae), gr = ctx.createLinearGradient(m.x, m.y, ex, ey); gr.addColorStop(0, rgba(m.kp.c, 0.42 * (m.st === 'tek' ? 1 : 0.75))); gr.addColorStop(1, rgba(m.kp.c, 0));
        ctx.beginPath(); ctx.ellipse(m.cx, m.cy, m.rx, m.ry, 0, Math.min(m.f, ae), Math.max(m.f, ae)); ctx.strokeStyle = gr; ctx.lineWidth = m.r * 0.9; ctx.stroke(); /* след орбиты: короткий хвост толщиной со звезду, тает — не линия-указка */
      }
      // звезда системы
      const Rc = rC(), ot = S.sis(b) !== 'zakr', tus = ot ? 1 : 0.4, krasn = /^M|^C/.test(Z.klass) && Z.r > 0.8;
      svet(ctx, cx, cy, Rc * (5 + 4 * Z.svet), ot ? Z.c : '#7d7f9e', 0.8 * tus * A);
      if (Z.luchi && ot) luchi(ctx, cx, cy, Rc * (1.7 + 1.2 * Z.svet), Z.c, 0.45 * A, 0.05); /* лучи короче: не режут уровни и кнопки */
      if (ot) { const kc = vHex(smes(Z.c, [255, 255, 255], 0.45)), pu = 0.85 + 0.15 * Math.sin(t * 0.9); svet(ctx, cx, cy, Rc * 2.1 * pu, kc, 0.55 * A); luchi(ctx, cx, cy, Rc * 2.2, kc, 0.3 * A * pu, t * 0.04, 0.12); luchi(ctx, cx, cy, Rc * 1.7, kc, 0.22 * A, -t * 0.03 + 0.4, 0.12); } /* корона: мягкое сияние и медленные стримеры у края */
      ctx.globalAlpha = A * (ot ? 1 : 0.55); ctx.globalCompositeOperation = 'source-over'; disk(ctx, cx, cy, Rc, ot ? Z.c : vHex(smes(Z.c, [100, 100, 140], 0.6)), t, krasn);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = A;
      if (Z.para) { const a = t * 0.4; svet(ctx, cx + Rc * 1.9 * Math.cos(a), cy + Rc * 0.8 * Math.sin(a), Rc * 0.9, Z.para, A * tus, 2); }
      // уровни-звёзды
      for (const m of sisMesta) { const c = m.kp.c, rv = m.r * lerp(V.ur_rost[0], V.ur_rost[1], m.kp.r), R = rv * (m.k === vybor ? 1.25 : 1); m.rv = R; /* размер по классу звезды: белый карлик — искра, жёлто-белая — крупная */
        if (rozhd && rozhd.k === m.k) { const e = zaj((performance.now() - rozhd.t0) / V.rozhd_ms); svet(ctx, m.x, m.y, R * (3 + 22 * vyhod(e)) , m.kp.c, A * (1 - e) * 0.9, 2); }
        const rz = rozhd && rozhd.k === m.k ? vyhod(zaj((performance.now() - rozhd.t0) / V.rozhd_ms * 1.6)) : 1;
        if (m.st === 'zakr') { const cz = vHex(smes(c, [150, 150, 175], 0.55)), mg = V.zakr_a * (1 + V.zakr_migat * Math.sin(t * (1.1 + 0.37 * (m.i % 4)) + m.i * 2.3) * Math.sin(t * 0.43 + m.i)); /* не зажжена: тусклая точка, мерцает еле заметно, как далёкая звезда сквозь воздух */
          svet(ctx, m.x, m.y, R * 1.8, cz, A * mg * 0.8); ctx.globalCompositeOperation = 'source-over'; ctx.beginPath(); ctx.arc(m.x, m.y, Math.max(1, R * V.zakr_tochka), 0, TAU); ctx.fillStyle = rgba(smes(cz, [255, 255, 255], 0.3), Math.min(1, mg * 1.6) * A); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; continue; }
        const lv = m.st === 'tek' ? 2 : Math.max(1, S.zvUr(b, m.i)), ya = V.ur_yark[lv], pu = 1 + 0.06 * lv * Math.sin(t * (0.8 + 0.2 * m.i) + m.i); /* чем больше ★, тем сильнее горит звезда */
        svet(ctx, m.x, m.y, R * V.ur_oreol[lv] * rz * pu, c, A * Math.min(ya, V.ur_oreol_a), 0.6); /* ореол не ярче ur_oreol_a: иначе белая звезда засвечивает свои ★ под собой */
        if (lv === 3) { const kc = vHex(smes(c, [255, 255, 255], 0.4)), kk = V.ur_korona, Rk = Math.max(R, m.r); svet(ctx, m.x, m.y, Rk * V.ur_oreol[3] * 1.6 * (0.92 + 0.08 * Math.sin(t * 1.3 + m.i)), c, A * 0.22 * kk * rz, 1); luchi(ctx, m.x, m.y, Rk * 2.6 * rz, kc, A * 0.35 * kk, t * 0.05 + m.i, 0.5); luchi(ctx, m.x, m.y, Rk * 2.1 * rz, kc, A * 0.22 * kk, -t * 0.04 + m.i * 0.7 + 0.4, 0.5); } /* 3★: корона — второе сияние и медленные стримеры */
        luchi(ctx, m.x, m.y, R * V.ur_luchi[lv] * Math.max(0.4, rz), c, A * 0.25 * ya, 0.4 + (m.i * 0.71 % 1.2) + t * 0.03, 0.16); ctx.globalCompositeOperation = 'source-over'; { const rr = R * 0.95 * Math.max(0.3, rz), gz = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, rr); gz.addColorStop(0, rgba(smes(c, [255, 255, 255], 0.6 + 0.4 * ya), A)); gz.addColorStop(0.4, rgba(smes(c, [255, 255, 255], 0.25 + 0.3 * ya), A)); gz.addColorStop(0.8, rgba(c, A * 0.8)); gz.addColorStop(1, rgba(c, 0)); ctx.beginPath(); ctx.arc(m.x, m.y, rr, 0, TAU); ctx.fillStyle = gz; ctx.fill(); } ctx.globalCompositeOperation = 'lighter'; svet(ctx, m.x, m.y, R * 1.7 * Math.max(0.4, rz), c, A * Math.min(0.35 + 0.4 * ya, V.ur_oreol_a), 2); /* звезда-уровень: ядро своего цвета, светлее у горячих и звёздных */
        if (m.st === 'tek') { kolco(m.x, m.y, R * 3.2, m.kp.c, t, A); ctx.globalCompositeOperation = 'lighter'; }
        if (m.k === vybor) { ctx.beginPath(); ctx.arc(m.x, m.y, R * 2.4, 0, TAU); ctx.strokeStyle = rgba('#ffffff', 0.75 * A); ctx.lineWidth = 1.5; ctx.stroke(); } }
      // ★ уровня — мягкой дугой под звездой, взятые со своим золотым светом
      for (const m of sisMesta) { const zv = S.zvUr(b, m.i), vb = m.k === vybor, zk = m.st === 'zakr'; if (m.st === 'tek') continue; const rho = (zk ? m.r * 0.5 : m.rv) + V.duga_otstup + (vb ? 6 : 0), sh = V.duga_shag * (vb ? 1.25 : zk ? V.zakr_zv_shag : 1) / rho;
        for (let j = 0; j < 3; j++) { const ug = Math.PI / 2 - (j - 1) * sh, x = m.x + rho * Math.cos(ug), y = m.y + rho * Math.sin(ug), vz = j < zv;
          if (vz) svet(ctx, x, y, vb ? 13 : 10, '#ffc94a', A * 0.55, 1.2); } }
    }
    // подписи: имя системы и её звезда-образец, у уровней — ★ и имя текущего / выбранного
    ctx.globalCompositeOperation = 'source-over'; ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(2,2,10,0.95)'; ctx.shadowBlur = 6; ctx.globalAlpha = A * zaj((K - 0.85) / 0.15);
    const im = u.boss ? (o.U && o.U.strazhi[u.boss - 1] ? o.U.strazhi[u.boss - 1].imya : '') : Z.imya; // система зовётся своей звездой: имена тем блоков совпадали с именами уровней
    ctx.font = '800 22px Inter, -apple-system, system-ui, sans-serif'; ctx.fillStyle = '#ffffff'; ctx.shadowColor = rgba(Z.c, 0.9); ctx.shadowBlur = 14; ctx.fillText(im, Ar.w / 2, Ar.y + 8); ctx.shadowColor = 'rgba(2,2,10,0.95)'; ctx.shadowBlur = 6; /* имя системы белое, светится цветом своей звезды */
    ctx.font = '500 12px Inter, -apple-system, system-ui, sans-serif'; ctx.fillStyle = 'rgba(205,210,245,0.6)'; ctx.fillText((u.boss ? Z.imya + ' · ' : '') + Z.tip, Ar.w / 2, Ar.y + 29); if (!u.boss) { const sr = S.srednee(u.blok); if (sr) { ctx.font = '700 13px Inter, -apple-system, system-ui, sans-serif'; ctx.fillStyle = '#ffd666'; ctx.fillText(tx(G.tekst.srednee, { n: sr.toFixed(1).replace('.', ','), m: 3 }), Ar.w / 2, Ar.y + 47); } } /* средняя ★ системы — как на карте сектора */
    for (const m of sisMesta) { if (m.k[0] === 'с') { if (S.faza && m.st === 'tek') { ctx.font = '600 12px Inter, -apple-system, system-ui, sans-serif'; ctx.fillStyle = '#ffd666'; ctx.fillText(G.tekst.faza, Ar.w / 2, Ar.y + Ar.h - 6); } continue; }
      const zv = S.zvUr(u.blok, m.i), pok = m.st === 'tek' || m.k === vybor;
      if (m.st !== 'tek') { const vb = m.k === vybor, zk = m.st === 'zakr', rho = (zk ? m.r * 0.5 : m.rv) + V.duga_otstup + (vb ? 6 : 0), sh = V.duga_shag * (vb ? 1.25 : zk ? V.zakr_zv_shag : 1) / rho; ctx.font = (vb ? '700 15px' : zk ? '700 ' + V.zakr_zv_px + 'px' : '700 12px') + ' Inter, -apple-system, system-ui, sans-serif'; ctx.textBaseline = 'middle';
        for (let j = 0; j < 3; j++) { const ug = Math.PI / 2 - (j - 1) * sh, vz = j < zv; ctx.save(); ctx.translate(m.x + rho * Math.cos(ug), m.y + rho * Math.sin(ug)); ctx.rotate(ug - Math.PI / 2); ctx.fillStyle = zk ? rgba('#ffd896', V.zakr_zv_a) : vz ? '#ffd666' : 'rgba(255,236,190,0.3)'; if (vz) { ctx.shadowColor = 'rgba(8,5,18,0.95)'; ctx.shadowBlur = V.zv_ten; ctx.fillText('★', 0, 0); ctx.fillText('★', 0, 0); ctx.shadowColor = 'rgba(255,190,60,0.9)'; ctx.shadowBlur = 8; } ctx.fillText('★', 0, 0); ctx.restore(); } /* под взятой ★ — мягкая тёмная тень: на свету яркой звезды золото не тонет */
        ctx.textBaseline = 'alphabetic'; } /* ★ дугой под звездой, а не строкой; у закрытого — три едва видные: уровень ещё впереди */
      if (pok) { const ur = uroven(o.U, { blok: u.blok, uroven: m.i, boss: 0 }), im = ur ? ur.imya : ''; ctx.font = '700 13px Inter, -apple-system, system-ui, sans-serif'; const sh = q => ctx.measureText(q).width, L = stroki(im, V.podpis_px, sh), vb = m.k === vybor, w = Math.max(...L.map(sh)), h = 15 * L.length + (vb ? 14 : 0), p = mestoPodpisi(sisMesta, sisMesta.indexOf(m), w, h, { x: cx, y: cy, r: rC() }, Ar.w, Ar.y + 54), sv = vb && p.y < m.y ? 14 : 0; ctx.fillStyle = '#ffffff'; L.forEach((q, j) => ctx.fillText(q, p.x, p.y - h / 2 + 12 + sv + 15 * j));
        if (vb) { ctx.font = '500 11px Inter, -apple-system, system-ui, sans-serif'; ctx.fillStyle = 'rgba(205,210,245,0.6)'; ctx.fillText(m.kp.tip, p.x, sv ? p.y - h / 2 + 10 : p.y + h / 2 - 2); } } }
    ctx.shadowBlur = 0; ctx.restore(); }

  // ── Касания, щипок, протяжка ──
  const pal = new Map(); let nach = null, shch = 0;
  cv.addEventListener('pointerdown', e => { pal.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pal.size === 1) nach = { x: e.clientX, y: e.clientY, t: performance.now(), kam: { ...kam }, dvig: false }; if (pal.size === 2) { const [a, b] = [...pal.values()]; shch = Math.hypot(a.x - b.x, a.y - b.y); nach = null; } });
  cv.addEventListener('pointermove', e => { if (!pal.has(e.pointerId)) return; pal.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pal.size === 2 && shch) { const [a, b] = [...pal.values()], k = Math.hypot(a.x - b.x, a.y - b.y) / shch; if (k > 1.35) { shch = 0; glubzhe((a.x + b.x) / 2, (a.y + b.y) / 2); } else if (k < 0.74) { shch = 0; vverh(); } return; }
    if (nach && vid !== 'sis' && !perehod) { const dx = e.clientX - nach.x, dy = e.clientY - nach.y; if (Math.hypot(dx, dy) > 8) nach.dvig = true; if (nach.dvig) { const d = vid === 'gal' ? kamGal() : kamSek(sek), lim = 0.55; const c = Math.cos(kam.r || 0), sn = Math.sin(kam.r || 0), ux = dx / kam.s, uy = dy / kam.s / ky; kam = { s: kam.s, r: kam.r, x: zaj(nach.kam.x - (ux * c + uy * sn), d.x - lim, d.x + lim), y: zaj(nach.kam.y - (-ux * sn + uy * c), d.y - lim, d.y + lim) }; } } });
  const konec = e => { pal.delete(e.pointerId); if (pal.size < 2) shch = 0; if (!nach || e.type === 'pointercancel') { nach = null; return; } const n = nach; nach = null; if (n.dvig || performance.now() - n.t > 600) return; kasanie(e.clientX, e.clientY); };
  cv.addEventListener('pointerup', konec); cv.addEventListener('pointercancel', konec);
  function blizh(x, y, spisok) { let best = null, bd = V.kasanie_px; for (const m of spisok) { const p = m.sx != null ? { x: m.sx, y: m.sy } : vEkran(m.x, m.y), d = Math.hypot(p.x - x, p.y - y) - (m.r || 0) * 0.5; if (d < bd) { bd = d; best = m; } } return best; }
  function skazat(s) { podsk = { tx: s, t0: performance.now() }; }
  function kasanie(x, y) {
    if (perehod || vlet) return; const r = cv.getBoundingClientRect(); x -= r.left; y -= r.top; if (o.zvuk) o.zvuk();
    if (vid === 'gal') { const s0 = vEkran(0, 0); if (Math.hypot(s0.x - x, s0.y - y) < 26) { skazat(G.tekst.serdce); return; }
      let best = 0, bd = 1e9; AR.forEach((ar, q) => { for (const p of ar.pts) { if (p.t < 0.1) continue; const s = vEkran(p.x, p.y), d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = q + 1; } } }); if (bd < 60) kSektoru(best); return; }
    if (vid === 'sek') { const m = blizh(x, y, [...M.sis, ...M.str].filter(q => q.sek === sek)); if (m) { vniz(m.k); return; } const s0 = vEkran(0, 0); if (Math.hypot(s0.x - x, s0.y - y) < 30) skazat(G.tekst.serdce); return; }
    const m = blizh(x, y, sisMesta.map(q => ({ ...q, sx: q.x, sy: q.y })));
    if (!m) { if (vybor) { vybor = ''; if (o.naVybor) o.naVybor(null); } return; }
    if (m.st === 'tek') { vletV(m); return; }
    if (m.st === 'gorit') { if (vybor === m.k) { if (o.naPere) o.naPere(m.k); return; } vybor = m.k; if (o.naVybor) o.naVybor(m.k); return; }
    const u = uzelPo(sis); if (u.boss) { skazat(S.sis(3 * u.boss) === 'gorit' ? G.tekst.straz_budet : G.tekst.straz_budet); return; }
    if (S.sis(u.blok) === 'tek') skazat(tx(G.tekst.zakryt_ur, { n: izKlyucha(S.tek).uroven + 1 })); else { const b = izKlyucha(S.tek || '15.5'), im = b.boss ? null : (uzelPo('b' + b.blok) || {}).Z; skazat(tx(b.boss ? G.tekst.zakryt_sek : G.tekst.zakryt_sis, { s: b.boss ? (o.sektora ? o.sektora[b.boss - 1].imya : '') : im ? im.imya : '' })); }
  }
  function vletV(m) { if (!o.naIgrat) return; vybor = ''; if (o.naVybor) o.naVybor(null); vlet = { x: m.x, y: m.y, c: m.kp ? m.kp.c : uzelPo(sis).Z.c, t0: performance.now(), f: () => o.naIgrat() }; }
  function glubzhe(x, y) { const r = cv.getBoundingClientRect(); x -= r.left; y -= r.top; if (vid === 'gal') { let best = 1, bd = 1e9; AR.forEach((ar, q) => { for (const p of ar.pts) { const s = vEkran(p.x, p.y), d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = q + 1; } } }); kSektoru(best); } else if (vid === 'sek') { const m = blizh(x, y, all.filter(q => q.sek === sek)) || all.filter(q => q.sek === sek).sort((a, b) => Math.hypot(vEkran(a.x, a.y).x - x, vEkran(a.x, a.y).y - y) - Math.hypot(vEkran(b.x, b.y).x - x, vEkran(b.x, b.y).y - y))[0]; vniz(m.k); } }
  function naVid() { if (o.naVid) o.naVid(metka()); }
  function kSektoru(q) { sek = q; vid = 'sek'; perehod = { tip: 'kam', ot: { ...kam }, k: kamSek(q), t0: performance.now(), ms: V.kam_ms }; naVid(); }
  function vniz(k) { const u = uzelPo(k); sek = u.sek; const baza = vid === 'sek' ? { ...kam } : kamSek(u.sek); sis = k; vybor = ''; if (o.naVybor) o.naVybor(null); perehod = { tip: 'vniz', sis: k, baza, t0: performance.now(), ms: V.vniz_ms, posle: () => { vid = 'sis'; kam = baza; } }; vid = 'sis'; naVid(); }
  function vverh() { if (perehod) return; if (vybor) { vybor = ''; if (o.naVybor) o.naVybor(null); }
    if (vid === 'sis') { const u = uzelPo(sis), baza = kamSek(u.sek); sek = u.sek; kam = baza; perehod = { tip: 'vverh', sis, baza, t0: performance.now(), ms: V.vverh_ms }; vid = 'sek'; }
    else if (vid === 'sek') { vid = 'gal'; perehod = { tip: 'kam', ot: { ...kam }, k: kamGal(), t0: performance.now(), ms: V.kam_ms }; }
    else { const k = sisTek(), u = uzelPo(k); sek = u.sek; perehod = { tip: 'kam', ot: { ...kam }, k: kamSek(u.sek), t0: performance.now(), ms: V.kam_ms, posle: () => { vid = 'sek'; vniz(k); } }; vid = 'sek'; }
    naVid(); }
  function metka() { return vid === 'sis' ? G.tekst.sektor : vid === 'sek' ? G.tekst.set : G.tekst.moya; }
  function domoj() { const k = sisTek(), u = uzelPo(k); sis = k; sek = u.sek; vid = 'sis'; perehod = null; kam = kamSek(u.sek); naVid(); }
  let pervyj = true;
  function obnovit(no) { o = no; S = sost(o.blk, o.zv, G.urovnej); razmer(); if (gal && o.sektora && !gal.sek) { gal = null; }
    if (o.rozhd && o.rozhd.k) { const b = izKlyucha(o.rozhd.k), k = b.boss ? 'с' + b.boss : 'b' + b.blok; sis = k; sek = uzelPo(k).sek; vid = 'sis'; perehod = null; kam = kamSek(sek); rozhd = { k: o.rozhd.k, t0: performance.now() + 250 };
      if (o.rozhd.chto === 'blok' || o.rozhd.chto === 'boss') setTimeout(() => { if (cv.isConnected && vid === 'sis' && !perehod) vverh(); }, V.blok_vverh_posle_ms); }
    else if (pervyj && o.vstuplenie) { vid = 'gal'; kam = kamGal(); const k = sisTek(), u = uzelPo(k); setTimeout(() => { if (vid === 'gal' && !perehod) kSektoru(u.sek); }, 700); setTimeout(() => { if (vid === 'sek' && !perehod && sek === u.sek) vniz(k); }, 700 + V.kam_ms + 500); }
    else if (pervyj || o.domoj) domoj();
    pervyj = false; if (!idet && cv.isConnected) { idet = true; shagT = 0; requestAnimationFrame(kadr); } naVid(); if (gal) gal.sek = 1; }
  return { cv, obnovit, vverh, metka, vid: () => vid, vybor: () => vybor, tochka: k => { const m = sisMesta.find(q => q.k === k); if (m) return { x: m.x, y: m.y }; const u = uzelPo(k); if (u) return vEkran(u.x, u.y); return null; },
    pusk: () => { if (!idet && cv.isConnected) { idet = true; shagT = 0; requestAnimationFrame(kadr); } }, kSektoru, vniz, sost: () => S };
}
