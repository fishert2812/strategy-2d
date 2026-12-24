// «Портал-пушка» (vertushka.js): прицел и выстрел сходятся, стороны равны, заряд копится и тратится, без галочки бой прежний.
import { readFileSync } from 'node:fs';
import { novayaPartiya, shag, poslat, luch } from './sim.js';
import { vybrat, primenit } from './opyty.js';
import { ugol, zaryad, sila } from './vertushka.js';
const J = f => JSON.parse(readFileSync(new URL(f, import.meta.url))), RAW = J('neon.json'), polya = J('vertushka.json').spisok; let ploho = 0;
const est = (ok, chto) => { console.log(ok ? '  ок' : '  ПРОВАЛ', chto); if (!ok) ploho++; };
const boj = (p, r = {}) => { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, r, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; P.ur = { doma: p.doma, chervo: null, yadro: p.yadro }; P.svUr = p.sv; const S = novayaPartiya(P, 7, 0); S.botT = 1e9; return [S, P]; }, VKL = { sv_vertushka: 'vkl' };
let soshlos = 0, vsego = 0, bystro = 0;
for (const p of polya) for (let j = 0; j < 14; j++) { const [S, P] = boj(p, VKL); while (S.t < j * 1.7) shag(S, P, 1 / 60); const d = S.doma[0], q = S.portaly[0]; d.n = 20; const L = luch(S, P, d, q.x, q.y); if (j === 0) for (let e = 0; e < 5; e += 0.05) { const l = luch(S, P, d, q.x, q.y, -1, null, e); if (l.dom === 1 && l.usil > 1.6) bystro++; }
  S.sob.length = 0; poslat(S, P, 0, -1, false, { x: q.x, y: q.y, cel: -1, rb: P.svob.fokus.igla }); const pop = {}; for (let i = 0; i < 300; i++) { shag(S, P, 1 / 60); for (const e of S.sob) if ((e.tip === 'udar' || e.tip === 'zahvat' || e.tip === 'podmoga') && e.vlad === 1) pop[e.dom] = (pop[e.dom] || 0) + 1; S.sob.length = 0; }
  const g = Object.entries(pop).sort((a, b) => b[1] - a[1])[0]; vsego++; if (L.dom < 0 ? !g || g[1] < 5 : g && +g[0] === L.dom) soshlos++; }
est(soshlos >= vsego - 2, `прицел сквозь портал и исход сошлись ${soshlos} из ${vsego} (край планеты может разойтись)`);
est(bystro === 0, 'в первые пять секунд портал не бьёт сильно: первым залпом бой не взять');
{ const [S, P] = boj(polya[0], VKL), V = P.svob.vertushka, a = S.portaly[0], b = S.portaly[1], raz = Math.abs(Math.abs(((ugol(V, a, 3) - ugol(V, b, 3)) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI); est(raz < 1e-6, 'дула напротив смотрят в разные стороны ровно на пол-оборота: стороны равны');
  est(zaryad(V, a, 0) === 0 && sila(V, a, V.zaryad_s) === V.sila, `портал пуст в начале и полон за ${V.zaryad_s} с, сила ×${V.sila}`);
  while (S.t < V.zaryad_s + 1) shag(S, P, 1 / 30); S.doma[0].n = 20; poslat(S, P, 0, -1, false, { x: a.x, y: a.y, cel: -1, rb: 0.01 }); const t = S.t; while (S.t < t + 3) shag(S, P, 1 / 30); est(zaryad(V, a, S.t) < 0.2 && zaryad(V, b, S.t) < 0.2, 'залп разрядил обе стороны пары'); }
{ const [S, P] = boj(polya[0]); est(!P.svob.vertushka, 'галочка по умолчанию выключена'); const q = S.portaly[0], L = luch(S, P, S.doma[0], q.x, q.y); est(L.w.vert == null && Math.abs(Math.atan2(L.w.uy, L.w.ux) - Math.atan2(q.y - S.doma[0].y, q.x - S.doma[0].x)) < 1e-6, 'без галочки искра летит по прежней прямой'); }
console.log(ploho ? `ПРОВАЛ: ${ploho}` : `портал-пушка: ${vsego} залпов на ${polya.length} полях, всё сошлось`); process.exit(ploho ? 1 : 0);
