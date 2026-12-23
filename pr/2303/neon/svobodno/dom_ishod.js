// dom_ishod.js — чем кончился бой, то и видно в сети (АРИЗ design/neon_dom/ariz_ishod_v_seti_2312.md; числа neon.json → dom_set.ishod).
// Закон один: путь боя от моего Ядра к чужому ложится на сеть. Победа — путь становится новой ветвью, свет бежит по ней ко мне и дальше, к следующему врагу.
// Поражение — путь ложится на ствол между мной и врагом и горит ровно до того места, куда я дотянулся.
// Сеть здесь не рисуем: дом даёт точки ветви и ствола на экране, тут только путь боя, его свет и камера.
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, gl = t => (t = lim(t), t * t * (3 - 2 * t));
const dl = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// Точка ломаной на доле s её длины
export function lomanaya(P) { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + dl(P[i - 1], P[i])); const vse = L.at(-1) || 1; return { dlina: vse, v(s) { const g = lim(s) * vse; let i = 1; while (i < P.length - 1 && L[i] < g) i++; const k = lim((g - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1])); return [mix(P[i - 1][0], P[i][0], k), mix(P[i - 1][1], P[i][1], k)]; } }; }
// Близость: сколько искр осталось в чужом Ядре после моего лучшего удара. До Ядра не достал — доля сил, но выше половины ствола она не поднимает
export function mera(log, dolya, N) {
  const i = log && log.pole ? log.pole.findIndex(p => p[3] === 'hq' && p[4] === 2) : -1; if (i >= 0 && log.yadro != null) { const bylo = Math.max(1, log.pole[i][5], ...(log.snimki || []).map(q => (q[i + 1] || [])[0] === 2 ? q[i + 1][1] : 0)), n = Math.max(1, Math.ceil(log.yadro)); return { n, s: mix(N.udar[0], N.udar[1], lim(1 - n / bylo)) }; }
  return { n: null, s: mix(N.sily[0], N.sily[1], lim(dolya * 2)) };
}
export function sozdat({ N, X, svet }) {
  let F = null, V = [], P = [], t = 0;
  // Путь боя на поле: разряд «Вспышки», а без неё плавная дорога с такими же отростками
  function nachat({ rus, vetki, A, B, planety }) {
    let sd = 91; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647; if (!rus || rus.length < 8) { rus = []; vetki = []; const d = dl(A, B), k = 46; for (let i = 0; i <= k; i++) { const s = i / k, o = Math.sin(s * Math.PI); rus.push([mix(A[0], B[0], s) + o * (26 * Math.sin(s * 5.2 + 0.6) + 6 * Math.sin(s * 19)), mix(A[1], B[1], s) + o * 5 * Math.cos(s * 13)]); }
      for (let i = 3; i < k - 2; i += 2) { let [x, y] = rus[i], u = Math.atan2(B[1] - A[1], B[0] - A[0]) + (r() < 0.5 ? -1 : 1) * (0.5 + 0.6 * r()); const L = [[x, y]], l = d * (0.04 + 0.08 * r()); for (let j = 0; j < 6; j++) { u += (r() - 0.5) * 0.8; x += Math.cos(u) * l / 6; y += Math.sin(u) * l / 6; L.push([x, y]); } vetki.push({ u: i / k, t: L, w: 1 + r() }); } }
    const n = N.tochek, l = lomanaya(rus); F = Array.from({ length: n + 1 }, (_, i) => l.v(i / n)); t = 0;
    // точка рядом с путём: доля пути и отступ вдоль и поперёк, поэтому ветки едут вместе с ним
    const ryadom = (p, i) => { const [a, tx, ty] = kas(F, i), x = p[0] - a[0], y = p[1] - a[1]; return { i, v: x * tx + y * ty, o: x * -ty + y * tx }; };
    V = vetki.map(v => { const i = Math.round(lim(v.u) * n); return { i, w: v.w, t: v.t.map(p => ryadom(p, i)) }; });
    P = planety.map(p => { let i = 0, b = 1e9; F.forEach((q, j) => { const g = dl(q, [p.x, p.y]); if (g < b) { b = g; i = j; } }); return { ...ryadom([p.x, p.y], i), r: p.r, kto: p.v }; });
  }
  const kas = (L, i) => { const a = L[Math.max(0, i - 2)], b = L[Math.min(L.length - 1, i + 2)], g = dl(a, b) || 1; return [L[i], (b[0] - a[0]) / g, (b[1] - a[1]) / g]; };
  // Путь на полпути к сети: u — 1 поле, 0 сеть. Чужой конец приходит последним: видно, как бой втягивается в кончик
  const kuda = (C, u) => { const l = lomanaya(C), n = F.length - 1; return F.map((p, i) => { const s = i / n, k = gl(lim((1 - u) * (1 + N.sled) - N.sled * s)), q = l.v(s); return [mix(p[0], q[0], k), mix(p[1], q[1], k)]; }); };
  const linii = (L, ot, do_, sl, a) => { X.lineCap = X.lineJoin = 'round'; for (const [w, k, c] of sl) { X.globalAlpha = lim(k * a); X.strokeStyle = c; X.lineWidth = w; X.beginPath(); for (let i = ot; i <= do_; i++) X[i > ot ? 'lineTo' : 'moveTo'](L[i][0], L[i][1]); X.stroke(); } };
  const SLOI = (c, w) => [[26 * w, 0.05, c], [15 * w, 0.09, c], [8 * w, 0.2, c], [3.6 * w, 0.75, c], [1.6 * w, 1, '#ffffff']];
  return {
    nachat, est: () => !!F, konec() { F = null; }, tochka: (C, s) => lomanaya(C).v(s),
    // C — куда ложится путь (точки на экране), u — сколько ещё до сети, a — яркость, do_ — докуда горит мой свет, zol — насколько он уже золотой
    ris(dt, { C, u, a, do_ = 1, zol = 0, chuzhoj = 0 }) {
      if (!F || a < 0.01) return; t += dt; const L = kuda(C, u), n = L.length - 1, k = Math.round(lim(do_) * n), w = mix(N.tolsh, 1, gl(u)), m = mix(N.vetki, 1, gl(u)), cv = zol > 0.5 ? '#ffb545' : '#25c8ff'; X.save(); X.globalCompositeOperation = 'lighter';
      if (chuzhoj > 0.01 && k < n) { X.globalCompositeOperation = 'source-over'; linii(L, k, n, [[N.ugolj * (1 - gl(u)) + 0.1, 0.8, '#14020c']], a * chuzhoj); X.globalCompositeOperation = 'lighter'; svet(L[n][0], L[n][1], 34, '#ff2f66', a * chuzhoj * (1 - u)); linii(L, k, n, [[22 * w, 0.1, '#ff2f66'], [11 * w, 0.28, '#ff2f66'], [4.5 * w, 0.8, '#ff3d6f'], [1.4 * w, 0.8, '#ffc2d3']], a * chuzhoj); } // дальше ствол держит враг
      for (const v of V) { if (v.i > k) continue; const [p, tx, ty] = kas(L, v.i); X.lineCap = 'round'; X.strokeStyle = cv; for (const [q, g] of [[4, 0.12], [1.1, 0.7]]) { X.globalAlpha = g * a * lim(m * 1.4); X.lineWidth = v.w * q * w; X.beginPath(); v.t.forEach((e, j) => X[j ? 'lineTo' : 'moveTo'](p[0] + (tx * e.v - ty * e.o) * m, p[1] + (ty * e.v + tx * e.o) * m)); X.stroke(); } }
      if (k > 0) linii(L, 0, k, SLOI(cv, w), a * (0.92 + 0.08 * Math.sin(t * 9))); if (chuzhoj && k > 0 && k < n) { const [x, y] = L[k], e = 1 + 0.12 * Math.sin(t * 5); svet(x, y, 40 * e, '#25c8ff', a); svet(x, y, 15 * e, '#ffffff', a); } // край моего света
      // планеты боя втягиваются в путь и растворяются в нём
      if (u > 0.01) for (const q of P) { const [p, tx, ty] = kas(L, q.i), g = gl(u * 1.15), x = p[0] + (tx * q.v - ty * q.o) * g, y = p[1] + (ty * q.v + tx * q.o) * g, r = q.r * mix(0.35, 1.7, g); svet(x, y, r * 1.3, chuzhoj && q.kto !== 1 ? '#ff2f66' : '#25c8ff', 0.75 * a * gl(u * 2.5)); svet(x, y, r * 0.45, '#ffffff', 0.7 * a * gl(u * 2.5)); }
      X.restore(); return L[k];
    },
    // Взрыв на взятом Ядре — та же «Первая вспышка» (lor/lor.js), s — секунд от неё
    vzryv(x, y, s, k = 1, c = '#cfeeff') { if (s < 0 || s > 2.4) return; svet(x, y, (60 + 900 * (1 - Math.exp(-5 * s))) * k, c, 0.95 * Math.exp(-2.1 * s)); svet(x, y, (30 + 300 * (1 - Math.exp(-6 * s))) * k, '#ffffff', Math.exp(-4.5 * s)); if (k >= 1 && s < 1.1) { X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha = 0.55 * (1 - s / 1.1); X.strokeStyle = c; X.lineWidth = 3 * (1 - s / 1.1) + 0.5; X.beginPath(); X.arc(x, y, 620 * k * (1 - Math.exp(-3 * s)), 0, 7); X.stroke(); X.restore(); } },
    // Мысль бежит дальше: комета по ломаной, f — где голова
    kometa(C, f, a = 1) { if (f <= 0 || f >= 1.12) return; const l = lomanaya(C), h = N.hvost / l.dlina; for (let i = 0; i < 30; i++) { const s = f - i * h / 30; if (s < 0 || s > 1) continue; const p = l.v(s), q = 1 - i / 30; svet(p[0], p[1], 5 + 17 * q, i ? '#8fdcff' : '#ffffff', a * q * (i ? 0.42 : 1)); } svet(...l.v(Math.min(1, f)), 34, '#25c8ff', 0.6 * a * lim((1.12 - f) * 8)); },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['43bc2b8'] = 1;
