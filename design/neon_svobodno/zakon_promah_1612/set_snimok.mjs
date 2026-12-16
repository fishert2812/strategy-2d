// Снимок поля как в onlajn.js (snimok = JSON.parse(JSON.stringify(Kc без sob)); rng(m.s)): переживают ли S.kraj и поле do у зеркала из промахов.
// Две копии партии: одна идёт дальше, вторая восстановлена из снимка в миг, когда край уже заряжен (S.kraj непуст) или зеркало стоит. Сверка полей через 6 с.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat } from '../../../proby/neon/svobodno/sim.js';
import { vybrat, primenit } from '../../../proby/neon/svobodno/opyty.js';
const RAW = JSON.parse(readFileSync(new URL('../../../proby/neon/svobodno/neon.json', import.meta.url)));
const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, { sv_promah: 'vkl' }, null)); if (P.rezh) P.rezh.vkl = false;
const rng = S => { S.r = () => { let a = S.rs = (S.rs + 0x6D2B79F5) >>> 0, t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return S; }; // как onlajn.js
const POLE = { doma: [[0, -3.4, 'korzina', 3, 0, 0], [0, 2.4, 'korzina', 14, 0, 0]] };
const S = rng(novayaPartiya({ ...P, ur: POLE }, 1)); S.rs = 12345; S.botT = 1e9; S.kamni = []; S.portaly = []; S.zerkala = []; S.doma[0].n = 40;
const snimok = K => { const { r, ...o } = K; return JSON.parse(JSON.stringify(o, (k, v) => k === 'sob' ? [] : v)); };
const otp = K => K.doma.map(d => d.vlad + ':' + Math.floor(d.n)).join(' ') + ' | zerkal ' + K.zerkala.map(z => z.s + ':' + z.y0.toFixed(2) + ':' + (z.do ?? '-')).join(',') + ' | kraj ' + (K.kraj || []).length + ' | iskr ' + K.voiny.length;
poslat(S, P, 0, -1, false, { x: 5.5, y: -3, cel: -1, rb: RAW.svob.fokus.igla });
for (const [imya, stop] of [['край заряжен, зеркала ещё нет', K => (K.kraj || []).length >= 2 && !K.zerkala.length], ['зеркало стоит', K => K.zerkala.length > 0]]) {
  let i = 0; while (!stop(S) && i++ < 600) { shag(S, P, 1 / 30); S.sob.length = 0; }
  const G = rng(snimok(S)); G.sob = []; const { r: _r, sob: _s, ...o } = S; const A = rng(structuredClone(o)); A.sob = [];
  console.log('снимок:', imya, '| kraj', JSON.stringify(G.kraj), '| zerkala', JSON.stringify(G.zerkala));
  for (let k = 0; k < 180; k++) { shag(A, P, 1 / 30); shag(G, P, 1 / 30); A.sob.length = G.sob.length = 0; }
  console.log('  через 6 с: оригинал', otp(A)); console.log('  из снимка', otp(G), otp(A) === otp(G) ? 'СОВПАЛО' : 'РАЗОШЛОСЬ');
}
