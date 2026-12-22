// Замер «залп с нескольких планет» на полях из писем Романа (21.12, тред «Починить сбой прицелов при выборе»).
// Робот повторяет логику main.js → svTochka: первая планета жеста бьёт в точку пальца, каждая другая — в точку,
// где кончился путь искр первой (+ svob.vglub вглубь). Считаем пары (первая A, вторая B, цель X), где A попадает в X,
// а B по прямой X видит (без ветра B в центр X попадает). Расхождение — B прилетает не туда, куда A.
// Варианты: без ветра; ветер (neon.json → veter); ветер + «точка встречи» (B целит sim.js → pricel в планету, куда сел залп A).
// Запуск: node design/neon_svobodno/pricel_2112/zamer_zalp.mjs <папка писем> [сдвиг пальца, клетки]
// Письма: ветка logi, папка av4q9etw. Только партии «svobodno» в одиночку, поле — log.pole без рождённых позже планет.
import { readFileSync, readdirSync } from 'node:fs';
const B = new URL('../../../../proby/neon/svobodno/', import.meta.url);
const SIM = await import(new URL('sim.js', B)), { vybrat, primenit } = await import(new URL('opyty.js', B));
const RAW = JSON.parse(readFileSync(new URL('neon.json', B), 'utf8'));
const [papka, sdvigArg] = process.argv.slice(2), sdvig = +(sdvigArg || 0);
function cfg(pis, veter) { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; P.svob.shlang.vkl = false; P.svob.brosok.vkl = false;
  if (veter) { P.veter = structuredClone(RAW.veter); P.veter.sila *= P.svob.veter_k ?? 1; } /* сила как в игре: opyty.js умножает на svob.veter_k */ else delete P.veter; if (pis.zakon === 'popkorn') P.popkorn = structuredClone(RAW.popkorn); return P; }
function pole(pis, P) { const S = SIM.novayaPartiya(P, 1, 0), tipy = {}; for (const d of S.doma) tipy[d.tip] = d;
  S.doma = pis.log.pole.filter(p => p.length < 8).map(p => ({ ...(tipy[p[3]] || S.doma[0]), id: p[0], x: p[1], y: p[2], tip: p[3], vlad: p[4], n: p[5], ochered: [], plan: null, vystT: null, zar: 0, kor: null }));
  S.t = 1; S.veter = 1; S.kamni = []; return S; }
// Копия main.js → svTochka (ветка «цель — пустая точка поля», без своей планеты-цели).
function svTochka(S, P, a, tk) { const L = SIM.luch(S, P, a, tk.x, tk.y, tk.cel), T = L.tochki; if (!T || T.length < 2) return tk; const e = T[T.length - 1], p = T[T.length - 2], l = Math.hypot(e.x - p.x, e.y - p.y) || 1, g = L.konec === 'dom' ? P.svob.vglub || 0.35 : 0; return { x: e.x + (e.x - p.x) / l * g, y: e.y + (e.y - p.y) / l * g, cel: tk.cel }; }
function punkt6(S, P, a, b, tk) { const q = SIM.svoyaVPustote(S, P, a, tk) || tk, L = SIM.luch(S, P, a, q.x, q.y, q.cel), T = L.tochki, e0 = T[T.length - 1], p0 = T[T.length - 2] || e0, l = Math.hypot(e0.x - p0.x, e0.y - p0.y) || 1, g = L.konec === 'dom' ? P.svob.vglub || 0.35 : 0, e = { x: e0.x + (e0.x - p0.x) / l * g, y: e0.y + (e0.y - p0.y) / l * g }, vet = P.veter ? P.veter.sila * (S.veter || 1) : 0; let x = e.x;
  for (let i = 0; i < 2; i++) { const Lb = SIM.luch(S, P, b, x, e.y, q.cel); x = e.x - vet * Lb.t; } return { x, y: e.y, cel: q.cel }; }
