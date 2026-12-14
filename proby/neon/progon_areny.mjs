// Замер арен игры вдвоём роботами (design/neon_vdvoem/areny_po_ariz.md). Двое роботов играют одну партию по sim.js, как два телефона.
// node proby/neon/progon_areny.mjs [партий на пару, 400] [--json файл] [--bez_niti — ещё строка: те же арены без правила «Нить»]
// Строки: «сейчас» (обычный «Вдвоём»: поле по случаю, без закона), «нить» (то же поле с правилом «Нить»), каждая арена и «арены» (все арены поровну).
// Мерила: рука — доля побед быстрого (ход раз в 0,6 с) над медленным (1,8 с), оба думают одинаково; ум — думающий медленный против торопливого быстрого;
// знание — робот, чей прогноз знает правило арены, против робота с прогнозом обычной игры; смены лидера; возврат — доля партий, где победитель падал ниже 40 % сил;
// длина и доля партий короче 25 с (в партиях Романа с Давидом 14.12 таких была треть: /mnt/project-files/neon/logi/vdvoem_1412/); ничьи по времени; сторона — доля побед нижнего при равных роботах (поле честное — около 50 %).
import { readFileSync, writeFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, rng } from './sim.js';
import { primenit } from './opyty.js';
import * as UM from './um.js';
import { palec } from './roboty.mjs';
import { sobrat } from './areny.js';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url)));
export function konfig(ar, nit = null) { const a = ar ? sobrat(RAW.areny, ar, RAW.onlajn.vkl) : { vkl: Object.fromEntries(RAW.onlajn.vkl.map(k => [k, true])), pole: null }; if (nit != null) a.vkl.nit = nit;
  const P = primenit(RAW, a.vkl); P.um = RAW.um; if (a.pole) P.ur = a.pole; return P; }
// робот: T — ход раз в T с; umno — доля ходов по прогнозу; ruk — планет за жест; slep — прогноз не знает правил арены (нить, закон)
const robot = (T, umno, ruk, slep) => seed => { const r = rng(seed + 5), p = palec(T, 0.03, 0.02, seed); let P0 = null, Pz = null;
  return (S, P) => { if (P0 !== P) { P0 = P; Pz = slep ? { ...P, nit: undefined, kom: undefined } : P; }
    if (r() < umno) { const h = UM.hod(S, Pz, 1, ruk); if (h) { let n = 0; for (const d of h.ist) n += poslat(S, P, d.id, h.c.id); if (n) return T * (0.6 + r() * 0.8); } } return p(S, P); }; };
export const ROB = { b06: robot(0.6, 0.8, 1), m18: robot(1.8, 0.8, 1), dum18: robot(1.8, 1, 1), tor06: robot(0.6, 0.3, 1), zn: robot(1.6, 0.8, 3), slep: robot(1.6, 0.8, 3, true), r12: robot(1.2, 0.8, 1) };
export const PARY = { ruka: ['b06', 'm18'], um: ['dum18', 'tor06'], znanie: ['zn', 'slep'], storona: ['r12', 'r12'] };
const svap = S => { for (const d of S.doma) if (d.vlad) d.vlad = 3 - d.vlad; for (const w of S.voiny) w.vlad = 3 - w.vlad; };
export function partiya(P, i, a, b) { const seed = 7000 + i, S = novayaPartiya(P, seed); S.botT = 1e12; const r = rng(seed * 7 + 3);
  const aNiz = i % 2 === 0, rb = { 1: ROB[aNiz ? a : b](seed * 3 + 1), 2: ROB[aNiz ? b : a](seed * 3 + 2) }, t = { 1: 0.4 + r(), 2: 0.4 + r() }, sA = aNiz ? 1 : 2, sB = 3 - sA;
  const dt = 1 / 30; let sek = 1, lid = 0, smen = 0, minA = 1, minB = 1, perehod = 0;
  while (!S.itog && S.t < 240) { shag(S, P, dt); for (const e of S.sob) if (e.tip === 'zahvat' && e.byl) perehod++; S.sob.length = 0; if (S.itog) break;
    for (const s of r() < 0.5 ? [1, 2] : [2, 1]) { t[s] -= dt; if (t[s] <= 0) { if (s === 2) svap(S); t[s] = rb[s](S, P); if (s === 2) svap(S); S.sob.length = 0; } }
    if (S.t >= sek) { sek++; const v = s => S.doma.reduce((x, d) => x + (d.vlad === s ? d.n : 0), 0) + S.voiny.reduce((x, w) => x + (w.vlad === s && !w.ubit), 0), va = v(sA), vb = v(sB), dol = va / (va + vb || 1);
      if (S.t > 8) { minA = Math.min(minA, dol); minB = Math.min(minB, 1 - dol); } const l = dol > 0.52 ? 1 : dol < 0.48 ? 2 : lid; if (l !== lid && lid) smen++; lid = l; } }
  return { pob: S.itog === sA ? 'a' : S.itog === sB ? 'b' : '', niz: S.itog === 1, t: S.t, smen, vozvrat: (S.itog === sA ? minA : S.itog === sB ? minB : 1) < 0.4, perehod }; }
export function zamer(P, n, pary = Object.keys(PARY)) { const o = {}, vse = [];
  for (const k of pary) { const [a, b] = PARY[k], ps = []; for (let i = 0; i < n; i++) ps.push(partiya(P, i, a, b)); vse.push(...ps); const est = ps.filter(p => p.pob); o[k] = k === 'storona' ? ps.filter(p => p.pob && p.niz).length / (est.length || 1) : est.filter(p => p.pob === 'a').length / (est.length || 1); }
  const sr = f => vse.reduce((s, p) => s + f(p), 0) / vse.length; return { ...o, smen: sr(p => p.smen), vozvrat: sr(p => +p.vozvrat), perehod: sr(p => p.perehod), dlina: sr(p => p.t), korotkih: sr(p => +(p.t < 25)), nichya: sr(p => +!p.pob) }; }
if ((process.argv[1] || '').endsWith('progon_areny.mjs')) { const n = +(process.argv[2] || 400), ji = process.argv.indexOf('--json'), itog = {};
  const pc = x => String(Math.round(x * 100)).padStart(3) + ' %', stroka = (im, z) => { itog[im] = z; console.log(im.padEnd(12), 'рука', pc(z.ruka), ' ум', pc(z.um), ' знание', pc(z.znanie), ' смен', z.smen.toFixed(2), ' возврат', pc(z.vozvrat), ' из рук в руки', z.perehod.toFixed(1).padStart(4), ' длина', z.dlina.toFixed(0).padStart(3), 'с  короче 25 с', pc(z.korotkih), ' ничьих', pc(z.nichya), ' сторона', pc(z.storona)); };
  console.log(`ПАСПОРТ: замер арен вдвоём — заказано ${n} партий на пару, пар ${Object.keys(PARY).length}, арен ${RAW.areny.spisok.length}`);
  stroka('сейчас', zamer(konfig(null), n)); stroka('нить', zamer(konfig(null, true), n));
  const ar = RAW.areny.spisok.map(a => [a.k, zamer(konfig(a), n)]); for (const [k, z] of ar) stroka(k, z);
  const sred = q => { const o = {}; for (const m of Object.keys(q[0])) o[m] = q.reduce((s, z) => s + z[m], 0) / q.length; return o; }; stroka('арены', sred(ar.map(q => q[1])));
  if (process.argv.includes('--bez_niti')) stroka('без нити', sred(RAW.areny.spisok.map(a => zamer(konfig(a, false), n))));
  if (ji > 0) writeFileSync(process.argv[ji + 1], JSON.stringify(itog, null, 1)); }
