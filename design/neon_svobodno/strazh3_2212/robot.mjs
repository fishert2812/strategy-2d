// Замер стража 3 «Свободного выстрела» роботами на правилах игры (sim.js, natyag.js, «Мерка» через polya/pole_ur.mjs → sobrat). АРИЗ: ../ariz_strazh3_2212.md.
// Ход робота — копия design/plan_igry_1812/karty_2212/zamer/robot.mjs (выпускник). Добавлено: поле-кандидат из файла, второе поле стража, робот «сильный»
// (две планеты за жест, пауза 1,5 с — темп Романа в журналах av4q9etw), робот «с рукой» (в отсчёт обмена шлёт залпы со всех своих планет — момент руки),
// счёт обмена и смен лидера по искрам и по планетам.
//   node robot.mjs <кандидат.json|main> [партий=60] [поле: 1|2] [робот: srednij|silnyj|novichok] [рука: 0|1] [мера th=нет]
// Кандидат — объект стража целиком (как в urovni.json → strazhi[2]). «Дирижёра» и «Зеркала» здесь нет: их меряет стенд браузера (brauzer.mjs).
import { readFileSync } from 'node:fs';
const K = new URL('../../../', import.meta.url).pathname;
const { shag, poslat, zalp, bronya, vidno, pricel } = await import(K + 'proby/neon/svobodno/sim.js'), NT = await import(K + 'proby/neon/svobodno/natyag.js'), PU = await import(K + 'design/neon_svobodno/polya/pole_ur.mjs');
const { sily } = await import(K + 'proby/neon/svobodno/logi.js');
const { J, NJ, MJ, MESTA, sobrat } = PU, UJ = J('urovni.json'), rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
const [KAND = 'main', N0 = '60', POLE = '1', ROB = 'srednij', RUKA = '0', TH = ''] = process.argv.slice(2), N = +N0, DO = 120;
if (KAND !== 'main') UJ.strazhi[2] = JSON.parse(readFileSync(KAND)); if (process.env.TRUD != null) MJ.trudnost_ur['с3'] = +process.env.TRUD;
const R = { srednij: { pauza: 2.2, ruki: 1, razb: 0.15 }, silnyj: { pauza: 1.5, ruki: 2, razb: 0.15 }, novichok: { pauza: 1.9, ruki: 1, razb: 0.25, nov: true } }[ROB];
const med = a => { const s = a.filter(x => x != null).sort((p, q) => p - q); return s.length ? s[s.length >> 1] : null; }, pc = (a, b) => b ? Math.round(100 * a / b) + '%' : '—', r1 = x => x == null ? '—' : Math.round(x * 10) / 10;
function cel(S, P, iz, hq2) { const z = zalp(P, iz), dal = d => Math.hypot(d.x - iz.x, d.y - iz.y);
  if (vidno(S, P, iz, hq2) && z >= 0.5 * hq2.n * bronya(S, P, hq2)) return hq2;
  const vid = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq' && vidno(S, P, iz, d)).sort((a, b) => dal(a) - dal(b)); return vid.find(d => d.n * bronya(S, P, d) < z) || vid.slice().sort((a, b) => a.n - b.n)[0] || (vidno(S, P, iz, hq2) ? hq2 : null); }
function strelyat(S, P, iz, c, r) { const tk = c && pricel(S, P, iz, c) || c; return !!c && poslat(S, P, iz.id, -1, false, { x: tk.x + R.razb * (r() + r() + r() - 1.5), y: tk.y + R.razb * (r() + r() + r() - 1.5) }); }
function igra(seed) { const M = MESTA.findIndex(m => m.boss === 3), { S, P, nt } = sobrat(UJ, { ...MESTA[M], proigr: 0, faza: +POLE - 1 }, seed, { th: TH === '' ? null : +TH }), r = rng(seed * 7 + 3); P.svob.tetiva.vkl = true;
  let t = 1 + r(), hodov = 0, silT = 0, obm = null, ruka = 0, obmDol = null; const dol = [], pl = [], x = nt.mk && nt.x;
  while (!S.itog && S.t < DO) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); for (const e of S.sob) { if (e.tip === 'obmen_skoro') { const s = sily(S); obmDol = s[0] / (s[0] + s[1]); } if (e.tip === 'obmen' && obm == null) obm = S.t; } S.sob.length = 0;
    if (S.t >= silT) { const s = sily(S); dol.push([S.t, s[0] + s[1] ? s[0] / (s[0] + s[1]) : 0.5]); pl.push(Math.sign(s[2] - s[3])); silT += 2; } if (S.itog) break;
    const hq2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2); if (!hq2) continue;
    // Момент руки: последние RUKA_S секунд отсчёта обмена — раз в 0,4 с залп с каждой своей планеты в его Ядро (или в ближнюю его планету): числа в полёте обмен не трогает.
    if (+RUKA && S.obOtschet != null && S.obOtschet <= +(process.env.RUKA_S || 1.2)) { if (S.t >= ruka) { ruka = S.t + 0.4; for (const iz of S.doma.filter(d => d.vlad === 1 && d.n >= 2)) if (strelyat(S, P, iz, vidno(S, P, iz, hq2) ? hq2 : cel(S, P, iz, hq2), r)) hodov++; } continue; }
    t -= 1 / 30; if (t > 0) continue; t = R.pauza * (0.6 + 0.8 * r());
    if (R.nov) { const hq = S.doma.find(d => d.tip === 'hq' && d.vlad === 1), moi = S.doma.filter(d => d.vlad === 1 && d.n >= 2); if (!hq || !moi.length) continue; const iz = hq.n >= 2 && r() < 0.8 ? hq : moi.sort((a, b) => b.n - a.n)[0];
      const ch = S.doma.filter(d => d.vlad !== 1).sort((a, b) => Math.hypot(a.x - iz.x, a.y - iz.y) - Math.hypot(b.x - iz.x, b.y - iz.y))[0]; if (ch && poslat(S, P, iz.id, -1, false, { x: ch.x + (r() - 0.5) * 0.5, y: ch.y + (r() - 0.5) * 0.5 })) hodov++; continue; }
    for (const iz of S.doma.filter(d => d.vlad === 1 && d.n >= (d.tip === 'hq' ? 10 : 4)).sort((a, b) => b.n - a.n).slice(0, R.ruki)) if (strelyat(S, P, iz, cel(S, P, iz, hq2), r)) hodov++; }
  const T = S.t, pob = S.itog === 1 ? 1 : S.itog === 2 ? 2 : (dol.length && dol[dol.length - 1][1] >= 0.5 ? 1 : 2), za = d => pob === 1 ? d : 1 - d;
  let lid = 0, smen = 0, tr = 0; for (const [tt, d] of dol) { const l = d >= 0.55 ? 1 : d <= 0.45 ? 2 : 0; if (l && lid && l !== lid) smen++; if (l) lid = l; if (za(d) < 0.55) tr = tt; }
  let lp = 0, smenP = 0; for (const l of pl) { if (l && lp && l !== lp) smenP++; if (l) lp = l; }
  const v = (a, b) => { const q = dol.filter(([tt]) => tt >= a && tt <= b).map(([, d]) => d); return q.length ? Math.max(...q) : null; };
  return { itog: S.itog || 0, T, resh: tr / T, smen, smenP, obm, obmDol, hodov, d0: dol[0][1], d10_20: v(10, 20), d20_30: v(20, 30), x }; }
