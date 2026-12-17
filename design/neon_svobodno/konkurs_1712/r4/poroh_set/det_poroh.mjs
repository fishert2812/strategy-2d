// «Порох» (svob.poroh) детерминирован? (конкурс 17.12, r4). Без браузера: node det_poroh.mjs [партий=40]
// A — партия с ботами обеих сторон (ходы пишутся списком), B — тот же список ходов заново: полное состояние (JSON без r/sob) на каждом такте.
// BAZA=1 — то же без правила (сравнить расхождения снимка JSON).
// K — в середине партии клон как в onlajn.js (structuredClone, ГСЧ по S.rs) и снимок как в «sost» (JSON), счёт до конца: совпадает с A.
// G — гость: ходы стороны 2 приходят с опозданием ZAD тактов, каждый такт откат к точно известному Kc и догон (как onlajn.js); Kc на каждом такте = A.
import { createHash } from 'node:crypto';
import { shag, poslat } from '../../../../../proby/neon/svobodno/sim.js';
import { sobrat } from '../../../varianty_1612/roboty.mjs';
import { MESTA } from '../../../polya/pole_ur.mjs';
const N = +(process.argv[2] || 40), DT = 0.0333333, ZAD = 7, MAXT = 2400;
const rng = S => { S.r = () => { let a = S.rs = (S.rs + 0x6D2B79F5) >>> 0, t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return S; }; // = onlajn.js
const klon = S => { const { r, sob, ...o } = S; const k = structuredClone(o); k.sob = []; return rng(k); };           // = onlajn.js klon
const snimok = S => { const J = rng(JSON.parse(JSON.stringify(S, (k, v) => k === 'sob' ? [] : v instanceof Map ? [...v] : v))); if (J.teplo) J.teplo = new Map(J.teplo); return J; }; // = onlajn.js snimok + rng(m.s); тепло (Map) — как sohran.js, вдвоём его нет
const hesh = S => createHash('md5').update(JSON.stringify(S, (k, v) => k === 'sob' ? undefined : Object.is(v, -0) ? '-0' : v instanceof Map ? [...v] : v)) /* функция S.r в JSON не идёт сама; вложенные r (радиус камня) остаются */.digest('hex').slice(0, 12);
const otp = S => S.doma.map(d => d.vlad + ':' + Math.floor(d.n)).join(' ');
function nachalo(blk, seed) { const { S, P } = sobrat(blk, seed, process.env.BAZA ? {} : { sv_poroh: 'vkl' }); if (!process.env.BAZA && (!P.svob.poroh || !P.svob.poroh.vkl)) throw new Error('галочка sv_poroh не включила svob.poroh'); S.botT = 1e12; S.rs = seed >>> 0; rng(S); S.sob = []; return { S, P }; }
// бот без случая: бьёт в самую слабую ближнюю чужую планету с двух ближних своих; веер то иглой, то широкий (номер хода)
function bot(S, P, kto, t, hodi) { const moi = S.doma.filter(d => d.vlad === kto && d.n >= 4 && !d.ochered.length); if (!moi.length) return;
  const cely = S.doma.filter(d => d.vlad !== kto).map(c => ({ c, L: Math.min(...moi.map(m => Math.hypot(m.x - c.x, m.y - c.y))) })).sort((p, q) => p.c.n + p.L * 2 - (q.c.n + q.L * 2) || p.c.id - q.c.id);
  for (const { c } of cely.slice(0, 2)) { const src = moi.slice().sort((p, q) => Math.hypot(p.x - c.x, p.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y) || p.id - q.id).slice(0, kto === 1 ? 3 : 2); if (!src.length) continue;
    for (const d of src) hodi.push([t, kto, d.id, { x: c.x, y: c.y, cel: -1, rb: (t + d.id) % 3 ? 0.03 : 0.3 }]); return; } }
const hody = (S, P, sp, t) => { for (const [T, , iz, tochka] of sp) if (T === t) poslat(S, P, iz, -1, false, { ...tochka }); };
const shg = (S, P) => { shag(S, P, DT); const n = S.sob.filter(e => e.tip === 'poroh').length; S.sob.length = 0; return n; };
let vsego = { partij: 0, takt: 0, porohA: 0, raznB: 0, raznK: 0, raznJ: 0, raznG: 0, raznKotp: 0, raznJotp: 0, sKoprom: 0, otpLovit: 0 };
for (let i = 0; i < N; i++) { const blk = MESTA[(i * 7) % MESTA.length], seed = 9100 + i * 37;
  // A: боты, ходы в список
  let { S, P } = nachalo(blk, seed); const sp = [], hA = [], otA = []; let por = 0;
  for (let t = 1; t <= MAXT && !S.itog; t++) { if (t % 15 === 0) bot(S, P, 1, t, sp); if (t % 27 === 0) bot(S, P, 2, t, sp); hody(S, P, sp, t); por += shg(S, P); hA[t] = hesh(S); otA[t] = otp(S); if (!vsego.sKoprom && S.doma.some(d => d.por && d.por.some(x => x > 0))) vsego.sKoprom = 1; }
  const T = hA.length - 1; vsego.partij++; vsego.takt += T; vsego.porohA += por;
  // B: заново по списку
  ({ S, P } = nachalo(blk, seed)); let mid = null; for (let t = 1; t <= T; t++) { hody(S, P, sp, t); shg(S, P); if (hesh(S) !== hA[t]) { vsego.raznB++; break; } if (t === Math.floor(T / 2)) mid = { t, K: klon(S), J: snimok(S) }; }
  // K, J: клон и снимок в середине, дальше до конца
  for (const [k, X] of [['raznK', mid.K], ['raznJ', mid.J]]) { let h = false; for (let t = mid.t + 1; t <= T; t++) { hody(X, P, sp, t); shg(X, P); if (!h && hesh(X) !== hA[t]) { vsego[k]++; h = true; } if (otp(X) !== otA[t]) { vsego[k + 'otp']++; break; } } } // otp — отпечаток, который сверяет onlajn.js
  // G: гость. Ходы стороны 2 (друг) известны сразу, своих (стороны 1, хозяина) — через ZAD тактов. Kc — точно известное поле на такте tc, K — «сейчас» с тем, что знаем
  ({ S, P } = nachalo(blk, seed)); let Kc = klon(S), tc = 0, ok = true, lovil = 0;
  for (let t = 1; t <= T && ok; t++) { const znaem = sp.filter(([Tt, kto]) => kto === 2 || Tt <= t - ZAD); const do_ = Math.max(0, t - ZAD);
    while (tc < do_) { tc++; hody(Kc, P, znaem, tc); shg(Kc, P); if (hesh(Kc) !== hA[tc]) { ok = false; break; } }
    const K = klon(Kc); for (let u = tc + 1; u <= t; u++) { hody(K, P, znaem, u); shg(K, P); } if (otp(K) !== otA[t]) lovil++; }
  while (ok && tc < T) { tc++; hody(Kc, P, sp, tc); shg(Kc, P); if (hesh(Kc) !== hA[tc]) ok = false; }
  if (!ok) vsego.raznG++; vsego.otpLovit += lovil;
}
console.log(JSON.stringify(vsego));
const plokho = vsego.raznB + vsego.raznK + vsego.raznJotp + vsego.raznG + (process.env.BAZA || vsego.porohA ? 0 : 1); 
console.log(`партий ${vsego.partij}, тактов ${vsego.takt}, взрывов пороха ${vsego.porohA}; расхождений: повтор ${vsego.raznB}, клон ${vsego.raznK}, снимок JSON ${vsego.raznJ}, из них поле (otp) ${vsego.raznJotp} (полный хеш ловит prosh.sob → [] и -0 → 0 снимка, на поле не влияют), гость с откатом ${vsego.raznG}; ${plokho ? 'ПРОВАЛ' : 'ок'}`); process.exit(plokho ? 1 : 0);
