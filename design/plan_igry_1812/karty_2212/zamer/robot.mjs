// Замер «скучно ли» роботом-выпускником (копия хода из design/neon_svobodno/pervye_boi_1812/vypusknik.mjs, игру не трогает).
// node /tmp/karty/robot.mjs <места через запятую, напр. 1.3,4.2> [партий=60] [дрожь=0.15]
// Силы — как logi.js: искры на планетах и в полёте, раз в 2 с. Решилось — последняя выборка, где победитель ниже 55 % сил; удивление — смена лидера в последней трети.
const K = '/home/user/strategy-2d';
const { shag, poslat, zalp, bronya, vidno, pricel } = await import(K + '/proby/neon/svobodno/sim.js'), NT = await import(K + '/proby/neon/svobodno/natyag.js'), PU = await import(K + '/design/neon_svobodno/polya/pole_ur.mjs');
const { sily } = await import(K + '/proby/neon/svobodno/logi.js');
const { J, NJ, MESTA, klyuch, sobrat } = PU, UJ = J('urovni.json'), rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const [MS = '1.3', N0 = '60', R0 = '0.15'] = process.argv.slice(2), N = +N0, razb = +R0, DO = 120;
const med = a => { const s = a.filter(x => x != null).sort((p, q) => p - q); return s.length ? s[s.length >> 1] : null; }, pc = (a, b) => b ? Math.round(100 * a / b) + '%' : '—', r2 = x => x == null ? '—' : Math.round(x * 100) / 100;
function igra(M, seed) { const { S, P, nt } = sobrat(UJ, { ...MESTA[M], proigr: 0 }, seed, { th: null }), r = rng(seed * 7 + 3); P.svob.tetiva.vkl = true; let t = 1 + r(), yadro = 10, hodov = 0, silT = 0; const dol = [];
  while (!S.itog && S.t < DO) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); S.sob.length = 0; if (S.t >= silT) { const s = sily(S); dol.push([S.t, s[0] + s[1] ? s[0] / (s[0] + s[1]) : 0.5]); silT += 2; } if (S.itog) break; t -= 1 / 30; if (t > 0) continue; t = 2.2 * (0.6 + 0.8 * r());
    const hq2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), iz = S.doma.filter(d => d.vlad === 1 && d.n >= (d.tip === 'hq' ? yadro : 4)).sort((a, b) => b.n - a.n)[0]; if (!iz || !hq2) continue;
    const z = zalp(P, iz), dal = d => Math.hypot(d.x - iz.x, d.y - iz.y); let c = null;
    if (vidno(S, P, iz, hq2) && z >= 0.5 * hq2.n * bronya(S, P, hq2)) c = hq2;
    else { const vid = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq' && vidno(S, P, iz, d)).sort((a, b) => dal(a) - dal(b)); c = vid.find(d => d.n * bronya(S, P, d) < z) || vid.slice().sort((a, b) => a.n - b.n)[0] || (vidno(S, P, iz, hq2) ? hq2 : null); }
    const tk = c && pricel(S, P, iz, c) || c; if (c) { hodov++; poslat(S, P, iz.id, -1, false, { x: tk.x + razb * (r() + r() + r() - 1.5), y: tk.y + razb * (r() + r() + r() - 1.5) }); } S.sob.length = 0; }
  const T = S.t, pob = S.itog === 1 ? 1 : S.itog === 2 ? 2 : (dol.length && dol[dol.length - 1][1] >= 0.5 ? 1 : 2), za = d => pob === 1 ? d : 1 - d;
  let lid = 0, smen = 0, konec = 0, tr = 0; for (const [tt, d] of dol) { const l = d >= 0.55 ? 1 : d <= 0.45 ? 2 : 0; if (l && lid && l !== lid) { smen++; if (tt > T * 2 / 3) konec++; } if (l) lid = l; if (za(d) < 0.55) tr = tt; }
  let hv = T; for (let i = dol.length - 1; i >= 0; i--) { if (za(dol[i][1]) >= 0.65) hv = dol[i][0]; else break; }
  return { itog: S.itog, T, resh: tr / T, smen, udivl: konec > 0, pochti: Math.min(...dol.map(([, d]) => za(d))) < 0.4, hvost: (T - hv) / T, hodov }; }
const idx = Object.fromEntries(MESTA.map((m, i) => [klyuch(m), i]));
console.log('бой|партий|побед робота|ничьих(120 с)|конец мед, с|решилось мед доля|решено в 1/3|удивление в посл. трети|почти-проигрыш|хвост мед доля|ходов мед');
for (const m of MS.split(',')) { const M = idx[m]; if (M == null) { console.log(m, 'нет места'); continue; } const q = []; for (let s = 1; s <= N; s++) q.push(igra(M, s));
  console.log([m, N, pc(q.filter(x => x.itog === 1).length, N), pc(q.filter(x => !x.itog).length, N), r2(med(q.filter(x => x.itog).map(x => x.T))), r2(med(q.map(x => x.resh))), pc(q.filter(x => x.resh <= 1 / 3).length, N), pc(q.filter(x => x.udivl).length, N), pc(q.filter(x => x.pochti).length, N), r2(med(q.map(x => x.hvost))), med(q.map(x => x.hodov))].join('|')); }
