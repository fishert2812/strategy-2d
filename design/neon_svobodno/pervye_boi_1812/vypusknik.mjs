// Робот «выпускник блока 1» (18.12): играет так, как учат бои 1.1–1.5, и не умнее.
// Раз в ~2,2 с ход из самой полной своей планеты (Ядро — только если в нём не меньше 10 искр). Цель: Ядро соперника, если оно видно и залп не меньше половины его силы;
// иначе ближняя видимая не своя планета, которую залп берёт; иначе самая слабая видимая; иначе Ядро, если видно. Отскоком и порталом не целит, залпы не складывает.
// node vypusknik.mjs место [партий=100] [до_с=120]; env KOREN — корень другой копии игры (замер «что если»); env PROIGR — номер попытки (0 — первая).
// Сторож proby/neon/svobodno/test_svob_vypusknik.mjs зовёт igra() напрямую.
import { fileURLToPath } from 'node:url';
const K = process.env.KOREN || fileURLToPath(new URL('../../..', import.meta.url));
const { shag, poslat, zalp, bronya, vidno, pricel } = await import(K + '/proby/neon/svobodno/sim.js'), NT = await import(K + '/proby/neon/svobodno/natyag.js'), PU = await import(K + '/design/neon_svobodno/polya/pole_ur.mjs');
export const { J, NJ, MJ, MESTA, klyuch, sobrat } = PU; const UJ = J('urovni.json'), rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
// Одна партия: место M (0…74 — бои, 75… — стражи), семя, предел секунд, proigr — сколько раз этот бой уже проигран («Мерка» мягчает). Возвращает итог (1 — победа) и время.
export function igra(M, seed, DO = 120, proigr = 0, { th = null, razb = 0, yadro = 10, popravka = true, nastroj = null, ostor = false } = {}) { // ostor — осторожный игрок: бьёт только туда, где залп берёт цель (находка шлифовки 18.12: у такого игрока поле крошек застывало) // nastroj(P) — правка правил партии для замера «что если» без копии игры // popravka — целит туда, куда ведёт ус прицела (поправка на ветер), как человек, который видит ус // yadro — из Ядра ходит, только если в нём не меньше стольких искр (10 — выпускник; 25 — «бывалый»: Ядро не сливает)
  const { S, P, nt } = sobrat(UJ, { ...MESTA[M], proigr }, seed, { th }), r = rng(seed * 7 + 3); P.svob.tetiva.vkl = true; if (nastroj) nastroj(P, S); let t = 1 + r(); const ya0 = S.doma.find(d => d.tip === 'hq' && d.vlad === 1).n; if (ya0 < 12) yadro = Math.min(yadro, 10); // поле мелких планет (Ядро с 8 искр): порог 25 недостижим, робот стоял бы всю партию
  while (!S.itog && S.t < DO) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); S.sob.length = 0; if (S.itog) break; t -= 1 / 30; if (t > 0) continue; t = 2.2 * (0.6 + 0.8 * r());
    const hq2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), iz = S.doma.filter(d => d.vlad === 1 && d.n >= (d.tip === 'hq' ? yadro : 4)).sort((a, b) => b.n - a.n)[0]; if (!iz || !hq2) continue;
    const z = zalp(P, iz), dal = d => Math.hypot(d.x - iz.x, d.y - iz.y); let c = null;
    if (vidno(S, P, iz, hq2) && z >= 0.5 * hq2.n * bronya(S, P, hq2)) c = hq2;
    else { const vid = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq' && vidno(S, P, iz, d)).sort((a, b) => dal(a) - dal(b)); c = vid.find(d => d.n * bronya(S, P, d) < z) || vid.slice().sort((a, b) => a.n - b.n)[0] || (vidno(S, P, iz, hq2) ? hq2 : null); }
    if (ostor && c && z <= c.n * bronya(S, P, c)) c = null; const tk = c && popravka && pricel(S, P, iz, c) || c; if (c) poslat(S, P, iz.id, -1, false, { x: tk.x + razb * (r() + r() + r() - 1.5), y: tk.y + razb * (r() + r() + r() - 1.5) }); /* razb — дрожь руки, клетки */ S.sob.length = 0; }
  return { itog: S.itog, t: S.t }; }
// Поход до стража 1 с живой «Меркой»: мера игрока th растёт от побед (MK.posle), как в игре; на бой не больше popytok попыток. Победу считаем «уверенной», поражение «сухим» — так мера растёт быстрее всего (худший случай).
const MK = await import(K + '/proby/neon/svobodno/merka.js'), BL = await import(K + '/proby/neon/svobodno/blok.js');
export function pohod(seed, { popytok = 3, razb = 0.15, mesta = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 75] } = {}) { let sost = MK.novoe(MJ); const hod = [];
  for (const M of mesta) { let vzyat = 0, n = 0; for (let k = 0; k < popytok && !vzyat; k++) { n++; const blk = { ...MESTA[M], proigr: k }, uu = blk.boss ? 'boss' : blk.uroven, b = MK.trudnost(MJ, BL.stupen(blk), blk.boss ? 'b' : uu === 0 ? 'u' : uu === 4 ? 'c' : 'p', klyuch(blk)), x = MK.natyag(MJ, sost.th, uu, b, k, MK.blokNomer(blk));
      const q = igra(M, seed * 131 + M * 7 + k, 120, k, { th: sost.th, razb }); vzyat = q.itog === 1 ? 1 : 0; sost = MK.posle(MJ, sost, { pobeda: !!vzyat, minDol: 0.6, maxDol: 0.3, x, b }, null); }
    hod.push({ M, n, vzyat, th: sost.th }); if (!vzyat) break; }
  return hod; }
if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv[2] === 'pohod') { const N = +(process.argv[3] || 100), st = {}; let doshli = 0;
  for (let s = 1; s <= N; s++) { const h = pohod(s); if (h.length === 16 && h[15].vzyat) doshli++; for (const e of h) { const q = st[e.M] || (st[e.M] = { n: 0, p1: 0, vz: 0, th: 0 }); q.n++; q.p1 += e.n === 1 && e.vzyat; q.vz += e.vzyat; q.th += e.th; } }
  for (const M in st) { const q = st[M]; console.log([klyuch(MESTA[M]), 'дошли ' + q.n, 'с первой попытки ' + (100 * q.p1 / q.n).toFixed(0) + ' %', 'за три ' + (100 * q.vz / q.n).toFixed(0) + ' %', 'мера после ' + (q.th / q.n).toFixed(2)].join(' | ')); }
  console.log(`поход до стража 1 включительно, не больше 3 попыток на бой, рука с дрожью 0,15: дошли ${doshli} из ${N} (${(100 * doshli / N).toFixed(0)} %)`); }
else if (process.argv[1] === fileURLToPath(import.meta.url)) { const [M = 5, N = 100, DO = 120] = process.argv.slice(2).map(Number), PR = +(process.env.PROIGR || 0), tK = []; let pob = 0, por = 0;
  for (let seed = 1; seed <= N; seed++) { const q = igra(M, seed, DO, PR); if (q.itog === 1) pob++; if (q.itog === 2) por++; if (q.itog) tK.push(q.t); }
  const p = x => (100 * x / N).toFixed(0) + ' %', med = tK.length ? tK.sort((x, y) => x - y)[tK.length >> 1].toFixed(0) + ' с' : '—';
  console.log([klyuch(MESTA[M]), 'выпускник' + (PR ? ', попытка ' + (PR + 1) : ''), 'побед ' + p(pob), 'поражений ' + p(por), 'конец, медиана ' + med].join(' | ')); }
