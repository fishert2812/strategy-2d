// dom_rost.js — (тред лора, проба lor/) как растёт сеть. Чистая математика, ничего не рисует. АРИЗ: design/neon_lor/ariz_polet_i_set_2312.md
// Три почвы, один рост: ветви тянутся к точкам и делятся там, где точки зовут в разные стороны (space colonization, Runions и др., 2007).
//   nebo   — точки стоят на местах настоящих галактик (set.json, SDSS DR17);
//   spiral — точки лежат в рукавах логарифмической спирали;
//   slizevik — не дерево, а сеть с петлями: труба, по которой много течёт, толстеет, пустая сохнет (Tero и др., 2007).
// Толщина ветвей дерева — по закону Мюррея: куб толщины ствола равен сумме кубов ветвей.
import { vyrastitKletki } from './dom_kletki.js?b=ba86f77';
const TAU = Math.PI * 2;
export function sluchaj(z) { let s = z >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const dal = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), g3 = r => (r() + r() + r() - 1.5) / 1.5;

function tochkiSpiral(r, K) { const m = (K.rukavov || [2, 2, 3, 3, 4])[Math.floor(r() * (K.rukavov || [2, 2, 3, 3, 4]).length)], ug = K.ugol[0] + (K.ugol[1] - K.ugol[0]) * r(), kt = 1 / Math.tan(ug * Math.PI / 180), st = K.st, f = r() * TAU, o = []; while (o.length < K.tochek) { const q = Math.pow(r(), 0.62), ruk = r() < (K.rukav || 0.86), a = ruk ? f + Math.floor(r() * m) * TAU / m + kt * st * Math.log(q + 0.05) + g3(r) * (0.34 + 0.12 / (q + 0.15)) * (K.uzko || 1) : r() * TAU; o.push([K.centr[0] + Math.cos(a) * q * K.shir, K.centr[1] + Math.sin(a) * q * K.vys, g3(r) * 0.16 * (1.1 - q)]); } return o; }

// Общая закрутка: рукав у каждой ветви свой, но все гнутся в одну сторону — так сеть становится галактикой.
const vihr = (p, K) => { const x = (p[0] - K.centr[0]) / K.shir, y = (p[1] - K.centr[1]) / K.vys, l = Math.hypot(x, y) + 1e-4, k = K.zakrut * K.st * Math.min(1, l * 5); return [-y / l * k * K.shir / K.vys, x / l * k, 0]; };
// Короткие шипы срезаем, изломы сглаживаем: живая ветвь гнётся плавно.
function prichesat({ U, pred }, K) {
  const n = U.length, zhiv = new Uint8Array(n).fill(1), deti = pred.map(() => 0); pred.forEach(p => p >= 0 && deti[p]++); for (let i = n - 1; i > 0; i--) { if (deti[i] || !zhiv[i]) continue; const p = [i]; let q = pred[i]; while (q > 0 && deti[q] === 1) { p.push(q); q = pred[q]; } if (p.length < K.ship) { for (const j of p) zhiv[j] = 0; if (q >= 0) deti[q]--; } }
  const im = new Int32Array(n).fill(-1), V = [], pr = []; for (let i = 0; i < n; i++) if (zhiv[i]) { im[i] = V.length; V.push(U[i]); pr.push(i ? im[pred[i]] : -1); } const m = new Float32Array(V.length), gl = new Int32Array(V.length).fill(-1); for (let i = V.length - 1; i >= 0; i--) { m[i] = m[i] || 1; const p = pr[i]; if (p >= 0) { m[p] += m[i]; if (gl[p] < 0 || m[gl[p]] < m[i]) gl[p] = i; } }
  let W = V; for (let k = 0; k < K.gladko; k++) W = W.map((u, i) => pr[i] < 0 || gl[i] < 0 ? u : u.map((q, c) => q * 0.4 + (W[pr[i]][c] + W[gl[i]][c]) * 0.3)); return { U: W, rebra: pr.map((p, i) => [p, i, Math.cbrt(m[i])]).slice(1) };
}

