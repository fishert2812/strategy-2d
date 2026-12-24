// Роботы на полях с замыслом: обычное сито (merit, sud) и ещё десять боёв, где одна сторона первым берёт ближний ключ, другая — самый непохожий.
// VKL=sv_pravila17 node roboty.mjs <от> <до> <вывод.jsonl>   — мерить зёрна
// node roboty.mjs --zapisat <вывод.jsonl…>                   — принятые зёрна в karty.json → zamysel
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { pravilo, chisla, SIM } from './pravilo.mjs';
import { STRAT } from '../duel/duel.mjs';
import { play } from '../duel/strat.mjs';
import { merit, sud } from '../karty_sluchaj_2312/sito.mjs';
import { sozdat } from '../../../proby/neon/svobodno/karty.js';
const F = new URL('../../../proby/neon/svobodno/karty.json', import.meta.url), KJ = JSON.parse(readFileSync(F)), K = sozdat(KJ), PLAN = 2, NA_ZAMYSEL = 10, MIN_S = 10; // каждый план обязан взять хотя бы два боя из десяти; полей на один замысел не больше NA_ZAMYSEL, чтобы ни один не приелся; ни одного боя короче MIN_S секунд
const cel = { 1: -1, 2: -1 }, vzyal = { 1: 0, 2: 0 };
function plan(S, P, kto, moi, ready, UM) { const c = S.doma[cel[kto]]; if (!c || vzyal[kto]) return null; if (c.vlad === kto) { vzyal[kto] = 1; return null; }
  const na = q => { const i = moi.filter(d => ready(S, P, d) && SIM.pricel(S, P, d, q)); return i.reduce((a, d) => a + UM.polovina(P, d), 0) > q.n + 1 ? i.map(d => [d, q, 'plan']) : null; }, h = na(c); if (h) return h;
  for (const q of S.doma.filter(d => d.vlad !== kto && d.tip !== 'hq' && d !== c && SIM.pricel(S, P, { ...d, vlad: kto }, c)).sort((a, b) => a.n - b.n)) { const g = na(q); if (g) return g; } return null; }
STRAT.planA = { rb: 'adapt', kor: true, custom: plan }; STRAT.planB = { ...STRAT.planA };
const para = (S, i) => S.doma.find(q => Math.hypot(q.x + S.doma[i].x, q.y + S.doma[i].y) < 0.05).id;
export function dvaPlana(k, kk) { const S = SIM.novayaPartiya(chisla(k), 7, 0), L = [...kk].sort((a, b) => a.sh - b.sh || a.n - b.n), A = L[0].id, B = (L.slice(1).reverse().find(x => x.sh !== L[0].sh || x.n !== L[0].n) || L[L.length - 1]).id, w = [0, 0, 0];
  for (let i = 0; i < 10; i++) { const sw = i & 1; vzyal[1] = vzyal[2] = 0; cel[1] = sw ? B : A; cel[2] = para(S, sw ? A : B); const r = play(9000 + i, 'planA', 'planB', chisla(k), 120); w[r.itog ? (r.itog === 1) === !sw ? 0 : 1 : 2]++; } return w; }
const a = /roboty.mjs$/.test(process.argv[1]) ? process.argv.slice(2) : ["net"], med = L => { const s = [...L].sort((x, y) => x - y); return (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2; };
if (a[0] === '--zapisat') { const L = a.slice(1).flatMap(f => readFileSync(f, 'utf8').trim().split('\n').map(JSON.parse)).filter(q => !q.sud.length && Math.min(...q.o.T) >= MIN_S && Math.min(q.ab[0], q.ab[1]) >= PLAN && !pravilo(K.karta(q.z)).p.length).sort((x, y) => x.z - y.z).filter((q, i, V) => V.slice(0, i).filter(w => w.s === q.s).length < NA_ZAMYSEL), boj = L.map(q => q.z), sek = L.map(q => Math.round(med(q.o.T)));
  const otp = sozdat({ ...KJ, zapas: { boj } }).otpechatok('boj'); let t = readFileSync(F, 'utf8').replace(/,\s*"boj": \[[^\]]*\], "sek": \[[^\]]*\], "otpechatok": \d+(?=\s*\},?\s*\n\s*"zapas")/, ''); t = t.replace(/(\s*\},?\s*\n\s*"zapas")/, `,\n    "boj": [${boj.join(', ')}], "sek": [${sek.join(', ')}], "otpechatok": ${otp}$1`); JSON.parse(t); writeFileSync(F, t); console.log('записано', boj.length, 'сверка', otp);
} else if (a[0] !== "net") for (let z = +a[0]; z < +a[1]; z++) { const k = K.karta(z); if (!k) continue; const q = pravilo(k); if (q.p.length) continue; const o = merit(k, 10), s = sud(k, o); appendFileSync(a[2], JSON.stringify({ z, s: k.lico.s, sud: s, ab: s.length ? null : dvaPlana(k, q.kk), o }) + '\n'); }
