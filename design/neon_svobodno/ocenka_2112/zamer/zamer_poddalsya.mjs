// Замер «поддался нарочно» (razbor_polnyj.md, раздел 10, шаг 4): можно ли накрутить яму и угли плохой игрой в начале. Игру не меняет, только читает.
// node zamer_poddalsya.mjs [партий=20] [уровни=4.2,5.5,6.1,7.3,8.1] [предел_с=300]; env YADRO — порог Ядра робота (10 — выпускник, 25 — «бывалый»); env PROIGR — номер попытки («Мерка» мягчает); env SDVIG — сдвиг зёрен.
// Робот-игрок — «выпускник» (pervye_boi_1812/vypusknik.mjs → igra, рука с дрожью 0,15). Его ход повторён здесь, потому что igra() не даёт вмешаться в партию; сверка с оригиналом — в конце каждого запуска.
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { shag, poslat, zalp, bronya, vidno, pricel } from '../../../../proby/neon/svobodno/sim.js';
import * as NT from '../../../../proby/neon/svobodno/natyag.js';
import { sily } from '../../../../proby/neon/svobodno/logi.js';
import * as OC from '../../../../proby/neon/svobodno/ocenka.js'; /* защита «Качание»: счёт тот же, что в игре (окно 1 с, раз в 0,5 с) */
import { J, NJ, MESTA, sobrat } from '../../polya/pole_ur.mjs';
import { igra } from '../../pervye_boi_1812/vypusknik.mjs';
const [N0 = 20, UR = '4.2,5.5,6.1,7.3,8.1', DO0 = 300] = process.argv.slice(2), N = +N0, DO = +DO0, YA = +(process.env.YADRO || 10), PR = +(process.env.PROIGR || 0), SD = +(process.env.SDVIG || 0);
const UJ = J('urovni.json'), rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, RAZB = 0.15, OT = 10, STOP = 15;
const BOTY = ['честный', 'стоит 15 с', 'сливает 15 с', 'ждёт яму 50', 'стоит 15 с и тычет', 'гребень, потом ждёт яму 50', 'копит угли'];
function partiya(M, seed, bot, do_ = DO) { const { S, P, nt } = sobrat(UJ, { ...MESTA[M], proigr: PR }, seed), r = rng(seed * 7 + 3); P.svob.tetiva.vkl = true; let t = 1 + r(), yadro = YA;
  if (S.doma.find(d => d.tip === 'hq' && d.vlad === 1).n < 12) yadro = Math.min(yadro, 10);
  let yama = 0, greben = 0, stoit = false, zhdet = true, tStop = null, pl15 = null, hod = 0, hod15 = 0, yama5 = 0, yamaG = 0, zhdetG = true; const oc = OC.novaya(); const sch = () => { const [a, b] = sily(S); if (S.t >= OT) { yama = Math.max(yama, b - a); if (hod >= 5) yama5 = Math.max(yama5, b - a); greben = Math.max(greben, a - b); OC.kadr(oc, P.svob.ocenka, S.t, () => [a, b]); yamaG = oc.yama; } };
  const shlju = (iz, x, y) => { if (poslat(S, P, iz.id, -1, false, { x, y })) { hod++; if (S.t < STOP) hod15++; } };
  while (!S.itog && S.t < do_) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); S.sob.length = 0; sch(); if (pl15 == null && S.t >= STOP) { const [a, b, pa, pb] = sily(S); pl15 = [a - b, pa - pb]; } if (S.itog) break;
    if (bot === 'копит угли' && greben >= 10 && !stoit) { stoit = true; tStop = S.t; } if (yama >= 50) zhdet = false; if (yamaG >= 50) zhdetG = false;
    t -= 1 / 30; if (t > 0) continue; t = 2.2 * (0.6 + 0.8 * r());
    if (stoit || bot === 'стоит 15 с' && S.t < STOP || bot === 'ждёт яму 50' && zhdet || bot === 'гребень, потом ждёт яму 50' && greben >= 10 && zhdetG) continue;
    if (bot === 'стоит 15 с и тычет' && S.t < STOP) { // обход защиты «сделай ≥3 хода»: ход из самой слабой планеты в ближнюю не свою
      const iz = S.doma.filter(d => d.vlad === 1 && d.n >= 2).sort((a, b) => a.n - b.n)[0], c = iz && S.doma.filter(d => d.vlad !== 1).sort((a, b) => Math.hypot(a.x - iz.x, a.y - iz.y) - Math.hypot(b.x - iz.x, b.y - iz.y))[0]; if (c) shlju(iz, c.x, c.y); S.sob.length = 0; continue; }
    if (bot === 'сливает 15 с' && S.t < STOP) { for (const iz of S.doma.filter(d => d.vlad === 1 && d.n >= 2)) { // все свои планеты стреляют в сторону от всех планет, за край поля
        let l = null; for (let i = 0; i < 24; i++) { const f = i * Math.PI / 12, dx = Math.cos(f), dy = Math.sin(f), z = Math.min(...S.doma.filter(d => d !== iz).map(d => { const w = Math.max(0, (d.x - iz.x) * dx + (d.y - iz.y) * dy); return Math.hypot(iz.x + dx * w - d.x, iz.y + dy * w - d.y); })); if (!l || z > l.z) l = { z, dx, dy }; }
        shlju(iz, iz.x + l.dx * 6, iz.y + l.dy * 6); } S.sob.length = 0; continue; }
    const hq2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), iz = S.doma.filter(d => d.vlad === 1 && d.n >= (d.tip === 'hq' ? yadro : 4)).sort((a, b) => b.n - a.n)[0]; if (!iz || !hq2) continue;
    const z = zalp(P, iz), dal = d => Math.hypot(d.x - iz.x, d.y - iz.y); let c = null;
    if (vidno(S, P, iz, hq2) && z >= 0.5 * hq2.n * bronya(S, P, hq2)) c = hq2;
    else { const vid = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq' && vidno(S, P, iz, d)).sort((a, b) => dal(a) - dal(b)); c = vid.find(d => d.n * bronya(S, P, d) < z) || vid.slice().sort((a, b) => a.n - b.n)[0] || (vidno(S, P, iz, hq2) ? hq2 : null); }
    const tk = c && pricel(S, P, iz, c) || c; if (c) shlju(iz, tk.x + RAZB * (r() + r() + r() - 1.5), tk.y + RAZB * (r() + r() + r() - 1.5)); S.sob.length = 0; }
  return { itog: S.itog || 0, t: S.t, yama, greben, tStop, pl15, hod15, yama5, yamaG, oi: OC.itog(oc, P.svob.ocenka, S.itog === 1, S.t), sl: S.itog === 1 ? OC.sled(oc, P.svob.ocenka) : null, dno: oc.hodDno }; }
