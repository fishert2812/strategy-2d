// «Живой соперник» (проба; галочки sv_zhiv_david и sv_zhiv_roman в ⚙, выключены; АРИЗ — design/neon_svobodno/ariz_zhivoj_1712.md).
// Компьютер не ищет лучший ход. Он ходит рукой человека из журнала партий: когда ходить, сколькими планетами, во что бить,
// бить ли снова туда же, мстить ли за отнятую планету — всё это числа почерка (zhivye.json, вечер 16.12, 25 партий Романа с Давидом).
// Из правил боя модуль берёт только «можно ли так выстрелить» (vidno, pricel) и руку компьютера (фокус). Числа модуля — neon.json → svob.zhivoj.
import { poslat, vidno, pricel, botFokus, zalp, bronya } from './sim.js';
import * as UM from './um.js';
const mezhdu = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Чей почерк в этой партии: стоит одна галочка — он; обе — по очереди от номера партии. Нет галочек или файла — null (играет прежний соперник).
export function kto(Z, Zh, nomer = 0) { if (!Z || !Zh) return null; const im = Z.imena.filter(k => Z[k] && Z[k].vkl && Zh[k]); return im.length ? im[nomer % im.length] : null; }
// Пауза до следующего жеста — из 21 квантиля пауз человека. Серии (у Давида паузы идут пачками): с шансом svyaz_pauz новая пауза берётся рядом с прошлой.
function pauza(T, r) { const K = T.p.kvantili, n = K.length - 1; T.u = T.u != null && r() < T.p.svyaz_pauz * T.Z.svyaz_k ? Math.max(0, Math.min(0.999, T.u + (r() - 0.5) * T.Z.ryadom)) : r() * 0.999; const i = Math.floor(T.u * n); return K[i] + (K[i + 1] - K[i]) * (T.u * n - i); }
// Шарж (svob.zhivoj.sharzh, 1 — как в журнале): то, чем этот человек не похож на остальных, усилено в sharzh раз — паузы, связь пауз, упрямство, месть, любовь к Ядру. Узнают по крайности, а не по среднему.
export function pocherk(Z, Zh, im) { const p = Zh[im], k = Z.sharzh || 1, dr = Z.imena.filter(x => Zh[x] && !Zh[x].tochno); if (k === 1 || dr.length < 2 || p.tochno) return p; /* tochno — рука снята с друга этим телефоном («тень»): идёт как есть и в среднее не входит */ const sr = f => dr.reduce((s, x) => s + f(Zh[x]), 0) / dr.length, usil = (f, ot = 0, do_ = 1) => Math.max(ot, Math.min(do_, sr(f) + k * (f(p) - sr(f))));
  return { ...p, kvantili: p.kvantili.map((_, i) => usil(q => q.kvantili[i], Z.pauza_min, 99)).sort((a, b) => a - b), svyaz_pauz: usil(q => q.svyaz_pauz), povtor: usil(q => q.povtor), otvet: usil(q => q.otvet), iz_yadra: usil(q => q.iz_yadra) }; }
