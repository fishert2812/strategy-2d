// Складывает выводы pohod80.mjs (по строке JSON на процесс): node itog80.mjs файл…
import fs from 'node:fs';
const A = {}; for (const f of process.argv.slice(2)) for (const l of fs.readFileSync(f, 'utf8').trim().split('\n')) { const o = JSON.parse(l); for (const M in o) { const a = A[M] || (A[M] = { k: o[M].k, n: 0, p1: 0, p3: 0, vz: 0, pop: 0, th: 0, t: [], dolgo: 0, igr: 0 }); for (const x of ['n', 'p1', 'p3', 'vz', 'pop', 'th', 'dolgo', 'igr']) a[x] += o[M][x]; a.t.push(...o[M].t); } }
const por = Object.keys(A).map(Number).sort((a, b) => (a >= 75 ? (a - 75) * 15 + 14.5 : a) - (b >= 75 ? (b - 75) * 15 + 14.5 : b)); let vse = 0, steny = [];
for (const M of por) { const a = A[M], pr = x => Math.round(100 * x / a.n); a.t.sort((x, y) => x - y); const p90 = a.t.length ? a.t[Math.floor(a.t.length * 0.9)] : 0;
  const zn = pr(a.p3) < 60 ? ' СТЕНА' : p90 > 120 || a.dolgo / a.igr > 0.1 ? ' ДОЛГО' : ''; if (zn) steny.push(a.k + zn);
  console.log(`${a.k.padEnd(5)} с первой ${String(pr(a.p1)).padStart(3)} % | за три ${String(pr(a.p3)).padStart(3)} % | за пять ${String(pr(a.vz)).padStart(3)} % | попыток ${(a.pop / a.n).toFixed(1)} | 90 % побед короче ${p90} с | мера ${(a.th / a.n).toFixed(2)}${zn}`); }
console.log('помечено:', steny.join(', ') || 'нет');
