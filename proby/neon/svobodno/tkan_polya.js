// tkan_polya.js — фон боя из той же ткани, что и вселенная в меню: частицы ровной сетки падают друг на друга под тяготением, планеты поля — тяжёлые массы.
// Поэтому жгуты сами сходятся к планетам, а между ними остаются пустоты: бой стоит внутри сети. АРИЗ: design/neon_svobodno/ariz_tkan_polya_2312.md
// Только вид, правил не трогает. Считается один раз на бой в стороне (Worker), дальше это обычная картинка фона: кадр стоит столько же. Не посчиталось — прежняя паутина.
// Числа — neon.json (pautina.tkan). Убрать ключ — прежняя паутина (fon.js).
export const sluchaj = z => { let s = z >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
// быстрое преобразование Фурье на месте: n точек через шаг st от места sd
function bpf(re, im, n, st, sd, ob) {
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const a = sd + i * st, c = sd + j * st, x = re[a], y = im[a]; re[a] = re[c]; im[a] = im[c]; re[c] = x; im[c] = y; } }
  for (let l = 2; l <= n; l <<= 1) { const p = l >> 1; for (let k = 0; k < p; k++) { const c = Math.cos(6.283185307 * k / l), s = -ob * Math.sin(6.283185307 * k / l);
    for (let i = k; i < n; i += l) { const a = sd + i * st, b = a + p * st, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
}
const bpf2 = (re, im, N, M, ob) => { for (let y = 0; y < M; y++) bpf(re, im, N, 1, y * N, ob); for (let x = 0; x < N; x++) bpf(re, im, M, N, x, ob); if (ob < 0) for (let i = 0; i < N * M; i++) { re[i] /= N * M; im[i] /= N * M; } };
// massy: [x, y, вес]… в долях ширины листа (высота листа — 2); ответ: где оказалась каждая частица сетки N × 2N
export function stech(massy, zerno, T) {
  const N = T.setka, M = 2 * N, n = N * M, h = 1 / N, F = () => new Float64Array(n), re = F(), im = F(), ext = F(), rho = F(), X = F(), Y = F(), VX = F(), VY = F(), r = sluchaj(zerno);
  const vesa = (x, y, f) => { const a = x / h, b = y / h, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, i0 = (i % N + N) % N, i1 = (i0 + 1) % N, j0 = ((j % M + M) % M) * N, j1 = ((j + 1) % M + M) % M * N; f(j0 + i0, (1 - u) * (1 - v)); f(j0 + i1, u * (1 - v)); f(j1 + i0, (1 - u) * v); f(j1 + i1, u * v); }, klad = (d, x, y, w) => vesa(x, y, (q, k) => { d[q] += w * k; });
  for (const [x, y, w] of massy) klad(ext, x, y, w * T.massa);
  const K = (i, m) => (i < m / 2 ? i : i - m) * 2 * Math.PI / (m * h), pole = f => { for (let j = 0, q = 0; j < M; j++) for (let i = 0; i < N; i++, q++) { const kx = K(i, N), ky = K(j, M), a = f(kx * kx + ky * ky), u = re[q] * a, v = im[q] * a; re[q] = -ky * u - kx * v; im[q] = kx * u - ky * v; } bpf2(re, im, N, M, -1); };
  for (let i = 0; i < n; i++) re[i] = r() + r() + r() - 1.5; bpf2(re, im, N, M, 1); pole(k2 => k2 ? Math.pow(Math.sqrt(k2) / 6.2832 + 3, T.naklon) * Math.exp(-k2 / 39.5 / (T.melko * T.melko)) / k2 : 0); // первые неровности
  let sum = 0; for (let i = 0; i < n; i++) sum += re[i] * re[i] + im[i] * im[i]; const am = T.razmah / Math.sqrt(sum / n), dt = 1 / T.shagov, ek = (6.2832 / T.ekran) ** 2;
  for (let q = 0; q < n; q++) { VX[q] = re[q] * am; VY[q] = im[q] * am; X[q] = (q % N + 0.5) * h + VX[q]; Y[q] = (Math.floor(q / N) + 0.5) * h + VY[q]; }
  for (let s = 0; s < T.shagov; s++) { rho.set(ext); for (let q = 0; q < n; q++) klad(rho, X[q], Y[q], 1); for (let q = 0; q < n; q++) { re[q] = rho[q] - 1; im[q] = 0; } bpf2(re, im, N, M, 1); re[0] = im[0] = 0; pole(k2 => Math.exp(-k2 * h * h * T.myagko) / (k2 + ek));
    for (let q = 0; q < n; q++) { let a = 0, b = 0; vesa(X[q], Y[q], (z, k) => { a += re[z] * k; b += im[z] * k; }); VX[q] = VX[q] * (1 - 1.2 * dt) + a * T.sila * 9 * dt; VY[q] = VY[q] * (1 - 1.2 * dt) + b * T.sila * 9 * dt; X[q] += VX[q] * dt; Y[q] += VY[q] * dt; } }
  return { X, Y, N, M };
}
// Волокно — извилистая линия, проведённая в ткани до падения: ткань падает и собирает линии в пучки и ворс. okno: [x, y, ширина, высота] экрана на листе; W × H — точек в картинке
export function volokna({ X, Y, N, M }, okno, W, H, zerno, T) {
  const D = new Float32Array(W * H), r = sluchaj(zerno + 1), sx = W / okno[2], sy = H / okno[3], P = [0, 0], tut = (u, v) => { const i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= N - 1 || j >= M - 1) return false; const f = u - i, g = v - j, a = j * N + i, c = a + N, A = (1 - f) * (1 - g), B = f * (1 - g), C = (1 - f) * g, E = f * g; P[0] = ((X[a] * A + X[a + 1] * B + X[c] * C + X[c + 1] * E) - okno[0]) * sx; P[1] = ((Y[a] * A + Y[a + 1] * B + Y[c] * C + Y[c + 1] * E) - okno[1]) * sy; return true; };
  for (let k = 0; k < T.volokon; k++) { let u = r() * N, v = r() * M, a = r() * 6.283, kr = 0; const sila = 0.35 + 1.3 * r() ** 3, st = 0.25, n = N / 256 * T.dlina * (0.4 + r()) / st; if (!tut(u, v)) continue; let [x0, y0] = P;
    for (let i = 0; i < n; i++) { kr = kr * 0.97 + (r() - 0.5) * T.izgib * 256 / N; a += kr * st; u += Math.cos(a) * st; v += Math.sin(a) * st; if (!tut(u, v)) break; const [x1, y1] = P, L = Math.hypot(x1 - x0, y1 - y0), w = sila * Math.min(1, i / 24, (n - i) / 24), m = Math.max(1, Math.ceil(L * 1.3)), q = w * Math.min(L, 3) / m;
      if (L < 90) for (let z = 0; z < m; z++) { const f = (z + 0.5) / m, x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f, p = Math.floor(x), o = Math.floor(y); if (p < 0 || o < 0 || p >= W - 1 || o >= H - 1) continue; const e = x - p, g = y - o, j = o * W + p; D[j] += q * (1 - e) * (1 - g); D[j + 1] += q * e * (1 - g); D[j + W] += q * (1 - e) * g; D[j + W + 1] += q * e * g; } x0 = x1; y0 = y1; } }
  return D;
}
const mylo = (A, W, H, r) => { for (let k = 0; k < 4; k++) { const po = k % 2, n = po ? H : W, m = po ? W : H, st = po ? W : 1, sm = po ? 1 : W, B = new Float32Array(W * H); for (let j = 0; j < m; j++) { let s = 0; for (let i = -r; i < n; i++) { if (i + r < n) s += A[j * sm + (i + r) * st]; if (i - r - 1 >= 0) s -= A[j * sm + (i - r - 1) * st]; if (i >= 0) B[j * sm + i * st] = s / (2 * r + 1); } } A = B; } return A; };
// Плотность → цвет ткани. Там, где идёт бой (у планет и на прямых между соседними), ткань гаснет до tishina[2]: искры, числа и края читаются первыми. planety: [x, y, r] в точках картинки
export function pokrasit(D, W, H, planety, T) {
  const b = mylo(D, W, H, Math.max(1, Math.round(W * T.svech[0]))), O = new Uint8ClampedArray(W * H * 4), L = 1 / Math.log1p(T.yarko * T.predel), C = T.cveta, [t0, t1, dno] = T.tishina, S = 6, w = Math.ceil(W / S) + 1, h = Math.ceil(H / S) + 1, tih = new Float32Array(w * h);
  const pary = planety.flatMap((a, i) => planety.map((c, j) => [Math.hypot(a[0] - c[0], a[1] - c[1]), j]).filter(q => q[1] !== i).sort((p, q) => p[0] - q[0]).slice(0, T.sosedej).map(q => [a, planety[q[1]]])).concat(planety.map(a => [a, a]));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let d = 1e9; for (const [a, c] of pary) { const dx = c[0] - a[0], dy = c[1] - a[1], k = Math.max(0, Math.min(1, ((x * S - a[0]) * dx + (y * S - a[1]) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(x * S - a[0] - dx * k, y * S - a[1] - dy * k) / (a[2] + (c[2] - a[2]) * k)); } const k = Math.max(0, Math.min(1, (d - t0) / (t1 - t0))); tih[y * w + x] = dno + (1 - dno) * k * k * (3 - 2 * k); tih[y * w + x] *= T.verh[1] + (1 - T.verh[1]) * Math.min(1, Math.max(0, y * S / H / T.verh[0] - 0.5) * 2); } /* под счётом вверху тоже тихо */ // тишина меняется плавно: считаем редкой сеткой
  for (let y = 0, q = 0; y < H; y++) for (let x = 0; x < W; x++, q++) { const u = x / S, v = y / S, a = Math.floor(u), c = Math.floor(v), e = u - a, g = v - c, z0 = c * w + a, t = (tih[z0] * (1 - e) + tih[z0 + 1] * e) * (1 - g) + (tih[z0 + w] * (1 - e) + tih[z0 + w + 1] * e) * g;
    const i = Math.min(1, (Math.log1p(D[q] * T.yarko) + Math.log1p(b[q] * T.yarko) * T.svech[1]) * L), z = Math.min(0.9999, i) * (C.length - 1), k = Math.floor(z), f = z - k; for (let m = 0; m < 3; m++) O[q * 4 + m] = C[0][m] + (C[k][m] + (C[k + 1][m] - C[k][m]) * f - C[0][m]) * t; O[q * 4 + 3] = 255; }
  return O;
}
// Всё вместе. z: { doma: [[x, y, r]…] в долях ширины экрана от левого верхнего угла, W, H, zerno }
export function sotkat({ doma, W, H, zerno }, T) {
  const v = H / W, sh = Math.min(1 / T.zapas, 2 / v / T.zapas), ox = (1 - sh) / 2, oy = (2 - sh * v) / 2; // экран посреди листа, с запасом по краям
  const S = stech(doma.map(([x, y, r]) => [ox + x * sh, oy + y * sh, (r / 0.08) ** 2]), zerno, T), D = volokna(S, [ox, oy, sh, sh * v], W, H, zerno, T);
  return pokrasit(D, W, H, doma.map(([x, y, r]) => [x * W, y * W, r * W]), T);
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = e => { const t = performance.now(), { n, z, T } = e.data, O = sotkat(z, T); self.postMessage({ n, W: z.W, H: z.H, O, ms: performance.now() - t }, [O.buffer]); };
// Игра зовёт один раз на бой: gotovo получает готовую картинку. Новый бой отменяет прежний расчёт.
export function sozdatTkan(T, adres) {
  let w = null, n = 0; const E = { ms: 0, zovi(z, gotovo, sboj) { const moj = ++n; try { if (w) w.terminate(); w = new Worker(adres, { type: 'module' }); w.onmessage = e => { const o = e.data; w.terminate(); w = null; if (o.n !== n || moj !== n) return; E.ms = Math.round(o.ms); gotovo(new ImageData(o.O, o.W, o.H)); }; w.onerror = () => { w = null; if (moj === n) sboj(); }; w.postMessage({ n: moj, z, T }); } catch { w = null; sboj(); } }, stop() { n++; if (w) w.terminate(); w = null; } };
  return E;
}
