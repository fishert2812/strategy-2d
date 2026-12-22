// След одной партии робота: поле на старте, силы сторон каждые 4 с, чем кончилось. node sled.mjs место [семя=1] [порог_Ядра=25]
import { fileURLToPath } from 'node:url';
const K = process.env.KOREN || fileURLToPath(new URL('../../..', import.meta.url));
const { shag, poslat, zalp, bronya, vidno, pricel } = await import(K + '/proby/neon/svobodno/sim.js'), NT = await import(K + '/proby/neon/svobodno/natyag.js'), PU = await import(K + '/design/neon_svobodno/polya/pole_ur.mjs');
const { J, NJ, MESTA, klyuch, sobrat } = PU, UJ = J('urovni.json'), rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const [M = 42, seed = 1, yadro = 25] = process.argv.slice(2).map(Number), { S, P, nt } = sobrat(UJ, { ...MESTA[M], proigr: 0 }, seed, { th: +(process.env.TH || 2) }), r = rng(seed * 7 + 3); P.svob.tetiva.vkl = true;
const vid = () => S.doma.map(d => `${d.vlad}${d.tip === 'hq' ? 'Я' : d.tip[3] || ''}${d.n.toFixed(0)}(${d.x.toFixed(1)};${d.y.toFixed(1)})`).join(' ');
console.log(klyuch(MESTA[M]), 'закон', S.zakon, 'доп', JSON.stringify(MESTA[M].dop || S.dop || null), 'цель', JSON.stringify(S.cel || null), 'ветер', S.veter && JSON.stringify(S.veter).slice(0, 80));
console.log('натяг', JSON.stringify(nt).slice(0, 400)); console.log('0с', vid());
let t = 1 + r(), sled = 4, vyst = 0, vrag = 0;
while (!S.itog && S.t < 150) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); for (const e of S.sob) if (e.t === 'zalp' && e.vlad === 2) vrag++; S.sob.length = 0; if (S.itog) break;
  if (S.t >= sled) { console.log(S.t.toFixed(0) + 'с', vid(), '| искр в полёте', S.iskry ? S.iskry.filter(i => i.vlad === 1).length + '/' + S.iskry.filter(i => i.vlad === 2).length : ''); sled += 4; }
  t -= 1 / 30; if (t > 0) continue; t = 2.2 * (0.6 + 0.8 * r());
  const hq2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), iz = S.doma.filter(d => d.vlad === 1 && d.n >= (d.tip === 'hq' ? yadro : 4)).sort((a, b) => b.n - a.n)[0]; if (!iz || !hq2) continue;
  const z = zalp(P, iz), dal = d => Math.hypot(d.x - iz.x, d.y - iz.y); let c = null;
  if (vidno(S, P, iz, hq2) && z >= 0.5 * hq2.n * bronya(S, P, hq2)) c = hq2;
  else { const v = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq' && vidno(S, P, iz, d)).sort((a, b) => dal(a) - dal(b)); c = v.find(d => d.n * bronya(S, P, d) < z) || v.slice().sort((a, b) => a.n - b.n)[0] || (vidno(S, P, iz, hq2) ? hq2 : null); }
  const tk = c && pricel(S, P, iz, c) || c; if (c) { vyst++; poslat(S, P, iz.id, -1, false, { x: tk.x + 0.15 * (r() + r() + r() - 1.5), y: tk.y + 0.15 * (r() + r() + r() - 1.5) }); } S.sob.length = 0; }
console.log('конец', S.t.toFixed(1) + 'с', 'итог', S.itog, vid(), '| ходов робота', vyst);
