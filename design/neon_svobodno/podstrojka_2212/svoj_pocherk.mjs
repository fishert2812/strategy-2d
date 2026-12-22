// Серии похода без браузера, робот со СВОИМ почерком («Зеркало» копирует его, а не Романа). Партия собрана как main.js → novaya()/kadrIgry()/«konec».
// Сверка с живой страницей — sverka_svoj_pocherk.mjs. Числа прогона — zamer_svoj_pocherk.md.
// env: POROG=0 — «Зеркало» включено всем (опыт «что было бы»); ZERK='{"do":1.6}' — другие числа zerk нового закона; KESH=<папка> — память после разгона.
//   node svoj_pocherk.mjs <закон: staryj|novyj> <место 3.1|6.1> <робот> <серия с> <серия по> <партий> <файл.jsonl>
// STAR=<папка svobodno прежней версии> (git archive HEAD~1). Серия: разгон RAZG партий с боя 2.1 по прежнему закону (почерк и мера копятся сами), потом место, точность 0,8.
import { readFileSync, appendFileSync, existsSync, writeFileSync } from 'node:fs'; import { pathToFileURL } from 'node:url';
export const NOV = new URL('../../../proby/neon/svobodno/', import.meta.url).href, STAR = pathToFileURL((process.env.STAR || '/tmp/pz/old/proby/neon/svobodno') + '/').href;
export async function igra(KOR, porog = null) { // porog — порог «Зеркала» вместо числа игры
  const m = f => import(KOR + f), J = f => JSON.parse(readFileSync(new URL(KOR + f)));
  const [SIM, OP, NT, MK, DZ, BL, UR, LS, CEL, PC, UM] = await Promise.all(['sim.js', 'opyty.js', 'natyag.js', 'merka.js', 'dirizher.js', 'blok.js', 'urovni.js', 'lestnica.js', 'cel.js', 'pocherk.js', 'um.js'].map(m));
  const D = J('neon.json'), NJ = J('natyag.json'), MJ = J('merka.json'), DJ = J('dirizher.json'), UJ = J('urovni.json'), NJm = { ...NJ, v_partii: { ...NJ.v_partii, sobran_k: 1 } };
  if (porog != null) DJ.zerk.uroven_ot = porog;
  if (process.env.ZERK) { const slit = (a, b) => { for (const k in b) if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) slit(a[k], b[k]); else a[k] = b[k]; }; if (DJ.zerk.zakon) slit(DJ.zerk, JSON.parse(process.env.ZERK)); } // проба других чисел: только у нового закона
  function novaya(T) { // T — «телефон»: { merka, pocherk, zerkalo, blok }
    const blk = T.blok, st = BL.stupen(blk), g = OP.galki(D.opyty, {}), sop = LS.sopernik(D.lestnica, D.soperniki.spisok, st), zk = LS.stol(D, g, {}, sop, {}) || null;
    let vkl = OP.vybrat(D.opyty, {}, zk); if (vkl.velk) vkl = { ...vkl, put: true, karta: true, lestnica: true, sektora: true }; if (vkl.nemoe) vkl.bezslov = true;
    const P = OP.primenit(D, vkl); sop.boss = !!blk.boss; const ur = LS.nastroit(P, sop); sop.sek = P.sektora && LS.sektor(P.sektora, st) || null; LS.rostSektora(P, sop.sek); LS.chervoUzla(P, st);
    if (!(blk.boss || blk.uroven > 0)) LS.urokUzla(P, st); if (zk && !P.urok) LS.hozyain(P, zk);
    delete P.cel; if (!(blk.boss || blk.uroven < BL.UROVNEJ - 1)) LS.celUzla(P, P.sektora, st);
    const ms = T.merka = T.merka || MK.novoe(MJ), u = blk.boss ? 'boss' : blk.uroven, b = MK.trudnost(MJ, st, blk.boss ? 'b' : u === 0 ? 'u' : u === BL.UROVNEJ - 1 ? 'c' : 'p', UR.klyuch(blk)), x = MK.natyag(MJ, ms.th, u, b, blk.proigr, MK.blokNomer(blk));
    const mk = { x, b, u, r: MK.rychagi(MJ, NJ, x, ms.temp) }, zs = T.zerkalo || { acc: DJ.zerk.acc0 }, z = T.pocherk ? { p: T.pocherk, acc: zs.ruch ?? zs.acc, ur: PC.uroven(T.pocherk, P.pocherk) } : null; mk.ur = z && z.ur;
    if (z && DZ.zerkVkl(DJ, z)) { mk.zerk = z; mk.r = { ...mk.r, zapas: 0 }; } P.sop.start += mk.r.zapas;
    UR.vUroven(P, D, UJ, UR.uroven(UJ, blk, 'rovnyj'), blk, mk.r.zapas); delete P.pristrel;
    const S = SIM.novayaPartiya(P, BL.semya(blk), ur); CEL.celPolya(P, S); if (P.rezh) P.rezh.vkl = false;
    const nt = NT.nachalo(NJm, S, P, 0, true); nt.b = { dumaet_s: mk.r.dumaet_s, oshibka: mk.r.oshibka }; nt.mk = 1;
    DZ.nachalo(DJ, MJ, nt, S, P, { th: ms.th, x: mk.x, temp: ms.temp, uroven: mk.u, proigr: blk.proigr, blok: MK.blokNomer(blk), zerk: mk.zerk });
    return { S, P, nt, mk, pcZ: PC.novyj(), blk };
  }
  function shag(q, dt) { SIM.shag(q.S, q.P, dt); PC.shag(q.pcZ, q.S, q.P); DZ.shag(DJ, MJ, NJm, q.nt, q.S, q.P, dt); }
  function konec(T, q) { const { S, nt, mk } = q, pob = S.itog === 1;
    T.merka = DZ.posle(DJ, MJ, T.merka, { pobeda: pob, minDol: nt.minDol, maxDol: nt.maxDol, x: mk.x, b: mk.b, bVar: 0 }, S, nt); if (nt.dz.zk) T.zerkalo = DZ.zerkPosle(DJ, T.zerkalo || { acc: DJ.zerk.acc0 }, pob);
    const p = PC.itog(q.pcZ, q.P.pocherk); if (p) T.pocherk = PC.nakopit(T.pocherk, p, q.P.pocherk); T.blok = BL.posle(q.blk, pob).sost; return p; }
  return { SIM, UM, PC, BL, UR, D, DJ, novaya, shag, konec };
}
const R0 = { razb: 0.15 };
export const ROBOTY = { silnyj: { ...R0, pauza: 1.8, ruki: 2 }, srednij: { ...R0, pauza: 2.2, ruki: 1 }, drozh40: { ...R0, pauza: 2.2, ruki: 1, drozh: 40 }, drozh90: { ...R0, pauza: 2.2, ruki: 1, drozh: 90 },
  silnyj_d: { ...R0, pauza: 1.6, ruki: 3, um: 0.8 }, srednij_d: { ...R0, pauza: 2.2, ruki: 3, um: 1 }, drozh40_d: { ...R0, pauza: 1.6, ruki: 3, um: 0.8, drozh: 40 }, drozh90_d: { ...R0, pauza: 1.6, ruki: 3, um: 0.8, drozh: 90 } };
