// «Портал-пушка» (svob.vertushka, галочка sv_vertushka): выход портала вращается, залп вылетает туда, куда он смотрит, и бьёт в sila раз тяжелее.
// Правило без экрана: одну и ту же функцию зовут луч прицела и летящая искра. АРИЗ: design/neon_svobodno/ariz_portal_pushka_2412.md
const TAU = Math.PI * 2;
export const vkl = D => { const V = D.svob && D.svob.vertushka; return V && V.vkl ? V : null; };
// Куда смотрит выход q в миг t. Начало отсчёта — направление от центра поля: у портала напротив угол ровно на 180° другой, стороны равны и поле друга поворачивается без поправок.
export const ugol = (V, q, t) => (Math.atan2(q.y, q.x) + V.start * TAU + (t + (q.t0 || 0)) / V.oborot_s * TAU) % TAU;
// t0 — сколько дуло успело пройти до первого выстрела: часы боя тогда обнуляются (sluchaj.js → vystrel), а дуло остаётся там, где его видит палец.
// Заряд выхода от 0 до 1: в начале боя пусто, за zaryad_s секунд полон, прошедший залп разряжает обе стороны пары (q.zt — когда). Первый залп боя поэтому слаб, а полный портал — добыча, за которую спорят.
export const zaryad = (V, q, t) => Math.max(0, Math.min(1, (t - (q.zt || 0)) / V.zaryad_s));
// Сила растёт сначала медленно, потом быстро (квадрат заряда): ранний портал почти не усиливает, полный бьёт в sila раз.
export const sila = (V, q, t) => 1 + (V.sila - 1) * zaryad(V, q, t) ** 2;
// Искра w вошла в портал p, пара — q (место p.para = i). Угол и сила залпа назначены в миг выстрела (w.vug, w.vsl, sim.js → poslat), поэтому весь залп выходит одним направлением и ровно туда, куда показал прицел.
// Залп не слипается в луч: на сколько искра шла сбоку от середины входа, на столько она сбоку и на выходе.
export function vyhod(V, w, p, q, i, t, zhivaya) { const a = w.vug != null ? w.vug : ugol(V, q, t), bok = (w.y - p.y) * w.ux - (w.x - p.x) * w.uy; w.x = q.x - Math.sin(a) * bok; w.y = q.y + Math.cos(a) * bok; w.ux = Math.cos(a); w.uy = Math.sin(a); w.vsl = w.vsl || sila(V, q, t); w.usil = Math.max(w.usil || 1, w.vsl); w.vert = i; w.vug = a; if (zhivaya) p.zt = q.zt = t; }
;(globalThis.__sb || (globalThis.__sb = {}))['16bbe60'] = 1;
