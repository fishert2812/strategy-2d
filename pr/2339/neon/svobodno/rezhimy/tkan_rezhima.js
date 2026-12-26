// tkan_rezhima.js — фон четырёх игр из той же картины сети, что меню и поход: правило игры гнёт ткань. АРИЗ: design/rezhimy_2212/ariz_rezhimy_tkan_2312.md
// Только вид. Считается один раз на поле в стороне (Worker), дальше это одна картинка фона. Темноту под боем и цвет даёт tkan_polya.js. Числа — tkan_rezhimov.json
// Место на экране — в долях его ширины от левого верхнего угла; место в картине — в долях её ширины (картина вдвое выше). Края картины смыкаются, поэтому круг вокруг Звезды без шва.
import { vyrez, natyanut, pokrasit } from '../tkan_polya.js?b=dff3a34';
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), PI2 = Math.PI * 2;
// Какой кусок картины нужен: { x, y, w, h, m } — m точек на ширину картины; vy — вырез, если узлы встают под планеты
export function kusok(I, doma, uzly, W, H, zerno, shir) {
  const v = H / W, k = I.okno, [x, y] = I.mesto || [0, 0];
  if (I.forma === 'kletka') { const vy = vyrez(doma, uzly, v, zerno, I), z = vy.z * vy.k; return { vy, x: vy.x - z, y: vy.y - z, w: k + 2 * z, h: k * v + 2 * z, m: W / k }; }
  if (I.forma === 'luchi') return { x, y, w: 1, h: Math.log(I.luchi[1] / I.luchi[0]) / PI2 * I.krugov / I.dlina, m: shir };
  return { x, y, w: k, h: k * v / (I.dlina || 1), m: Math.min(shir, W / k) };
}
// Согнуть кусок по правилу игры → плотность в каждой точке экрана. K — серый кусок { D, W, H }
export function sognut(K, I, ku, doma, zvezda, W, H) {
  if (I.forma === 'kletka') return natyanut(K, ku.vy, W, H, I);
  const O = new Float32Array(W * H), krug = I.forma === 'luchi', v = H / W, [r0, r1] = I.luchi || [0, 1], ln = Math.log(r1 / r0), [sr, s0, sh] = I.kraj || [1, 0, 1];
  for (let j = 0, q = 0; j < H; j++) for (let i = 0; i < W; i++, q++) { let a, b, s = 1;
    if (krug) { const dx = i / W - zvezda[0], dy = j / W - zvezda[1]; a = Math.atan2(dy, dx) / PI2 * I.krugov + I.krugov; b = Math.log(Math.max(Math.hypot(dx, dy), r0) / r0) / ln; } else { a = i / W; b = j / W / v; if (I.kraj) { const e = Math.min(a, 1 - a), d = (e - s0) / (e < s0 ? s0 / 1.6 : sh); s = (e < s0 ? 0 : sr) + (1 - (e < s0 ? 0 : sr)) * Math.exp(-d * d); } }
    const X = a * (krug ? K.W : K.W - 1), Y = lim(b) * (K.H - 1.001), x = Math.floor(X), y = Math.floor(Y), f = X - x, g = Y - y, l = x % K.W, p = krug ? (x + 1) % K.W : Math.min(x + 1, K.W - 1), n = y * K.W;
    O[q] = ((K.D[n + l] * (1 - f) + K.D[n + p] * f) * (1 - g) + (K.D[n + K.W + l] * (1 - f) + K.D[n + K.W + p] * f) * g) / 255 * s; }
  return O;
}
// Зарево сторон, как в походе: сверху соперник, снизу я
const zarevo = (O, W, H, I) => { if (I.storony) for (let y = 0; y < H; y++) { const v = y / H, a = Math.max(0, 1 - Math.min(v, 1 - v) / I.zarevo) ** 2, c = I.storony[v < 0.5 ? 0 : 1]; if (a > 0) for (let q = y * W * 4, k = q + W * 4; q < k; q += 4) for (let m = 0; m < 3; m++) O[q + m] += c[m] * a; } return O; };
// Стены «Броска»: у края поля нити сбиваются в сплошную светлую плёнку, от неё и отскакивают искры. steny — [левая, правая] в долях ширины экрана, D — ткань: плёнка чуть живая там, где нити гуще
const plyonka = (O, D, W, H, I, steny) => { if (I.plyonka) { const [yadro, svet, zhiv] = I.plyonka, C = I.plyonka_cvet; for (let y = 0; y < H; y++) for (const [z, x0] of [[1, steny[0]], [-1, steny[1]]]) for (let i = Math.floor(-svet * 3 * W); i <= svet * 4 * W; i++) { const x = Math.round(x0 * W) + z * i - (z < 0 ? 1 : 0); if (x < 0 || x >= W) continue;
  const e = Math.abs(i) / W, a = lim((yadro - e) * W / 2 + 0.5), b = Math.exp(-e / svet), g = 1 - zhiv + zhiv * D[y * W + x] * 2, q = (y * W + x) * 4; for (let m = 0; m < 3; m++) { const f = O[q + m] * (1 - b * 0.7) + C[0][m] * b * b * g; O[q + m] = f + (C[1][m] - f) * a; } } } return O; };