// Рост к точкам: каждая точка зовёт ближайшую ветвь, ветвь шагает в среднюю сторону, достигнутая точка умолкает.
function kolonizaciya(tochki, K, r) {
  const h = K.shag, U = [[0, 0, 0]], pred = [-1], deti = [[]], kl = v => Math.floor((v + 2) / K.vliyanie), set = new Map(), klyuch = (x, y, z) => (x * 97 + y) * 97 + z, polozhit = i => { const k = klyuch(...U[i].map(kl)); set.has(k) ? set.get(k).push(i) : set.set(k, [i]); }; polozhit(0);
  let zhiv = tochki.map(p => ({ p, b: -1, d: 1e9 })), novye = [0];
  for (let krug = 0; krug < 400 && zhiv.length; krug++) {
    const zov = new Map(); for (const t of zhiv) { if (t.b < 0) { const c = t.p.map(kl); for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const i of set.get(klyuch(c[0] + x, c[1] + y, c[2] + z)) || []) { const d = dal(U[i], t.p); if (d < t.d) { t.d = d; t.b = i; } } } else for (const i of novye) { const d = dal(U[i], t.p); if (d < t.d) { t.d = d; t.b = i; } } if (t.b < 0 || t.d > K.vliyanie) continue; const v = zov.get(t.b) || [0, 0, 0]; for (let k = 0; k < 3; k++) v[k] += (t.p[k] - U[t.b][k]) / (t.d + 1e-6); zov.set(t.b, v); }
    novye = []; if (!zov.size) { /* до остальных не дотянуться: ближайшая ветвь делает к ним шаг сама */ let l = null; for (const t of zhiv) { if (t.b < 0) for (let i = 0; i < U.length; i++) { const d = dal(U[i], t.p); if (d < t.d) { t.d = d; t.b = i; } } if (!l || t.d < l.d) l = t; } zov.set(l.b, l.p.map((v, k) => (v - U[l.b][k]) / (l.d + 1e-6))); }
    for (const [i, v] of zov) { const l = Math.hypot(...v) + 1e-6, zk = K.zakrut ? vihr(U[i], K) : [0, 0, 0], s = U[i].map((q, k) => q + (v[k] / l + zk[k] + g3(r) * K.drozh) * h); if (deti[i].some(j => dal(U[j], s) < h * 0.45)) continue; const j = U.length; U.push(s); pred.push(i); deti.push([]); deti[i].push(j); polozhit(j); novye.push(j); }
    if (!novye.length) break; for (const t of zhiv) if (t.b >= 0) for (const j of novye) { const d = dal(U[j], t.p); if (d < t.d) { t.d = d; t.b = j; } } zhiv = zhiv.filter(t => t.d > K.smert);
  }
  return prichesat({ U, pred }, K);
}

