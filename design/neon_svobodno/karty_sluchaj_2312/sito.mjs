// Сито случайных карт: каждую карту играют роботы дуэли (../duel) разными стилями, обеими сторонами. Плохие зёрна в игру не едут.
// node sito.mjs <от> <до> <вывод.jsonl> [игр на карту = 10] — меряет зёрна от..до (4 запуска рядом = 4 ядра).
// node sito.mjs --itog <файл.jsonl…> [--zapisat] — отбор по порогам (POROG) и сводка; --zapisat кладёт запас и сверку в karty.json.
// VKL=галочка,галочка перед командой — те же роботы с этими галочками, например VKL=sv_pravila17.
// node sito.mjs --polya <вывод.jsonl> — те же мерки на ручных полях «Вдвоём» и на старом случае: с чем сравнивать.
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { play } from '../duel/strat.mjs';
import * as SIM from '../../../proby/neon/svobodno/sim.js';
import { sozdat } from '../../../proby/neon/svobodno/karty.js';
import { vybrat, primenit } from '../../../proby/neon/svobodno/opyty.js';
const B = new URL('../../../proby/neon/svobodno/', import.meta.url), J = f => JSON.parse(readFileSync(new URL(f, B)));
const RAW = J('neon.json'), KJ = J('karty.json'), K = sozdat(KJ);
export const POROG = { dlina: [18, 80], dolgo: 110, resh_min: 0.25, rano_max: 0.5, smen_min: 0.4, storona: [0.2, 0.8], zakon: 0.3 };
// пороги строже ручных полей «Вдвоём»: «Карусель» 19 с, «Две крепости» 15 с и 0,15 смены, «Турникет» 0,35 смены (node sito.mjs --polya). Робот стреляет втрое чаще человека: его 20 с — это 35–45 с живого боя
const PARY = [['adapt', 'adapt'], ['adapt', 'igla'], ['counter', 'adapt'], ['veer', 'adapt'], ['chit', 'counter']];
const SOB = { sv_kleshchi: 'kleshchi', sv_volosok: 'volosok', syurpriz: 'podarok', sv_dvojnik: 'dvojnik' };
export function chisla(k) { const vkl = vybrat(RAW.opyty, {}, k.zakony.find(z => RAW.opyty.some(o => o.k === z && o.zakon)) || null); vkl.sv_vecher = false; if (process.env.VKL) for (const g of process.env.VKL.split(',')) vkl[g] = true; for (const z of k.zakony) vkl[z] = true;
  const P = primenit(RAW, vkl); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; if (k.doma) { P.ur = { doma: k.doma, chervo: null, yadro: k.yadro || 0 }; P.svUr = k.sv; } return P; }
export function merit(k, igr = 10, seed0 = 7000) { const o = { T: [], w: [0, 0, 0], smen: [], resh: [], rano: 0, sob: {}, pervyj: [] };
  for (let i = 0; i < igr; i++) { const [a, b] = PARY[(i >> 1) % PARY.length], sw = i & 1, P = chisla(k), L = []; let sled = 0, sob = new Set(), pz = null;
    P.__nabl = S => { for (const e of S.sob) { sob.add(e.tip); if (pz == null && e.tip === 'zahvat') pz = S.t; } if (S.t >= sled) { sled += 1; const x = SIM.sila(S, 1), y = SIM.sila(S, 2); L.push(x / (x + y || 1)); } };
    const r = sw ? play(seed0 + i, b, a, P, 120) : play(seed0 + i, a, b, P, 120), T = r.t; o.T.push(+T.toFixed(1)); o.w[r.itog || 0]++; if (pz != null) o.pervyj.push(+pz.toFixed(1));
    let lid = 0, sm = 0, posl = 0; L.forEach((d, j) => { const q = d > 0.55 ? 1 : d < 0.45 ? 2 : 0; if (q && q !== lid) { if (lid) sm++; lid = q; } const pob = r.itog === 1 ? d : 1 - d; if (pob < 0.55) posl = j; }); const re = L.length ? posl / L.length : 0; o.smen.push(sm); o.resh.push(+re.toFixed(2)); if (re < 0.34) o.rano++; for (const e of sob) o.sob[e] = (o.sob[e] || 0) + 1;
    if (i === 3 && (o.w[0] || Math.max(...o.T) > POROG.dolgo || med(o.T) < POROG.dlina[0] * 0.8 || !sr(o.smen))) break; } // карта уже плоха: дальше не играем
  return o; }
