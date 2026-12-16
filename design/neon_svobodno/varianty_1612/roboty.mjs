// Замер роботами трёх вариантов выстрела (svob.tetiva / shlang / brosok, галочки sv_tetiva, sv_shlang, sv_brosok) на полях похода.
// Партия собирается как sobrat() в ../polya/pole_ur.mjs, но с ручными галочками (там их не передать); робот Z12 из ../zamer/rob.mjs против соперника уровня (natyag + «Мерка»), как progon_sv.mjs.
// node roboty.mjs igra <набор: baza|tetiva|shlang|brosok> <робот: obych|chastyj|struya|zalp|nedolet> <с места> <по место> <семян на место> <out.jsonl>
// node roboty.mjs bench_shlang     — струя против залпа-перелива на чистом поле (сколько искр приходит за 1,5 с и за 10 с)
// node roboty.mjs bench_brosok     — перелив с точкой отпускания на 1 клетку мимо своей планеты: сколько искр в неё входит (поля похода, начало партии)
// node roboty.mjs svod z.jsonl     — таблица по записи
// Обёртки над роботом (сам робот струи и недолёта не умеет):
//  chastyj — «частый палец»: последний приказ робота (планета, точка, ширина) повторяется каждые 0,3 с, пока цель не стала своей или робот не дал новый приказ.
//  struya  — при угрозе своей планете (летящих и стоящих в очереди искр соперника к ней ≥ 0,7 её гарнизона с бронёй и ≥ 3) две ближние свои планеты с прямым путём 1,5 с льют в неё струю: приказ struya каждые 0,12 с, в перезарядке источника — через раз (как main.js svStruyaTik).
//  zalp    — то же окно угрозы, но вместо струи обычный перелив poslat(источник, планета) каждые 0,12 с (уходит, когда источник заряжен).
//  nedolet — новый приказ робота в чужую/ничью планету: точка сдвигается на 0,5 клетки к источнику (палец отпущен не доходя центра).
import { readFileSync, appendFileSync } from 'node:fs';
import { shag, poslat, gotova, luch, novayaPartiya, rPop } from '../../../proby/neon/svobodno/sim.js';
import { vybrat, primenit } from '../../../proby/neon/svobodno/opyty.js';
import * as NT from '../../../proby/neon/svobodno/natyag.js';
import * as MK from '../../../proby/neon/svobodno/merka.js';
import * as BL from '../../../proby/neon/svobodno/blok.js';
import * as UR from '../../../proby/neon/svobodno/urovni.js';
import { sopernik, nastroit, sektor, rostSektora, chervoUzla, urokUzla, celUzla, hozyain, stol } from '../../../proby/neon/svobodno/lestnica.js';
import { celPolya } from '../../../proby/neon/svobodno/cel.js';
import { J, RAW, NJ, MJ, MESTA, klyuch } from '../polya/pole_ur.mjs';
import { ROB } from '../zamer/rob.mjs';
const ND = +(process.env.ND || 0.5), UJ = J('urovni.json'), GAL = { baza: {}, tetiva: { sv_tetiva: 'vkl' }, shlang: { sv_shlang: 'vkl' }, brosok: { sv_brosok: 'vkl' } };
export function sobrat(blk, seed, ruch) { // = pole_ur.sobrat с ruch
  const st = BL.stupen(blk), sop0 = sopernik(RAW.lestnica, RAW.soperniki.spisok, st), u = UR.uroven(UJ, blk, null);
  const zk = stol(RAW, { stol: 1, put: 1, lestnica: 1, sektora: 1 }, {}, sop0, {});
  const P = primenit(RAW, vybrat(RAW.opyty, ruch, zk)); if (P.rezh) P.rezh.vkl = false;
  const sop = { ...sop0, boss: !!blk.boss }, ur = nastroit(P, sop); sop.sek = sektor(P.sektora, st); rostSektora(P, sop.sek); chervoUzla(P, st);
  if (!(blk.boss || blk.uroven > 0)) urokUzla(P, st); if (zk && !P.urok) hozyain(P, zk);
  delete P.cel; if (!(blk.boss || blk.uroven < 4)) celUzla(P, P.sektora, st);
  const ms = MK.novoe(MJ), uu = blk.boss ? 'boss' : blk.uroven, b = MK.trudnost(MJ, st, blk.boss ? 'b' : uu === 0 ? 'u' : uu === 4 ? 'c' : 'p', UR.klyuch(blk)), x = MK.natyag(MJ, ms.th, uu, b, blk.proigr, MK.blokNomer(blk)), r = MK.rychagi(MJ, NJ, x, ms.temp);
  P.sop.start += r.zapas; if (u) UR.vUroven(P, RAW, UJ, u, blk, r.zapas);
  const S = novayaPartiya(P, seed, ur); celPolya(P, S); const nt = NT.nachalo(NJ, S, P, 0, true); nt.b = { dumaet_s: r.dumaet_s, oshibka: r.oshibka }; nt.mk = 1;
  return { S, P, nt };
}
const svoi = S => S.doma.filter(d => d.vlad === 1);
// Новые приказы робота: записи очереди и планы, которых не было до его хода.
const VIDEL = new WeakSet(), metit = S => { for (const d of svoi(S)) { for (const o of d.ochered) VIDEL.add(o); if (d.plan) VIDEL.add(d.plan); } };
function novye(S, P) { const out = []; for (const d of svoi(S)) { for (const o of d.ochered) if (!VIDEL.has(o) && o.tx != null) out.push({ d, o, x: o.tx, y: o.ty, cel: o.cel, rb: o.rb, v: o.v }); if (d.plan && !VIDEL.has(d.plan)) { const q = d.plan; out.push({ d, q, x: q.x, y: q.y, cel: q.cel, rb: q.rb, v: luch(S, P, d, q.x, q.y, q.cel).dom }); } } return out; }
function ugroza(S, P) { const k = {}; for (const w of S.voiny) if (w.vlad === 2) { const c = w.cel >= 0 ? w.cel : w.v; if (c >= 0) k[c] = (k[c] || 0) + 1; } for (const d of S.doma) if (d.vlad === 2) for (const o of d.ochered) if (o.v >= 0) k[o.v] = (k[o.v] || 0) + o.ost;
  let best = null; for (const d of svoi(S)) { const n = k[d.id] || 0, z = d.n * (P.doma[d.tip].bronya || 1); if (n >= 3 && n >= 0.7 * z && (!best || n - z > best.m)) best = { d, m: n - z }; } return best && best.d; }
