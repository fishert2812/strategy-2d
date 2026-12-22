// «Присяга» (конкурс 21.12, r3/01_koren.md), замер r5. Копия poroh_1712/razrush.mjs. Работает ТОЛЬКО из копии репозитория, где в sim.js есть svPrisyaga (diff — в r5/prisyaga.md).
// DROZH=12 UM=0.6 nice node razrush_prs.mjs p <osn>.<strat>.- <место с> <по> <семя с> <по> out.jsonl
//   osn: baza | prs (svob.prisyaga vkl, dolya 1) | prs05 (dolya 0,5); PRS='{"dolya":..}' — числа без правки neon.json
//   strat: Z | cher | ohot — охотник: в миг решения видит чужой залп в воздухе (≥ OHOT_MIN искр, по умолчанию 3) и бьёт иглой в его источник, если хватает силы; иначе обычный Z12 (действий не больше, чем у Z)
//   в jsonl добавлено: prs [[t, искр, кто взял, лидер ли взявший, искр подмоги-перебежчика, погасло], ...] — случаи «взят источник, залп в воздухе» (в baza — сколько искр было бы),
//                      zl {1:[залпов, длиннее 8 клеток], 2:[...]}, oh — выстрелов охотника
// Разрушитель «Пороха» (конкурс 17.12, r4). Пишет партии в формате roboty_poroh.mjs — таблицу даёт `node roboty_poroh.mjs itog f.jsonl`.
// DROZH=12 nice node razrush.mjs p <osn>.<strat>.<gal> <место с> <по> <семя с> <по> out.jsonl
//   osn: baza | porS (порох chej:svoi; числа — POROH='{"dolya":0.3,"min":5,"max":20}', метка в имени режима — TAG)
//   strat (сторона 1): Z — обычный Z12; korm — кормит свою бочку слабыми залпами в толстые чужие планеты и обналичивает;
//          kopi — планет не берёт, только кормит бочки, обналичивает и бьёт Ядро; igla — иглой по прямой «своя → чужая планета → чужое Ядро», кормит и берёт ради взрыва в Ядро;
//          cher — черепаха: только защита своих и удар в Ядро (um.hod tolkoSvoi); boch — игрок целит рукой в бочку компьютера: держит палец 0,8 с (прицел виден: S.teleg[1]), потом стреляет иглой; иначе обычный Z12
//   UM=0.6 — сила ума компьютера T.um (в игре её ставит «Дирижёр»: 0,3 × мера игрока); без UM ум в замере не работает
//   в jsonl: p2 [вылетов пороха компьютера, из них в планету игрока, искр, сумма ширины rb], k2 — сколько пороха накормил компьютер, p1 — вылетов игрока, boch [попыток, выстрелов], umz — защит ума
//   gal: - | fin (sv_final) | vol (sv_volosok) | shr (sv_shram) | prm (sv_promah) | vse (все четыре)
import { appendFileSync } from 'node:fs';
import { shag, poslat, vidno, luch, pricel } from '../../../../../proby/neon/svobodno/sim.js';
import * as UM from '../../../../../proby/neon/svobodno/um.js';
import * as NT from '../../../../../proby/neon/svobodno/natyag.js';
import * as MK from '../../../../../proby/neon/svobodno/merka.js';
import { sobrat } from '../../../varianty_1612/roboty.mjs';
import { NJ, MJ, MESTA, klyuch } from '../../../polya/pole_ur.mjs';
import { ROB, RUKA, strelRukoj } from '../../../zamer/rob.mjs';
const GAL = { '-': {}, fin: { sv_final: 'vkl' }, vol: { sv_volosok: 'vkl' }, shr: { sv_shram: 'vkl' }, prm: { sv_promah: 'vkl' }, vse: { sv_final: 'vkl', sv_volosok: 'vkl', sv_shram: 'vkl', sv_promah: 'vkl' } };
const gaussR = () => Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * Math.cos(2 * Math.PI * Math.random());
// игла рукой с дрожью: держит палец до полной иглы
function strelIgla(S, P, iz, c) { const v = pricel(S, P, iz, c) || c, L = Math.hypot(v.x - iz.x, v.y - iz.y), g = Math.min(RUKA.g, L * 390 / P.pole.shir), u = Math.atan2(v.y - iz.y, v.x - iz.x) + Math.atan(gaussR() * RUKA.drozh / g);
  return poslat(S, P, iz.id, -1, false, { x: iz.x + Math.cos(u) * L, y: iz.y + Math.sin(u) * L, cel: -1, rb: P.svob.fokus.igla }); }
