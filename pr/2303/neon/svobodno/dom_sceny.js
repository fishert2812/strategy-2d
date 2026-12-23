// dom_sceny.js — входы режимов внутри сети (дом «Сеть», dom_seti.js): место сети, а в нём маленькая партия. Голубая планета — я, розовая — враг, серая — ничья. Сцена повторяется, в покое стоит на понятном кадре.
import { pyatno } from './nebo_igroka.js?b=43bc2b8';
import { sozdatPolya } from './dom_polya.js?b=43bc2b8';
const YA = '#4fd0ff', VRAG = '#ff4f86', NIK = '#a9b0e0', TAU = 6.2832, lim = v => Math.min(1, Math.max(0, v)), mezh = (t, a, b) => { t = lim((t - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const KRUG = { sverhnovaya: 4.4, zagovor: 4.8, brosok: 3.6, grozd: 5 };
export function sozdatSceny(X, N) { // N — neon.json → dom_set.uzel
  let A = 1; // общая яркость сцены
  const svet = (x, y, r, c, a) => { if (a < 0.01 || r <= 0) return; X.globalAlpha = Math.min(1, a * A); X.drawImage(pyatno(c), x - r, y - r, r * 2, r * 2); };
  // Нить — пучок дрожащих волокон, а не ровная линия: координатор 23.12 о пачке 15, «линии с точками похожи на схему, Роман такое бракует»
  // tochka(s) — место на пути, s от 0 до 1; l — длина пути. w — толщина главного волокна
  const volokna = (tochka, l, c, w, al) => { if (al < 0.01 || l < 0.5) return; const n = Math.max(4, Math.min(60, Math.ceil(l / 3))), P = Array.from({ length: n + 1 }, (_, i) => tochka(i / n)), z = P[0][0] * 1.7 + P[0][1] * 2.3; X.lineCap = X.lineJoin = 'round';
    for (let k = 0; k < N.volokon; k++) { X.beginPath(); for (let i = 0; i <= n; i++) { const p = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, s = i / n * l, q = (Math.sin(s * (0.09 + 0.05 * k) + z + k * 2.1) * 1.1 + Math.sin(s * (0.27 + 0.06 * k) + z * 1.9 + k * 4.7) * 0.5) * (w * 0.9 + N.razbros) * Math.min(1, s / 5, (l - s) / 5 + 0.15); X[i ? 'lineTo' : 'moveTo'](p[0] - dy / d * q, p[1] + dx / d * q); }
      for (const [q, cc, u] of k ? [[Math.max(0.5, w * 0.5), c, 0.7]] : [[w * 4.5, c, 0.16], [Math.max(0.8, w), c, 0.8], [Math.max(0.4, w * 0.4), '#ffffff', 0.6]]) { X.globalAlpha = Math.min(1, al * u * A); X.strokeStyle = cc; X.lineWidth = q; X.stroke(); } } };
  // Планета, как на поле: тёмное тело, светлый обод, свечение
  const plan = (p, r, c, a = 1) => { if (a < 0.02 || r <= 0) return; svet(...p, r * 2.8, c, a * 0.55); X.globalCompositeOperation = 'source-over'; X.globalAlpha = a * A * 0.85; X.fillStyle = smesh(c, '#04060f', 0.72); X.beginPath(); X.arc(...p, r, 0, TAU); X.fill(); X.globalCompositeOperation = 'lighter'; X.globalAlpha = a * A; X.strokeStyle = smesh(c, '#ffffff', 0.35); X.lineWidth = Math.max(0.8, r * 0.24); X.stroke(); svet(p[0] - r * 0.25, p[1] - r * 0.3, r * 0.9, c, a * 0.8); };
  const smesh = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), u)).toString(16).padStart(2, '0')).join('');
  const na = (a, b, s) => [mix(a[0], b[0], s), mix(a[1], b[1], s)];
  // Горсть искр летит от a к b: v — доля пути, у каждой своё место в горсти
  const gorst = (a, b, v, r, c = YA, n = 5) => { if (v <= 0 || v >= 1) return; for (let i = 0; i < n; i++) { const s = lim(v * 1.25 - i * 0.06), k = (i * 0.618 % 1 - 0.5) * r * 2.4, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = na(a, b, s), z = Math.sin(3.14 * s); svet(q[0] - (b[1] - a[1]) / d * k * z, q[1] + (b[0] - a[0]) / d * k * z, r * 1.5, c, z ** 0.4); svet(q[0] - (b[1] - a[1]) / d * k * z, q[1] + (b[0] - a[0]) / d * k * z, r * 0.6, '#ffffff', z ** 0.4); } };
  // Планета меняет хозяина: вспышка в миг kogda
  const vzyat = (p, r, f, kogda, bylo = VRAG) => { const v = f >= kogda ? 1 : 0, u = v ? 1 - lim((f - kogda) / 0.16) : 0; plan(p, r * (1 + 0.45 * u), v ? YA : bylo); if (u) svet(...p, r * 4.5, '#dff6ff', u * 0.7); };
  const V = {
    // Звезда копит мой свет и взрывается во врага
    sverhnovaya(T, R, f) { const a = T(-0.55, 0.85), b = T(0.55, -0.85), z = T(0, 0), zar = f < 0.6 ? f / 0.6 : 1 - mezh(f, 0.6, 0.72), G = '#ffbf4d'; svet(...z, R * (0.95 + 0.6 * zar), G, 0.9); svet(...z, R * (0.5 + 0.28 * zar), '#fff0cf', 1); for (const k of [0.04, 0.2, 0.36]) gorst(a, z, (f - k) / 0.2, R * 0.07, YA, 4); gorst(z, b, (f - 0.6) / 0.12, R * 0.12, '#ffd07a', 9); plan(a, R * 0.23, YA); vzyat(b, R * 0.23, f, 0.7); },
    // один ход волной идёт через ничьих к врагу
    zagovor(T, R, f) { const P = [T(-0.05, 0.9), T(-0.62, 0.3), T(0.55, 0.12), T(-0.45, -0.38), T(0.2, -0.88)], b0 = 0.2, sh = 0.11; for (let i = 1; i < 5; i++) gorst(P[i - 1], P[i], (f - b0 - (i - 1) * sh) / sh, R * 0.075); plan(P[0], R * 0.25, YA); for (let i = 1; i < 5; i++) vzyat(P[i], R * (i < 4 ? 0.2 : 0.25), f, b0 + i * sh, i < 4 ? NIK : VRAG); },
    // прямо не пробить: враг за щитом, искры приходят от стены
    brosok(T, R, f) { const a = T(-0.35, 0.85), s = T(1, 0.02), b = T(-0.3, -0.8), ud = f > 0.34 ? Math.exp(-(f - 0.34) * 14) : 0; svet(...s, R * 0.6, '#ffffff', ud); gorst(a, s, (f - 0.12) / 0.22, R * 0.08); gorst(s, b, (f - 0.34) / 0.22, R * 0.08); X.globalAlpha = A * (f > 0.55 ? 0 : 0.9); X.strokeStyle = '#ffd3e2'; X.lineWidth = R * 0.07; X.beginPath(); X.arc(...b, R * 0.4, 0.9, 2.6); X.stroke(); plan(T(0.3, 0.15), R * 0.19, NIK); plan(a, R * 0.25, YA); vzyat(b, R * 0.24, f, 0.55); },
    // моя гроздь прирастает планетами и добирается до чужой
    grozd(T, R, f) { const L = [[-0.12, 0.8], [-0.5, 0.52], [0.28, 0.6], [-0.1, 0.36], [0.62, 0.32], [-0.5, 0.1], [0.24, 0.16]], E = [[0.16, -0.86], [-0.24, -0.72], [0.54, -0.68]], ot = mezh(f, 0.68, 0.76); E.forEach((e, i) => plan(T(e[0] * (1 + ot * 0.6), e[1] - ot * 0.12 * i), R * (i ? 0.18 : 0.24), VRAG, i ? 1 - ot : 1)); L.forEach((q, i) => { const v = i < 3 ? 1 : mezh(f, 0.1 + (i - 3) * 0.13, 0.2 + (i - 3) * 0.13), p = T(q[0] * (2 - v), q[1] - (1 - v) * 0.1); plan(p, R * (i ? 0.17 + 0.045 * (i * 0.618 % 1) : 0.27), v > 0.95 ? YA : NIK, 0.3 + 0.7 * v); if (v > 0.95 && i > 2) svet(...p, R * 0.5, '#dff6ff', 0.6 * (1 - lim((f - 0.2 - (i - 3) * 0.13) / 0.12))); }); gorst(T(0.24, 0.16), T(0.16, -0.86), (f - 0.62) / 0.08, R * 0.08); },
  };
  const E = {};
  // кривая нить и точка на ней
  const nakrivoj = (a, b, g, s) => { const mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * g, my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * g, q = 1 - s; return [q * q * a[0] + 2 * q * s * mx + s * s * b[0], q * q * a[1] + 2 * q * s * my + s * s * b[1]]; };
  // Неподвижное рисуется один раз на свой холст: спящая сценка, веточка. klyuch — что нарисовано, poluchit(x, y) рисует в точку 0, 0 холста; холст живёт, пока его зовут
  const gotovoe = new Map(); let nomer = 0; function odinRaz(klyuch, x0, y0, w, h, ris) { let q = gotovoe.get(klyuch); if (!q) { const D = N.dpr, c = document.createElement('canvas'), X0 = X, A0 = A; c.width = Math.ceil(w * D); c.height = Math.ceil(h * D); X = c.getContext('2d'); X.scale(D, D); X.translate(-x0, -y0); X.globalCompositeOperation = 'lighter'; A = 1; ris(); X = X0; A = A0; gotovoe.set(klyuch, q = { c }); if (gotovoe.size > 60) for (const [k, v] of gotovoe) if (nomer - v.n > 600) gotovoe.delete(k); } q.n = ++nomer; X.globalAlpha = A; X.drawImage(q.c, x0, y0, w, h); }
  const duga = (a, b, c, w, al, g) => volokna(q => nakrivoj(a, b, g, q), Math.hypot(b[0] - a[0], b[1] - a[1]) * (1 + Math.abs(g)), c, w, al);
  const dugaOdna = (a, b, c, w, al, g) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), z = 14 + l * Math.abs(g), x0 = Math.min(a[0], b[0]) - z, y0 = Math.min(a[1], b[1]) - z; odinRaz([c, ...[a[0], a[1], b[0], b[1]].map(Math.round), g.toFixed(2)].join(), x0, y0, Math.abs(a[0] - b[0]) + 2 * z, Math.abs(a[1] - b[1]) + 2 * z, () => duga(a, b, c, w, al, g)); };
  // сеть друга: рисуется один раз на свой холст
  E.lico = (G, razmer, c, { boev = 80, dpr = 2 } = {}) => { const h = document.createElement('canvas'); h.width = h.height = razmer * dpr; const x = h.getContext('2d'), to = Math.min(1, razmer / 200), m = Math.max(...G.U.map(u => Math.max(Math.abs(u[0]), Math.abs(u[1])))) * 2.1, P = G.U.map(u => [(0.5 + u[0] / m) * h.width, (0.5 - u[1] / m) * h.height]), wm = Math.max(...G.rebra.map(e => e[2])); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; for (const [w, cc, a] of [[3.2, c, 0.1], [1.1, c, 0.7], [0.45, '#ffffff', 0.55]]) { x.strokeStyle = cc; x.globalAlpha = a; for (const e of G.rebra) { if (e[3] < 0) continue; const zh = e[3] < boev; if (!zh && w < 1) continue; x.globalAlpha = a * (zh ? 1 : 0.22); x.lineWidth = w * to * dpr * (G.shir ? 0.3 + 1.6 * Math.min(1, G.shir[e[1]] / 0.005) : 0.5 + 1.2 * e[2] / wm); x.beginPath(); x.moveTo(...P[e[0]]); x.lineTo(...P[e[1]]); x.stroke(); } } for (const i of G.boi.slice(0, boev)) { const s = (G.shir ? 3 + 420 * G.shir[i] : 3.4) * to * dpr; x.globalAlpha = 0.8; x.drawImage(pyatno(c), P[i][0] - s, P[i][1] - s, s * 2, s * 2); } return h; };
  // мост: сколько дуэлей, столько нитей, цвет — кто победил; импульсы идут навстречу
  E.most = (a, b, dueli, nitej, t, al = 1) => { a = a.slice(0, 2); b = b.slice(0, 2); X.save(); X.globalCompositeOperation = 'lighter'; const n = Math.min(nitej, dueli.length); for (let i = 0; i < n; i++) { const g = (i - (n - 1) / 2) * 0.11 + 0.1, moj = dueli[dueli.length - n + i], c = moj ? '#4fd0ff' : '#ff6f9e'; duga(a, b, c, 1.1, al * 0.55, g); const s = (t * 0.23 + i * 0.37) % 1; svet(...nakrivoj(a, b, g, moj ? s : 1 - s), 7, '#ffffff', al * Math.sin(Math.PI * s)); } X.restore(); };
  // веточка, которой вход держится за сеть: одна тусклая для всех, чтобы не спорила с сетью
  E.stebel = (a, b, g, f = -1) => { X.save(); X.globalCompositeOperation = 'lighter'; dugaOdna(a, b, '#6f86d8', 1, 0.45, g); if (f >= 0 && f <= 1) svet(...nakrivoj(a, b, g, f), 9, '#ffffff', 1); X.restore(); };
  E.vetka = (a, b, g, al) => { A = al; dugaOdna(a, b, '#38b8d8', 1.1, 0.45, g); A = 1; };
  // Место режима — та же ткань, согнутая правилом игры (dom_polya.js). Пока картина не пришла, видна только сама партия
  const P = sozdatPolya(N);
  E.kletka = (k, x, y, r, al) => { if (al < 0.01) return; const h = P.telo(k, r), R = r * N.vynos; if (!h) return; X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha = al * N.yarko; X.drawImage(h, x - R, y - R, R * 2, R * 2); X.restore(); };
  E.ris = (k, x, y, R, t, al = 1) => { X.save(); X.globalCompositeOperation = 'lighter'; A = al; V[k]((a, b) => [x + a * R, y + b * R], R, t % KRUG[k] / KRUG[k]); A = 1; X.restore(); };
  // Место спит: та же сценка, но стоит и лежит готовой картинкой
  E.spit = (k, x, y, R, t, al) => { const z = R * 2; X.save(); X.globalCompositeOperation = 'lighter'; X.translate(x, y); A = al; odinRaz(['spit', k, R.toFixed(1), t.toFixed(2)].join(), -z, -z, z * 2, z * 2, () => { const a = A; E.ris(k, 0, 0, R, t); A = a; }); A = 1; X.restore(); };
  // Начатый бой стоит, как его оставили; живёт в нём одно моё Ядро: оно ждёт руку
  E.boj = (B, x, y, R, t, al = 1) => { X.save(); X.globalCompositeOperation = 'lighter'; A = al; const b = 0.5 + 0.5 * Math.sin(t * 3.2); if (B.zv) { svet(x + B.zv[0] * R, y - B.zv[1] * R, R * 0.5, '#ffbf4d', 0.9); svet(x + B.zv[0] * R, y - B.zv[1] * R, R * 0.24, '#fff0cf', 1); } B.P.forEach((q, i) => { const p = [x + q[0] * R, y - q[1] * R], r = Math.max(2.6, q[2] * R * 1.25); if (!i) svet(...p, r * (3 + 1.6 * b), YA, 0.35 + 0.5 * b); plan(p, r, [NIK, YA, VRAG][q[3]] || NIK); }); A = 1; X.restore(); };
  E.svet = svet; E.est = k => !!V[k];
  return E;
}
;(globalThis.__sb || (globalThis.__sb = {}))['43bc2b8'] = 1;