export function partiya(blk, seed, nabor, rezh) {
  const { S, P, nt } = sobrat(blk, seed, GAL[nabor]), rb = ROB.Z12(seed * 3 + 1), sch = { vyhod: 0, mimo: 0, kamen: 0, otskok: 0, portal: 0, podmoga: 0 };
  let t = 1, povT = 0, last = null, ep = null, epN = 0, epIskr = 0, epT = 0, nan = 0, epPod = 0, vek = 0; const okna = [], rod = new Map(); const st = { struya: 0, zalp: 0 };
  for (let i = 0; !S.itog && S.t < 300; i++) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); for (const e of S.sob) { if (e.vlad === 1 && e.tip in sch) sch[e.tip]++; if (e.vlad === 1 && e.tip === 'podmoga' && okna.some(o => o.id === e.dom && S.t <= o.do)) epPod++; } S.sob.length = 0; if (S.itog) break;
    if (i % 30 === 0) for (const w of S.voiny) { if (!Number.isFinite(w.x) || !Number.isFinite(w.y)) nan++; if (w.vlad === 1) { if (!rod.has(w.id)) rod.set(w.id, S.t); vek = Math.max(vek, S.t - rod.get(w.id)); } }
    t -= 1 / 30; if (t <= 0) { metit(S); t = rb(S, P); S.sob.length = 0; MK.kas(MJ, S);
      const nv = novye(S, P); if (nv.length) { const a = nv[nv.length - 1]; last = { iz: a.d.id, x: a.x, y: a.y, cel: a.cel, rb: a.rb, v: a.v }; povT = 0.3; }
      if (rezh === 'nedolet') for (const a of nv) { const c = a.v >= 0 ? S.doma[a.v] : null; if (!c || c.vlad === 1) continue; const L = Math.hypot(a.x - a.d.x, a.y - a.d.y); if (L < 1) continue; const k = (L - ND) / L, x = a.d.x + (a.x - a.d.x) * k, y = a.d.y + (a.y - a.d.y) * k; if (a.o) { a.o.tx = x; a.o.ty = y; } else { a.q.x = x; a.q.y = y; } } }
    if (rezh === 'chastyj' && last && (povT -= 1 / 30) <= 0) { povT = 0.3; const iz = S.doma[last.iz], c = last.v >= 0 ? S.doma[last.v] : null; if (iz.vlad === 1 && c && c.vlad !== 1) { poslat(S, P, iz.id, -1, false, { x: last.x, y: last.y, cel: last.cel, rb: last.rb }); S.sob.length = 0; } else last = null; }
    if ((rezh === 'struya' || rezh === 'zalp') && i % 4 === 0) { // 4 кадра = 0,133 с ≈ shag_s 0,12
      if (!ep) { const d = ugroza(S, P); if (d) { const ist = svoi(S).filter(s => s !== d && s.n >= 3 && luch(S, P, s, d.x, d.y, d.id).dom === d.id).sort((a, b) => Math.hypot(a.x - d.x, a.y - d.y) - Math.hypot(b.x - d.x, b.y - d.y)).slice(0, 2); if (ist.length) { ep = { d, ist, do: S.t + 1.5, k: 0 }; okna.push({ id: d.id, do: S.t + 3.5 }); epN++; epT += 1.5; } } }
      if (ep) { ep.k++; if (ep.d.vlad !== 1 || S.t > ep.do) ep = null; else for (const s of ep.ist) { if (s.vlad !== 1) continue;
        if (rezh === 'struya') { if (!gotova(S, P, s) && ep.k % 2) continue; const n = poslat(S, P, s.id, -1, false, { x: ep.d.x, y: ep.d.y, cel: ep.d.id, struya: true }); st.struya += n; epIskr += n; }
        else { const n = poslat(S, P, s.id, ep.d.id); st.zalp += n; epIskr += n; } S.sob.length = 0; } } } }
  return { win: S.itog === 1, t: +S.t.toFixed(1), poslano: S.poslano, ...sch, epN, epIskr, epPod, epT: +epT.toFixed(2), nan, vek: +vek.toFixed(1) };
}
// Струя против залпа-перелива: источник с гарнизоном n (своя планета (0, −3.4)), цель — своё Ядро (0, −5.6); окно T с. Сколько искр вошло в цель.
function benchShlang() { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, GAL.shlang, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; delete P.cep; delete P.kombo; delete P.veter;
  const POLE = { doma: [[0, -3.4, 'korzina', 3, 0, 0], [0, 2.4, 'korzina', 14, 0, 0]] }, out = [];
  for (const n of [5, 10, 20, 40]) for (const T of [1.5, 10]) { const r = {};
    for (const kak of ['struya', 'zalp']) { const S = novayaPartiya({ ...P, ur: POLE }, 1); S.botT = 1e9; S.kamni = []; S.portaly = []; S.zerkala = []; S.doma[2].x = 0; S.doma[2].vlad = 1; S.doma[2].n = n; let pod = 0, ush = 0;
      for (let i = 0; i < (T + 3) * 30; i++) { if (i < T * 30 && i % 4 === 0) { if (kak === 'struya') ush += poslat(S, P, 2, -1, false, { x: 0, y: -5.6, cel: 0, struya: true }); else ush += poslat(S, P, 2, 0); }
        shag(S, P, 1 / 30); for (const e of S.sob) if (e.tip === 'podmoga' && e.dom === 0) pod++; S.sob.length = 0; } r[kak] = { ush, pod }; }
    out.push(`n=${n}\tокно ${T} с\tструя ушло ${r.struya.ush}, вошло ${r.struya.pod} (${(r.struya.pod / T * 60).toFixed(0)}/мин)\tзалп ушло первым приказом ${r.zalp.ush}, вошло ${r.zalp.pod} (${(r.zalp.pod / T * 60).toFixed(0)}/мин)\tструя/залп ${(r.struya.pod / (r.zalp.pod || 1)).toFixed(2)}`); }
  return out; }
