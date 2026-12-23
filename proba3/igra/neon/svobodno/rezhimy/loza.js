// «Гроздь», новое правило — без экрана. Планета зреет: сначала медленно, потом быстро. Бьёт только спелая и отдаёт всё, после броска она пустая и держится слабо.
// Планету срывает ОДИН залп, который сильнее её хватки: мелкие удары зарастают, скорость пальца ничего не даёт. Лишние искры летят дальше и срывают следующую.
// Спелая, которую не тронули, пускает рядом новую: гроздь растёт сама. Поэтому каждый миг выбор — бросить сейчас или дать вырасти.
// Числа — rezhimy.json → loza. АРИЗ: design/rezhimy_2212/ariz_grozd_pravilo_2312.md
import { rng, mezh, dal, zazhat } from './boj.js';
const Q = S => S.Z;

export function novyj(K, seed, sila = 0.3, vers = null) { const Z = { ...K.loza, ...(vers && K.loza.versii[vers] || {}) }, P = K.pole, r = rng(seed), S = { K, Z, R: 'grozd', r, t: 0, sila, pl: [], iskry: [], sob: [], itog: 0, takt: 0, nomer: 1, botT: { 1: 1, 2: Z.start_s }, zam: { 1: null, 2: null } };
  planeta(S, 0, -P.hq_y, 1, Z.yadro, 'hq'); planeta(S, 0, P.hq_y, 2, Z.yadro, 'hq'); const L = S.pl[0].r + Z.r + 0.02;
  for (const g of Z.start) for (const s of [1, -1]) { const x = Math.cos(g[0]) * L, y = -P.hq_y + Math.sin(g[0]) * L; Object.assign(planeta(S, x * s, y * s, s === 1 ? 1 : 2, g[1]), { doma: true }); }
  for (let i = 0, p = 0; i < Z.par && p < 900; p++) { const x = (r() * 2 - 1) * (P.shir / 2 - 0.9), y = -mezh(0.5, 3, r()); if (!svobodno(S, x, y, Z.mezhdu) || Math.hypot(2 * x, 2 * y) < Z.mezhdu) continue; const n = Math.round(mezh(...Z.nichyi, r())); planeta(S, x, y, 0, n); planeta(S, -x, -y, 0, n); i++; }
  return S; }
// Первые поля без слов (loza.uroki): yadra — [x, y, искр] двух Ядер, pl — [x, y, чья, искр]. Соперник не стреляет, его планеты и Ядра не растут, новых планет нет: рука учит одно за раз.
export function novyjUrok(K, i) { const u = K.loza.uroki[i], S = { K, Z: { ...K.loza, ...K.loza.urok }, R: 'grozd', r: rng(i + 1), t: 0, sila: 0, pl: [], iskry: [], sob: [], itog: 0, takt: 0, nomer: 1, botT: { 1: 1, 2: 1 }, zam: { 1: null, 2: null }, bezBota: !u.vrag, urok: i, vrag: !!u.vrag };
  u.yadra.forEach(([x, y, n], j) => planeta(S, x, y, j + 1, n, 'hq')); u.pl.forEach(([x, y, vlad, n]) => { planeta(S, x, y, vlad, n).doma = vlad > 0; }); return S; }
// Число на чужой планете — сколько искр сорвёт её одним залпом: сравнил со своим залпом и всё понял.
export const nadpis = (S, d) => d.tip === 'hq' ? nadoYadru(S, d) : d.vlad === 2 ? hvatka(S, d) : d.n;
export const dolyaHvatki = (S, c, n) => Math.min(1, n / Math.max(1, nadpis(S, c.vlad ? c : { ...c, n: hvatka(S, c) })));
const nadoYadru = (S, d) => d.n > 0 ? Math.ceil(Q(S).korka + d.n * Q(S).bronya - 1e-6) : 0; // у Ядра то же: столько искр одним залпом его погасят
const planeta = (S, x, y, vlad, n, tip = 'pl') => { const d = { id: S.pl.length, x, y, tip, vlad, n, r: tip === 'hq' ? S.K.yadro.r : Q(S).r, zamah: 0, vx: 0, vy: 0, doma: tip === 'hq', spel: 0, rana: null }; S.pl.push(d); return d; };
const svobodno = (S, x, y, m) => S.pl.every(d => Math.hypot(d.x - x, d.y - y) >= m + (d.tip === 'hq' ? 0.5 : 0));
export const kasayutsya = (a, b) => dal(a, b) < a.r + b.r + 0.12;
export const dalnost = S => Q(S).dal + Math.max(0, S.t - Q(S).rastyot_s) * Q(S).rastyot;
export const spela = (S, d) => d.tip !== 'hq' && d.vlad > 0 && d.doma && d.n >= (Q(S).tolko_spelye ? Q(S).zrel : Q(S).min_zalp);
export const moguchi = S => d => spela(S, d);
// Хватка: сколько искр должен принести один залп, чтобы сорвать планету.
export const hvatka = (S, d) => d.vlad ? Math.ceil(Q(S).hvat + d.n * Q(S).hvat_n) : Math.ceil(d.n);