// Сеть слизевика: ток идёт между случайными парами точек, проводимость трубы растёт с током и сохнет без него.
function slizevik(tochki, K, r) {
  const N = K.uzlov, U = [[0, 0, 0]]; for (let n = 0; U.length < N && n < N * 60; n++) { const q = Math.sqrt(r()), a = r() * TAU, p = [K.centr[0] + Math.cos(a) * q * K.shir, K.centr[1] + Math.sin(a) * q * K.vys, g3(r) * 0.1]; if (U.every(u => Math.hypot(u[0] - p[0], u[1] - p[1]) > K.gusto)) U.push(p); }
  const E = new Map(); U.forEach((u, i) => U.map((v, j) => [dal(u, v), j]).sort((a, b) => a[0] - b[0]).slice(1, 7).forEach(([d, j]) => E.set(Math.min(i, j) * N + Math.max(i, j), [Math.min(i, j), Math.max(i, j), d, 1]))); const R = [...E.values()], eda = [...new Set(tochki.map(p => { let l = 0; U.forEach((u, i) => { if (dal(u, p) < dal(U[l], p)) l = i; }); return l; }))].slice(0, K.edy); if (!eda.includes(0)) eda[0] = 0;
  const P = new Float64Array(U.length), Q = new Float64Array(U.length), W = new Float64Array(U.length), D = new Float64Array(U.length), A = new Float64Array(U.length);
  for (let k = 0; k < K.krugov; k++) { const a = eda[Math.floor(r() * eda.length)], b = r() < 0.4 ? 0 : eda[Math.floor(r() * eda.length)]; if (a === b) continue; D.fill(1e-6); for (const e of R) { const g = e[3] / e[2]; D[e[0]] += g; D[e[1]] += g; } P.fill(0); Q.fill(0); Q[a] = 1; Q[b] = -1; for (let i = 0; i < U.length; i++) W[i] = Q[i] / D[i]; const Zv = W.slice(); let rz = 0; for (let i = 0; i < U.length; i++) rz += Q[i] * Zv[i];
    for (let it = 0; it < 70 && rz > 1e-9; it++) { for (let i = 0; i < U.length; i++) A[i] = D[i] * W[i]; for (const e of R) { const g = e[3] / e[2]; A[e[0]] -= g * W[e[1]]; A[e[1]] -= g * W[e[0]]; } let pa = 0; for (let i = 0; i < U.length; i++) pa += W[i] * A[i]; const al = rz / pa; let z2 = 0; for (let i = 0; i < U.length; i++) { P[i] += al * W[i]; Q[i] -= al * A[i]; z2 += Q[i] * Q[i] / D[i]; } const be = z2 / rz; rz = z2; for (let i = 0; i < U.length; i++) W[i] = Q[i] / D[i] + be * W[i]; }
    for (const e of R) { const f = Math.pow(Math.abs(e[3] * (P[e[0]] - P[e[1]]) / e[2]), 1.2); e[3] += K.temp * (f * 9 / (1 + f * 5) - e[3]); if (e[3] < 1e-5) e[3] = 1e-5; } }
  // живые трубы плюс дорога от каждой точки к середине; трубы гнутся, как жилки
  const V = [[0, 0, 0]], im = new Map([[0, 0]]), rebra = [], uz = i => { if (!im.has(i)) { im.set(i, V.length); V.push(U[i]); } return im.get(i); }, zhiv = R.filter(e => e[3] > K.porog), sv = U.map(() => []); for (const e of zhiv) { sv[e[0]].push(e[1]); sv[e[1]].push(e[0]); } const vid = new Set([0]), oc = [0]; while (oc.length) for (const j of sv[oc.pop()]) if (!vid.has(j)) { vid.add(j); oc.push(j); }
  for (const [i, j, d, c] of zhiv) { if (!vid.has(i)) continue; const a = uz(i), b = uz(j), n = Math.max(2, Math.round(d / K.shag)), u = g3(r) * 0.22, w = g3(r) * 0.12; let p = a; for (let k = 1; k <= n; k++) { const s = k / n, o = Math.sin(Math.PI * s) * u + Math.sin(TAU * s) * w; let q = b; if (k < n) { q = V.length; V.push([V[a][0] + (V[b][0] - V[a][0]) * s - (V[b][1] - V[a][1]) * o, V[a][1] + (V[b][1] - V[a][1]) * s + (V[b][0] - V[a][0]) * o, V[a][2] + (V[b][2] - V[a][2]) * s]); } rebra.push([p, q, 1 + 5 * Math.sqrt(c)]); p = q; } }
  return { U: V, rebra };
}

