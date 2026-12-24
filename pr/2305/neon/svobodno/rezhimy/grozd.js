// «Гроздь» — правила без экрана. Пересилил планету — она летит к тебе и прирастает; отрезал чужую ветку от Ядра — вся ветка отваливается.
// Залп собирает долю искр со всей дороги от Ядра до планеты, из которой бросаешь, и летит не дальше dal. Одна перезарядка на всё тело: решает место, а не скорость пальца.
// Числа — rezhimy.json → grozd. Разбор — design/rezhimy_2212/ariz_grozd_2212.md
import { rng, mezh, dal, zazhat } from './boj.js?b=fbb390b';
const Q = S => S.K.grozd;

export function novyj(K, seed, sila = 0.3) { const Z = K.grozd, P = K.pole, r = rng(seed), S = { K, R: 'grozd', r, t: 0, sila, pl: [], iskry: [], sob: [], itog: 0, takt: 0, nomer: 1, zar: { 1: 0, 2: 0 }, botT: { 1: 1, 2: Z.start_s }, zamah: null, rodT: Z.novaya_s };
  planeta(S, 0, -P.hq_y, 1, Z.start, 'hq'); planeta(S, 0, P.hq_y, 2, Z.start, 'hq');
  for (let i = 0, p = 0; i < Z.par && p < 900; p++) { const bliz = i === 0, x = (r() * 2 - 1) * (P.shir / 2 - 0.9), y = -(bliz ? mezh(3.2, 4.2, r()) : mezh(0.7, 4.4, r())); if (!svobodno(S, x, y, Z.mezhdu) || Math.hypot(2 * x, 2 * y) < Z.mezhdu) continue; const n = Math.round(bliz ? 3 : mezh(...Z.nichyi, r())); planeta(S, x, y, 0, n); planeta(S, -x, -y, 0, n); i++; }
  return S; }
const planeta = (S, x, y, vlad, n, tip = 'pl') => { const d = { id: S.pl.length, x, y, tip, vlad, n, r: tip === 'hq' ? S.K.yadro.r : Q(S).r, zamah: 0, vx: 0, vy: 0, doma: tip === 'hq' }; S.pl.push(d); return d; };
const svobodno = (S, x, y, m, krome) => S.pl.every(d => d === krome || Math.hypot(d.x - x, d.y - y) >= m + (d.tip === 'hq' ? 0.5 : 0));
export const kasayutsya = (a, b) => dal(a, b) < a.r + b.r + 0.12;
export const dalnost = S => Q(S).dal + Math.max(0, S.t - Q(S).rastyot_s) * Q(S).rastyot;

// Дороги от Ядра по телу: id → id предыдущей. Чего нет в списке, то оторвано.
export function telo(S, kto) { const k = S.pl[kto - 1], iz = new Map([[k.id, -1]]), och = [k]; while (och.length) { const a = och.shift(); for (const b of S.pl) if (b.vlad === kto && b.doma && !iz.has(b.id) && kasayutsya(a, b)) { iz.set(b.id, a.id); och.push(b); } } return iz; }
export function doroga(S, id) { if (!S.pl[id].vlad || !S.pl[id].doma) return []; const iz = telo(S, S.pl[id].vlad), o = []; for (let i = id; i !== undefined && i >= 0; i = iz.get(i)) o.push(i); return o.reverse(); }
// Собранные планеты бьют вместе с последней: берём дороги всех, каждую планету один раз. Последняя — та, откуда вылетит залп.
export const vmeste = (S, id, eshche = []) => [...new Set([...eshche.flatMap(i => doroga(S, i)), ...doroga(S, id)])];
export const vZalpe = (S, id, eshche) => vmeste(S, id, eshche).reduce((s, i) => s + Math.floor(S.pl[i].n * Q(S).dolya), 0);
// Хватит ли залпа из a, чтобы взять c: считаем рост планеты за время полёта и броню Ядра.
export const hvatit = (S, a, c, eshche) => { const Z = Q(S), hq = c.tip === 'hq', t = Z.razgon_s * vmeste(S, a.id, eshche).length / 4 + Z.za_s + dal(a, c) / Z.skor; return vZalpe(S, a.id, eshche) >= (c.n + (c.vlad ? t * (hq ? Z.rost_yadra : Z.rost) : 0)) * (hq ? Z.bronya : 1); };
export const gotova = (S, kto) => S.t >= S.zar[kto];