export const nachalo = (Z, pocherk, S, storona = 2) => ({ Z, p: pocherk, kto: storona, hodT: pocherk.pervyj_s, zhT: 0, cel: -1, mest: null, vl: S.doma.map(d => d.vlad), u: null, zhestov: 0, zhdut: [], fora: false });
const zhrebij = (doli, r) => { let q = r() * doli.reduce((s, x) => s + x, 0); for (let i = 0; i < doli.length; i++) { q -= doli[i]; if (q <= 0) return i; } return doli.length - 1; };
const vid = (d, kto) => d.vlad === kto ? 'svoya' : d.vlad === 0 ? 'nichya' : d.tip === 'hq' ? 'yadro' : 'chuzhaya';
// Зовётся после каждого sim.shag. hodT — секунд до мига, когда залп уйдёт (у человека — когда палец отпущен). Вернёт число планет, что получили приказ (0 — жеста не было).
export function shag(T, S, D, dt) {
  if (S.itog) return 0; const { p, kto, Z } = T, r = S.r;
  if (T.fora) { const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === kto); if (hq && hq.n < D.doma.hq.potolok) hq.n += Z.fora.v_sek * +T.fora * dt; } // фора: рука у него человеческая, медленная — силу добирает Ядро (как запас «Мерки»), только у компьютера
  for (const d of S.doma) { if (T.vl[d.id] === kto && d.vlad !== kto && r() < p.otvet * Z.otvet_k) { T.mest = { dom: d.id, do: S.t + Z.mest_s }; T.zhdut = []; for (const q of S.doma) if (q.vlad === kto && q.plan && q.plan.pora > S.t) q.plan = null; T.zhT = Math.min(T.zhT, S.t); /* палец бросает начатый жест */ T.hodT = Math.min(T.hodT, Math.max(p.otvet_s * (0.6 + r() * 0.8), p.kvantili[1] - (S.t - T.zhT))); } T.vl[d.id] = d.vlad; } // отняли планету — человек отвечает в неё же, и быстро (но не быстрее своей руки)
  if (T.zhdut.length) T.zhdut = T.zhdut.filter(q => { if (q.t > S.t) return true; if (S.doma[q.iz].vlad === kto) poslat(S, D, q.iz, -1, false, q.tk); return false; });
  T.hodT -= dt; if (T.hodT > Z.derzhat_s) return 0; // палец ложится заранее: пока он держит, залп сужается, и уходит в срок
  const moi = S.doma.filter(d => d.vlad === kto && zalp(D, d) >= 1), hq = moi.find(d => d.tip === 'hq'), ruk = 1 + zhrebij(p.ruki.map((x, i) => i ? x * Z.ruki_k : x), r); let izHq = !!hq && r() < p.iz_yadra; // человек любит (или не любит) стрелять из Ядра
  const ist = c => { const a = moi.filter(d => d !== c && d !== hq && vidno(S, D, d, c)).sort((x, y) => mezhdu(x, c) - mezhdu(y, c)), vidit = hq && hq !== c && vidno(S, D, hq, c); if (izHq && !vidit) return []; if (vidit && izHq) a.unshift(hq); else if (vidit && !a.length) a.push(hq); return a.slice(0, ruk); };
  const hvatit = c => c.vlad === kto || ist(c).reduce((s, d) => s + zalp(D, d), 0) >= Math.floor(c.n) * bronya(S, D, c) + 1; let c = null;
  if (T.mest && T.mest.do >= S.t) { izHq = false; const m = S.doma[T.mest.dom]; if (m.vlad !== kto && ist(m).length) { c = m; T.u = Z.mest_u; } } T.mest = null; // месть идёт серией: следующая пауза — из коротких пауз этого человека (у Давида это очередь, у Романа — его ровный такт)
  if (!c && T.cel >= 0 && S.doma[T.cel].vlad !== kto && r() < p.povtor * Z.povtor_k && ist(S.doma[T.cel]).length) c = S.doma[T.cel]; // упрямство: снова в ту же планету
  let gotov = null; if (!c && D.um && r() < Z.golova) { const h = UM.hod(S, D, kto, ruk, false, false, false); if (h) { c = h.c; gotov = h.ist; } } // голова: что выгодно сейчас, считает ум компьютера (защита, перехват, удар в ослабшую); когда и как часто — решает рука
  if (!c) { let po = {}; const sobrat = () => { po = {}; for (const d of S.doma) if (ist(d).length) (po[vid(d, kto)] = po[vid(d, kto)] || []).push(d); return Object.keys(po).filter(k => p.vid[k] > 0); }; // вид цели — по долям человека среди того, что есть на поле
    let vidy = sobrat(); if (!vidy.length && izHq) { izHq = false; vidy = sobrat(); } if (!vidy.length) { T.hodT = Z.zhdat_s; return 0; }
    const k = vidy[zhrebij(vidy.map(v => p.vid[v] * (Z.vid_k[v] || 1)), r)], a = hq || moi[0], hv = po[k].filter(hvatit), ryad = (r() < p.raschet && hv.length ? hv : po[k]).sort((x, y) => mezhdu(a, x) - mezhdu(a, y)); // расчёт: человек чаще бьёт туда, где искр хватит
    if (k === 'svoya') { const ugr = d => S.voiny.reduce((s, w) => s + (w.vlad !== kto && w.v === d.id ? 1 : 0), 0), vrag = S.doma.find(d => d.tip === 'hq' && d.vlad && d.vlad !== kto) || a; c = po[k].slice().sort((x, y) => ugr(y) - ugr(x) || mezhdu(x, vrag) - mezhdu(y, vrag))[0]; } // перелив: в планету под ударом, иначе — в переднюю
    else c = ryad[ryad.length < 2 || r() < Z.blizh ? 0 : 1 + Math.floor(r() * (ryad.length - 1))]; }
  const iz = gotov || ist(c), f0 = c.vlad !== kto && iz.length && pricel(S, D, iz[0], c) ? botFokus(D, iz[0], pricel(S, D, iz[0], c)) : { derzhat: 0 }, f = f0.derzhat > Math.max(T.hodT, 0) + Z.tyk_s ? { rb: D.svob.fokus.veer, derzhat: 0 } : f0, /* пауза короче удержания — быстрый тычок широким залпом, как в серии у человека */ cherez = Math.max(T.hodT, f.derzhat, 0), drozh = Z.drozh_k * p.mimo; let n = 0;
  for (const d of iz) { const t = pricel(S, D, d, c); if (!t) continue; const k = (r() * 2 - 1) * drozh, dx = t.x - d.x, dy = t.y - d.y; // рука дрожит: точка уходит вбок на долю расстояния; все планеты жеста стреляют разом, одной шириной
    const tk = { x: t.x - dy * k, y: t.y + dx * k, cel: c.vlad === kto ? c.id : -1, rb: f.rb }, zaryazhena = d.vystT == null || S.t + cherez - d.vystT >= (d.zar || 0); n++;
    if (cherez <= 0) poslat(S, D, d.id, -1, false, tk); else if (f.derzhat && zaryazhena) poslat(S, D, d.id, -1, false, { ...tk, pora: S.t + cherez }); /* держит палец: прицел виден, залп уйдёт в срок */ else T.zhdut.push({ t: S.t + cherez, iz: d.id, tk }); } // тычок или планета ещё заряжается: приказ уйдёт в срок сам (в перезарядке — как у человека)
  if (!n) { T.hodT = Z.zhdat_s; return 0; } T.cel = c.id; T.zhestov++; T.zhT = S.t + cherez; T.hodT = cherez + pauza(T, r); return n;
}
// «Поля того вечера»: галочка sv_zhiv_vecher ставит расклад партии журнала, где хозяин почерка победил (zhivye.json → vecher).
// g — галочки игрока; pam — память { имя: сколько полей этой руки пройдено }. Поле и рука меняются только с победой:
// включены обе руки — рука чередуется по числу побед, у каждой свой счёт полей. Без «Свободного выстрела» режима нет.
export function vecher(Z, Zh, g, pam) { if (!Z || !Zh || !Zh.vecher || !g.svob || !g.sv_zhiv_vecher) return null; const p = pam && typeof pam === 'object' ? pam : {}, IM = Z.imena.filter(i => Zh.vecher[i]), pobed = IM.reduce((s, i) => s + (p[i] || 0), 0); /* только руки, у которых есть поля вечера: у «тени» их нет */
  const im = kto({ imena: IM, ...Object.fromEntries(IM.map(i => [i, { vkl: !!g['sv_zhiv_' + i] }])) }, Zh, pobed), sp = im && Zh.vecher[im], n = im ? p[im] || 0 : 0; return sp && sp.length ? { im, n, semya: sp[n % sp.length] } : null; }
export const pobeda = (pam, v) => ({ ...(pam && typeof pam === 'object' ? pam : {}), [v.im]: v.n + 1 }); // победа на поле: следующее поле этой руки
// Числа такой партии — как вдвоём (onlajn.vkl) плюс галочки игрока: разрешённые вдвоём, живой соперник и вид экранов (Z.vecher.galki).
export const galkiVechera = (D, g) => ({ ...Object.fromEntries(D.onlajn.vkl.map(k => [k, true])), svob: true, ...Object.fromEntries(D.opyty.filter(o => g[o.k] && (o.vdvoem || /^sv_zhiv_/.test(o.k) || D.svob.zhivoj.vecher.galki.includes(o.k))).map(o => [o.k, true])) });
