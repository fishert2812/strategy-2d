// Копия zamer_zalp.mjs (АРИЗ) с одной правкой дебаггера: сила ветра как в игре — veter.sila × svob.veter_k (opyty.js:20), а не veter.sila.
// Замер «залп с нескольких планет» на полях из писем Романа (21.12, тред «Починить сбой прицелов при выборе»).
// Робот повторяет логику main.js → svTochka: первая планета жеста бьёт в точку пальца, каждая другая — в точку,
// где кончился путь искр первой (+ svob.vglub вглубь). Считаем пары (первая A, вторая B, цель X), где A попадает в X,
// а B по прямой X видит (без ветра B в центр X попадает). Расхождение — B прилетает не туда, куда A.
// Варианты: без ветра; ветер (neon.json → veter); ветер + «точка встречи» (B целит sim.js → pricel в планету, куда сел залп A).
// Запуск: node design/neon_svobodno/pricel_2112/zamer_zalp.mjs <папка писем> [сдвиг пальца, клетки]
// Письма: ветка logi, папка av4q9etw. Только партии «svobodno» в одиночку, поле — log.pole без рождённых позже планет.
import { readFileSync, readdirSync } from 'node:fs';
const B = new URL("../../../../proby/neon/svobodno/", import.meta.url);
const SIM = await import(new URL('sim.js', B)), { vybrat, primenit } = await import(new URL('opyty.js', B));
const RAW = JSON.parse(readFileSync(new URL('neon.json', B), 'utf8'));
const [papka, sdvigArg] = process.argv.slice(2), sdvig = +(sdvigArg || 0);
function cfg(pis, veter) { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; P.svob.shlang.vkl = false; P.svob.brosok.vkl = false;
  if (veter) P.veter = { ...structuredClone(RAW.veter), sila: RAW.veter.sila * (RAW.svob.veter_k || 1) }; else delete P.veter; if (pis.zakon === 'popkorn') P.popkorn = structuredClone(RAW.popkorn); return P; }
function pole(pis, P) { const S = SIM.novayaPartiya(P, 1, 0), tipy = {}; for (const d of S.doma) tipy[d.tip] = d;
  S.doma = pis.log.pole.filter(p => p.length < 8).map(p => ({ ...(tipy[p[3]] || S.doma[0]), id: p[0], x: p[1], y: p[2], tip: p[3], vlad: p[4], n: p[5], ochered: [], plan: null, vystT: null, zar: 0, kor: null }));
  S.t = 1; S.veter = 1; S.kamni = []; return S; }
// Копия main.js → svTochka (ветка «цель — пустая точка поля», без своей планеты-цели).
function svTochka(S, P, a, tk) { const L = SIM.luch(S, P, a, tk.x, tk.y, tk.cel), T = L.tochki; if (!T || T.length < 2) return tk; const e = T[T.length - 1], p = T[T.length - 2], l = Math.hypot(e.x - p.x, e.y - p.y) || 1, g = L.konec === 'dom' ? P.svob.vglub || 0.35 : 0; return { x: e.x + (e.x - p.x) / l * g, y: e.y + (e.y - p.y) / l * g, cel: tk.cel }; }
const kuda = (S, P, d, tq) => { const q = SIM.svoyaVPustote(S, P, d, tq) || tq; return SIM.luch(S, P, d, q.x, q.y, q.cel).dom; };
function zamer(pis, veter, vstrecha) { const P = cfg(pis, veter), S = pole(pis, P), P0 = cfg(pis, false), S0 = pole(pis, P0), moi = S.doma.filter(d => d.vlad === 1), celi = S.doma.filter(d => d.vlad !== 1); const r = { par: 0, razosh: 0, vPoputnuyu: 0 };
  for (const a of moi) for (const b of moi) if (a !== b) for (const c of celi) for (const s of sdvig ? [-1, 1] : [1]) {
    const L = Math.hypot(c.x - a.x, c.y - a.y) || 1, tk = { x: c.x + s * sdvig * -(c.y - a.y) / L, y: c.y + s * sdvig * (c.x - a.x) / L, cel: -1 }, da = kuda(S, P, a, tk);
    if (!sdvig && da !== c.id) continue; if (SIM.luch(S0, P0, b, c.x, c.y, -1).dom !== c.id) continue; // B не видит X — расхождение честное (заслон)
    r.par++; if (da === b.id) r.vPoputnuyu++;
    const tb = vstrecha && da >= 0 && S.doma[da].vlad !== 1 ? SIM.pricel(S, P, b, S.doma[da]) || svTochka(S, P, a, tk) : svTochka(S, P, a, tk);
    if (kuda(S, P, b, tb) !== da) r.razosh++; }
  return r; }
const itog = { bez_vetra: { par: 0, razosh: 0, vPoputnuyu: 0 }, veter: { par: 0, razosh: 0, vPoputnuyu: 0 }, veter_vstrecha: { par: 0, razosh: 0, vPoputnuyu: 0 } }; let pisem = 0;
for (const f of readdirSync(papka).filter(f => /^\d+\.json$/.test(f))) { let pis; try { pis = JSON.parse(readFileSync(papka + '/' + f, 'utf8')); } catch { continue; }
  if (pis.proba !== 'svobodno' || !pis.log || pis.log.meta.vdvoem) continue; pisem++;
  for (const [k, v, w] of [['bez_vetra', false, false], ['veter', true, false], ['veter_vstrecha', true, true]]) { const r = zamer(pis, v, w); for (const q in r) itog[k][q] += r[q]; } }
console.log(`Паспорт: заказано — поля из писем в «${papka}», сдвиг пальца ${sdvig} клетки. Получено — писем ${pisem}.`);
for (const [k, r] of Object.entries(itog)) console.log(`${k.padEnd(15)} пар ${String(r.par).padStart(5)}  разошлись ${String(r.razosh).padStart(5)}  = ${(100 * r.razosh / Math.max(1, r.par)).toFixed(1)} %  (залп первой сел в свою планету по пути: ${r.vPoputnuyu})`);
if (!pisem || !itog.bez_vetra.par) { console.log('ПРОВАЛ: ноль писем или ноль пар'); process.exit(1); }
