// Прогон уровней блоков роботами, как в игре: блок из 5 уровней + страж, подстройка «Мерка», законы и цели уровня.
// node proby/neon/progon_urovni.mjs [походов на робота] [avtor|sluchaj]  — avtor: авторские поля urovni.json (по умолчанию), sluchaj: прежнее случайное поле.
// NORMY=файл — записать по уровням долю побед, длину и норму третьей звезды (design/neon_urovni/normy.json, её берёт sobrat.py). Печатает по роботам: длину партии по уровням 1–5 и стража (середина и 10-я доля), долю побед, партий на блок; по каждому уровню — середину длины и долю побед.
import { readFileSync, writeFileSync } from 'node:fs';
import { novayaPartiya, shag, botHod, poslat } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import * as NT from './natyag.js';
import * as MK from './merka.js';
import * as BL from './blok.js';
import * as UR from './urovni.js';
import { sopernik, nastroit, sektor, rostSektora, chervoUzla, urokUzla, celUzla, hozyain, stol } from './lestnica.js';
import { celPolya } from './cel.js';
const J = f => JSON.parse(readFileSync(new URL('./' + f, import.meta.url)));
const RAW = J('neon.json'), NJ = J('natyag.json'), MJ = J('merka.json'), KON = process.env.KONSTR ?? ((RAW.opyty.find(o => o.k === 'konstr') || { vykl: 1 }).vykl ? '0' : '1'), UK = KON === '0' ? null : /[\\/.]/.test(KON) ? JSON.parse(readFileSync(KON)) : J('urovni_k.json'), UJ = UK ? UR.razvernut(UK, /^(myagkij|tugoj)$/.test(KON) ? KON : 'rovnyj') : J('urovni.json'); /* KONSTR=<путь> — другой файл конструктора (out/bez_prep.json: те же уровни без его Пушек) */ export { MJ, UJ }; // поля как в игре: при включённой галочке konstr — конструктора (ровный вариант). KONSTR=0 — заготовки urovni.json, KONSTR=myagkij|tugoj — другой вариант
if (process.env.ET && UJ) UR.nalozhitEt(UJ, J('urovni_et.json')); if (process.env.NV && UJ) UR.nalozhitEt(UJ, (process.env.NVF ? JSON.parse(readFileSync(process.env.NVF)) : J('urovni_et.json')).novichok); /* NV=1 — поля первых пяти минут; NVF=файл — свой файл полей для подгонки */ // ET=1 — поля пробы «поле растёт» (urovni_et.json)
if (process.env.RECEPT && MJ.trudnost_ur_r) MJ.trudnost_ur = MJ.trudnost_ur_r; // RECEPT=1 KONSTR=proby/neon/urovni_r.json — поля станка со своей таблицей трудности
if (process.env.ZMIN) MJ.zMin = +process.env.ZMIN; // проба: запас искр соперника не ниже ZMIN
if (process.env.RAVNO) { MJ.trudnost = {}; if (!process.env.KALIB) delete MJ.trudnost_ur; MJ.cel = MJ.cel.map(() => 0.5); MJ.celBoss = 0.5; delete MJ.lestnica; } // замер уровней: соперник одной силы на всех уровнях (izmerit_urovni.mjs)
if (process.env.BRONYA) RAW.doma.hq.bronya = +process.env.BRONYA; // проба: броня Ядра
const SER = +(process.argv[2] || 4), AVTOR = (process.argv[3] || 'avtor') === 'avtor';
export const ROBOTY = { novichok: [8, 0.4], medlennyj: [5, 0.15], srednij: [3, 0.15], bystryj: [1.5, 0.15], shturm: [2, 0.1, 1] };
// Штурмовик (как живой игрок, что «проходит блок за 20 секунд»): как только сумма половин его планет пробивает Ядро соперника — всё в Ядро.
function shturm(S, P) { const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); if (!hq) return false; const ya = hq; const moi = S.doma.filter(d => d.vlad === 1); if (!moi.length) return false;
  const L = Math.hypot(moi[0].x - ya.x, moi[0].y - ya.y) / P.voin.skorost, nado = (ya.n + (ya.vlad ? P.doma[ya.tip].rost * L : 0)) * (P.doma[ya.tip].bronya || 1) + 2;
  const est = moi.reduce((a, d) => a + Math.ceil(Math.floor(d.n) * P.posyl.dolya), 0); if (est < nado) return false; for (const d of moi) poslat(S, P, d.id, ya.id); return true; }
