// Прогон роботов «Дальнего корня» (rezhimy.md А4.5; боты и планировщик — перенос zamer9.mjs опыта 9). Не входит в проверку.
// node proby/neon/progon_boj_koren.mjs <строка> <0|1> [N]   — одна строка: 0 — без галочки (прежние правила, прежний компьютер ур. 5), 1 — с галочкой koren (планировщик игры)
// node proby/neon/progon_boj_koren.mjs vse [N]               — все строки обоими способами, 2 потока; печатает таблицу
// Строки: B0.5, B1.5, B2.5 — умный бережливый (жест раз в 0,5 / 1,5 / 2,5 с) против компьютера; U-BL — умный 1 с против «ближайшее подряд» 1 с (N/2 полей, стороны меняются).
import { readFileSync } from 'node:fs'; import { execFile } from 'node:child_process';
import { novayaPartiya, shag, poslat, rng } from './sim.js';
import { primenit, vybrat } from './opyty.js';
import * as KR from './boj_koren.js';
const D = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url))), DT = 1 / 30, MAXT = 300, BEREZH = 12;
const STROKI = { 'B0.5': ['umnyjB', 0.5], 'B1.5': ['umnyjB', 1.5], 'B2.5': ['umnyjB', 2.5], 'U-BL': ['umnyj', 1, 'blizh', 1] };
const DOK = { 'B0.5': [98.8, 61.0], 'B1.5': [29.9, 39.9], 'B2.5': [0.8, 26.5], 'U-BL': [38.3, 70.9] };
const mezhdu = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// «Один палец» опыта 9: один посыл за ход. vybor: 'blizh' — ближайшая по силам, 'umnyj' — цена под правило (корни), berezh — не шлёт из Ядра, пока в нём меньше berezh искр (кроме удара в Ядро).
const palec = (seed, vybor, berezh = 0) => { const r = rng(seed * 13 + 5); return (S, P, kto) => { const moi = S.doma.filter(d => d.vlad === kto && d.n >= 2); if (!moi.length) return;
  const chuzh = S.doma.filter(d => d.vlad !== kto), hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 3 - kto), nadoHq = hq ? (hq.n + 3) * KR.br(P, hq) : 1e9; let iz, v; r();
  if (hq && moi.reduce((a, d) => a + KR.pol(d, P), 0) >= nadoHq * 1.15) { iz = moi.slice().sort((a, b) => b.n - a.n)[0]; v = hq; }
  else { let luch = null; for (const c of chuzh) { if (c.tip === 'hq') continue; let cen = null; for (const d of moi) { const k = KR.pol(d, P), nd = KR.nado(P, d, c, 1); if (k < nd || berezh && d.tip === 'hq' && d.n < berezh) continue;
      if (cen == null) cen = vybor === 'umnyj' && P.koren ? KR.cennost(S, P, kto, c) : (P.doma[c.tip].cena || 1); const ves = vybor === 'blizh' ? -mezhdu(d, c) : cen / (nd + mezhdu(d, c) / P.voin.skorost * 2); if (!luch || ves > luch.ves) luch = { iz: d, v: c, ves }; } }
    if (luch) { iz = luch.iz; v = luch.v; } else { iz = moi.slice().sort((a, b) => b.n - a.n)[0]; if (iz.n < 0.9 * P.doma[iz.tip].potolok || berezh && iz.tip === 'hq' && iz.n < berezh) return; v = chuzh.slice().sort((a, b) => mezhdu(a, iz) - mezhdu(b, iz))[0]; } }
  if (iz && v) poslat(S, P, iz.id, v.id); }; };
const BOT = { umnyjB: s => palec(s, 'umnyj', BEREZH), umnyj: s => palec(s, 'umnyj'), blizh: s => palec(s, 'blizh') };
function partiya(P, A, TA, B, TB, seed) { // B == null — против компьютера: прежний (встроенный бот ур. 5) или планировщик при P.koren
  const S = novayaPartiya(P, seed, 5), r = rng(seed * 31 + 7); let tA = 0.5 + r() * TA, tB = 0.5 + r() * (TB || 1);
  if (P.koren) KR.nachalo(S, P); if (B) S.botT = Infinity;
  while (!S.itog && S.t < MAXT) { if (B) S.botT = Infinity; shag(S, P, DT); if (P.koren && !B) KR.hod(S, P, DT); S.sob.length = 0; tA -= DT; tB -= DT;
    if (tA <= 0) { tA = TA * (0.6 + r() * 0.8); A(S, P, 1); } if (B && tB <= 0) { tB = TB * (0.6 + r() * 0.8); B(S, P, 2); } }
  return { itog: S.itog, t: S.t }; }
export function stroka(kl, koren, N) { const [an, ta, bn, tb] = STROKI[kl], P = primenit(D, vybrat(D.opyty, { koren: koren ? 'vkl' : 'vykl' }, 'popkorn')); if (P.koren) KR.prim(P); const rows = [];
  for (let s = 1; s <= (bn ? Math.ceil(N / 2) : N); s++) { const seed = 9001 + s * 7919;
    rows.push({ ...partiya(P, BOT[an](seed), ta, bn && BOT[bn](seed + 1), tb, seed), x: 1 });
    if (bn) rows.push({ ...partiya(P, BOT[bn](seed + 1), tb, BOT[an](seed), ta, seed), x: 2 }); }
  const n = rows.length, p = rows.filter(q => q.itog === q.x).length / n, dl = rows.map(q => q.t).sort((a, b) => a - b);
  return { kl, koren, n, pobed: +(p * 100).toFixed(1), pm: +(196 * Math.sqrt(p * (1 - p) / n)).toFixed(1), nich: +(rows.filter(q => !q.itog).length / n * 100).toFixed(1), dl_med: +dl[n >> 1].toFixed(1) }; }
const [a1, a2, a3] = process.argv.slice(2);
if (a1 && a1 !== 'vse') console.log(JSON.stringify(stroka(a1, a2 === '1', +(a3 || 500))));
else if (a1 === 'vse') { const N = +(a2 || 500), zad = Object.keys(STROKI).flatMap(k => [[k, '0'], [k, '1']]), rez = []; let i = 0;
  const pusk = () => { if (i >= zad.length) return Promise.resolve(); const z = zad[i++]; return new Promise(ok => execFile('node', [new URL(import.meta.url).pathname, ...z, String(N)], { maxBuffer: 1e7 }, (e, out) => { rez.push(e ? { kl: z[0], koren: z[1] === '1', oshibka: String(e).slice(0, 200) } : JSON.parse(out)); ok(); })).then(pusk); };
  await Promise.all([pusk(), pusk()]); // не больше 2 потоков: машина общая
  console.log('| строка | без галочки | с галочкой | документ (без / с) | длина с галочкой, с |\n|---|---|---|---|---|');
  for (const k of Object.keys(STROKI)) { const b = rez.find(q => q.kl === k && !q.koren), s = rez.find(q => q.kl === k && q.koren);
    console.log(`| ${k} | ${b.pobed} ± ${b.pm} (${b.n}) | ${s.pobed} ± ${s.pm} (${s.n}) | ${DOK[k][0]} / ${DOK[k][1]} | ${s.dl_med} |`); } }