export function zalp(S, id, ux, uy, eshche) { const d = S.pl[id], kto = d.vlad, Z = Q(S); if (S.itog || !kto || !d.doma || !gotova(S, kto)) return 0; const put = vmeste(S, id, eshche); let k = 0; for (const i of put) { const n = Math.floor(S.pl[i].n * Z.dolya); S.pl[i].n -= n; k += n; } if (!k) return 0; const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L; S.zar[kto] = S.t + Z.zaryad_s; const z = S.nomer++, D = dalnost(S);
  for (let j = 0; j < k; j++) { const a = (S.r() + S.r() - 1) * Z.shir, c = Math.cos(a), s = Math.sin(a), b = (S.r() * 2 - 1) * 0.3; S.iskry.push({ id: S.nomer++, z, vlad: kto, iz: id, x: d.x - uy * b, y: d.y + ux * b, vx: (ux * c - uy * s) * Z.skor, vy: (uy * c + ux * s) * Z.skor, put: 0, D, zhd: Z.razgon_s * put.length / 4 + j / k * Z.za_s, ves: 1 }); }
  S.sob.push({ tip: 'zalp', id, vlad: kto, k, ux, uy, x: d.x, y: d.y, sila: zazhat(k / 40), nomer: z, put }); return k; }

function vzyat(S, w, d) { const byl = d.vlad; d.vlad = w.vlad; d.n = 1; d.doma = false; d.letit = { kto: w.vlad, ux: -w.vx, uy: -w.vy, t: 0, iz: w.iz }; d.plyt = null; S.sob.push({ tip: 'zahvat', id: d.id, vlad: w.vlad, byl, x: w.x, y: w.y, hq: d.tip === 'hq' }); if (d.tip === 'hq') { d.letit = null; S.itog = w.vlad; S.sob.push({ tip: 'konec', kto: w.vlad }); return; } if (byl) obryv(S, byl); }
// Всё, что больше не держится за Ядро, гаснет и плывёт в сторону своего прежнего Ядра: отыграться можно.
function obryv(S, kto) { const iz = telo(S, kto), Y = S.pl[kto - 1]; let k = 0; for (const d of S.pl) if (d.vlad === kto && d.doma && !iz.has(d.id)) { d.vlad = 0; d.doma = false; d.n = Math.max(2, Math.round(d.n * 0.5)); const a = Math.atan2(Y.y - d.y, Y.x - d.x) + (S.r() - 0.5) * 2, s = Q(S).oblomok; d.plyt = { x: zazhat(d.x + Math.cos(a) * s, -3.7, 3.7), y: d.y + Math.sin(a) * s }; k++; S.sob.push({ tip: 'obryv', id: d.id, byl: kto, x: d.x, y: d.y }); } if (k) S.sob.push({ tip: 'obval', kto, k }); }
// Планета прилетела: встаёт вплотную к той, которой коснулась, на ближайшее свободное место вокруг неё.
function priros(S, d, k) { const a0 = Math.atan2(d.y - k.y, d.x - k.x), L = d.r + k.r + 0.02; for (let i = 0; i < 48; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.131, x = k.x + Math.cos(a) * L, y = k.y + Math.sin(a) * L; if (Math.abs(x) > S.K.pole.shir / 2 - d.r || Math.abs(y) > S.K.pole.vys / 2 - 0.4 || S.pl.some(q => q !== d && q !== k && !q.letit && Math.hypot(q.x - x, q.y - y) < q.r + d.r - 0.02)) continue; Object.assign(d, { x, y, doma: true, letit: null }); S.sob.push({ tip: 'priros', id: d.id, k: k.id, vlad: d.vlad, x: (x + k.x) / 2, y: (y + k.y) / 2 }); return; } d.letit = null; d.vlad = 0; d.plyt = { x: d.x * 0.8, y: d.y * 0.8 }; }

