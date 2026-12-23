// Учит модель руки на журналах. Человек = общая рука группы + его отличия, стянутые к группе тем сильнее, чем меньше о нём известно (MAP).
// Четыре части: кого тянет и куда (условный логит по парам «источник → цель»), кого прихватывает по пути, как долго думает, как точно бьёт (sigmaPoMimo: по доле залпов мимо).
import * as Z from './zhurnal.mjs';
import { igra } from './igra.mjs';
export const DOBOR = ['всегда', 'искр в планете', 'Ядро', 'в стороне от пути', 'на самом пути', 'своих планет', 'была в прошлом жесте', 'цель своя', 'без неё не хватит', 'искр уже с избытком', 'начало', 'начало: не хватит'];
export function dobor(G, S, P, iz, c, d, M, uzhe = null) { const nado = c.vlad === 1 ? 0 : c.n * G.SIM.bronya(S, P, c) + 1, sil = uzhe ?? G.SIM.zalp(P, iz); const ax = c.x - iz.x, ay = c.y - iz.y, l2 = ax * ax + ay * ay || 1, f = Math.max(0, Math.min(1, ((d.x - iz.x) * ax + (d.y - iz.y) * ay) / l2)), L = Math.hypot(iz.x + ax * f - d.x, iz.y + ay * f - d.y);
  return [1, Math.log1p(G.SIM.zalp(P, d)) / 3, d.tip === 'hq' ? 1 : 0, L / 3, L < 0.8 ? 1 : 0, S.doma.filter(q => q.vlad === 1).length / 5, M.ist && M.ist.includes(d.id) ? 1 : 0, c.vlad === 1 ? 1 : 0, nado && sil < nado ? 1 : 0, nado && sil > 1.6 * nado ? 1 : 0, Math.exp(-S.t / 6), nado && sil < nado ? Math.exp(-S.t / 6) : 0]; }

// Примеры из партий: выбор, добор, паузы. put(j) — папка svobodno той версии, в которую играли.
export async function primery(partii, put) { const o = []; for (const j of partii) { const G = await igra(put(j)), M = Z.novPamyat(), p = { id: j.id, j, vyb: [], dob: [], pauzy: [], perv: null, zhestov: 0, mimo: 0 }; let proshl = null, dalee = null;
  const s = Z.vosstanovit(G, j, ({ S, P, zh, cel }) => { Z.zapomnit(M, S); const O = Z.obstanovka(G, S, P, M), iz = S.doma[zh.ist[0]], moih = O.moi.length; p.zhestov++; if (cel === -1) p.mimo++;
    if (proshl == null) p.perv = zh.t; else if (zh.t - proshl > 0.05) p.pauzy.push([Math.log(zh.t - proshl), Math.log(Math.max(1, dalee)), zh.t]); proshl = zh.t; dalee = moih;
    if (cel >= 0 && iz && iz.vlad === 1 && S.doma[cel]) { const c = S.doma[cel], X = []; let y = -1; for (const a of O.moi) if (G.SIM.zalp(P, a) >= 1 || a === iz) for (const b of S.doma) if (b !== a) { if (a === iz && b === c) y = X.length; X.push(Z.priznaki(G, S, P, O, a, b)); }
      if (y >= 0) p.vyb.push({ X, y, t: zh.t }); for (const d of O.moi) if (d !== iz && d !== c) { const x = dobor(G, S, P, iz, c, d, M); if (x.every(Number.isFinite)) p.dob.push({ x, y: zh.ist.includes(d.id) ? 1 : 0 }); } } // одна планета с битым числом искр в журнале портила все веса
    M.cel = cel; M.iz = zh.ist[0]; M.ist = zh.ist; });
  if (s) o.push(p); } return o; }

