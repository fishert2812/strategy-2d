// Прогон роботов для design/neon_opisanie_igry.md (разделы 2.5, 5, 6). Переменные: PATCH — цели секторов, SOP — причуды узлов, NJX=1 — шкала силы до −1,4. Ключ blok в варианте — размер блока по узлам (1/1/1/2/2/2, первый узел сектора 2, остальные 3).
// Модель для документа: кривая силы и варианты узла. node model.mjs <режим> ...
// Числа и выводы — design/neon_opisanie_igry.md, разделы 2.5 и 5.
import { readFileSync } from 'node:fs';
const R = new URL('../../proby/neon/', import.meta.url).href;
const { novayaPartiya, shag, botHod, sila } = await import(R + 'sim.js');
const { vybrat, primenit } = await import(R + 'opyty.js');
const NT = await import(R + 'natyag.js');
const L = await import(R + 'lestnica.js');
const RAW = JSON.parse(readFileSync(new URL('neon.json', R))), NJ = JSON.parse(readFileSync(new URL('natyag.json', R)));
if (process.env.PATCH) { const pt = JSON.parse(process.env.PATCH); for (const [i, o] of Object.entries(pt)) for (const [k, v] of Object.entries(o)) { if (v === null) delete RAW.sektora.spisok[i][k]; else RAW.sektora.spisok[i][k] = { ...(RAW.sektora.spisok[i][k] || {}), ...v }; } }
if (process.env.SOP) { for (const [i, o] of Object.entries(JSON.parse(process.env.SOP))) RAW.soperniki.spisok[+i - 1].p = o; }
if (process.env.NOSOBRAN) NJ.v_partii.sobran_k = 1;
if (process.env.NJX) { const S = NJ.umno.sila; S.s_min = -1.4; S.dumaet_s = [17, 15, 13, ...S.dumaet_s]; S.oshibka = [0.72, 0.68, 0.64, ...S.oshibka]; }
const NS = RAW.soperniki.spisok.length;
export const ROBOTY = { novichok: [8, 0.4], medlennyj: [5, 0.15], srednij: [3, 0.15], bystryj: [1.5, 0.15] };
// одна партия на узле st при силе s; zakony — включать погоду сектора
export function partiya(st, s, robot, seed, zakony = true, ds = 0, o = {}) {
  const sop0 = L.sopernik(RAW.lestnica, RAW.soperniki.spisok, st);
  let zk = null; if (zakony) { const sk = L.sektor(RAW.sektora, st); zk = sk && sk.zakon; }
  const P = primenit(RAW, vybrat(RAW.opyty, {}, zk)); if (P.rezh) P.rezh.vkl = false;
  const sop = { ...sop0 }; sop.boss = L.boss(P, st, NS) && o.boss !== false; const ur = L.nastroit(P, sop); if (o.start) P.sop.start += o.start; const sek = L.sektor(P.sektora, st); L.rostSektora(P, sek); L.chervoUzla(P, st); if (o.urok !== false) L.urokUzla(P, st); else delete P.urok; delete P.cel; if (o.cel !== false) L.celUzla(P, P.sektora, st); if (P.cel && P.cel.tip==='uspej' && o.uspN) P.cel.n = o.uspN(s + ds, st); if (P.cel && o.celSoft) { if (P.cel.tip==='uspej') { P.cel.n = Math.max(3, P.cel.n - o.celSoft); } }
  if (zk && !P.urok) L.hozyain(P, zk);
  const S = novayaPartiya(P, seed, ur), nt = NT.nachalo(NJ, S, P, s + ds, true); const p = sop.p || {}; if (p.dumaet_k) nt.b.dumaet_s *= p.dumaet_k; if (p.oshibka != null) nt.b.oshibka = p.oshibka; if (o.dumaet) nt.b.dumaet_s = o.dumaet;
  let t = 2; const [kazhd, osh] = robot; while (!S.itog && S.t < 300) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); S.sob.length = 0; t -= 1 / 30; if (t <= 0) { t = kazhd; botHod(S, P, 1, osh); } }
  return { win: S.itog === 1, t: S.t, minDol: nt.minDol, maxDol: nt.maxDol };
}
const mode = process.argv[2];
if (mode === 'krivaya') { // доля побед от силы s на типичных узлах
  const uzly = [2, 8, 14, 20, 26], N = +(process.argv[3] || 24);
  for (const [im, rb] of Object.entries(ROBOTY)) for (const s of [-0.8, -0.4, 0, 0.4, 0.8, 1.2, 1.6, 2.0]) {
    let w = 0, n = 0, t = 0, kr = 0; for (const st of uzly) for (let i = 0; i < N; i++) { const r = partiya(st, s, rb, 77 + i * 13 + st * 1000); n++; w += r.win; t += r.t; if (r.win && r.minDol <= 0.35) kr++; }
    console.log(`${im}\ts=${s}\tпобед ${Math.round(w / n * 100)}%\tпартия ${Math.round(t / n)} с\tна грани ${Math.round(kr / n * 100)}%`);
  }
}
if (mode === 'uzly') { // сила каждого узла при одной s: доля побед по узлам
  const s = +(process.argv[3] || 0.6), rb = ROBOTY[process.argv[4] || 'srednij'], N = +(process.argv[5] || 30);
  const out = []; for (let st = 1; st <= NS; st++) { let w = 0, t = 0; for (let i = 0; i < N; i++) { const r = partiya(st, s, rb, 5 + i * 31 + st * 977); w += r.win; t += r.t; } out.push(`${st}:${Math.round(w / N * 100)}%/${Math.round(t / N)}с`); }
  console.log(`s=${s} ${process.argv[4] || 'srednij'}: ` + out.join(' '));
}
// Поход: сейчас (узел = 1 победа, поражение — узел назад, ниже начала сектора не падаешь) или узел из R раундов.
// var: 'sejchas' | 'pila' (узел = R партий подряд, сила растёт ступенью на раунд, проиграл — раунд заново с той же ступени) 
export function pohod(robot, v0, seedBase, maxPartij = 400) { const RR = st => !v0.blok ? v0.R : st <= 3 ? 1 : st <= 6 ? 2 : (st - 1) % 6 === 0 ? 2 : 3; const LL = { 1: [0], 2: [-0.2, 0.2], 3: v0.lest }; let v = v0;
  let st = 1, nts = NT.novoe(NJ, true), lest = { stupen: 1, podryad: 0, shchit: false, rekord: 1 }, partij = 0, vremya = 0, raund = 0, kr = 0, pob = 0;
  const RA = []; let sb = v.start ?? -0.3, proigr = 0, proigrR = 0; const bUz = []; const poUzlam = [], nachUzla = { st: 1, p: 0, t: 0 }, sI = [];
  while (st <= NS && partij < maxPartij) { v = { ...v0, R: RR(st), lest: v0.blok ? LL[RR(st)] : v0.lest };
    const ds = v.R ? v.lest[Math.min(raund, v.lest.length - 1)] : 0;
    const base = v.uzel ? sb + (v.sekt || 0) * Math.floor((st - 1) / 6) + (v.sdvig || 0) * ((st - 1) % 6) - Math.min(v.myMax ?? 9, (v.myagche || 0) * proigr) : nts.s; const baseK = Math.max(v.floor ?? -0.8, base);
    const last = !v.R || raund === v.R - 1; const r = partiya(st, baseK, robot, seedBase + partij * 7 + 3, true, ds, { cel: v.celR3 ? last : true, boss: v.bossR3 ? last : true, celSoft: v.celSoft ? Math.floor(proigrR / v.celSoft) : 0, uspN: v.usp ? ((se, st) => st <= 12 ? Math.max(v.usp[0], Math.min(v.usp[1], Math.round(v.usp[2] + v.usp[3] * se))) : Math.max(4, Math.min(9, Math.round(v.usp[4] + v.usp[3] * 0.5 * se)))) : null }); if (!r.win && last) proigrR++;  partij++; vremya += r.t; pob += r.win; if (r.win && r.minDol <= 0.35) kr++; if (!r.win) proigr++; RA[raund] = RA[raund] || [0, 0]; RA[raund][0] += r.win; RA[raund][1]++;
    if (!v.uzel) nts = NT.posle(NJ, nts, r.win, r.minDol, { maxDol: r.maxDol, t: r.t, umno: true }); sI.push(Math.max(v.floor ?? -0.8, base) + ds);
    if (!v.R) { const q = L.posle({ ...RAW.lestnica, pol: true }, lest, r.win).sost; lest = q; if (lest.stupen !== st) { if (lest.stupen > st) poUzlam.push({ st, p: partij - nachUzla.p, t: vremya - nachUzla.t }); st = lest.stupen; nachUzla.p = partij; nachUzla.t = vremya; } }
    else { if (r.win) { raund++; if (raund >= v.R) { const pp = partij - nachUzla.p; poUzlam.push({ st, p: pp, t: vremya - nachUzla.t }); if (v.uzel) { sb += pp <= v.R ? (v.plus ?? v.uzel) : pp > v.R + (v.dop || 2) ? -Math.min(v.cap ?? 99, (v.minus ?? v.uzel) * (pp - v.R - (v.dop || 2))) : 0; sb = Math.max(v.floor ?? -0.8, Math.min(2, sb)); } proigr = 0; proigrR = 0; bUz.push(sb); st++; raund = 0; nachUzla.p = partij; nachUzla.t = vremya; } } else if (v.sbros) raund = 0; }
  }
  return { bUz, RA, doshel: st > NS ? 31 : st, partij, vremya, pob: pob / partij, kr: kr / partij, poUzlam, sI };
}
// Блок из 5 уровней (Роман 05.12 11:23): сектор = 3 блока + уровень босса. Уровень k блока i сектора q играет причуды узла:
// уровни 1–3 — узел 6(q−1)+2i−1, уровни 4–5 — узел 6(q−1)+2i; урок только на уровне 1, цель узла только на уровне 5; босс — узел 6q с +6 в Ядре.
// Сила уровня = база + razgon[k] − myagche × поражений в блоке (не больше myMax). База после блока: без поражений +plus; до dop поражений 0; дальше −minus за каждое (не больше cap).
export function pohod5(robot, v, seedBase, maxPartij = 600) {
  let sb = v.start ?? -0.3, partij = 0, vremya = 0, pob = 0, kr = 0; const RA = [], bloki = [], bossy = [];
  const igrat = (st, s, o) => { const r = partiya(st, Math.max(v.floor ?? -1.4, s), robot, seedBase + partij * 7 + 3, true, 0, o); partij++; vremya += r.t; pob += r.win; if (r.win && r.minDol <= 0.35) kr++; return r; };
  for (let q = 1; q <= 5; q++) {
    for (let i = 1; i <= 3; i++) { let proigr = 0, p0 = partij, t0 = vremya;
      for (let k = 0; k < 5 && partij < maxPartij; ) { const st = 6 * (q - 1) + 2 * i - (k < 3 ? 1 : 0); const ur = k === 0;
        const r = igrat(st, sb + 0.04 * (i - 1) * 2 + v.razgon[k] - Math.min(v.myMax, v.myagche * proigr), { boss: false, cel: k === 4, urok: ur, uspN: v.usp ? (se, st) => st <= 12 ? Math.max(6, Math.min(15, Math.round(11 + 6 * se))) : Math.max(4, Math.min(9, Math.round(6.5 + 3 * se))) : null, celSoft: k === 4 ? Math.floor(proigr / 2) : 0, start: v.zapas ? Math.max(0, v.zapas[k] - (v.zapasMyagche || 0) * proigr) : 0, dumaet: v.zerkalo ? robot[0] * Math.max(1.1, v.zerkalo[k] + 0.1 * Math.min(3, proigr) - (v.zk || 0) * sb) : 0 });
        RA[k] = RA[k] || [0, 0]; RA[k][0] += r.win; RA[k][1]++; if (r.win) k++; else proigr++; }
      bloki.push({ p: partij - p0, t: vremya - t0, proigr });
      sb += v.cel != null ? Math.max(-v.cap, Math.min(v.plus, v.shag * (v.cel - proigr))) : proigr === 0 ? v.plus : proigr <= v.dop ? 0 : -Math.min(v.cap, v.minus * (proigr - v.dop)); sb = Math.max(v.floor ?? -1.4, Math.min(2, sb)); }
    let pb = 0, p0 = partij; while (partij < maxPartij) { const r = igrat(6 * q, sb + v.boss - Math.min(v.myMax, v.myagche * pb), { boss: true, cel: false, urok: false }); if (r.win) break; pb++; }
    bossy.push(partij - p0); if (partij >= maxPartij) return { q, partij, vremya, pob: pob / partij, kr: kr / partij, RA, bloki, bossy, sb };
  }
  return { q: 6, partij, vremya, pob: pob / partij, kr: kr / partij, RA, bloki, bossy, sb };
}
if (mode === 'pohod5') {
  const v = JSON.parse(process.argv[3]), SER = +(process.argv[4] || 8);
  for (const [im, rb] of Object.entries(ROBOTY)) { const rs = []; for (let k = 0; k < SER; k++) rs.push(pohod5(rb, v, 1000 * k + 11));
    const sr = f => rs.reduce((a, r) => a + f(r), 0) / rs.length, bl = rs.flatMap(r => r.bloki), bs = rs.flatMap(r => r.bossy);
    const ra = [0, 1, 2, 3, 4].map(k => { const a = rs.reduce((x, r) => x + ((r.RA[k] || [0, 0])[0]), 0), b = rs.reduce((x, r) => x + ((r.RA[k] || [0, 0])[1]), 0); return b ? Math.round(a / b * 100) : '—'; });
    console.log(`${im}\tпрошли ${rs.filter(r => r.q === 6).length}/${rs.length}\tпартий ${Math.round(sr(r => r.partij))}\tчасов ${(sr(r => r.vremya) / 3600).toFixed(1)}\tпобед ${Math.round(sr(r => r.pob) * 100)}%\tна грани ${Math.round(sr(r => r.kr) * 100)}%\tпартий на блок ${(bl.reduce((a, b) => a + b.p, 0) / bl.length).toFixed(1)} (${(bl.reduce((a, b) => a + b.t, 0) / bl.length / 60).toFixed(1)} мин, макс ${Math.max(...bl.map(b => b.p))})\tуровни 1–5 ${ra.join('/')} %\tпопыток на босса ${(bs.reduce((a, b) => a + b, 0) / bs.length).toFixed(1)} (макс ${Math.max(...bs)})\tбаза в конце ${sr(r => r.sb).toFixed(2)}`); }
}
if (mode === 'pohod') {
  const v = JSON.parse(process.argv[3] || '{}'), SER = +(process.argv[4] || 6);
  for (const [im, rb] of Object.entries(ROBOTY)) { const rs = []; for (let k = 0; k < SER; k++) rs.push(pohod(rb, v, 1000 * k + 11));
    const sr = f => (rs.reduce((a, r) => a + f(r), 0) / rs.length);
    const uz = rs.flatMap(r => r.poUzlam), pz = uz.length ? uz.reduce((a, u) => a + u.p, 0) / uz.length : 0, tz = uz.length ? uz.reduce((a, u) => a + u.t, 0) / uz.length : 0;
    const sekt = [1, 2, 3, 4, 5].map(k => { const u = uz.filter(x => Math.ceil(x.st / 6) === k); return u.length ? (u.reduce((a, x) => a + x.p, 0) / u.length).toFixed(1) : '—'; });
    const mx = Math.max(...uz.map(u=>u.p)); const tail = uz.filter(u=>u.p>=10).map(u=>u.st); const bs=[6,12,18,24,30].map(i=>{const a=rs.filter(r=>r.bUz.length>=i).map(r=>r.bUz[i-1]);return a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2):'—'}).join('/'); const stuck={}; for (const r of rs) if (r.doshel<31) stuck[r.doshel]=(stuck[r.doshel]||0)+1;
    console.log(`${im}\tmax на узел ${mx}\tузлы>=10: ${[...new Set(tail)].join(',')}\tбаза после 6/12/18/24/30: ${bs}\tзастряли ${JSON.stringify(stuck)}`); console.log(`${im}\tдошли ${rs.map(r => r.doshel).join(',')}\tпартий ${Math.round(sr(r => r.partij))}\tчасов ${(sr(r => r.vremya) / 3600).toFixed(1)}\tпобед ${Math.round(sr(r => r.pob) * 100)}%\tна грани ${Math.round(sr(r => r.kr) * 100)}%\tпартий на узел ${pz.toFixed(1)} (${Math.round(tz / 60)} мин)\tпо секторам ${sekt.join('/')}\ts конец ${sr(r => r.sI[r.sI.length - 1]).toFixed(2)}\tраунды ${[0,1,2].map(i => { const a = rs.reduce((q, r) => q + ((r.RA[i] || [0, 0])[0]), 0), b = rs.reduce((q, r) => q + ((r.RA[i] || [0, 0])[1]), 0); return b ? Math.round(a / b * 100) + '%' : '—'; }).join('/')}\tмин на узел по секторам ${[1,2,3,4,5].map(k => { const u = uz.filter(x => Math.ceil(x.st / 6) === k); return u.length ? (u.reduce((a, x) => a + x.t, 0) / u.length / 60).toFixed(1) : '—'; }).join('/')}`);
  }
}
