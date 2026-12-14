// Партия уровня похода на модулях копии «Свободный выстрел» (proby/neon/svobodno/), как novaya() в main.js и sobrat() в proby/neon/progon_urovni.mjs.
// Её берут генератор полей (sobrat_sv.mjs: где стоят планеты) и прогон (progon_sv.mjs: робот против соперника уровня).
import { readFileSync } from 'node:fs';
import { novayaPartiya, rPop } from '../../../proby/neon/svobodno/sim.js';
import { vybrat, primenit } from '../../../proby/neon/svobodno/opyty.js';
import * as NT from '../../../proby/neon/svobodno/natyag.js';
import * as MK from '../../../proby/neon/svobodno/merka.js';
import * as BL from '../../../proby/neon/svobodno/blok.js';
import * as UR from '../../../proby/neon/svobodno/urovni.js';
import { sopernik, nastroit, sektor, rostSektora, chervoUzla, urokUzla, celUzla, hozyain, stol } from '../../../proby/neon/svobodno/lestnica.js';
import { celPolya } from '../../../proby/neon/svobodno/cel.js';
export const KOP = new URL('../../../proby/neon/svobodno/', import.meta.url);
export const J = f => JSON.parse(readFileSync(new URL(f, KOP)));
export const RAW = J('neon.json'), NJ = J('natyag.json'), MJ = J('merka.json');
// Все 80 мест похода: 15 блоков по 5 уровней и 5 стражей (блок 16). faza — второе поле стража.
export const MESTA = [...Array.from({ length: 75 }, (_, i) => ({ blok: Math.floor(i / 5) + 1, uroven: i % 5, proigr: 0, vBloke: 0, boss: 0 })), ...[1, 2, 3, 4, 5].map(b => ({ blok: 3 * b + 1, uroven: 0, proigr: 0, vBloke: 0, boss: b }))];
export const klyuch = blk => blk.boss ? 'с' + blk.boss : blk.blok + '.' + (blk.uroven + 1);
// Сборка партии до первого шага. UJ — файл уровней (urovni.json или развёрнутый urovni_k.json), v — вариант поля, th — мера игрока для «Мерки».
export function sobrat(UJ, blk, seed, { v = null, th = null, temp = null } = {}) {
  const st = BL.stupen(blk), sop0 = sopernik(RAW.lestnica, RAW.soperniki.spisok, st), u = UR.uroven(UJ, blk, v);
  const zk = stol(RAW, { stol: 1, put: 1, lestnica: 1, sektora: 1 }, {}, sop0, {});
  const P = primenit(RAW, vybrat(RAW.opyty, {}, zk)); if (P.rezh) P.rezh.vkl = false;
  const sop = { ...sop0, boss: !!blk.boss }, ur = nastroit(P, sop); sop.sek = sektor(P.sektora, st); rostSektora(P, sop.sek); chervoUzla(P, st);
  if (!(blk.boss || blk.uroven > 0)) urokUzla(P, st); if (zk && !P.urok) hozyain(P, zk);
  delete P.cel; if (!(blk.boss || blk.uroven < 4)) celUzla(P, P.sektora, st);
  const ms = MK.novoe(MJ), uu = blk.boss ? 'boss' : blk.uroven, b = MK.trudnost(MJ, st, blk.boss ? 'b' : uu === 0 ? 'u' : uu === 4 ? 'c' : 'p', UR.klyuch(blk)), x = MK.natyag(MJ, th ?? ms.th, uu, b, blk.proigr, MK.blokNomer(blk)), r = MK.rychagi(MJ, NJ, x, temp ?? ms.temp);
  P.sop.start += r.zapas; if (u) UR.vUroven(P, RAW, UJ, u, blk, r.zapas);
  const S = novayaPartiya(P, seed, ur); celPolya(P, S); const nt = NT.nachalo(NJ, S, P, 0, true); nt.b = { dumaet_s: r.dumaet_s, oshibka: r.oshibka }; nt.mk = 1;
  return { S, P, nt, u };
}
// Где стоят планеты уровня (все варианты поля и оба поля стража): [{ x, y, r }] — r радиус попадания.
export function planety(UJ, blk, varianty = [null]) { const out = [];
  for (const v of varianty) for (const faza of blk.boss ? (blk.faza != null ? [blk.faza] : [0, 1]) : [0]) { const { S, P } = sobrat(UJ, { ...blk, faza }, 1, { v }); for (const d of S.doma) out.push({ x: d.x, y: d.y, r: rPop(P, d), tip: d.tip, vlad: d.vlad, n: d.n, faza, v }); }
  return out; }
