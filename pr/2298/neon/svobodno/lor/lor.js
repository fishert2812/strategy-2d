// Проба лора «Вспышка» (АРИЗ design/neon_lor/ariz_vspyshka_2312.md): вселенная думает вспышками, и где вспыхнуло, остаётся свет.
// Всё из настоящих 80 побед похода (boi.json). Небо: от Большого взрыва до сейчас. Мир: поле конца боя сворачивается в шар, на нём твои ходы идут заново.
import { galaktika, mesto, pyatno, rnd, zvezdy, tumannost, CVS } from '../nebo_igroka.js?b=ad850d1';
import { krupinki, sozdatGL } from './svet.js?b=ad850d1';
import { Z, zavesti } from '../zvuk_vspyshki.js?b=ad850d1';
const [K, D] = await Promise.all(['lor.json?b=ad850d1', 'boi.json?b=ad850d1'].map(f => fetch(f).then(r => r.json()))), B = D.boi, $ = i => document.getElementById(i);
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, gl = t => (t = lim(t, 0, 1), t * t * (3 - 2 * t)), mezh = (t, a, b) => gl((t - a) / (b - a));
const cv = $('fon'), X = cv.getContext('2d'), L = sozdatGL($('gl'), K), G = galaktika(), NEM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let W, H, zv; const razmer = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; X.setTransform(d, 0, 0, d, 0, 0); L.razmer(W, H, d); zv = zvezdy(W, H, 190, 0.8, 5, 0.7); }; razmer(); addEventListener('resize', razmer);
// Часы неба: бой за боем в настоящем порядке. Не вышло сразу — перед вспышкой столько же розовых проблесков, сколько было поражений.
let konec = K.vzryv_s; for (const b of B) { b.g0 = konec; konec += K.mir_s * (0.45 + b.T / 700) + b.p * K.nojetraz_s; b.g1 = konec; b.sila = Math.min(2.2, 0.6 + b.h.length / 7 / 220 + b.p * 0.17); }
// Новая победа будит похожие прежние: близкие по длине, числу ходов и упорству. Отклик летит искрой и гаснет.
B.forEach((b, i) => { b.eho = B.slice(0, i).map((a, j) => [Math.abs(Math.log(a.T / b.T)) + Math.abs(a.h.length - b.h.length) / 500 + Math.abs(a.p - b.p) * 0.2 + (i - j < 5 ? 1 : 0), j]).sort((x, y) => x[0] - y[0]).slice(0, 3).map(q => q[1]); });
L.pyl(B, mesto);
const S = { vid: 'tma', t: 0, nebo: 0, i: -1, m: 0, zum: 0, palec: null, gor: -1, zvuk: -1, pov: 0.5, avto: true, u: 0 };
const cvet = i => CVS[Math.floor(i / 16)], pyt = p => p ? `с ${['', '2-й', '3-й', '4-й', '5-й', '6-й', '7-й', '8-й', '9-й'][p]} попытки` : 'с первого раза', vr = t => `${Math.floor(t / 600)}:${String(Math.floor(t / 10) % 60).padStart(2, '0')}`, imya = b => b.k[0] === 'с' ? `Страж ${b.k[1]}` : `Бой ${b.k}`;
const den = b => new Date(b.t + 288e5).getUTCDate() + ' декабря';
const slovo = (h, da = true) => { const e = $('pod'); if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } e.classList.toggle('da', da && !!h); };
const knopki = (a, b) => { $('kn').classList.toggle('da', !!b); if (b) { $('a').textContent = a; $('b').textContent = b; } };
// Моменты мира в секундах от касания: налёт камеры, поле замерло, свернулось в шар, ходы, тишина, вспышка.
const M = {}; { let s = K.nalet_s; for (const k of ['zamer', 'shar', 'hod', 'tish', 'rassvet']) { M[k] = s; s += K[k + '_s']; } M.vse = s; }
const vmir = (i, ryadom) => { S.vid = 'mir'; S.i = i; S.blizko = ryadom; S.m = ryadom ? K.nalet_s - 0.4 : 0; /* соседний мир: камера уже близко */ S.avto = true; S.zvuk = 0; S.u = 0; L.mir(krupinki(B[i], i, K), B[i], Math.floor(i / 16)); knopki(); slovo(''); };
const vnebo = () => { S.vid = 'uhod'; knopki(); slovo(''); };
const svet = (x, y, r, c, a) => { if (a < 0.004) return; X.globalAlpha = Math.min(1, a); X.drawImage(pyatno(c), x - r, y - r, r * 2, r * 2); };
const kuda = i => { const [u, v] = mesto(i), s = Math.sin(S.pov), c = Math.cos(S.pov); return [u * c - v * s, (u * s + v * c) * K.szh]; };

