// Сторож стража 3 (23.12; АРИЗ design/neon_svobodno/ariz_skrytye_zakony_2312.md).
// До 23.12 дверью боя был «Великий обмен» (ariz_strazh3_2212.md). Двое слепых новичков его причину до обмена не поняли, поэтому обмен снят, дверь теперь видимая: Червоточина.
// Без браузера (≈20 с): 1) обмена нет, пара дверей стоит на обоих полях; 2) робот-выпускник берёт стража в 55–85 % партий, дверью проходят не реже 30 %;
// 3) трудность стража 3 в «Мерке» не «очень легко». Самопроверка: страж с включённым обменом обязан быть пойман.
// node proby/neon/svobodno/test_svob_strazh3.mjs
import { J, MJ, RAW, MESTA, sobrat } from '../../../design/neon_svobodno/polya/pole_ur.mjs';
import { shag, poslat, zalp, bronya, vidno, pricel } from './sim.js';
import * as NT from './natyag.js'; import * as MK from './merka.js';
const NJ = J('natyag.json'), UJ = J('urovni.json'), UK = J('urovni_k.json'), M3 = MESTA.find(m => m.boss === 3), rng = s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
let oshibok = 0, shagov = 0; const pasp = [], ok = (u, t) => { shagov++; if (!u) { oshibok++; console.log('  ПРОВАЛ: ' + t); } }, pc = x => Math.round(100 * x) + ' %';
const partiya = (faza, seed) => { const q = sobrat(UJ, { ...M3, proigr: 0, faza }, seed, { th: null }); q.P.svob.tetiva.vkl = true; return q; };
// 1. Скрытого обмена у стража нет, дверь (Червоточина) стоит на обоих полях; в запасном файле уровней то же.
const S3 = UJ.strazhi[2], dveri = q => q.S.doma.filter(d => d.tip === 'chervo');
ok(JSON.stringify(UK.strazhi[2]) === JSON.stringify(S3), 'urovni_k.json: страж 3 не тот, что в urovni.json');
const beda = q => [q.P.obmen && 'обмен включён', dveri(q).length !== 2 && `дверей ${dveri(q).length}, нужна пара`].filter(Boolean);
for (const faza of [0, 1]) ok(!beda(partiya(faza, 1)).length, `страж 3, поле ${faza + 1}: ${beda(partiya(faza, 1)).join(', ')}`);
{ const q = partiya(0, 1); q.P.obmen = { ...RAW.obmen }; ok(beda(q).length === 1, 'самопроверка: страж с включённым обменом не пойман'); }
pasp.push(`обмен у стража 3: заказано нет — вышло нет; двери: заказано пара на поле — вышло ${[0, 1].map(f => dveri(partiya(f, 1)).length).join(' и ')}`);
// 3. Робот-выпускник (ход — design/plan_igry_1812/karty_2212/zamer/robot.mjs): раз в 2,2 с одна планета, дрожь 0,15.
function robot(seed) { const { S, P, nt } = partiya(0, seed), r = rng(seed * 7 + 3); let t = 1 + r(), skoro = null;
  while (!S.itog && S.t < 120) { shag(S, P, 1 / 30); NT.shag(NJ, nt, S, P, 1 / 30); for (const e of S.sob) if (e.tip === 'skachok') skoro = 1; S.sob.length = 0; if (S.itog) break; t -= 1 / 30; if (t > 0) continue; t = 2.2 * (0.6 + 0.8 * r());
    const hq2 = S.doma.find(d => d.tip === 'hq' && d.vlad === 2), iz = S.doma.filter(d => d.vlad === 1 && d.n >= (d.tip === 'hq' ? 10 : 4)).sort((a, b) => b.n - a.n)[0]; if (!iz || !hq2) continue;
    const z = zalp(P, iz), dal = d => Math.hypot(d.x - iz.x, d.y - iz.y); let c = null;
    if (vidno(S, P, iz, hq2) && z >= 0.5 * hq2.n * bronya(S, P, hq2)) c = hq2;
    else { const vid = S.doma.filter(d => d.vlad !== 1 && d.tip !== 'hq' && vidno(S, P, iz, d)).sort((a, b) => dal(a) - dal(b)); c = vid.find(d => d.n * bronya(S, P, d) < z) || vid.slice().sort((a, b) => a.n - b.n)[0] || (vidno(S, P, iz, hq2) ? hq2 : null); }
    const tk = c && pricel(S, P, iz, c) || c; if (c) poslat(S, P, iz.id, -1, false, { x: tk.x + 0.15 * (r() + r() + r() - 1.5), y: tk.y + 0.15 * (r() + r() + r() - 1.5) }); S.sob.length = 0; }
  return { pobeda: S.itog === 1, dver: skoro != null }; }
{ const N = 60; let p = 0, d = 0; for (let s = 1; s <= N; s++) { const q = robot(s); p += q.pobeda; d += q.dver; } p /= N; d /= N;
  ok(p >= 0.55 && p <= 0.85, `робот-выпускник берёт стража 3 в ${pc(p)} партий, цель стража 55–85 % (ни стены, ни пустой победы)`); ok(d >= 0.3, `дверью проходят в ${pc(d)} партий, нужно не меньше 30 %`);
  pasp.push(`робот-выпускник, ${N} партий: заказано побед 55–85 % и дверь в деле ≥ 30 % — вышло ${pc(p)} и ${pc(d)}`); }
// 4. Трудность стража 3 в «Мерке»: прежнее −4,5 («очень легко») снято с игры с автоприцелом и ставило натяг 3,2–5,1 бою, который живой игрок не взял с шести попыток.
{ const tr = MJ.trudnost_ur['с3'], x = MK.natyag(MJ, 0, 'boss', MK.trudnost(MJ, 18, 'b', 'с3'), 0, 9);
  ok(tr >= -1 && tr <= 3 && x < 1, `merka.json → trudnost_ur с3 = ${tr}: нужна в −1…3 (натяг новичку-нулю меньше 1), натяг вышел ${x.toFixed(2)}`);
  pasp.push(`трудность стража 3: заказано не «очень легко» — вышло ${tr}, натяг при мере 0 ${x.toFixed(2)} (было −4,5 и 3,1)`); }
console.log('ПАСПОРТ: ' + pasp.join('; '));
console.log(oshibok ? `test_svob_strazh3: ПРОВАЛ, ошибок ${oshibok} из ${shagov}` : `test_svob_strazh3: ок, проверок ${shagov}`); process.exit(oshibok ? 1 : 0);