export function shag(S, dt) { if (S.itog) return; const Z = Q(S), P = S.K.pole; S.t += dt;
  for (const d of S.pl) { d.zamah = Math.max(0, d.zamah - dt); if (d.vlad && d.doma) d.n = Math.min(d.tip === 'hq' ? Z.potolok_yadra : Z.potolok, d.n + dt * (d.tip === 'hq' ? Z.rost_yadra : Z.rost));
    if (d.letit) { const l = d.letit, c = S.pl.filter(q => q !== d && q.vlad === l.kto && q.doma); l.t += dt; let k = S.pl[l.iz]; if (!k.doma || k.vlad !== l.kto) k = S.pl[l.kto - 1]; const L = dal(k, d) || 1, v = Z.prilet * Math.min(1, 0.25 + l.t * 2.5); d.x += (k.x - d.x) / L * v * dt; d.y += (k.y - d.y) / L * v * dt; const u = c.filter(q => kasayutsya(q, d)).sort((a, b) => dal(a, d) - dal(b, d))[0]; if (u) priros(S, d, u); }
    else if (d.plyt) { const L = Math.hypot(d.plyt.x - d.x, d.plyt.y - d.y); d.plyt.t = (d.plyt.t || 0) + dt; if (L < 0.05 || d.plyt.t > 2) d.plyt = null; else { const v = Math.min(L * 2.4, 2.2) * dt; d.x += (d.plyt.x - d.x) / L * v; d.y += (d.plyt.y - d.y) / L * v; } }
    if (!d.vlad) for (const q of S.pl) if (q !== d && !q.letit && !d.letit) { const L = dal(d, q) || 0.01, m = d.r + q.r + 0.3; if (L < m) { d.x += (d.x - q.x) / L * (m - L) * dt * 4; d.y += (d.y - q.y) / L * (m - L) * dt * 4; d.x = zazhat(d.x, -P.shir / 2 + d.r, P.shir / 2 - d.r); } } }
  S.takt++; for (let j = 0, N = S.iskry.length; j < N; j++) { const w = S.iskry[S.takt % 2 ? N - 1 - j : j]; if (w.net || S.itog) continue; if (w.zhd > 0) { w.zhd -= dt; continue; } w.x += w.vx * dt; w.y += w.vy * dt; w.put += Z.skor * dt; if (w.put > w.D || Math.abs(w.x) > P.shir / 2 || Math.abs(w.y) > P.vys / 2) { w.net = true; S.sob.push({ tip: 'mimo', x: w.x, y: w.y, vlad: w.vlad }); continue; }
    for (const d of S.pl) { if (d.letit || dal(w, d) >= d.r || d.vlad === w.vlad) continue; d.n -= d.tip === 'hq' ? 1 / Z.bronya : 1; w.net = true; S.sob.push({ tip: 'udar', id: d.id, x: w.x, y: w.y, vlad: w.vlad, vx: w.vx, vy: w.vy }); if (d.n <= 0) vzyat(S, w, d); break; } }
  S.iskry = S.iskry.filter(w => !w.net);
  if (S.t > S.rodT) { S.rodT = S.t + Z.novaya_s; if (S.pl.filter(d => !d.vlad).length < Z.nichyih && S.pl.length < Z.vsego) { const s = S.r() < 0.5 ? -1 : 1; for (let i = 0; i < 30; i++) { const x = (S.r() * 2 - 1) * 3.4, y = (S.r() * 2 - 1) * 2.6; if (svobodno(S, x, y, 1.6)) { const n = Math.round(mezh(...Z.nichyi, S.r())); for (const [zx, k] of [[1, s]]) { const d = planeta(S, k * (P.shir / 2 + 0.9), y, 0, n); d.plyt = { x: x * zx, y }; S.sob.push({ tip: 'novaya', id: d.id }); } break; } } } }
  if (!S.bezBota) bot(S, 2); }