// um — доля ходов с прогнозом (um.js → hod: защита, перелив, перехват), как umnyj() в ../zamer/rob.mjs; silnyj_d — его ROB.R «как Роман». _d — «думающий».
// Робот — слово в слово robotVStranice из brauzer.mjs. drozh (px): рука из ../ruka/ruka.mjs и ../zamer/rob.mjs — палец в 120 px от планеты (или на цели, если она ближе), ошибка угла atan(гаусс · drozh / g), 390 px на ширину поля.
export function robot(SIM, R, s0, UM) { let s = s0 >>> 0; const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; let sled = 1 + r();
  const gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  return (S, P) => { if (S.t <= 0 || S.itog) return 0; const hq2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); if (!hq2 || S.t < sled) return 0;
    const cel = iz => { const z = SIM.zalp(P, iz), dal = d => Math.hypot(d.x - iz.x, d.y - iz.y); if (SIM.vidno(S, P, iz, hq2) && z >= 0.5 * hq2.n * SIM.bronya(S, P, hq2)) return hq2;
      const vid = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq' && SIM.vidno(S, P, iz, d)).sort((a, c) => dal(a) - dal(c)); return vid.find(d => d.n * SIM.bronya(S, P, d) < z) || vid.slice().sort((a, c) => a.n - c.n)[0] || (SIM.vidno(S, P, iz, hq2) ? hq2 : null); };
    let n = 0; const pli = (iz, c) => { let tk = c && SIM.pricel(S, P, iz, c) || c; if (!c) return; tk = { x: tk.x + R.razb * (r() + r() + r() - 1.5), y: tk.y + R.razb * (r() + r() + r() - 1.5) };
      if (R.drozh) { const L = Math.hypot(tk.x - iz.x, tk.y - iz.y), a = Math.atan2(tk.y - iz.y, tk.x - iz.x) + Math.atan(gauss() * R.drozh / Math.min(120, L * 390 / P.pole.shir)); tk = { x: iz.x + Math.cos(a) * L, y: iz.y + Math.sin(a) * L }; }
      if (SIM.poslat(S, P, iz.id, -1, false, tk)) n++; };
    sled = S.t + R.pauza * (0.6 + 0.8 * r()); if (R.um && r() < R.um) { const h = UM.hod(S, P, 1, R.ruki); if (h) { for (const iz of h.ist) pli(iz, h.c); if (n) return n; } }
    for (const iz of S.doma.filter(d => d.vlad === 1 && d.n >= (d.tip === 'hq' ? 10 : 4)).sort((a, c) => c.n - a.n).slice(0, R.ruki)) pli(iz, cel(iz)); return n; }; }