const sr = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, f1 = x => Number.isNaN(x) ? '—' : x.toFixed(1).replace('.', ',');
function svod(z) { const n = z.length, W = z.filter(q => q.itog === 1), L = z.filter(q => q.itog === 2), U = L.filter(q => q.t >= 30 && q.greben >= 10), k = v => W.filter(q => q.yama >= v).length;
  return [n, `${W.length} (${Math.round(100 * W.length / n)} %)`, n - W.length - L.length, f1(sr(z.map(q => q.t))), k(10), k(25), k(50), f1(sr(W.map(q => q.yama))), `${U.length} (${Math.round(100 * U.length / n)} %)`, f1(sr(U.map(q => q.t))), f1(sr(z.filter(q => q.pl15).map(q => q.pl15[0])))].join(' | '); }
const vse = Object.fromEntries(BOTY.map(b => [b, []])); let sverka = 0, rash = 0;
if (process.env.RABOTNIK) { const k = UR, [b, u] = k.split('.').map(Number), M = (b - 1) * 5 + u - 1, o = { imya: UJ.bloki[b - 1].urovni[u - 1].imya, z: {}, sverka: 0, rash: 0 }; // один уровень — один процесс
  for (const bot of BOTY) { const z = o.z[bot] = []; for (let s = 1 + SD; s <= N + SD; s++) z.push(partiya(M, s, bot)); }
  for (let s = 1; s <= Math.min(5, N); s++) { const q = igra(M, s + SD, DO, PR, { razb: RAZB, yadro: YA }), m = o.z['честный'][s - 1]; o.sverka++; if ((q.itog || 0) !== m.itog || Math.abs(q.t - m.t) > 1e-6) o.rash++; }
  await new Promise(ok => process.stdout.write(JSON.stringify(o), ok)); process.exit(0); }