const pervaya = (S, a, c) => { const L = dal(a, c), ux = (c.x - a.x) / L, uy = (c.y - a.y) / L; return !S.pl.some(q => { if (q === a || q === c || q.letit || q.vlad === a.vlad) return false; const s = (q.x - a.x) * ux + (q.y - a.y) * uy; return s > 0 && s < L && Math.abs((q.x - a.x) * uy - (q.y - a.y) * ux) < q.r + 0.05; }); };
// Лучший бросок: взять свободную, отрезать ветку, ударить по Ядру. Сила — как часто ум видит обрыв и как ровна рука.
export function hod(S, kto, sila = S.sila) { const Z = Q(S), iz = telo(S, kto), vr = 3 - kto, D = dalnost(S); let b = null, bo = 0; const vrTelo = telo(S, vr);
  const visit = new Map(); for (const c of S.pl) if (c.vlad === vr && c.tip !== 'hq' && c.doma) { c.vlad = 0; visit.set(c.id, vrTelo.size - telo(S, vr).size - 1); c.vlad = vr; }
  for (const id of iz.keys()) { const a = S.pl[id], k = vZalpe(S, id); if (k < 2) continue; for (const c of S.pl) { if (c.vlad === kto || c.letit || dal(a, c) - c.r * 0.5 > D || !pervaya(S, a, c)) continue; const nado = c.tip === 'hq' ? c.n * Z.bronya + 2 : c.n + 2; let o; if (c.tip === 'hq') o = k >= nado ? 1000 : k > 12 ? 5 * k / nado : 0; else { const v = visit.get(c.id) || 0, vpered = (a.y - S.pl[kto - 1].y) * (kto === 1 ? 1 : -1) * 0.25; o = (c.vlad ? 7 + v * 6 * (S.r() < 0.25 + sila * 0.75 ? 1 : 0) : 6 + vpered) * (k >= nado ? 1 : 0.25 * k / nado) - k * 0.05; } o *= 0.75 + S.r() * 0.5; if (o > bo) { bo = o; b = { a, c, k, nado }; } } } return b && (b.k >= b.nado * 0.8 || b.k > 20 || b.c.tip === 'hq' && b.k > 12) ? b : null; }
// Что отвалится у соперника, если выбить планету c: показываем при прицеле.
export function otpadet(S, c) { if (!c.vlad || !c.doma || c.tip === 'hq') return []; const v = c.vlad, bylo = [...telo(S, v).keys()]; c.vlad = 0; const iz = telo(S, v); c.vlad = v; return bylo.filter(i => i !== c.id && !iz.has(i)); }
// Есть ли куда бросать: чужая или ничья планета на дальности хотя бы рядом с лучом. Бросок совсем в пустоту искр не тратит, промах мимо планеты — тратит.
export function estCel(S, d, ux, uy) { const u = Math.atan2(uy, ux), D = dalnost(S); return S.pl.some(q => { if (q.vlad === d.vlad || q.letit) return false; const L = dal(d, q), e = Math.atan2(q.y - d.y, q.x - d.x) - u; return L - q.r < D && Math.abs(Math.atan2(Math.sin(e), Math.cos(e))) < 0.08 + q.r / L; }); }
export function bot(S, kto, sila = S.sila) { const Z = Q(S); if (S['zam' + kto] && S.t >= S['zam' + kto].t) { const q = S['zam' + kto], a = S.pl[q.a]; S['zam' + kto] = null; if (a.vlad === kto && a.doma) { const u = Math.atan2(q.c.y - a.y, q.c.x - a.x) + (S.r() + S.r() + S.r() - 1.5) * mezh(...Z.drozh, sila); zalp(S, q.a, Math.cos(u), Math.sin(u)); } }
  if (S.t < S.botT[kto] || S['zam' + kto] || !gotova(S, kto)) return; const h = hod(S, kto, sila); S.botT[kto] = S.t + mezh(...Z.pauza, sila) * (0.7 + S.r() * 0.6); if (h) { h.a.zamah = 0.4; S['zam' + kto] = { a: h.a.id, c: h.c, t: S.t + 0.4 }; } }
;(globalThis.__sb || (globalThis.__sb = {}))['fbb390b'] = 1;
