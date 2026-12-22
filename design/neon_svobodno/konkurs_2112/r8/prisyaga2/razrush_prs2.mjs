// «Присяга-2: встречный в жерло» (конкурс 21.12, r6/01_prisyaga2.md), замер r8. Копия r5/prisyaga/razrush_prs.mjs (её основа — poroh_1712/razrush.mjs).
// Работает ТОЛЬКО из копии репозитория, где в sim.js есть svPrisyaga (с полем gr), а в um.js — um.prisyaga (diff — в r8/prisyaga2.md).
// DROZH=12 UM=0.6 nice node razrush_prs2.mjs p <osn>.<strat>.- <место с> <по> <семя с> <по> out.jsonl
//   osn: baza — игра как есть; prs2 — правило (svob.prisyaga vkl, dolya 1) и ум знает правило (um.prisyaga: охота и «бережёт залп»); UMPRS='{"ves":0.5}' — числа ума без правки neon.json
//   strat (сторона 1): Z — обычный Z12; cher — черепаха; vstr — встречный в жерло: чужой залп (≥ 4 искр) вышел в мою планету c — через 0,3 с (рука) робот
//        проверяет окно: c готова, коридор стрелка открыт, встречный из c по коридору (×skor) долетит раньше, чем сядут не меньше 4 искр залпа, и половина c × koridor.ves
//        берёт стрелка — тогда бьёт из c в стрелка быстрым веером (удержание 0,3 с) и пропускает свой следующий обычный ход. Иначе — обычный Z12.
//   в jsonl: prs [[t, искр, кто взял, лидер ли, подмога-перебежчик, погасло, решающий 0/1], ...] (в baza — сколько перешло бы), rs {1,2} — решающих по сторонам,
//            ok {1,2} — окон встречного у стороны (чужой залп ≥ 4 искр в её планету, путь > 5 клеток, цель готова), vs [встречных выстрелов, успешных (стрелок взят, залп в воздухе), из них решающих],
//            zl {1:[залпов, длиннее 8 клеток], 2:[...]}
// Решающий случай (карточка, пункт 1 «Что изменилось»): перешло от 4 искр, и цель перешедших — Ядро, или они взяли бы цель (искр > гарнизон × броня, цель — планета взявшего), или их не меньше гарнизона цели.
import { appendFileSync } from 'node:fs';
import { shag, poslat, vidno, pricel, gotova, korOtkryt, bronya } from '../../../../../proby/neon/svobodno/sim.js';
import * as UM from '../../../../../proby/neon/svobodno/um.js';
import * as NT from '../../../../../proby/neon/svobodno/natyag.js';
import * as MK from '../../../../../proby/neon/svobodno/merka.js';
import { sobrat } from '../../../varianty_1612/roboty.mjs';
import { NJ, MJ, MESTA, klyuch } from '../../../polya/pole_ur.mjs';
import { ROB, RUKA, strelRukoj } from '../../../zamer/rob.mjs';
const gaussR = () => Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * Math.cos(2 * Math.PI * Math.random());
const RUKA_S = 0.3, MIN_K = 4, MIN_L = 5;
// веер рукой с дрожью: удержание RUKA_S
function strelVeer(S, P, iz, c) { const F = P.svob.fokus, v = pricel(S, P, iz, c) || c, L = Math.hypot(v.x - iz.x, v.y - iz.y), g = Math.min(RUKA.g, L * 390 / P.pole.shir), u = Math.atan2(v.y - iz.y, v.x - iz.x) + Math.atan(gaussR() * RUKA.drozh / g);
  return poslat(S, P, iz.id, -1, false, { x: iz.x + Math.cos(u) * L, y: iz.y + Math.sin(u) * L, cel: -1, rb: F.veer + (F.igla - F.veer) * Math.min(1, RUKA_S / F.s) }); }