export const sotkat = z => { const D = sognut(z.K, z.I, z.ku, z.doma, z.zvezda, z.W, z.H); return plyonka(okrasit(D, z), D, z.W, z.H, z.I, z.steny); };
const okrasit = (D, { I, doma, W, H }) => zarevo(pokrasit(D, W, H, doma, { ...I, cveta: I.cveta.map(c => c.map(q => q * I.yarkost)) }), W, H, I);
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = e => { const t = performance.now(), { n, z } = e.data, O = sotkat(z); self.postMessage({ n, W: z.W, H: z.H, O, ms: performance.now() - t }, [O.buffer]); };
// Экран зовёт на каждое новое поле: zovi({ k, doma: [[x, y, r]…], zvezda, steny, v }) — gotovo(холст, poyav_s) или sboj(). Новое поле отменяет прежний счёт
export function sozdatTkanRezhima() {
  const adres = f => new URL(f, import.meta.url).href, json = f => fetch(adres(f)).then(r => { if (!r.ok) throw new Error('нет ' + f); return r.json(); }); let w = null, n = 0, vse = null; const E = { ms: 0 };
  const zagruz = () => vse || (vse = json('tkan_rezhimov.json?b=dff3a34').then(T => Promise.all([T, json(T.uzly), new Promise((ok, net) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => net(new Error('нет картины')); const u = adres(T.kartina); i.src = performance.getEntriesByType('resource').map(r => r.name).find(a => a.split('?')[0] === u) || u; /* поход её уже скачал — второй раз не качаем */ })])).catch(e => { vse = null; throw e; }));
  E.stop = () => { n++; if (w) w.terminate(); w = null; };
  E.zovi = async ({ k, doma, zvezda, steny, v }, gotovo, sboj) => { E.stop(); const moj = n, net = () => { if (moj === n) { E.stop(); sboj(); } };
    try { const [T, U, img] = await zagruz(); if (moj !== n) return; const Ik = T.igry[k] || (T.gosti || {})[k]; if (!Ik) return net(); const I = { ...T.obshchee, ...Ik }, W = T.shirina, H = Math.round(W * v), s = img.naturalWidth, zerno = doma.reduce((a, d) => (a * 31 + Math.round(d[0] * 997) + Math.round(d[1] * 991)) % 1e6, 7), ku = kusok(I, doma, U.uzly, W, H, zerno, s);
      const kw = Math.round(ku.w * ku.m), kh = Math.round(ku.h * ku.m), o = document.createElement('canvas'); o.width = kw; o.height = kh; const g = o.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, ku.x * s, ku.y * s, ku.w * s, ku.h * s, 0, 0, kw, kh);
      const p = g.getImageData(0, 0, kw, kh).data, D = new Uint8Array(kw * kh); for (let q = 0; q < D.length; q++) D[q] = p[q * 4];
      w = new Worker(adres('tkan_rezhima.js'), { type: 'module' }); w.onerror = net; w.onmessage = e => { const O = e.data; if (moj !== n || O.n !== moj) return; w.terminate(); w = null; E.ms = Math.round(O.ms); o.width = O.W; o.height = O.H; o.getContext('2d').putImageData(new ImageData(O.O, O.W, O.H), 0, 0); gotovo(o, I.poyav_s); };
      w.postMessage({ n: moj, z: { K: { D, W: kw, H: kh }, I, ku, doma, zvezda, steny, W, H } }, [D.buffer]);
    } catch { net(); } };
  return E;
}
;(globalThis.__sb || (globalThis.__sb = {}))['dff3a34'] = 1;
