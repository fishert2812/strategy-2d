// tkan_polya.js — фон боя из той же картины, что и сеть в меню (kartiny/dal.webp, выбор Романа 23.12): бой стоит внутри клетки сети.
// На каждый бой берём вырез картины и подтягиваем ткань: её узлы встают под планеты поля. Там, где идёт бой, ткань гаснет. АРИЗ: design/neon_svobodno/ariz_tkan_polya_2312.md
// Только вид, правил не трогает. Считается один раз на бой в стороне (Worker), дальше это обычная картинка фона. Не посчиталось — прежняя паутина (fon.js).
// Числа — neon.json (pautina.tkan). Убрать ключ — прежняя паутина. Место на экране — в долях ширины экрана от левого верхнего угла; место в картине — в долях её ширины.
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), gl = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const sluchaj = z => { let s = z >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
// Какой вырез взять и какой узел под какую планету: из многих вырезов тот, где ткань тянуть меньше всего. uzly: [x, y (доля высоты картины), вес]…; картина вдвое выше ширины
export function vyrez(doma, uzly, v, zerno, T) {
  const r = sluchaj(zerno), k = T.okno, z = T.zapas, U = uzly.filter(u => u[2] >= T.ves).map(u => [u[0], u[1] * 2]); let luch = null;
  for (let q = 0; q < T.prob; q++) { const x = z + r() * (1 - k - 2 * z), y = z + r() * (2 - k * v - 2 * z), zan = new Set(), pary = []; let cena = 0;
    for (const [a, b] of doma) { let m = -1, md = 1e9; U.forEach((u, i) => { const d = Math.hypot((u[0] - x) / k - a, (u[1] - y) / k - b); if (d < md && !zan.has(i)) { md = d; m = i; } }); if (m < 0) break; zan.add(m); cena += md * md; pary.push([a, b, (U[m][0] - x) / k - a, (U[m][1] - y) / k - b]); }
    if (!luch || cena < luch.cena) luch = { x, y, cena, pary }; }
  return { ...luch, k, z: z / k }; // z — запас вокруг экрана, в долях ширины экрана
}
// Плотность ткани в каждой точке экрана. K — серый вырез картины с запасом: { D, W, H }; W × H — точек в ответе
export function natyanut(K, vy, W, H, T) {
  const O = new Float32Array(W * H), S = 8, w = Math.ceil(W / S) + 1, h = Math.ceil(H / S) + 1, sx = new Float32Array(w * h), sy = new Float32Array(w * h), m = K.W / (1 + 2 * vy.z);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = i * S / W, y = j * S / W; let a = 0, b = 0, s = 1; for (const [px, py, dx, dy] of vy.pary) { const e = Math.exp(-((x - px) ** 2 + (y - py) ** 2) / (T.tyaga * T.tyaga)), q = e / (1.0001 - e); a += dx * q; b += dy * q; s += q; } sx[j * w + i] = (x + a / s + vy.z) * m; sy[j * w + i] = (y + b / s + vy.z) * m; } // у планеты сдвиг полный, вдали — ноль
  for (let y = 0, q = 0; y < H; y++) for (let x = 0; x < W; x++, q++) { const u = x / S, v = y / S, a = Math.floor(u), c = Math.floor(v), e = u - a, g = v - c, z = c * w + a, A = (1 - e) * (1 - g), B = e * (1 - g), C = (1 - e) * g, E = e * g;
    const X = lim(sx[z] * A + sx[z + 1] * B + sx[z + w] * C + sx[z + w + 1] * E, 0, K.W - 1.001), Y = lim(sy[z] * A + sy[z + 1] * B + sy[z + w] * C + sy[z + w + 1] * E, 0, K.H - 1.001), i = Math.floor(X), j = Math.floor(Y), f = X - i, k = Y - j, n = j * K.W + i; O[q] = ((K.D[n] * (1 - f) + K.D[n + 1] * f) * (1 - k) + (K.D[n + K.W] * (1 - f) + K.D[n + K.W + 1] * f) * k) / 255; }
  return O;
}
// Плотность → цвет. У планет и на прямых между соседними ткань гаснет: сначала тонкие нити, потом всё (tishina). put — номер моего Ядра: от него к нижнему краю ткань голубая, там прошёл свет прошлой победы
// tiho — ещё круги [x, y, r], под которыми ткани нет (порталы)
export function pokrasit(D, W, H, doma, T, put = -1, tiho = []) {
  const O = new Uint8ClampedArray(W * H * 4), C = T.cveta, G = T.golubye, [t0, t1] = T.tishina, S = 6, w = Math.ceil(W / S) + 1, h = Math.ceil(H / S) + 1, tih = new Float32Array(w * h), gol = new Float32Array(w * h), P = put >= 0 ? doma[put] : null;
  const pary = doma.flatMap((a, i) => doma.map((c, j) => [Math.hypot(a[0] - c[0], a[1] - c[1]), j]).filter(q => q[1] !== i).sort((p, q) => p[0] - q[0]).slice(0, T.sosedej).map(q => [a, doma[q[1]]])).concat(doma.map(a => [a, a])), otr = (x, y, a, c) => { const dx = c[0] - a[0], dy = c[1] - a[1], k = lim(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)); return [Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k), k]; };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = i * S / W, y = j * S / W; let d = 1e9; for (const [a, c] of pary) { const [e, k] = otr(x, y, a, c); d = Math.min(d, e / (a[2] + (c[2] - a[2]) * k)); }
    tih[j * w + i] = gl(t0, t1, d) * (T.verh[1] + (1 - T.verh[1]) * gl(T.verh[0] / 2, T.verh[0], j * S / H)) * tiho.reduce((s, c) => s * gl(1, 1.9, Math.hypot(x - c[0], y - c[1]) / c[2]), 1); /* под счётом вверху тоже тихо */
    if (P) { const dy = y - P[1], r = Math.hypot(x - P[0], dy); gol[j * w + i] = dy > 0 ? gl(0.95, 1.25, r / P[2]) * gl(T.put.dal, 0, r) * gl(0, T.put.ugol, dy / r) : 0; /* корни веером из-под Ядра */ } }
  const cv = (C, i, m) => { const z = Math.min(0.9999, i) * (C.length - 1), k = Math.floor(z); return C[k][m] + (C[k + 1][m] - C[k][m]) * (z - k); };
  for (let y = 0, q = 0; y < H; y++) for (let x = 0; x < W; x++, q++) { const u = x / S, v = y / S, a = Math.floor(u), c = Math.floor(v), e = u - a, g = v - c, z = c * w + a, ch = F => (F[z] * (1 - e) + F[z + 1] * e) * (1 - g) + (F[z + w] * (1 - e) + F[z + w + 1] * e) * g, b = P ? ch(gol) : 0, t = Math.max(ch(tih), b * T.put.sila);
    const i = lim((D[q] - (1 - t) * T.gasnet) * T.sila * (1 + b * T.put.yarche) - T.nol); for (let m = 0; m < 3; m++) { const f = cv(C, i, m), k = b > 0.01 ? f + (cv(G, i, m) - f) * b : f; O[q * 4 + m] = C[0][m] + (k - C[0][m]) * t; } O[q * 4 + 3] = 255; }
  return O;
}
export const sotkat = ({ K, vy, doma, W, H, put, tiho }, T) => pokrasit(natyanut(K, vy, W, H, T), W, H, doma, T, put, tiho);
const krasnyj = (g, W, H) => { const p = g.getImageData(0, 0, W, H).data, D = new Uint8Array(W * H); for (let q = 0; q < D.length; q++) D[q] = p[q * 4]; return D; }, vyrezat = (g, img, s, [x, y, w, h], W, H) => { g.imageSmoothingQuality = 'high'; g.drawImage(img, x * s, y * s, w * s, h * s, 0, 0, W, H); return krasnyj(g, W, H); };
// Кусок картины режет сам рабочий поток: раньше игра разворачивала всю картину у себя и замирала на 0,1 с при каждом новом поле
const kusok = async ({ fajl, k, W, H }) => { const b = await createImageBitmap(fajl), D = vyrezat(new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true }), b, b.width, k, W, H); b.close(); return D; };
// Две картинки одного поля: без света победы и с ним (put < 0 — только первая); свет приходит в начале боя (fon.js → impuls)
export const sotkatParu = ({ K, vy, doma, W, H, put, tiho }, T) => { const D = natyanut(K, vy, W, H, T), O = pokrasit(D, W, H, doma, T, -1, tiho); return put < 0 ? [O] : [O, pokrasit(D, W, H, doma, T, put, tiho)]; };
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = async e => { const t = performance.now(), { n, z, T, kart } = e.data; if (kart) try { z.K = { D: await kusok(kart), W: z.W, H: z.H }; } catch { self.postMessage({ n, sam: 1 }); return; } const P = sotkatParu(z, T); self.postMessage({ n, W: z.W, H: z.H, P, ms: performance.now() - t }, P.map(O => O.buffer)); };
// Игра зовёт один раз на бой: z = { doma: [[x, y, r]…], W, H, zerno, put }; gotovo получает картинку. Новый бой отменяет прежний расчёт. papka — адрес игры, ver — её версия; budit — просит у спящего поля один кадр
// Картина боя не спорит за дорогу с картиной меню: ждёт, пока заставка дождётся меню (window.__zhduMenyu, main.js). На странице режимов ждать нечего
export const poslemenyu = () => new Promise(ok => { const g = () => typeof window !== 'undefined' && window.__zhduMenyu > performance.now() ? setTimeout(g, 100) : ok(); g(); });
export function sozdatTkan(T, papka, ver, budit = null) {
  const adres = f => new URL(f + '?v=' + ver, papka).href; let w = null, n = 0, vse = null; const E = { ms: 0 }; let SAM = typeof OffscreenCanvas !== 'undefined' && typeof createImageBitmap !== 'undefined'; // рабочий поток режет картину сам; не умеет (Safari до 16.4) — режем здесь, как раньше
  const uKart = new URL(T.kartina, papka).href /* без номера: тот же адрес просит rezhimy/tkan_rezhima.js, полмегабайта едут один раз */, kartina = () => new Promise((ok, net) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => net(new Error('нет ' + T.kartina)); i.src = uKart; });
  const zagruz = () => vse || (vse = new Promise(ok => setTimeout(ok, document.querySelector('#menu.on') ? T.zhdat_s * 1000 : 0)).then(poslemenyu).then(() => Promise.all([ /* первый зов приходит раньше, чем нарисован дом: полмегабайта картины его не задерживают. Бой открыт сразу, без дома (ссылка друга), — ждать нечего, иначе расчёт пришёлся бы на его первые секунды */ fetch(adres(T.uzly)).then(r => { if (!r.ok) throw new Error('нет ' + T.uzly); return r.json(); }), SAM ? fetch(uKart).then(r => { if (!r.ok) throw new Error('нет ' + T.kartina); return r.blob(); }) : kartina()])).catch(e => { vse = null; throw e; }));
  E.stop = () => { n++; if (w) w.terminate(); w = null; };
  E.zovi = async (z, gotovo, sboj) => { E.stop(); const moj = n, net = () => { if (moj === n) { E.stop(); sboj(); } };
    try { const [U, img] = await zagruz(); if (moj !== n) return; const vy = vyrez(z.doma, U.uzly, z.H / z.W, z.zerno, T), W = Math.round(z.W * (1 + 2 * vy.z)), H = Math.round(z.H + 2 * vy.z * z.W), zp = vy.z * vy.k, k = [vy.x - zp, vy.y - zp, vy.k + 2 * zp, (vy.k + 2 * zp) * H / W]; if (!z.doma.flat().every(Number.isFinite)) throw new Error('окно без размера'); /* окно открылось 0×0: места планет ещё не числа, ткём, когда размер придёт */ let K = null;
      if (!SAM) { const o = document.createElement('canvas'); o.width = W; o.height = H; K = { D: vyrezat(o.getContext('2d', { willReadFrequently: true }), img, img.naturalWidth, k, W, H), W, H }; }
      w = new Worker(adres('tkan_polya.js'), { type: 'module' }); w.onerror = net; w.onmessage = e => { const o = e.data; if (moj !== n || o.n !== moj) return; w.terminate(); w = null; if (o.sam) { SAM = false; vse = null; E.zovi(z, gotovo, sboj); return; } E.ms = Math.round(o.ms); gotovo(...o.P.map(O => new ImageData(O, o.W, o.H))); if (budit) budit(); }; w.postMessage({ n: moj, z: { ...z, vy, K }, T, kart: SAM ? { fajl: img, k, W, H } : null }, K ? [K.D.buffer] : []);
    } catch { net(); } };
  return E;
}