export const sily = S => { const q = [0, 0, 0, 0]; for (const d of S.doma) if (d.vlad) { q[d.vlad - 1] += d.n; q[d.vlad + 1]++; } for (const w of S.voiny) if (w.vlad) q[w.vlad - 1]++; return q; };
export const mestoBloka = m => ({ blok: +m.split('.')[0], uroven: +m.split('.')[1] - 1, proigr: 0, vBloke: 0, boss: 0 }), TMAX = 300;
export function partiya(G, T, R, seed, dt = 1 / 30) { const q = G.novaya(T), { S, P } = q, rb = robot(G.SIM, R, seed, G.UM); let silT = 0, smenP = 0, lp = 0, smen = 0, lid = 0, hod = 0; const d0 = G.SIM.sila(S, 1) / (G.SIM.sila(S, 1) + G.SIM.sila(S, 2) || 1), zerk = !!q.mk.zerk, acc = zerk ? q.mk.zerk.acc : null, mesto = q.blk.boss ? 'с' + q.blk.boss + '/' + ((q.blk.faza || 0) + 1) : q.blk.blok + '.' + (q.blk.uroven + 1), ur = q.mk.ur;
  while (!S.itog && S.t < TMAX) { G.shag(q, dt); S.sob.length = 0; if (S.t >= silT || S.itog) { const z = sily(S); silT = S.t + 2; const l = Math.sign(z[2] - z[3]), d = z[0] / (z[0] + z[1] || 1), li = d >= 0.55 ? 1 : d <= 0.45 ? 2 : 0; if (l && lp && l !== lp) smenP++; if (l) lp = l; if (li && lid && li !== lid) smen++; if (li) lid = li; } hod += rb(S, P); }
  const po = G.konec(T, q); return { mesto, itog: S.itog || 0, t: +S.t.toFixed(1), zerk, acc, ur, smenP, smen, minDol: +q.nt.minDol.toFixed(3), maxDol: +q.nt.maxDol.toFixed(3), d0: +d0.toFixed(3), hod, accPosle: T.zerkalo ? T.zerkalo.acc : null, ust: T.zerkalo && T.zerkalo.ust || 0, urP: po ? G.PC.uroven(po, P.pocherk) : null }; }
if ((process.argv[1] || '').endsWith('svoj_pocherk.mjs')) { const [ZK, MESTO, ROB, A, B, N, OUT] = process.argv.slice(2), POR = process.env.POROG ? +process.env.POROG : null, Gs = await igra(STAR), G = await igra(ZK === 'staryj' ? STAR : NOV, POR), R = ROBOTY[ROB], RAZG = 10, KESH = process.env.KESH;
  for (let s = +A; s <= +B; s++) { let T = { merka: null, pocherk: null, zerkalo: null, blok: mestoBloka('2.1') }; const sem = n => s * 1000003 + n * 7919 + 3; // разгон одинаков для обоих законов
    const kf = KESH && `${KESH}/razg_${ROB}_${s}.json`; if (kf && existsSync(kf)) T = JSON.parse(readFileSync(kf)); else { for (let n = 1; n <= RAZG; n++) partiya(Gs, T, R, sem(n)); if (kf) writeFileSync(kf, JSON.stringify(T)); } const pch = { ...T.pocherk }, ur0 = T.pocherk ? Gs.PC.uroven(T.pocherk, Gs.D.pocherk) : null; T.zerkalo = null; T.blok = mestoBloka(MESTO);
    for (let n = 1; n <= +N; n++) { if (G.BL.konec(T.blok)) break; const v = partiya(G, T, R, sem(100 + n)); appendFileSync(OUT, JSON.stringify({ zk: ZK, m: MESTO, rob: ROB, por: POR ?? 33, s, n, ur0, ...(n === 1 ? { pch } : {}), ...v }) + '\n'); } } }