const pauza = () => 1.2 * (0.6 + Math.random() * 0.8);
const reshayushchij = (n, gr, vlad) => n >= MIN_K && gr.some(([, k, qn, qv, hq, br]) => hq || qv === vlad && k > qn * br || k >= qn);
// окно встречного: из моей c в стрелка d — сколько искр залпа d→c сядет позже моего ответа и хватит ли ответа взять d
function okno(S, P, d, c) { const K = P.svob.koridor; if (!K || !K.vkl || !korOtkryt(P, d, S.t) || !gotova(S, P, c) || c.ochered.length || !vidno(S, P, c, d)) return null;
  const sk = P.voin.skorost * (P.svob.skorost_k || 1) * (P.doma[c.tip].skorost || 1) * K.skor, L = Math.hypot(d.x - c.x, d.y - c.y), k = UM.polovina(P, c), tMy = Math.max(0, L - P.voin.doshel) / sk + Math.min(P.voin.vyhod_s, P.svob.zalp_s / Math.max(1, k)) * k;
  if (k * K.ves < (d.n + P.doma[d.tip].rost * tMy) * bronya(S, P, d) + 1) return null;
  let n = 0; for (const w of S.voiny) if (!w.ubit && w.izId === d.id && w.vlad === d.vlad && (w.cel >= 0 ? w.cel : w.v) === c.id && Math.max(0, Math.hypot(c.x - w.x, c.y - w.y) - P.voin.doshel) / (w.sk || 1) > tMy) n++;
  for (const o of d.ochered) if ((o.cel >= 0 ? o.cel : o.v) === c.id) n += o.ost; return n >= MIN_K ? { n, tMy } : null; }