// Одна партия уровня blk (как novaya() в main.js). th — мера игрока, temp — его темп (с).
// Сборка партии до первого шага (её же берёт izmerit_start.mjs): числа уровня, рычаги «Мерки» r, поле S.
export function sobrat(blk, th, temp, seed, avtor = true, dir = null, v = null) { // v — вариант поля от Режиссёра (myagkij | rovnyj | tugoj)
  // robot — [пауза, ошибки, штурм] или функция (S, P) → пауза до следующего хода (роботы «пальцем», roboty.mjs); dir — { DZ, DJ }: «Дирижёр» ведёт партию
  const st = BL.stupen(blk), sop0 = sopernik(RAW.lestnica, RAW.soperniki.spisok, st), u = avtor ? UR.uroven(UJ, blk, v) : null;
  const zk = stol(RAW, { stol: 1, put: 1, lestnica: 1, sektora: 1 }, {}, sop0, {});
  const vkl = vybrat(RAW.opyty, process.env.NV ? { novichok: 'vkl' } : {}, zk); /* NV=1 — первые пять минут: поля блока 1 растут, дорога урока из Ферм */ const P = primenit(RAW, vkl); if (P.rezh) P.rezh.vkl = false;
  const sop = { ...sop0, boss: !!blk.boss }; const ur = nastroit(P, sop); sop.sek = sektor(P.sektora, st); rostSektora(P, sop.sek); chervoUzla(P, st);
  if (!(blk.boss || blk.uroven > 0)) urokUzla(P, st); if (zk && !P.urok) hozyain(P, zk);
  delete P.cel; if (!(blk.boss || blk.uroven < 4)) celUzla(P, P.sektora, st);
  const uu = blk.boss ? 'boss' : blk.uroven, b = MK.trudnost(MJ, st, blk.boss ? 'b' : uu === 0 ? 'u' : uu === 4 ? 'c' : 'p', UR.klyuch(blk)), x = MK.natyag(MJ, th, uu, b, blk.proigr, MK.blokNomer(blk)), r = MK.rychagi(MJ, NJ, x, temp);
  const zrk = dir && dir.DZ.zerkVkl && dir.DZ.zerkVkl(dir.DJ, dir.zerk) ? dir.zerk : null, zp = zrk ? 0 : r.zapas; /* «Зеркало»: форы на старте нет */ P.sop.start += zp; if (u) UR.vUroven(P, RAW, UJ, u, blk, zp); const S = novayaPartiya(P, seed, ur); celPolya(P, S); const nt = NT.nachalo(NJ, S, P, 0, true); nt.b = { dumaet_s: r.dumaet_s, oshibka: r.oshibka }; nt.mk = 1; if (dir) dir.DZ.nachalo(dir.DJ, MJ, nt, S, P, { th, x, temp, uroven: uu, proigr: blk.proigr, blok: MK.blokNomer(blk), zerk: zrk });
  return { S, P, nt, x, b, r, u };
}
export function partiya(blk, th, temp, robot, seed, avtor = true, dir = null, v = null) { // robot — [пауза, ошибки, штурм] или функция (S, P) → пауза до следующего хода (роботы «пальцем», roboty.mjs); dir — { DZ, DJ }: «Дирижёр» ведёт партию
  const { S, P, nt, x, b, u } = sobrat(blk, th, temp, seed, avtor, dir, v);
  let t = 2; const fn = typeof robot === 'function', [kazhd, osh, sh] = fn ? [] : robot; while (!S.itog && S.t < 300) { shag(S, P, 1 / 30); if (dir) dir.DZ.shag(dir.DJ, MJ, NJ, nt, S, P, 1 / 30); else NT.shag(NJ, nt, S, P, 1 / 30); if (dir && dir.sob) dir.sob(S, nt, P); if (process.env.SOB) for (const e of S.sob) if (["zahvat","kipit","zhadnost","konec","shchit"].includes(e.tip)) console.log(S.t.toFixed(1), e.tip, e.dom, "kto", e.vlad ?? e.kto, e.dom != null ? S.doma[e.dom].tip + "/" + Math.round(S.doma[e.dom].n) : ""); S.sob.length = 0; t -= 1 / 30; if (t <= 0 && fn) { t = robot(S, P); MK.kas(MJ, S); } else if (t <= 0) { t = kazhd; if (!((sh || S.t > 40) && shturm(S, P))) botHod(S, P, 1, osh, !!(P.cel && P.cel.tip === 'uspej')) || botHod(S, P, 1, osh); MK.kas(MJ, S); } }
  return { win: S.itog === 1, t: S.t, minDol: nt.minDol, maxDol: nt.maxDol, x, b, S, nt, imya: u && u.imya, norma: u && u.norma_s };
}
const REZH = !!process.env.REZH, RZ = await import('./rezhisser.js'), DIRp = process.env.DIR && (REZH || process.env.POHOD_DIR || process.env.ROBOT) ? { DZ: await import('./dirizher.js'), DJ: J('dirizher.json') } : null; // поход с «Дирижёром» — только в замере Режиссёра (REZH, ROBOT), прежние прогоны не меняются
export function pohod(robot, seedBase, avtor = true, maxPartij = 700) {
  let blk = { blok: 1, uroven: 0, proigr: 0, vBloke: 0, boss: 0 }, ms = MK.novoe(MJ), partij = 0; const zap = [], bloki = []; let p0 = 0;
  let ist = []; const G = { rezhisser: 1, konstr: 1 }, lyud = robot.length === 1 && typeof robot === 'function'; // REZH=1 — Режиссёр выбирает вариант по истории похода; DIR=1 — партию ведёт «Дирижёр», как в игре; robot от ROBOT=<имя> — фабрика из roboty.mjs → LYUDI
  while (!BL.konec(blk) && partij < maxPartij) { const sd = seedBase + partij * 7 + 3, v = REZH ? RZ.vybrat(RAW.rezhisser, blk, ist, 'pohod', G) : null, bv = REZH ? RZ.bVar(RAW.rezhisser, v) : 0, r = partiya(blk, ms.th, ms.temp, lyud ? robot(sd) : robot, sd, avtor, DIRp, v); partij++;
    zap.push({ kl: blk.boss ? 'B' + blk.boss + (blk.faza ? 'b' : '') : blk.blok + '.' + (blk.uroven + 1), ur: blk.boss ? 5 : blk.uroven, win: r.win, t: r.t, imya: r.imya, v: v || 'rovnyj', minDol: r.minDol, cel: MK.vLestnice(MJ.lestnica, blk.boss ? MJ.celBoss : MJ.cel[blk.uroven], MK.blokNomer(blk)) });
    if (REZH) ist = RZ.zapisat(RAW.rezhisser, ist, { k: UR.klyuch(blk), v, pob: r.win, minDol: r.minDol, t: r.t, norma: r.norma }, 'pohod', G);
    ms = DIRp ? DIRp.DZ.posle(DIRp.DJ, MJ, ms, { pobeda: r.win, minDol: r.minDol, maxDol: r.maxDol, x: r.x, b: r.b + bv, bVar: bv }, r.S, r.nt) : MK.posle(MJ, ms, { pobeda: r.win, minDol: r.minDol, maxDol: r.maxDol, x: r.x, b: r.b + bv }, r.S); const q = BL.posle(blk, r.win);
    if (q.chto === 'blok' || q.chto === 'boss') { bloki.push(partij - p0); p0 = partij; } blk = q.sost; }
  return { zap, partij, bloki, proshel: BL.konec(blk) };
}
const sred = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, kv = (a, q) => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.min(b.length - 1, Math.floor(q * b.length))] : 0; };
if (process.argv[1] && process.argv[1].endsWith('progon_urovni.mjs')) {
  console.log(`поля: ${AVTOR ? (UK ? 'конструктора (urovni_k.json' + (/[\\/.]/.test(KON) ? ': ' + KON : '') + ')' : 'авторские (urovni.json)') : 'случайные'}, походов на робота: ${SER}`);
  const vse = [];
  if (process.env.ROBOT) { const { LYUDI } = await import('./roboty.mjs'), rb = LYUDI[process.env.ROBOT]; if (!rb) { console.log('нет робота ' + process.env.ROBOT + '; есть: ' + Object.keys(LYUDI).join(' | ')); process.exit(1); } // замер Режиссёра (К4 П5–П6): один робот «пальцем», походы с «Дирижёром»
    const rs = []; for (let k = 0; k < SER; k++) rs.push(pohod(rb, 1000 * k + 11, AVTOR)); const z = rs.flatMap(r => r.zap), po = [0, 1, 2, 3, 4, 5].map(u => z.filter(q => q.ur === u)), dol = po.map(a => sred(a.map(q => +q.win))), cel = po.map(a => sred(a.map(q => q.cel))), pob = z.filter(q => q.win), gran = pob.filter(q => q.minDol <= RAW.rezhisser.gran).length / Math.max(1, pob.length), fin = z.filter(q => q.ur === 4);
    const poKl = {}; for (const q of z) { const a = poKl[q.kl] = poKl[q.kl] || { n: 0, w: 0, cel: q.cel, ur: q.ur }; a.n++; a.w += q.win; } const kl = Object.values(poKl).filter(a => a.ur < 5), otkl = sred(kl.map(a => Math.abs(a.w / a.n - a.cel))), finKl = kl.filter(a => a.ur === 4), finMax = Math.max(...finKl.map(a => a.w / a.n));
    console.log(`${process.env.ROBOT}, походов ${SER}, Режиссёр ${REZH ? 'включён' : 'выключен'}, «Дирижёр» ${DIRp ? 'ведёт' : 'нет'}: прошли ${rs.filter(r => r.proshel).length}/${rs.length}, партий на поход ${Math.round(sred(rs.map(r => r.partij)))}`);
    console.log(`доля побед уровней 1–5 / страж: ${dol.map(d => Math.round(d * 100)).join(' / ')} %; цель «Мерки»: ${cel.map(d => Math.round(d * 100)).join(' / ')} %`);
    console.log(`варианты: мягкий ${z.filter(q => q.v === 'myagkij').length}, ровный ${z.filter(q => q.v === 'rovnyj').length}, тугой ${z.filter(q => q.v === 'tugoj').length}`);
    console.log(`ПАСПОРТ замера Режиссёра: партий ${z.length}; среднее отклонение доли побед уровней 1–5 от цели ${(sred([0, 1, 2, 3, 4].map(u => Math.abs(dol[u] - cel[u]))) * 100).toFixed(1)} п. (по номеру уровня в блоке), ${(otkl * 100).toFixed(1)} п. (по каждому из ${kl.length} уровней); финалы блоков: в среднем ${Math.round(sred(fin.map(q => +q.win)) * 100)} %, самый лёгкий ${Math.round(finMax * 100)} %; побед на грани ${Math.round(gran * 100)} % от всех побед`); process.exit(0); }
  for (const [im, rb] of Object.entries(ROBOTY)) { const rs = []; for (let k = 0; k < SER; k++) rs.push(pohod(rb, 1000 * k + 11, AVTOR)); const z = rs.flatMap(r => r.zap); vse.push(...z.map(q => ({ ...q, rob: im })));
    const po = [0, 1, 2, 3, 4, 5].map(u => z.filter(q => q.ur === u)), bl = rs.flatMap(r => r.bloki);
    console.log(`${im}\tпрошли ${rs.filter(r => r.proshel).length}/${rs.length}\tпартий ${Math.round(sred(rs.map(r => r.partij)))}\tчасов ${(sred(rs.map(r => r.zap.reduce((a, q) => a + q.t, 0))) / 3600).toFixed(1)}\tпобед ур1–5/страж ${po.map(a => Math.round(sred(a.map(q => +q.win)) * 100)).join('/')} %\tдлина, с (середина) ${po.map(a => Math.round(kv(a.map(q => q.t), 0.5))).join('/')}\t10-я доля ${po.map(a => Math.round(kv(a.map(q => q.t), 0.1))).join('/')}\tкороче 25 с ${Math.round(sred(z.map(q => +(q.t < 25))) * 100)} %\tна блок партий ${sred(bl).toFixed(1)} (макс ${Math.max(...bl)})`); }
  if (process.env.NORMY) { // по уровням: доля побед всех роботов, середина длины, норма третьей звезды = середина побед среднего робота, вверх до 5 с
    const r = {}; for (const k of [...new Set(vse.map(q => q.kl))]) { const a = vse.filter(q => q.kl === k), s = a.filter(q => q.rob === 'srednij' && q.win).map(q => q.t);
      r[k] = { pobed: Math.round(sred(a.map(q => +q.win)) * 100), dlina: Math.round(kv(a.map(q => q.t), 0.5)), norma_s: Math.ceil((s.length ? kv(s, 0.5) : kv(a.map(q => q.t), 0.5)) / 5) * 5, partij: a.length }; }
    writeFileSync(process.env.NORMY, JSON.stringify(r)); }
  if (process.env.PO_UROVNYAM) { const kl = [...new Set(vse.map(q => q.kl))]; for (const k of kl) { const a = vse.filter(q => q.kl === k); console.log(`${k}\t${a[0].imya || ''}\tпартий ${a.length}\tпобед ${Math.round(sred(a.map(q => +q.win)) * 100)} %\tдлина ${Math.round(kv(a.map(q => q.t), 0.5))} с (${Math.round(kv(a.map(q => q.t), 0.1))}–${Math.round(kv(a.map(q => q.t), 0.9))})`); } }
}
