// Замер критика k2 (ночь 18→19.12): бои авторов блоков 4–6 и стража 2 — одним способом, каждый на своём месте.
// Кандидаты кладутся в память так же, как design/neon_svobodno/urovni_1812/polozhit.py (urovni.json → bloki/strazhi, urok_doma → neon.json uroki.uzly),
// только уроки 4.1 и 5.1 тоже: 4.1 → uzly["7"], 5.1 → uzly["9"] (ступени blok.js; у 6.1 ступень 11, узла-урока нет — бой берёт свои doma).
// zakon_sop (вариант «Котёл» a7) — как предлагает a7: закон только у стража, кладётся в числа партии после сборки; в копии игры нужна строка yadro в sim.js.
//   [TH=4] node k2_zamer.mjs zamer кандидаты[,ещё…|main] места(4.1,…|с2) [партий=60] [выход.json]
//   [STRAZH=3] node k2_zamer.mjs pohod кандидаты[,ещё…|main] [походов=100]   (STRAZH — до какого стража, по умолчанию 2)
// Новичок — как urovni_1812/zamer/zamer.mjs (касание раз в 1,9 с ± 40 %, 80 % из Ядра, ближняя не своя, дрожь 0,25).
// Выпускник — как pervye_boi_1812/vypusknik.mjs → igra (раз в 2,2 с, Ядро от 10 искр, поправка на ус, дрожь 0,15), с полем стража faza 0/1.
// Поход — как vypusknik.mjs → pohod (живая «Мерка», до 3 попыток на бой, не взял — конец), места 1.1…3.5, страж 1, 4.1…6.5, страж 2.
// env KOREN — корень копии игры (по умолчанию — корень репозитория, где лежит скрипт).
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
const R = process.env.KOREN || fileURLToPath(new URL('../../../../../', import.meta.url));
const SIM = await import(R + '/proby/neon/svobodno/sim.js'), NT = await import(R + '/proby/neon/svobodno/natyag.js'), MK = await import(R + '/proby/neon/svobodno/merka.js'), BL = await import(R + '/proby/neon/svobodno/blok.js');
const PU = await import(R + '/design/neon_svobodno/polya/pole_ur.mjs');
const { shag, poslat, zalp, bronya, vidno, pricel } = SIM, { J, RAW, NJ, MJ, MESTA, klyuch, sobrat } = PU;
const UJ = J('urovni.json'), rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, med = a => a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1] : NaN;
const UROK = { '1.1': '1', '2.1': '3', '3.1': '5', '4.1': '7', '5.1': '9', '7.1': '13', '10.1': '19' };
function polozhit(C) { for (const [k, c] of Object.entries(C)) { if (k.startsWith('_')) continue;
    if (k.startsWith('с')) { UJ.strazhi[+k.slice(1) - 1] = Object.fromEntries(Object.entries(c).filter(([kk]) => kk !== 'trudnost')); continue; }
    const [b, u] = k.split('.').map(Number), nw = Object.fromEntries(Object.entries(c).filter(([kk]) => !kk.startsWith('urok_') && kk !== 'trudnost'));
    if (UROK[k] && c.urok_doma) { nw.urok = true; const uz = RAW.uroki.uzly[UROK[k]]; uz.doma = c.urok_doma; if (c.urok_slovo) uz.slovo = c.urok_slovo; if ('chervo' in c) uz.chervo = c.chervo; else delete uz.chervo; }
    if (!('cel' in nw)) nw.cel = null; UJ.bloki[b - 1].urovni[u - 1] = nw; } }
const MESTO = k => k.startsWith('с') ? 74 + +k.slice(1) : (k.split('.')[0] - 1) * 5 + (k.split('.')[1] - 1);
// Партия места M (поле стража — faza), закон стража zakon_sop, сбор событий игрока.
function partiya(M, seed, { faza = 0, proigr = 0, th = null } = {}) { const blk = { ...MESTA[M], proigr, ...(MESTA[M].boss ? { faza } : {}) }, q = sobrat(UJ, blk, seed, { th });
  if (q.u && q.u.zakon_sop) for (const [k, o] of Object.entries(q.u.zakon_sop)) if (RAW[k]) q.P[k] = { ...JSON.parse(JSON.stringify(RAW[k])), ...o, tolko: 2 };
  q.P.svob.tetiva.vkl = true; return { ...q, blk }; }