export function partiya(blk, seed, rezhim) {
  const [osn, strat] = rezhim.split('.');
  RUKA.on = !!process.env.DROZH; if (RUKA.on) { RUKA.drozh = +process.env.DROZH; let z = (seed * 2654435761 + 12345) >>> 0; Math.random = () => { z = (z + 0x6D2B79F5) >>> 0; let x = Math.imul(z ^ (z >>> 15), z | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  const { S, P, nt } = sobrat(blk, seed, {});
  if (osn === 'prs2') { if (!P.svob.prisyaga || !P.um.prisyaga) throw new Error('нет svob.prisyaga / um.prisyaga: запускай из копии с правкой'); P.svob = { ...P.svob, prisyaga: { ...P.svob.prisyaga, vkl: true, dolya: 1 } }; P.um = { ...P.um, prisyaga: { ...P.um.prisyaga, vkl: true, ...(process.env.UMPRS ? JSON.parse(process.env.UMPRS) : {}) } }; }
  else if (osn !== 'baza') throw new Error('нет режима ' + osn);
  if (process.env.UM) nt.um = +process.env.UM;
  const rb0 = ROB.Z12(seed * 3 + 1), rb = strat === 'Z' || strat === 'vstr' ? rb0 : strat === 'cher' ? (S, P) => { const h = UM.hod(S, P, 1, 1, false, true); if (h) { if (h.c.vlad !== 1) { for (const d of h.ist) strelRukoj(S, P, d, h.c); } else { UM.sdelat(S, P, h); S.sob.length = 0; } } return pauza(); } : null;
  if (!rb) throw new Error('нет стратегии ' + strat);
  const prs = [], zl = { 1: [0, 0], 2: [0, 0] }, ok = { 1: 0, 2: 0 }, rs = { 1: 0, 2: 0 }, vs = [0, 0, 0], vid = new WeakSet(), zhdut = [], vystr = [], zah = [], sily = [], silaK = v => S.doma.filter(d => d.vlad === v).reduce((a, d) => a + d.n, 0);
  let tt = 1, sled = 0;
  const zalpy = () => { for (const d of S.doma) for (const o of d.ochered) if (o.tx != null && !vid.has(o)) { vid.add(o); if (d.vlad !== 1 && d.vlad !== 2) continue; const L = Math.hypot(o.tx - d.x, o.ty - d.y); zl[d.vlad][0]++; if (L > 8) zl[d.vlad][1]++;
      const c = S.doma[o.cel >= 0 ? o.cel : o.v]; if (c && c.vlad && c.vlad !== d.vlad && o.ost >= MIN_K && Math.hypot(c.x - d.x, c.y - d.y) > MIN_L && gotova(S, P, c)) { ok[c.vlad]++; if (c.vlad === 1 && strat === 'vstr') zhdut.push({ d, c, t: S.t + RUKA_S }); } } };
  const sluchaj = (t, n, kto, lid, pb, g, gr, dom) => { const r = reshayushchij(n, gr, kto) ? 1 : 0; prs.push([t, n, kto, lid, pb, g, r]); rs[kto] += r; if (kto === 1) { const v = vystr.find(q => q.dom === dom && t - q.t <= 6 && !q.ok); if (v) { v.ok = 1; vs[1]++; vs[2] += r; } } };
  for (let i = 0; !S.itog && S.t < 300; i++) {
    for (let j = zhdut.length - 1; j >= 0; j--) { const q = zhdut[j]; if (q.t > S.t) continue; zhdut.splice(j, 1); if (q.d.vlad !== 2 || q.c.vlad !== 1 || !okno(S, P, q.d, q.c)) continue; if (strelVeer(S, P, q.c, q.d)) { vs[0]++; vystr.push({ dom: q.d.id, t: S.t }); tt = pauza(); } }
    zalpy(); S.sob.length = 0;
    const s1v = silaK(1), s2v = silaK(2); shag(S, P, 1 / 30); zalpy(); NT.shag(NJ, nt, S, P, 1 / 30); zalpy();
    for (const e of S.sob) { const lid = (e.vlad === 1 ? s1v > s2v : s2v > s1v) ? 1 : 0, t = +S.t.toFixed(2);
      if (e.tip === 'prisyaga') sluchaj(t, e.n, e.vlad, lid, e.pb, e.g, e.gr || [], e.dom);
      else if (e.tip === 'zahvat' && e.byl && e.vlad && e.byl !== e.vlad && !(P.svob.prisyaga && P.svob.prisyaga.vkl)) { let n = 0, pb = 0; const gr = new Map(); for (const w of S.voiny) if (!w.ubit && w.vlad === e.byl && w.izId === e.dom) { n++; const q = S.doma[w.cel >= 0 ? w.cel : w.v]; if (q && q.id !== e.dom) { if (q.vlad === e.byl) pb++; gr.set(q.id, (gr.get(q.id) || 0) + 1); } }
        if (n) sluchaj(t, n, e.vlad, lid, pb, 0, [...gr].map(([id, k]) => { const q = S.doma[id]; return [id, k, q.n, q.vlad, q.tip === 'hq' ? 1 : 0, bronya(S, P, q)]; }), e.dom); }
      if (e.tip === 'zahvat') zah.push([t, e.dom]); }
    if (S.t >= sled) { sled += 1; let a = 0, b = 0; for (const d of S.doma) { if (d.vlad === 1) a += d.n; else if (d.vlad === 2) b += d.n; } for (const w of S.voiny) { if (w.vlad === 1) a += w.usil || 1; else if (w.vlad === 2) b += w.usil || 1; } sily.push([+S.t.toFixed(1), Math.round(a), Math.round(b)]); }
    S.sob.length = 0; if (S.itog) break;
    tt -= 1 / 30; if (tt <= 0) { tt = rb(S, P); zalpy(); S.sob.length = 0; MK.kas(MJ, S); }
  }
  let mel = 0; for (let i = 0; i < zah.length; i++) { let k = 0; for (let j = i; j < zah.length && zah[j][0] - zah[i][0] <= 15; j++) if (zah[j][1] === zah[i][1]) k++; mel = Math.max(mel, k); }
  return { prs, rs, ok, vs, zl, por: [0, 0, 0], vHq: [0, 0, 0], mel, itog: S.itog, t: +S.t.toFixed(1), shr: 0, vol: { 1: [0, 0], 2: [0, 0] }, ots: { 1: 0, 2: 0 }, para: null, mestOk: null, kip: { 1: 0, 2: 0 }, ves: { 1: [0, 0], 2: [0, 0] }, sily };
}
const [cmd, rezhim, m0, m1, s0, s1, out] = process.argv.slice(2);
if (cmd === 'p') { const im = rezhim + (process.env.TAG ? '.' + process.env.TAG : ''); for (const blk of MESTA.slice(+m0, +m1)) for (let s = +s0; s < +s1; s++) { const r = partiya(blk, 9000 + s * 101, rezhim); appendFileSync(out, JSON.stringify({ kl: klyuch(blk), seed: 9000 + s * 101, rezhim: im, ...r }) + '\n'); } }
