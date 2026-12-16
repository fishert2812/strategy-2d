// Проверка «бюджета удивления» на живых партиях: среднее Σ(Δp)² (со скачком к итогу) против p0·(1−p0).
import { pisma, tochki, podognatP } from './dannye.mjs';
const vse = pisma();
const s = vse.filter(g => g.log && g.r && g.m.log.sily.length >= 3); for (const g of s) { g.q = tochki(g.m.log); g.pob = g.itog === 1 ? 1 : 0; }
podognatP(s, 'M1');
let S = 0, p0s = 0, pob = 0, kon = 0, pozd = 0;
for (const g of s) { const p = [...g.p, g.pob]; let x = 0, tret = 0; for (let i = 1; i < p.length; i++) { const d = (p[i] - p[i - 1]) ** 2; x += d; if (i > p.length * 2 / 3) tret += d; } S += x; p0s += g.p[0]; pob += g.pob; kon += (g.pob - g.p[g.p.length - 1]) ** 2; pozd += x ? tret / x : 0; }
const n = s.length, p0 = p0s / n, w = pob / n;
console.log(`партий ${n} · доля побед ${w.toFixed(3)} · средняя p в начале ${p0.toFixed(3)}`);
console.log(`бюджет по теореме: доля·(1−доля) = ${(w * (1 - w)).toFixed(3)} · потрачено на деле, среднее Σ(Δp)² = ${(S / n).toFixed(3)} · из него последний скачок к итогу ${(kon / n).toFixed(3)}`);
console.log(`доля удивления в последней трети партии, среднее ${(pozd / n).toFixed(2)}`);