const kuda = (S, P, d, tq) => { const q = SIM.svoyaVPustote(S, P, d, tq) || tq; return SIM.luch(S, P, d, q.x, q.y, q.cel).dom; };
function zamer(pis, veter, vstrecha, p6) { const P = cfg(pis, veter), S = pole(pis, P), P0 = cfg(pis, false), S0 = pole(pis, P0), moi = S.doma.filter(d => d.vlad === 1), celi = S.doma.filter(d => d.vlad !== 1); const r = { AmimoVse: 0, par: 0, razosh: 0, vPoputnuyu: 0, vse: 0, vseRaz: 0, nul: 0, nulVid: 0, Amimo: 0, Asvoya: 0, Achuzh: 0, Bmimo: 0, AmimoBvX: 0, AmimoBsvoya: 0, AmimoVse: 0 };
  for (const a of moi) for (const b of moi) if (a !== b) for (const c of celi) for (const s of sdvig ? [-1, 1] : [1]) {
    const L = Math.hypot(c.x - a.x, c.y - a.y) || 1, tk = { x: c.x + s * sdvig * -(c.y - a.y) / L, y: c.y + s * sdvig * (c.x - a.x) / L, cel: -1 }, da = kuda(S, P, a, tk);
    if (!sdvig && da !== c.id) continue; const vidit = SIM.luch(S0, P0, b, c.x, c.y, -1).dom === c.id; // B не видит X — расхождение честное (заслон)
    r.vse++; if (vidit) { r.par++; if (da < 0) r.AmimoVse++; if (da === b.id) r.vPoputnuyu++; }
    if (vstrecha && da === b.id) continue; // правило К1: первая села в саму B — B не стреляет, раскола нет
    let tb = vstrecha && da >= 0 ? SIM.pricel(S, P, b, S.doma[da]) : null; if (vstrecha && da >= 0 && !tb) { r.nul++; if (vidit) r.nulVid = (r.nulVid||0)+1; } // К1: и своя C — тоже через pricel
    const VAR = process.env.VAR || '';
    if (!tb && da < 0 && VAR === 'par') tb = { x: b.x + (tk.x - a.x), y: b.y + (tk.y - a.y), cel: -1 };
    else if (!tb && da < 0 && VAR === 'palec') tb = { x: tk.x, y: tk.y, cel: -1 };
    else if (!tb && da < 0 && VAR === 'palec_v') { const vet = P.veter ? P.veter.sila * (S.veter || 1) : 0; let x = tk.x; for (let i = 0; i < 2; i++) { const Lb = SIM.luch(S, P, b, x, tk.y, -1); x = tk.x - vet * Lb.t + (SIM.luch(S, P, a, tk.x, tk.y, -1).t) * vet; } tb = { x, y: tk.y, cel: -1 }; }
    if (!tb && p6) tb = punkt6(S, P, a, b, tk); else if (!tb) tb = svTochka(S, P, a, tk); // задание Fable, шаг 1, п. 6: конец пути первой со сдвигом на ветер этой планеты
    { const db = kuda(S, P, b, tb); if (db !== da) { r.vseRaz++; if (vidit) { r.razosh++; if (da < 0 && db === c.id) r.AmimoBvX++; if (da < 0 && db >= 0 && S.doma[db].vlad === 1) r.AmimoBsvoya++; const k = da < 0 ? 'Amimo' : (S.doma[da].vlad === 1 ? 'Asvoya' : 'Achuzh'); r[k] = (r[k]||0)+1; if (db < 0) r.Bmimo = (r.Bmimo||0)+1; } } } }
  return r; }
const itog = { bez_vetra_vstr: { par: 0, razosh: 0, vPoputnuyu: 0, vse: 0, vseRaz: 0, nul: 0, nulVid: 0, Amimo: 0, Asvoya: 0, Achuzh: 0, Bmimo: 0, AmimoBvX: 0, AmimoBsvoya: 0, AmimoVse: 0 }, bez_vetra: { par: 0, razosh: 0, vPoputnuyu: 0, vse: 0, vseRaz: 0, nul: 0, nulVid: 0, Amimo: 0, Asvoya: 0, Achuzh: 0, Bmimo: 0, AmimoBvX: 0, AmimoBsvoya: 0, AmimoVse: 0 }, veter: { par: 0, razosh: 0, vPoputnuyu: 0, vse: 0, vseRaz: 0, nul: 0, nulVid: 0, Amimo: 0, Asvoya: 0, Achuzh: 0, Bmimo: 0, AmimoBvX: 0, AmimoBsvoya: 0, AmimoVse: 0 }, veter_vstrecha: { par: 0, razosh: 0, vPoputnuyu: 0, vse: 0, vseRaz: 0, nul: 0, nulVid: 0, Amimo: 0, Asvoya: 0, Achuzh: 0, Bmimo: 0, AmimoBvX: 0, AmimoBsvoya: 0, AmimoVse: 0 }, vstrecha_p6: { par: 0, razosh: 0, vPoputnuyu: 0, vse: 0, vseRaz: 0, nul: 0, nulVid: 0, Amimo: 0, Asvoya: 0, Achuzh: 0, Bmimo: 0, AmimoBvX: 0, AmimoBsvoya: 0, AmimoVse: 0 } }; let pisem = 0;
for (const f of readdirSync(papka).filter(f => /^\d+\.json$/.test(f))) { let pis; try { pis = JSON.parse(readFileSync(papka + '/' + f, 'utf8')); } catch { continue; }
  if (pis.proba !== 'svobodno' || !pis.log || pis.log.meta.vdvoem) continue; pisem++;
  for (const [k, v, w, p6] of [['bez_vetra', false, false], ['veter', true, false], ['veter_vstrecha', true, true, false], ['vstrecha_p6', true, true, true], ['bez_vetra_vstr', false, true, false]]) { const r = zamer(pis, v, w, p6); for (const q in r) itog[k][q] += r[q]; } }
console.log(`Паспорт: заказано — поля из писем в «${papka}», сдвиг пальца ${sdvig} клетки. Получено — писем ${pisem}.`);
for (const [k, r] of Object.entries(itog)) console.log(`${k.padEnd(15)} пар ${String(r.par).padStart(5)}  разошлись ${String(r.razosh).padStart(5)}  = ${(100 * r.razosh / Math.max(1, r.par)).toFixed(1)} %  (залп первой сел в свою планету по пути: ${r.vPoputnuyu}); все пары, и без прямой видимости: ${r.vseRaz} из ${r.vse} = ${(100 * r.vseRaz / Math.max(1, r.vse)).toFixed(1)} %; A мимо: ${r.Amimo||0}, A в свою: ${r.Asvoya||0}, A в чужую: ${r.Achuzh||0}, B мимо: ${r.Bmimo||0}, A мимо и B в X: ${r.AmimoBvX}, A мимо и B в свою: ${r.AmimoBsvoya}, пар с A мимо: ${r.AmimoVse}; null: ${r.nul}, из них где B видит X: ${r.nulVid||0}`);
if (!pisem || !itog.bez_vetra.par) { console.log('ПРОВАЛ: ноль писем или ноль пар'); process.exit(1); }
