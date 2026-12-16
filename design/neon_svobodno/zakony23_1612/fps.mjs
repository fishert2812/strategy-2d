// F: кадры в секунду за 30 с партии (requestAnimationFrame в headless Chromium, 390×844 dpr 2). node fps.mjs '<галочки>' <имя> [месть: 1 — сначала проиграть, кадры считаются в партии мести]
import { zapusk } from './obsh.mjs';
const G = JSON.parse(process.argv[2]), IM = process.argv[3], Z = await zapusk(G), { ev, zhdi, zhdatT, esche } = Z;
if (process.argv[4] === '1') { await zhdatT(0.5); await ev(() => window.__neon.konec(2)); await esche(); }
await zhdatT(0.3);
await ev(() => { const R = window.__F = { n: 0, dl: [], t0: performance.now(), st0: window.__neon.S.t }; let p = performance.now(); (function f(t) { R.n++; R.dl.push(t - p); p = t; if (!R.stop) requestAnimationFrame(f); })(p); });
const w = Date.now(); await zhdi(30000);
const r = await ev(() => { const R = window.__F; R.stop = true; const s = (performance.now() - R.t0) / 1000, d = R.dl.slice(1).sort((a, b) => a - b); return { fps: +(R.n / s).toFixed(1), p95_ms: +d[Math.floor(d.length * 0.95)].toFixed(1), dolshe50ms: d.filter(x => x > 50).length, igra_s: +(window.__neon.S.t - R.st0).toFixed(1), itog: window.__neon.S.itog, mest: window.__neon.S.mest || null, duel: !!window.__neon.P.svob.duel_zakonov.vkl }; });
console.log(IM, JSON.stringify(r), 'ошибок', Z.osh.length); await Z.zakryt();
