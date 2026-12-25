// Упругое тело и звук удара: общий счёт «Сочного залпа» для похода (sochno.js) и других игр (rezhimy/sochno_igr.js). Рисования и правил здесь нет.
// Край — N точек, каждая помнит отклонение u и скорость w, соседние тянут друг друга; x, y — сдвиг тела, m — размер. Длины — в радиусах планеты.
export const N = 48, DU = Math.PI * 2 / N, SHAG = 1 / 240; // точек края; шаг счёта, с (волна не обгоняет сетку: volna · SHAG < DU)
export const mezhdu = (p, k) => p[0] + (p[1] - p[0]) * k, tesno = (x, m) => m * Math.tanh(x / m), plav = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), vsplesk = (t, V) => t < V.pik_s ? Math.sin(t / V.pik_s * 1.5708) : 1 - plav((t - V.pik_s) / (V.s - V.pik_s));
export const novoeTelo = () => ({ u: new Float32Array(N), w: new Float32Array(N), x: 0, y: 0, vx: 0, vy: 0, m: 0, vm: 0, zhiv: false });
// край отходит на sila (плюс — наружу) вокруг угла a, ширина shir; вмятина видна в том же кадре и сразу идёт дальше; отскок прошлого удара она гасит, иначе частые искры попадали ему в такт и пропадали; dno — глубже не копится
export const vmyat = (b, a, sila, shir, dno = -9) => { for (let i = 0; i < N; i++) { let q = i * DU - a; q -= Math.round(q / (2 * Math.PI)) * 2 * Math.PI; const g = Math.exp(-q * q / (shir * shir)); if (sila < 0) { b.w[i] *= 1 - g; if (b.u[i] > 0) b.u[i] *= 1 - g; } b.u[i] = Math.max(b.u[i] + sila * g, Math.min(b.u[i], dno * g)); } b.zhiv = true; };
export const tolknut = (b, a, s) => { b.x += Math.cos(a) * s * 0.4; b.y += Math.sin(a) * s * 0.4; b.vx += Math.cos(a) * s * 32; b.vy += Math.sin(a) * s * 32; b.zhiv = true; }; // часть сдвига сразу, остальное скоростью: пик через 30–40 мс

export function shagTela(b, T, h) { // один шаг упругого тела
  const { u, w } = b, c = T.volna * T.volna / (DU * DU); let sr = 0, sila = 0;
  for (let i = 0; i < N; i++) sr += u[i]; sr /= N; // объём тот же: вмялось здесь — вышло по бокам
  for (let i = 0; i < N; i++) { w[i] += (c * (u[(i + 1) % N] + u[(i + N - 1) % N] - 2 * u[i]) - T.zhest * u[i] - T.vyaz * w[i]) * h; }
  for (let i = 0; i < N; i++) { u[i] += w[i] * h - sr * 0.2; sila = Math.max(sila, Math.abs(u[i]), Math.abs(w[i]) * 0.02); }
  b.vx -= (T.mesto[0] * b.x + T.mesto[1] * b.vx) * h; b.vy -= (T.mesto[0] * b.y + T.mesto[1] * b.vy) * h; b.vm -= (T.rost[0] * b.m + T.rost[1] * b.vm) * h;
  b.x += b.vx * h; b.y += b.vy * h; b.m += b.vm * h;
  return Math.max(sila, Math.abs(b.x), Math.abs(b.y), Math.abs(b.m), Math.abs(b.vx) * 0.02, Math.abs(b.vy) * 0.02, Math.abs(b.vm) * 0.02);
}
// кадр длиной h: счёт мелкими шагами; тело успокоилось — ровное и больше не считается
export function kadrTela(b, T, h) { if (!b.zhiv) return; let q = 1; const n = Math.max(1, Math.round(h / SHAG)); for (let i = 0; i < n; i++) q = shagTela(b, T, h / n); if (q < 0.002) { b.zhiv = false; b.u.fill(0); b.w.fill(0); b.x = b.y = b.vx = b.vy = b.m = b.vm = 0; } }
// Звук: три удара считаем один раз. Тон быстро падает и гнётся перегрузкой — низ слышен и на маленьком динамике.
let bufer = null;
export function zvuki(A) {
  if (bufer && bufer.A === A) return bufer; const sr = A.sampleRate; let zer = 1; const shum = () => (zer = zer * 16807 % 2147483647) / 1073741823.5 - 1;
  const udar = (dl, F, spad, shch) => { const b = A.createBuffer(1, Math.ceil(sr * dl), sr), y = b.getChannelData(0); let f = 0, sh = 0;
    for (let i = 0; i < y.length; i++) { const t = i / sr; f += 2 * Math.PI * F(t) / sr; sh += (shum() - sh) * 0.35; y[i] = (Math.tanh(Math.sin(f) * 2.4 * Math.exp(-t / spad)) * 0.8 + sh * shch[0] * Math.exp(-t / shch[1])) * Math.min(1, t / 0.0008) * Math.min(1, (dl - t) / 0.01); } return b; };
  return bufer = { A, zalp: udar(0.2, t => 88 + 330 * Math.exp(-t / 0.022), 0.05, [0.9, 0.007]), udar: udar(0.09, t => 125 + 260 * Math.exp(-t / 0.01), 0.022, [0.8, 0.009]),
    vzyat: udar(0.32, t => t < 0.045 ? 150 + 9000 * t : 85 + 470 * Math.exp(-(t - 0.045) / 0.03), 0.085, [0.7, 0.02]) }; // пробка: тон подскакивает и проваливается
}
;(globalThis.__sb || (globalThis.__sb = {}))['f7f32fb'] = 1;