const MOM = ['proshil', 'skachok', 'ryad', 'poroh', 'otskok', 'portal', 'obhod', 'kleshchi', 'dar', 'vystrel'];
function sobytiya(S, ev, st) { for (const e of S.sob) { const t = Math.round(S.t);
    if (e.vlad === 1 && MOM.includes(e.tip) && ev[e.tip] == null) ev[e.tip] = t;
    if (e.tip === 'dar' && e.vlad === 1 && e.chto === 'vzryv' && ev.hlopok == null) ev.hlopok = t;
    if (e.tip === 'zahvat' && e.vlad === 2) st[e.dom] = S.t;
    if (e.tip === 'zahvat' && e.vlad === 1 && e.byl === 2 && st[e.dom] != null && S.t - st[e.dom] < 4 && ev.perehvat == null) ev.perehvat = t; // перехват: взял то, что он взял меньше 4 с назад
    if (e.tip === 'zahvat' && e.vlad === 1 && e.byl === 2 && S.doma[e.dom] && S.doma[e.dom].tip === 'hq' && ev.yadro == null) ev.yadro = t;
    if (e.tip === 'kipit' && e.vlad === 2 && ev.kipit2 == null) ev.kipit2 = t;
    if (e.tip === 'kleshchi' && e.vlad === 2 && ev.kleshchi2 == null) ev.kleshchi2 = t;
    if (e.tip === 'obhod' && e.vlad === 2 && e.hq) ev.obhod2 = t;
    if (e.tip === 'obmen' && ev.obmen == null) ev.obmen = t; // блоки 7–9: обмен случился; родился узел жара; я взял рождённый узел
    if (e.tip === 'rozhd') { (st.rozhd || (st.rozhd = new Set())).add(e.dom); if (ev.rozhd == null) ev.rozhd = t; }
    if (e.tip === 'zahvat' && e.vlad === 1 && st.rozhd && st.rozhd.has(e.dom) && ev.uzel_moj == null) ev.uzel_moj = t; }
  S.sob.length = 0; }
function novichok(M, seed, o) { const { S, P, nt } = partiya(M, seed, o), r = rng(seed * 7 + 3); let t = 1 + r(); const ev = {}, st = {};
  while (!S.itog && S.t < 120) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); sobytiya(S, ev, st); if (S.itog) break;
    t -= 1 / 30; if (t > 0) continue; t = 1.9 * (0.6 + 0.8 * r()); const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1); if (!hq) continue;
    const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 2); if (!moi.length) continue; const iz = hq.n >= 2 && r() < 0.8 ? hq : moi.sort((a, b) => b.n - a.n)[0];
    const ch = S.doma.filter(d => d.vlad !== 1).sort((a, b) => Math.hypot(a.x - iz.x, a.y - iz.y) - Math.hypot(b.x - iz.x, b.y - iz.y))[0]; if (!ch) continue;
    poslat(S, P, iz.id, -1, false, { x: ch.x + (r() - 0.5) * 0.5, y: ch.y + (r() - 0.5) * 0.5 }); MK.kas(MJ, S); }
  return { itog: S.itog || 0, t: S.t, ev }; }
function vypusknik(M, seed, o = {}, DO = 120, razb = 0.15) { const { S, P, nt } = partiya(M, seed, o), r = rng(seed * 7 + 3); let t = 1 + r(), yadro = 10; const ev = {}, st = {};
  while (!S.itog && S.t < DO) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); sobytiya(S, ev, st); if (S.itog) break; t -= 1 / 30; if (t > 0) continue; t = 2.2 * (0.6 + 0.8 * r());
    const hq2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), iz = S.doma.filter(d => d.vlad === 1 && d.n >= (d.tip === 'hq' ? yadro : 4)).sort((a, b) => b.n - a.n)[0]; if (!iz || !hq2) continue;
    const z = zalp(P, iz), dal = d => Math.hypot(d.x - iz.x, d.y - iz.y); let c = null;
    if (vidno(S, P, iz, hq2) && z >= 0.5 * hq2.n * bronya(S, P, hq2)) c = hq2;
    else { const vid = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq' && vidno(S, P, iz, d)).sort((a, b) => dal(a) - dal(b)); c = vid.find(d => d.n * bronya(S, P, d) < z) || vid.slice().sort((a, b) => a.n - b.n)[0] || (vidno(S, P, iz, hq2) ? hq2 : null); }
    const tk = c && pricel(S, P, iz, c) || c; if (c) poslat(S, P, iz.id, -1, false, { x: tk.x + razb * (r() + r() + r() - 1.5), y: tk.y + razb * (r() + r() + r() - 1.5) }); sobytiya(S, ev, st); }
  return { itog: S.itog || 0, t: S.t, ev }; }