function nebo(dt) {
  const t = S.nebo, z = S.zum, R0 = W * 0.47, S1 = K.R / K.rw, mas = R0 * Math.pow(S1 / R0, z), c = S.i < 0 ? [0, 0] : kuda(S.i), q = S.i < 0 ? 0 : (1 / R0 - 1 / mas) / (1 / R0 - 1 / S1), kx = c[0] * q, ky = c[1] * q, cx = W / 2, cy = mix(H * 0.43, H * 0.42, z), px = cx - kx * mas, py = cy - ky * mas;
  X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1; X.fillStyle = '#020107'; X.fillRect(0, 0, W, H); const ya = mezh(t, 0.7, K.vzryv_s);
  X.globalAlpha = 0.5 * ya; X.drawImage(tumannost(5), -W * 0.1, -H * 0.1, W * 1.2, H * 1.2); X.globalAlpha = ya; X.drawImage(zv, 0, 0, W, H);
  if (z < 0.55) G.ris(X, px, py, mas, K.szh, S.pov, 0.95 * (1 - mezh(z, 0.08, 0.46)));
  X.globalCompositeOperation = 'lighter'; const vz = lim(t / K.vzryv_s, 0, 1);
  if (t > 0 && vz < 1) { const v = Math.exp(-t * 2.1); svet(cx, cy, 60 + 900 * (1 - Math.exp(-t * 5)), '#cfeeff', v); svet(cx, cy, 30 + 260 * (1 - Math.exp(-t * 3)), '#ffffff', v * 1.4); svet(cx, cy, 300, '#7a5cff', 0.5 * mezh(t, 0.1, 0.8) * (1 - vz)); }
  if (S.vid === 'tma') { const d = 0.6 + 0.4 * Math.sin(S.t * 2.2); svet(cx, cy, 5 + d * 3, '#ffffff', 0.9); svet(cx, cy, 34 + 12 * d, '#7fd8ff', 0.3 * d); }
  while (S.gor < B.length - 1 && t >= B[S.gor + 1].g1 - 0.02) { S.gor++; G.zazhech(S.gor, 3, 0.55 + 0.45 * B[S.gor].sila); Z.mir(S.gor, B[S.gor].p); }
  if (z < 0.8) for (let i = 0; i < B.length; i++) { const b = B[i]; if (t < b.g0) break; const [u, v] = kuda(i), x = px + u * mas, y = py + v * mas, vid = i === S.i ? 1 - mezh(z, 0.62, 0.8) : 1 - mezh(z, 0.2, 0.55);
    if (t < b.g1) { const f = (t - b.g0) / K.nojetraz_s; if (f < b.p) svet(x, y, 22, '#ff3d8b', 0.9 * (1 - f % 1)); } else { const v0 = Math.exp(-(t - b.g1) * 3.2), r = 1.6 + 5.2 * Math.min(1.6, b.sila * b.sila) * (0.5 + (i * 0.618 % 1)); svet(x, y, r * (1 + 7 * v0 * b.sila), v0 > 0.25 ? '#e8faff' : cvet(i), (0.75 + v0) * vid); svet(x, y, r * 0.55, '#ffffff', vid); if (b.p > 2) svet(x, y, 13 + b.p, '#ffcf6a', 0.5 * vid);
      const e = (Math.max(t, 0) - (t > konec + 1 && b.g2 ? b.g2 : b.g1)) / K.eho_s; if (t > konec + 1 && e > 0 && e < 3) svet(x, y, 26, '#e8faff', Math.exp(-e * 2) * vid); if (e < 1.9) for (const j of b.eho) { const [u2, w2] = kuda(j), X2 = px + u2 * mas, Y2 = py + w2 * mas, nx = (y - Y2) * 0.22, ny = (X2 - x) * 0.22; for (let n = 0; n < 16; n++) { const q = e - n * 0.013; if (q <= 0 || q >= 1) continue; const h = 4 * q * (1 - q); svet(mix(x, X2, q) + nx * h, mix(y, Y2, q) + ny * h, 6 - n * 0.26, n ? '#8fdcff' : '#ffffff', (1 - n / 16) * 0.8 * vid); } if (e >= 1) svet(X2, Y2, 17, '#dff6ff', Math.exp(-(e - 1) * 5) * vid); } } }
  if (S.i >= 0 && S.vid === 'mir') { const x = px + c[0] * mas, y = py + c[1] * mas, k = mezh(z, 0, 0.3) * (1 - mezh(z, 0.7, 0.9)); svet(x, y, 14 + 90 * z, cvet(S.i), k); svet(x, y, 6 + 30 * z, '#ffffff', k); } // выбранный мир не пропадает: он растёт и раскрывается в поле
  L.ris({ px, py, mas, pov: S.pov, vz, gt: t, vid: 1 - mezh(z, 0.05, 0.4), mal: t > konec ? 0.35 : 1 });
  return [px + c[0] * mas, py + c[1] * mas, mas * K.rw];
}
function mir(x, y, r) {
  const m = S.m, b = B[S.i], hod = S.avto ? lim((m - M.hod) / K.hod_s, 0, 1) : S.u, ras = S.avto ? lim((m - M.rassvet) / K.rassvet_s, 0, 1) : 0, tish = S.avto && m < M.rassvet + 1 ? mezh(m, M.tish, M.tish + 0.14) : 0, posle = S.avto ? m - M.rassvet : 9, vsp = S.avto && m > M.rassvet ? Math.exp(-(m - M.rassvet) * 3.4) : 0;
  X.globalCompositeOperation = 'lighter'; svet(x, y, r * (1.6 + 3.4 * (1 - Math.exp(-(m - M.rassvet) * 4))), '#bfefff', vsp * 0.8); svet(x, y, r * 1.55, cvet(S.i), (0.1 + 0.25 * ras) * mezh(m, M.zamer, M.hod));
  L.risMir({ x, y, r, hod, ras, tish, vsp, shar: mezh(m, M.shar, M.hod), posle, pole: mezh(r / K.R, 0.12, 0.4), udar: m > M.zamer ? Math.exp(-(m - M.zamer) * 6) : 0, kletka: W / 9.6 * r / K.R, t: S.t, cv: cvet(S.i), spin: 0.16 * Math.sin(Math.max(0, m - M.vse) * 0.35) });
  if (S.avto) { const n = (q, f) => { if (S.zvuk === q && m >= M[f]) { S.zvuk++; return true; } }; if (n(0, 'zamer')) Z.udar(); if (n(1, 'shar')) Z.svorot(K.shar_s); if (n(2, 'hod')) S.j = 0; if (n(3, 'tish')) Z.tish(); if (n(4, 'rassvet')) Z.vzryv(0.8);
    if (S.zvuk === 3) while (S.j < b.z.length && b.z[S.j] / b.T * 0.93 + K.impuls_s / K.hod_s <= hod) { Z.iskra(b.z[S.j + 1] === 1); S.j += 5; } }
  if (m > M.rassvet + 0.5) { slovo(`${imya(b)}<small>${vr(b.T)}, ${pyt(b.p)}</small>`); knopki('Ко всем мирам', 'Следующий мир'); }
}
let p0 = performance.now(); function kadr(z) { requestAnimationFrame(kadr); if (document.hidden) { p0 = z; return; } shag(Math.min(0.05, (z - p0) / 1000)); p0 = z; }
function shag(dt) {
  S.t += dt; S.pov += dt * (NEM ? 0 : S.vid === 'nebo' && S.nebo < konec ? 0.045 : 0.012) * (1 - S.zum);
  if (S.vid === 'nebo') { const do_ = S.nebo; S.nebo += dt; const b = B[lim(S.gor + 1, 0, 79)]; if (S.nebo > K.vzryv_s && S.nebo < konec) slovo(`${den(b)}<small>${imya(b)}${b.p ? ', ' + pyt(b.p) : ''}</small>`); else if (S.nebo > konec + 0.6) { slovo('Это твой поход<small>Коснись любого мира: он помнит твой бой</small>'); if (do_ <= konec + 0.6) knopki('Снова взрыв', 'Бой 4.2'); } }
  if (S.vid === 'nebo' && S.nebo > konec + 1.5 && S.nebo > (S.dum || 0)) { S.dum = S.nebo + K.pokoj_s * (0.6 + Math.random() * 0.8); B[20 + Math.floor(Math.random() * 60)].g2 = S.nebo; } // и в покое небо думает: прежний бой вспыхнул и разбудил похожие
  if (S.vid === 'mir') { S.m += dt; S.zum = S.blizko ? 1 : mezh(S.m, 0, K.nalet_s * 0.92); } if (S.vid === 'uhod') { S.zum = Math.max(0, S.zum - dt / 1.1); if (!S.zum) { S.vid = 'nebo'; S.i = -1; S.nebo = konec + 0.6; knopki('Снова взрыв', 'Бой 4.2'); } }
  const zz = S.zum, q = nebo(dt); if (S.i >= 0) { if (S.vid === 'uhod') { S.zum = zz; X.globalAlpha = 1; S.m = Math.max(S.m, M.vse); L.risMir({ x: q[0], y: q[1], r: q[2], hod: 1, ras: 1, tish: 0, vsp: 0, posle: 9, shar: 1, pole: 1, udar: 0, kletka: W / 9.6, t: S.t, cv: cvet(S.i), spin: 0 }); } else mir(...q); }
}
const nachat = () => { S.vid = 'nebo'; S.nebo = 0; S.gor = -1; S.i = -1; S.zum = 0; S.dum = 0; for (const b of B) b.g2 = 0; G.chisto(); knopki(); slovo(''); Z.vzryv(1.2); };
$('fon').addEventListener('pointerdown', e => { zavesti(); if (S.vid === 'tma') return nachat(); S.palec = { x: e.clientX, u: S.avto ? 1 : S.u, t: S.t }; if (S.vid === 'nebo') { if (S.nebo < konec) return;
  const R = W * 0.47; let l = -1, dl = 34; B.forEach((b, i) => { const [u, v] = kuda(i), d = Math.hypot(W / 2 + u * R - e.clientX, H * 0.43 + v * R - e.clientY); if (d < dl) { dl = d; l = i; } }); if (l >= 0) vmir(l); } });
