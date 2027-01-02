// «Портал-пушка» (svob.vertushka, галочка sv_vertushka): выход портала вращается, залп вылетает туда, куда он смотрит, и бьёт в sila раз тяжелее.
// Правило без экрана: одну и ту же функцию зовут луч прицела и летящая искра. АРИЗ: design/neon_svobodno/ariz_portal_pushka_2412.md
const TAU = Math.PI * 2;
export const vkl = D => { const V = D.svob && D.svob.vertushka; return V && V.vkl && !(D.svUr && D.svUr.bez_pushki) ? V : null; }; // bez_pushki в данных боя: портал на этом поле прежний (начало похода не труднее эталона)
// Куда смотрит выход q в миг t. Начало отсчёта — направление от центра поля: у портала напротив угол ровно на 180° другой, стороны равны и поле друга поворачивается без поправок.
export const ugol = (V, q, t) => { const h = hod(V, q.hod), u = ((t + (q.t0 || 0)) / V.oborot_s / h.dolya + h.start) % 1; let i = 0, j = N; while (j - i > 1) { const m = i + j >> 1; if (h.do[m] <= u) i = m; else j = m; } // двоичный поиск места по доле круга
  return (Math.atan2(q.y, q.x) + (i + (u - h.do[i]) / (h.do[i + 1] - h.do[i])) / N * TAU) % TAU; };
// Пустоту дуло проходит быстро, перед планетой притормаживает: промахнулся — ждать следующей цели недолго, а миг над целью такой же длинный, как при ровном ходе.
// q.hod — строка из N знаков (едет в снимке боя вдвоём): 1 — в эту сторону от выхода стоит планета, 0 — пусто. Планеты не ходят, поэтому считается один раз, при начале боя (polozhit).
const N = 72, hody = new Map();
function hod(V, s) { const k = (s || '') + V.pusto_k + V.start; if (hody.has(k)) return hody.get(k); const v = []; for (let i = 0; i < N; i++) { let w = 0; for (let j = -2; j <= 2; j++) w += !s || s[(i + j + N) % N] === '1' ? 1 : 1 / V.pusto_k; v.push(w / 5); }
  const sum = v.reduce((a, x) => a + x, 0), d = [0]; for (const x of v) d.push(d[d.length - 1] + x / sum); d[N] = 1; const h = { do: d, dolya: sum / N, start: d[Math.round(V.start * N) % N] }; hody.set(k, h); return h; }
export function polozhit(V, S, r) { for (const q of S.portaly || []) { const a0 = Math.atan2(q.y, q.x); q.hod = ''; for (let i = 0; i < N; i++) { const a = a0 + (i + 0.5) / N * TAU, ux = Math.cos(a), uy = Math.sin(a);
  const na = (x, y, R) => { const f = (x - q.x) * ux + (y - q.y) * uy, b = Math.abs((x - q.x) * uy - (y - q.y) * ux); return f > 0 && b < R ? f - Math.sqrt(R * R - b * b) : Infinity; };
  const dom = Math.min(...S.doma.map(d => na(d.x, d.y, r(d)))), kam = Math.min(Infinity, ...(S.kamni || []).filter(k => !k.R && k.cx != null).map(k => na(k.cx, k.cy, k.r))); q.hod += dom < kam ? '1' : '0'; } } }
// t0 — сколько дуло успело пройти до первого выстрела: часы боя тогда обнуляются (sluchaj.js → vystrel), а дуло остаётся там, где его видит палец.
// Заряд выхода от 0 до 1: в начале боя пусто, за zaryad_s секунд полон, прошедший залп разряжает обе стороны пары (q.zt — когда). Первый залп боя поэтому слаб, а полный портал — добыча, за которую спорят.
export const zaryad = (V, q, t) => Math.max(0, Math.min(1, (t - (q.zt || 0)) / V.zaryad_s));
// Сила растёт сначала медленно, потом быстро (квадрат заряда): ранний портал почти не усиливает, полный бьёт в sila раз.
export const sila = (V, q, t) => 1 + (V.sila - 1) * zaryad(V, q, t) ** 2;
// Искра w вошла в портал p, пара — q (место p.para = i). Угол и сила залпа назначены в миг выстрела (w.vug, w.vsl, sim.js → poslat), поэтому весь залп выходит одним направлением и ровно туда, куда показал прицел.
// V.mig (галочка sv_portal_mig, design/portal_pricel_0201/ariz_portal_mig.md): прицел берёт угол дула на миг выстрела, а не на миг прилёта пробной искры к входу — залп идёт туда, куда дуло смотрит под пальцем.
// Залп не слипается в луч: на сколько искра шла сбоку от середины входа, на столько она сбоку и на выходе.
export function vyhod(V, w, p, q, i, t, zhivaya) { const a = w.vug != null ? w.vug : ugol(V, q, V.mig && w.vt != null ? w.vt : t) /* mig: дуло в миг выстрела (w.vt — пробная искра прицела), иначе в миг прилёта к входу */, bok = (w.y - p.y) * w.ux - (w.x - p.x) * w.uy; w.x = q.x - Math.sin(a) * bok; w.y = q.y + Math.cos(a) * bok; w.ux = Math.cos(a); w.uy = Math.sin(a); w.vsl = w.vsl || sila(V, q, t); w.usil = Math.max(w.usil || 1, w.vsl); w.vert = i; w.vug = a; if (zhivaya) p.zt = q.zt = t; }
// Рука отпускает по тому, что видела: пока палец оторвался, луч мог уйти с цели в пустоту. Если он лежал на цели не раньше чем ruka_s назад, залп идёт в неё. Луч уже на другой цели — летит туда, что подсвечено сейчас.
// Это не наводка: цель, на которой луч не лежал, залп не получит. Правило одно для обеих сторон. mig(−t) — тот же луч, но t секунд назад.
export function uspel(D, S, iz, L, mig) { const V = vkl(D), cel = l => l.w && l.w.vert != null && l.dom >= 0 && S.doma[l.dom].vlad !== iz.vlad; if (!V || !V.ruka_s || !L.w || L.w.vert == null || L.dom >= 0) return L;
  let q = null; for (let t = V.ruka_shag; t <= V.ruka_s + 1e-9; t += V.ruka_shag) { const l = mig(-t); if (q ? l.dom === q.dom && cel(l) : cel(l)) q = l; else if (q) break; } return q || L; } // берём миг поглубже: у самого края половина залпа прошла бы мимо
