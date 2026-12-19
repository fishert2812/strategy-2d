// Первые партии нового игрока роботами «пальцем»: node proby/neon/progon_dirizher.mjs [серий] [партий] [dir] [th0]
// dir — с «Дирижёром» (иначе «Мерка» как в Неон 110); th0 — мера на телефоне до игрока (чужой телефон: 1).
import { partiya } from './progon_urovni.mjs';
import * as MK from './merka.js';
import * as BL from './blok.js';
import { LYUDI } from './roboty.mjs';
import { ROBOTY } from './progon_urovni.mjs';
import { readFileSync } from 'node:fs';
const J = f => JSON.parse(readFileSync(new URL('./' + f, import.meta.url)));
const MJ = J('merka.json'), SER = +(process.argv[2] || 40), N = +(process.argv[3] || 8), DIR = process.argv[4] === 'dir', TH0 = +(process.argv[5] || 0), BLOK = +(process.env.BLOK || 1);
const dir = DIR ? { DZ: await import('./dirizher.js'), DJ: J('dirizher.json') } : null;
if (dir && process.env.DJ) { const o = JSON.parse(process.env.DJ); for (const k in o) dir.DJ[k] = typeof o[k] === 'object' && !Array.isArray(o[k]) ? { ...dir.DJ[k], ...o[k] } : o[k]; } // проба чисел: DJ='{"ki":0.8}'
const KOR = !!process.env.KOR, TOLKO = process.env.TOLKO; // KOR=1 — одна строка на робота; TOLKO=слово — только роботы с этим словом в имени
const vyt = +(process.env.VYT || 0.35);
const VSE = { ...LYUDI, 'прежний робот средний (3 с, шлёт с 8 планет)': () => ROBOTY.srednij, 'прежний робот быстрый (1,5 с, с 8 планет)': () => ROBOTY.bystryj, 'прежний робот штурмовик': () => ROBOTY.shturm };
for (const [im, mk] of Object.entries(VSE)) { const ur = [0, 1, 2, 3, 4, 5].map(() => ({ w: 0, n: 0, v: 0, t: 0 })); if (TOLKO && !TOLKO.split(',').some(t => im.includes(t))) continue;
  const po = Array.from({ length: N }, () => ({ w: 0, n: 0, x: 0, th: 0, t: 0, v: 0, dolgo: 0, vol: 0 })); let dva = 0, tri = 0;
  for (let k = 0; k < SER; k++) { let blk = { blok: BLOK, uroven: 0, proigr: 0, vBloke: 0, boss: 0 }, ms = { ...MK.novoe(MJ), th: TH0 }; const it = [];
    for (let i = 0; i < N; i++) { const seed = 1000 * k + 11 + i * 7, r = partiya(blk, ms.th, ms.temp, mk(seed), seed, true, dir), p = po[i];
      p.n++; p.w += r.win; p.x += r.x; p.t += r.t; p.v += r.win && r.minDol <= vyt; p.dolgo += r.t >= 299; p.vol += r.nt.dz ? r.nt.dz.vol : 0; it.push(r.win);
      ms = dir ? dir.DZ.posle(dir.DJ, MJ, ms, { pobeda: r.win, minDol: r.minDol, maxDol: r.maxDol, x: r.x, b: r.b }, r.S, r.nt) : MK.posle(MJ, ms, { pobeda: r.win, minDol: r.minDol, maxDol: r.maxDol, x: r.x, b: r.b }, r.S);
      p.th += ms.th; const q = ur[blk.boss ? 5 : blk.uroven]; q.n++; q.w += r.win; q.t += r.t; q.v += r.win && r.minDol <= vyt; blk = BL.posle(blk, r.win).sost; }
    for (let i = 1; i < N; i++) if (!it[i] && !it[i - 1]) { dva++; break; } for (let i = 2; i < N; i++) if (!it[i] && !it[i - 1] && !it[i - 2]) { tri++; break; } }
  const W = po.reduce((a, p) => a + p.w, 0), V = po.reduce((a, p) => a + p.v, 0), NN = po.reduce((a, p) => a + p.n, 0);
  console.log(`\n${im}: побед ${Math.round(W / NN * 100)} %, из них «вытащил» ${Math.round(V / (W || 1) * 100)} %; два поражения подряд в ${Math.round(dva / SER * 100)} % серий, три — в ${Math.round(tri / SER * 100)} %`);
  const T = po.reduce((a, p) => a + p.t, 0), DL = po.reduce((a, p) => a + p.dolgo, 0); if (KOR) { console.log(`   по уровням 1–5/страж ${ur.map(q => q.n ? Math.round(q.w / q.n * 100) : '-').join('/')} %; длина ${ur.map(q => q.n ? Math.round(q.t / q.n) : '-').join('/')} с; партии 1–5/6–10/11–15/16–20: ${[0, 5, 10, 15].map(a => Math.round(po.slice(a, a + 5).reduce((x, p) => x + p.w / p.n, 0) / Math.max(1, po.slice(a, a + 5).length) * 100)).join('/')} %; мера в конце ${(po[N - 1].th / po[N - 1].n).toFixed(1)}; длина ${Math.round(T / NN)} с; дольше 300 с ${Math.round(DL / NN * 100)} %`); continue; }
  console.log('партия\t' + po.map((_, i) => i + 1).join('\t') + '\nпобед %\t' + po.map(p => Math.round(p.w / p.n * 100)).join('\t') + '\nдлина с\t' + po.map(p => Math.round(p.t / p.n)).join('\t') + '\nничья300\t' + po.map(p => Math.round(p.dolgo / p.n * 100)).join('\t') + '\nрывок %\t' + po.map(p => Math.round(p.vol / p.n * 100)).join('\t') + '\nмера\t' + po.map(p => (p.th / p.n).toFixed(1)).join('\t'));
}
