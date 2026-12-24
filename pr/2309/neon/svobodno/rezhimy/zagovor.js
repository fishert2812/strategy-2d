// «Заговор» — режим-стратегия без экрана. Искры зажгли планету — она отдаёт всё туда, куда смотрит. Время между ходами стоит.
// Ход: повернуть взгляд своей планеты ИЛИ зажечь её. Волна собирает свои планеты, у чужих отнимает и берёт их; за одну волну планета горит один раз.
// Ядро не стреляет и не растёт, урон в нём остаётся. Числа — rezhimy.json → zagovor. Разбор — design/rezhimy_2212/ariz_zagovor_2212.md
import { rng, mezh, dal } from './boj.js?b=cd3dd32';
import * as SV from './zagovor_svod.js?b=cd3dd32'; // свод правил 23.12: гарнизон, рост, живое Ядро; без него — прежние правила

export function novyj(K, seed, sila = 0.3) {
  const Z = K.zagovor, P = Z.pole, r = rng(seed);
  for (let raz = 0; raz < 400; raz++) { const pl = [], S = { K, r, sila, pl, hod: 0, chej: 1, itog: 0, R: 'zagovor', istoriya: [] };
    const post = (x, y, tip, vlad, n) => { pl.push({ id: pl.length, x, y, tip, vlad, n, r: tip === 'hq' ? K.yadro.r : mezh(...Z.r, r()), a: 0 }); };
    post(0, -P.hq_y, 'hq', 1, Z.yadro); post(0, P.hq_y, 'hq', 2, Z.yadro);
    const par = P.par[0] + Math.floor(r() * (P.par[1] - P.par[0] + 1)); let i = 0;
    for (let p = 0; i < par && p < 400; p++) { const svoi = i < Z.svoih, x = i === Z.svoih && SV.est(S) ? (r() < 0.5 ? -1 : 1) * mezh(...Z.seredina, r()) : (r() * 2 - 1) * P.kraj_x, y = -(svoi ? mezh(...P.svoi_y, r()) : mezh(...P.niz_y, r()));
      if (!pl.every(d => Math.hypot(d.x - x, d.y - y) >= P.mezhdu) || Math.hypot(2 * x, 2 * y) < P.mezhdu) continue; const n = Math.round(mezh(...(svoi ? Z.nachalo : Z.nichyi), r()));
      post(x, y, 'pl', svoi ? 1 : 0, n); post(-x, -y, 'pl', svoi ? 2 : 0, n); i++; }
    if (i < par) continue;
    for (let j = 2; j < pl.length; j += 2) { const c = videnie(S, pl[j]).filter(q => q.tip !== 'hq' && (pl[j].vlad !== 1 || q.vlad !== 2)); if (!c.length) break; const vp = pl[j].y < 0 ? 1 : -1, q = c.map(q => [q, (q.y - pl[j].y) * vp / dal(q, pl[j]) + r() * Z.vzglyad_shum]).sort((a, b) => b[1] - a[1])[0][0]; pl[j].a = Math.atan2(q.y - pl[j].y, q.x - pl[j].x); pl[j + 1].a = pl[j].a + Math.PI; } // начальные взгляды по порядку: нижние планеты смотрят вверх, верхние — вниз, зеркально. Поэтому за серединой волна поворачивает назад, и это видно заранее; в Ядро с порога никто не смотрит
    if (SV.est(S) && (SV.pryamo(S, kuda) || !SV.vzglyadYader(S, videnie))) continue; if (pl.slice(2).some(d => { const q = kuda(S, d); return !q || q.tip === 'hq'; }) || volna(kopiya(S), 1, null, true) || pl.filter(d => d.vlad === 1 && d.tip !== 'hq').every(d => videnie(S, d).some(q => q.id === 1))) continue; // прямой дороги в Ядро со всех своих с порога нет
    const d = Math.round(mezh(...Z.pervomu, sila)); pl[2].n += Math.ceil(d / 2); pl[3].n = Math.max(1, pl[3].n - Math.floor(d / 2)); /* начинает игрок. Слабым умам начинать хуже, сильным чуть лучше, поэтому перевес искр зависит от силы: замер по силам — ariz_zagovor_ogon_2312.md */ S.nach = snimok(S); return S; }
  return novyj(K, seed + 7919, sila); }
