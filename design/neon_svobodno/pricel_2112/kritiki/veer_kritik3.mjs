// Доля веера (7 лучей) первой A и другой B в цель da после «точки встречи» (pricel). Ветер как в игре.
import { readFileSync, readdirSync } from 'node:fs';
const B = new URL('../../../../proby/neon/svobodno/', import.meta.url);
const SIM = await import(new URL('sim.js', B)), { vybrat, primenit } = await import(new URL('opyty.js', B));
const RAW = JSON.parse(readFileSync(new URL('neon.json', B), 'utf8'));
const [papka, rbArg, vetArg] = process.argv.slice(2), rb = +rbArg, veterOn = vetArg !== '0';
function cfg(pis, veter) { const P = primenit(structuredClone(RAW), vybrat(RAW.opyty, {}, null)); if (P.rezh) P.rezh.vkl = false; delete P.rozhd; delete P.chervo; P.svob.shlang.vkl = false; P.svob.brosok.vkl = false;
  if (veter) { P.veter = structuredClone(RAW.veter); P.veter.sila *= P.svob.veter_k ?? 1; } else delete P.veter; if (pis.zakon === 'popkorn') P.popkorn = structuredClone(RAW.popkorn); return P; }
function pole(pis, P) { const S = SIM.novayaPartiya(P, 1, 0), tipy = {}; for (const d of S.doma) tipy[d.tip] = d;
  S.doma = pis.log.pole.filter(p => p.length < 8).map(p => ({ ...(tipy[p[3]] || S.doma[0]), id: p[0], x: p[1], y: p[2], tip: p[3], vlad: p[4], n: p[5], ochered: [], plan: null, vystT: null, zar: 0, kor: null }));
  S.t = 1; S.veter = 1; S.kamni = []; return S; }
let n = 0, sA = 0, sB = 0, bHuzhe = 0, bNol = 0;
for (const f of readdirSync(papka).filter(f => /^\d+\.json$/.test(f))) { let pis; try { pis = JSON.parse(readFileSync(papka + '/' + f, 'utf8')); } catch { continue; }
  if (pis.proba !== 'svobodno' || !pis.log || pis.log.meta.vdvoem) continue; const P = cfg(pis, veterOn), S = pole(pis, P);
  const moi = S.doma.filter(d => d.vlad === 1), celi = S.doma.filter(d => d.vlad !== 1);
  for (const a of moi) for (const b of moi) if (a !== b) for (const c of celi) { const va = SIM.veer(S, P, a, c.x, c.y, -1, rb); if (va.dom !== c.id) continue;
    const tb = SIM.pricel(S, P, b, c); if (!tb) continue; const vb = SIM.veer(S, P, b, tb.x, tb.y, -1, rb); n++; sA += va.pop; const pb = vb.dom === c.id ? vb.pop : 0; sB += pb; if (pb < va.pop - 1e-9) bHuzhe++; if (pb === 0) bNol++; } }
console.log(`rb ${rb}, ветер ${veterOn}: пар ${n}; доля веера A в X ${(100*sA/n).toFixed(1)} %, B в X ${(100*sB/n).toFixed(1)} %; B хуже A ${bHuzhe} (${(100*bHuzhe/n).toFixed(1)} %); B ноль ${bNol}`);