export function telo(S, kto) { const k = S.pl[kto - 1], iz = new Map([[k.id, -1]]), och = [k]; while (och.length) { const a = och.shift(); for (const b of S.pl) if (b.vlad === kto && b.doma && !iz.has(b.id) && kasayutsya(a, b)) { iz.set(b.id, a.id); och.push(b); } } return iz; }
export const vmeste = (S, id, eshche = []) => [...new Set([...eshche, id])].filter(i => spela(S, S.pl[i]));
export const vZalpe = (S, id, eshche) => vmeste(S, id, eshche).reduce((s, i) => s + Math.floor(S.pl[i].n), 0);
export const hvatit = (S, a, c, eshche) => vZalpe(S, a.id, eshche) >= (c.tip === 'hq' ? Q(S).korka + c.n * Q(S).bronya : hvatka(S, c));
export const gotova = () => true;
export const predelN = S => Q(S).zrel;
export const beryot = spela; // палец берёт только спелое: залп вылетает сразу, ничего не ждёт
// Корка Ядра держится по тому же правилу, что и планеты: первые korka искр удара она гасит и зарастает. Щипками Ядро не взять.
export const uronYadru = (S, k) => Math.max(0, k - Q(S).korka) / Q(S).bronya;
// Что сорвёт залп из k искр по прямой: планеты по порядку, пока хватает искр.
export function sorvyot(S, a, ux, uy, k) { const D = dalnost(S), kto = a.vlad, L = Math.hypot(ux, uy) || 1, o = []; ux /= L; uy /= L; const R = []; for (const q of S.pl) { if (q.vlad === kto || q.letit) continue; const s = (q.x - a.x) * ux + (q.y - a.y) * uy; if (s <= 0 || s - q.r > D || Math.abs((q.x - a.x) * uy - (q.y - a.y) * ux) > q.r * 0.8) continue; R.push([s, q]); } R.sort((p, q) => p[0] - q[0]); for (const [, q] of R) { if (q.tip === 'hq') { o.push({ q, k, hq: true, da: uronYadru(S, k) >= q.n }); break; } const h = hvatka(S, q); if (k < h) { o.push({ q, k, da: false }); break; } o.push({ q, k, da: true }); k -= h; } return o; }

export function zalp(S, id, ux, uy, eshche) { const d = S.pl[id], kto = d.vlad, Z = Q(S); if (S.itog || !kto || !d.doma) return 0; const put = vmeste(S, id, eshche); let k = 0; for (const i of put) { k += Math.floor(S.pl[i].n); S.pl[i].n = 0; S.pl[i].spel = 0; } if (!k) return 0; const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L; const z = S.nomer++, D = dalnost(S);
  for (let j = 0; j < k; j++) { const a = (S.r() + S.r() - 1) * Z.shir, c = Math.cos(a), s = Math.sin(a), b = (S.r() * 2 - 1) * 0.3; S.iskry.push({ id: S.nomer++, z, vlad: kto, iz: id, x: d.x - uy * b, y: d.y + ux * b, vx: (ux * c - uy * s) * Z.skor, vy: (uy * c + ux * s) * Z.skor, put: 0, D, zhd: Z.sbeg_s * Math.min(1, put.length - 1) + j / k * Z.za_s, ves: 1 }); }
  S.sob.push({ tip: 'zalp', id, vlad: kto, k, ux, uy, x: d.x, y: d.y, sila: zazhat(k / 40), nomer: z, put }); return k; }