// Первые поля без слов (zagovor.uroki): [x, y, чья, искр, взгляд в градусах], первые две — Ядра. Соперник там только поворачивает: рука видит, что ходят по очереди и что ходы у обоих одни и те же.
export function novyjUrok(K, i) { const u = K.zagovor.uroki[i], S = { K, r: rng(i + 1), sila: 0, hod: 1, chej: 1, itog: 0, R: 'zagovor', istoriya: [], urok: i, pl: u.pl.map(([x, y, vlad, n, a], id) => ({ id, x, y, tip: id < 2 ? 'hq' : 'pl', vlad, n, r: id < 2 ? K.yadro.r : 0.76, a: a * Math.PI / 180 })) }; S.nach = snimok(S); return S; }
export const umUroka = S => { const u = S.K.zagovor.uroki[S.urok], o = u.otvet && u.otvet[(S.hod - 2) / 2]; if (o && mozhno(S, o.id, o.a == null)) return o; /* ответ записан в поле: повернул — это ход, соперник сразу бьёт */ const m = hody(S).filter(h => h.a != null); return m.length ? m[Math.floor(S.r() * m.length)] : { mimo: true }; };
export const snimok = S => ({ pl: S.pl.map(d => ({ ...d })), hod: S.hod, chej: S.chej, itog: S.itog });
export const vernut = (S, s) => { s.pl.forEach((d, i) => Object.assign(S.pl[i], d)); S.hod = s.hod; S.chej = s.chej; S.itog = 0; };
const kopiya = S => ({ ...S, ...snimok(S) });

// Первая планета на луче от d под углом a. Автонаводки нет: луч мимо — волна уходит в космос.
export function kuda(S, d, a = d.a) { const ux = Math.cos(a), uy = Math.sin(a); let b = null, L = 1e9; for (const c of S.pl) { if (c === d) continue; const s = (c.x - d.x) * ux + (c.y - d.y) * uy, p = Math.abs((c.x - d.x) * uy - (c.y - d.y) * ux); if (s <= 0 || p >= c.r) continue; const k = s - Math.sqrt(c.r * c.r - p * p); if (k < L) { L = k; b = c; } } return b; }
export const videnie = (S, d) => S.pl.filter(c => c !== d && kuda(S, d, Math.atan2(c.y - d.y, c.x - d.x)) === c); // кого планета может взять на взгляд, если смотреть в середину

const gorit = (S, d) => SV.est(S) ? SV.vylet(S, d) > 0 && !!kuda(S, d) : d.tip !== 'hq' && d.n > 0; // есть что отдать
// Волна с планеты id. Вернёт звенья: { ot, do, k — сколько вылетело, chto: svoj | yadro_svoe | vzyal | bej | pobeda | mimo | gorela, ost }. glub — сколько звеньев считать (зоркость ума).
export function volna(S, kto, id = null, proba = false, glub = 99) {
  if (proba) return S.pl.some(d => d.vlad === kto && gorit(S, d) && volna(kopiya(S), kto, d.id, false, glub).some(z => z.chto === 'pobeda'));
  if (SV.est(S)) return SV.volna(S, kto, id, glub, kuda); let d = S.pl[id], k = d.n; const gorel = new Set([id]), zv = []; d.n = 0;
  while (k > 0) { const c = kuda(S, d), z = { ot: d.id, do: c ? c.id : -1, k, a: d.a }; zv.push(z);
    if (!c) { z.chto = 'mimo'; break; } if (zv.length > glub) { z.chto = 'bej'; break; }
    if (c.vlad === kto) { if (c.tip === 'hq') { c.n = Math.min(S.K.zagovor.yadro, c.n + k); z.chto = 'yadro_svoe'; break; } if (gorel.has(c.id)) { c.n += k; z.chto = 'gorela'; break; } k += c.n; c.n = 0; gorel.add(c.id); z.chto = 'svoj'; z.ost = k; d = c; continue; }
    if (k <= c.n && !(c.tip === 'hq' && k >= c.n)) { c.n -= k; z.chto = 'bej'; z.ost = c.n; break; }
    if (c.tip === 'hq') { c.n = 0; z.chto = 'pobeda'; S.itog = kto; break; }
    k -= c.n; z.byl = c.vlad; c.vlad = kto; c.n = 0; z.chto = 'vzyal'; z.ost = k; gorel.add(c.id); d = c; }
  return zv; }