const svod = (z, N) => { const p = x => Math.round(100 * x / N), evk = [...new Set(z.flatMap(q => Object.keys(q.ev)))];
  return { pob: p(z.filter(q => q.itog === 1).length), por20: p(z.filter(q => q.itog === 2 && q.t < 20).length), por: p(z.filter(q => q.itog === 2).length), konec: Math.round(med(z.map(q => q.t))),
    ev: Object.fromEntries(evk.map(k => { const ts = z.filter(q => q.ev[k] != null).map(q => q.ev[k]); return [k, [p(ts.length), med(ts)]]; }).sort((a, b) => b[1][0] - a[1][0])) }; };
const evS = e => Object.entries(e).map(([k, [p, t]]) => `${k} ${p}%/${t}с`).join(', ');
const [REZH, KF = 'main', A3, A4, A5] = process.argv.slice(2);
for (const f of KF.split(',')) if (f !== 'main') polozhit(JSON.parse(readFileSync(f, 'utf8')));
if (REZH === 'zamer') { const N = +(A4 || 60), out = [];
  for (const k of (A3 || '4.1,4.2,4.3,4.4,4.5').split(',')) { const M = MESTO(k), fazy = MESTA[M].boss ? [0, 1] : [0];
    for (const faza of fazy) { const n = [], v = []; for (let s = 1; s <= N; s++) { const th = process.env.TH ? +process.env.TH : null; n.push(novichok(M, s, { faza, th })); v.push(vypusknik(M, s, { faza, th })); }
      const u = PU.sobrat(UJ, { ...MESTA[M], faza }, 1).u, row = { k: k + (MESTA[M].boss ? ' поле ' + (faza + 1) : ''), imya: u && u.imya, nov: svod(n, N), vyp: svod(v, N) }; out.push(row);
      console.log(`${row.k} ${String(row.imya).padEnd(14)} | новичок ${row.nov.pob}% (<20 с ${row.nov.por20}%, конец ${row.nov.konec} с) ${evS(row.nov.ev)} | выпускник ${row.vyp.pob}% (пораж. ${row.vyp.por}%, <20 с ${row.vyp.por20}%, конец ${row.vyp.konec} с) ${evS(row.vyp.ev)}`); } }
  if (A5) writeFileSync(A5, JSON.stringify(out)); }
if (REZH === 'pohod') { const N = +(A3 || 100), DS = +(process.env.STRAZH || 2), mesta = Array.from({ length: DS }, (_, q) => [...Array.from({ length: 15 }, (_, i) => 15 * q + i), 75 + q]).flat(), st = {}; let doshli = 0; // env STRAZH=3 — поход до стража 3
  for (let s = 1; s <= N; s++) { let sost = MK.novoe(MJ);
    for (const M of mesta) { let vzyat = 0, n = 0; for (let k = 0; k < 3 && !vzyat; k++) { n++; const blk = { ...MESTA[M], proigr: k }, uu = blk.boss ? 'boss' : blk.uroven, b = MK.trudnost(MJ, BL.stupen(blk), blk.boss ? 'b' : uu === 0 ? 'u' : uu === 4 ? 'c' : 'p', klyuch(blk)), x = MK.natyag(MJ, sost.th, uu, b, k, MK.blokNomer(blk));
        const q = vypusknik(M, s * 131 + M * 7 + k, { proigr: k, th: sost.th }); vzyat = q.itog === 1 ? 1 : 0; sost = MK.posle(MJ, sost, { pobeda: !!vzyat, minDol: 0.6, maxDol: 0.3, x, b }, null); }
      const e = st[M] || (st[M] = { n: 0, p1: 0, vz: 0, th: 0 }); e.n++; e.p1 += n === 1 && vzyat; e.vz += vzyat; e.th += sost.th; if (!vzyat) break; }}
  doshli = st[74 + DS] ? st[74 + DS].vz : 0;
  for (const M of mesta) { const e = st[M]; if (!e) break; console.log([klyuch(MESTA[M]), 'дошли ' + e.n, 'с первой ' + Math.round(100 * e.p1 / e.n) + ' %', 'за три ' + Math.round(100 * e.vz / e.n) + ' %', 'мера ' + (e.th / e.n).toFixed(2)].join(' | ')); }
  console.log(`поход 1.1 → страж ${DS}, до 3 попыток на бой: дошли до 4.1 — ${st[15] ? st[15].n : 0} из ${N}` + (DS > 2 ? `, до 7.1 — ${st[30] ? st[30].n : 0}` : '') + `, взяли стража ${DS} — ${doshli} из ${N}`); }