function vzyat(S, w, d) { const byl = d.vlad; d.vlad = w.vlad; d.n = byl && d.tip !== 'hq' ? Q(S).trofej : 0; /* сорванная у соперника приносит часть искр: созреет втрое быстрее и держится крепче. Серая — нет: с добычей за серых побеждает частый стрелок */ d.rana = null; d.spel = 0; d.doma = false; d.plyt = null; S.sob.push({ tip: 'zahvat', id: d.id, vlad: w.vlad, byl, x: w.x, y: w.y, hq: d.tip === 'hq' }); if (d.tip === 'hq') { S.itog = w.vlad; S.sob.push({ tip: 'konec', kto: w.vlad }); return; } d.letit = { kto: w.vlad, t: 0, iz: w.iz }; if (byl) obryv(S, byl); }
// Оторванное от Ядра гаснет и плывёт к прежнему хозяину: отыграться можно.
function obryv(S, kto) { const iz = telo(S, kto), Y = S.pl[kto - 1]; let k = 0; for (const d of S.pl) if (d.vlad === kto && d.doma && !iz.has(d.id)) { d.vlad = 0; d.doma = false; d.spel = 0; d.n = Q(S).oblomok_n; const a = Math.atan2(Y.y - d.y, Y.x - d.x) + (S.r() - 0.5) * 2, s = Q(S).oblomok; d.plyt = { x: zazhat(d.x + Math.cos(a) * s, -3.7, 3.7), y: d.y + Math.sin(a) * s }; k++; S.sob.push({ tip: 'obryv', id: d.id, byl: kto, x: d.x, y: d.y }); } if (k) S.sob.push({ tip: 'obval', kto, k }); }
const mestoU = (S, k, a0, d) => { const L = Q(S).r + k.r + 0.02; for (let i = 0; i < 48; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.131, x = k.x + Math.cos(a) * L, y = k.y + Math.sin(a) * L; if (Math.abs(x) > S.K.pole.shir / 2 - Q(S).r || Math.abs(y) > S.K.pole.vys / 2 - 0.4 || S.pl.some(q => q !== d && q !== k && !q.letit && Math.hypot(q.x - x, q.y - y) < q.r + Q(S).r - 0.02)) continue; return { x, y, i }; } return null; };
function priros(S, d, k) { const m = mestoU(S, k, Math.atan2(d.y - k.y, d.x - k.x), d); if (!m) { d.letit = null; d.vlad = 0; d.n = 2; d.plyt = { x: d.x * 0.8, y: d.y * 0.8 }; return; } Object.assign(d, { x: m.x, y: m.y, doma: true, letit: null }); S.sob.push({ tip: 'priros', id: d.id, k: k.id, vlad: d.vlad, x: (d.x + k.x) / 2, y: (d.y + k.y) / 2 }); }
// Спелая пускает новую: туда, где свободно, чаще к чужому Ядру.
function pobeg(S, d) { const vp = d.vlad === 1 ? 1 : -1, m = mestoU(S, d, Math.PI / 2 * vp + (S.r() - 0.5) * 2.4, null); if (!m || m.i > 26) { d.spel = 0; return; } const q = planeta(S, m.x, m.y, d.vlad, 0); q.doma = true; d.n = Q(S).posle_pobega; d.spel = 0; S.sob.push({ tip: 'novaya', id: q.id }, { tip: 'priros', id: q.id, k: d.id, vlad: d.vlad, x: (d.x + q.x) / 2, y: (d.y + q.y) / 2 }); }

