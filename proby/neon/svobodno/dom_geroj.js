// dom_geroj.js — два главных нейрона дома «Сеть»: мой и чужой (АРИЗ design/neon_dom/ariz_odin_mir_2312.md; числа neon.json → dom_set.geroj).
// Рисуются один раз после победы на свой холст, кадр только ставит готовую картинку. Мой: тело-конус, ствол вверх к следующему бою, сучья, корни веером. Чем больше побед, тем гуще тонкие веточки вокруг.
// Объём без швов: всё дерево проходим слоями — край, тело, свет, блик. Слой сразу у всех ветвей, поэтому на развилках они срастаются.
import { sluchaj } from './dom_rozhd.js';
const TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t;
export function sozdat(N) {
  // Ветвь: живая кривая. Сужается к концу, раздваивается, по дороге пускает веточки
  function derevo(r) {
    const L = [], g = () => r() + r() - 1;
    const vetv = (x, y, u, dl, w, gl, o = {}) => {
      const n = Math.max(4, Math.round(dl / 7)), P = [[x, y]], S = [w * (o.raskryv || 1)]; let izg = g() * 0.035; const kon = o.kon ?? 0.5;
      for (let i = 1; i <= n; i++) { izg = izg * 0.9 + g() * 0.042; u += izg + (o.k !== undefined ? Math.atan2(Math.sin(o.k - u), Math.cos(o.k - u)) * 0.05 : 0); x += Math.cos(u) * dl / n; y += Math.sin(u) * dl / n; P.push([x, y]); const s = i / n; S.push(Math.max(0.7, (w * mix(1, kon, s) + w * ((o.raskryv || 1) - 1) * Math.exp(-s * dl / 26)) * (1 + (w > 5 ? 0.08 : 0.2) * (r() - 0.5))));
        if (gl < 4 && w > 1.1 && i > 2 && r() < N.vetochek * (gl ? 1 : 0.8)) vetv(x, y, u + (r() < 0.5 ? -1 : 1) * (0.6 + 0.6 * r()), dl * (0.16 + 0.22 * r()) + 14, Math.max(0.9, w * 0.2), gl + 2); }
      L.push({ P, S, w }); if (gl < 3 && w * kon > 1.2) { const d = 0.28 + 0.3 * r(), z = r() < 0.5 ? 1 : -1; vetv(x, y, u + z * d, dl * (0.6 + 0.25 * r()), w * kon * 0.86, gl + 1); vetv(x, y, u - z * (0.75 - d) * 0.9, dl * (0.5 + 0.3 * r()), w * kon * 0.68, gl + 1); }
    };
    return { L, vetv, g };
  }
  const lenta = (x, P, S, k, sx, sy) => { const n = P.length - 1, A = [], B = []; for (let i = 0; i <= n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = S[i] * k / 2, cx = P[i][0] + sx * S[i], cy = P[i][1] + sy * S[i]; A.push([cx - dy / l * w, cy + dx / l * w]); B.push([cx + dy / l * w, cy - dx / l * w]); } x.moveTo(...A[0]); for (const q of A) x.lineTo(...q); x.arc(P[n][0] + sx * S[n], P[n][1] + sy * S[n], S[n] * k / 2, 0, TAU); for (const q of B.reverse()) x.lineTo(...q); x.closePath(); };
  // tela — [x, y, rx, ry]; cveta — от края к блику; svet_ — ореол
  function lepit(W, H, cx, cy, L, tela, cveta, svet_, r, pole) {
    const D = N.dpr, c = document.createElement('canvas'); c.width = W * D; c.height = H * D; const x = c.getContext('2d'); x.setTransform(D, 0, 0, D, cx * D, cy * D); x.lineCap = x.lineJoin = 'round'; L.sort((a, b) => a.w - b.w);
    // тонкая сеточка моих же веточек: гуще у тела, с победами шире
    for (const q of pole) { x.globalAlpha = q.a; x.strokeStyle = q.c; x.lineWidth = q.w; x.beginPath(); q.P.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.stroke(); }
    x.globalAlpha = 1; const SL = [[1.16, 0, 0], [1, 0, 0], [0.66, -0.12, -0.1], [0.26, -0.2, -0.17]];
    SL.forEach(([k, sx, sy], j) => { x.fillStyle = cveta[j]; x.beginPath(); for (const q of L) if (j < 2 || q.w > 1.6) lenta(x, q.P, q.S, k, sx, sy); x.fill('nonzero'); for (const t of tela) { x.beginPath(); x.ellipse(t[0] + sx * t[2] * 0.9, t[1] + sy * t[3] * 0.9, t[2] * (j ? k : 1.05), t[3] * (j ? k : 1.05), 0, 0, TAU); x.fill(); } if (j === 2) pyatna(); });
    // шероховатость: мягкие тёмные и светлые пятна по телу и толстым ветвям
    function pyatna() { x.globalCompositeOperation = 'source-atop'; for (const q of L) if (q.w > 4) q.P.forEach((p, i) => { for (let k = 0; k < 2; k++) { const w = q.S[i]; x.globalAlpha = 0.1 + 0.16 * r(); x.fillStyle = r() < 0.6 ? cveta[0] : cveta[3]; x.beginPath(); x.ellipse(p[0] + (r() - 0.5) * w, p[1] + (r() - 0.5) * w, w * (0.06 + 0.12 * r()), w * (0.1 + 0.2 * r()), r() * 3, 0, TAU); x.fill(); } }); for (const t of tela) for (let k = 0; k < 90; k++) { const u = r() * TAU, d = Math.sqrt(r()); x.globalAlpha = 0.07 + 0.12 * r(); x.fillStyle = r() < 0.6 ? cveta[0] : cveta[3]; x.beginPath(); x.ellipse(t[0] + Math.cos(u) * d * t[2], t[1] + Math.sin(u) * d * t[3], 1 + 3.5 * r(), 1 + 2.5 * r(), r() * 3, 0, TAU); x.fill(); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
    // шипики
    x.strokeStyle = cveta[2]; x.fillStyle = cveta[3]; for (const q of L) if (q.w > 1) for (let i = 1; i < q.P.length; i++) { if (r() > N.shipov) continue; const a = q.P[i - 1], b = q.P[i], u = Math.atan2(b[1] - a[1], b[0] - a[0]) + (r() < 0.5 ? 1 : -1) * (1.2 + 0.7 * r()), l = q.S[i] / 2 + 2 + 3.4 * r(), e = [b[0] + Math.cos(u) * l, b[1] + Math.sin(u) * l]; x.globalAlpha = 0.75; x.lineWidth = 0.7; x.beginPath(); x.moveTo(...b); x.lineTo(...e); x.stroke(); x.beginPath(); x.arc(...e, 0.5 + 0.9 * r() * r(), 0, TAU); x.fill(); }
    // ореол: та же картинка, уменьшенная и размытая, ложится под неё; к краям холста всё тает
    const m = document.createElement('canvas'); m.width = c.width >> 4; m.height = c.height >> 4; const y = m.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, m.width, m.height); y.globalCompositeOperation = 'source-in'; y.fillStyle = svet_; y.fillRect(0, 0, m.width, m.height);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = N.oreol; x.globalCompositeOperation = 'destination-over'; x.imageSmoothingQuality = 'high'; x.drawImage(m, 0, 0, c.width, c.height); x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in';
    for (const v of [0, 1]) { const g = v ? x.createLinearGradient(0, 0, 0, c.height) : x.createLinearGradient(0, 0, c.width, 0); g.addColorStop(0, 'transparent'); g.addColorStop(0.12, '#000'); g.addColorStop(0.88, '#000'); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); } return c;
  }
  // Мой нейрон. (0, 0) — середина тела, следующий бой в точке (0, −N.D)
  function moj(zerno, op) {
    const r = sluchaj(zerno), { L, vetv, g } = derevo(r), D = N.D, n = Math.round(D / 7), P = [], S = [], k1 = (r() < 0.5 ? -1 : 1) * (16 + 14 * r()), k2 = g() * 9;
    for (let i = 0; i <= n; i++) { const s = i / n; P.push([Math.sin(s * Math.PI) * k1 + Math.sin(s * TAU) * k2, -s * D * 0.94]); S.push((N.stvol * Math.pow(1 - s, 0.75) + 1.6 + N.konus * Math.exp(-s * D / N.konus_dl)) * (1 + 0.05 * (r() - 0.5))); } L.push({ P, S, w: N.stvol }); const put = P.map(p => [...p]);
    for (const [s, z, dl, w] of N.suchya) { const p = P[Math.round(s * n)], zn = z * Math.sign(k1); vetv(p[0], p[1], -Math.PI / 2 + zn * 0.75, dl, S[Math.round(s * n)] * w, 0, { kon: 0.55, raskryv: 1.5, k: -Math.PI / 2 + zn * 0.42 }); }
    const kor = N.kornej[0] + Math.round(N.kornej[1] * op); for (let i = 0; i < kor; i++) { const u = mix(-0.12, Math.PI + 0.12, (i + 0.5) / kor) + g() * 0.13, x0 = Math.cos(u) * N.telo[0] * 0.55, y0 = Math.sin(u) * N.telo[1] * 0.5 + 4; vetv(x0, y0, u, 120 + 70 * r(), 7 + 6 * r(), 0, { kon: 0.55, raskryv: 2.6 }); }
    const pole = [], R = N.pole_r[0] + (N.pole_r[1] - N.pole_r[0]) * Math.sqrt(op), kol = N.pole_n[0] + (N.pole_n[1] - N.pole_n[0]) * op; for (let i = 0; i < kol; i++) { const q = L[Math.floor(r() * L.length)], p0 = q.P[Math.floor(r() * q.P.length)], u0 = r() * TAU, d = R * Math.pow(r(), 1.2) * 0.5, p = [p0[0] + Math.cos(u0) * d, p0[1] + Math.sin(u0) * d], Q = [p]; let u = r() * TAU, v = 0; for (let k = 0; k < 12 + r() * 22; k++) { v = v * 0.8 + g() * 0.3; u += v; p[0] += Math.cos(u) * 5; p[1] += Math.sin(u) * 5; Q.push([...p]); } Q[0] = [...Q[1]]; const bl = Math.max(0.25, 1 - d / R * 1.6); pole.push({ P: Q, a: (0.16 + 0.34 * r()) * bl, w: 0.6 + 0.7 * r(), c: r() < 0.72 ? N.cveta_polya[0] : N.cveta_polya[1] }); }
    return { c: lepit(N.W, N.H, N.W / 2, N.cy, L, [[0, 2, ...N.telo]], N.moj, N.moj_svet, r, pole), put };
  }
  function chuzhoj(zerno) { const r = sluchaj(zerno + 77), { L, vetv, g } = derevo(r), k = 8; for (let i = 0; i < k; i++) { const u = i / k * TAU + g() * 0.25; vetv(Math.cos(u) * 12, Math.sin(u) * 12, u, 46 + 34 * r(), 4 + 3.4 * r(), 1, { kon: 0.5, raskryv: 2.4 }); } return lepit(N.chW, N.chW, N.chW / 2, N.chW / 2, L, [[0, 0, N.ch_telo, N.ch_telo * 0.92]], N.chuzhoj, N.ch_svet, r, []); }
  let kM = '', kC = '', M = null, C = null;
  return {
    zagruz(zerno, op) { const a = [zerno, op].join(); if (a !== kM) { kM = a; M = moj(zerno, op); C = chuzhoj(zerno); } },
    // Поставить мой нейрон так, чтобы тело стояло в a, а конец ствола смотрел в b
    moj(X, a, b, al) { if (!M || al < 0.01) return; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = l / N.D; X.save(); X.globalCompositeOperation = 'source-over'; X.globalAlpha = al; X.translate(a[0], a[1]); X.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2); X.scale(k, k); X.drawImage(M.c, -N.W / 2, -N.cy, N.W, N.H); X.restore(); },
    chuzhoj(X, b, k, al, u) { if (!C || al < 0.01) return; X.save(); X.globalCompositeOperation = 'source-over'; X.globalAlpha = al; X.translate(b[0], b[1]); X.rotate(u); X.scale(k, k); X.drawImage(C, -N.chW / 2, -N.chW / 2, N.chW, N.chW); X.restore(); },
    // Точка ствола на экране: s от 0 (я) до 1 (следующий бой)
    naStvole(a, b, s) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = l / N.D, u = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, i = Math.min(0.999, s) * (M.put.length - 1), j = Math.floor(i), p = [mix(M.put[j][0], M.put[j + 1][0], i - j), mix(M.put[j][1], M.put[j + 1][1], i - j)]; return [a[0] + (p[0] * Math.cos(u) - p[1] * Math.sin(u)) * k, a[1] + (p[0] * Math.sin(u) + p[1] * Math.cos(u)) * k]; },
  };
}
