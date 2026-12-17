// Куда целил соперник, когда Ядро новичка пало: node sled_cel.mjs [место=3] [партий=100]
import { shag, poslat } from '../../../proby/neon/svobodno/sim.js';
import * as NT from '../../../proby/neon/svobodno/natyag.js';
import { J, NJ, MESTA, klyuch, sobrat } from '../polya/pole_ur.mjs';
const [M = 3, N = 100] = process.argv.slice(2).map(Number), UJ = J('urovni.json'), rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; const st = { por: 0, bil: 0, uch: 0, pozdno: 0, celHq: 0, celDr: 0 };
for (let seed = 1; seed <= N; seed++) { const { S, P, nt } = sobrat(UJ, MESTA[M], seed), r = rng(seed * 7 + 3); P.svob.tetiva.vkl = true; let t = 1 + r(); const vHq = {};
  while (!S.itog && S.t < 240) { const pered = S.voiny.length; shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); S.sob.length = 0;
    for (const w of S.voiny) if (w.vlad === 2 && !w._m) { w._m = 1; const k = w.cel != null ? w.cel : w.v; vHq[k] = (vHq[k] || 0) + 1; }
    if (S.itog) break; const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1);
    t -= 1 / 30; if (t <= 0) { t = 2.2 * (0.6 + 0.8 * r()); const moi = S.doma.filter(d => d.vlad === 1 && d.n >= 2); if (!moi.length) continue; const iz = hq && hq.n >= 2 && r() < 0.3 ? hq : moi.sort((a, b) => b.n - a.n)[0];
      const ch = S.doma.filter(d => d.vlad !== 1).sort((a, b) => Math.hypot(a.x - iz.x, a.y - iz.y) - Math.hypot(b.x - iz.x, b.y - iz.y)).slice(0, 3).sort((a, b) => a.n - b.n)[0]; if (ch) poslat(S, P, iz.id, -1, false, { x: ch.x, y: ch.y }); S.sob.length = 0; } }
  if (S.itog === 2) { st.por++; if (S.bilYadro) st.bil++; if (P.uchenik != null) st.uch++; if (S.t >= (P.uchenik || 0)) st.pozdno++; if (seed <= 3) console.log('  партия', seed, 't', S.t.toFixed(1), 'bilYadro', !!S.bilYadro, 'искры соперника по целям', JSON.stringify(vHq), 'ключи искры', Object.keys(S.voiny[0] || {}).join(',')); } }
console.log(klyuch(MESTA[M]), JSON.stringify(st));