export function shag(S, dt) { if (S.itog) return; const Z = Q(S), P = S.K.pole; S.t += dt; const moi = { 1: 0, 2: 0 }; for (const d of S.pl) if (d.vlad && d.tip !== 'hq') moi[d.vlad]++;
  for (const d of S.pl) { d.zamah = Math.max(0, d.zamah - dt); if (d.rana && S.t - d.rana.t > Z.zarastaet_s) { S.sob.push({ tip: 'zaros', id: d.id, vlad: d.vlad }); d.rana = null; }
    if (d.vlad && d.doma && !(S.urok != null && !S.vrag && d.vlad === 2)) { if (d.tip === 'hq') d.n = Math.min(Z.yadro, d.n + Z.rost_yadra * dt); else { const byl = d.n; d.n = Math.min(Z.zrel, d.n + dt * (Z.rost + Z.razgon * d.n)); if (byl < Z.zrel && d.n >= Z.zrel) S.sob.push({ tip: 'pospela', id: d.id, vlad: d.vlad }); if (d.n >= Z.zrel) { d.spel += dt; if (Z.pobeg_s && d.spel > Z.pobeg_s && moi[d.vlad] < Z.predel && S.pl.length < Z.vsego) { moi[d.vlad]++; pobeg(S, d); } } } }
    if (d.letit) { const l = d.letit, c = S.pl.filter(q => q !== d && q.vlad === l.kto && q.doma); l.t += dt; let k = S.pl[l.iz]; if (!k.doma || k.vlad !== l.kto) k = S.pl[l.kto - 1]; const L = dal(k, d) || 1, v = Z.prilet * Math.min(1, 0.25 + l.t * 2.5); d.x += (k.x - d.x) / L * v * dt; d.y += (k.y - d.y) / L * v * dt; const u = c.filter(q => kasayutsya(q, d)).sort((a, b) => dal(a, d) - dal(b, d))[0]; if (u) priros(S, d, u); }
    else if (d.plyt) { const L = Math.hypot(d.plyt.x - d.x, d.plyt.y - d.y); d.plyt.t = (d.plyt.t || 0) + dt; if (L < 0.05 || d.plyt.t > 2) d.plyt = null; else { const v = Math.min(L * 2.4, 2.2) * dt; d.x += (d.plyt.x - d.x) / L * v; d.y += (d.plyt.y - d.y) / L * v; } }
    if (!d.vlad) for (const q of S.pl) if (q !== d && !q.letit && !d.letit) { const L = dal(d, q) || 0.01, m = d.r + q.r + 0.3; if (L < m) { d.x += (d.x - q.x) / L * (m - L) * dt * 4; d.y += (d.y - q.y) / L * (m - L) * dt * 4; d.x = zazhat(d.x, -P.shir / 2 + d.r, P.shir / 2 - d.r); } } }
  S.takt++; for (let j = 0, N = S.iskry.length; j < N; j++) { const w = S.iskry[S.takt % 2 ? N - 1 - j : j]; if (w.net || S.itog) continue; if (w.zhd > 0) { w.zhd -= dt; continue; } w.x += w.vx * dt; w.y += w.vy * dt; w.put += Z.skor * dt; if (w.put > w.D || Math.abs(w.x) > P.shir / 2 || Math.abs(w.y) > P.vys / 2) { w.net = true; S.sob.push({ tip: 'mimo', x: w.x, y: w.y, vlad: w.vlad }); continue; }
    for (const d of S.pl) { if (d.letit || dal(w, d) >= d.r || d.vlad === w.vlad) continue; w.net = true; S.sob.push({ tip: 'udar', id: d.id, x: w.x, y: w.y, vlad: w.vlad, vx: w.vx, vy: w.vy }); if (!d.rana || d.rana.vlad !== w.vlad) d.rana = { vlad: w.vlad, z: w.z, k: 0, t: S.t, nado: d.tip === 'hq' ? Z.korka : hvatka(S, d) }; if (d.tip === 'hq') { d.rana.t = S.t; if (++d.rana.k > Z.korka) { d.n -= 1 / Z.bronya; if (d.n <= 1e-6) vzyat(S, w, d); } break; } d.rana.k++; d.rana.t = S.t; if (d.rana.k >= d.rana.nado) vzyat(S, w, d); break; } }
  S.iskry = S.iskry.filter(w => !w.net); if (!S.bezBota) bot(S, 2); }

