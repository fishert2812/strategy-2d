// Правило замысла: важно ли на поле место. Путь искры со всех планет во все стороны, в шесть моментов, если камни ходят.
// Ключ — планета, с которой достают чужое Ядро. pravilo(карта) → { p: чем поле плохо, kk: ключи, n: планет }
import { readFileSync } from 'node:fs';
import * as SIM from '../../../proby/neon/svobodno/sim.js';
import { chisla } from '../karty_sluchaj_2312/sito.mjs';
export { SIM, chisla };
const N = 120, KLYUCH = 0.012, VSE = 0.67, MALO = 5; // лучей на планету; доля лучей, с которой планета — ключ; больше такой доли ключей — место не важно; планет меньше MALO — потерял одну, и делать нечего (слепой игрок, 24.12: худшие два поля, старое и новое, оба с четырьмя)
const OTKR = JSON.parse(readFileSync(new URL('../../../proby/neon/svobodno/karty.json', import.meta.url))).zamysel.otkrytye;
export function pravilo(k) { const otkryto = OTKR.includes(k.lico.b); // открытое поле: стен мало, все видят всех, и место решает план; про него спрашивают роботы (dvaPlana)
  const P = chisla({ ...k, zakony: [] }); if (P.svob) delete P.svob.vertushka; /* «Норы» отобраны с прямым порталом; с порталом-пушкой игра их не даёт (sZamyslom) */ const S = SIM.novayaPartiya(P, 7, 0), E = S.doma[1], hodit = (S.kamni || []).some(q => q.w), T = hodit ? [0, 2.5, 5, 7.5, 10, 12.5] : [0], p = [];
  const moj = (d, f) => { const v = d.vlad; d.vlad = 1; const o = f(); d.vlad = v; return o; };
  const vidit = d => moj(d, () => { let s = 0, vr = 0, pr = 0; for (const t of T) { let n = 0; for (let a = 0; a < N; a++) if (SIM.luch(S, P, d, d.x + 4 * Math.cos(a * 2 * Math.PI / N), d.y + 4 * Math.sin(a * 2 * Math.PI / N), -1, null, t).dom === 1) n++; s += n; if (n) vr++; if (SIM.luch(S, P, d, E.x, E.y, -1, null, t).dom === 1) pr++; } return { id: d.id, n: d.n, shir: s / T.length / N, vrem: vr / T.length, pryam: pr / T.length }; });
  const pl = S.doma.filter(d => d.id > 1), kl = pl.map(vidit).filter(x => x.shir >= KLYUCH);
  if (vidit(S.doma[0]).shir > 0) p.push('Ядро в Ядро');
  if (kl.length < 2) p.push('ключей мало');
  if (!otkryto && (hodit ? kl.reduce((s, x) => s + x.vrem, 0) : kl.length) > pl.length * VSE) p.push('ключи все');
  const V = S.doma.map(d => moj(d, () => { const W = new Set(); for (const t of T.slice(0, 3)) { for (const c of pl) if (SIM.luch(S, P, d, c.x, c.y, -1, null, t).dom === c.id) W.add(c.id); for (let a = 0; a < N; a++) W.add(SIM.luch(S, P, d, d.x + 4 * Math.cos(a * 2 * Math.PI / N), d.y + 4 * Math.sin(a * 2 * Math.PI / N), -1, null, t).dom); } return W; })), sh = S.doma.map(d => d.vlad === 1 ? 0 : 99); // сколько захватов до планеты, с норами и отскоками; свои с начала — ноль
  for (let i = 0; i < 4; i++) for (const d of S.doma) if (sh[d.id] === i) for (const c of pl) if (sh[c.id] > i + 1 && V[d.id].has(c.id)) sh[c.id] = i + 1;
  if (sh.slice(2).some(x => x > 4)) p.push('не дойти');
  if (sh.filter(x => x === 1).length < 2) p.push('начало одно');
  if (pl.length < MALO) p.push('планет мало');
  const kk = kl.map(x => ({ ...x, sh: sh[x.id] })), rod = new Set(kk.map(x => [x.sh, x.pryam < 0.3, x.vrem < 1, x.n > 9].join()));
  if (!otkryto && kk.length > 1 && rod.size < 2) p.push('ключи одинаковы');
  if (hodit && !kk.some(x => x.vrem < 1 || x.pryam > 0 && x.pryam < 1)) p.push('камень не при деле');
  return { p, kk, n: pl.length };
}
