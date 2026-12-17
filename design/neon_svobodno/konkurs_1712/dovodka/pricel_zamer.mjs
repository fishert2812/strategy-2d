// Находка Б: прицел компьютера (sim.js → poslat: razbros, botFokus/igla_k, plan.pora; um.js → botTeleg, финт) в настоящих партиях.
// Партия собрана как main.js → novaya(): поле уровня (urovni_k.json, ровный), «Мерка» + «Дирижёр» (DZ.nachalo/DZ.shag → natyag.shag), робот Z12 за игрока.
// node pricel_zamer.mjs [партий=40] [out.jsonl]   env: TH — мера игрока (0 — новичок, ум выключен; 3 — сильный, ум ≈ 0,9 и финты),
//   BOTRUKA=1 — S.botRuka = true (компьютер в natyag целит, как бот sim.js: дрожь руки, игла, удержание, видимый прицел), ROB — робот (Z12).
import { appendFileSync, readFileSync } from 'node:fs';
import { shag, novayaPartiya } from '../../../../proby/neon/svobodno/sim.js';
import { vybrat, primenit } from '../../../../proby/neon/svobodno/opyty.js';
import * as NT from '../../../../proby/neon/svobodno/natyag.js';
import * as MK from '../../../../proby/neon/svobodno/merka.js';
import * as DZ from '../../../../proby/neon/svobodno/dirizher.js';
import * as BL from '../../../../proby/neon/svobodno/blok.js';
import * as UR from '../../../../proby/neon/svobodno/urovni.js';
import * as UM from '../../../../proby/neon/svobodno/um.js';
import { sopernik, nastroit, sektor, rostSektora, chervoUzla, urokUzla, celUzla, hozyain, stol } from '../../../../proby/neon/svobodno/lestnica.js';
import { celPolya } from '../../../../proby/neon/svobodno/cel.js';
import { J, RAW, NJ, MJ, MESTA, klyuch } from '../../polya/pole_ur.mjs';
import { ROB } from '../../zamer/rob.mjs';
const DJ = J('dirizher.json'), NJm = { ...NJ, v_partii: { ...NJ.v_partii, sobran_k: 1 } }, UJ = UR.razvernut(J('urovni_k.json'), 'rovnyj');
const TH = +(process.env.TH || 0), RUKA = !!process.env.BOTRUKA || !!process.env.GALKA, IM = process.env.ROB || 'Z12', TMAX = 300;
function sobrat(blk, seed) { // = pole_ur.sobrat + «Дирижёр», как main.js
  const st = BL.stupen(blk), sop0 = sopernik(RAW.lestnica, RAW.soperniki.spisok, st), u = UR.uroven(UJ, blk, null);
  const zk = stol(RAW, { stol: 1, put: 1, lestnica: 1, sektora: 1 }, {}, sop0, {});
  const P = primenit(RAW, vybrat(RAW.opyty, process.env.GALKA ? { sv_ruka: 'vkl' } : {}, zk) /* 18.12: GALKA=1 — галочка sv_ruka, как её поставит игрок */); if (P.rezh) P.rezh.vkl = false;
  const sop = { ...sop0, boss: !!blk.boss }, ur = nastroit(P, sop); sop.sek = sektor(P.sektora, st); rostSektora(P, sop.sek); chervoUzla(P, st);
  if (!(blk.boss || blk.uroven > 0)) urokUzla(P, st); if (zk && !P.urok) hozyain(P, zk);
  delete P.cel; if (!(blk.boss || blk.uroven < 4)) celUzla(P, P.sektora, st);
  const ms = MK.novoe(MJ), uu = blk.boss ? 'boss' : blk.uroven, b = MK.trudnost(MJ, st, blk.boss ? 'b' : uu === 0 ? 'u' : uu === 4 ? 'c' : 'p', UR.klyuch(blk)), x = MK.natyag(MJ, TH, uu, b, blk.proigr, MK.blokNomer(blk)), r = MK.rychagi(MJ, NJ, x, ms.temp);
  P.sop.start += r.zapas; if (u) UR.vUroven(P, RAW, UJ, u, blk, r.zapas);
  const S = novayaPartiya(P, seed, ur); celPolya(P, S); const nt = NT.nachalo(NJm, S, P, 0, true); nt.b = { dumaet_s: r.dumaet_s, oshibka: r.oshibka }; nt.mk = 1;
  DZ.nachalo(DJ, MJ, nt, S, P, { th: TH, x, temp: ms.temp, uroven: uu, proigr: 0, blok: MK.blokNomer(blk) });
  if (process.env.BOTRUKA) S.botRuka = true; if (process.env.GALKA && !S.botRuka) throw new Error('галочка sv_ruka не включила руку');
  return { S, P, nt };
}
export function partiya(blk, seed) {
  const { S, P, nt } = sobrat(blk, seed), rb = ROB[IM](seed * 3 + 1), z = { rb: [], teleg: 0, kadrov: 0, um_fint: 0, fint: 0, dvazhdy: 0, um: 0 }, vid = new WeakSet();
  const metit = () => { for (const d of S.doma) for (const o of d.ochered) vid.add(o); };
  let t = 1; while (!S.itog && S.t < TMAX) {
    const plany = new Map(S.doma.map(d => [d.id, d.plan]));
    shag(S, P, 1 / 30); DZ.shag(DJ, MJ, NJm, nt, S, P, 1 / 30); z.kadrov++; if (UM.botTeleg(S, P, 2)) z.teleg++;
    for (const d of S.doma) { let nov = 0; for (const o of d.ochered) if (!vid.has(o)) { vid.add(o); if (d.vlad === 2 && o.tx != null && o.v !== -1 && o.ost > 0) { z.rb.push(o.rb == null ? null : o.rb); nov++; } }
      if (d.vlad === 2 && (nov + (d.plan && d.plan !== plany.get(d.id) ? 1 : 0)) >= 2) z.dvazhdy++; } // один ход дважды: два залпа или залп + план в одном кадре
    for (const e of S.sob) { if (e.tip === 'um_fint') z.um_fint++; if (e.tip === 'fint') z.fint++; if (/^um_/.test(e.tip)) z.um++; }
    S.sob.length = 0; if (S.itog) break;
    t -= 1 / 30; if (t <= 0) { t = rb(S, P); S.sob.length = 0; MK.kas(MJ, S); metit(); }
  }
  return { kl: klyuch(blk), seed, itog: S.itog, t: Math.round(S.t * 10) / 10, ...z };
}
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
if ((process.argv[1] || '').endsWith('pricel_zamer.mjs')) {
  const N = +(process.argv[2] || 40), OUT = process.argv[3], z = [];
  for (let i = 0; i < N; i++) { const blk = MESTA[i % MESTA.length], seed = 9000 + Math.floor(i / MESTA.length) * 101 + i * 7; const q = partiya(blk, seed); z.push(q); if (OUT) appendFileSync(OUT, JSON.stringify({ TH, RUKA, ...q, rb: undefined, rbN: q.rb.length, rbNull: q.rb.filter(x => x == null).length, rbMed: med(q.rb.filter(x => x != null)) }) + '\n'); }
  const vse = z.flatMap(q => q.rb), chis = vse.filter(x => x != null), s = k => z.reduce((a, q) => a + q[k], 0);
  const kor = [0, 0.02, 0.05, 0.1, 0.14, 1].map((g, i, a) => i ? `${a[i - 1]}–${g}: ${chis.filter(x => x > a[i - 1] - 1e-12 && x <= g + 1e-12 && (i > 1 || x > 0)).length}` : `0: ${chis.filter(x => x === 0).length}`);
  console.log(`TH=${TH} RUKA=${RUKA ? 1 : 0} партий ${N}: побед робота ${z.filter(q => q.itog === 1).length}, компьютера ${z.filter(q => q.itog === 2).length}, ничьих (нет итога за ${TMAX} с) ${z.filter(q => !q.itog).length}; медиана ${med(z.map(q => q.t))} с`);
  console.log(`  залпов компьютера ${vse.length}: без ширины (rb = null) ${vse.length - chis.length}; с шириной ${chis.length}, медиана rb ${med(chis).toFixed?.(3)} [${kor.join('; ')}]`);
  console.log(`  кадров с видимым прицелом компьютера (botTeleg) ${s('teleg')} из ${s('kadrov')} (${(s('teleg') / s('kadrov') * 100).toFixed(1)} %), партий с ним ${z.filter(q => q.teleg).length}; ходов ума ${s('um')}, um_fint ${s('um_fint')}, финтов в sim (fint) ${s('fint')}; «ход дважды» ${s('dvazhdy')} (в ${z.filter(q => q.dvazhdy).length} партиях)`);
}