function med(a) { const s = [...a].sort((x, y) => x - y); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : 0; }
function sr(a) { return a.reduce((x, y) => x + y, 0) / (a.length || 1); }
// Залп из Ядра через портал приходит в чужое Ядро: бой кончается первым касанием (23.12, нашла приёмка). Роботы так не играют, поэтому смотрим путь, а не бой
export function portalVYadro(k) { if (!k.sv || !(k.sv.portaly || []).length) return false; const P = chisla(k), S = SIM.novayaPartiya(P, 7, 0); return S.portaly.some(q => [0, 2, 4, 6, 8, 10, 12].some(t => SIM.luch(S, P, S.doma[0], q.x, q.y, -1, null, t).dom === 1)); }
export function sud(k, o) { const n = o.T.length, p = [], P = POROG; const T = med(o.T); if (o.w[0]) p.push('ничья'); if (T < P.dlina[0]) p.push('коротко'); if (T > P.dlina[1] || o.T.some(t => t > P.dolgo)) p.push('долго'); if (o.rano / n > P.rano_max) p.push('решено рано'); if (med(o.resh) < P.resh_min) p.push('решено рано'); if (sr(o.smen) < P.smen_min) p.push('лидер один'); const w = o.w[1] / n; if (w < P.storona[0] || w > P.storona[1]) p.push('сторона'); if (!o.pervyj.length) p.push('нет захвата'); if (portalVYadro(k)) p.push('портал в Ядро'); for (const z of k.zakony) if (SOB[z] && (o.sob[SOB[z]] || 0) / n < P.zakon) p.push('закон молчит: ' + z); return [...new Set(p)]; }
if (import.meta.url === 'file://' + process.argv[1]) {
  const a = process.argv.slice(2);
  if (a[0] === '--polya') { const sp = [...J('polya_vdvoem.json').spisok.map(p => ({ zerno: p.k, doma: p.doma, sv: p.sv, zakony: [], lico: {} })), { zerno: 'старый случай', zakony: [], lico: {} }];
    for (const k of sp) { const o = merit(k, 20); console.log(k.zerno, 'длина', med(o.T), 'стороны', o.w.join('/'), 'смен', sr(o.smen).toFixed(2), 'решилось', med(o.resh), 'рано', o.rano / o.T.length, '|', sud(k, o).join(', ') || 'проходит'); }
  } else if (a[0] === '--itog') { const zap = a.includes('--zapisat'), L = a.slice(1).filter(f => f[0] !== '-').flatMap(f => readFileSync(f, 'utf8').trim().split('\n').map(JSON.parse)).sort((x, y) => x.z - y.z), pr = {}, det = {}, w = [0, 0, 0], ok = [], T = [], sm = [];
    for (const q of L) { const k = K.karta(q.z), p = sud(k, q.o); for (const s of p) pr[s] = (pr[s] || 0) + 1; for (const d of ['s:' + k.lico.s, 'b:' + k.lico.b, 'f:' + k.lico.f, 'z:' + k.zakony.join('+')]) { const e = det[d] = det[d] || [0, 0]; e[0]++; if (!p.length) e[1]++; } if (!p.length) { ok.push(q.z); q.o.w.forEach((x, i) => w[i] += x); T.push(med(q.o.T)); sm.push(sr(q.o.smen)); } }
    console.log('карт', L.length, 'прошло', ok.length, 'причины', pr); console.log('стороны прошедших', w.join('/'), 'сторона 1:', (100 * w[1] / (w[1] + w[2])).toFixed(1) + ' %', 'длина', med(T), 'смен', sr(sm).toFixed(2)); console.log(Object.entries(det).sort().map(([d, [n, g]]) => `${d} ${g}/${n}`).join('\n'));
    if (zap) { let t = readFileSync(new URL('karty.json', B), 'utf8'); KJ.zapas.boj = ok; const h = sozdat(KJ).otpechatok('boj'); t = t.replace(/"zapas": \{ "boj": \[[^\]]*\] \}/, `"zapas": { "boj": [${ok.join(', ')}] }`).replace(/"sek": \{ "boj": \[[^\]]*\] \}/, `"sek": { "boj": [${T.map(Math.round).join(', ')}] }`).replace(/"otpechatok": \{ "boj": \d+ \}/, `"otpechatok": { "boj": ${h} }`); writeFileSync(new URL('karty.json', B), t); console.log('записано', ok.length, 'сверка', h); }
  } else for (let z = +a[0]; z < +a[1]; z++) { const k = K.karta(z); if (k) appendFileSync(a[2], JSON.stringify({ z, o: merit(k, +(a[3] || 10)) }) + '\n'); }
}