// Дорога волны до хода: что будет, если зажечь планету id (a — если сперва повернуть). Ничего не меняет. Пустая планета показывает только свой взгляд.
export function doroga(S, id, a = null) { const T = kopiya(S), d = T.pl[id]; if (a != null) d.a = a; if (gorit(T, d)) return volna(T, d.vlad || S.chej, id); const c = kuda(T, d); return [{ ot: id, do: c ? c.id : -1, k: 0, a: d.a, chto: 'vzglyad' }]; }
// Поле после выстрела планеты id: для прогноза под пальцем. Ничего не меняет.
export function budet(S, id) { const T = kopiya(S); if (gorit(T, T.pl[id])) volna(T, T.pl[id].vlad || S.chej, id); for (const d of T.pl) if (d.tip === 'hq' && d.n <= 0 && T.itog) d.vlad = T.itog; /* погасло — знак «хватит», а не неполная дуга */ return T.pl; }
export const mozhno = (S, id, zazhech) => { const d = S.pl[id]; return !S.itog && d.vlad === S.chej && (d.tip !== 'hq' || SV.est(S)) && (!zazhech || gorit(S, d)); };
// Ход: { id, a } — повернуть, { id } — зажечь, { mimo } — огонь хода догорел, ход ушёл. Вернёт звенья волны ([] — поворот).
export function hoditi(S, h) { let zv = []; if (h.mimo) S.istekli = (S.istekli || 0) + 1; else if (h.a != null) S.pl[h.id].a = h.a; else zv = volna(S, S.chej, h.id); S.hod++; if (!S.itog && !SV.est(S) && !S.pl.some(d => d.vlad === 3 - S.chej && d.tip !== 'hq')) S.itog = S.chej; /* планет не осталось — ходить нечем, партия взята */ if (!S.itog) { S.chej = 3 - S.chej; if (S.hod % 2 === 0) { (SV.est(S) ? SV.rost : rost)(S); if (S.urok == null && S.hod >= S.K.zagovor.konec_hod) sgorelo(S); } } return zv; }
// Обе стороны получают поровну: potok искр на всех своих планет. Больше планет — больше дорог, а не больше сил: снежного кома нет. Остаток идёт самым пустым. Полная планета (potolok) не растёт: копить без хода невыгодно, на Ядро нужна цепь.
function rost(S) { const Z = S.K.zagovor; for (const k of [1, 2]) { const m = S.pl.filter(d => d.vlad === k && d.tip !== 'hq').sort((a, b) => a.n - b.n || a.id - b.id); let q = Math.min(Z.potok, m.length * Z.rost_maks); for (let i = 0, pust = 0; q > 0 && pust < m.length; i = (i + 1) % m.length) if (m[i].n < Z.potolok) { m[i].n++; q--; pust = 0; } else pust++; } }
// Долгая партия: оба Ядра тают поровну. Первым погасло — проиграло; погасли вместе — берёт тот, у кого больше было в Ядре, потом у кого больше планет и искр. Ничьей и тупика нет.
function sgorelo(S) { const [a, b] = S.pl, z = S.K.zagovor.konec_uron; a.n -= z; b.n -= z; if (a.n > 0 && b.n > 0) return; const m = k => S.pl.reduce((s, d) => s + (d.vlad === k && d.tip !== 'hq' ? 100 + d.n : 0), 0); S.itog = a.n !== b.n ? (a.n > b.n ? 1 : 2) : m(1) > m(2) ? 1 : 2; a.n = Math.max(0, a.n); b.n = Math.max(0, b.n); }
export const ugroza = (S, kto) => volna(S, 3 - kto, null, true); // соперник может взять Ядро kto следующим ходом