// Бросок: с начала партии каждого места — с каждой своей планеты в каждую другую свою с прямым путём; точка отпускания на 1 клетку вбок от её центра или на 1 клетку дальше.
function benchBrosok() { const out = [];
  for (const nab of ['baza', 'brosok']) for (const kuda of ['вбок', 'дальше']) { let ush = 0, pod = 0, mimo = 0, ost = 0, par = 0;
    for (const blk of MESTA) { const { S: S0, P } = sobrat(blk, 9000, GAL[nab]); const moi = svoi(S0);
      for (const a of moi) for (const c of moi) { if (a === c || a.n < 4) continue; if (luch(S0, P, a, c.x, c.y, c.id).dom !== c.id) continue;
        const { S } = sobrat(blk, 9000, GAL[nab]); S.botT = 1e9; const A = S.doma[a.id], C = S.doma[c.id], L = Math.hypot(C.x - A.x, C.y - A.y), ux = (C.x - A.x) / L, uy = (C.y - A.y) / L, x = kuda === 'вбок' ? C.x - uy : C.x + ux, y = kuda === 'вбок' ? C.y + ux : C.y + uy;
        const n = poslat(S, P, A.id, -1, false, { x, y, cel: -1 }); if (!n) continue; par++; ush += n;
        const moi = new Map(); // искры этого залпа (с A, вышли за первые 2 с); судьба — по месту, где искра пропала: у C — вошла в неё
        for (let i = 0; i < 12 * 30; i++) { shag(S, P, 1 / 30); S.sob.length = 0; const zhivy = new Set();
          for (const w of S.voiny) if (w.vlad === 1 && w.izId === A.id && (moi.has(w.id) || S.t < 2)) { moi.set(w.id, { x: w.x, y: w.y }); zhivy.add(w.id); }
          for (const [id, q] of moi) if (!zhivy.has(id)) { if (Math.hypot(q.x - C.x, q.y - C.y) < rPop(P, C) + 0.4) pod++; else mimo++; moi.delete(id); } }
        ost += moi.size; } }
    out.push(`${nab}\t${kuda}\tпар ${par}\tискр ${ush}\tвошло в свою ${pod} (${(pod / ush * 100).toFixed(1)} %)\tпропало не у неё ${mimo} (${(mimo / ush * 100).toFixed(1)} %)\tв полёте через 12 с ${ost}`); }
  return out; }
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; }, pc = (a, b) => (b ? (a / b * 100).toFixed(1) : '—') + ' %';
const [cmd, ...ar] = process.argv.slice(2);
if (cmd === 'igra') { const [nabor, rezh, ot, do_, ns, out] = ar; for (const blk of MESTA.slice(+ot, +do_)) for (let s = 0; s < +ns; s++) appendFileSync(out, JSON.stringify({ kl: klyuch(blk), seed: 9000 + s * 101, nabor, rezh: rezh + (rezh === 'nedolet' ? ND : ''), ...partiya(blk, 9000 + s * 101, nabor, rezh) }) + '\n'); }
if (cmd === 'bench_shlang') console.log(benchShlang().join('\n'));
if (cmd === 'bench_brosok') console.log(benchBrosok().join('\n'));
if (cmd === 'svod') { const z = readFileSync(ar[0], 'utf8').trim().split('\n').map(l => JSON.parse(l)), gr = {}; for (const q of z) (gr[q.nabor + ' / ' + q.rezh] = gr[q.nabor + ' / ' + q.rezh] || []).push(q);
  console.log('набор / робот\tпартий\tпобед\tмедиана, с\t>120 с\tпогибло зря (mimo+kamen)/vyhod\tзалпов/мин\tискр/мин\tэпизодов угрозы\tпослано в эпизодах/мин окна\tвошло в планету под угрозой/мин окна\tNaN\tстарейшая искра, с');
  for (const [k, a] of Object.entries(gr)) { const S = f => a.reduce((s, q) => s + q[f], 0), mins = S('t') / 60;
    console.log(`${k}\t${a.length}\t${pc(a.filter(q => q.win).length, a.length)}\t${med(a.map(q => q.t))}\t${pc(a.filter(q => q.t > 120).length, a.length)}\t${pc(S('mimo') + S('kamen'), S('vyhod'))}\t${(S('poslano') / mins).toFixed(1)}\t${(S('vyhod') / mins).toFixed(1)}\t${S('epN')}\t${S('epT') ? (S('epIskr') / S('epT') * 60).toFixed(0) : '—'}\t${S('epT') ? (S('epPod') / S('epT') * 60).toFixed(0) : '—'}\t${S('nan')}\t${Math.max(...a.map(q => q.vek))}`); } }
