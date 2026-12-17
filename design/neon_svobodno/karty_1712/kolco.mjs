// Кольцо камней: n камней с шагом s (рад) вокруг (cx, cy) радиуса R, середина стены — угол g; ворота — напротив (у Маяка вторую половину стены даёт зеркало).
// node kolco.mjs <поле> <n> <s> — переписать камни поля в polya_chasy.json (Маяк: половина кольца; Караул: левое кольцо целиком).
import { readFileSync, writeFileSync } from 'node:fs';
export const kolco = (cx, cy, R, n, s, g, w, r) => Array.from({ length: n }, (_, i) => ({ cx, cy, R, f: +(g + (i - (n - 1) / 2) * s).toFixed(4), w, r }));
if (import.meta.url === `file://${process.argv[1]}`) { const [k, n, s] = process.argv.slice(2), F = new URL(process.env.POLYA || './polya_chasy.json', import.meta.url), J = JSON.parse(readFileSync(F)), p = J.spisok.find(q => q.k === k), a = p.sv.kamni[0];
  p.sv.kamni = kolco(a.cx, a.cy, a.R, +n, +s, Math.PI / 2, a.w, a.r); writeFileSync(F, JSON.stringify(J, null, 1) + '\n'); console.log(k, 'камней', n, 'шаг', s, 'ворота между центрами', (k === 'mayak' ? Math.PI - (n - 1) * s : 2 * Math.PI - (n - 1) * s).toFixed(3), 'рад'); }
