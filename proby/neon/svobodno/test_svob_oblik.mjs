// Сторож облика боя для клетки сети (oblik.js; АРИЗ design/neon_svobodno/ocenka_2112/ariz_zvezda_bez_treh.md, раздел «Облик боя»).
// Пять разных боёв дают пять разных обликов; все числа от 0 до 1; старая победа без следа — null, а не нули.
// Самопроверка: если полную яму сделать 1 искру, бой с ямой 10 обязан стать «полным затмением» — проверка порядка ям должна это поймать.
// Запуск: node proby/neon/svobodno/test_svob_oblik.mjs. Меньше секунды.
import { readFileSync } from 'node:fs';
import { oblik, oblikPamyati, svetUzla, prirostUzla } from './oblik.js'; import { sledLuchshij } from './ocenka.js';
const K = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url), 'utf8')).svob.ocenka, plokho = [], nado = (ok, t) => { console.log((ok ? '  ok  ' : '  ПРОВАЛ  ') + t); if (!ok) plokho.push(t); };
const BOI = {
  vel: [{ s: Array(12).fill(0.4), y: 0 }, 28], // вёл весь бой и быстро
  rval: [{ s: [-0.3, -0.2, -0.4, -0.1, -0.2, -0.3, -0.4, -0.2, -0.1, -0.3, 0.2, 0.6], y: 0 }, 95], // вырвал в конце, долго
  yama: [{ s: [0.3, 0.2, -0.4, -0.5, -0.2, -0.3, -0.4, -0.2, -0.1, 0.3, 0.4, 0.6], y: 30 }, 70], // отыгрался из ямы 30
  melk: [{ s: [0.3, 0.2, -0.1, 0.2, 0.3, 0.1, 0.2, 0.3, 0.2, 0.3, 0.4, 0.6], y: 10 }, 60], // мелкая яма 10
  rovn: [{ s: [0.1, -0.1, 0.2, -0.2, 0.1, -0.1, 0.2, 0.1, -0.1, 0.2, 0.3, 0.5], y: 0 }, undefined], // качели, времени в записи нет
}, R = {}; for (const k in BOI) R[k] = oblik(BOI[k][0], BOI[k][1], 0, K);
console.log('ПАСПОРТ: заказано боёв 5 и старая победа; на деле: ' + Object.entries(R).map(([k, o]) => `${k} ${o ? [o.vel, o.yama, o.skoro, o.znak].map(v => v.toFixed(2)).join('/') : 'null'}`).join(', '));
nado(Object.values(R).every(o => o && ['vel', 'yama', 'skoro', 'konec', 'znak', 'sila', 'dno', 'dlit'].every(q => o[q] >= 0 && o[q] <= 1)), 'у пяти боёв все восемь чисел от 0 до 1');
nado(new Set(Object.values(R).map(o => [o.vel, o.yama, o.skoro, o.znak].map(v => v.toFixed(3)).join())).size === 5, 'пять разных боёв дают пять разных обликов');
nado(R.vel.vel === 1 && R.vel.yama === 0 && R.vel.skoro === 1 && R.vel.znak === 0.75, 'вёл весь бой за 28 с: крона полная, ядра нет, побег самый длинный');
nado(R.rval.vel < 0.25 && R.rval.znak === 0.25 && R.rval.skoro < 0.35 && R.rval.konec > 0.85 && R.vel.konec === 0 && R.yama.konec > 0.5 && R.yama.konec < R.rval.konec, `вырвал в конце за 95 с: крона редкая, побег короткий, верх взят в самом конце (${R.rval.konec.toFixed(2)}); у «вёл весь бой» 0, у ямы между ними`);
nado(R.yama.yama === 0.75 && R.yama.znak === 1 && R.melk.yama === 0.25 && R.melk.yama < R.yama.yama, 'яма 30 даёт ядро 0,75 и самый сильный знак; яма 10 — ядро 0,25');
nado(R.rovn.skoro === K.oblik.skoro_bez_vremeni && R.rovn.znak === 0.5, 'времени в записи нет: побег средний; качели — обычный бой');
nado(R.vel.sila > R.melk.sila && R.melk.sila > R.rval.sila && R.vel.dno === 0 && R.yama.dno === 1 && R.rovn.dno > 0.4 && R.rovn.dno < 0.8, `крона сильнее у того, кто давил (${R.vel.sila.toFixed(2)} > ${R.melk.sila.toFixed(2)} > ${R.rval.sila.toFixed(2)}); шрам ядра: нет у «вёл весь бой», полный у глубокого падения, средний у качелей`);
nado(R.vel.dlit < 0.15 && R.rval.dlit === 1 && R.vel.busin === 3 && R.rval.busin === 10 && R.rovn.busin === 0, 'хвост: 28 с — короткий, 3 бусины; 95 с — самый длинный, 10 бусин; без времени бусин нет');
nado(oblik(undefined, 40, 0, K) === null && oblik({ y: 5 }, 40, 0, K) === null && oblik({ s: [] }, 40, 0, K) === null, 'старая победа без следа: null, а не нули');
{ const Ks = { ...K, oblik: { ...K.oblik, yama_poln: 1 } }, a = oblik(BOI.melk[0], 60, 0, Ks), b = oblik(BOI.yama[0], 70, 0, Ks); nado(!(a.yama < b.yama), 'самопроверка: при полной яме в 1 искру мелкая и глубокая ямы неразличимы — сломанное число поймано'); }
// Память узла: 300 случайных цепочек побед одного боя. Ни одна черта узла не убывает, какой бы ни была следующая победа; порядок побед на итог не влияет.
{ let z = 7; const sl = () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, boj = () => { const a = sl() * 0.8 - 0.4, b = sl() * 0.6; return [Array.from({ length: 12 }, (_, i) => +(i === 11 ? 0.2 + sl() * 0.5 : a + b * i / 11 + (sl() - 0.5) * 0.3).toFixed(2)), Math.round(20 + sl() * 80)]; }, CH = ['vel', 'sila', 'dno', 'konec', 'dolgo', 'kosa', 'yama', 'skoro'];
  let ubyl = '', cep = 0, poryadok = 0, rost = 0;
  for (let c = 0; c < 300; c++) { const B = Array.from({ length: 2 + Math.floor(sl() * 6) }, boj), idti = L => { let m = null, pr = null, vr = 0; for (const [s, t] of L) { m = sledLuchshij(m, 'k', s, null, Math.min(...s), t); vr = vr ? Math.min(vr, t) : t; const o = oblikPamyati(m.k, vr, K); if (pr) for (const q of CH) if (o[q] < pr[q] - 1e-9) ubyl = ubyl || `${q}: ${pr[q]} → ${o[q]}`; if (pr && CH.some(q => o[q] > pr[q] + 1e-9)) rost++; pr = o; } return pr; };
    const a = idti(B), b = idti([...B].reverse()); cep++; if (CH.some(q => Math.abs(a[q] - b[q]) > 1e-9) || a.pobed !== B.length) poryadok++; }
  nado(!ubyl && cep === 300, `память узла: в 300 цепочках побед ни одна черта не убыла${ubyl ? ' — УБЫЛА ' + ubyl : ''}`); nado(!poryadok, `порядок побед на узел не влияет (расхождений ${poryadok})`); nado(rost > 100, `переигровка узел растит: прибавила хоть одну черту ${rost} раз`);
  const st = { s: [0.2, -0.3, ...Array(10).fill(0.2)], y: 0 }; nado(oblikPamyati(st, 50, K).pobed === 1 && oblikPamyati(st, 50, K).dno > 0.8 && oblikPamyati(null, 50, K) === null, 'запись без памяти (до версии 3.0) читается по своему следу; победа без следа — null');
  { const m1 = sledLuchshij(null, 'k', Array(12).fill(0.4), null, 0.1, 30), m2 = sledLuchshij(m1, 'k', [-0.3, ...Array(10).fill(-0.1), 0.3], null, -0.3, 90), o = oblikPamyati(m2.k, 30, K), lom = { ...m2.k, p: { ...m2.k.p, s: m2.k.s.map(() => -0.3) } }; nado(o.vel === 1 && o.dno > 0.8 && o.konec > 0.9 && o.dolgo === 1 && o.kosa === 10 && oblikPamyati(lom, 30, K).vel === 0, 'разгром, потом тяжёлая победа на волоске: крона осталась полной, коса из 10 узелков осталась, прибавились глубина падения и нить; самопроверка: стёртая память кроны поймана'); }
  // Свет узла для вида сети и прирост в миг возврата с боя: кадр прироста нигде не темнее «до», конец равен «после», вспышка есть и не выходит за 1
  { const m1 = sledLuchshij(null, 'k', [0.1, -0.2, ...Array(10).fill(0.15)], null, -0.2, 88), a = svetUzla(m1.k, 88, K), m2 = sledLuchshij(m1, 'k', Array(12).fill(0.3), null, 0.1, 41), b = svetUzla(m2.k, 41, K);
    nado(a && b && b.kosa > a.kosa && b.sila > a.sila && b.s.every((v, i) => v >= a.s[i] && v <= 1) && a.s[1] === K.oblik.svet_dno && svetUzla(null, 30, K) === null && svetUzla({ s: [] }, 30, K) === null, 'свет узла: быстрее и сильнее победил — коса длиннее, ткань светлее; часть, где не вёл, тусклая, но не чёрная; победа без следа — null');
    let nizhe = 0, pik = 0; for (let i = 0; i <= 50; i++) { const k = prirostUzla(a, b, i / 50, K); if (k.kosa < a.kosa - 1e-9 || k.sila < a.sila - 1e-9 || k.s.some((v, j) => v < a.s[j] - 1e-9 || v > 1)) nizhe++; pik = Math.max(pik, k.s[5] - b.s[5]); }
    const kon = prirostUzla(a, b, 1, K), nach = prirostUzla(a, b, 0, K), per = prirostUzla(null, b, 0, K), huzhe = prirostUzla(b, a, 0.5, K);
    nado(nizhe === 0 && pik > 0.02 && Math.abs(kon.kosa - b.kosa) < 1e-9 && kon.s.every((v, j) => Math.abs(v - b.s[j]) < 1e-9) && nach.s.every((v, j) => Math.abs(v - a.s[j]) < 1e-9) && nach.kosa === a.kosa, 'прирост узла: начало равно «до», конец равен «после», по дороге ничего не темнее «до», в пике свет ярче итога');
    nado(per.kosa === 0 && per.s.every(v => v === K.oblik.svet_dno) && prirostUzla(a, null, 0.5, K) === null && huzhe.s.some((v, j) => v < b.s[j]), 'первая победа растёт с нуля; самопроверка: перепутанные «до» и «после» дают кадр темнее начала — сторож это видит'); } }
console.log(plokho.length ? `test_svob_oblik: ПРОВАЛОВ ${plokho.length}` : 'test_svob_oblik: всё зелёное'); process.exit(plokho.length ? 1 : 0);
