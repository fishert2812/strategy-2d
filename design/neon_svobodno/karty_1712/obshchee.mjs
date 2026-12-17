// Общее для замеров «Поле-часы» (karty_1712): поля из polya_chasy.json (и базовые из polya_vdvoem.json), партия как в polya_vdvoem/zamer.mjs.
import { readFileSync } from 'node:fs';
import { cfg } from '../duel/strat.mjs';
import { SIM } from '../duel/duel.mjs';
export { SIM };
const J = u => JSON.parse(readFileSync(new URL(u, import.meta.url)));
export const CHASY = J(process.env.POLYA || './polya_chasy.json'), VDV = J('../../../proby/neon/svobodno/polya_vdvoem.json');
export const pole = k => CHASY.spisok.find(p => p.k === k) || VDV.spisok.find(p => p.k === k);
export function sobrat(k, seed = 5000) { const p = pole(k); const P = cfg(Q => { if (p) { Q.ur = { doma: p.doma, chervo: null }; Q.svUr = p.sv; } }); const S = SIM.novayaPartiya(P, seed); return { S, P, p }; }