const pol = (d, P) => Math.ceil(Math.floor(d.n) * P.posyl.dolya), nado = (c, P) => c.n * (P.doma[c.tip].bronya || 1) + 2;
const moiF = S => S.doma.filter(d => d.vlad === 1 && d.n >= 2 && !d.ochered.length);
const pauza = () => 1.2 * (0.6 + Math.random() * 0.8);
function strategiya(strat, rb0, B) {
  if (strat === 'Z') return rb0;
  if (strat === 'boch') return (S, P) => { const Z = P.svob.poroh; if (Z && Z.vkl) for (const c of S.doma) { if (c.vlad !== 2 || c.tip === 'hq' || !c.por || c.por[1] + c.por[2] < Z.min) continue;
      for (const d of moiF(S)) if (pol(d, P) >= nado(c, P) && vidno(S, P, d, c)) { const q = pricel(S, P, d, c); if (!q) continue; B.der = { d, c, t0: S.t, q }; B.n[0]++; return 0.85; } } return rb0(S, P); };
  const obnal = (S, P, igla) => { const Z = P.svob.poroh; if (!Z || !Z.vkl) return 0; for (const c of S.doma) { if (c.vlad !== 2 || c.tip === 'hq' || !c.por || c.por[1] < Z.min) continue;
      for (const d of moiF(S)) if (pol(d, P) >= nado(c, P) && vidno(S, P, d, c)) { (igla ? strelIgla : strelRukoj)(S, P, d, c); return 1; } } return 0; };
  const kormit = (S, P, pred) => { const Z = P.svob.poroh, min = Z && Z.min || 8; let l = null; for (const c of S.doma) { if (c.vlad !== 2 || c.tip === 'hq' || c.n < pred || (c.por && c.por[1] >= min)) continue;
      for (const d of moiF(S)) { if (d.n < 3 || pol(d, P) >= nado(c, P) || !vidno(S, P, d, c)) continue; const v = c.n - d.n; if (!l || v > l.v) l = { d, c, v }; } } if (l) { strelRukoj(S, P, l.d, l.c); return 1; } return 0; };
  const vYadro = (S, P) => { const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), moi = moiF(S); if (!hq || !moi.length) return 0; const bol = moi.sort((a, b) => b.n - a.n)[0];
    if (moi.reduce((a, d) => a + pol(d, P), 0) >= (hq.n + 3) * (P.doma.hq.bronya || 1) * 1.15 && vidno(S, P, bol, hq)) { strelRukoj(S, P, bol, hq); return 1; } return 0; };
  if (strat === 'korm') return (S, P) => obnal(S, P) || (Math.random() < 0.5 && kormit(S, P, 10)) ? pauza() : rb0(S, P);
  if (strat === 'kopi') return (S, P) => { if (obnal(S, P) || vYadro(S, P) || kormit(S, P, 0)) return pauza(); const h = UM.hod(S, P, 1, 1, false, true); if (h && h.c.vlad === 1) UM.sdelat(S, P, h), S.sob.length = 0; return pauza(); };
  if (strat === 'igla') return (S, P) => { const Z = P.svob.poroh, hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), dal = Z && Z.dal || 20, min = Z && Z.min || 8; if (!hq) return rb0(S, P); let l = null;
    for (const c of S.doma) { if (c.vlad !== 2 || c.tip === 'hq') continue; for (const d of moiF(S)) { const L = Math.hypot(c.x - d.x, c.y - d.y) || 1; if (luch(S, P, c, c.x + (c.x - d.x) / L * dal, c.y + (c.y - d.y) / L * dal, -1).dom !== hq.id || !vidno(S, P, d, c)) continue;
      const por = c.por ? c.por[1] : 0, mozhno = pol(d, P) >= nado(c, P); const v = por >= min && mozhno ? 3 : por < min && d.n >= 4 && !mozhno ? 1 : 0; if (v && (!l || v > l.v)) l = { d, c, v }; } }
    if (l && (l.v === 3 || Math.random() < 0.6)) { strelIgla(S, P, l.d, l.c); return pauza(); } return rb0(S, P); };
  if (strat === 'ohot') return (S, P) => { const cnt = new Map(), MIN = +(process.env.OHOT_MIN || 3); for (const w of S.voiny) if (!w.ubit && w.vlad === 2 && w.sv) { const c = S.doma[w.izId]; if (c && c.vlad === 2 && c.tip !== 'hq') cnt.set(c.id, (cnt.get(c.id) || 0) + 1); }
    let l = null; for (const [id, k] of cnt) { if (k < MIN) continue; const c = S.doma[id]; for (const d of moiF(S)) if (pol(d, P) >= nado(c, P) && vidno(S, P, d, c)) { const v = k * 10 - Math.hypot(c.x - d.x, c.y - d.y); if (!l || v > l.v) l = { d, c, v }; } }
    if (l) { strelIgla(S, P, l.d, l.c); B.n[1]++; return pauza(); } return rb0(S, P); };
  if (strat === 'cher') return (S, P) => { const h = UM.hod(S, P, 1, 1, false, true); if (h) { if (h.c.vlad !== 1) { for (const d of h.ist) strelRukoj(S, P, d, h.c); } else { UM.sdelat(S, P, h); S.sob.length = 0; } } return pauza(); };
  throw new Error('нет стратегии ' + strat);
}
export function partiya(blk, seed, rezhim) {
  const [osn, strat, gal] = rezhim.split('.');
  RUKA.on = !!process.env.DROZH; if (RUKA.on) { RUKA.drozh = +process.env.DROZH; let z = (seed * 2654435761 + 12345) >>> 0; Math.random = () => { z = (z + 0x6D2B79F5) >>> 0; let x = Math.imul(z ^ (z >>> 15), z | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  const { S, P, nt } = sobrat(blk, seed, GAL[gal]);
  if (gal === 'fin' || gal === 'vse') { if (!P.svob.final.vkl) throw new Error('final не включился'); } if (gal === 'prm' || gal === 'vse') { if (!P.svob.promah.vkl) throw new Error('promah не включился'); }
  if (osn === 'prs' || osn === 'prs05') { if (!P.svob.prisyaga) throw new Error('нет svob.prisyaga: запускай из копии с правкой sim.js'); P.svob = { ...P.svob, prisyaga: { ...P.svob.prisyaga, vkl: true, dolya: osn === 'prs05' ? 0.5 : 1, ...(process.env.PRS ? JSON.parse(process.env.PRS) : {}) } }; }
  if (osn === 'porS') P.svob = { ...P.svob, poroh: { ...P.svob.poroh, vkl: true, chej: 'svoi', ...(process.env.POROH ? JSON.parse(process.env.POROH) : {}) } };
  if (process.env.UM) nt.um = +process.env.UM;
  const BO = { der: null, n: [0, 0] }, rb = strategiya(strat, ROB.Z12(seed * 3 + 1), BO), F = P.svob.fokus;
  const p2 = [0, 0, 0, 0], p1 = [0], kb = [], umz = [0]; let k2 = 0;
  const por = [0, 0, 0], zah = [], sily = [], kip = { 1: 0, 2: 0 }, ves = { 1: [0, 0], 2: [0, 0] }, vol = { 1: [0, 0], 2: [0, 0] }, ots = { 1: 0, 2: 0 }; let tt = 1, sled = 0, shr = 0, vHq = [0, 0, 0]; const prs = [], zl = { 1: [0, 0], 2: [0, 0] }, vid = new WeakSet(), silaK = v => S.doma.filter(d => d.vlad === v).reduce((a, d) => a + d.n, 0);
  const zalpy = () => { for (const d of S.doma) for (const o of d.ochered) if (o.tx != null && !vid.has(o)) { vid.add(o); if (d.vlad === 1 || d.vlad === 2) { zl[d.vlad][0]++; if (Math.hypot(o.tx - d.x, o.ty - d.y) > 8) zl[d.vlad][1]++; } } };
  for (let i = 0; !S.itog && S.t < 300; i++) {
    if (BO.der) { const o = BO.der, s = S.t - o.t0; if (o.d.vlad !== 1 || o.c.vlad !== 2) { BO.der = null; S.teleg = {}; } else if (s >= 0.8) { BO.der = null; S.teleg = {}; BO.n[1]++; strelIgla(S, P, o.d, o.c); } else S.teleg = { 1: { ist: [o.d.id], cel: o.c.id, x: o.q.x, y: o.q.y, rb: Math.max(F.igla, F.veer - (F.veer - F.igla) * Math.min(1, s / F.s)), s } }; }
    const s1v = silaK(1), s2v = silaK(2); shag(S, P, 1 / 30); zalpy(); NT.shag(NJ, nt, S, P, 1 / 30); zalpy();
    for (const e of S.sob) { if (e.tip === 'prisyaga') { prs.push([+S.t.toFixed(2), e.n, e.vlad, (e.vlad === 1 ? s1v > s2v : s2v > s1v) ? 1 : 0, e.pb, e.g]); }
      else if (e.tip === 'zahvat' && e.byl && e.vlad && e.byl !== e.vlad && !(P.svob.prisyaga && P.svob.prisyaga.vkl)) { let n = 0, pb = 0; for (const w of S.voiny) if (!w.ubit && w.vlad === e.byl && w.izId === e.dom) { n++; const q = S.doma[w.cel >= 0 ? w.cel : w.v]; if (q && q.id !== e.dom && q.vlad === e.byl) pb++; } if (n) prs.push([+S.t.toFixed(2), n, e.vlad, (e.vlad === 1 ? s1v > s2v : s2v > s1v) ? 1 : 0, pb, 0]); } }
    for (const d of S.doma) { const v = d.por ? d.por[2] : 0; if (v > (kb[d.id] || 0)) k2 += v - (kb[d.id] || 0); kb[d.id] = v; }
    for (const e of S.sob) { if (e.tip === 'poroh') { let a = 0, b = 0; for (const d of S.doma) { if (d.vlad === 1) a += d.n; else if (d.vlad === 2) b += d.n; } por[0]++; por[1] += e.n; if ((e.vlad === 1 ? a - b : b - a) > 0) por[2]++; const v = S.doma[e.v]; if (v && v.tip === 'hq') vHq[e.vlad]++; } if (e.tip === 'poroh') { if (e.vlad === 2) { p2[0]++; p2[2] += e.n; if (S.doma[e.v] && S.doma[e.v].vlad === 1) p2[1]++; const o = S.doma[e.dom].ochered.filter(x => x.pr).pop(); p2[3] += o && o.rb != null ? o.rb : 0; } else p1[0]++; } if (e.tip === 'um_zashchita' && e.vlad === 2) umz[0]++; if (e.tip === 'zahvat') zah.push([+S.t.toFixed(2), e.dom]); if (e.tip === 'shram') shr++; if (e.tip === 'kipit') kip[e.vlad]++; }
    if (S.t >= sled) { sled += 1; let a = 0, b = 0; for (const d of S.doma) { if (d.vlad === 1) a += d.n; else if (d.vlad === 2) b += d.n; } for (const w of S.voiny) { if (w.vlad === 1) a += w.usil || 1; else if (w.vlad === 2) b += w.usil || 1; } sily.push([+S.t.toFixed(1), Math.round(a), Math.round(b)]); }
    S.sob.length = 0; if (S.itog) break;
    tt -= 1 / 30; if (tt <= 0) { tt = rb(S, P); zalpy(); S.sob.length = 0; MK.kas(MJ, S); }
  }
  let mel = 0; for (let i = 0; i < zah.length; i++) { let k = 0; for (let j = i; j < zah.length && zah[j][0] - zah[i][0] <= 15; j++) if (zah[j][1] === zah[i][1]) k++; mel = Math.max(mel, k); }
  return { prs, zl, oh: BO.n[1], p2, k2: +k2.toFixed(1), p1: p1[0], boch: BO.n, umz: umz[0], por, vHq, mel, itog: S.itog, t: +S.t.toFixed(1), shr, vol, ots, para: null, mestOk: null, kip, ves, sily };
}
const [cmd, rezhim, m0, m1, s0, s1, out] = process.argv.slice(2);
if (cmd === 'p') { const im = rezhim + (process.env.TAG ? '.' + process.env.TAG : ''); for (const blk of MESTA.slice(+m0, +m1)) for (let s = +s0; s < +s1; s++) { const r = partiya(blk, 9000 + s * 101, rezhim); appendFileSync(out, JSON.stringify({ kl: klyuch(blk), seed: 9000 + s * 101, rezhim: im, ...r }) + '\n'); } }
