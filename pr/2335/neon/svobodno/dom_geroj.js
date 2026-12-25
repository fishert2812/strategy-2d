// dom_geroj.js — два главных нейрона дома «Сеть»: мой и чужой (АРИЗ design/neon_dom/ariz_odin_mir_2312.md; числа neon.json → dom_set.geroj).
// Рисуются один раз после победы на свой холст, кадр только ставит готовую картинку. Мой растёт из боёв: после первой победы росток, дальше каждая победа — своя ветвь или корень. Быстрый бой — длинная прямая, долгий — короткая толстая и кустистая, на волоске — с изломом, сторона ветви — сторона поля. Ветвь не меняет вида, только крепнет.
// Объём без швов: всё дерево проходим слоями — край, тело, свет, блик. Слой сразу у всех ветвей, поэтому на развилках они срастаются.
import { sluchaj } from './dom_rozhd.js?b=aff8d78';
const TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, lim = v => Math.min(1, Math.max(0, v));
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
  // Мой нейрон. (0, 0) — середина тела, следующий бой в точке (0, −N.D). boi — нравы взятых боёв по порядку побед (nrav из dom_rozhd.js)
  function moj(zerno, boi) {
    let cur = sluchaj(zerno * 31 + 5); const r = () => cur(), { L, vetv, g } = derevo(r), D = N.D, B = N.rost, m = boi.length, op = Math.min(1, m / B.polno), sila = mix(B.rostok, 1, Math.pow(op, B.kak)), do_ = mix(B.stvol_do[0], B.stvol_do[1], 1 - Math.exp(-m / B.stvol_do[2])), n = Math.round(D / 7), P = [], S = [], k1 = (r() < 0.5 ? -1 : 1) * (16 + 14 * r()), k2 = g() * 9;
    // ствол толстый до do_, дальше тонкий кончик тянется к следующему бою
    for (let i = 0; i <= n; i++) { const s = i / n, q = Math.max(0, 1 - s / do_); P.push([Math.sin(s * Math.PI) * k1 + Math.sin(s * TAU) * k2, -s * D * 0.94]); S.push(sila * (N.stvol * Math.pow(q, 0.6) + N.konus * Math.exp(-s * D / N.konus_dl)) * (1 + 0.05 * (r() - 0.5)) + 1.8); } L.push({ P, S, w: N.stvol }); const put = P.map(p => [...p]), vet = [];
    // ветвь растёт целиком из точки a: вид у неё прежний, меняется только размер
    const rosla = (ot, a, k) => { for (let i = ot; i < L.length; i++) { const q = L[i]; q.P = q.P.map(p => [a[0] + (p[0] - a[0]) * k, a[1] + (p[1] - a[1]) * k]); q.S = q.S.map(w => Math.max(0.7, w * (0.35 + 0.65 * k))); } };
    for (let i = 0; i < B.kornej; i++) { const s0 = i < 3 ? 0 : (i - 2) * B.koren_kazhdye, v = lim((m - s0) / B.koren_rastet + (i < 3 ? 0.45 : 0)); if (v <= 0.05) continue; cur = sluchaj(zerno * 17 + i * 977 + 3); const u = mix(-0.1, Math.PI + 0.1, ((i + 1) * 0.618) % 1) + g() * 0.1, a = [Math.cos(u) * N.telo[0] * 0.55 * sila, Math.sin(u) * N.telo[1] * 0.5 * sila + 3], ot = L.length; vetv(...a, u, B.koren, 11 * Math.pow(0.93, i), i < 4 ? 0 : 1, { kon: 0.5, raskryv: 2.5 }); rosla(ot, a, v); } // корни: чем больше побед, тем их больше и тем они длиннее
    let kr = 0; boi.forEach((b, i) => { cur = sluchaj(zerno * 131 + i * 7919 + 11);
      const v = mix(B.nov, 1, 1 - Math.exp(-(m - 1 - i) / B.krepnet)), dl = mix(0.72, 1.3, b.skor), tl = mix(0.72, 1.3, b.tyazh), ot = L.length, o = { kon: mix(0.42, 0.62, b.tyazh), raskryv: 1.6 }; let a, u, w, d, gl = 0;
      if (kr < B.suchev) { const s = Math.min(do_ - 0.06, B.mesta[kr % B.mesta.length]), p = P[Math.round(s * n)], zn = Math.abs(b.storona) > 0.2 ? Math.sign(b.storona) : (kr % 2 ? 1 : -1) * Math.sign(k1); a = [...p]; u = -Math.PI / 2 + zn * (0.62 + 0.3 * r()); d = B.such * dl * (1 - 0.055 * kr); w = Math.max(3, N.stvol * 0.6 * tl * Math.pow(0.8, kr)); gl = kr < 3 ? 0 : 1; o.k = -Math.PI / 2 + zn * 0.42; kr++; }
      else { const V = vet[Math.floor(r() * vet.length)], j = Math.round(mix(0.3, 0.85, r()) * (V.P.length - 1)), p = V.P[j], h = V.P[Math.max(0, j - 1)]; a = [...p]; u = Math.atan2(p[1] - h[1], p[0] - h[0]) + (r() < 0.5 ? -1 : 1) * (0.5 + 0.5 * r()); d = B.vetka * dl; w = Math.min(V.S[j] * 0.7, B.vetka_w * tl); gl = 2; o.raskryv = 1.2; }
      if (b.rana > 0.55) { const e = d * 0.45, zn = r() < 0.5 ? -1 : 1; vetv(...a, u, e, w, 3, { ...o, kon: 0.85 }); const Q = L.at(-1).P.at(-1); vetv(...Q, u + zn * 0.95, d * 0.6, w * 0.85, gl, { ...o, raskryv: 1 }); } else vetv(...a, u, d, w, gl, o); /* на волоске — излом */
      rosla(ot, a, v); const gl_ = L.slice(ot).reduce((x, y) => y.w > x.w ? y : x); vet.push(gl_); });
    const pole = [], R = mix(N.pole_r[0], N.pole_r[1], Math.sqrt(op)), kol = mix(N.pole_n[0], N.pole_n[1], op); cur = sluchaj(zerno * 7 + 1); for (let i = 0; i < kol; i++) { const q = L[Math.floor(r() * L.length)], p0 = q.P[Math.floor(r() * q.P.length)], u0 = r() * TAU, d = R * Math.pow(r(), 1.2) * 0.5, p = [p0[0] + Math.cos(u0) * d, p0[1] + Math.sin(u0) * d], Q = [p]; let u = r() * TAU, v = 0; for (let k = 0; k < 12 + r() * 22; k++) { v = v * 0.8 + g() * 0.3; u += v; p[0] += Math.cos(u) * 5; p[1] += Math.sin(u) * 5; Q.push([...p]); } Q[0] = [...Q[1]]; const bl = Math.max(0.25, 1 - d / R * 1.6); pole.push({ P: Q, a: (0.16 + 0.34 * r()) * bl, w: 0.6 + 0.7 * r(), c: r() < 0.72 ? N.cveta_polya[0] : N.cveta_polya[1] }); }
    return { c: lepit(N.W, N.H, N.W / 2, N.cy, L, [[0, 2, N.telo[0] * mix(0.55, 1, sila), N.telo[1] * mix(0.55, 1, sila)]], N.moj, N.moj_svet, r, pole), put, vet: vet.map(q => q.P.map(p => [...p])), boev: m };
  }
  function chuzhoj(zerno) { const r = sluchaj(zerno + 77), { L, vetv, g } = derevo(r), k = 8; for (let i = 0; i < k; i++) { const u = i / k * TAU + g() * 0.25; vetv(Math.cos(u) * 12, Math.sin(u) * 12, u, 46 + 34 * r(), 4 + 3.4 * r(), 1, { kon: 0.5, raskryv: 2.4 }); } return lepit(N.chW, N.chW, N.chW / 2, N.chW / 2, L, [[0, 0, N.ch_telo, N.ch_telo * 0.92]], N.chuzhoj, N.ch_svet, r, []); }
  let kM = '', M = null, C = null, byl = null;
  const naEkran = (a, b, p) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = l / N.D, u = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2; return [a[0] + (p[0] * Math.cos(u) - p[1] * Math.sin(u)) * k, a[1] + (p[0] * Math.sin(u) + p[1] * Math.cos(u)) * k]; };
  // Рисуем, только когда нейрон понадобился: в «Картинах» его не видно, а сам он стоил 0,1 с в миг победы
  let zhdu = null; const da = () => { if (zhdu) { const q = zhdu; zhdu = null; sobrat(...q); } }, sobrat = (zerno, boi) => { const a = zerno + JSON.stringify(boi); if (a !== kM) { kM = a; const novyj = moj(zerno, boi); byl = M && novyj.boev === M.boev + 1 ? M.c : null; /* прибавилась одна победа: её ветвь прорастёт на глазах */ M = novyj; C = chuzhoj(zerno + boi.length * 131); } };
  return {
    zagruz(zerno, boi) { zhdu = [zerno, boi]; }, info: () => da() || M && { boev: M.boev, vetvi: M.vet.map(P => P.at(-1).map(Math.round)) },
    // Ветвь боя i на экране: точки от ствола к кончику
    vetv: (i, a, b) => da() || M && M.vet[i] ? M.vet[i].map(p => naEkran(a, b, p)) : [],
    // Поставить мой нейрон так, чтобы тело стояло в a, а конец ствола смотрел в b
    moj(X, a, b, al, novaya = 1) { da(); if (!M || al < 0.01) return; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = l / N.D; X.save(); X.globalCompositeOperation = 'source-over'; X.globalAlpha = al; X.translate(a[0], a[1]); X.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2); X.scale(k, k); if (byl && novaya < 1) X.drawImage(byl, -N.W / 2, -N.cy, N.W, N.H); else byl = null; X.globalAlpha = al * novaya; X.drawImage(M.c, -N.W / 2, -N.cy, N.W, N.H); X.restore(); }, // novaya — насколько проросла ветвь последней победы
    chuzhoj(X, b, k, al, u) { da(); if (!C || al < 0.01) return; X.save(); X.globalCompositeOperation = 'source-over'; X.globalAlpha = al; X.translate(b[0], b[1]); X.rotate(u); X.scale(k, k); X.drawImage(C, -N.chW / 2, -N.chW / 2, N.chW, N.chW); X.restore(); },
    // Точка ствола на экране: s от 0 (я) до 1 (следующий бой)
    naStvole(a, b, s) { da(); const i = Math.min(0.999, s) * (M.put.length - 1), j = Math.floor(i), p = M.put[j], q = M.put[j + 1]; return naEkran(a, b, [mix(p[0], q[0], i - j), mix(p[1], q[1], i - j)]); },
  };
}
;(globalThis.__sb || (globalThis.__sb = {}))['aff8d78'] = 1;