// Перемычки: концы соседних ветвей находят друг друга. Дуга вспыхивает, когда игрок вырастил обе стороны, — ветки становятся сетью.
function perevyazat(k, r, G) {
  const { U, sos, okras } = G, kon = U.map((_, i) => i).filter(i => i && sos[i].length === 1), par = []; for (const i of kon) for (let j = 1; j < sos.length; j++) { const d = dal(U[i], U[j]); if (d > k.most[0] && d < k.most[1] && Math.abs(G.dorogi[i] - G.dorogi[j]) < k.most_put && G.dorogi[i] + G.dorogi[j] > 0.5) par.push([d, i, j]); }
  par.sort((a, b) => a[0] - b[0]); const vz = []; for (const [d, i, j] of par) { if (vz.length >= k.mostov) break; const c = U[i].map((v, q) => (v + U[j][q]) / 2); if (vz.some(q => q[1] === i || dal(q[0], c) < k.most_shag)) continue; /* обе стороны должны быть с разных ветвей */ const pr = new Set([i]), oc = [[i, 0]]; let blizko = false; while (oc.length && !blizko) { const [q, l] = oc.pop(); if (q === j) blizko = true; if (l < d * 4) for (const [w, e] of sos[q]) if (!pr.has(w)) { pr.add(w); oc.push([w, l + e]); } } if (blizko) continue; vz.push([c, i]);
    const n = Math.max(3, Math.round(d / k.shag)), ch = Math.max(G.chej[i], G.chej[j]), s0 = Math.max(0.1, (G.chej[i] === ch ? G.sdvig[i] : 0), (G.chej[j] === ch ? G.sdvig[j] : 0)) + 0.06, u = (r() < 0.5 ? -1 : 1) * 0.22; let p = i; for (let q = 1; q <= n; q++) { const s = q / n, o = Math.sin(Math.PI * s) * u; let w = j; if (q < n) { w = U.length; U.push([U[i][0] + (U[j][0] - U[i][0]) * s - (U[j][1] - U[i][1]) * o, U[i][1] + (U[j][1] - U[i][1]) * s + (U[j][0] - U[i][0]) * o, U[i][2] + (U[j][2] - U[i][2]) * s]); G.chej.push(ch); G.sdvig.push(s0 + d * s); G.dorogi.push(G.dorogi[i] + d * s); } okras.push([p, w, 1, ch, s0 + d * (q - 1) / n, s0 + d * s]); p = w; } }
}