const mul = (w, x) => { let s = 0; for (let i = 0; i < w.length; i++) s += w[i] * x[i]; return s; };
function reshit(A, b) { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; for (let k = i + 1; k < n; k++) { const f = M[k][i] / M[i][i]; for (let q = i; q <= n; q++) M[k][q] -= f * M[i][q]; } } const x = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let q = i + 1; q < n; q++) s -= M[i][q] * x[q]; x[i] = s / M[i][i]; } return x; }
// Ньютон; prior w0 с силой l. vklad(w, dobavit) раздаёт градиент и гессиан.
function nyuton(n, w0, l, vklad) { let w = w0.slice(); for (let it = 0; it < 25; it++) { const g = w.map((x, i) => -l * (x - w0[i])), H = w.map((_, i) => w.map((_, k) => i === k ? l : 0)); vklad(w, g, H); const d = reshit(H, g), m = Math.max(...d.map(Math.abs)), k = m > 2 ? 2 / m : 1; w = w.map((x, i) => x + k * d[i]); if (m < 1e-4) break; } return w; }
export const ver = (w, X) => { const u = X.map(x => mul(w, x)), m = Math.max(...u), e = u.map(x => Math.exp(x - m)), s = e.reduce((a, b) => a + b, 0); return e.map(x => x / s); };
export const uchVybor = (pr, w0, l) => nyuton(w0.length, w0, l, (w, g, H) => { for (const { X, y } of pr) { const p = ver(w, X), m = w.map((_, i) => X.reduce((s, x, k) => s + p[k] * x[i], 0)); for (let i = 0; i < w.length; i++) g[i] += X[y][i] - m[i]; X.forEach((x, k) => { if (p[k] > 1e-5) for (let i = 0; i < w.length; i++) { const a = p[k] * (x[i] - m[i]); for (let q = 0; q < w.length; q++) H[i][q] += a * (x[q] - m[q]); } }); } });
export const uchDobor = (pr, w0, l) => nyuton(w0.length, w0, l, (w, g, H) => { for (const { x, y } of pr) { const p = 1 / (1 + Math.exp(-mul(w, x))), v = p * (1 - p); for (let i = 0; i < w.length; i++) { g[i] += (y - p) * x[i]; for (let q = 0; q < w.length; q++) H[i][q] += v * x[i] * x[q]; } } });
const sr = a => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length);
// Пауза: ln(секунд) = a + b · ln(своих планет) + разброс. b общий, a и разброс свои.
export function uchTemp(pz, obsh) { const mx = sr(pz.map(p => p[1])), my = sr(pz.map(p => p[0])); let b = obsh ? obsh.b : 0; if (!obsh) { let c = 0, v = 1e-9; for (const [y, x] of pz) { c += (x - mx) * (y - my); v += (x - mx) ** 2; } b = c / v; }
  const k = obsh ? pz.length / (pz.length + 8) : 1, a = k * (my - b * mx) + (1 - k) * (obsh ? obsh.a : 0), s2 = pz.length ? sr(pz.map(([y, x]) => (y - a - b * x) ** 2)) : 0; return { a, b, s: Math.sqrt(k * s2 + (1 - k) * (obsh ? obsh.s ** 2 : 0)) }; }
export const L_CHEL = 4; // сила стяжки человека к группе
export function gruppa(prim) { const n0 = Array(Z.PRIZNAKI.length).fill(0), d0 = Array(DOBOR.length).fill(0); return { vyb: uchVybor(prim.flatMap(p => p.vyb), n0, 1), dob: uchDobor(prim.flatMap(p => p.dob), d0, 1), temp: uchTemp(prim.flatMap(p => p.pauzy)), perv: med(prim.map(p => p.perv).filter(x => x != null)) }; }
export const chelovek = (prim, G, l = L_CHEL) => ({ vyb: uchVybor(prim.flatMap(p => p.vyb), G.vyb, l), dob: uchDobor(prim.flatMap(p => p.dob), G.dob, l), temp: uchTemp(prim.flatMap(p => p.pauzy), G.temp), perv: med([...prim.map(p => p.perv).filter(x => x != null), G.perv]) });
export const med = a => { a = a.slice().sort((x, y) => x - y); return a.length ? a[(a.length - 1) >> 1] : NaN; };
// Насколько модель угадывает ход: средняя вероятность в битах выигрыша против «наугад» и доля «угадал первым номером».
export function ugadal(w, pr) { let ll = 0, ll0 = 0, t1 = 0, t3 = 0; for (const { X, y } of pr) { const p = ver(w, X), r = p.filter(x => x > p[y]).length; ll += Math.log2(p[y]); ll0 += Math.log2(1 / X.length); if (!r) t1++; if (r < 3) t3++; } const n = pr.length; return { n, bit: (ll - ll0) / n, perv: t1 / n, tri: t3 / n, naugad: sr(pr.map(q => 1 / q.X.length)) }; }

// Острота: журнал пишет, куда залп пришёл, а не куда целились, и число искр мы знаем с ошибкой ±2. Из-за этого веса выбора выходят бледнее настоящих.
// Одно число OSTRO возвращает их; подобрано на одной половине людей, проверено на другой (README, «Сходство»).
export const OSTRO = 3, SIGMA = 0.28, DERZHIT = 0.4;
// Промах пальца человека из доли залпов «мимо»: таблица снята прогоном робота (доля мимо → клеток), мало залпов — тянем к группе.
const MIMO = [[0.018, 0.1], [0.025, 0.2], [0.036, 0.28], [0.047, 0.35], [0.14, 0.55], [0.25, 0.75], [0.36, 1]];
export function sigmaPoMimo(mimo, zalpov, obsh = 0.036) { const q = (mimo + obsh * 60) / (zalpov + 60); if (q <= MIMO[0][0]) return MIMO[0][1]; for (let i = 1; i < MIMO.length; i++) if (q <= MIMO[i][0]) { const [a, x] = MIMO[i - 1], [b, y] = MIMO[i]; return +(x + (y - x) * (q - a) / (b - a)).toFixed(3); } return 1; }
export const ruka = (R, sigma = SIGMA) => ({ ...R, vyb: R.vyb.map(w => w * OSTRO), sigma, derzhit: DERZHIT });
export const mimoLoga = prim => { let m = 0, z = 0; for (const p of prim) for (const h of p.j.log.hody) if (h[1] === 1) { z++; if (h[3] < 0) m++; } return [m, z]; };