const q = []; for (let s = 1; s <= N; s++) q.push(igra(s)); const ob = q.filter(x => x.obm != null), pb = q.filter(x => x.itog === 1), mne = ob.filter(x => x.obmDol < 0.5);
console.log(`страж 3, поле ${POLE}, кандидат ${KAND.split('/').pop()}, робот ${ROB}${+RUKA ? ' с рукой' : ''}, мера ${TH === '' ? 'нет (0)' : TH}, натяг x ${r1(q[0].x)}, партий ${N}`);
console.log('побед|ничьих 120 с|поражений раньше 20 с|конец мед, с|победа мед, с|обмен был|обмен мед, с|обмен в мою пользу|побед среди партий с обменом|побед без обмена|решено в первой трети|смена лидера по искрам|смена лидера по планетам|доля моя 0 с|макс. доля 10–20 с мед|ходов мед');
console.log([pc(pb.length, N), pc(q.filter(x => !x.itog).length, N), pc(q.filter(x => x.itog === 2 && x.T < 20).length, N), r1(med(q.map(x => x.T))), r1(med(pb.map(x => x.T))), pc(ob.length, N), r1(med(ob.map(x => x.obm))), pc(mne.length, N), pc(ob.filter(x => x.itog === 1).length, ob.length), pc(q.filter(x => x.obm == null && x.itog === 1).length, N - ob.length), pc(q.filter(x => x.resh <= 1 / 3).length, N), pc(q.filter(x => x.smen > 0).length, N), pc(q.filter(x => x.smenP > 0).length, N), r1(q[0].d0 * 100) + '%', r1(med(q.map(x => x.d10_20)) * 100) + '%', med(q.map(x => x.hodov))].join('|'));