// Вырастить сеть и расставить на ней бои. Одно зерно — всегда одна сеть.
// Итог: U — узлы; rebra — [от, к, толщина, чей бой, сколько пути до узла «от», до «к»]; boi — узел каждого боя; puti — дорога к бою от уже зажжённой сети.
export function vyrastit(vid, zerno, K, nebo) {
  const r = sluchaj(zerno * 7919 + 13), k = { ...K.obshchee, ...K[vid], st: r() < 0.5 ? -1 : 1 }; if (vid === 'kletki') return vyrastitKletki(k, r, tochkiSpiral(r, k)); const T = vid === 'nebo' ? nebo.map(p => [p[0] * k.masht, p[1] * k.masht, p[2] * k.masht * 0.5]).filter(p => Math.abs(p[0]) < k.shir && Math.abs(p[1]) < k.vys).map(p => [p[0] + k.centr[0], p[1] + k.centr[1], p[2]]) : tochkiSpiral(r, k), { U, rebra } = vid === 'slizevik' ? slizevik(T, k, r) : kolonizaciya(T, k, r);
  const sos = U.map(() => []), tol = new Float32Array(U.length); rebra.forEach(([a, b, w], i) => { const l = dal(U[a], U[b]); sos[a].push([b, l]); sos[b].push([a, l]); tol[a] = Math.max(tol[a], w); tol[b] = Math.max(tol[b], w); });
  const god = U.map((_, i) => i).filter(i => i && Math.abs(U[i][0] - k.centr[0]) < k.boi_x && U[i][1] - k.centr[1] > k.boi_y[0] && U[i][1] - k.centr[1] < k.boi_y[1]).sort((a, b) => (sos[b].length > 2) - (sos[a].length > 2) || tol[b] - tol[a]); let vy = []; for (let s = k.boi_shag; s > 0.01; s *= 0.94) { vy = [0]; for (const i of god) if (vy.length < 80 && vy.every(j => Math.hypot(U[i][0] - U[j][0], U[i][1] - U[j][1]) > s)) vy.push(i); if (vy.length === 80) break; }
  // путь по ветвям от множества узлов
  const put = ist => { const d = new Float64Array(U.length).fill(1e9), ot = new Int32Array(U.length).fill(-1), ch = new Int32Array(U.length).fill(-1), kucha = []; const vniz = (v, i) => { let n = kucha.length; kucha.push([v, i]); while (n) { const p = n - 1 >> 1; if (kucha[p][0] <= kucha[n][0]) break; [kucha[p], kucha[n]] = [kucha[n], kucha[p]]; n = p; } }, vz = () => { const q = kucha[0], e = kucha.pop(); if (kucha.length) { kucha[0] = e; let n = 0; for (;;) { let m = n; for (const c of [2 * n + 1, 2 * n + 2]) if (c < kucha.length && kucha[c][0] < kucha[m][0]) m = c; if (m === n) break; [kucha[m], kucha[n]] = [kucha[n], kucha[m]]; n = m; } } return q; };
    for (const [i, c] of ist) { d[i] = 0; ch[i] = c; vniz(0, i); } while (kucha.length) { const [v, i] = vz(); if (v > d[i]) continue; for (const [j, l] of sos[i]) if (v + l < d[j]) { d[j] = v + l; ot[j] = i; ch[j] = ch[i]; vniz(v + l, j); } } return { d, ot, ch }; };
  // бой за боем: следующий — тот, до которого от живой сети ближе всего; путь к нему — его ветвь
  const boi = [0], puti = [[0]], chej = new Int32Array(U.length).fill(-1), sdvig = new Float32Array(U.length); chej[0] = 0; const ost = new Set(vy.slice(1)), zazh = [[0, 0]], doroga = new Set(); { const { d } = put([[0, 0]]); for (let i = 1; i < U.length; i++) if (d[i] < k.telo) { chej[i] = 0; sdvig[i] = d[i]; zazh.push([i, 0]); } } // первый узел сразу пускает короткие ростки
  while (ost.size) { const { d, ot } = put(zazh); let l = -1; for (const i of ost) if (l < 0 || d[i] + Math.hypot(U[i][0], U[i][1]) * k.iznutri < d[l] + Math.hypot(U[l][0], U[l][1]) * k.iznutri) l = i; ost.delete(l); const n = boi.length, p = []; for (let i = l; i >= 0; i = ot[i]) p.unshift(i); boi.push(l); puti.push(p); for (let q = 1; q < p.length; q++) doroga.add(p[q - 1] + '_' + p[q]).add(p[q] + '_' + p[q - 1]); for (const i of p.slice(1)) { if (chej[i] < 0) { chej[i] = n; sdvig[i] = d[i] - d[l]; } zazh.push([i, n]); } } // sdvig ≤ 0: импульс ещё в пути к узлу
  const { d, ch } = put(zazh.map(([i]) => [i, chej[i]])), S = i => sdvig[i] || 0; for (let i = 0; i < U.length; i++) if (chej[i] < 0) { chej[i] = ch[i]; sdvig[i] = d[i]; } // веточки загораются после узла
  // у ветви, идущей к бою, импульс приходит со стороны живой сети; петли и веточки загораются от ближнего конца
  const okras = rebra.map(([a, b, w]) => { const n = Math.max(chej[a], chej[b]), l = dal(U[a], U[b]), p = doroga.has(a + '_' + b); let za = chej[a] === n ? S(a) : null, zb = chej[b] === n ? S(b) : null; if (za == null) za = p ? zb - l : zb + l; if (zb == null) zb = p ? za - l : za + l; return [a, b, w, n, za, zb]; });
  const dorogi = [...put([[0, 0]]).d], W = [...U], chi = [...chej], sd = [...sdvig]; if (vid !== 'slizevik') perevyazat(k, r, { U: W, sos, dorogi, chej: chi, sdvig: sd, okras });
  return { U: W, rebra: okras, boi, puti, tochki: T, dorogi, chej: chi, sdvig: sd };
}
;(globalThis.__sb || (globalThis.__sb = {}))['ba86f77'] = 1;
