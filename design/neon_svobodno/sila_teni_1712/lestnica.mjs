// Лестница силы тени на роботах (17.12): игрок-робот (сторона 1) играет N партий подряд против тени (рука Давида без шаржа, сторона 2).
// После каждой партии — шаг TEN.sila. Смотрим: к какой доле побед приходит игрок и где встаёт фора. node lestnica.mjs [партий=200]
// Игроки: «слабый» — рука Романа; «сильный» — та же рука, но её Ядро копит быстрее (фора игрока 1,5). Цели: 0,4 (счёт 16.12) и 0,5.
import fs from 'node:fs';
const K = new URL('../../../proby/neon/svobodno/', import.meta.url), { novayaPartiya, shag } = await import(K + 'sim.js'), { primenit } = await import(K + 'opyty.js'), ZH = await import(K + 'zhivoj.js'), TEN = await import(K + 'ten.js');
const J = f => JSON.parse(fs.readFileSync(new URL(f, K), 'utf8')), D = J('neon.json'), Zh = J('zhivye.json'), N = +(process.argv[2] || 200);
const P = primenit(D, { ...Object.fromEntries(D.onlajn.vkl.map(k => [k, true])), svob: true, sv_tetiva: true, um: true }), Z = P.svob.zhivoj, Zt = Z.ten, ten = { ...Zh.david, tochno: true };
export function seriya(silaIgroka, cel, n = N, semya0 = 1) { let pam = { zh: [], ps: 40, pob: Math.round(40 * (1 - cel)) }; const hod = [];
  for (let i = 0; i < n; i++) { const S = novayaPartiya(P, semya0 * 100003 + i * 7919, 0); S.botT = 1e12; const a = ZH.nachalo(Z, Zh.roman, S, 1), b = ZH.nachalo(Z, ten, S, 2); a.fora = silaIgroka; b.fora = TEN.fora(pam, Zt);
    while (!S.itog && S.t < 240) { shag(S, P, 1 / 30); S.sob.length = 0; ZH.shag(a, S, P, 1 / 30); ZH.shag(b, S, P, 1 / 30); S.sob.length = 0; }
    const pob = S.itog === 1; hod.push([pob, b.fora]); pam = { ...pam, fora: TEN.sila(pam, pob, Zt) }; }
  const hv = hod.slice(Math.floor(n / 4)), d = hv.filter(q => q[0]).length / hv.length, f = hv.reduce((s, q) => s + q[1], 0) / hv.length, sg = Math.sqrt(hv.reduce((s, q) => s + (q[1] - f) ** 2, 0) / hv.length); return { dolya: d, fora: f, sg, perv: hod.slice(0, 10).filter(q => q[0]).length }; }
if (process.argv[1].endsWith('lestnica.mjs')) { const st = ['игрок | цель | доля побед после разгона | средняя фора тени (разброс) | побед в первых 10'];
  for (const [im, s] of [['слабый', 0], ['сильный', 1.5]]) for (const cel of [0.4, 0.5]) { const r = seriya(s, cel); st.push(`${im} | ${cel} | ${r.dolya.toFixed(2)} | ${r.fora.toFixed(2)} (±${r.sg.toFixed(2)}) | ${r.perv}`); }
  for (const [im, s] of [['слабый', 0], ['сильный', 1.5]]) { let p = 0; const n = 80; for (let i = 0; i < n; i++) { const S = novayaPartiya(P, 555 + i * 7919, 0); S.botT = 1e12; const a = ZH.nachalo(Z, Zh.roman, S, 1), b = ZH.nachalo(Z, ten, S, 2); a.fora = s; b.fora = 1; while (!S.itog && S.t < 240) { shag(S, P, 1 / 30); S.sob.length = 0; ZH.shag(a, S, P, 1 / 30); ZH.shag(b, S, P, 1 / 30); S.sob.length = 0; } if (S.itog === 1) p++; } st.push(`${im} | без лестницы, фора 1 | ${(p / n).toFixed(2)} | 1.00 | —`); }
  console.log(st.join('\n')); fs.writeFileSync(new URL('lestnica.txt', import.meta.url), st.join('\n') + '\n'); }