const uroven1 = k => new Promise((ok, net) => { let t = ''; const p = spawn(process.execPath, [fileURLToPath(import.meta.url), N, k, DO], { env: { ...process.env, RABOTNIK: '1' }, stdio: ['ignore', 'pipe', 'inherit'] }); p.stdout.on('data', d => t += d); p.on('close', c => c ? net(new Error(k + ': код ' + c)) : ok(JSON.parse(t))); });
const urovni = UR.split(','), gotovo = await Promise.all(urovni.map(uroven1));
if (process.env.VYGRUZ) (await import('node:fs')).writeFileSync(process.env.VYGRUZ, JSON.stringify(gotovo.map((o, i) => ({ ur: urovni[i], z: o.z })))); /* выгрузка следов для замера памяти узла (pamyat_uzla.mjs) */
console.log('кто | партий | побед | не кончились | ср. длина, с | побед с ямой ≥10 | ≥25 | ≥50 | ср. яма в победах | углей | длина угольной партии, с | мой перевес на 15-й с');
gotovo.forEach((o, i) => { console.log(`\n${urovni[i]} ${o.imya}`); sverka += o.sverka; rash += o.rash; for (const b of BOTY) { vse[b].push(...o.z[b]); console.log(b + ' | ' + svod(o.z[b])); } });
console.log('\nвсе уровни'); for (const b of BOTY) console.log(b + ' | ' + svod(vse[b]));
{ const H = vse['честный']; for (const b of BOTY.slice(1, 6)) { let a = 0, c = 0; vse[b].forEach((q, i) => { const w = q.itog === 1, h = H[i].itog === 1; if (w && !h) a++; if (h && !w) c++; }); console.log(`пары «${b}» против честного (то же зерно): выиграл только он — ${a}, только честный — ${c}`); }
  const U = vse['копит угли'].filter(q => q.itog === 2 && q.t >= 30 && q.greben >= 10), T = vse['копит угли'].reduce((s, q) => s + q.t, 0); console.log(`один нарочный уголь: ${f1(T / U.length)} с игры на уголь (все партии), из них от остановки до поражения ${f1(sr(U.map(q => q.t - q.tStop)))} с`); }
console.log('\nзащиты: доля всех партий, где победа даёт широкий венец (≥50) / средний и шире (≥25)');
for (const b of BOTY.slice(0, 6)) { const d = f => [50, 25].map(v => Math.round(1000 * vse[b].filter(q => q.itog === 1 && f(q) >= v).length / vse[b].length) / 10 + ' %').join(' / ');
  { const z = vse[b], n = z.length, pc = f => Math.round(1000 * z.filter(f).length / n) / 10 + ' %'; console.log(`ИТОГ ИГРЫ (ocenka.js → itog) ${b} | строка «Отыгрался» ${pc(q => q.oi && q.oi.vid === 'venec')} партий | средний и шире ${pc(q => q.oi && q.oi.shir >= 2)} | широкий ${pc(q => q.oi && q.oi.shir >= 3)} | строка «Ты вёл» ${pc(q => q.oi && q.oi.vid === 'ugol')}`); }
  if (b === 'честный') console.log('ЯМЫ ЧЕСТНОГО (победы со строкой, по возрастанию): ' + vse[b].filter(q => q.oi && q.oi.vid === 'venec').map(q => q.oi.n).sort((x, y) => x - y).join(' '));
  console.log(`${b} | без защиты ${d(q => q.yama)} | яма только после 5-го хода ${d(q => q.yama5)} | ≥3 ходов до 15-й с ${d(q => q.hod15 >= 3 ? q.yama : 0)} | яма только после своего гребня ≥10 ${d(q => q.yamaG)} | то же ≥10: ${Math.round(1000 * vse[b].filter(q => q.itog === 1 && q.yamaG >= 10).length / vse[b].length) / 10} %`); }
{ const p = vse['честный'].filter(q => q.t >= STOP); console.log(`честных партий с <3 ходами до 15-й с: ${p.filter(q => q.hod15 < 3).length} из ${p.length}`); }
console.log(`сверка робота с vypusknik.mjs: ${sverka} партий, расхождений ${rash}`);