function ocenka(S, kto, glub) { if (S.itog) return S.itog === kto ? 1e4 : -1e4; let o = 0; const vr = 3 - kto, W = S.K.zagovor.um; for (const d of S.pl) { const s = d.vlad === kto ? 1 : d.vlad === vr ? -1 : 0; o += s * (d.tip === 'hq' ? Math.min(d.n, S.K.zagovor.yadro) * W.yadro : W.planeta + Math.min(d.n, W.polno ?? S.K.zagovor.potolok) * W.iskra); } /* запас сверх нужного ум не ценит: иначе копит и не добивает */
  const sil = k => { let m = 0; for (const d of S.pl) if (d.vlad === k && gorit(S, d)) { const T = kopiya(S), do_ = T.pl[k === 1 ? 1 : 0].n, zv = volna(T, k, d.id, false, glub), ur = do_ - T.pl[k === 1 ? 1 : 0].n; const vz = zv.filter(z => z.chto === 'vzyal').length; m = Math.max(m, ur * W.dostat + vz * W.vzyat, W.dobit && zv.some(z => z.chto === 'pobeda') ? W.dobit : 0); } return m; };
  return o + sil(kto) * 0.9 - sil(vr) * 1.1; }
export function hody(S) { const o = []; for (const d of S.pl) { if (!mozhno(S, d.id, false)) continue; if (mozhno(S, d.id, true)) o.push({ id: d.id }); const t = kuda(S, d); for (const c of videnie(S, d)) if (c !== t && !(c.tip === 'hq' && c.vlad === d.vlad)) o.push({ id: d.id, a: Math.atan2(c.y - d.y, c.x - d.x) }); } return o; }
// Ум: свой ход и лучший поджог в ответ. Сила — сколько звеньев он видит и как часто выбирает не лучший ход. Быстрее он не становится.
export function um(S, sila = S.sila, dalshe = false) { if (S.K.zagovor.um.upor) sila = Math.min(1, sila + Math.max(0, S.hod - S.K.zagovor.um.upor) / 40); /* долгая партия: соперник собирается с силами, вечного кружения нет */ const kto = S.chej, vr = 3 - kto, glub = sila < 0.25 ? 2 : sila < 0.55 ? 3 : sila < 0.8 ? 4 : 99, W = S.K.zagovor.um, sh = mezh(...W.shum, sila), zev = S.r() < mezh(...W.zevok, sila); /* zevok — ход, в котором слабый ум не смотрит на ответ соперника */ const spis = []; let b = null, bo = -1e9;
  for (const h of hody(S)) { const T = kopiya(S); hoditi(T, h); let o; if (T.itog) o = 1e5; else { o = ocenka(T, kto, glub); if (!zev) for (const d of T.pl) if (d.vlad === vr && gorit(T, d)) { const U = kopiya(T), zv = volna(U, vr, d.id, false, glub); if (zv.length) o = Math.min(o, U.itog ? -1e4 : ocenka(U, kto, glub)); } } o += (S.r() - 0.5) * sh + (h.a == null ? Math.max(0, S.hod - 16) * 2 : 0); /* чем дольше партия, тем охотнее жжёт: вечного кружения взглядами нет */ if (W.berezh && h.a == null && S.pl[h.id].tip === 'hq' && o < 1e5) o -= W.berezh * Math.min(1, (1 - sila) * 2.5); /* своя база — жизнь: слабый ум её без нужды не тратит, сильный считает сам */ if (o > bo) { bo = o; b = h; } if (W.dal) spis.push([o, h]); }
  return W.dal && !dalshe && bo < 1e5 && S.r() < (sila - W.dal[0]) / (W.dal[1] - W.dal[0]) ? dalnij(S, kto, sila, spis, b) : b; }
// Дальний ум: шесть лучших ходов доигрывает ещё на два — ответ соперника и свой следующий ход. Чем сильнее соперник, тем чаще он так смотрит (um.dal — от какой силы и до какой): скачка трудности нет.
function dalnij(S, kto, sila, spis, b) { const W = S.K.zagovor.um; let bo = -1e9; for (const [o, h] of spis.sort((p, q) => q[0] - p[0]).slice(0, W.dal_hodov)) { if (o <= -9e3) continue; const T = kopiya(S); T.r = () => 0.5; hoditi(T, h); for (let i = 0; i < 2 && !T.itog; i++) { const q = um(T, sila, true); if (!q) break; hoditi(T, q); } const v = (T.itog ? (T.itog === kto ? 1e4 : -1e4) : ocenka(T, kto, 99)) * 0.7 + o * 0.3; if (v > bo) { bo = v; b = h; } } return b; }
;(globalThis.__sb || (globalThis.__sb = {}))['cd3dd32'] = 1;
