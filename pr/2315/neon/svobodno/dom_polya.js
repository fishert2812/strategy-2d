// dom_polya.js — место режима на сети дома: маленький вид его поля из той же картины, что и вся сеть (kartiny/dal.webp). АРИЗ: design/neon_dom/ariz_rezhimy_kletki_2312.md
// Правило игры гнёт ткань: Звезда скручивает её в лучи, стены «Броска» вытягивают, «Гроздь» дробит мелко, «Заговор» стоит в одной крупной клетке. Края нет: где нить гуще, там она тянется дальше в сеть.
// Считается один раз на режим, дальше это готовая картинка. Числа — neon.json → dom_set.uzel.polya: okno — сколько ширины картины в одном радиусе места, mesto — его середина в картине, cveta — от пустоты к узлу
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), gl = (a, b, v) => { v = lim((v - a) / (b - a)); return v * v * (3 - 2 * v); }, PI2 = Math.PI * 2;
// Плотность ткани в точке места. (x, y) — в радиусах от середины; T(u, v) — картина, доли её ширины, края смыкаются
export function plotnost(P, x, y, T) {
  if (P.forma === 'luchi') { const r = Math.max(0.05, Math.hypot(x, y)); return T(P.mesto[0] + (Math.atan2(y, x) / PI2 + 0.5) * P.krugov, P.mesto[1] + Math.log(r / 0.05) / PI2 * P.krugov / P.dlina); }
  const d = T(P.mesto[0] + x * P.okno, P.mesto[1] + y * P.okno / (P.dlina || 1)); if (P.forma !== 'berega') return d;
  const a = Math.abs(x / P.stena), b = Math.abs(y / 1.2), e = (a ** 5 + b ** 5) ** 0.2 - 1, k = gl(0.55, 1.5, a / (b + 0.01)); return d * Math.exp(-((e / 0.45) ** 2)) + 0.34 * k * Math.exp(-((e / 0.055) ** 2)) + 0.12 * k * Math.exp(-((e / 0.2) ** 2)); // арена: по бокам стены — плёнка из сбившихся нитей, как на самом поле, сверху и снизу их сращивают простые нити
}
export function risunok(P, N, n, T) { // n × n точек
  const O = new Uint8ClampedArray(n * n * 4), C = P.cveta; for (let j = 0, q = 0; j < n; j++) for (let i = 0; i < n; i++, q += 4) { const x = (i / n - 0.5) * 2 * N.vynos, y = (j / n - 0.5) * 2 * N.vynos, r = Math.hypot(x, y), d = r > N.vynos ? 0 : plotnost(P, x, y, T), kraj = N.kraj[0] + N.kraj[1] * d, f = (1 - gl(kraj - 0.5, kraj + 0.5, r)) * (1 - gl(N.vynos * 0.8, N.vynos, r)) * (1 - 0.7 * gl(0.35, 0.05, Math.abs(y - 1.36)) * gl(1.7, 1.2, Math.abs(x))) /* под подписью нити тише */ * (P.forma === 'berega' ? 1 : 1 - N.tiho * (1 - gl(0.45, 1, r)));
    const s = lim(d * (P.sila || N.sila) - N.nol) * f * (C.length - 1), k = Math.min(C.length - 2, Math.floor(s)); const c = [0, 1, 2].map(m => C[k][m] + (C[k + 1][m] - C[k][m]) * (s - k)), a = Math.max(...c); for (let m = 0; m < 3; m++) O[q + m] = a ? c[m] / a * 255 : 0; O[q + 3] = a; } // холст прозрачный: под ним живая сеть, пустота её не закрывает
  return O;
}
export function sozdatPolya(N) {
  const tela = {}; let kart = null, zhdem = false;
  const zagruz = () => { zhdem = true; const i = new Image(), u = new URL('kartiny/dal.webp', import.meta.url).href; i.onload = () => { const c = document.createElement('canvas'), w = c.width = 1024, h = c.height = 2048, x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, w, h); const p = x.getImageData(0, 0, w, h).data, D = new Uint8Array(w * h); for (let q = 0; q < D.length; q++) D[q] = p[q * 4];
    kart = (u, v) => { u = (u % 1 + 1) % 1 * w; v = (v % 2 + 2) % 2 * w; const a = Math.floor(u), b = Math.floor(v), f = u - a, g = v - b, a1 = (a + 1) % w, y0 = b % h * w, y1 = (b + 1) % h * w; return ((D[y0 + a] * (1 - f) + D[y0 + a1] * f) * (1 - g) + (D[y1 + a] * (1 - f) + D[y1 + a1] * f) * g) / 255; }; }; i.onerror = () => setTimeout(() => { zhdem = false; }, 5000); i.src = performance.getEntriesByType('resource').map(r => r.name).find(a => a.split('?')[0] === u) || u; };
  // Готовая картинка места или null, пока картина не пришла; за один кадр считаем не больше одного места
  let poslT = 0; return { telo(k, r) { if (tela[k]) return tela[k]; if (!N.polya[k]) return null; if (!kart) { if (!zhdem) zagruz(); return null; } const t = performance.now(); if (t - poslT < 60) return null; const n = Math.ceil(r * N.vynos * 2 * N.dpr), c = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').putImageData(new ImageData(risunok(N.polya[k], N, n, kart), n, n), 0, 0); poslT = performance.now(); return tela[k] = c; } };
}
;(globalThis.__sb || (globalThis.__sb = {}))['a0def5a'] = 1;