// ── Ум. styl: shchedr — во сколько раз больше нужного собирать; cena — сколько стоит спелая планета (терпеливый ценит выше); porog — с какой пользы бросать ──
export function hod(S, kto, sila = S.sila, st = {}) { const Z = Q(S), { shchedr = 1.15, cena = 2, porog = 3 } = st, R = S.pl.filter(d => d.vlad === kto && spela(S, d)); if (!R.length) return null; const vr = 3 - kto, D = dalnost(S), vt = telo(S, vr).size, visit = new Map(); for (const c of S.pl) if (c.vlad === vr && c.tip !== 'hq' && c.doma) { c.vlad = 0; visit.set(c.id, vt - telo(S, vr).size - 1); c.vlad = vr; }
  let b = null, bo = porog; for (const a of R) for (const c of S.pl) { if (c.vlad === kto || c.letit || dal(a, c) - c.r > D) continue; const vse = R.reduce((s, d) => s + Math.floor(d.n), 0), ryad = sorvyot(S, a, c.x - a.x, c.y - a.y, vse); if (!ryad.length) continue; let k = 0, o = 0; for (const e of ryad) { if (e.hq) { const uron = uronYadru(S, e.k); o += uron >= e.q.n ? 1000 : uron * 0.8; k += e.k; break; } if (!e.da) break; const v = (S.r() < 0.3 + sila * 0.7 ? visit.get(e.q.id) || 0 : 0), h = hvatka(S, e.q); k += h; o += e.q.vlad ? 7 + v * 6 : 6; } if (!o) continue; const nado = Math.min(vse, Math.ceil(k * shchedr) + 1), m = Math.ceil(nado / Z.zrel); o -= m * cena; o *= 0.8 + S.r() * 0.4; if (o > bo) { bo = o; b = { a, c, k: vse, nado, s: R.filter(d => d !== a).sort((p, q) => dal(p, a) - dal(q, a)).slice(0, m - 1).map(d => d.id) }; } }
  return b; }
export function otpadet(S, c) { if (!c.vlad || !c.doma || c.tip === 'hq') return []; const v = c.vlad, bylo = [...telo(S, v).keys()]; c.vlad = 0; const iz = telo(S, v); c.vlad = v; return bylo.filter(i => i !== c.id && !iz.has(i)); }
// Во что попадёт залп по этой прямой: { q, dolya — какая часть искр придётся в неё (у края часть летит мимо) }. То, что видит палец, и то, что случится, — одно и то же.
export function popadanie(S, d, ux, uy) { const w = sorvyot(S, d, ux, uy, 1)[0]; if (!w) return null; const q = w.q, L = Math.hypot(ux, uy) || 1, s = ((q.x - d.x) * ux + (q.y - d.y) * uy) / L, p = ((q.x - d.x) * uy - (q.y - d.y) * ux) / L; let da = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (Math.abs(p + ((i + j + 1) / 6 - 1) * Q(S).shir * s) < q.r) da++; return { q, dolya: da / 36 }; }
// Палец стоит на планете, до которой залп не дойдёт (далеко или мешает другая), — залпа нет: собранное не уходит в мелочь по дороге.
export function podPalcem(S, d, x, y, k) { const p = popadanie(S, d, x - d.x, y - d.y), c = S.pl.find(q => q.vlad !== d.vlad && !q.letit && Math.hypot(q.x - x, q.y - y) < q.r + 0.15); return p && c && !sorvyot(S, d, x - d.x, y - d.y, k).some(w => w.q === c) ? null : p; }
// Что останется на Ядре после залпа из k искр: видно до броска.
export const ostanetsya = (S, d, k) => nadoYadru(S, { n: Math.max(0, d.n - uronYadru(S, k)) });
export const estCel = (S, d, ux, uy) => !!popadanie(S, d, ux, uy);
export function bot(S, kto, sila = S.sila) { const Z = Q(S), q = S.zam[kto]; if (q && S.t >= q.t) { S.zam[kto] = null; const a = S.pl[q.a]; if (a.vlad === kto && spela(S, a)) { const u = Math.atan2(q.c.y - a.y, q.c.x - a.x) + (S.r() + S.r() + S.r() - 1.5) * mezh(...Z.drozh, sila); zalp(S, q.a, Math.cos(u), Math.sin(u), q.s.filter(i => S.pl[i].vlad === kto)); } }
  if (S.t < S.botT[kto] || S.zam[kto]) return; S.botT[kto] = S.t + mezh(...Z.pauza, sila) * (0.7 + S.r() * 0.6); const h = hod(S, kto, sila, { cena: mezh(...Z.terpit, sila), shchedr: mezh(...Z.shchedr, sila) }); if (h) { const p = mezh(...Z.pokaz, sila); h.a.zamah = p; for (const i of h.s) S.pl[i].zamah = p; S.zam[kto] = { a: h.a.id, c: h.c, s: h.s, t: S.t + p }; } /* замах виден: успеешь ударить по замахнувшейся — залпа не будет */ }
