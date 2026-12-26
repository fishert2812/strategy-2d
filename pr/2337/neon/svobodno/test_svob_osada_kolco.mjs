// svob_osada_kolco: кольцо осады у Ядра честное (design/skrytye_pravila_2512/ariz_osada_kolco.md).
// Знак берёт меру из sim.js → osadaMera. Требуем на настоящих партиях роботов: мера меньше 1 тогда и только тогда,
// когда правило осады двигает меру стороны (osadaIdet); мера не меняет состояние партии; при выключенном правиле знака нет.
// Самопроверка: мера, считающая и летящие искры (так врала засечка полосы в пачке 22), обязана разойтись с правилом.
import { readFileSync } from 'node:fs';
const RAW = JSON.parse(readFileSync(new URL('./neon.json', import.meta.url), 'utf8')), SIM = await import('./sim.js'), { vybrat, primenit } = await import('./opyty.js'), P = primenit(RAW, vybrat(RAW.opyty, {}, null));
const { novayaPartiya, shag, botHod, osadaIdet, osadaMera } = SIM;
let plohih = 0, proverok = 0; const ok = (u, s) => { proverok++; if (!u) { plohih++; console.log('  ПРОВАЛ: ' + s); } };
const O = P.svob.osada, K = P.svob.vid.brosok.osada;
ok(O && O.vkl, 'правило осады выключено — проверять нечего'); ok(K && K.zaranee > 1 && K.hod > 0 && K.vsp.length === 3, 'нет чисел кольца в neon.json → svob.vid.brosok.osada');
const lozh = S => { const s = [0, 0, 0]; for (const d of S.doma) if (d.vlad) s[d.vlad] += Math.max(0, d.n); for (const w of S.voiny) s[w.vlad] += 1; return [9, s[1] / (O.dolya * s[2] || 1e-9), s[2] / (O.dolya * s[1] || 1e-9)]; };
let kadrov = 0, osad = 0, rasx = 0, rasxL = 0, tron = 0;
for (let seed = 1; seed <= 12; seed++) { const S = novayaPartiya(P, 7700 + seed);
  for (let i = 0; i < 30 * 90 && !S.itog; i++) { if (i % 45 === 0) botHod(S, P, 1); shag(S, P, 1 / 30);
    if (i % 6) continue; const do_ = JSON.stringify(S.osada), m = osadaMera(S, P), idet = osadaIdet(S, P), l = lozh(S); if (JSON.stringify(S.osada) !== do_) tron++;
    for (const k of [1, 2]) { kadrov++; if (idet[k]) osad++; if ((m[k] < 1) !== !!idet[k]) rasx++; if ((l[k] < 1) !== !!idet[k]) rasxL++; } } }
console.log(`  паспорт: партий 12, замеров ${kadrov}, из них в осаде ${osad}, расхождений меры с правилом ${rasx}, мера тронула партию ${tron} раз; ложная мера (с летящими) разошлась ${rasxL} раз`);
ok(kadrov > 2000, 'мало замеров: ' + kadrov); ok(osad > 20, 'осада в партиях почти не случалась, сравнивать не с чем: ' + osad);
ok(rasx === 0, `кольцо врёт: мера и правило разошлись ${rasx} раз`); ok(tron === 0, 'мера меняет состояние партии');
{ const P2 = JSON.parse(JSON.stringify(P)); P2.svob.osada.vkl = false; const S = novayaPartiya(P2, 3); const m = osadaMera(S, P2); ok(m[1] >= 9 && m[2] >= 9, 'правило выключено, а мера зовёт кольцо'); }
ok(rasxL > 0, 'самопроверка: ложная мера не дала расхождений');
console.log(plohih ? `svob_osada_kolco: КРАСНО, провалов ${plohih} из ${proverok}` : `svob_osada_kolco: ок, проверок ${proverok}`); process.exit(plohih ? 1 : 0);