// Палец по миру: влево — мысль идёт назад, вправо — вперёд. До конца вправо — снова вспышка.
addEventListener('pointermove', e => { const p = S.palec; if (!p || S.vid !== 'mir' || S.m < M.rassvet + 0.5) return; const d = e.clientX - p.x; if (S.avto && Math.abs(d) < 8) return; const do_ = S.u; S.avto = false; S.u = lim(p.u + d / (W * 0.7), 0, 1); const b = B[S.i]; for (let j = 0; j < b.z.length; j += 5) { const q = b.z[j] / b.T; if ((q - do_) * (q - S.u) < 0) Z.iskra(b.z[j + 1] === 1); } });
addEventListener('pointerup', () => { if (S.palec && S.vid === 'mir' && !S.avto) { S.avto = true; S.m = M.hod + S.u * K.hod_s; S.zvuk = 3; S.j = 0; const b = B[S.i]; while (S.j < b.z.length && b.z[S.j] / b.T <= S.u) S.j += 5; knopki(); slovo(''); } S.palec = null; });
$('a').onclick = () => S.vid === 'mir' ? vnebo() : nachat(); $('b').onclick = () => { zavesti(); S.vid === 'mir' ? vmir((S.i + 1) % 80, true) : vmir(B.findIndex(b => b.k === '4.2')); };
slovo('Коснись темноты'); window.__lor = { S, B, M, K, konec, shag, vmir, nachat, stop: () => { shag = null; } }; requestAnimationFrame(kadr);
;(globalThis.__sb || (globalThis.__sb = {}))['ad850d1'] = 1;
