// Находка А (um.js → sdelat): выпал финт, а компьютер ходит из natyag (S.botT = Infinity) — один и тот же ход уходит дважды?
// Поле как в test_svob_teleg.mjs; fint.shans = 1, сила ума 1. Считаем: залпов сразу (очередь), план «после перезарядки», событие.
// node design/neon_svobodno/konkurs_1712/dovodka/fint_dvazhdy.mjs
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag } from '../../../../proby/neon/svobodno/sim.js';
import { vybrat, primenit } from '../../../../proby/neon/svobodno/opyty.js';
import * as UM from '../../../../proby/neon/svobodno/um.js';
const RAW = JSON.parse(readFileSync(new URL('../../../../proby/neon/svobodno/neon.json', import.meta.url)));
const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; P.um.fint.shans = 1;
const POLE = { doma: [[0, 0, 'korzina', 10, 0, 0], [-2, -3, 'korzina', 20, 0, 1], [-2, 2, 'korzina', 5, 0, 0]] };
for (const [im, botT] of [['natyag (botT = Infinity, как в игре)', Infinity], ['бот sim.js (botT = 50, как в сторожах)', 50]]) {
  const S = novayaPartiya({ ...P, ur: POLE }, 1); S.kamni = []; S.portaly = []; S.zerkala = []; S.botT = botT; S.doma[4].vlad = 2; S.doma[4].n = 30;
  const n = UM.sdelat(S, P, { c: S.doma[0], ist: [S.doma[4]], vid: 'zahvat' }, 1), d = S.doma[4], sob = S.sob.map(e => e.tip).join(',');
  const srazu = d.ochered.map(o => o.ost).join(" + ") || "0", plan = d.plan ? (d.plan.fint ? 'финт' : 'залп после перезарядки') : 'нет'; let zalpov = d.ochered.length;
  for (let i = 0; i < 30 * 5; i++) { const b = d.ochered.length; shag(S, P, 1 / 30); S.botT = botT; if (d.ochered.length > b) zalpov++; }
  console.log(`${im}: sdelat вернул ${n}; сразу в очереди ${srazu}, план: ${plan}, события: ${sob}; залпов за 5 с: ${zalpov}`);
}
